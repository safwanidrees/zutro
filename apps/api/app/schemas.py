"""
API contract (request/response shapes). FastAPI turns these into the docs at /docs and /openapi.json.
The website generates its TypeScript types from that: `npm run api:types`.
"""

import uuid
from datetime import datetime
from typing import Annotated, Literal

from pydantic import BaseModel, Field, StringConstraints

Email = Annotated[
    str,
    StringConstraints(
        strip_whitespace=True,
        to_lower=True,
        max_length=320,
        pattern=r"^[^\s@\x00-\x1f]+@[^\s@\x00-\x1f]+\.[^\s@\x00-\x1f]+$",
    ),
]


class RegisterRequest(BaseModel):
    email: Email
    password: str = Field(min_length=8, max_length=128)
    name: Annotated[
        str,
        StringConstraints(
            strip_whitespace=True, min_length=1, max_length=120, pattern=r"^[^\x00-\x1f]+$"
        ),
    ]


class LoginRequest(BaseModel):
    email: Email
    password: str = Field(max_length=128)


class UserOut(BaseModel):
    id: uuid.UUID
    email: str
    name: str | None
    role: Literal["attendee", "organizer", "door_staff"]


class EventCreate(BaseModel):
    title: str = Field(min_length=3, max_length=120)
    description: str | None = Field(default=None, max_length=5000)
    location: str | None = Field(default=None, max_length=200)
    starts_at: datetime
    ends_at: datetime | None = None
    capacity: int = Field(ge=1, le=10_000)


class EventOut(EventCreate):
    id: uuid.UUID
    slug: str
    status: str
    spots_left: int


class ScanRecord(BaseModel):
    client_scan_id: uuid.UUID  # made on the phone, so a retried sync never double-counts
    ticket_id: uuid.UUID | None
    result: Literal["accepted", "duplicate", "invalid", "expired", "wrong_event"]
    scanned_at: datetime


class SyncRequest(BaseModel):
    event_id: uuid.UUID
    device_label: str | None = Field(default=None, max_length=60)
    scans: list[ScanRecord] = Field(max_length=500)
    since: datetime | None = None  # pull check-ins from other phones after this time


class SyncConflict(BaseModel):
    client_scan_id: uuid.UUID
    first_checked_in_at: datetime


class SyncResponse(BaseModel):
    conflicts: list[SyncConflict]  # this phone accepted a ticket another phone had already let in
    checked_in_ticket_ids: list[uuid.UUID]  # so this phone can block them locally
    revoked_ticket_ids: list[uuid.UUID]
    server_time: datetime
