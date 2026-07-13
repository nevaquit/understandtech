# understandtech.app Platform Monorepo

Custom plugins, infrastructure-as-code, and edge workers for **understandtech.app** — an AI-augmented certification training platform built on Moodle 4.5 LTS with a deconstructed edge-native architecture (Cloudflare + Azure).

This repository does **not** contain Moodle core. It tracks only the intellectual property and deployment artifacts defined in the [Technical White Paper v2.0](docs/white-paper.md).

## Architecture overview

**Primary platform (Cloudflare Workers):**

- **Web app:** `web/` — Next.js on Workers via OpenNext, D1, KV, R2, Queues
- **AI:** `cloudflare-worker/ai-gateway` at `ai.understandtech.app`
- **Data:** Cloudflare D1 (`understandtech-db`), KV (cache/sessions), Queues (`understandtech-jobs`)

**Legacy (Azure — deprecated, manual dispatch only):**

- Moodle 4.5 on Azure VM, PostgreSQL, Redis — see `deploy.yml` (workflow_dispatch)
- Static marketing on VM — replaced by `web/` routes; `deploy-marketing.yml` deprecated

See [docs/white-paper.md](docs/white-paper.md) for historical architecture.

## Repository layout

| Directory | Purpose |
|-----------|---------|
| `moodle-plugins/` | Custom Moodle plugins (theme, local, mod, block) |
| `cloudflare-worker/` | AI Gateway Worker |
| `web/` | Next.js app on Cloudflare Workers (primary site + LMS API) |
| `infrastructure/` | Bicep, Nginx, PHP-FPM, PgBouncer, runner configs |
| `.github/workflows/` | CI/CD pipelines |
| `scripts/` | Utility and conversion scripts |
| `docs/` | White paper, playbook, toolchain audit |
| `tests/` | E2E (Playwright) and integration tests |

## Local development quick start

```bash
git clone git@github.com:nevaquit/understandtech.git
cd understandtech
cp docker/.env.example docker/.env.local
# Edit docker/.env.local — set POSTGRES_PASSWORD and MOODLE_ADMIN_PASSWORD
docker compose --env-file docker/.env.local up -d --build
```

Moodle: `http://localhost:8080` (plugins mounted from `moodle-plugins/` after first-time Moodle install in the container).

1. Review [Phase 0 toolchain audit](docs/phase-0-toolchain.md) and install missing tools
2. Follow [Creation Playbook](docs/playbook.md) phase by phase
3. Use the project skill: `/understandtech-platform` in Cursor Agent chat

## Documentation

| Document | Description |
|----------|-------------|
| [docs/white-paper.md](docs/white-paper.md) | Architecture and business strategy (v2.0) |
| [docs/playbook.md](docs/playbook.md) | Cursor-driven build sequence with prompts |
| [docs/phase-0-toolchain.md](docs/phase-0-toolchain.md) | Local toolchain audit |

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md) for branch naming, commit format, and PR requirements.

## License

Confidential and proprietary — AI Tech Pros, Inc. See [LICENSE](LICENSE).
