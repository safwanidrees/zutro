# Zutro 🎟️

**Scan. Zutro. You're in.**

A website for student events at BTU. Organizers post an event, people register and get a QR ticket, and the door team scans it with their phone. Everything runs in the phone browser, so nobody installs an app.

- 🔐 Fake-proof QR codes that change every 10 seconds, so screenshots don't work
- 📶 Scanning works without internet (basement halls!)
- 🚫 The same ticket can't be scanned twice, even on two phones
- ⏳ When someone cancels, the next person on the waitlist gets the spot automatically

📋 **The plan:** [docs/PLAN.md](docs/PLAN.md) covers roles, tech stack, the week-by-week schedule and how the hard parts work.

| Part | Owner | Folder | Tech | Hosting |
|---|---|---|---|---|
| Website (incl. scanner page) | Abubaker | `apps/web` | Next.js, TypeScript, Tailwind, PWA | Vercel |
| Server + AI | Safwan | `apps/api` | Python, FastAPI, SQLAlchemy, Alembic | Render |
| Tickets + check-in security | Huzaifa | `packages/qr`, `apps/api/app/security` | TypeScript + Python | (inside both) |

## Getting started

You need **Node 22+**, **Python 3.13+** and **[uv](https://docs.astral.sh/uv/)** (`brew install uv`).

```bash
git clone https://github.com/safwanidrees/zutro.git
cd zutro
npm install                                   # website + QR package
(cd apps/api && uv sync)                      # server

cp apps/web/.env.example apps/web/.env.local
cp apps/api/.env.example apps/api/.env        # set DATABASE_URL + QR_MASTER_KEY

npm run dev:api    # http://localhost:8000      (API docs at /docs)
npm run dev:web    # http://localhost:3000
```

| Command | What it does |
|---|---|
| `npm run dev:web` / `npm run dev:api` | Run the website / the server |
| `npm test` / `npm run test:api` | Website + QR tests (Vitest) / server tests (pytest) |
| `npm run lint` / `npm run lint:api` | Lint the website / the server (ruff) |
| `npm run typecheck` | Type-check TypeScript |
| `npm run build` | Production build of the website |
| `npm run db:revision "add events"` | Make a migration after changing `apps/api/app/models.py` |
| `npm run db:migrate` | Apply migrations to `DATABASE_URL` |
| `npm run api:types` | Regenerate the website's TypeScript types from the running API |

## Deployment

- **Website → Vercel:** *Add New Project* → import this repo → **Root Directory `apps/web`**. Set `NEXT_PUBLIC_API_URL` to the Render URL. Every PR gets a preview link.
- **Server → Render:** *New → Blueprint* → pick this repo (it reads [`render.yaml`](render.yaml)). Set `DATABASE_URL`, `QR_MASTER_KEY` and `CORS_ORIGINS` (= the Vercel URL).
- **Database → Neon or Supabase:** create a Postgres database and use its URL as `DATABASE_URL` (`postgresql+psycopg://…`).

Generate secrets with `openssl rand -base64 32`. Never commit them.

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md). Short version: make a branch, open a PR, get a review, merge. Nobody pushes to `main`.
