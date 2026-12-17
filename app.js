'use strict';

const fs = require('node:fs');
const path = require('node:path');
const http = require('node:http');
const crypto = require('node:crypto');

const { createDatabase } = require('./lib/db');
const {
  validateUsername,
  validatePassword,
  hashPassword,
  verifyPassword,
  dummyVerifyPassword,
  signToken,
  verifyToken,
  extractBearerToken
} = require('./lib/auth');
const { validateAndNormalizeScore, VALID_CHAR_IDS } = require('./lib/scores');
const { createStaticHandler } = require('./lib/static');
const { getClientIp, RateLimiter } = require('./lib/ratelimit');

function loadDotEnv(rootDir) {
  const envPath = path.join(rootDir, '.env');
  if (!fs.existsSync(envPath)) return;
  try {
    const raw = fs.readFileSync(envPath, 'utf8');
    const lines = raw.split(/\r?\n/);
    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith('#')) continue;
      const eq = trimmed.indexOf('=');
      if (eq <= 0) continue;
      const key = trimmed.slice(0, eq).trim();
      let val = trimmed.slice(eq + 1).trim();
      if (
        (val.startsWith('"') && val.endsWith('"')) ||
        (val.startsWith("'") && val.endsWith("'"))
      ) {
        val = val.slice(1, -1);
      }
      if (!(key in process.env)) {
        process.env[key] = val;
      }
    }
  } catch (err) {
    console.warn('[ENV] No se pudo leer .env:', err.message);
  }
}

function isSubPath(parent, child) {
  const p = path.resolve(parent);
  const c = path.resolve(child);
  return c === p || c.startsWith(p + path.sep);
}

function checkDirWritable(dirPath) {
  try {
    fs.mkdirSync(dirPath, { recursive: true });
    const probe = path.join(dirPath, `.write-probe-${process.pid}-${Date.now()}`);
    fs.writeFileSync(probe, 'ok', 'utf8');
    fs.unlinkSync(probe);
    return true;
  } catch {
    return false;
  }
}

function loadOrCreateSecret(dataDir, writable, envSecret) {
  if (typeof envSecret === 'string' && envSecret.trim().length >= 16) {
    return envSecret.trim();
  }
  if (!writable) {
    console.warn('[SEC] DATA_DIR no escribible y sin SECRET; usando clave efimera en memoria.');
    return crypto.randomBytes(48).toString('hex');
  }
  const keyPath = path.join(dataDir, 'secret.key');
  try {
    if (fs.existsSync(keyPath)) {
      const existing = fs.readFileSync(keyPath, 'utf8').trim();
      if (existing.length >= 32) return existing;
    }
    const generated = crypto.randomBytes(48).toString('hex');
    fs.writeFileSync(keyPath, generated + '\n', { encoding: 'utf8', mode: 0o600 });
    try {
      fs.chmodSync(keyPath, 0o600);
    } catch {
      // En Windows chmod puede ser parcial; no abortar
    }
    return generated;
  } catch (err) {
    console.warn('[SEC] No se pudo persistir secret.key:', err.message);
    return crypto.randomBytes(48).toString('hex');
  }
}

