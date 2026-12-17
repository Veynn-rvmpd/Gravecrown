'use strict';

/**
 * Script de copia de seguridad fechada para GRAVECROWN.
 * Conserva las ultimas 14 copias en DATA_DIR/backups.
 * Uso: node scripts/backup.js
 */

const fs = require('node:fs');
const fsp = require('node:fsp' in fs ? 'node:fs/promises' : 'node:fs/promises');
const path = require('node:path');

const MAX_BACKUPS = 14;

function loadEnv(rootDir) {
  const envPath = path.join(rootDir, '.env');
  if (!fs.existsSync(envPath)) return;
  const raw = fs.readFileSync(envPath, 'utf8');
  for (const line of raw.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eq = trimmed.indexOf('=');
    if (eq <= 0) continue;
    const key = trimmed.slice(0, eq).trim();
    const val = trimmed.slice(eq + 1).trim().replace(/^['"]|['"]$/g, '');
    if (!(key in process.env)) process.env[key] = val;
  }
}

function formatStamp(d) {
  const pad = (n) => String(n).padStart(2, '0');
  return (
    d.getFullYear() +
    '-' +
    pad(d.getMonth() + 1) +
    '-' +
    pad(d.getDate()) +
    '-' +
    pad(d.getHours()) +
    pad(d.getMinutes()) +
    pad(d.getSeconds())
  );
}

async function copyDirIfExists(src, dest) {
  if (!fs.existsSync(src)) return 0;
  await fsp.mkdir(dest, { recursive: true });
  const entries = await fsp.readdir(src, { withFileTypes: true });
  let count = 0;
  for (const entry of entries) {
    const s = path.join(src, entry.name);
    const d = path.join(dest, entry.name);
    if (entry.isDirectory()) {
      count += await copyDirIfExists(s, d);
    } else if (entry.isFile()) {
      await fsp.copyFile(s, d);
      count += 1;
    }
  }
  return count;
}

async function main() {
  const rootDir = path.resolve(__dirname, '..');
  loadEnv(rootDir);
  const dataDir = path.resolve(rootDir, process.env.DATA_DIR || './data');
  const backupsRoot = path.join(dataDir, 'backups');

  if (!fs.existsSync(dataDir)) {
    console.error(`[BACKUP] No existe DATA_DIR: ${dataDir}`);
    process.exit(1);
  }

  await fsp.mkdir(backupsRoot, { recursive: true });
  const stamp = formatStamp(new Date());
  const targetDir = path.join(backupsRoot, `backup-${stamp}`);
  await fsp.mkdir(targetDir, { recursive: true });

  let copied = 0;
  const sqliteFile = path.join(dataDir, 'gravecrown.sqlite');
  if (fs.existsSync(sqliteFile)) {
    let usedSqliteBackup = false;
    try {
      const { DatabaseSync, backup } = require('node:sqlite');
      if (typeof backup === 'function') {
        const db = new DatabaseSync(sqliteFile, { readOnly: true });
        await backup(db, path.join(targetDir, 'gravecrown.sqlite'));
        db.close();
        usedSqliteBackup = true;
        copied += 1;
      }
    } catch {
      usedSqliteBackup = false;
    }
    if (!usedSqliteBackup) {
      await fsp.copyFile(sqliteFile, path.join(targetDir, 'gravecrown.sqlite'));
      copied += 1;
    }
  }

  for (const name of ['users.json', 'scores.json', 'secret.key']) {
    const src = path.join(dataDir, name);
    if (fs.existsSync(src)) {
      await fsp.copyFile(src, path.join(targetDir, name));
      copied += 1;
    }
  }

  copied += await copyDirIfExists(path.join(dataDir, 'saves'), path.join(targetDir, 'saves'));

  // Rotacion: conservar las ultimas 14 copias
  const dirs = (await fsp.readdir(backupsRoot, { withFileTypes: true }))
    .filter((d) => d.isDirectory() && d.name.startsWith('backup-'))
    .map((d) => d.name)
    .sort();

  while (dirs.length > MAX_BACKUPS) {
    const oldest = dirs.shift();
    await fsp.rm(path.join(backupsRoot, oldest), { recursive: true, force: true });
  }

  console.log(`[BACKUP] Copia completada en ${targetDir} (${copied} archivos). Total retenidas: ${dirs.length}`);
}

main().catch((err) => {
  console.error('[BACKUP] Error:', err);
  process.exit(1);
});
