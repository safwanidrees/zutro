# Threat model (owner: Huzaifa; to finish in week 1)

| Attack | Example | How we stop it | Status |
|---|---|---|---|
| Fake ticket | Someone makes their own QR | HMAC signature with a secret only the server/door phones know | ✅ designed (`packages/qr`) |
| Screenshot / forwarded ticket | Friend sends a screenshot | Code changes every 10 s, accepted for ±1 step only | ✅ designed |
| Live screen-sharing | Holder video-calls a friend at the door | Can't fully stop; one check-in per ticket limits the damage | accepted risk |
| Same ticket at two doors | Two phones scan it | Unique `checkins.ticket_id`; offline duplicates flagged at sync | ⏳ week 3–4 |
| Guessing other tickets | Enumerating ticket IDs | Random UUIDs + signature; rate limiting | ⏳ |
| Stolen door phone | Attendee list + event key leak | Encrypted local data, delete after the event, rotate the event key | ⏳ week 4 |
| Attendee opens organizer pages | Changing URLs | Role checks on the **server**, not just hidden buttons | ⏳ week 3 |
| Password guessing | Brute force on login | Argon2 hashes, rate limiting | ⏳ week 2 |
| Leaked secrets | Key committed to GitHub | `.env` git-ignored, secrets only in Vercel/Render | ✅ |
