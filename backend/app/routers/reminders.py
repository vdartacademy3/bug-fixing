from datetime import datetime, timedelta
from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from ..database import get_db
from ..models.user import Employee
from ..models.reminder import Reminder
from ..schemas.reminder import ReminderCreate, ReminderUpdate, ReminderResponse
from ..auth.dependencies import get_current_employee
from ..services.reminder_scheduler import compute_alert_schedule, compute_notify_at, process_due_reminders

router = APIRouter(prefix="/reminders", tags=["Reminders"])

@router.get("", response_model=List[ReminderResponse])
def get_reminders(
    status_filter: str = None,
    current_employee: Employee = Depends(get_current_employee),
    db: Session = Depends(get_db)
):
    """Retrieve reminders strictly owned by the current employee (syncing any due notifications first)."""
    try:
        process_due_reminders(db)
    except Exception:
        db.rollback()
    query = db.query(Reminder).filter(Reminder.employee_id == current_employee.id)
    if status_filter:
        query = query.filter(Reminder.status == status_filter)
    return query.order_by(Reminder.due_time.asc()).all()

@router.post("", response_model=ReminderResponse)
def create_reminder(
    reminder_in: ReminderCreate,
    current_employee: Employee = Depends(get_current_employee),
    db: Session = Depends(get_db)
):
    """Create a new personal reminder for the employee with 2-minute early notification time."""
    now_utc = datetime.utcnow()
    if reminder_in.due_time < now_utc - timedelta(minutes=1):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Reminder due time must be in the future.",
        )

    normalized_title = reminder_in.title.strip().lower()
    window_start = reminder_in.due_time - timedelta(seconds=60)
    window_end = reminder_in.due_time + timedelta(seconds=60)
    candidates = db.query(Reminder).filter(
        Reminder.employee_id == current_employee.id,
        Reminder.status.in_(["pending", "snoozed"]),
        Reminder.due_time >= window_start,
        Reminder.due_time <= window_end,
    ).all()
    if any((c.title or "").strip().lower() == normalized_title for c in candidates):
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="A duplicate reminder for this task and time already exists.",
        )

    early_at, early_status, notify_at = compute_alert_schedule(reminder_in.due_time, now_utc)
    rem = Reminder(
        employee_id=current_employee.id,
        title=reminder_in.title,
        description=reminder_in.description,
        due_time=reminder_in.due_time,
        early_notify_at=early_at,
        notify_at=notify_at,
        status="pending",
        early_alert_status=early_status,
        notification_status="scheduled",
        is_read=False,
        priority=reminder_in.priority,
        recurring=reminder_in.recurring,
    )
    db.add(rem)
    db.commit()
    db.refresh(rem)
    return rem

@router.put("/{reminder_id}", response_model=ReminderResponse)
def update_reminder(
    reminder_id: int,
    update_data: ReminderUpdate,
    current_employee: Employee = Depends(get_current_employee),
    db: Session = Depends(get_db)
):
    """Update or snooze reminder, strictly verifying employee ownership."""
    rem = db.query(Reminder).filter(
        Reminder.id == reminder_id,
        Reminder.employee_id == current_employee.id
    ).first()

    if not rem:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Reminder not found or access denied"
        )

    now_utc = datetime.utcnow()
    if update_data.title is not None:
        rem.title = update_data.title
    if update_data.description is not None:
        rem.description = update_data.description
    if update_data.due_time is not None:
        rem.due_time = update_data.due_time
        early_at, early_status, notify_at = compute_alert_schedule(update_data.due_time, now_utc)
        rem.early_notify_at = early_at
        rem.early_alert_status = early_status
        rem.notify_at = notify_at
        rem.notification_status = "scheduled"
        rem.is_read = False
    if update_data.is_completed is not None:
        if update_data.is_completed:
            rem.status = "completed"
            rem.completed_at = now_utc
            if rem.early_alert_status == "scheduled":
                rem.early_alert_status = "cancelled"
            rem.notification_status = "triggered"
            rem.is_read = True
        else:
            rem.status = "pending"
            rem.completed_at = None
    elif update_data.status is not None:
        rem.status = update_data.status
        if update_data.status == "completed":
            rem.completed_at = now_utc
            if rem.early_alert_status == "scheduled":
                rem.early_alert_status = "cancelled"
            rem.is_read = True
        elif update_data.status in ("cancelled", "dismissed"):
            if rem.early_alert_status == "scheduled":
                rem.early_alert_status = "cancelled"
            rem.notification_status = "cancelled"
    if update_data.notification_status is not None:
        rem.notification_status = update_data.notification_status
    if update_data.is_read is not None:
        rem.is_read = update_data.is_read
    if update_data.priority is not None:
        rem.priority = update_data.priority
    if update_data.snooze_minutes:
        new_due = now_utc + timedelta(minutes=update_data.snooze_minutes)
        rem.due_time = new_due
        rem.early_notify_at = None
        rem.early_alert_status = "none"
        rem.notify_at = new_due
        rem.status = "snoozed"
        rem.notification_status = "scheduled"
        rem.is_read = False
        rem.snooze_count += 1

    db.commit()
    db.refresh(rem)
    return rem

@router.put("/{reminder_id}/read", response_model=ReminderResponse)
def mark_reminder_read(
    reminder_id: int,
    current_employee: Employee = Depends(get_current_employee),
    db: Session = Depends(get_db)
):
    rem = db.query(Reminder).filter(
        Reminder.id == reminder_id,
        Reminder.employee_id == current_employee.id
    ).first()
    if not rem:
        raise HTTPException(status_code=404, detail="Reminder not found or access denied")
    rem.is_read = True
    db.commit()
    db.refresh(rem)
    return rem

@router.put("/{reminder_id}/cancel", response_model=ReminderResponse)
def cancel_reminder(
    reminder_id: int,
    current_employee: Employee = Depends(get_current_employee),
    db: Session = Depends(get_db)
):
    rem = db.query(Reminder).filter(
        Reminder.id == reminder_id,
        Reminder.employee_id == current_employee.id
    ).first()
    if not rem:
        raise HTTPException(status_code=404, detail="Reminder not found or access denied")
    rem.status = "cancelled"
    if rem.early_alert_status == "scheduled":
        rem.early_alert_status = "cancelled"
    rem.notification_status = "cancelled"
    rem.is_read = True
    db.commit()
    db.refresh(rem)
    return rem

@router.delete("/{reminder_id}")
def delete_reminder(
    reminder_id: int,
    current_employee: Employee = Depends(get_current_employee),
    db: Session = Depends(get_db)
):
    rem = db.query(Reminder).filter(
        Reminder.id == reminder_id,
        Reminder.employee_id == current_employee.id
    ).first()

    if not rem:
        raise HTTPException(status_code=404, detail="Reminder not found or access denied")

    db.delete(rem)
    db.commit()
    return {"message": "Reminder deleted successfully"}
