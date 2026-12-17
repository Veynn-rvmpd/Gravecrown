'use strict';

const crypto = require('node:crypto');
const { validateUsername } = require('./auth');

const VALID_CHAR_IDS = new Set([
  'hidalgo',
  'lansquenete',
  'arquero',
  'templario',
  'ulfhednar',
  'meiga',
  'husar'
]);

const MAX_FLOOR = 500;
const MAX_ASCENSION = 20;

function toSafeInt(val, min, max) {
  if (typeof val !== 'number' || !Number.isFinite(val)) return null;
  const n = Math.floor(val);
  if (n < min || n > max) return null;
  return n;
}

function computeServerScore(stats) {
  const base =
    stats.floor * 100 +
    stats.kills * 10 +
    stats.elites * 50 +
    stats.guardians * 500 +
    Math.min(stats.gold, 5000) +
    stats.ascension * 250;
  const turnThreshold = stats.floor * 8;
  const turnPenalty = Math.max(0, stats.turns - turnThreshold) * 2;
  return Math.max(0, base - turnPenalty);
}

function validateAndNormalizeScore(body, authUser) {
  if (!body || typeof body !== 'object') {
    return { valid: false, error: 'Cuerpo de puntuacion invalido' };
  }

  let playerName;
  let playerKey;
  let userId = null;
  let verified = false;

  if (authUser) {
    playerName = authUser.username;
    playerKey = `u:${authUser.id}`;
    userId = authUser.id;
    verified = true;
  } else {
    const uCheck = validateUsername(body.username);
    if (!uCheck.valid) {
      return { valid: false, error: uCheck.error };
    }
    playerName = uCheck.username;
    playerKey = `g:${uCheck.usernameLower}`;
    verified = false;
  }

  const seed = typeof body.seed === 'string' ? body.seed.trim() : '';
  if (!seed || seed.length > 64 || !/^[a-zA-Z0-9_-]+$/.test(seed)) {
    return { valid: false, error: 'Semilla de run invalida' };
  }

  const charId = typeof body.charId === 'string' ? body.charId.trim() : '';
  if (!VALID_CHAR_IDS.has(charId)) {
    return { valid: false, error: 'Personaje desconocido' };
  }

  const floor = toSafeInt(body.floor, 1, MAX_FLOOR);
  if (floor === null) {
    return { valid: false, error: 'Piso fuera de rango razonable' };
  }

  const maxPossibleKills = floor * 4 + 6;
  const kills = toSafeInt(body.kills, 0, maxPossibleKills);
  if (kills === null) {
    return { valid: false, error: 'Conteo de enemigos incoherente con el piso' };
  }

  const maxPossibleElites = Math.floor(floor / 2) + 2;
  const elites = toSafeInt(body.elites, 0, maxPossibleElites);
  if (elites === null) {
    return { valid: false, error: 'Conteo de elites incoherente con el piso' };
  }

  const maxPossibleGuardians = Math.floor(floor / 10);
  const guardians = toSafeInt(body.guardians, 0, maxPossibleGuardians);
  if (guardians === null) {
    return { valid: false, error: 'Conteo de guardianes imposible para este piso' };
  }

  const gold = toSafeInt(body.gold, 0, 50000);
  if (gold === null) {
    return { valid: false, error: 'Oro fuera de rango' };
  }

  const ascension = toSafeInt(body.ascension ?? 0, 0, MAX_ASCENSION);
  if (ascension === null) {
    return { valid: false, error: 'Nivel de ascension invalido' };
  }

  const turns = toSafeInt(body.turns ?? floor, Math.max(1, Math.floor(floor / 2)), floor * 80);
  if (turns === null) {
    return { valid: false, error: 'Conteo de turnos incoherente' };
  }

  const cause = typeof body.cause === 'string'
    ? body.cause.trim().slice(0, 80)
    : 'Caido en la torre';

  const score = computeServerScore({
    floor,
    kills,
    elites,
    guardians,
    gold,
    ascension,
    turns
  });

  const record = {
    id: crypto.randomUUID(),
    userId,
    playerKey,
    username: playerName,
    usernameLower: playerName.toLowerCase(),
    charId,
    seed,
    maxFloor: floor,
    score,
    kills,
    elites,
    guardians,
    gold,
    ascension,
    turns,
    cause,
    verified,
    createdAt: Date.now()
  };

  return { valid: true, record };
}

module.exports = {
  VALID_CHAR_IDS,
  computeServerScore,
  validateAndNormalizeScore
};
