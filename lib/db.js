'use strict';

const fs = require('node:fs');
const fsp = require('node:fs/promises');
const path = require('node:path');
const crypto = require('node:crypto');

function compareScores(a, b) {
  if (b.maxFloor !== a.maxFloor) return b.maxFloor - a.maxFloor;
  if (b.score !== a.score) return b.score - a.score;
  return a.createdAt - b.createdAt;
}

class KeyedLock {
  constructor() {
    this.queues = new Map();
  }

  run(key, fn) {
    const prev = this.queues.get(key) || Promise.resolve();
    const next = prev.then(fn, fn);
    const tail = next.catch(() => {});
    this.queues.set(key, tail);
    tail.finally(() => {
      if (this.queues.get(key) === tail) {
        this.queues.delete(key);
      }
    });
    return next;
  }
}

async function atomicWriteJson(filePath, data) {
  const dir = path.dirname(filePath);
  await fsp.mkdir(dir, { recursive: true });
  const tmpPath = path.join(
    dir,
    `.${path.basename(filePath)}.${process.pid}.${crypto.randomBytes(4).toString('hex')}.tmp`
  );
  const payload = JSON.stringify(data);
  await fsp.writeFile(tmpPath, payload, { encoding: 'utf8', mode: 0o600 });
  await fsp.rename(tmpPath, filePath);
}

async function readJsonSafe(filePath, fallback) {
  try {
    const raw = await fsp.readFile(filePath, 'utf8');
    return JSON.parse(raw);
  } catch (err) {
    if (err && err.code === 'ENOENT') return fallback;
    throw err;
  }
}

class JsonStore {
  constructor(dataDir) {
    this.engine = 'json';
    this.dataDir = dataDir;
    this.usersFile = path.join(dataDir, 'users.json');
    this.scoresFile = path.join(dataDir, 'scores.json');
    this.savesDir = path.join(dataDir, 'saves');
    this.lock = new KeyedLock();

    this.usersById = new Map();
    this.usersByNameLower = new Map();
    this.scoresSorted = [];
    this.seedKeys = new Set();
  }

  async init() {
    await fsp.mkdir(this.dataDir, { recursive: true });
    await fsp.mkdir(this.savesDir, { recursive: true });

    const users = await readJsonSafe(this.usersFile, []);
    if (Array.isArray(users)) {
      for (const u of users) {
        if (u && u.id && u.usernameLower) {
          this.usersById.set(u.id, u);
          this.usersByNameLower.set(u.usernameLower, u);
        }
      }
    }

    const scores = await readJsonSafe(this.scoresFile, []);
    if (Array.isArray(scores)) {
      this.scoresSorted = scores.filter((s) => s && s.id && s.playerKey && s.seed);
      this.scoresSorted.sort(compareScores);
      for (const s of this.scoresSorted) {
        this.seedKeys.add(`${s.playerKey}::${s.seed}`);
      }
    }
  }

  async findUserByUsername(usernameLower) {
    return this.usersByNameLower.get(usernameLower) || null;
  }

  async findUserById(id) {
    return this.usersById.get(id) || null;
  }

  async createUser(user) {
    return this.lock.run('users', async () => {
      if (this.usersByNameLower.has(user.usernameLower)) {
        const err = new Error('El nombre de usuario ya existe');
        err.code = 'DUPLICATE_USER';
        throw err;
      }
      this.usersById.set(user.id, user);
      this.usersByNameLower.set(user.usernameLower, user);
      await atomicWriteJson(this.usersFile, Array.from(this.usersById.values()));
      return user;
    });
  }

  async deleteUser(userId) {
    await this.lock.run('users', async () => {
      const user = this.usersById.get(userId);
      if (user) {
        this.usersById.delete(userId);
        this.usersByNameLower.delete(user.usernameLower);
        await atomicWriteJson(this.usersFile, Array.from(this.usersById.values()));
      }
    });

    await this.lock.run(`save:${userId}`, async () => {
      const saveFile = path.join(this.savesDir, `${userId}.json`);
      await fsp.rm(saveFile, { force: true });
    });

    await this.lock.run('scores', async () => {
      const before = this.scoresSorted.length;
      this.scoresSorted = this.scoresSorted.filter((s) => s.userId !== userId);
      if (this.scoresSorted.length !== before) {
        this.seedKeys.clear();
        for (const s of this.scoresSorted) {
          this.seedKeys.add(`${s.playerKey}::${s.seed}`);
        }
        await atomicWriteJson(this.scoresFile, this.scoresSorted);
      }
    });
  }

