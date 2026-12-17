/**
 * Motor de combate por turnos de GRAVECROWN.
 * Incluye limites duros (robo, energia, dano/turno) contra bucles infinitos,
 * 12 estados, 5 keywords, 7 mecanicas de clase, 5 afijos, peligros de bioma y modo tutorial.
 */

import { createSeededRng } from '../engine/rng.js';
import { getCardView } from './cards.js';
import { RELIC_MAP } from './relics.js';
import { POTION_MAP } from './potions.js';
import { TUTORIAL_DECK_HANDS } from '../data/tutorial-steps.js';
import { pickEncounterEnemies, computeNextIntent, getTutorialEnemy } from './enemies.js';
import { getBiomeForFloor, getModifierForFloor } from './tower.js';

export const HARD_CAPS = {
  MAX_HAND: 10,
  MAX_DRAW_PER_TURN: 15,
  MAX_ENERGY: 12,
  MAX_HIT_DAMAGE: 999,
  MAX_TURN_DAMAGE: 999
};

function safeInt(n, fallback = 0) {
  const v = Math.round(Number(n));
  return Number.isFinite(v) ? v : fallback;
}

export function createCombatState(run, roomType) {
  const rng = createSeededRng(run.seed, run.floor, `combat_${roomType}`);
  const biome = getBiomeForFloor(run.seed, run.floor);
  const modifier = run.isTutorial ? { id: 'none', name: 'Silencio' } : getModifierForFloor(run.seed, run.floor);

  const enemies = run.isTutorial
    ? [getTutorialEnemy()]
    : pickEncounterEnemies(run.floor, roomType, biome.id, rng, {
        ascension: run.ascension,
        defeatedGuardians: run.defeatedGuardians || []
      });

  // Construir mazo de combate
  let drawPile;
  if (run.isTutorial) {
    // Mazo controlado para reproducir los pasos del tutorial
    const scripted = [...TUTORIAL_DECK_HANDS[0], ...TUTORIAL_DECK_HANDS[1]];
    drawPile = scripted.map((id, i) => ({ uid: `tut-${i}-${id}`, id, upgraded: false })).reverse();
  } else {
    const cloned = run.deck.map((c) => ({ ...c }));
    const innates = cloned.filter((c) => getCardView(c.id, c.upgraded)?.keywords?.includes('innate'));
    const rest = rng.shuffle(cloned.filter((c) => !getCardView(c.id, c.upgraded)?.keywords?.includes('innate')));
    // Pop extrae del final del array, asi que ponemos las innatas al final
    drawPile = [...rest, ...innates];
  }

  const playerStatuses = {
    strength: 0,
    dexterity: 0,
    vulnerable: modifier.id === 'reliquia_hostil' ? 1 : 0,
    weak: 0,
    poison: 0,
    bleed: 0,
    armor: 0,
    thorns: biome.id === 'selva' ? 1 : 0,
    ritual: 0,
    cursed: 0,
    vow: 0,
    frenzy: 0
  };

  let startBlock = 0;
  let baseMaxEnergy = 3;
  let retainBlockCap = 0;

  const combat = {
    roomType,
    biomeId: biome.id,
    modifierId: modifier.id,
    turn: 0,
    ended: false,
    victory: false,
    defeat: false,
    player: {
      block: 0,
      energy: 3,
      maxEnergy: 3,
      statuses: playerStatuses,
      volley: 0,
      souls: 0,
      soulBonus: 0,
      momentum: 0,
      retainBlockCap: 0,
      cardsPlayedTurn: 0,
      attacksPlayedTurn: 0,
      firstAttackUsed: false,
      drawsThisTurn: 0,
      damageDealtThisTurn: 0,
      bonusVictoryGold: 0
    },
    drawPile,
    hand: [],
    discardPile: [],
    exilePile: [],
    enemies,
    selectedEnemyUid: enemies[0]?.uid || null,
    log: [],
    eventsQueue: [], // Para FX de UI (floating numbers, shake, sfx)
    rngSeedCounter: 1
  };

  // Aplicar reliquias al inicio del combate
  for (const rid of run.relics || []) {
    const r = RELIC_MAP[rid];
    if (!r || !r.effect) continue;
    const ef = r.effect;
    if (ef.startBlock) startBlock += ef.startBlock;
    if (ef.startArmor) playerStatuses.armor += ef.startArmor;
    if (ef.startStrength) playerStatuses.strength += ef.startStrength;
    if (ef.startDexterity) playerStatuses.dexterity += ef.startDexterity;
    if (ef.startThorns) playerStatuses.thorns += ef.startThorns;
    if (ef.startVolley) combat.player.volley += ef.startVolley;
    if (ef.startFrenzy) playerStatuses.frenzy += ef.startFrenzy;
    if (ef.startSouls) combat.player.souls = Math.min(5, combat.player.souls + ef.startSouls);
    if (ef.startMomentum) combat.player.momentum += ef.startMomentum;
    if (ef.maxEnergy) baseMaxEnergy += ef.maxEnergy;
    if (ef.retainBlock) retainBlockCap = Math.max(retainBlockCap, ef.retainBlock);
    if (ef.startSelfBleed) playerStatuses.bleed += ef.startSelfBleed;
    if (ef.combatCurse) {
      combat.drawPile.unshift({ uid: `rel-curse-${Date.now()}`, id: 'maldicion_peso', upgraded: false });
    }
    if (ef.startEnemyPoison && combat.enemies.length > 0) {
      for (const e of combat.enemies) e.statuses.poison += ef.startEnemyPoison;
    }
    if (ef.startEnemyWeak) {
      for (const e of combat.enemies) e.statuses.weak += ef.startEnemyWeak;
    }
    if (ef.startEnemyVuln) {
      for (const e of combat.enemies) e.statuses.vulnerable += ef.startEnemyVuln;
    }
    if (ef.bossGoldTax && (roomType === 'elite' || roomType === 'guardian')) {
      run.gold = Math.max(0, run.gold - ef.bossGoldTax);
    }
  }

  // Peligro de Selva Negra en enemigos
  if (biome.id === 'selva') {
    for (const e of combat.enemies) {
      e.statuses.thorns += 1;
    }
  }

  combat.player.block = startBlock;
  combat.player.maxEnergy = Math.min(HARD_CAPS.MAX_ENERGY, baseMaxEnergy);
  combat.player.retainBlockCap = retainBlockCap;

  pushCombatLog(combat, `Comienza el combate en ${biome.name}.`);
  startPlayerTurn(run, combat);
  return combat;
}

