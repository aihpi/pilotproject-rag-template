# Security Policy

## Status: prototype

This repository is a **research and teaching prototype**, not a hardened product. It has not been security-audited and carries **no security guarantee for production use**. If you deploy it beyond a local or internal experiment, treat it as your own system: review the code, review the dependencies, and put it behind your own authentication, network and logging controls.

## Supported versions

Security fixes go into the newest [release](https://github.com/aihpi/pilotproject-rag-template/releases) only. Older releases get no fixes; update to the newest one.

## Reporting a vulnerability

Report a vulnerability privately through [Report a vulnerability](https://github.com/aihpi/pilotproject-rag-template/security/advisories/new) in the repository's Security tab. Only the maintainers see the report. Do not open a public issue for it. Reports are handled on a best-effort basis; there is no guaranteed response time.

## Before you deploy

- **Change the default credentials.** `.env.example` ships
  `CHAINLIT_AUTH_USERNAME=admin` / `CHAINLIT_AUTH_PASSWORD=admin` as a local
  development convenience. Change them for every deployment, or drop the
  fallback login entirely and use OAuth.
- **Set `CHAINLIT_AUTH_SECRET`** to a long random value, unique per environment.
  The placeholder in `.env.example` is not a secret.
- **Keep API keys in `.env` only.** `LITELLM_API_KEY`, `QDRANT_API_KEY`,
  `OAUTH_GITHUB_CLIENT_SECRET` and friends belong in the gitignored `.env`, never
  in a YAML config, a commit or a docs example. Rotate anything that has been
  committed by mistake.
- **Do not expose Qdrant or Postgres.** The bundled `docker-compose.yml`
  publishes their ports for convenience on a developer machine.
- **Mind your corpus.** Everything you ingest becomes retrievable by any user who
  can log in, and chunks are sent to whichever model gateway you configure.
  Profiles and retrieval filters are a convenience, not an access-control layer.
