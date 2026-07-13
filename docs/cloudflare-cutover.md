# Cloudflare cutover checklist

## Done
- [x] Next.js on Workers (OpenNext)
- [x] D1 schema + lesson/lab seed
- [x] Marketing site restored
- [x] LMS UI (courses, lessons, tutor, CTF)
- [x] Auth gate on `/dashboard` and `/courses/*`
- [x] OG image (`/og-image.png`)
- [x] Claim-account flow for migrated users (`POST /api/auth/set-password`)
- [x] Homepage stats driven from live D1 counts
- [x] Azure auto CI disabled (E2E cron + Moodle deploy PR) — manual only
- [x] Lesson progress tracking (`lesson_progress` + mark-complete API)
- [x] XP / daily streaks on lesson complete + lab flags
- [x] Learner dashboard shows XP, streak, and per-course progress
- [x] Cloudflare Playwright smoke workflow (`platform-smoke.yml`)

## CI after cutover

| Workflow | Mode |
|----------|------|
| `deploy-web.yml` | Auto on `web/**` push |
| `deploy-ai-gateway.yml` | Auto on AI gateway push |
| `platform-health.yml` | Every 15 minutes |
| `platform-smoke.yml` | Every 6h + after web deploy |
| `test.yml` | Push/PR (lint + worker tests) |
| `e2e.yml` | **Manual only** (Moodle staging) |
| `deploy.yml` (Moodle) | **Manual only** |
| `origin-health.yml` / `deploy-marketing.yml` / seeds | **Manual only** |

## Blocked: Azure Postgres → D1 user import
Requires an export from the Moodle VM (not available in this workspace):

```bash
# On Azure VM with psql + DATABASE_URL
mkdir -p exports
psql "$DATABASE_URL" -t -A -c \
  "SELECT json_agg(row_to_json(t)) FROM (
     SELECT id::text, email, firstname, lastname
     FROM mdl_user WHERE deleted = 0 AND email <> ''
   ) t;" > exports/users.json
```

Then from the monorepo:

```bash
node scripts/migrate-azure-export.mjs --file exports/users.json --table users --remote
```

Migrated users have **no password hash**. They use **Claim account** on `/login` to set a Cloudflare-native password.

## Decommission Azure VM (ops runbook)

When Cloudflare LMS + user import are verified:

1. **DNS** — Confirm `understandtech.app` / `www` Workers routes only (no VM origin for `/`).
2. **Disable runners** — Stop GitHub self-hosted runners on staging/production VMs.
3. **Snapshot** — Azure VM + Postgres backup / snapshot for rollback.
4. **Drain** — Put Moodle in maintenance mode; confirm no traffic in Nginx access logs.
5. **Deallocate** — Stop staging VM first, then production; delete after soak period.
6. **Postgres** — Export final dump to cold storage; delete Flexible Server when unused.
7. **Key Vault / secrets** — Rotate or retire Moodle-only secrets; keep CF Worker secrets.
8. **Repo cleanup** — Leave Azure workflows as `workflow_dispatch` archive; do not delete until soak complete.

## Remaining (ops)
- [ ] Produce `exports/users.json` on the Azure VM and run the import
- [ ] Follow decommission runbook above
- [ ] Optional: Stripe / Postmark / Stream video