export function pushCombatLog(combat, text) {
  combat.log.unshift(text);
  if (combat.log.length > 40) combat.log.length = 40;
}

export function nextCombatRng(run, combat) {
  const rng = createSeededRng(run.seed, run.floor * 100 + combat.turn, `c${combat.rngSeedCounter}`);
  combat.rngSeedCounter += 1;
  return rng;
}

export function drawCards(run, combat, count) {
  let drawn = 0;
  for (let i = 0; i < count; i += 1) {
    if (combat.hand.length >= HARD_CAPS.MAX_HAND) break;
    if (combat.player.drawsThisTurn >= HARD_CAPS.MAX_DRAW_PER_TURN) {
      pushCombatLog(combat, 'Limite de robo por turno alcanzado.');
      break;
    }
    if (combat.drawPile.length === 0) {
      if (combat.discardPile.length === 0) break;
      const rng = nextCombatRng(run, combat);
      combat.drawPile = rng.shuffle(combat.discardPile);
      combat.discardPile = [];
      pushCombatLog(combat, 'Descarte rebarajado en el mazo.');
    }
    const card = combat.drawPile.pop();
    if (card) {
      combat.hand.push(card);
      combat.player.drawsThisTurn += 1;
      drawn += 1;
    }
  }
  return drawn;
}

export function startPlayerTurn(run, combat) {
  if (combat.ended) return;
  combat.turn += 1;
  run.turns = (run.turns || 0) + 1;

  const p = combat.player;
  p.cardsPlayedTurn = 0;
  p.attacksPlayedTurn = 0;
  p.drawsThisTurn = 0;
  p.damageDealtThisTurn = 0;
  p.momentum = 0;

  // Bloqueo se reinicia o se retiene segun Temple/reliquias
  if (combat.turn > 1) {
    p.block = Math.min(p.block, p.retainBlockCap || 0);
  }

  let turnEnergy = p.maxEnergy;
  if (run.relics.includes('vela_sebo_humano') && (combat.turn === 1 || combat.turn === 3)) {
    turnEnergy += 1;
  }
  if (run.relics.includes('espejo_ahumado') && combat.turn % 4 === 0) {
    turnEnergy += 1;
  }
  if (combat.biomeId === 'biblioteca' && combat.turn > 1 && p.energy > 0) {
    p.drawsThisTurn -= 1; // Carta extra gratuita por tinta viva
    drawCards(run, combat, 1);
  }
  p.energy = Math.min(HARD_CAPS.MAX_ENERGY, turnEnergy);

  // Hambre de la Cripta
  if (combat.modifierId === 'hambre') {
    applyPlayerHpLoss(run, combat, 1, 'Hambre de la Cripta');
    if (combat.ended) return;
  }

  // Veneno sobre el jugador al inicio de su turno
  if (p.statuses.poison > 0) {
    const dmg = p.statuses.poison;
    applyPlayerHpLoss(run, combat, dmg, 'Veneno');
    p.statuses.poison = Math.max(0, p.statuses.poison - 1);
    if (combat.ended) return;
  }

  // Reliquia inicial del Husar / Cartas turno 1
  if (combat.turn === 1 && run.relics.includes('ala_chamuscada')) {
    p.momentum += 1;
  }

  let drawCount = 5;
  if (run.relics.includes('pluma_cronista')) drawCount += 1;
  if (combat.turn === 1) {
    if (run.relics.includes('ala_chamuscada')) drawCount += 1;
    if (run.relics.includes('tintero_plomo')) drawCount += 1;
    if (combat.biomeId === 'osario' && p.statuses.armor > 0) drawCount = Math.max(3, drawCount - 1);
  }

  drawCards(run, combat, drawCount);
}

