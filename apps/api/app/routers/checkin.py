"""Scanner endpoints. Owner: security (Huzaifa), with backend review."""

from fastapi import APIRouter, HTTPException, status

from app.schemas import SyncRequest, SyncResponse

router = APIRouter(prefix="/scanner", tags=["scanner"])


@router.post("/sync", response_model=SyncResponse)
def sync(body: SyncRequest) -> SyncResponse:
    # TODO(security):
    #  - door_staff role required, rate limited
    #  - insert every scan into scan_log (skip a client_scan_id already stored: idempotent)
    #  - insert accepted scans into checkins; a unique violation on ticket_id → conflict (flag it)
    #  - return check-ins from other phones since `since` + revoked tickets
    raise HTTPException(status.HTTP_501_NOT_IMPLEMENTED, "Not implemented yet")
