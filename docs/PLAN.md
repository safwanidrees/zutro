# Zutro: Project Plan 🎟️

> **Scan. Zutro. You're in.**

## Overview

Zutro is a website for student events at BTU. Organizers post an event, people register and get a QR ticket, and the door team scans it with their phone. Everything runs in the phone browser, so nobody installs an app. **Goal: the first real event in 6 weeks.**

| Role | Person | Owns | In one line |
|---|---|---|---|
| Web lead | **Abubaker** | The website | Every page people see and click, on phone and laptop |
| Backend + AI lead | **Safwan** | The server and data | Events, registration, waitlist, emails, and the smart features |
| Security lead | **Huzaifa** | Tickets and check-in | Fake-proof QR codes, no double scans, login, security checks |

How the parts fit:

1. The **website** asks the **server** for data and sends it what users do (register, cancel, check in).
2. The **server** saves everything in one **database**.
3. The **security** code lives in both: the server makes and checks the tickets, and the scanner page checks them offline at the door.

```
  Phone / laptop browser                          Render                     Neon / Supabase
 ┌─────────────────────────────┐  HTTPS (JSON)  ┌──────────────────┐        ┌────────────┐
 │ apps/web  (Next.js, Vercel) │ ─────────────▶ │ apps/api         │ ─────▶ │ PostgreSQL │
 │  attendee + organizer pages │                │ (FastAPI, Python)│        └────────────┘
 │  /scan page (PWA, offline)  │ ◀── sync ────  │  security/qr.py  │
 │  @zutro/qr (TypeScript)     │                └──────────────────┘
 └─────────────────────────────┘
      same token logic ◀──── packages/qr/test-vectors.json ────▶ same token logic
```

---

## Tech stack

| Part | Tool | What it is, simply |
|---|---|---|
| Website | **Next.js 16 + TypeScript** | React with pages and routing built in |
| Styling | **Tailwind CSS 4** | Style with short class names, easy to make mobile-friendly |
| Offline website | **PWA (service worker)** | Lets the site be "installed" on a phone and work without internet |
| QR codes | A QR draw library (`qrcode`) + a browser QR scan library (`@zxing/browser` or `qr-scanner`) | One draws the ticket code, one reads it through the phone camera |
| Offline storage | **IndexedDB** (via Dexie) | Saves tickets, the attendee list and pending scans on the phone |
| Server | **Python + FastAPI** | Small, fast Python server, easy to add AI later |
| Database | **PostgreSQL** (hosted on Neon or Supabase) | The main data store, free online hosting |
| Database changes | **SQLAlchemy + Alembic** | Talk to the database from Python and track table changes |
| Emails | **Resend or Brevo** | Sends ticket and waitlist emails |
| AI | **OpenAI or Claude API, plus scikit-learn** | Language features from an AI API, simple predictions with scikit-learn |
| Website hosting | **Vercel** | Free, and gives HTTPS (needed for the phone camera) |
| Server hosting | **Render** (or Railway) | Free or cheap Python hosting |
| Code and teamwork | **GitHub**: pull requests, Issues, Projects board | Where code, tasks and reviews live |
| Automatic checks | **GitHub Actions** | Runs tests and lint on every pull request |
| Errors | **Sentry** (free plan) | Shows us crashes from real users |
| Python tooling | **uv**, **ruff**, **pytest** | Install packages, lint/format, test |
| Website ↔ server types | **openapi-typescript** | Makes TypeScript types from FastAPI's `/openapi.json` |

---

## Repo layout

```
apps/
  web/                  Next.js website (Vercel)          → Abubaker
    src/app/e/[slug]          event page + register
    src/app/login             login / register screens
    src/app/my-tickets        my tickets
    src/app/tickets/[id]      ticket with rotating QR
    src/app/organizer/...     dashboard, create event, attendee list
    src/app/scan              door scanner (offline)
  api/                  FastAPI server (Render)             → Safwan
    app/models.py             database tables
    app/schemas.py            API contract
    app/routers/              events, registration, waitlist, scanner sync
    app/security/qr.py        ticket codes (Python)       → Huzaifa
    alembic/                  database migrations
packages/
  qr/                   ticket codes (TypeScript) + shared test vectors → Huzaifa
docs/                   this plan, threat model, decisions
```

---

## Web lead: the website

**Owner:** Abubaker. **Uses:** Next.js, TypeScript, Tailwind, PWA, QR libraries, Vercel.

You build every page. Phone first: most people will open Zutro on their phone, so design for a small screen, then make it work on a laptop too.

**Pages for attendees**