export function previewCardDamage(run, combat, cardView, enemy) {
  const ef = cardView.effect || {};
  let base = ef.damage || ef.damageAll || 0;
  const p = combat.player;

  if (ef.damageFromBlockRatio) {
    base += Math.floor(p.block * ef.damageFromBlockRatio);
  }
  if (ef.damageFromGoldPct) {
    base += Math.min(ef.maxGoldBonus || 30, Math.floor(run.gold * ef.damageFromGoldPct));
  }
  if (ef.damagePerVow) {
    base += (p.statuses.vow || 0) * ef.damagePerVow;
  }
  if (ef.damagePerVowAll) {
    base += (p.statuses.vow || 0) * ef.damagePerVowAll;
  }
  if (ef.damagePerSoul) {
    base = Math.max(ef.minDamage || 0, p.souls * ef.damagePerSoul);
  }
  if (ef.damagePerMomentum) {
    base += p.momentum * ef.damagePerMomentum;
  }
  if (ef.damagePerMomentumAll) {
    base += p.momentum * ef.damagePerMomentumAll;
  }
  if (ef.detonatePoison && enemy) {
    base += enemy.statuses.poison || 0;
  }
  if (ef.detonatePoisonRatio && enemy) {
    base += Math.floor((enemy.statuses.poison || 0) * ef.detonatePoisonRatio);
  }
  if (ef.lowHpBonusDamage && run.hp < run.maxHp * 0.5) {
    base += ef.lowHpBonusDamage;
  }
  if (ef.bonusIfVulnerable && enemy && enemy.statuses.vulnerable > 0) {
    base += ef.bonusIfVulnerable;
  }
  if (ef.bonusDamageIfGold && run.gold >= (ef.spendGold || 0)) {
    base += ef.bonusDamageIfGold;
  }

  // Mecanica Frenesi (Ulfhednar): dano adicional segun sangre perdida
  const missingRatio = run.maxHp > 0 ? Math.max(0, (run.maxHp - run.hp) / run.maxHp) : 0;
  const frenzyBonus = (p.statuses.frenzy || 0) > 0
    ? Math.floor(missingRatio * 10 * (1 + p.statuses.frenzy * 0.35))
    : 0;

  let dmg = base + (p.statuses.strength || 0) + frenzyBonus;

  if (!p.firstAttackUsed && run.relics.includes('polvora_francesa')) {
    dmg += 4;
  }
  if (cardView.cost >= 2 && run.relics.includes('lima_acero')) {
    dmg += 3;
  }

  if (p.statuses.weak > 0) {
    dmg = Math.floor(dmg * 0.75);
  }
  if (enemy) {
    if (enemy.statuses.vulnerable > 0) {
      dmg = Math.floor(dmg * 1.5);
    }
    if (enemy.statuses.cursed > 0) {
      dmg = Math.floor(dmg * 1.25);
    }
  }

  return Math.max(0, Math.min(HARD_CAPS.MAX_HIT_DAMAGE, safeInt(dmg, 0)));
}

export function previewCardBlock(run, combat, cardView) {
  const ef = cardView.effect || {};
  let blk = ef.block || 0;
  if (ef.lowHpBonusBlock && run.hp < run.maxHp * 0.6) {
    blk += ef.lowHpBonusBlock;
  }
  if (ef.blockPerVow) {
    blk += (combat.player.statuses.vow || 0) * ef.blockPerVow;
  }
  if (ef.blockPerFrenzy) {
    blk += (combat.player.statuses.frenzy || 0) * ef.blockPerFrenzy;
  }
  if (ef.blockPerMomentum) {
    blk += (combat.player.momentum || 0) * ef.blockPerMomentum;
  }
  if (blk > 0) {
    blk += combat.player.statuses.dexterity || 0;
    if (combat.biomeId === 'forja' && run.hp < run.maxHp * 0.5) {
      blk += 1;
    }
  }
  return Math.max(0, safeInt(blk, 0));
}