  async getSave(userId) {
    const saveFile = path.join(this.savesDir, `${userId}.json`);
    return readJsonSafe(saveFile, null);
  }

  async putSave(userId, data, updatedAt) {
    return this.lock.run(`save:${userId}`, async () => {
      const saveFile = path.join(this.savesDir, `${userId}.json`);
      const record = { userId, updatedAt, data };
      await atomicWriteJson(saveFile, record);
      return record;
    });
  }

  async hasScoreForSeed(playerKey, seed) {
    return this.seedKeys.has(`${playerKey}::${seed}`);
  }

  async insertScore(record) {
    return this.lock.run('scores', async () => {
      const key = `${record.playerKey}::${record.seed}`;
      if (this.seedKeys.has(key)) {
        const err = new Error('Ya se envio una puntuacion para esta semilla');
        err.code = 'DUPLICATE_SEED_SCORE';
        throw err;
      }
      this.seedKeys.add(key);
      this.scoresSorted.push(record);
      this.scoresSorted.sort(compareScores);
      await atomicWriteJson(this.scoresFile, this.scoresSorted);

      const rank = this.scoresSorted.findIndex((s) => s.id === record.id) + 1;
      return { record, rank };
    });
  }

  async queryLeaderboard({ charId = '', week = false, userId = '', limit = 100 }) {
    const cutoff = week ? Date.now() - 7 * 24 * 60 * 60 * 1000 : 0;
    const results = [];
    for (const entry of this.scoresSorted) {
      if (charId && entry.charId !== charId) continue;
      if (week && entry.createdAt < cutoff) continue;
      if (userId && entry.userId !== userId) continue;
      results.push(entry);
      if (results.length >= limit) break;
    }
    return results;
  }

  async close() {}
}

class SqliteStore {
  constructor(dataDir, DatabaseSync) {
    this.engine = 'sqlite';
    this.dataDir = dataDir;
    this.DatabaseSync = DatabaseSync;
    this.dbPath = path.join(dataDir, 'gravecrown.sqlite');
    this.db = null;
  }

  async init() {
    await fsp.mkdir(this.dataDir, { recursive: true });
    this.db = new this.DatabaseSync(this.dbPath);
    this.db.exec(`
      PRAGMA journal_mode = WAL;
      PRAGMA synchronous = NORMAL;
      PRAGMA foreign_keys = ON;

      CREATE TABLE IF NOT EXISTS meta (
        key TEXT PRIMARY KEY,
        value TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS users (
        id TEXT PRIMARY KEY,
        username TEXT NOT NULL,
        username_lower TEXT NOT NULL UNIQUE,
        password_hash TEXT NOT NULL,
        salt TEXT NOT NULL,
        created_at INTEGER NOT NULL
      );

      CREATE TABLE IF NOT EXISTS saves (
        user_id TEXT PRIMARY KEY,
        data_json TEXT NOT NULL,
        updated_at INTEGER NOT NULL,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
      );

      CREATE TABLE IF NOT EXISTS scores (
        id TEXT PRIMARY KEY,
        user_id TEXT,
        player_key TEXT NOT NULL,
        username TEXT NOT NULL,
        username_lower TEXT NOT NULL,
        char_id TEXT NOT NULL,
        seed TEXT NOT NULL,
        max_floor INTEGER NOT NULL,
        score INTEGER NOT NULL,
        kills INTEGER NOT NULL,
        elites INTEGER NOT NULL,
        guardians INTEGER NOT NULL,
        gold INTEGER NOT NULL,
        ascension INTEGER NOT NULL,
        turns INTEGER NOT NULL,
        cause TEXT NOT NULL,
        verified INTEGER NOT NULL DEFAULT 0,
        created_at INTEGER NOT NULL
      );

      CREATE UNIQUE INDEX IF NOT EXISTS idx_scores_player_seed
        ON scores(player_key, seed);
      CREATE INDEX IF NOT EXISTS idx_scores_rank
        ON scores(max_floor DESC, score DESC, created_at ASC);
      CREATE INDEX IF NOT EXISTS idx_scores_char_rank
        ON scores(char_id, max_floor DESC, score DESC, created_at ASC);
      CREATE INDEX IF NOT EXISTS idx_scores_created
        ON scores(created_at DESC);
      CREATE INDEX IF NOT EXISTS idx_scores_user
        ON scores(user_id);
    `);

    await this._migrateFromJsonIfNeeded();
  }