function readJsonBody(req, maxBytes) {
  return new Promise((resolve, reject) => {
    let total = 0;
    const chunks = [];
    let aborted = false;

    req.on('data', (chunk) => {
      if (aborted) return;
      total += chunk.length;
      if (total > maxBytes) {
        aborted = true;
        const err = new Error('Cuerpo de peticion demasiado grande');
        err.statusCode = 413;
        reject(err);
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });

    req.on('end', () => {
      if (aborted) return;
      const raw = Buffer.concat(chunks).toString('utf8').trim();
      if (!raw) {
        resolve({});
        return;
      }
      try {
        resolve(JSON.parse(raw));
      } catch {
        const err = new Error('JSON invalido');
        err.statusCode = 400;
        reject(err);
      }
    });

    req.on('error', (err) => {
      if (!aborted) reject(err);
    });
  });
}

function sanitizeSavePayload(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return { valid: false, error: 'Formato de guardado invalido' };
  }
  const saveVersion = Number.isInteger(body.saveVersion) ? body.saveVersion : 1;
  if (saveVersion < 1 || saveVersion > 100) {
    return { valid: false, error: 'Version de guardado no soportada' };
  }

  const sanitized = {
    saveVersion,
    ash: Math.max(0, Math.min(10000000, Math.floor(Number(body.ash) || 0))),
    maxFloor: Math.max(0, Math.min(500, Math.floor(Number(body.maxFloor) || 0))),
    maxAscension: Math.max(0, Math.min(20, Math.floor(Number(body.maxAscension) || 0))),
    totalRuns: Math.max(0, Math.min(1000000, Math.floor(Number(body.totalRuns) || 0))),
    unlockedChars: Array.isArray(body.unlockedChars)
      ? body.unlockedChars.filter((c) => typeof c === 'string' && VALID_CHAR_IDS.has(c)).slice(0, 12)
      : ['hidalgo', 'lansquenete', 'arquero'],
    sanctuary: body.sanctuary && typeof body.sanctuary === 'object' ? body.sanctuary : {},
    achievements: Array.isArray(body.achievements)
      ? body.achievements.filter((a) => typeof a === 'string').slice(0, 200)
      : [],
    codex: body.codex && typeof body.codex === 'object' ? body.codex : {},
    settings: body.settings && typeof body.settings === 'object' ? body.settings : {},
    activeRun: body.activeRun && typeof body.activeRun === 'object' ? body.activeRun : null,
    cosmetics: body.cosmetics && typeof body.cosmetics === 'object' ? body.cosmetics : {},
    updatedAt: Date.now()
  };

  return { valid: true, data: sanitized };
}