export function playCard(run, combat, handIndex, targetUid = null) {
  if (combat.ended) return { ok: false, error: 'Combate terminado' };
  const cardObj = combat.hand[handIndex];
  if (!cardObj) return { ok: false, error: 'Carta no encontrada' };

  const cardView = getCardView(cardObj.id, cardObj.upgraded);
  if (!cardView) return { ok: false, error: 'Definicion de carta invalida' };

  if (combat.player.energy < cardView.cost) {
    return { ok: false, error: 'Energia insuficiente' };
  }

  // Seleccionar objetivo valido
  const living = combat.enemies.filter((e) => e.hp > 0);
  if (living.length === 0) return { ok: false, error: 'No hay enemigos vivos' };
  let target = living.find((e) => e.uid === (targetUid || combat.selectedEnemyUid)) || living[0];
  combat.selectedEnemyUid = target.uid;

  // Cobrar energia y sacar carta de la mano
  combat.player.energy -= cardView.cost;
  combat.hand.splice(handIndex, 1);
  combat.player.cardsPlayedTurn += 1;
  combat.player.momentum += 1;

  const ef = cardView.effect || {};
  const p = combat.player;

  // Dano propio (Templario / Lansquenete / Ulfhednar)
  if (ef.selfDamage) {
    let selfDmg = ef.selfDamage;
    if (run.relics.includes('salmo_roto')) selfDmg = Math.max(1, selfDmg - 1);
    applyPlayerHpLoss(run, combat, selfDmg, cardView.name);
    if (run.relics.includes('sello_roto_orden')) {
      p.statuses.vow += 1;
      p.block += 2;
    }
    if (combat.ended) {
      combat.discardPile.push(cardObj);
      return { ok: true, cardView };
    }
  }

  // Gasto de oro (Lansquenete)
  let paidGold = false;
  if (ef.spendGold && run.gold >= ef.spendGold) {
    run.gold -= ef.spendGold;
    paidGold = true;
  }

  if (ef.gainGold) {
    run.gold += ef.gainGold;
  }
  if (ef.bonusVictoryGold) {
    p.bonusVictoryGold += ef.bonusVictoryGold;
  }

  // Bloqueo
  const gainedBlock = previewCardBlock(run, combat, cardView);
  if (gainedBlock > 0) {
    p.block += gainedBlock;
    run.maxBlockReached = Math.max(run.maxBlockReached || 0, p.block);
    combat.eventsQueue.push({ type: 'sfx', sfx: 'block' });
    combat.eventsQueue.push({ type: 'float', target: 'player', text: `+${gainedBlock} Bloqueo`, kind: 'block' });
  }

  // Curacion
  if (ef.heal) {
    healPlayer(run, combat, ef.heal);
  }
  if (ef.healPerVow) {
    const healAmt = Math.max(ef.minHeal || 0, (p.statuses.vow || 0) * ef.healPerVow);
    p.statuses.vow = 0;
    healPlayer(run, combat, healAmt);
  }

  // Estados propios y recursos
  if (ef.strength) p.statuses.strength += ef.strength;
  if (ef.dexterity) p.statuses.dexterity += ef.dexterity;
  if (ef.armor) p.statuses.armor += ef.armor;
  if (ef.thorns) p.statuses.thorns += ef.thorns;
  if (ef.ritual) p.statuses.ritual += ef.ritual;
  if (ef.gainVow) p.statuses.vow += ef.gainVow;
  if (ef.gainFrenzy) p.statuses.frenzy += ef.gainFrenzy;
  if (ef.gainVolley) p.volley += ef.gainVolley;
  if (ef.gainMomentum) p.momentum += ef.gainMomentum;
  if (ef.retainBlock) p.retainBlockCap = Math.max(p.retainBlockCap, ef.retainBlock);
  if (ef.gainEnergy) p.energy = Math.min(HARD_CAPS.MAX_ENERGY, p.energy + ef.gainEnergy);
  if (ef.cleanseSelf) {
    const debuffs = ['weak', 'vulnerable', 'poison', 'bleed', 'cursed'];
    let rem = ef.cleanseSelf;
    for (const d of debuffs) {
      if (rem <= 0) break;
      const take = Math.min(p.statuses[d] || 0, rem);
      p.statuses[d] = (p.statuses[d] || 0) - take;
      rem -= take;
    }
  }

  // Meiga: Almas
  if (ef.summonSouls) {
    p.souls = Math.min(5, p.souls + ef.summonSouls);
  }
  if (ef.soulPowerBonus) {
    p.soulBonus += ef.soulPowerBonus;
  }
  if (ef.energyAndBlockPerSoul && p.souls > 0) {
    const count = p.souls;
    p.souls = 0;
    p.energy = Math.min(HARD_CAPS.MAX_ENERGY, p.energy + count);
    p.block += count * ef.energyAndBlockPerSoul;
  }

  // Sangrado propio por ataque del jugador
  const isAttack = cardView.type === 'attack';
  if (isAttack && p.statuses.bleed > 0) {
    applyPlayerHpLoss(run, combat, p.statuses.bleed, 'Sangrado');
    p.statuses.bleed = Math.max(0, p.statuses.bleed - 1);
    if (combat.ended) {
      combat.discardPile.push(cardObj);
      return { ok: true, cardView };
    }
  }

  // Ejecutar ataques (un objetivo o area)
  const isAoe = Boolean(ef.damageAll || ef.releaseVolleyAll || ef.damagePerVowAll || ef.damagePerMomentumAll);
  if (isAttack && (ef.damage || ef.damageAll || ef.damageFromBlockRatio || ef.damagePerVow || ef.damagePerVowAll || ef.damagePerSoul || ef.damagePerMomentum || ef.damagePerMomentumAll)) {
    p.attacksPlayedTurn += 1;
    let hits = ef.hits || 1;
    if (ef.doubleIfLowHp && run.hp < run.maxHp * 0.6) {
      hits *= 2;
    }
    if (ef.releaseVolley && p.volley > 0) {
      hits += p.volley;
      p.volley = 0;
    }
    if (ef.releaseVolleyAll && p.volley > 0) {
      hits += p.volley;
      p.volley = 0;
    }

    const targets = isAoe ? combat.enemies.filter((e) => e.hp > 0) : [target];
    for (const tgt of targets) {
      let perHit = previewCardDamage(run, combat, cardView, tgt);
      if (ef.spendGold && !paidGold && ef.bonusDamageIfGold) {
        // Restar el bono si no se pudo pagar oro
        perHit = Math.max(0, perHit - ef.bonusDamageIfGold);
      }

      for (let h = 0; h < hits; h += 1) {
        if (tgt.hp <= 0) break;
        const dealt = dealDamageToEnemy(run, combat, tgt, perHit, Boolean(ef.pierce));
        if (tgt.hp <= 0) {
          if (ef.killGold) run.gold += ef.killGold;
          if (ef.killHeal) healPlayer(run, combat, ef.killHeal);
        }
        // Espinas del enemigo
        if (dealt >= 0 && tgt.statuses.thorns > 0 && !ef.pierce) {
          applyPlayerDamage(run, combat, tgt.statuses.thorns, `Espinas de ${tgt.name}`);
          if (combat.ended) break;
        }
      }
      if (combat.ended) break;
    }
    p.firstAttackUsed = true;
    combat.eventsQueue.push({ type: 'sfx', sfx: 'slash' });
  }

  if (ef.consumeVow) {
    p.statuses.vow = 0;
  }

  // Estados aplicados a enemigos
  const liveAfter = combat.enemies.filter((e) => e.hp > 0);
  if (liveAfter.length > 0) {
    if (ef.applyVulnerable && target.hp > 0) applyDebuffToEnemy(run, combat, target, 'vulnerable', ef.applyVulnerable);
    if (ef.ifBlockedApply?.vulnerable && p.block > 0 && target.hp > 0) {
      applyDebuffToEnemy(run, combat, target, 'vulnerable', ef.ifBlockedApply.vulnerable);
    }
    if (ef.ifMomentumAtLeast && p.momentum >= ef.ifMomentumAtLeast && ef.applyVulnerable && target.hp > 0) {
      applyDebuffToEnemy(run, combat, target, 'vulnerable', ef.applyVulnerable);
    }
    if (ef.applyWeak && target.hp > 0) applyDebuffToEnemy(run, combat, target, 'weak', ef.applyWeak);
    if (ef.applyBleed && target.hp > 0) applyDebuffToEnemy(run, combat, target, 'bleed', ef.applyBleed);
    if (ef.applyCursed && target.hp > 0) applyDebuffToEnemy(run, combat, target, 'cursed', ef.applyCursed);

    let poisonAmt = ef.applyPoison || 0;
    if (ef.poisonPerSoulConsume && p.souls > 0) {
      poisonAmt += p.souls * ef.poisonPerSoulConsume;
      p.souls = 0;
    }
    if (poisonAmt > 0 && target.hp > 0) {
      applyPoisonToEnemy(run, combat, target, poisonAmt);
    }
    if (ef.doublePoison && target.hp > 0 && target.statuses.poison > 0) {
      applyPoisonToEnemy(run, combat, target, target.statuses.poison);
    }

    for (const e of liveAfter) {
      if (ef.applyVulnerableAll) applyDebuffToEnemy(run, combat, e, 'vulnerable', ef.applyVulnerableAll);
      if (ef.applyWeakAll) applyDebuffToEnemy(run, combat, e, 'weak', ef.applyWeakAll);
      if (ef.applyBleedAll) applyDebuffToEnemy(run, combat, e, 'bleed', ef.applyBleedAll);
      if (ef.applyCursedAll) applyDebuffToEnemy(run, combat, e, 'cursed', ef.applyCursedAll);
      if (ef.applyPoisonAll) applyPoisonToEnemy(run, combat, e, ef.applyPoisonAll);
    }
  }

  // Agotar cartas aleatorias de mano
  if (ef.exhaustRandom && combat.hand.length > 0) {
    const rng = nextCombatRng(run, combat);
    for (let i = 0; i < ef.exhaustRandom && combat.hand.length > 0; i += 1) {
      const idx = rng.int(0, combat.hand.length - 1);
      const ex = combat.hand.splice(idx, 1)[0];
      sendCardToExile(run, combat, ex);
    }
  }

  // Robo de cartas
  if (ef.draw) {
    drawCards(run, combat, ef.draw);
  }

  // Reliquias reactivas
  if (run.relics.includes('manual_esgrima') && isAttack && p.attacksPlayedTurn === 3) {
    drawCards(run, combat, 1);
  }
  if (run.relics.includes('aguila_beresina') && p.cardsPlayedTurn === 4) {
    p.block += 6;
  }

  // Destino de la carta jugada (Poder -> exilio del combate, Exiliar -> exilio, normal -> descarte)
  if (cardView.type === 'power' || cardView.keywords?.includes('exile')) {
    sendCardToExile(run, combat, cardObj);
  } else {
    combat.discardPile.push(cardObj);
  }

  pushCombatLog(combat, `Juegas ${cardView.name}.`);
  checkVictory(run, combat);
  return { ok: true, cardView };
}

