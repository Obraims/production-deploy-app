# Deployment Documentation

## Environment Variables
Copy `.env.example` to `.env` and configure:
- `PORT` (default `3002`)
- `NODE_ENV` (`production`)
- `LOG_LEVEL` (`info`)
- `BACKUP_DIR` (`./backups`)

## CI/CD Pipeline
GitHub Actions (`.github/workflows/ci-cd.yml`) runs on every push and pull request:
1. Installs dependencies (`npm ci`)
2. Runs automated tests (`npm test`)
3. Triggers `DEPLOY_HOOK_URL` on `master` if configured in GitHub Secrets.

## Manual Deployment
Run `./scripts/deploy.sh` or connect the repository to Vercel / Railway / Render.
