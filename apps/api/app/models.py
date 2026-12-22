"""
Zutro data model. Owner: backend (Safwan).
Constraints marked [SEC] protect tickets and check-ins: changing them needs a security review (Huzaifa).
After any change: `uv run alembic revision --autogenerate -m "..."`, then commit the migration.
"""

import enum
import uuid
from datetime import datetime

from sqlalchemy import DateTime, Enum, ForeignKey, Index, Integer, String, Text, func, text
from sqlalchemy.orm import Mapped, mapped_column

from app.db import Base


class UserRole(enum.StrEnum):
    attendee = "attendee"
    organizer = "organizer"
    door_staff = "door_staff"


class EventStatus(enum.StrEnum):
    draft = "draft"
    published = "published"
    cancelled = "cancelled"
    finished = "finished"


class RegistrationStatus(enum.StrEnum):
    confirmed = "confirmed"  # has a seat and a ticket
    waitlisted = "waitlisted"  # in the queue, ordered by waitlist_position
    cancelled = "cancelled"


class ScanResult(enum.StrEnum):
    accepted = "accepted"
    duplicate = "duplicate"
    invalid = "invalid"
    expired = "expired"
    wrong_event = "wrong_event"


def _uuid() -> Mapped[uuid.UUID]:
    return mapped_column(primary_key=True, default=uuid.uuid4)


def _created() -> Mapped[datetime]:
    return mapped_column(DateTime(timezone=True), server_default=func.now())


class User(Base):
    __tablename__ = "users"
    id: Mapped[uuid.UUID] = _uuid()
    email: Mapped[str] = mapped_column(String(320), unique=True)
    name: Mapped[str | None] = mapped_column(String(120))
    password_hash: Mapped[str | None] = mapped_column(
        String(255)
    )  # Argon2; null for email-link-only users
    role: Mapped[UserRole] = mapped_column(
        Enum(UserRole, name="user_role"), default=UserRole.attendee
    )
    created_at: Mapped[datetime] = _created()


class UserSession(Base):
    """[SEC] One logged-in browser. Stores the hash of the cookie token, never the token itself."""

    __tablename__ = "user_sessions"
    token_hash: Mapped[str] = mapped_column(String(64), primary_key=True)  # SHA-256, hex
    user_id: Mapped[uuid.UUID] = mapped_column(
        ForeignKey("users.id", ondelete="CASCADE"), index=True
    )
    expires_at: Mapped[datetime] = mapped_column(DateTime(timezone=True))
    created_at: Mapped[datetime] = _created()


class Event(Base):
    __tablename__ = "events"
    id: Mapped[uuid.UUID] = _uuid()
    title: Mapped[str] = mapped_column(String(120))
    slug: Mapped[str] = mapped_column(String(140), unique=True)
    description: Mapped[str | None] = mapped_column(Text)
    location: Mapped[str | None] = mapped_column(String(200))
    starts_at: Mapped[datetime] = mapped_column(DateTime(timezone=True))
    ends_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))
    capacity: Mapped[int] = mapped_column(Integer)
    status: Mapped[EventStatus] = mapped_column(
        Enum(EventStatus, name="event_status"), default=EventStatus.draft
    )
    created_by: Mapped[uuid.UUID] = mapped_column(ForeignKey("users.id"))
    created_at: Mapped[datetime] = _created()


class Registration(Base):
    __tablename__ = "registrations"
    __table_args__ = (
        # One active registration per person per event
        Index(
            "registrations_event_user_active",
            "event_id",
            "user_id",
            unique=True,
            postgresql_where=text("status <> 'cancelled'"),
        ),
        Index("registrations_event_status", "event_id", "status", "waitlist_position"),
    )
    id: Mapped[uuid.UUID] = _uuid()
    event_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("events.id"))
    user_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("users.id"))
    status: Mapped[RegistrationStatus] = mapped_column(
        Enum(RegistrationStatus, name="registration_status")
    )
    waitlist_position: Mapped[int | None] = mapped_column(Integer)
    created_at: Mapped[datetime] = _created()
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), onupdate=func.now()
    )


class Ticket(Base):
    __tablename__ = "tickets"
    id: Mapped[uuid.UUID] = _uuid()
    registration_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("registrations.id"), unique=True)
    event_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("events.id"))
    revoked_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))  # set on cancel
    created_at: Mapped[datetime] = _created()


class CheckIn(Base):
    """[SEC] Who is in. The unique ticket_id is the database rule that makes double check-in impossible."""

    __tablename__ = "checkins"
    id: Mapped[uuid.UUID] = _uuid()
    ticket_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("tickets.id"), unique=True)
    event_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("events.id"))
    scanned_by: Mapped[uuid.UUID] = mapped_column(ForeignKey("users.id"))
    device_label: Mapped[str | None] = mapped_column(String(60))
    scanned_at: Mapped[datetime] = mapped_column(DateTime(timezone=True))  # phone clock at the door
    synced_at: Mapped[datetime] = _created()


class ScanLog(Base):
    """[SEC] Every scan attempt, including rejected ones and offline duplicates found at sync. Append-only."""

    __tablename__ = "scan_log"
    id: Mapped[uuid.UUID] = _uuid()
    client_scan_id: Mapped[uuid.UUID] = mapped_column(unique=True)  # retries never double-count
    event_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("events.id"), index=True)
    ticket_id: Mapped[uuid.UUID | None]
    scanned_by: Mapped[uuid.UUID] = mapped_column(ForeignKey("users.id"))
    result: Mapped[ScanResult] = mapped_column(Enum(ScanResult, name="scan_result"))
    scanned_at: Mapped[datetime] = mapped_column(DateTime(timezone=True))
    synced_at: Mapped[datetime] = _created()
