"""
API contract (request/response shapes). FastAPI turns these into the docs at /docs and /openapi.json.
The website generates its TypeScript types from that: `npm run api:types`.
"""

import uuid
from datetime import datetime
from typing import Literal

from pydantic import BaseModel, Field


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
