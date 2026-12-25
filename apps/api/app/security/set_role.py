"""Gives an existing account a role. There is deliberately no web endpoint for this.

uv run python -m app.security.set_role someone@example.com organizer
"""

import argparse

from sqlalchemy import select

from app.db import SessionLocal
from app.models import User, UserRole


def main() -> None:
    parser = argparse.ArgumentParser(description="Give an existing account a role")
    parser.add_argument("email")
    parser.add_argument("role", choices=[r.value for r in UserRole])
    args = parser.parse_args()
    with SessionLocal() as db:
        user = db.scalar(select(User).where(User.email == args.email.strip().lower()))
        if user is None:
            parser.error("no account with that email: register on the website first")
        user.role = UserRole(args.role)
        db.commit()
    print(f"Done: the account is now {args.role}")


if __name__ == "__main__":
    main()