function sendCardToExile(run, combat, cardObj) {
  combat.exilePile.push(cardObj);
  const living = combat.enemies.filter((e) => e.hp > 0);
  if (living.length > 0) {
    if (run.relics.includes('cuerda_ahorcado')) {
      dealDamageToEnemy(run, combat, living[0], 4, true);
    }
    if (combat.biomeId === 'capilla') {
      dealDamageToEnemy(run, combat, living[0], 3, true);
    }
  }
}

function applyPoisonToEnemy(run, combat, enemy, amount) {
  let total = amount + (run.relics.includes('hoz_meiga') ? 1 : 0);
  if (combat.biomeId === 'pantano') total += 1;
  enemy.statuses.poison = Math.max(0, (enemy.statuses.poison || 0) + total);
  run.maxPoisonApplied = Math.max(run.maxPoisonApplied || 0, enemy.statuses.poison);
  combat.eventsQueue.push({ type: 'sfx', sfx: 'poison' });
  combat.eventsQueue.push({ type: 'float', target: enemy.uid, text: `+${total} Veneno`, kind: 'poison' });
}

function applyDebuffToEnemy(run, combat, enemy, key, amount) {
  enemy.statuses[key] = (enemy.statuses[key] || 0) + amount;
  if (key === 'bleed' && run.relics.includes('anillo_plaga')) {
    applyPoisonToEnemy(run, combat, enemy, 1);
  }
  if ((key === 'vulnerable' || key === 'cursed') && run.relics.includes('rama_aliso')) {
    dealDamageToEnemy(run, combat, enemy, 4, true);
  }
}

