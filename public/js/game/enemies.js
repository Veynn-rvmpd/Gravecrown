/**
 * Generacion de enemigos, escalado infinito por piso, afijos e IA de intents.
 */

import { BESTIARY_ENTRIES, BESTIARY_MAP, AFFIXES } from '../data/bestiary.js';

export function scaleStat(base, floor, ascension = 0) {
  const f = Math.max(1, floor);
  const factor = Math.pow(1 + 0.06 * f, 1.15);
  const ascMult = 1 + ascension * 0.04;
  return Math.max(1, Math.round(base * factor * ascMult));
}

export function buildEnemyInstance(entry, floor, rng, options = {}) {
  const { ascension = 0, corrupted = false, forcedAffixes = null } = options;
  const maxHp = Math.round(scaleStat(entry.baseHp, floor, ascension) * (corrupted ? 1.28 : 1));
  const dmgBase = Math.round(scaleStat(entry.baseDmg, floor, ascension) * (corrupted ? 1.18 : 1));

  // Seleccionar afijos desbloqueados por profundidad
  const eligibleAffixes = AFFIXES.filter(
    (a) => floor >= a.minFloor && (!entry.affixes || entry.affixes.includes(a.id))
  );

  const chosenAffixes = [];
  if (Array.isArray(forcedAffixes)) {
    chosenAffixes.push(...forcedAffixes);
  } else if (eligibleAffixes.length > 0) {
    let affixCount = 0;
    if (entry.category === 'guardian') {
      affixCount = floor >= 20 ? 2 : floor >= 10 ? 1 : 0;
    } else if (entry.category === 'elite') {
      affixCount = floor >= 16 ? 2 : 1;
    } else if (floor >= 8 && rng.next() < Math.min(0.75, 0.22 + floor * 0.015)) {
      affixCount = floor >= 24 && rng.next() < 0.35 ? 2 : 1;
    }
    const shuffled = rng.shuffle(eligibleAffixes);
    for (let i = 0; i < Math.min(affixCount, shuffled.length); i += 1) {
      chosenAffixes.push(shuffled[i].id);
    }
  }

  const displayName = corrupted ? `${entry.name} Corrompido` : entry.name;
  const inst = {
    uid: `${entry.id}-${Math.floor(rng.next() * 1e6)}`,
    id: entry.id,
    name: displayName,
    category: entry.category,
    family: entry.family,
    silhouette: entry.silhouette,
    maxHp,
    hp: maxHp,
    block: 0,
    dmgBase,
    affixes: chosenAffixes,
    statuses: {
      strength: corrupted ? 2 : 0,
      vulnerable: 0,
      weak: 0,
      poison: 0,
      bleed: 0,
      armor: chosenAffixes.includes('blindado') ? Math.max(3, Math.round(maxHp * 0.12)) : 0,
      thorns: chosenAffixes.includes('espejo') ? Math.max(2, Math.floor(floor / 6) + 1) : 0,
      ritual: 0,
      cursed: 0
    },
    turnCounter: 0,
    intent: null
  };

  if (inst.statuses.armor > 0) {
    inst.block = inst.statuses.armor;
  }

  inst.intent = computeNextIntent(inst, rng, floor);
  return inst;
}

export function pickEncounterEnemies(floor, roomType, biomeId, rng, options = {}) {
  const { ascension = 0, defeatedGuardians = [] } = options;

  if (roomType === 'guardian') {
    const guardians = BESTIARY_ENTRIES.filter((e) => e.category === 'guardian');
    const chosen = rng.pick(guardians);
    const corrupted = defeatedGuardians.includes(chosen.id) || floor >= 30;
    return [buildEnemyInstance(chosen, floor, rng, { ascension, corrupted })];
  }

  if (roomType === 'elite') {
    const elites = BESTIARY_ENTRIES.filter((e) => e.category === 'elite');
    const biomeElites = elites.filter((e) => e.biomes.includes(biomeId));
    const pool = biomeElites.length ? biomeElites : elites;
    const chosen = rng.pick(pool);
    return [buildEnemyInstance(chosen, floor, rng, { ascension })];
  }

  // Combate normal o Camara Sellada
  const normals = BESTIARY_ENTRIES.filter((e) => e.category === 'normal');
  const biomePool = normals.filter((e) => e.biomes.includes(biomeId));
  const pool = biomePool.length >= 2 ? biomePool : normals;

  const count = roomType === 'sealed' ? 2 : (floor >= 4 && rng.next() < 0.42 ? 2 : 1);
  const out = [];
  for (let i = 0; i < count; i += 1) {
    const e = rng.pick(pool);
    // Si son 2 enemigos, moderar ligeramente el HP de cada uno
    const inst = buildEnemyInstance(e, floor, rng, { ascension });
    if (count === 2) {
      inst.maxHp = Math.max(12, Math.round(inst.maxHp * 0.72));
      inst.hp = inst.maxHp;
    }
    out.push(inst);
  }
  return out;
}

