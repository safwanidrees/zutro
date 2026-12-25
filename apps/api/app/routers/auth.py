"""Register, login, logout. Owner: security (Huzaifa)."""

from fastapi import APIRouter, HTTPException, Request, Response, status
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError

from app.models import User, UserRole
from app.schemas import LoginRequest, RegisterRequest, UserOut
from app.security.passwords import hash_password, verify_password
from app.security.rate_limit import login_limiter, register_limiter
from app.security.sessions import CurrentUser, Db, end_session, start_session

router = APIRouter(prefix="/auth", tags=["auth"])


@router.post("/register", response_model=UserOut, status_code=status.HTTP_201_CREATED)
def register(body: RegisterRequest, response: Response, db: Db) -> User:
    if not register_limiter.hit("all"):
        raise HTTPException(
            status.HTTP_429_TOO_MANY_REQUESTS,
            "Too many new accounts right now. Try again in a minute.",
        )
    # Everyone starts as an attendee. Other roles are given with app/security/set_role.py.
    user = User(
        email=body.email,
        name=body.name,
        password_hash=hash_password(body.password),
        role=UserRole.attendee,
    )
    db.add(user)
    try:
        db.flush()
    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status.HTTP_409_CONFLICT, "An account with this email already exists"
        ) from None
    start_session(db, response, user)
    db.commit()
    return user


@router.post("/login", response_model=UserOut)
def login(body: LoginRequest, response: Response, db: Db) -> User:
    if not login_limiter.hit(body.email):
        raise HTTPException(
            status.HTTP_429_TOO_MANY_REQUESTS, "Too many attempts. Try again in 15 minutes."
        )
    user = db.scalar(select(User).where(User.email == body.email))
    # The same answer for a wrong password and an unknown email
    if not verify_password(body.password, user.password_hash if user else None) or user is None:
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, "Wrong email or password")
    login_limiter.reset(body.email)
    start_session(db, response, user)
    db.commit()
    return user


@router.post("/logout", status_code=status.HTTP_204_NO_CONTENT)
def logout(request: Request, response: Response, db: Db) -> None:
    end_session(db, request, response)
    db.commit()


@router.get("/me", response_model=UserOut)
def me(user: CurrentUser) -> User:
    return user
