/**
 * Generador determinista de la Torre Infinita por tramos y gestion de run.
 */

import { createSeededRng, generateSeedString } from '../engine/rng.js';
import { BIOMES, FLOOR_MODIFIERS } from '../data/bestiary.js';
import { CHARACTER_CODEX } from '../data/lore.js';
import { STARTER_DECKS, getRewardPoolForChar } from './cards.js';
import { RELICS, getDiscoverableRelics } from './relics.js';
import { POTIONS } from './potions.js';

export function getBiomeForFloor(seed, floor) {
  const blockIndex = Math.floor((Math.max(1, floor) - 1) / 10);
  const rng = createSeededRng(seed, blockIndex, 'biome_order');
  const shuffled = rng.shuffle(BIOMES);
  return shuffled[blockIndex % shuffled.length];
}

export function getModifierForFloor(seed, floor) {
  if (floor <= 2 || floor % 10 === 0) return FLOOR_MODIFIERS[0];
  const blockIndex = Math.floor((floor - 1) / 5);
  const rng = createSeededRng(seed, blockIndex, 'floor_mod');
  const eligible = FLOOR_MODIFIERS.filter((m) => floor >= m.minFloor);
  if (eligible.length <= 1) return FLOOR_MODIFIERS[0];
  if (rng.next() < 0.45) return FLOOR_MODIFIERS[0];
  return rng.pick(eligible.slice(1)) || FLOOR_MODIFIERS[0];
}

export function generateFloorNodes(seed, floor, context = {}) {
  const rng = createSeededRng(seed, floor, 'tower_rooms');
  const biome = getBiomeForFloor(seed, floor);
  const modifier = getModifierForFloor(seed, floor);

  if (floor % 10 === 0) {
    return {
      floor,
      biomeId: biome.id,
      modifierId: 'none',
      options: [
        { id: `f${floor}-guardian`, type: 'guardian', label: 'Camara del Guardian', hint: 'Jefe de tramo y paso al siguiente bioma' }
      ]
    };
  }

  // Piso previo a Guardian garantiza Hoguera entre opciones
  const forceCampfire = floor % 10 === 9 || (context.floorsSinceCampfire || 0) >= 4;
  const count = floor === 1 ? 2 : rng.int(2, 4);

  const weights = [
    { value: 'combat', weight: floor < 5 ? 46 : 34 },
    { value: 'event', weight: 22 },
    { value: 'elite', weight: floor < 3 ? 0 : Math.min(20, 8 + Math.floor(floor / 3)) },
    { value: 'campfire', weight: floor <= 2 ? 4 : 13 },
    { value: 'shop', weight: floor <= 1 ? 0 : 11 },
    { value: 'treasure', weight: floor <= 1 ? 5 : 8 },
    { value: 'altar', weight: floor < 3 ? 0 : 7 },
    { value: 'sealed', weight: floor < 4 ? 0 : 7 }
  ];

  const labels = {
    combat: ['Combate', 'Escaramuza en las losas'],
    elite: ['Elite', 'Enemigo con afijos y reliquia garantizada'],
    campfire: ['Hoguera', 'Cura 30% HP o mejora una carta'],
    event: ['Evento', 'Encuentro incierto de la Torre'],
    shop: ['Mercader', 'Compra cartas, reliquias o purga mazo'],
    treasure: ['Tesoro', 'Oro y reliquia sin guardia'],
    altar: ['Altar Maldito', 'Ofrenda de sangre o maldicion por poder'],
    sealed: ['Camara Sellada', 'Combate doble con botin duplicado']
  };

  const chosenTypes = [];
  if (floor === 1) {
    chosenTypes.push('combat', 'event');
  } else {
    if (forceCampfire) chosenTypes.push('campfire');
    let guard = 0;
    while (chosenTypes.length < count && guard < 24) {
      guard += 1;
      const pick = rng.weighted(weights);
      if (!pick) continue;
      if (chosenTypes.includes(pick) && pick !== 'combat' && rng.next() < 0.75) continue;
      chosenTypes.push(pick);
    }
  }

  const options = chosenTypes.map((type, idx) => ({
    id: `f${floor}-opt${idx}`,
    type,
    label: labels[type][0],
    hint: labels[type][1]
  }));

  return {
    floor,
    biomeId: biome.id,
    modifierId: modifier.id,
    options
  };
}

