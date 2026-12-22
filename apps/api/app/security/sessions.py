"""Login sessions and role checks. Owner: security (Huzaifa).

The browser holds a random token in an HttpOnly cookie. The database stores only its hash,
so a leaked database does not contain usable logins, and logout really ends the session.

    @router.get("/organizer/events")
    def mine(user: Annotated[User, Depends(require_role(UserRole.organizer))]): ...
"""

import hashlib
import secrets
from collections.abc import Callable
from datetime import UTC, datetime, timedelta
from typing import Annotated

from fastapi import Depends, HTTPException, Request, Response, status
from sqlalchemy import delete, select
from sqlalchemy.orm import Session

from app.config import settings
from app.db import get_db
from app.models import User, UserRole, UserSession

SESSION_LIFETIME = timedelta(days=30)
SECURE_COOKIE = settings.environment == "production"
# Browsers accept a __Host- cookie only over HTTPS and only from this exact host
COOKIE_NAME = "__Host-zutro_session" if SECURE_COOKIE else "zutro_session"

Db = Annotated[Session, Depends(get_db)]


def _hash(token: str) -> str:
    return hashlib.sha256(token.encode()).hexdigest()


def start_session(db: Session, response: Response, user: User) -> None:
    """Adds the session and sets the cookie. The caller commits."""
    now = datetime.now(UTC)
    db.execute(
        delete(UserSession).where(UserSession.user_id == user.id, UserSession.expires_at <= now)
    )
    token = secrets.token_urlsafe(32)
    db.add(UserSession(token_hash=_hash(token), user_id=user.id, expires_at=now + SESSION_LIFETIME))
    response.set_cookie(
        COOKIE_NAME,
        token,
        max_age=int(SESSION_LIFETIME.total_seconds()),
        path="/",
        httponly=True,
        secure=SECURE_COOKIE,
        samesite="lax",
    )


def end_session(db: Session, request: Request, response: Response) -> None:
    """Deletes the session and the cookie. The caller commits."""
    if token := request.cookies.get(COOKIE_NAME):
        db.execute(delete(UserSession).where(UserSession.token_hash == _hash(token)))
    response.delete_cookie(
        COOKIE_NAME, path="/", httponly=True, secure=SECURE_COOKIE, samesite="lax"
    )


def current_user(request: Request, db: Db) -> User:
    token = request.cookies.get(COOKIE_NAME)
    user = token and db.scalar(
        select(User)
        .join(UserSession, UserSession.user_id == User.id)
        .where(UserSession.token_hash == _hash(token), UserSession.expires_at > datetime.now(UTC))
    )
    if not user:
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, "Not logged in")
    return user


CurrentUser = Annotated[User, Depends(current_user)]


def require_role(*roles: UserRole) -> Callable[[User], User]:
    def check(user: CurrentUser) -> User:
        if user.role not in roles:
            raise HTTPException(status.HTTP_403_FORBIDDEN, "You don't have access to this")
        return user

    return check