export function dealDamageToEnemy(run, combat, enemy, rawAmount, pierce = false) {
  if (enemy.hp <= 0) return 0;
  const remainingTurnCap = Math.max(0, HARD_CAPS.MAX_TURN_DAMAGE - combat.player.damageDealtThisTurn);
  const capped = Math.min(safeInt(rawAmount, 0), remainingTurnCap);
  if (capped <= 0) return 0;

  let hpDmg = capped;
  if (!pierce && enemy.block > 0) {
    const absorbed = Math.min(enemy.block, capped);
    enemy.block -= absorbed;
    hpDmg = capped - absorbed;
  }

  enemy.hp = Math.max(0, enemy.hp - hpDmg);
  combat.player.damageDealtThisTurn += capped;

  combat.eventsQueue.push({
    type: 'hit_enemy',
    target: enemy.uid,
    amount: capped,
    hpDmg
  });

  if (enemy.hp === 0) {
    onEnemyKilled(run, combat, enemy);
  }
  return hpDmg;
}

function onEnemyKilled(run, combat, enemy) {
  pushCombatLog(combat, `${enemy.name} cae derrotado.`);
  run.kills = (run.kills || 0) + 1;
  if (enemy.category === 'elite') run.elites = (run.elites || 0) + 1;
  if (enemy.category === 'guardian') {
    run.guardians = (run.guardians || 0) + 1;
    if (!run.defeatedGuardians.includes(enemy.id)) {
      run.defeatedGuardians.push(enemy.id);
    }
  }
  for (const rid of run.relics || []) {
    const r = RELIC_MAP[rid];
    if (r?.effect?.killGold) run.gold += r.effect.killGold;
    if (r?.effect?.killHeal) healPlayer(run, combat, r.effect.killHeal);
  }
}

export function healPlayer(run, combat, amount) {
  let heal = safeInt(amount, 0);
  if (combat?.modifierId === 'diezmo') {
    heal = Math.floor(heal * 0.75);
  }
  const actual = Math.min(run.maxHp - run.hp, Math.max(0, heal));
  run.hp += actual;
  if (actual > 0 && combat) {
    combat.eventsQueue.push({ type: 'sfx', sfx: 'heal' });
    combat.eventsQueue.push({ type: 'float', target: 'player', text: `+${actual} HP`, kind: 'heal' });
  }
  return actual;
}

function applyPlayerDamage(run, combat, rawAmount, sourceName) {
  let dmg = safeInt(rawAmount, 0);
  if (combat.player.statuses.vulnerable > 0) dmg = Math.floor(dmg * 1.5);
  if (combat.player.statuses.cursed > 0) dmg = Math.floor(dmg * 1.25);

  const absorbed = Math.min(combat.player.block, dmg);
  combat.player.block -= absorbed;
  const hpLoss = dmg - absorbed;
  if (hpLoss > 0) {
    applyPlayerHpLoss(run, combat, hpLoss, sourceName);
  } else {
    combat.eventsQueue.push({ type: 'sfx', sfx: 'block' });
    combat.eventsQueue.push({ type: 'float', target: 'player', text: 'Bloqueado', kind: 'block' });
  }
  return hpLoss;
}

function applyPlayerHpLoss(run, combat, amount, sourceName) {
  const loss = Math.max(0, safeInt(amount, 0));
  if (loss <= 0) return;
  run.hp = Math.max(0, run.hp - loss);
  combat.eventsQueue.push({ type: 'hit_player', amount: loss });
  if (run.hp === 0) {
    if (run.relics.includes('moneda_caronte') && !run.revivedOnce) {
      run.revivedOnce = true;
      run.hp = Math.max(1, Math.round(run.maxHp * 0.25));
      pushCombatLog(combat, 'El Obolo de Caronte se quiebra y te arranca de la muerte.');
      return;
    }
    combat.ended = true;
    combat.defeat = true;
    run.deathCause = sourceName || 'Caido en combate';
    pushCombatLog(combat, `Has caido ante ${run.deathCause}.`);
  }
}