  async _migrateFromJsonIfNeeded() {
    const flag = this.db.prepare('SELECT value FROM meta WHERE key = ?').get('migrated_json_v1');
    if (flag) return;

    const usersFile = path.join(this.dataDir, 'users.json');
    const scoresFile = path.join(this.dataDir, 'scores.json');
    const savesDir = path.join(this.dataDir, 'saves');

    const users = await readJsonSafe(usersFile, []);
    const scores = await readJsonSafe(scoresFile, []);

    const hasUsers = Array.isArray(users) && users.length > 0;
    const hasScores = Array.isArray(scores) && scores.length > 0;

    let migratedUsers = 0;
    let migratedSaves = 0;
    let migratedScores = 0;

    this.db.exec('BEGIN IMMEDIATE');
    try {
      const insertUser = this.db.prepare(
        `INSERT OR IGNORE INTO users (id, username, username_lower, password_hash, salt, created_at)
         VALUES (?, ?, ?, ?, ?, ?)`
      );
      if (hasUsers) {
        for (const u of users) {
          if (u && u.id && u.username && u.usernameLower && u.passwordHash && u.salt) {
            const res = insertUser.run(
              u.id,
              u.username,
              u.usernameLower,
              u.passwordHash,
              u.salt,
              u.createdAt || Date.now()
            );
            migratedUsers += res.changes || 0;
          }
        }
      }

      if (fs.existsSync(savesDir)) {
        const insertSave = this.db.prepare(
          `INSERT OR IGNORE INTO saves (user_id, data_json, updated_at) VALUES (?, ?, ?)`
        );
        const files = await fsp.readdir(savesDir);
        for (const file of files) {
          if (!file.endsWith('.json')) continue;
          const rec = await readJsonSafe(path.join(savesDir, file), null);
          if (rec && rec.userId && rec.data) {
            const existsUser = this.db.prepare('SELECT id FROM users WHERE id = ?').get(rec.userId);
            if (existsUser) {
              const res = insertSave.run(
                rec.userId,
                JSON.stringify(rec.data),
                rec.updatedAt || Date.now()
              );
              migratedSaves += res.changes || 0;
            }
          }
        }
      }

      const insertScore = this.db.prepare(
        `INSERT OR IGNORE INTO scores (
          id, user_id, player_key, username, username_lower, char_id, seed,
          max_floor, score, kills, elites, guardians, gold, ascension, turns,
          cause, verified, created_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      );
      if (hasScores) {
        for (const s of scores) {
          if (s && s.id && s.playerKey && s.seed) {
            const res = insertScore.run(
              s.id,
              s.userId || null,
              s.playerKey,
              s.username,
              s.usernameLower || String(s.username || '').toLowerCase(),
              s.charId,
              s.seed,
              s.maxFloor,
              s.score,
              s.kills || 0,
              s.elites || 0,
              s.guardians || 0,
              s.gold || 0,
              s.ascension || 0,
              s.turns || s.maxFloor,
              s.cause || 'Caido en la torre',
              s.verified ? 1 : 0,
              s.createdAt || Date.now()
            );
            migratedScores += res.changes || 0;
          }
        }
      }

      this.db
        .prepare('INSERT OR REPLACE INTO meta (key, value) VALUES (?, ?)')
        .run('migrated_json_v1', new Date().toISOString());
      this.db.exec('COMMIT');

      if (migratedUsers || migratedSaves || migratedScores) {
        console.log(
          `[DB] Migracion unica JSON->SQLite completada: ${migratedUsers} usuarios, ${migratedSaves} guardados, ${migratedScores} puntuaciones.`
        );
      }
    } catch (err) {
      this.db.exec('ROLLBACK');
      throw err;
    }
  }

  _mapUserRow(row) {
    if (!row) return null;
    return {
      id: row.id,
      username: row.username,
      usernameLower: row.username_lower,
      passwordHash: row.password_hash,
      salt: row.salt,
      createdAt: row.created_at
    };
  }

  _mapScoreRow(row) {
    return {
      id: row.id,
      userId: row.user_id || null,
      playerKey: row.player_key,
      username: row.username,
      usernameLower: row.username_lower,
      charId: row.char_id,
      seed: row.seed,
      maxFloor: row.max_floor,
      score: row.score,
      kills: row.kills,
      elites: row.elites,
      guardians: row.guardians,
      gold: row.gold,
      ascension: row.ascension,
      turns: row.turns,
      cause: row.cause,
      verified: Boolean(row.verified),
      createdAt: row.created_at
    };
  }

  async findUserByUsername(usernameLower) {
    const row = this.db
      .prepare('SELECT * FROM users WHERE username_lower = ?')
      .get(usernameLower);
    return this._mapUserRow(row);
  }

  async findUserById(id) {
    const row = this.db.prepare('SELECT * FROM users WHERE id = ?').get(id);
    return this._mapUserRow(row);
  }

  async createUser(user) {
    try {
      this.db
        .prepare(
          `INSERT INTO users (id, username, username_lower, password_hash, salt, created_at)
           VALUES (?, ?, ?, ?, ?, ?)`
        )
        .run(
          user.id,
          user.username,
          user.usernameLower,
          user.passwordHash,
          user.salt,
          user.createdAt
        );
      return user;
    } catch (err) {
      if (err && /UNIQUE/i.test(String(err.message))) {
        const dup = new Error('El nombre de usuario ya existe');
        dup.code = 'DUPLICATE_USER';
        throw dup;
      }
      throw err;
    }
  }

  async deleteUser(userId) {
    this.db.exec('BEGIN IMMEDIATE');
    try {
      this.db.prepare('DELETE FROM scores WHERE user_id = ?').run(userId);
      this.db.prepare('DELETE FROM saves WHERE user_id = ?').run(userId);
      this.db.prepare('DELETE FROM users WHERE id = ?').run(userId);
      this.db.exec('COMMIT');
    } catch (err) {
      this.db.exec('ROLLBACK');
      throw err;
    }
  }

  async getSave(userId) {
    const row = this.db
      .prepare('SELECT user_id, data_json, updated_at FROM saves WHERE user_id = ?')
      .get(userId);
    if (!row) return null;
    return {
      userId: row.user_id,
      updatedAt: row.updated_at,
      data: JSON.parse(row.data_json)
    };
  }

  async putSave(userId, data, updatedAt) {
    const json = JSON.stringify(data);
    this.db
      .prepare(
        `INSERT INTO saves (user_id, data_json, updated_at)
         VALUES (?, ?, ?)
         ON CONFLICT(user_id) DO UPDATE SET data_json = excluded.data_json, updated_at = excluded.updated_at`
      )
      .run(userId, json, updatedAt);
    return { userId, updatedAt, data };
  }

  async hasScoreForSeed(playerKey, seed) {
    const row = this.db
      .prepare('SELECT id FROM scores WHERE player_key = ? AND seed = ?')
      .get(playerKey, seed);
    return Boolean(row);
  }

  async insertScore(record) {
    try {
      this.db
        .prepare(
          `INSERT INTO scores (
            id, user_id, player_key, username, username_lower, char_id, seed,
            max_floor, score, kills, elites, guardians, gold, ascension, turns,
            cause, verified, created_at
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
        )
        .run(
          record.id,
          record.userId || null,
          record.playerKey,
          record.username,
          record.usernameLower,
          record.charId,
          record.seed,
          record.maxFloor,
          record.score,
          record.kills,
          record.elites,
          record.guardians,
          record.gold,
          record.ascension,
          record.turns,
          record.cause,
          record.verified ? 1 : 0,
          record.createdAt
        );
    } catch (err) {
      if (err && /UNIQUE/i.test(String(err.message))) {
        const dup = new Error('Ya se envio una puntuacion para esta semilla');
        dup.code = 'DUPLICATE_SEED_SCORE';
        throw dup;
      }
      throw err;
    }

    const rankRow = this.db
      .prepare(
        `SELECT COUNT(*) + 1 AS rank FROM scores
         WHERE max_floor > ?
            OR (max_floor = ? AND score > ?)
            OR (max_floor = ? AND score = ? AND created_at < ?)`
      )
      .get(
        record.maxFloor,
        record.maxFloor,
        record.score,
        record.maxFloor,
        record.score,
        record.createdAt
      );
    return { record, rank: Number(rankRow ? rankRow.rank : 1) };
  }

  async queryLeaderboard({ charId = '', week = false, userId = '', limit = 100 }) {
    const clauses = [];
    const params = [];

    if (charId) {
      clauses.push('char_id = ?');
      params.push(charId);
    }
    if (week) {
      clauses.push('created_at >= ?');
      params.push(Date.now() - 7 * 24 * 60 * 60 * 1000);
    }
    if (userId) {
      clauses.push('user_id = ?');
      params.push(userId);
    }

    const where = clauses.length ? `WHERE ${clauses.join(' AND ')}` : '';
    params.push(limit);

    const rows = this.db
      .prepare(
        `SELECT * FROM scores ${where}
         ORDER BY max_floor DESC, score DESC, created_at ASC
         LIMIT ?`
      )
      .all(...params);
    return rows.map((r) => this._mapScoreRow(r));
  }

  async close() {
    if (this.db) {
      this.db.close();
      this.db = null;
    }
  }
}

class ReadOnlyMemoryStore {
  constructor() {
    this.engine = 'readonly';
  }
  async init() {}
  async findUserByUsername() { return null; }
  async findUserById() { return null; }
  async createUser() {
    const err = new Error('Almacenamiento en solo lectura');
    err.code = 'READ_ONLY';
    throw err;
  }
  async deleteUser() {}
  async getSave() { return null; }
  async putSave() {
    const err = new Error('Almacenamiento en solo lectura');
    err.code = 'READ_ONLY';
    throw err;
  }
  async hasScoreForSeed() { return false; }
  async insertScore() {
    const err = new Error('Almacenamiento en solo lectura');
    err.code = 'READ_ONLY';
    throw err;
  }
  async queryLeaderboard() { return []; }
  async close() {}
}

function tryLoadNodeSqlite() {
  try {
    const mod = require('node:sqlite');
    if (mod && typeof mod.DatabaseSync === 'function') {
      return mod.DatabaseSync;
    }
    return null;
  } catch {
    return null;
  }
}

async function createDatabase({ dataDir, preferredEngine = 'auto', writable = true }) {
  if (!writable) {
    console.warn('[DB] Directorio de datos no escribible. Modo invitado y ranking local activo.');
    const ro = new ReadOnlyMemoryStore();
    await ro.init();
    return ro;
  }

  const wanted = String(preferredEngine || 'auto').toLowerCase();
  const DatabaseSync = wanted === 'json' ? null : tryLoadNodeSqlite();

  if (wanted === 'sqlite' && !DatabaseSync) {
    console.warn('[DB] DB_ENGINE=sqlite solicitado, pero node:sqlite no esta disponible en esta version de Node. Usando JSON.');
  }

  if (DatabaseSync && wanted !== 'json') {
    const store = new SqliteStore(dataDir, DatabaseSync);
    await store.init();
    console.log(`[DB] Motor elegido: sqlite (node:sqlite) en ${dataDir}`);
    return store;
  }

  const store = new JsonStore(dataDir);
  await store.init();
  console.log(`[DB] Motor elegido: json (atomico) en ${dataDir}`);
  return store;
}

module.exports = {
  createDatabase,
  JsonStore,
  SqliteStore,
  ReadOnlyMemoryStore
};
