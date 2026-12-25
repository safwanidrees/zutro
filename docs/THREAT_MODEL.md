# Threat model (owner: Huzaifa; to finish in week 1)

| Attack | Example | How we stop it | Status |
|---|---|---|---|
| Fake ticket | Someone makes their own QR | HMAC signature with a secret only the server/door phones know | ✅ designed (`packages/qr`) |
| Screenshot / forwarded ticket | Friend sends a screenshot | Code changes every 10 s, accepted for ±1 step only | ✅ designed |
| Live screen-sharing | Holder video-calls a friend at the door | Can't fully stop; one check-in per ticket limits the damage | accepted risk |
| Same ticket at two doors | Two phones scan it | Unique `checkins.ticket_id`; offline duplicates flagged at sync | ⏳ week 3–4 |
| Guessing other tickets | Enumerating ticket IDs | Random UUIDs + signature; rate limiting | ⏳ |
| Stolen door phone | Attendee list + event key leak | Encrypted local data, delete after the event, rotate the event key | ⏳ week 4 |
| Attendee opens organizer pages | Changing URLs | Role checks on the **server**, not just hidden buttons | 🟡 checks built and tested (`app/security/sessions.py`); every new endpoint must use them |
| Password guessing | Brute force on login | Argon2 hashes, 10 tries per account per 15 min | ✅ (no per-IP limit yet) |
| Stolen login | Copied cookie or leaked database | HttpOnly cookie, only its hash stored, logout ends the session on the server | ✅ |
| Sign-up flood | Many registrations keep the server busy hashing passwords | At most 60 new accounts per minute in total | ✅ (no per-IP limit yet) |
| Weak ticket key | Server started without `QR_MASTER_KEY` | Production refuses to start | ✅ |
| Registering someone else's email | Account made with a stranger's address | Confirm the address by email | ⏳ needs emails (week 3) |
| Leaked secrets | Key committed to GitHub | `.env` git-ignored, secrets only in Vercel/Render | ✅ |
