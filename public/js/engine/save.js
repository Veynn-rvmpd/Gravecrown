/**
 * Persistencia local segura (localStorage con fallback en memoria) y migraciones.
 * Nunca almacena contrasenas; los tokens viven separados en memoria/session.
 */

export const SAVE_VERSION = 1;
const STORAGE_KEY = 'gravecrown_save_v1';
const LOCAL_SCORES_KEY = 'gravecrown_local_scores_v1';
const TOKEN_KEY = 'gravecrown_auth_token_v1';

const memoryStorage = new Map();

function safeGetItem(key) {
  try {
    if (typeof localStorage !== 'undefined') {
      return localStorage.getItem(key);
    }
  } catch {
    // Fallback en memoria si el navegador bloquea storage
  }
  return memoryStorage.get(key) ?? null;
}

function safeSetItem(key, val) {
  memoryStorage.set(key, val);
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(key, val);
    }
  } catch {
    // Silencioso en modo restringido
  }
}

function safeRemoveItem(key) {
  memoryStorage.delete(key);
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.removeItem(key);
    }
  } catch {
    // Ignorado
  }
}

export function defaultSettings() {
  return {
    masterVolume: 0.55,
    muted: false,
    reduceMotion: false,
    highContrast: false,
    colorblindMode: false,
    textScale: 'normal', // small | normal | large
    showTooltips: true,
    lang: 'es'
  };
}

export function createDefaultSave() {
  return {
    saveVersion: SAVE_VERSION,
    ash: 0,
    maxFloor: 0,
    maxAscension: 0,
    totalRuns: 0,
    totalKills: 0,
    totalElites: 0,
    totalGuardians: 0,
    tutorialCompleted: false,
    unlockedChars: ['hidalgo', 'lansquenete', 'arquero', 'templario'],
    sanctuary: {
      vitality: 0,
      coinpurse: 0,
      bounty: 0,
      belt: 0,
      relicStart: 0,
      merchantFavor: 0,
      ashHarvest: 0,
      unlockCosmetics: 0
    },
    achievements: [],
    codex: {
      loreUnlocked: ['prologo', 'cap1'],
      bestiaryKills: {},
      bestiarySeen: [],
      cardsSeen: [],
      relicsSeen: [],
      potionsSeen: [],
      charsPlayed: []
    },
    cosmetics: {
      frame: 'iron',
      title: 'Sin Nombre'
    },
    settings: defaultSettings(),
    activeRun: null,
    guestName: 'Errante',
    updatedAt: Date.now()
  };
}

function clampInt(val, min, max, fallback = 0) {
  const n = Math.floor(Number(val));
  if (!Number.isFinite(n)) return fallback;
  return Math.max(min, Math.min(max, n));
}

export function sanitizeSave(raw) {
  const base = createDefaultSave();
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return base;
  }

  // Migraciones futuras por saveVersion
  const migrated = { ...raw };
  if (!migrated.saveVersion || migrated.saveVersion < 1) {
    migrated.saveVersion = 1;
  }

  const validChars = new Set([
    'hidalgo', 'lansquenete', 'arquero', 'templario', 'ulfhednar', 'meiga', 'husar'
  ]);

  const out = {
    ...base,
    saveVersion: SAVE_VERSION,
    ash: clampInt(migrated.ash, 0, 10000000, 0),
    maxFloor: clampInt(migrated.maxFloor, 0, 500, 0),
    maxAscension: clampInt(migrated.maxAscension, 0, 20, 0),
    totalRuns: clampInt(migrated.totalRuns, 0, 1000000, 0),
    totalKills: clampInt(migrated.totalKills, 0, 10000000, 0),
    totalElites: clampInt(migrated.totalElites, 0, 1000000, 0),
    totalGuardians: clampInt(migrated.totalGuardians, 0, 1000000, 0),
    tutorialCompleted: Boolean(migrated.tutorialCompleted),
    unlockedChars: Array.isArray(migrated.unlockedChars)
      ? Array.from(new Set([
          ...base.unlockedChars,
          ...migrated.unlockedChars.filter((c) => validChars.has(c))
        ]))
      : base.unlockedChars,
    sanctuary: { ...base.sanctuary },
    achievements: Array.isArray(migrated.achievements)
      ? Array.from(new Set(migrated.achievements.filter((a) => typeof a === 'string')))
      : [],
    codex: {
      loreUnlocked: Array.isArray(migrated.codex?.loreUnlocked)
        ? Array.from(new Set(['prologo', 'cap1', ...migrated.codex.loreUnlocked.filter((x) => typeof x === 'string')]))
        : base.codex.loreUnlocked,
      bestiaryKills: {},
      bestiarySeen: Array.isArray(migrated.codex?.bestiarySeen)
        ? Array.from(new Set(migrated.codex.bestiarySeen.filter((x) => typeof x === 'string')))
        : [],
      cardsSeen: Array.isArray(migrated.codex?.cardsSeen)
        ? Array.from(new Set(migrated.codex.cardsSeen.filter((x) => typeof x === 'string')))
        : [],
      relicsSeen: Array.isArray(migrated.codex?.relicsSeen)
        ? Array.from(new Set(migrated.codex.relicsSeen.filter((x) => typeof x === 'string')))
        : [],
      potionsSeen: Array.isArray(migrated.codex?.potionsSeen)
        ? Array.from(new Set(migrated.codex.potionsSeen.filter((x) => typeof x === 'string')))
        : [],
      charsPlayed: Array.isArray(migrated.codex?.charsPlayed)
        ? Array.from(new Set(migrated.codex.charsPlayed.filter((c) => validChars.has(c))))
        : []
    },
    cosmetics: {
      frame: typeof migrated.cosmetics?.frame === 'string' ? migrated.cosmetics.frame : 'iron',
      title: typeof migrated.cosmetics?.title === 'string' ? migrated.cosmetics.title.slice(0, 32) : 'Sin Nombre'
    },
    settings: {
      ...base.settings,
      ...(migrated.settings && typeof migrated.settings === 'object' ? migrated.settings : {})
    },
    activeRun: validateActiveRun(migrated.activeRun),
    guestName: typeof migrated.guestName === 'string' && migrated.guestName.trim().length >= 3
      ? migrated.guestName.trim().slice(0, 16)
      : 'Errante',
    updatedAt: clampInt(migrated.updatedAt, 0, Number.MAX_SAFE_INTEGER, Date.now())
  };

  if (migrated.sanctuary && typeof migrated.sanctuary === 'object') {
    for (const k of Object.keys(base.sanctuary)) {
      out.sanctuary[k] = clampInt(migrated.sanctuary[k], 0, 20, 0);
    }
  }

  if (migrated.codex?.bestiaryKills && typeof migrated.codex.bestiaryKills === 'object') {
    for (const [k, v] of Object.entries(migrated.codex.bestiaryKills)) {
      if (typeof k === 'string') {
        out.codex.bestiaryKills[k] = clampInt(v, 0, 99999, 0);
      }
    }
  }

  return out;
}

