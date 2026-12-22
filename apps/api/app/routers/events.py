"""Events + registration + waitlist. Owner: backend (Safwan)."""

import uuid

from fastapi import APIRouter, Depends, HTTPException, status

from app.models import UserRole
from app.schemas import EventCreate, EventOut
from app.security.sessions import require_role

router = APIRouter(prefix="/events", tags=["events"])

NOT_YET = HTTPException(status.HTTP_501_NOT_IMPLEMENTED, "Not implemented yet")


@router.get("", response_model=list[EventOut])
def list_events() -> list[EventOut]:
    raise NOT_YET


@router.post(
    "",
    response_model=EventOut,
    status_code=status.HTTP_201_CREATED,
    dependencies=[Depends(require_role(UserRole.organizer))],
)
def create_event(body: EventCreate) -> EventOut:
    raise NOT_YET


@router.get("/{slug}", response_model=EventOut)
def get_event(slug: str) -> EventOut:
    raise NOT_YET


@router.post("/{event_id}/register", status_code=status.HTTP_201_CREATED)
def register(event_id: uuid.UUID) -> dict[str, str]:
    # TODO(backend): in ONE transaction, lock the event row (SELECT ... FOR UPDATE),
    # count confirmed registrations, then confirm + issue a ticket, or waitlist.
    raise NOT_YET


@router.post("/{event_id}/cancel")
def cancel(event_id: uuid.UUID) -> dict[str, str]:
    # TODO(backend): in the SAME transaction, cancel, revoke the ticket and promote
    # the first waitlisted person (confirm + ticket + email).
    raise NOT_YET
