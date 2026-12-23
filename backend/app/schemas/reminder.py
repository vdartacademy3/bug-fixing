from pydantic import BaseModel, computed_field, field_serializer, field_validator
from typing import Optional
from datetime import datetime, timezone

_ALLOWED_PRIORITIES = {"low", "medium", "high"}


def _to_naive_utc(dt: Optional[datetime]) -> Optional[datetime]:
    if dt is None:
        return None
    if dt.tzinfo is not None:
        return dt.astimezone(timezone.utc).replace(tzinfo=None)
    return dt


class ReminderCreate(BaseModel):
    title: str
    description: Optional[str] = None
    due_time: datetime
    priority: str = "medium"

    @field_validator("title")
    @classmethod
    def _validate_title(cls, v: str) -> str:
        clean = (v or "").strip()
        if not clean:
            raise ValueError("Reminder title cannot be empty")
        return clean[:200]

    @field_validator("due_time")
    @classmethod
    def _validate_due_time(cls, v: datetime) -> datetime:
        return _to_naive_utc(v)  # type: ignore[return-value]

    @field_validator("priority")
    @classmethod
    def _validate_priority(cls, v: str) -> str:
        clean = (v or "medium").strip().lower()
        return clean if clean in _ALLOWED_PRIORITIES else "medium"


class ReminderUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    due_time: Optional[datetime] = None
    status: Optional[str] = None
    is_completed: Optional[bool] = None
    priority: Optional[str] = None
    snooze_minutes: Optional[int] = None

    @field_validator("due_time")
    @classmethod
    def _validate_due_time(cls, v: Optional[datetime]) -> Optional[datetime]:
        return _to_naive_utc(v)

    @field_validator("priority")
    @classmethod
    def _validate_priority(cls, v: Optional[str]) -> Optional[str]:
        if v is None:
            return None
        clean = v.strip().lower()
        return clean if clean in _ALLOWED_PRIORITIES else "medium"


class ReminderResponse(BaseModel):
    id: int
    employee_id: int
    title: str
    description: Optional[str]
    due_time: datetime
    status: str
    priority: str = "medium"
    snooze_count: int
    created_at: datetime
    updated_at: datetime

    @field_serializer("due_time", "created_at", "updated_at")
    def _serialize_utc(self, v: datetime) -> str:
        if v.tzinfo is None:
            return v.replace(tzinfo=timezone.utc).isoformat()
        return v.astimezone(timezone.utc).isoformat()

    @computed_field
    @property
    def is_completed(self) -> bool:
        return (self.status or "").lower() == "completed"

    class Config:
        from_attributes = True