function validateActiveRun(run) {
  if (!run || typeof run !== 'object' || Array.isArray(run)) return null;
  if (typeof run.seed !== 'string' || typeof run.charId !== 'string') return null;
  if (!Array.isArray(run.deck)) return null;
  return run;
}

export function loadLocalSave() {
  const raw = safeGetItem(STORAGE_KEY);
  if (!raw) return createDefaultSave();
  try {
    return sanitizeSave(JSON.parse(raw));
  } catch {
    return createDefaultSave();
  }
}

export function writeLocalSave(save) {
  const clean = sanitizeSave(save);
  clean.updatedAt = Date.now();
  safeSetItem(STORAGE_KEY, JSON.stringify(clean));
  return clean;
}

export function mergeCloudAndLocalSave(localSave, cloudSave) {
  if (!cloudSave) return sanitizeSave(localSave);
  if (!localSave) return sanitizeSave(cloudSave);
  const l = sanitizeSave(localSave);
  const c = sanitizeSave(cloudSave);

  // Resolucion inteligente: conserva el maximo progreso desbloqueado y la run mas reciente
  return sanitizeSave({
    saveVersion: SAVE_VERSION,
    ash: Math.max(l.ash, c.ash),
    maxFloor: Math.max(l.maxFloor, c.maxFloor),
    maxAscension: Math.max(l.maxAscension, c.maxAscension),
    totalRuns: Math.max(l.totalRuns, c.totalRuns),
    totalKills: Math.max(l.totalKills, c.totalKills),
    totalElites: Math.max(l.totalElites, c.totalElites),
    totalGuardians: Math.max(l.totalGuardians, c.totalGuardians),
    tutorialCompleted: l.tutorialCompleted || c.tutorialCompleted,
    unlockedChars: Array.from(new Set([...l.unlockedChars, ...c.unlockedChars])),
    sanctuary: Object.fromEntries(
      Object.keys(l.sanctuary).map((k) => [k, Math.max(l.sanctuary[k] || 0, c.sanctuary[k] || 0)])
    ),
    achievements: Array.from(new Set([...l.achievements, ...c.achievements])),
    codex: {
      loreUnlocked: Array.from(new Set([...l.codex.loreUnlocked, ...c.codex.loreUnlocked])),
      bestiarySeen: Array.from(new Set([...l.codex.bestiarySeen, ...c.codex.bestiarySeen])),
      cardsSeen: Array.from(new Set([...l.codex.cardsSeen, ...c.codex.cardsSeen])),
      relicsSeen: Array.from(new Set([...l.codex.relicsSeen, ...c.codex.relicsSeen])),
      potionsSeen: Array.from(new Set([...l.codex.potionsSeen, ...c.codex.potionsSeen])),
      charsPlayed: Array.from(new Set([...l.codex.charsPlayed, ...c.codex.charsPlayed])),
      bestiaryKills: (() => {
        const merged = { ...c.codex.bestiaryKills };
        for (const [k, v] of Object.entries(l.codex.bestiaryKills)) {
          merged[k] = Math.max(merged[k] || 0, v || 0);
        }
        return merged;
      })()
    },
    cosmetics: l.updatedAt >= c.updatedAt ? l.cosmetics : c.cosmetics,
    settings: l.updatedAt >= c.updatedAt ? l.settings : c.settings,
    activeRun: l.updatedAt >= c.updatedAt ? l.activeRun : c.activeRun,
    guestName: l.guestName,
    updatedAt: Math.max(l.updatedAt, c.updatedAt)
  });
}

export function loadToken() {
  return safeGetItem(TOKEN_KEY);
}

export function saveToken(token) {
  if (token) safeSetItem(TOKEN_KEY, token);
  else safeRemoveItem(TOKEN_KEY);
}

export function loadLocalScores() {
  const raw = safeGetItem(LOCAL_SCORES_KEY);
  if (!raw) return [];
  try {
    const arr = JSON.parse(raw);
    return Array.isArray(arr) ? arr : [];
  } catch {
    return [];
  }
}

export function saveLocalScore(entry) {
  const list = loadLocalScores();
  const exists = list.some((s) => s.seed === entry.seed && s.username === entry.username);
  if (!exists) {
    list.push(entry);
    list.sort((a, b) => (b.maxFloor - a.maxFloor) || (b.score - a.score));
    safeSetItem(LOCAL_SCORES_KEY, JSON.stringify(list.slice(0, 100)));
  }
  return list;
}
