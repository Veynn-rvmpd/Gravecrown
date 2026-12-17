'use strict';

const crypto = require('node:crypto');

const TOKEN_TTL_MS = 30 * 24 * 60 * 60 * 1000;
const SCRYPT_PARAMS = { N: 16384, r: 8, p: 1 };
const KEY_LEN = 64;

// Filtro basico de palabras ofensivas o reservadas para nombres publicos
const BLOCKED_WORDS = [
  'admin', 'root', 'system', 'moderator', 'gravecrown',
  'puta', 'puto', 'mierda', 'gilipollas', 'cabron', 'maricon',
  'nazi', 'hitler', 'nigger', 'faggot', 'fuck', 'bitch', 'cunt', 'whore'
];

const DUMMY_SALT = '00112233445566778899aabbccddeeff';
const DUMMY_HASH = '0'.repeat(128);

function validateUsername(raw) {
  if (typeof raw !== 'string') {
    return { valid: false, error: 'Nombre de usuario obligatorio' };
  }
  const username = raw.trim();
  if (username.length < 3 || username.length > 16) {
    return { valid: false, error: 'El nombre debe tener entre 3 y 16 caracteres' };
  }
  if (!/^[a-zA-Z0-9_-]{3,16}$/.test(username)) {
    return { valid: false, error: 'Solo letras, numeros, guion y guion bajo' };
  }
  const lower = username.toLowerCase();
  for (const bad of BLOCKED_WORDS) {
    if (lower.includes(bad)) {
      return { valid: false, error: 'Nombre no permitido por el filtro de la orden' };
    }
  }
  return { valid: true, username, usernameLower: lower };
}

function validatePassword(raw) {
  if (typeof raw !== 'string') {
    return { valid: false, error: 'Contrasena obligatoria' };
  }
  if (raw.length < 8 || raw.length > 128) {
    return { valid: false, error: 'La contrasena debe tener entre 8 y 128 caracteres' };
  }
  if (raw.trim().length === 0) {
    return { valid: false, error: 'La contrasena no puede estar vacia' };
  }
  return { valid: true };
}

function scryptAsync(password, salt) {
  return new Promise((resolve, reject) => {
    crypto.scrypt(password, salt, KEY_LEN, SCRYPT_PARAMS, (err, derivedKey) => {
      if (err) return reject(err);
      resolve(derivedKey);
    });
  });
}

async function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const key = await scryptAsync(password, salt);
  return { salt, hash: key.toString('hex') };
}

async function verifyPassword(password, storedHashHex, storedSalt) {
  if (!storedHashHex || !storedSalt) return false;
  const derived = await scryptAsync(password, storedSalt);
  const expected = Buffer.from(storedHashHex, 'hex');
  if (derived.length !== expected.length) return false;
  return crypto.timingSafeEqual(derived, expected);
}

async function dummyVerifyPassword(password) {
  try {
    const derived = await scryptAsync(String(password || 'dummy'), DUMMY_SALT);
    const expected = Buffer.from(DUMMY_HASH, 'hex');
    if (derived.length === expected.length) {
      crypto.timingSafeEqual(derived, expected);
    }
  } catch {
    // Intencionalmente ignorado
  }
  return false;
}

function toBase64Url(bufOrStr) {
  const buf = Buffer.isBuffer(bufOrStr) ? bufOrStr : Buffer.from(bufOrStr, 'utf8');
  return buf.toString('base64').replace(/=/g, '').replace(/\+/g, '-').replace(/\//g, '_');
}

function fromBase64Url(str) {
  const pad = str.length % 4 === 0 ? '' : '='.repeat(4 - (str.length % 4));
  const b64 = str.replace(/-/g, '+').replace(/_/g, '/') + pad;
  return Buffer.from(b64, 'base64');
}

function signToken(user, secret) {
  const now = Date.now();
  const payload = {
    uid: user.id,
    u: user.username,
    iat: now,
    exp: now + TOKEN_TTL_MS
  };
  const payloadB64 = toBase64Url(JSON.stringify(payload));
  const sig = crypto.createHmac('sha256', secret).update(payloadB64).digest();
  return `${payloadB64}.${toBase64Url(sig)}`;
}

function verifyToken(token, secret) {
  if (typeof token !== 'string' || !secret) return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [payloadB64, sigB64] = parts;
  if (!payloadB64 || !sigB64) return null;

  let actualSig;
  try {
    actualSig = fromBase64Url(sigB64);
  } catch {
    return null;
  }
  const expectedSig = crypto.createHmac('sha256', secret).update(payloadB64).digest();
  if (actualSig.length !== expectedSig.length) return null;
  if (!crypto.timingSafeEqual(actualSig, expectedSig)) return null;

  try {
    const payload = JSON.parse(fromBase64Url(payloadB64).toString('utf8'));
    if (!payload || typeof payload.uid !== 'string' || typeof payload.exp !== 'number') {
      return null;
    }
    if (Date.now() > payload.exp) {
      return null;
    }
    return payload;
  } catch {
    return null;
  }
}

function extractBearerToken(req) {
  const header = req.headers.authorization;
  if (typeof header !== 'string') return null;
  const match = /^Bearer\s+([A-Za-z0-9\-_]+\.[A-Za-z0-9\-_]+)$/.exec(header.trim());
  return match ? match[1] : null;
}

module.exports = {
  TOKEN_TTL_MS,
  validateUsername,
  validatePassword,
  hashPassword,
  verifyPassword,
  dummyVerifyPassword,
  signToken,
  verifyToken,
  extractBearerToken
};
