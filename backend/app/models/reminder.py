from datetime import datetime
from sqlalchemy import Boolean, Column, Integer, String, DateTime, ForeignKey, Text
from sqlalchemy.orm import relationship
from ..database import Base

class Reminder(Base):
    __tablename__ = "reminders"

    id = Column(Integer, primary_key=True, index=True)
    employee_id = Column(Integer, ForeignKey("employees.id", ondelete="CASCADE"), nullable=False, index=True)
    title = Column(String(200), nullable=False)
    description = Column(Text, nullable=True)
    due_time = Column(DateTime, nullable=False, index=True)
    early_notify_at = Column(DateTime, nullable=True, index=True)
    notify_at = Column(DateTime, nullable=True, index=True)
    status = Column(String(30), default="pending", index=True)  # pending, completed, snoozed, cancelled, dismissed
    early_alert_status = Column(String(30), default="none", index=True)  # none, scheduled, triggered, skipped, cancelled
    notification_status = Column(String(30), default="scheduled", index=True)  # scheduled, triggered, cancelled, failed
    is_read = Column(Boolean, default=False)
    priority = Column(String(20), default="medium")
    recurring = Column(String(20), default="none")
    snooze_count = Column(Integer, default=0)
    completed_at = Column(DateTime, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    employee = relationship("Employee", back_populates="reminders")
