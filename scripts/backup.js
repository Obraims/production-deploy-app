const fs = require('fs');
const path = require('path');

const dataFile = path.join(__dirname, '..', 'data', 'db.json');
const backupDir = process.env.BACKUP_DIR || path.join(__dirname, '..', 'backups');

fs.mkdirSync(backupDir, { recursive: true });
const stamp = new Date().toISOString().replace(/[:.]/g, '-');
const dest = path.join(backupDir, `db-backup-${stamp}.json`);

if (fs.existsSync(dataFile)) {
  fs.copyFileSync(dataFile, dest);
  console.log(`Backup created: ${dest}`);
} else {
  fs.writeFileSync(dest, JSON.stringify({ items: [] }, null, 2));
  console.log(`Empty backup initialized: ${dest}`);
}