export function endPlayerTurn(run, combat) {
  if (combat.ended) return;
  const p = combat.player;

  // Almas de la Meiga atacan al cerrar turno
  if (p.souls > 0) {
    const soulDmg = 4 + (p.soulBonus || 0);
    for (let s = 0; s < p.souls; s += 1) {
      const target = combat.enemies.find((e) => e.hp > 0);
      if (!target) break;
      dealDamageToEnemy(run, combat, target, soulDmg, false);
    }
    if (checkVictory(run, combat)) return;
  }

  // Armadura propia otorga bloqueo al final de turno
  if (p.statuses.armor > 0) {
    p.block += p.statuses.armor;
  }

  // Estandarte negro: +Fuerza si <= 3 cartas en mano
  if (run.relics.includes('estandarte_negro') && combat.hand.length <= 3) {
    p.statuses.strength += 2;
  }

  // Ritual del jugador
  if (p.statuses.ritual > 0) {
    p.statuses.strength += p.statuses.ritual;
  }

  // Procesar mano restante: Retener, Eterea, Descarte
  const nextHand = [];
  for (const cardObj of combat.hand) {
    const view = getCardView(cardObj.id, cardObj.upgraded);
    if (view?.effect?.endTurnSelfDamage) {
      applyPlayerHpLoss(run, combat, view.effect.endTurnSelfDamage, view.name);
      if (combat.ended) return;
    }
    if (view?.effect?.endTurnSelfWeak) {
      p.statuses.weak += view.effect.endTurnSelfWeak;
    }
    if (view?.effect?.endTurnLoseGold) {
      run.gold = Math.max(0, run.gold - view.effect.endTurnLoseGold);
    }

    if (view?.keywords?.includes('retain')) {
      nextHand.push(cardObj);
    } else if (view?.keywords?.includes('ethereal')) {
      combat.exilePile.push(cardObj);
    } else {
      combat.discardPile.push(cardObj);
    }
  }
  combat.hand = nextHand;

  // Turno de los enemigos vivos
  for (const enemy of combat.enemies) {
    if (enemy.hp <= 0 || combat.ended) continue;
    executeEnemyTurn(run, combat, enemy);
  }

  if (combat.ended) return;

  // Decrementar estados por fin de ronda
  for (const key of ['vulnerable', 'weak', 'cursed']) {
    if (p.statuses[key] > 0) p.statuses[key] -= 1;
  }
  for (const enemy of combat.enemies) {
    if (enemy.hp <= 0) continue;
    for (const key of ['vulnerable', 'weak', 'cursed']) {
      if (enemy.statuses[key] > 0) enemy.statuses[key] -= 1;
    }
  }

  if (checkVictory(run, combat)) return;
  startPlayerTurn(run, combat);
}

