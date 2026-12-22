# Production Runbook

## Health & Monitoring
- **Health Check:** `GET /health` → returns `{ status: "ok", env, uptimeSeconds }`.
- **Metrics:** `GET /metrics` → returns `{ requestsTotal, errorsTotal, uptimeSeconds, memoryMB }`.
- **Logs:** All requests and unhandled errors are emitted as structured JSON to `stdout`.

## Database Backups & Restore
- **Create Backup:** `npm run backup` writes a timestamped snapshot to `BACKUP_DIR`.
- **Restore:** Copy the desired `backups/db-backup-*.json` file to `data/db.json` and restart the service.

## Incident Response
1. Check `/health` and `/metrics` for elevated `errorsTotal` or memory spikes.
2. Inspect structured JSON logs for `unhandled_error` entries.
3. Roll back to the previous GitHub commit or Vercel deployment if needed.
