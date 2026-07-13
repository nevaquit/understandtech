# Cloudflare cutover checklist

## Done
- [x] Next.js on Workers (OpenNext)
- [x] D1 schema + lesson/lab seed
- [x] Marketing site restored
- [x] LMS UI (courses, lessons, tutor, CTF)
- [x] Auth gate on `/dashboard` and `/courses/*`
- [x] OG image (`/og-image.png`)
- [x] Claim-account flow for migrated users (`POST /api/auth/set-password`)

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

## Remaining (ops)
- [ ] Produce `exports/users.json` on the Azure VM and run the import
- [ ] Decommission Azure Moodle VM / Postgres when traffic is fully on Workers
- [ ] Optional: Stripe / Postmark / Stream video