export function createNewRun({ charId, seed = '', ascension = 0, save, isTutorial = false }) {
  const cleanSeed = (seed && seed.trim()) ? seed.trim() : generateSeedString();
  const charMeta = CHARACTER_CODEX[charId] || CHARACTER_CODEX.hidalgo;
  const sanc = save.sanctuary || {};

  const maxHp = charMeta.hp + (sanc.vitality || 0) * 4;
  let gold = 60 + (sanc.coinpurse || 0) * 15 - (ascension >= 2 ? 20 : 0);
  gold = Math.max(10, gold);

  const starterRelic = RELICS.find((r) => r.charId === charId && r.tier === 'starter');
  const relics = starterRelic ? [starterRelic.id] : [];

  const rng = createSeededRng(cleanSeed, 0, 'init_run');
  if ((sanc.relicStart || 0) >= 1 && !isTutorial) {
    const commons = getDiscoverableRelics('common').filter((r) => !relics.includes(r.id));
    const bonusRelic = rng.pick(commons);
    if (bonusRelic) relics.push(bonusRelic.id);
  }

  const deckIds = STARTER_DECKS[charId] || STARTER_DECKS.hidalgo;
  const deck = deckIds.map((id, i) => ({
    uid: `c-${i}-${id}`,
    id,
    upgraded: false
  }));

  if (ascension >= 4 && !isTutorial) {
    deck.push({ uid: `c-asc-curse`, id: 'maldicion_peso', upgraded: false });
  }

  const maxPotions = Math.min(4, 2 + (sanc.belt || 0));

  const run = {
    seed: cleanSeed,
    charId,
    ascension,
    isTutorial,
    floor: 1,
    hp: maxHp,
    maxHp,
    gold,
    maxPotions,
    potions: isTutorial ? [] : [POTIONS[0].id],
    relics,
    deck,
    kills: 0,
    elites: 0,
    guardians: 0,
    turns: 0,
    floorsSinceCampfire: 0,
    shopRemovals: 0,
    revivedOnce: false,
    defeatedGuardians: [],
    meta: {
      bounty: sanc.bounty || 0,
      merchantFavor: sanc.merchantFavor || 0,
      ashHarvest: sanc.ashHarvest || 0
    },
    upcomingFloors: [],
    currentRoom: null,
    phase: 'map', // map | combat | reward | campfire | event | shop | treasure | altar | dead
    pendingReward: null,
    pendingEvent: null,
    pendingShop: null,
    runNewLore: [],
    runNewBestiary: [],
    maxPoisonApplied: 0,
    maxBlockReached: 0,
    deathCause: ''
  };

  refreshUpcomingFloors(run);
  return run;
}

export function refreshUpcomingFloors(run) {
  const existingMap = new Map((run.upcomingFloors || []).map((f) => [f.floor, f]));
  const list = [];
  let campGap = run.floorsSinceCampfire || 0;
  for (let offset = 0; offset < 4; offset += 1) {
    const fNum = run.floor + offset;
    let node = existingMap.get(fNum);
    if (!node) {
      node = generateFloorNodes(run.seed, fNum, { floorsSinceCampfire: campGap });
    }
    if (node.options.some((o) => o.type === 'campfire')) campGap = 0;
    else campGap += 1;
    list.push(node);
  }
  run.upcomingFloors = list;
}

export function rollCardChoices(run, count = 3, rngChannel = 'reward') {
  const rng = createSeededRng(run.seed, run.floor, rngChannel);
  const pool = getRewardPoolForChar(run.charId);
  const picked = [];
  const used = new Set();
  const totalCount = count + (run.meta?.bounty || 0);

  let guard = 0;
  while (picked.length < totalCount && guard < 60) {
    guard += 1;
    const roll = rng.next();
    const wantedRarity = roll < 0.1 ? 'legendary' : roll < 0.38 ? 'rare' : 'common';
    const sub = pool.filter(
      (c) => !used.has(c.id) && (c.rarity === wantedRarity || c.rarity === 'neutral')
    );
    const candidate = rng.pick(sub.length ? sub : pool.filter((c) => !used.has(c.id)));
    if (candidate) {
      used.add(candidate.id);
      picked.push({ id: candidate.id, upgraded: run.floor >= 18 && rng.next() < 0.18 });
    }
  }
  return picked;
}
