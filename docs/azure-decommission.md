# Azure VM decommission runbook

Primary platform is Cloudflare Workers (`understandtech.app`). Moodle on Azure is legacy.

## Prerequisites
- [ ] Learners can register/login on Cloudflare
- [ ] Courses/lessons/tutor work on `/courses/*`
- [ ] Platform health green: https://github.com/nevaquit/understandtech/actions/workflows/platform-health.yml
- [ ] (Optional) Moodle users imported + claimed passwords

## Steps
1. Confirm Workers routes serve apex (`curl -sI https://understandtech.app/api/health` → JSON, not HTML from VM marketing).
2. Disable self-hosted runners in GitHub → Settings → Actions → Runners.
3. Snapshot Azure VM + Postgres.
4. `sudo -u www-data php /var/www/moodle/admin/cli/maintenance.php --enable` on prod.
5. Watch traffic 24–48h; then deallocate staging, then production.
6. Keep a final `pg_dump` in cold storage before deleting the Flexible Server.
7. Cancel Azure spend for unused Public IPs, disks, and App Insights if unused.

## Rollback
Re-enable VM, restore DNS/origin if Workers routes were changed, disable maintenance mode, re-enable runners.