function createApp(options = {}) {
  const rootDir = options.rootDir || __dirname;
  loadDotEnv(rootDir);

  const publicDir = path.resolve(options.publicDir || path.join(rootDir, 'public'));
  const rawDataDir = options.dataDir || process.env.DATA_DIR || './data';
  const dataDir = path.resolve(rootDir, rawDataDir);

  if (isSubPath(publicDir, dataDir)) {
    console.error(`[ERROR FATAL] DATA_DIR (${dataDir}) no puede estar dentro de public (${publicDir}).`);
    process.exit(1);
  }

  const writable = checkDirWritable(dataDir);
  const secret = loadOrCreateSecret(dataDir, writable, options.secret || process.env.SECRET);
  const trustProxy = (options.trustProxy ?? process.env.TRUST_PROXY) === '1';
  const allowedOrigin = (options.allowedOrigin ?? process.env.ALLOWED_ORIGIN ?? '').trim();
  const preferredEngine = options.dbEngine || process.env.DB_ENGINE || 'auto';

  const authLimiter = new RateLimiter({ windowMs: 15 * 60 * 1000, maxHits: 25 });
  const scoreLimiter = new RateLimiter({ windowMs: 5 * 60 * 1000, maxHits: 30 });
  const serveStatic = createStaticHandler(publicDir);

  const dbPromise = createDatabase({ dataDir, preferredEngine, writable });

  function applySecurityHeaders(req, res) {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('X-Frame-Options', 'DENY');
    res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
    res.setHeader(
      'Content-Security-Policy',
      "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com data:; img-src 'self' data:; connect-src 'self'"
    );
    if (allowedOrigin && req.headers.origin === allowedOrigin) {
      res.setHeader('Access-Control-Allow-Origin', allowedOrigin);
      res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
      res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
      res.setHeader('Vary', 'Origin');
    }
  }

  function sendJson(res, status, data) {
    const body = JSON.stringify(data);
    res.writeHead(status, {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store'
    });
    res.end(body);
  }

  async function authenticateRequest(req, db) {
    const token = extractBearerToken(req);
    if (!token) return null;
    const payload = verifyToken(token, secret);
    if (!payload) return null;
    const user = await db.findUserById(payload.uid);
    return user || null;
  }

  async function handleApi(req, res, pathname, urlObj) {
    const db = await dbPromise;

    if (req.method === 'OPTIONS') {
      res.writeHead(204);
      res.end();
      return;
    }

    if (pathname === '/api/health' && req.method === 'GET') {
      return sendJson(res, 200, {
        ok: true,
        engine: db.engine,
        nodeVersion: process.version,
        writable,
        uptime: Math.floor(process.uptime())
      });
    }

    if (pathname === '/api/register' && req.method === 'POST') {
      if (!writable) {
        return sendJson(res, 503, { error: 'Servidor en modo solo lectura', readOnly: true });
      }
      const ip = getClientIp(req, trustProxy);
      const rate = authLimiter.check(`reg:${ip}`);
      if (!rate.allowed) {
        res.setHeader('Retry-After', String(rate.retryAfterSec));
        return sendJson(res, 429, { error: 'Demasiados intentos. Espera unos minutos.' });
      }

      const body = await readJsonBody(req, 16 * 1024);
      const uCheck = validateUsername(body.username);
      if (!uCheck.valid) return sendJson(res, 400, { error: uCheck.error });

      const pCheck = validatePassword(body.password);
      if (!pCheck.valid) return sendJson(res, 400, { error: pCheck.error });

      const existing = await db.findUserByUsername(uCheck.usernameLower);
      if (existing) {
        return sendJson(res, 409, { error: 'Ese nombre ya esta reclamado en la Torre' });
      }

      const { hash, salt } = await hashPassword(body.password);
      const user = {
        id: crypto.randomUUID(),
        username: uCheck.username,
        usernameLower: uCheck.usernameLower,
        passwordHash: hash,
        salt,
        createdAt: Date.now()
      };

      try {
        await db.createUser(user);
      } catch (err) {
        if (err && err.code === 'DUPLICATE_USER') {
          return sendJson(res, 409, { error: 'Ese nombre ya esta reclamado en la Torre' });
        }
        throw err;
      }

      const token = signToken(user, secret);
      return sendJson(res, 201, {
        token,
        user: { id: user.id, username: user.username, createdAt: user.createdAt }
      });
    }

    if (pathname === '/api/login' && req.method === 'POST') {
      if (!writable) {
        return sendJson(res, 503, { error: 'Servidor en modo solo lectura', readOnly: true });
      }
      const ip = getClientIp(req, trustProxy);
      const rate = authLimiter.check(`login:${ip}`);
      if (!rate.allowed) {
        res.setHeader('Retry-After', String(rate.retryAfterSec));
        return sendJson(res, 429, { error: 'Demasiados intentos de acceso. Espera unos minutos.' });
      }

      const body = await readJsonBody(req, 16 * 1024);
      const rawUser = typeof body.username === 'string' ? body.username.trim().toLowerCase() : '';
      const rawPass = typeof body.password === 'string' ? body.password : '';

      if (!rawUser || !rawPass || rawPass.length > 128) {
        await dummyVerifyPassword(rawPass);
        return sendJson(res, 401, { error: 'Credenciales invalidas' });
      }

      const user = await db.findUserByUsername(rawUser);
      if (!user) {
        await dummyVerifyPassword(rawPass);
        return sendJson(res, 401, { error: 'Credenciales invalidas' });
      }

      const ok = await verifyPassword(rawPass, user.passwordHash, user.salt);
      if (!ok) {
        return sendJson(res, 401, { error: 'Credenciales invalidas' });
      }

      const token = signToken(user, secret);
      return sendJson(res, 200, {
        token,
        user: { id: user.id, username: user.username, createdAt: user.createdAt }
      });
    }

    if (pathname === '/api/save' && req.method === 'GET') {
      const user = await authenticateRequest(req, db);
      if (!user) return sendJson(res, 401, { error: 'Sesion no valida o expirada' });
      const record = await db.getSave(user.id);
      return sendJson(res, 200, { save: record ? record.data : null, updatedAt: record ? record.updatedAt : null });
    }

    if (pathname === '/api/save' && req.method === 'PUT') {
      if (!writable) {
        return sendJson(res, 503, { error: 'Servidor en modo solo lectura', readOnly: true });
      }
      const user = await authenticateRequest(req, db);
      if (!user) return sendJson(res, 401, { error: 'Sesion no valida o expirada' });

      const body = await readJsonBody(req, 512 * 1024);
      const check = sanitizeSavePayload(body);
      if (!check.valid) return sendJson(res, 400, { error: check.error });

      const saved = await db.putSave(user.id, check.data, check.data.updatedAt);
      return sendJson(res, 200, { ok: true, updatedAt: saved.updatedAt });
    }

    if (pathname === '/api/account' && req.method === 'DELETE') {
      if (!writable) {
        return sendJson(res, 503, { error: 'Servidor en modo solo lectura', readOnly: true });
      }
      const user = await authenticateRequest(req, db);
      if (!user) return sendJson(res, 401, { error: 'Sesion no valida o expirada' });

      const body = await readJsonBody(req, 16 * 1024);
      if (body.confirm !== 'ELIMINAR') {
        return sendJson(res, 400, { error: 'Confirmacion invalida. Escribe ELIMINAR.' });
      }
      if (typeof body.password !== 'string' || !(await verifyPassword(body.password, user.passwordHash, user.salt))) {
        return sendJson(res, 403, { error: 'Contrasena incorrecta' });
      }

      await db.deleteUser(user.id);
      return sendJson(res, 200, { ok: true });
    }

    if (pathname === '/api/score' && req.method === 'POST') {
      if (!writable) {
        return sendJson(res, 503, { error: 'Servidor en modo solo lectura', readOnly: true });
      }
      const ip = getClientIp(req, trustProxy);
      const rate = scoreLimiter.check(`score:${ip}`);
      if (!rate.allowed) {
        res.setHeader('Retry-After', String(rate.retryAfterSec));
        return sendJson(res, 429, { error: 'Demasiados envios seguidos' });
      }

      const authUser = await authenticateRequest(req, db);
      const body = await readJsonBody(req, 16 * 1024);
      const check = validateAndNormalizeScore(body, authUser);
      if (!check.valid) return sendJson(res, 400, { error: check.error });

      if (await db.hasScoreForSeed(check.record.playerKey, check.record.seed)) {
        return sendJson(res, 409, { error: 'Ya existe una puntuacion registrada para esa semilla' });
      }

      try {
        const result = await db.insertScore(check.record);
        return sendJson(res, 201, {
          entry: {
            id: result.record.id,
            username: result.record.username,
            charId: result.record.charId,
            maxFloor: result.record.maxFloor,
            score: result.record.score,
            ascension: result.record.ascension,
            verified: result.record.verified,
            createdAt: result.record.createdAt
          },
          rank: result.rank
        });
      } catch (err) {
        if (err && err.code === 'DUPLICATE_SEED_SCORE') {
          return sendJson(res, 409, { error: 'Ya existe una puntuacion registrada para esa semilla' });
        }
        throw err;
      }
    }

    if (pathname === '/api/leaderboard' && req.method === 'GET') {
      const charParam = (urlObj.searchParams.get('char') || '').trim();
      const charId = VALID_CHAR_IDS.has(charParam) ? charParam : '';
      const week = urlObj.searchParams.get('week') === '1';
      const mine = urlObj.searchParams.get('mine') === '1';

      let userId = '';
      if (mine) {
        const authUser = await authenticateRequest(req, db);
        if (!authUser) return sendJson(res, 401, { error: 'Inicia sesion para ver tus mejores runs' });
        userId = authUser.id;
      }

      const entries = await db.queryLeaderboard({ charId, week, userId, limit: 100 });
      return sendJson(res, 200, {
        entries: entries.map((e, idx) => ({
          rank: idx + 1,
          id: e.id,
          username: e.username,
          charId: e.charId,
          maxFloor: e.maxFloor,
          score: e.score,
          ascension: e.ascension,
          kills: e.kills,
          elites: e.elites,
          guardians: e.guardians,
          cause: e.cause,
          verified: e.verified,
          createdAt: e.createdAt
        }))
      });
    }

    return sendJson(res, 404, { error: 'Endpoint no encontrado' });
  }

  const server = http.createServer(async (req, res) => {
    applySecurityHeaders(req, res);

    let urlObj;
    try {
      urlObj = new URL(req.url, 'http://localhost');
    } catch {
      res.writeHead(400, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Solicitud invalida');
      return;
    }

    const pathname = urlObj.pathname;

    if (pathname.startsWith('/api/')) {
      try {
        await handleApi(req, res, pathname, urlObj);
      } catch (err) {
        const status = err && err.statusCode ? err.statusCode : 500;
        const msg = status >= 500 ? 'Error interno del servidor' : err.message;
        if (status >= 500) {
          console.error('[API ERROR]', err);
        }
        if (!res.headersSent) {
          sendJson(res, status, { error: msg });
        }
      }
      return;
    }

    serveStatic(req, res);
  });

  async function close() {
    authLimiter.destroy();
    scoreLimiter.destroy();
    const db = await dbPromise;
    await db.close();
    await new Promise((resolve) => server.close(resolve));
  }

  return { server, dbPromise, close, dataDir, writable };
}

if (process.env.GRAVECROWN_NO_LISTEN !== '1') {
  const app = createApp();
  const port = process.env.PORT || 3000;
  app.server.listen(port, () => {
    console.log(`[GRAVECROWN] Servidor escuchando en puerto ${port}`);
  });
}

module.exports = {
  createApp
};