function executeEnemyTurn(run, combat, enemy) {
  // Veneno al inicio del turno enemigo
  if (enemy.statuses.poison > 0) {
    const pDmg = enemy.statuses.poison;
    dealDamageToEnemy(run, combat, enemy, pDmg, true);
    enemy.statuses.poison = Math.max(0, enemy.statuses.poison - 1);
    if (enemy.hp <= 0) return;
  }

  // Reiniciar bloqueo enemigo y aplicar Armadura
  enemy.block = enemy.statuses.armor || 0;

  // Peso de la Corona (trono)
  if (combat.biomeId === 'trono' && combat.turn % 4 === 0) {
    enemy.statuses.strength += 1;
  }

  const intent = enemy.intent || { type: 'attack', damage: enemy.dmgBase, hits: 1 };
  const isAttacking = intent.damage && intent.damage > 0;

  if (isAttacking) {
    let baseHit = intent.damage + (enemy.statuses.strength || 0);
    if (combat.biomeId === 'catacumbas' && run.floor >= 5) baseHit += 1;
    if (enemy.statuses.weak > 0) baseHit = Math.floor(baseHit * 0.75);
    baseHit = Math.max(1, baseHit);

    const hits = intent.hits || 1;
    for (let h = 0; h < hits; h += 1) {
      if (combat.ended) break;
      const hpLost = applyPlayerDamage(run, combat, baseHit, enemy.name);
      // Vampirico
      if (hpLost > 0 && enemy.affixes.includes('vampirico')) {
        const leach = Math.max(1, Math.floor(hpLost * 0.5));
        enemy.hp = Math.min(enemy.maxHp, enemy.hp + leach);
      }
      // Espinas del jugador
      if (combat.player.statuses.thorns > 0) {
        dealDamageToEnemy(run, combat, enemy, combat.player.statuses.thorns, true);
        if (enemy.hp <= 0) return;
      }
    }

    // Eco de Hierro (primer ataque del combate)
    if (combat.modifierId === 'eco' && combat.turn === 1 && !combat.ended) {
      const echoDmg = Math.max(1, Math.floor(baseHit * 0.5));
      applyPlayerDamage(run, combat, echoDmg, `${enemy.name} (Eco)`);
    }

    // Sangrado del enemigo tras atacar
    if (enemy.statuses.bleed > 0 && enemy.hp > 0) {
      dealDamageToEnemy(run, combat, enemy, enemy.statuses.bleed, true);
      enemy.statuses.bleed = Math.max(0, enemy.statuses.bleed - 1);
      if (enemy.hp <= 0) return;
    }
  }

  if (combat.ended) return;

  if (intent.block) enemy.block += intent.block;
  if (intent.gainStrength) enemy.statuses.strength += intent.gainStrength;
  if (intent.applyWeak) combat.player.statuses.weak += intent.applyWeak;
  if (intent.applyVulnerable) combat.player.statuses.vulnerable += intent.applyVulnerable;
  if (intent.applyPoison) combat.player.statuses.poison += intent.applyPoison;
  if (intent.applyBleed) combat.player.statuses.bleed += intent.applyBleed;
  if (intent.addCurse) {
    for (let c = 0; c < intent.addCurse; c += 1) {
      combat.discardPile.push({ uid: `curse-${Date.now()}-${c}`, id: 'maldicion_peso', upgraded: false });
    }
  }

  // Afijo Regenerador y Maldecidor
  if (enemy.affixes.includes('regenerador')) {
    const reg = Math.max(2, Math.round(enemy.maxHp * 0.06));
    enemy.hp = Math.min(enemy.maxHp, enemy.hp + reg);
  }
  if (enemy.affixes.includes('maldecidor') && enemy.turnCounter % 2 === 1) {
    combat.discardPile.push({ uid: `affix-curse-${Date.now()}`, id: 'maldicion_herida', upgraded: false });
    pushCombatLog(combat, `${enemy.name} desliza una Maldicion en tu descarte.`);
  }

  enemy.turnCounter += 1;
  const rng = nextCombatRng(run, combat);
  enemy.intent = computeNextIntent(enemy, rng, run.floor);
}

export function usePotionInCombat(run, combat, slotIndex) {
  if (combat.ended) return { ok: false, error: 'Combate terminado' };
  const pid = run.potions[slotIndex];
  const pot = POTION_MAP[pid];
  if (!pot) return { ok: false, error: 'Pocion vacia' };

  run.potions.splice(slotIndex, 1);
  const ef = pot.effect;
  const p = combat.player;

  if (ef.heal) healPlayer(run, combat, ef.heal);
  if (ef.block) p.block += ef.block;
  if (ef.strength) p.statuses.strength += ef.strength;
  if (ef.dexterity) p.statuses.dexterity += ef.dexterity;
  if (ef.thorns) p.statuses.thorns += ef.thorns;
  if (ef.armor) p.statuses.armor += ef.armor;
  if (ef.energy) p.energy = Math.min(HARD_CAPS.MAX_ENERGY, p.energy + ef.energy);
  if (ef.draw) drawCards(run, combat, ef.draw);
  if (ef.gold) run.gold += ef.gold;
  if (ef.cleanseSelf) {
    for (const k of ['weak', 'vulnerable', 'poison', 'bleed', 'cursed']) {
      p.statuses[k] = 0;
    }
  }
  if (ef.spiritOrBuff) {
    if (run.charId === 'meiga') p.souls = Math.min(5, p.souls + 3);
    else {
      p.statuses.strength += 2;
      p.block += 8;
    }
  }
  for (const e of combat.enemies.filter((x) => x.hp > 0)) {
    if (ef.poisonAll) applyPoisonToEnemy(run, combat, e, ef.poisonAll);
    if (ef.bleedAll) applyDebuffToEnemy(run, combat, e, 'bleed', ef.bleedAll);
    if (ef.vulnerableAll) applyDebuffToEnemy(run, combat, e, 'vulnerable', ef.vulnerableAll);
    if (ef.weakAll) applyDebuffToEnemy(run, combat, e, 'weak', ef.weakAll);
    if (ef.damageAll) dealDamageToEnemy(run, combat, e, ef.damageAll, true);
  }

  if (run.relics.includes('ampolla_mercurio')) {
    p.energy = Math.min(HARD_CAPS.MAX_ENERGY, p.energy + 1);
    drawCards(run, combat, 1);
  }

  pushCombatLog(combat, `Bebes ${pot.name}.`);
  checkVictory(run, combat);
  return { ok: true, potion: pot };
}

export function checkVictory(run, combat) {
  if (combat.ended) return combat.victory;
  const anyAlive = combat.enemies.some((e) => e.hp > 0);
  if (anyAlive) return false;

  combat.ended = true;
  combat.victory = true;
  combat.eventsQueue.push({ type: 'sfx', sfx: 'victory' });

  for (const rid of run.relics || []) {
    const r = RELIC_MAP[rid];
    if (r?.effect?.postCombatHeal) {
      healPlayer(run, combat, r.effect.postCombatHeal);
    }
  }
  return true;
}