1. **Event page:** name, date, place, free spots, and a Register button. Shows "Join waitlist" when the event is full.
2. **Register / login:** a simple form. Login itself comes from the security lead; you build the screens.
3. **My tickets:** a list of the events I registered for.
4. **Ticket page:** shows the QR code, which changes every few seconds. Saves the ticket on the phone so it still opens with no internet.
5. **Cancel ticket:** one button, with an "Are you sure?" step.

**Pages for organizers**

1. **Create / edit event:** name, date, place, capacity, description.
2. **Attendee list:** who registered, who is on the waitlist, who checked in. Search by name. Export to CSV.
3. **Live counter:** checked in vs. registered, updating during the event.

**Scanner page (for the door team)**

1. Opens the phone camera in the browser and reads the QR code.
2. Shows a big, clear result: green "Welcome, [name]", red "Already scanned" or red "Not valid".
3. Before the event, downloads the attendee list so it works without internet.
4. Saves scans on the phone while offline and sends them when internet comes back. Shows "12 scans waiting to sync".

**Done when**

- [ ] Every page works on an iPhone (Safari) and an Android phone (Chrome), not just on a laptop
- [ ] The ticket page and scanner work in flight mode
- [ ] Buttons are big enough to tap with a thumb, and text is readable outside at night
- [ ] Every page has loading and error states (no blank screens)

**Watch out**

- The camera only works on HTTPS. Deploy to Vercel in week 1 and always test on a real phone.
- iPhone Safari is the hardest. Test there first, every week.

---

## Backend + AI lead: the server, data and smart features

**Owner:** Safwan. **Uses:** Python, FastAPI, PostgreSQL, SQLAlchemy, Alembic, Resend/Brevo, an AI API, scikit-learn, Render.

You build the server the website talks to, and the database behind it. The AI features come last, once the basics work.

**Week 1 first: the API contract.** Write down every endpoint (address, what goes in, what comes out) in one shared file (`apps/api/app/schemas.py`) before anyone codes. FastAPI makes a docs page from it automatically (`/docs`), so the web lead can build pages against fake data right away.

**Core server**

1. **Database tables:** users, events, registrations (incl. waitlist), tickets, check-ins, scan log. A first draft is in `app/models.py`.
2. **Events:** create, edit, delete, list, with a capacity (max people).
3. **Registration:** register, cancel, list my tickets. Never more people than capacity, even if 50 people click at the same second.
4. **Waitlist automation:** when the event is full, people join the waitlist. When someone cancels, the first person on the waitlist gets the spot automatically and gets an email.
5. **Emails:** "You're registered", "You got a spot from the waitlist", "Event is tomorrow, open your ticket once".
6. **Attendee list + CSV export** for organizers.

**AI features (week 4 and later)**

1. **No-show prediction:** from past events, guess how many registered people won't come, so organizers can let a few more in. Start simple with an average no-show rate, then a small scikit-learn model when there is data.
2. **Event from text:** an organizer pastes a WhatsApp or Instagram event text, and AI fills in the event form (name, date, place).
3. **After-event report:** how many came, when the crowd arrived, and the no-show rate, in a short summary.

Pick one AI feature and finish it well rather than three half done. No-show prediction is the best interview story.

**Done when**

- [ ] Every endpoint has a test (pytest), and tests run on every pull request
- [ ] Capacity can never be overbooked, shown by a test that sends many registrations at once
- [ ] The waitlist moves up automatically, shown by a test
- [ ] The server is online with a public HTTPS address
- [ ] One AI feature works on real data from the first event

**Watch out**

- Handle registrations inside a database transaction (a "lock", `SELECT … FOR UPDATE` on the event row), or two people can get the last spot.
- Never send personal data (names, emails) to the AI API without telling users. Use counts and times instead.

---

## Security lead: tickets, check-in and login

**Owner:** Huzaifa. **Uses:** Python (inside the FastAPI server), TypeScript (inside the scanner page), PostgreSQL, OWASP ZAP, pytest.

You own the part that makes Zutro more than a tutorial project. Your code lives inside the server and the scanner page, so you work closely with both other leads.

**Fake-proof QR tickets**

1. Every ticket gets its own secret key, stored on the server.
2. The ticket page turns that secret plus the current time into a code that changes every 10 seconds (the same idea as a 2FA app code). A screenshot is useless 10 seconds later.
3. The scanner checks the code: right ticket, right event, not too old.
4. The code-making and code-checking logic is written once and shared, so the website and the server do it exactly the same way.

✅ **Already started:** `packages/qr` (TypeScript) and `apps/api/app/security/qr.py` (Python) implement this, and both are tested against the same `packages/qr/test-vectors.json`. Design:

```
QR_MASTER_KEY (server only)
  └─ event key    = HMAC-SHA256(master, event id)       → door-team phones, before the event
       └─ ticket secret = HMAC-SHA256(event key, ticket id)  → only the ticket holder's phone
QR = Z1.<event>.<ticket>.<time step>.<HMAC(ticket secret, event.ticket.step)>   step = 10 s
```

Because ticket secrets are derived from the event key, the scanner can check any ticket **offline**. It accepts ±1 step (about 20 s) for phone clock drift.

**No double scans**

1. The server saves each check-in only once (a database rule, the unique `checkins.ticket_id`, makes a second check-in for the same ticket impossible).
2. Two phones scanning the same ticket at the same time: only one wins, and the other shows "Already scanned".
3. Offline scans: when phones sync later, find tickets scanned on two phones and flag them for the organizer (`scan_log`).

**Login and roles**

1. Accounts with email + password (passwords stored with Argon2), or email login links.
2. Three roles: attendee, organizer, door staff. An attendee can never open the organizer pages or the scanner.
3. Limit how fast someone can try logins or scans (rate limiting).
4. The attendee list saved on scanner phones is encrypted and deleted after the event.

**Security checks for the whole team**

1. Write a one-page **threat model** (`docs/THREAT_MODEL.md`) in week 1: what could an attacker try (fake tickets, screenshots, stealing the attendee list, guessing other people's tickets) and how we stop it.
2. Review every pull request from an attacker's view.
3. Run OWASP ZAP against the website before the first event and fix what it finds.
4. Make sure secrets (keys, passwords) are never in the code on GitHub.

**Done when**

- [ ] A screenshot of a ticket fails after 10 seconds
- [ ] Scanning the same ticket twice, even on two phones, gives "Already scanned" or a flag after sync
- [ ] An attendee account cannot reach the organizer or scanner pages (tested)
- [ ] The threat model is written, the ZAP scan is done, and all serious findings are fixed

---

## Week by week

Week 2 ends with a real-phone test in a basement. Week 6 is the first real event.

| Week | Web lead | Backend + AI lead | Security lead |
|---|---|---|---|
| 1 | Project setup, deploy to Vercel, all pages with fake data | API contract, database tables, server online | Threat model, ticket code design, login plan |
| 2 | Event page, register, my tickets, ticket page with QR | Events + registration endpoints, capacity lock | Login + roles, ticket codes in server and website |
| 3 | Scanner page (online), organizer pages | Waitlist automation, emails | Check-in endpoint, no double scans, roles |
| 4 | Scanner offline mode and sync | First AI feature, CSV export | Sync conflicts, encrypted attendee list on phones |
| 5 | Live counter, polish, iPhone fixes | AI feature finished, bug fixes | ZAP scan, review of all code, fixes |
| 6 | Test run with ~20 friends, then the real event | Same | Same |

**Checkpoint at the end of week 2:** walk into a basement with a real iPhone and a real Android phone. If the ticket page or scanner doesn't work offline, the fallback is the organizer's phone hotspot plus online scanning.

---

## Deployment

| What | Where | Root folder | Settings |
|---|---|---|---|
| Website | **Vercel** | `apps/web` | Framework: Next.js (auto). Env: `NEXT_PUBLIC_API_URL` = the Render URL |
| Server | **Render** | `apps/api` | Uses `render.yaml` (Blueprint). Env: `DATABASE_URL`, `QR_MASTER_KEY`, `CORS_ORIGINS` = the Vercel URL |
| Database | **Neon** or **Supabase** | none | Copy the connection string into Render as `postgresql+psycopg://…` |

Every pull request gets a Vercel preview link. Merging to `main` deploys to production.

---

## Team rules

1. Everyone codes their own part. You can help others, but the owner decides.
2. Nobody pushes straight to `main`. Every change is a pull request that someone else reviews.
3. Keep pull requests small (under about 300 lines) so reviews are quick.
4. Tests and checks must be green before merging.
5. One short check-in every week: what I did, what I do next, where I'm stuck.
6. Tasks live on the GitHub Projects board, one issue per task.
7. No personal data (names, emails) in code, logs or screenshots on GitHub.

## Decide at the kickoff

- [ ] Day and time of the weekly check-in
- [ ] Which student association event is the first real one, and its date
- [ ] Offline double scans: one scanner per entrance, or accept that two offline phones are only flagged after sync
- [ ] Which AI feature we build first (suggestion: no-show prediction)
- [ ] Who sets up the GitHub repo, board, and the Vercel/Render accounts