export function computeNextIntent(enemy, rng, floor = 1) {
  const t = enemy.turnCounter;
  const d = enemy.dmgBase;

  if (enemy.category === 'guardian') {
    const phase = enemy.hp <= enemy.maxHp * 0.5 ? 2 : 1;
    const step = t % 4;
    if (step === 0) {
      return {
        type: 'attack_defend',
        damage: Math.round(d * (phase === 2 ? 1.15 : 1)),
        hits: 1,
        block: Math.round(d * 0.9),
        label: 'Asalto y Guardia'
      };
    }
    if (step === 1) {
      return {
        type: 'multi_attack',
        damage: Math.max(3, Math.round(d * 0.46)),
        hits: phase === 2 ? 3 : 2,
        label: 'Descarga Multiple'
      };
    }
    if (step === 2) {
      return {
        type: 'debuff',
        damage: Math.round(d * 0.55),
        hits: 1,
        applyWeak: 1,
        applyVulnerable: phase === 2 ? 2 : 1,
        addCurse: enemy.affixes.includes('maldecidor') || floor >= 20 ? 1 : 0,
        label: 'Maldicion de Umbral'
      };
    }
    return {
      type: 'buff',
      gainStrength: phase === 2 ? 3 : 2,
      block: Math.round(d * 0.75),
      label: 'Alzamiento de Corona'
    };
  }

  if (enemy.category === 'elite') {
    const step = t % 3;
    if (step === 0) {
      return {
        type: 'attack',
        damage: Math.round(d * 1.1),
        hits: 1,
        applyBleed: 2,
        label: 'Tajo de Elite'
      };
    }
    if (step === 1) {
      return {
        type: 'multi_attack',
        damage: Math.max(3, Math.round(d * 0.52)),
        hits: 2,
        label: 'Rafa de Hierro'
      };
    }
    return {
      type: 'attack_defend',
      damage: Math.round(d * 0.75),
      hits: 1,
      block: Math.round(d * 0.85),
      gainStrength: 1,
      label: 'Paves y Aliento'
    };
  }

  // Enemigos normales: patrones variados por tipo
  const roll = rng ? rng.next() : ((t * 0.37) % 1);
  if (t % 3 === 1 && roll < 0.45) {
    return {
      type: 'defend',
      block: Math.max(4, Math.round(d * 0.95)),
      gainStrength: t >= 3 ? 1 : 0,
      label: 'Cerrar Guardia'
    };
  }
  if (t % 3 === 2 && roll < 0.5) {
    const isPoison = enemy.id.includes('monaguillo') || enemy.id.includes('strigoi') || enemy.family === 'horror';
    return {
      type: 'debuff',
      damage: Math.max(3, Math.round(d * 0.75)),
      hits: 1,
      applyWeak: isPoison ? 0 : 1,
      applyPoison: isPoison ? 2 : 0,
      label: isPoison ? 'Miasma' : 'Quebranto'
    };
  }
  if (enemy.id === 'tercio_podrido' || enemy.id === 'oro_hueco' || enemy.id === 'kikimora') {
    return {
      type: 'multi_attack',
      damage: Math.max(2, Math.round(d * 0.55)),
      hits: 2,
      label: 'Golpe Doble'
    };
  }
  return {
    type: 'attack',
    damage: d,
    hits: 1,
    label: 'Estocada'
  };
}

export function getTutorialEnemy() {
  const entry = BESTIARY_MAP.recluta_hueco;
  return {
    uid: 'tut-recluta',
    id: entry.id,
    name: entry.name,
    category: 'normal',
    family: entry.family,
    silhouette: entry.silhouette,
    maxHp: 22,
    hp: 22,
    block: 0,
    dmgBase: 6,
    affixes: [],
    statuses: {
      strength: 0,
      vulnerable: 0,
      weak: 0,
      poison: 0,
      bleed: 0,
      armor: 0,
      thorns: 0,
      ritual: 0,
      cursed: 0
    },
    turnCounter: 0,
    intent: {
      type: 'attack',
      damage: 6,
      hits: 1,
      label: 'Estocada Torpe'
    }
  };
}
