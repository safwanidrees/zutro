# Contributing to Zutro

## Who owns what

| Area | Owner | Paths |
|---|---|---|
| Website (all pages, incl. scanner UI) | Abubaker | `apps/web/**` |
| Server, data, emails, AI | Safwan | `apps/api/**` (except `app/security`) |
| Tickets, check-in, login, security | Huzaifa | `packages/qr/**`, `apps/api/app/security/**`, scanner sync, anything marked `[SEC]` |
| API contract | Safwan + Abubaker | `apps/api/app/schemas.py` |

`.github/CODEOWNERS` requests reviews from the owners automatically.

## Workflow

1. Pick or create a GitHub Issue on the Projects board and assign yourself.
2. `git checkout main && git pull`
3. `git checkout -b feat/short-name` (or `fix/…`, `sec/…`, `docs/…`)
4. Commit small, clear changes, for example: `feat(scan): offline scan queue`
5. Run the checks for your part:
   - Website: `npm run lint && npm run typecheck && npm test && npm run build`
   - Server: `npm run lint:api && npm run test:api`
     (login tests need a local Postgres: run `createdb zutro_test` once, or set `TEST_DATABASE_URL`; without it they are skipped)
6. Push and open a PR. Fill in the template and add screenshots for UI changes.
7. **At least one other person reviews.** Anything touching tickets, check-in or login needs Huzaifa's review.
8. Squash-merge once CI is green and the PR is approved. Delete the branch.

## Rules

- No direct pushes to `main` (turn on branch protection in GitHub → Settings → Branches).
- Keep PRs under about 300 lines.
- Never commit secrets (`.env*`, keys) or personal data (names, emails) in code, logs or screenshots.
- Database changes: edit `apps/api/app/models.py`, run `npm run db:revision "what changed"`, and commit the migration.
- Ticket-code changes: change `packages/qr` **and** `apps/api/app/security/qr.py` in the same PR. If the format changes, regenerate vectors with `node packages/qr/scripts/make-vectors.ts`.
