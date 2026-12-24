"""Background reminder scheduler implementing the 2-minute early notification rule."""

import asyncio
from datetime import datetime, timedelta
from typing import Optional
from sqlalchemy.orm import Session
from ..database import SessionLocal
from ..logging_config import logger
from ..models.reminder import Reminder


def compute_notify_at(due_time: datetime, now_utc: Optional[datetime] = None) -> datetime:
    """
    Final notification time = Scheduled reminder time - 2 minutes.
    If that time has already passed or <= 2 minutes away, notify at due_time (>= now).
    """
    now = now_utc or datetime.utcnow()
    delta = due_time - now
    if delta > timedelta(minutes=2, seconds=5):
        candidate = due_time - timedelta(minutes=2)
    else:
        candidate = due_time
    return max(now, candidate)


def compute_alert_schedule(due_time: datetime, now_utc: Optional[datetime] = None) -> tuple[Optional[datetime], str, datetime]:
    """
    Returns (early_notify_at, early_alert_status, notify_at):
    - If scheduled >= 30 minutes from creation: early alert at due_time - 10 minutes.
    - Final alert at due_time - 2 minutes (or due_time if already passed / < 2m).
    """
    now = now_utc or datetime.utcnow()
    delta = due_time - now
    if delta >= timedelta(minutes=30):
        early_at = max(now, due_time - timedelta(minutes=10))
        early_status = "scheduled"
    else:
        early_at = None
        early_status = "none"
    final_at = compute_notify_at(due_time, now)
    return early_at, early_status, final_at


def process_due_reminders(db: Session, now_utc: Optional[datetime] = None) -> int:
    """
    Checks pending/snoozed reminders for early (10m) and final (2m) alerts
    and atomically marks them triggered without duplicates.
    """
    now = now_utc or datetime.utcnow()
    due_items = (
        db.query(Reminder)
        .filter(Reminder.status.in_(["pending", "snoozed"]))
        .all()
    )

    triggered_count = 0
    for rem in due_items:
        final_at = rem.notify_at or rem.due_time
        # Final alert takes precedence if both are due
        if rem.notification_status == "scheduled" and final_at <= now:
            rem.notification_status = "triggered"
            if rem.early_alert_status == "scheduled":
                rem.early_alert_status = "skipped"
            rem.is_read = False
            triggered_count += 1
        elif rem.early_alert_status == "scheduled" and rem.early_notify_at and rem.early_notify_at <= now:
            rem.early_alert_status = "triggered"
            rem.is_read = False
            triggered_count += 1

    if triggered_count > 0:
        db.commit()
    return triggered_count


class ReminderScheduler:
    def __init__(self) -> None:
        self._task: Optional[asyncio.Task] = None
        self._stop_event: Optional[asyncio.Event] = None

    async def start(self) -> None:
        if self._task is not None and not self._task.done():
            return
        self._stop_event = asyncio.Event()
        self._task = asyncio.create_task(self._run_loop())
        logger.info("ReminderScheduler started (2-minute early notification check active).")

    async def stop(self) -> None:
        if self._stop_event is not None:
            self._stop_event.set()
        if self._task is not None:
            self._task.cancel()
            try:
                await self._task
            except asyncio.CancelledError:
                pass
            self._task = None
        logger.info("ReminderScheduler stopped.")

    async def _run_loop(self) -> None:
        assert self._stop_event is not None
        while not self._stop_event.is_set():
            db = SessionLocal()
            try:
                count = process_due_reminders(db)
                if count > 0:
                    logger.info("ReminderScheduler triggered %d due notification(s).", count)
            except Exception as exc:
                db.rollback()
                logger.warning("ReminderScheduler DB check error: %s", exc)
            finally:
                db.close()

            try:
                await asyncio.wait_for(self._stop_event.wait(), timeout=2.0)
            except asyncio.TimeoutError:
                pass


reminder_scheduler = ReminderScheduler()
