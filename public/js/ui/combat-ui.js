/**
 * Interfaz tactica del combate: orbes liquidos de HP, siluetas SVG, intents,
 * tooltips desde glossary.js, abanico de cartas, particulas, pilas y botin.
 */

import { appState, pushToast } from '../engine/state.js';
import { getCardView } from '../game/cards.js';
import { RELIC_MAP } from '../game/relics.js';
import { POTION_MAP, POTIONS } from '../game/potions.js';
import { getDiscoverableRelics } from '../game/relics.js';
import { AFFIXES, BIOMES, FLOOR_MODIFIERS, BESTIARY_MAP } from '../data/bestiary.js';
import { CHARACTER_CODEX } from '../data/lore.js';
import { renderGlossaryTooltipHtml } from '../data/glossary.js';
import { createSeededRng } from '../engine/rng.js';
import {
  playCard,
  endPlayerTurn,
  usePotionInCombat,
  previewCardDamage,
  previewCardBlock
} from '../game/combat.js';
import { rollCardChoices } from '../game/tower.js';
import { sound } from '../audio/audio.js';
import {
  svgCharCrest,
  svgCardGlyph,
  svgEnemySilhouette,
  svgIntentIcon,
  svgStatusIcon,
  svgSmallUi
} from './icons.js';
import { tutorialController } from './tutorial.js';
import { syncCodexDiscoveries } from './codex.js';
import { escapeHtml } from './menu.js';

let pileModalKind = null; // null | 'draw' | 'discard' | 'exile'

export function renderCombatScreen(root, actions) {
  const run = appState.run;
  const combat = appState.combat;
  if (!run || !combat) {
    actions.navigate('map');
    return;
  }

  // Si ya hay victoria, mostrar pantalla de botin
  if (combat.victory) {
    renderCombatReward(root, actions);
    return;
  }

  const charMeta = CHARACTER_CODEX[run.charId] || CHARACTER_CODEX.hidalgo;
  const biome = BIOMES.find((b) => b.id === combat.biomeId) || BIOMES[0];
  const mod = FLOOR_MODIFIERS.find((m) => m.id === combat.modifierId);
  const p = combat.player;
  const showTooltips = appState.save.settings?.showTooltips !== false;
  const reduceMotion = appState.save.settings?.reduceMotion;
  const hpPct = Math.max(0, Math.min(100, Math.round((run.hp / Math.max(1, run.maxHp)) * 100)));
  const selectedEnemy = combat.enemies.find((e) => e.uid === combat.selectedEnemyUid && e.hp > 0)
    || combat.enemies.find((e) => e.hp > 0)
    || combat.enemies[0];

  if (selectedEnemy) combat.selectedEnemyUid = selectedEnemy.uid;

  // Registrar enemigos avistados en Bestiario
  for (const e of combat.enemies) {
    if (!appState.save.codex.bestiarySeen.includes(e.id)) {
      appState.save.codex.bestiarySeen.push(e.id);
      const entry = BESTIARY_MAP[e.id];
      if (entry && !run.runNewBestiary.includes(entry.name)) {
        run.runNewBestiary.push(entry.name);
      }
    }
  }

  const classResourceBadge = (() => {
    if (run.charId === 'arquero') return `Aluvion: <strong>${p.volley}</strong>`;
    if (run.charId === 'templario') return `Votos: <strong>${p.statuses.vow}</strong>`;
    if (run.charId === 'ulfhednar') return `Frenesi: <strong>${p.statuses.frenzy}</strong>`;
    if (run.charId === 'meiga') return `Almas: <strong>${p.souls}/5</strong>`;
    if (run.charId === 'husar') return `Impetu: <strong>${p.momentum}</strong>`;
    if (run.charId === 'lansquenete') return `Saques: <strong>${run.gold} oro</strong>`;
    return `Temple: <strong>${p.block}</strong>`;
  })();

  root.innerHTML = `
    <div class="combat-stage" id="combat-root" style="--biome-tint:${biome.tint};--biome-bg:${biome.bgAccent}">
      <header class="combat-hud">
        <div class="hud-left">
          <div class="floor-badge-big">PISO ${run.floor}</div>
          <div class="record-badge">Record: ${Math.max(appState.save.maxFloor || 0, run.floor)}</div>
          <div class="biome-tag">${escapeHtml(biome.name)}${mod && mod.id !== 'none' ? ` &bull; ${escapeHtml(mod.name)}` : ''}</div>
        </div>

        <div class="hud-center">
          <span class="hud-stat">${svgSmallUi('gold')} ${run.gold}</span>
          <div class="potion-belt" aria-label="Pociones">
            ${Array.from({ length: run.maxPotions }).map((_, i) => {
              const pid = run.potions[i];
              const pot = pid ? POTION_MAP[pid] : null;
              return pot
                ? `<button class="potion-slot is-filled" data-pot-idx="${i}" title="${escapeHtml(pot.name + ': ' + pot.desc)}">${escapeHtml(pot.name)}</button>`
                : `<span class="potion-slot is-empty">Vacia</span>`;
            }).join('')}
          </div>
        </div>

        <div class="hud-right">
          <button class="btn btn-ghost btn-sm" id="btn-combat-codex">Codice (C)</button>
          <button class="btn btn-ghost btn-sm" id="btn-combat-menu">Menu</button>
        </div>
      </header>

      <div class="relic-strip">
        ${(run.relics || []).map((rid) => {
          const r = RELIC_MAP[rid];
          return r ? `<span class="relic-chip" title="${escapeHtml(r.name + ': ' + r.desc)}">${escapeHtml(r.name)}</span>` : '';
        }).join('')}
      </div>

      <main class="combat-arena" id="tut-hp-area">
        <section class="combatant-player">
          <div class="orb-wrap" title="Tu sangre actual">
            <div class="hp-orb">
              <div class="hp-orb-liquid" style="height:${hpPct}%"></div>
              <div class="hp-orb-text">${run.hp}/${run.maxHp}</div>
            </div>
            ${p.block > 0 ? `<div class="block-badge">${svgStatusIcon('block', 16)} ${p.block}</div>` : ''}
          </div>

          <div class="player-crest-box">
            ${svgCharCrest(run.charId, 58)}
            <div class="player-title">${escapeHtml(charMeta.name)}</div>
            <div class="class-resource-pill">${classResourceBadge}</div>
          </div>

          <div class="status-row">
            ${renderStatusChips(p.statuses, showTooltips)}
          </div>
        </section>

        <section class="combatant-enemies" aria-label="Enemigos">
          ${combat.enemies.map((e) => {
            const dead = e.hp <= 0;
            const ePct = Math.max(0, Math.min(100, Math.round((e.hp / Math.max(1, e.maxHp)) * 100)));
            const isSel = e.uid === combat.selectedEnemyUid;
            const fogHidden = combat.modifierId === 'niebla' && combat.turn === 1;
            const intentHtml = renderEnemyIntent(e, combat, fogHidden);
            return `
              <div class="enemy-card ${isSel ? 'is-targeted' : ''} ${dead ? 'is-dead' : ''}" data-enemy-uid="${e.uid}">
                <div class="enemy-intent-badge ${fogHidden ? 'is-fog' : ''}">
                  ${intentHtml}
                </div>

                <div class="enemy-sprite ${!reduceMotion && !dead ? 'is-idle' : ''}">
                  ${svgEnemySilhouette(e.silhouette, e.family, 128)}
                </div>

                <div class="enemy-name-row">
                  <strong>${escapeHtml(e.name)}</strong>
                  ${e.affixes.map((aid) => {
                    const af = AFFIXES.find((x) => x.id === aid);
                    return `<span class="affix-badge" title="${escapeHtml(af?.desc || '')}">${escapeHtml(af?.name || aid)}</span>`;
                  }).join('')}
                </div>

                <div class="enemy-hp-bar">
                  <div class="enemy-hp-fill" style="width:${ePct}%"></div>
                  <span class="enemy-hp-text">${e.hp} / ${e.maxHp} ${e.block > 0 ? `[+${e.block}]` : ''}</span>
                </div>

                <div class="status-row">
                  ${renderStatusChips(e.statuses, showTooltips)}
                </div>
              </div>
            `;
          }).join('')}
        </section>
      </main>

      <section class="combat-controls-bar">
        <div class="energy-orb" id="tut-energy-orb" title="Energia disponible por turno">
          ${svgStatusIcon('energy', 20)}
          <span>${p.energy}/${p.maxEnergy}</span>
        </div>

        <div class="pile-buttons">
          <button class="btn btn-ghost btn-sm" id="btn-pile-draw">Mazo (${combat.drawPile.length})</button>
          <button class="btn btn-ghost btn-sm" id="btn-pile-discard">Descarte (${combat.discardPile.length})</button>
          <button class="btn btn-ghost btn-sm" id="btn-pile-exile">Exilio (${combat.exilePile.length})</button>
        </div>

        <button class="btn btn-primary" id="btn-end-turn">Terminar Turno (Espacio)</button>
      </section>

      <section class="hand-fan" aria-label="Cartas en mano">
        ${combat.hand.map((cardObj, idx) => {
          const view = getCardView(cardObj.id, cardObj.upgraded);
          if (!view) return '';
          const affordable = p.energy >= view.cost;
          const previewDmg = view.type === 'attack' ? previewCardDamage(run, combat, view, selectedEnemy) : 0;
          const previewBlk = previewCardBlock(run, combat, view);
          const kwTooltips = showTooltips
            ? (view.keywords || []).map((k) => renderGlossaryTooltipHtml(k)).join('')
            : '';
          return `
            <button class="hand-card type-${view.type} ${affordable ? 'is-playable' : 'is-unplayable'} ${view.upgraded ? 'is-upgraded' : ''}"
              data-hand-idx="${idx}" data-card-id="${view.id}" ${affordable ? '' : 'aria-disabled="true"'}>
              <div class="card-top">
                <span class="card-cost">${view.cost}</span>
                <span class="card-title">${escapeHtml(view.name)}</span>
                <span class="card-hotkey">${idx < 9 ? idx + 1 : ''}</span>
              </div>
              <div class="card-art">
                ${svgCardGlyph(view.type, view.charId)}
              </div>
              <div class="card-type-line">${view.type.toUpperCase()}${view.keywords?.length ? ' &bull; ' + view.keywords.join(', ') : ''}</div>
              <p class="card-desc">${escapeHtml(view.desc)}</p>
              ${previewDmg > 0 ? `<div class="card-preview">Dano est.: <strong>${previewDmg}</strong></div>` : ''}
              ${previewBlk > 0 ? `<div class="card-preview">Bloqueo est.: <strong>${previewBlk}</strong></div>` : ''}
              ${kwTooltips ? `<div class="card-tooltip">${kwTooltips}</div>` : ''}
            </button>
          `;
        }).join('')}
      </section>

      <aside class="combat-log-strip" aria-live="polite">
        ${combat.log.slice(0, 4).map((line) => `<span>${escapeHtml(line)}</span>`).join(' &bull; ')}
      </aside>

      ${pileModalKind ? renderPileModal(combat, pileModalKind) : ''}
    </div>
  `;

  // Procesar cola de FX visuales y sonoros
  flushCombatFx(root, combat, reduceMotion);

  // Listeners
  root.querySelector('#tut-hp-area')?.addEventListener('click', (e) => {
    if (e.target.closest('.hp-orb') || e.target.closest('.enemy-hp-bar')) {
      tutorialController.notifyAction('inspect_hp', actions);
    }
  });

  root.querySelectorAll('.enemy-card').forEach((el) => {
    el.addEventListener('click', () => {
      const uid = el.dataset.enemyUid;
      const target = combat.enemies.find((x) => x.uid === uid && x.hp > 0);
      if (target) {
        combat.selectedEnemyUid = target.uid;
        renderCombatScreen(root, actions);
      }
    });
  });

  root.querySelectorAll('.hand-card').forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.dataset.handIdx);
      const cardObj = combat.hand[idx];
      const view = cardObj ? getCardView(cardObj.id, cardObj.upgraded) : null;
      const res = playCard(run, combat, idx, combat.selectedEnemyUid);
      if (!res.ok) {
        pushToast('No puedes jugar esta carta', res.error, 'warn');
        return;
      }
      sound.playSfx('card');
      if (view) {
        tutorialController.notifyAction(`play_card_id:${view.id}`, actions);
        tutorialController.notifyAction(`play_card_type:${view.type}`, actions);
      }
      if (combat.defeat) {
        actions.onRunDefeat();
        return;
      }
      if (combat.victory) {
        onCombatWon(run, combat, actions);
        return;
      }
      actions.saveAndSync();
      renderCombatScreen(root, actions);
    });
  });

  root.querySelectorAll('.potion-slot.is-filled').forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.dataset.potIdx);
      const res = usePotionInCombat(run, combat, idx);
      if (!res.ok) return;
      sound.playSfx('heal');
      if (combat.victory) {
        onCombatWon(run, combat, actions);
        return;
      }
      actions.saveAndSync();
      renderCombatScreen(root, actions);
    });
  });

  root.querySelector('#btn-end-turn')?.addEventListener('click', () => {
    sound.playSfx('turn');
    endPlayerTurn(run, combat);
    tutorialController.notifyAction('end_turn', actions);
    if (combat.defeat) {
      actions.onRunDefeat();
      return;
    }
    if (combat.victory) {
      onCombatWon(run, combat, actions);
      return;
    }
    actions.saveAndSync();
    renderCombatScreen(root, actions);
  });

  root.querySelector('#btn-combat-codex')?.addEventListener('click', () => actions.openCodex('glossary'));
  root.querySelector('#btn-combat-menu')?.addEventListener('click', () => {
    actions.saveAndSync();
    actions.navigate('menu');
  });

  root.querySelector('#btn-pile-draw')?.addEventListener('click', () => { pileModalKind = 'draw'; renderCombatScreen(root, actions); });
  root.querySelector('#btn-pile-discard')?.addEventListener('click', () => { pileModalKind = 'discard'; renderCombatScreen(root, actions); });
  root.querySelector('#btn-pile-exile')?.addEventListener('click', () => { pileModalKind = 'exile'; renderCombatScreen(root, actions); });
  root.querySelector('#btn-close-pile')?.addEventListener('click', () => { pileModalKind = null; renderCombatScreen(root, actions); });
}

function renderStatusChips(statuses, showTooltips) {
  const keys = Object.keys(statuses || {}).filter((k) => (statuses[k] || 0) > 0);
  return keys.map((k) => `
    <span class="status-chip" title="${showTooltips ? escapeHtml(k) : ''}">
      ${svgStatusIcon(k, 14)} ${k} <strong>${statuses[k]}</strong>
    </span>
  `).join('');
}

function renderEnemyIntent(enemy, combat, fogHidden) {
  if (enemy.hp <= 0) return '<span>Abatido</span>';
  if (fogHidden) return `${svgIntentIcon('fog', 18)} <span>Niebla (?)</span>`;
  const intent = enemy.intent || { type: 'attack', damage: enemy.dmgBase, hits: 1 };
  let dmgText = '';
  if (intent.damage) {
    let val = intent.damage + (enemy.statuses.strength || 0);
    if (combat.biomeId === 'catacumbas' && (appState.run?.floor || 1) >= 5) val += 1;
    if (enemy.statuses.weak > 0) val = Math.floor(val * 0.75);
    val = Math.max(1, val);
    dmgText = intent.hits > 1 ? `${val}x${intent.hits}` : `${val}`;
  }
  const extra = intent.block ? ` +${intent.block} Bloq` : intent.gainStrength ? ` +${intent.gainStrength} Fue` : '';
  return `${svgIntentIcon(intent.type, 18)} <span>${dmgText}${extra || (!dmgText ? escapeHtml(intent.label) : '')}</span>`;
}

function renderPileModal(combat, kind) {
  const pile = kind === 'draw' ? combat.drawPile : kind === 'discard' ? combat.discardPile : combat.exilePile;
  const title = kind === 'draw' ? 'Mazo de Robo' : kind === 'discard' ? 'Pila de Descarte' : 'Cartas Exiliadas';
  return `
    <div class="modal-backdrop" role="dialog" aria-label="${title}">
      <div class="modal-box">
        <div class="modal-head">
          <h3>${title} (${pile.length})</h3>
          <button class="btn btn-ghost btn-sm" id="btn-close-pile">Cerrar</button>
        </div>
        <div class="pile-grid">
          ${pile.length === 0 ? '<p class="muted-note">Vacio.</p>' : pile.map((c) => {
            const v = getCardView(c.id, c.upgraded);
            return `<div class="pile-item"><strong>[${v?.cost ?? 0}] ${escapeHtml(v?.name || c.id)}</strong><p>${escapeHtml(v?.desc || '')}</p></div>`;
          }).join('')}
        </div>
      </div>
    </div>
  `;
}

function flushCombatFx(root, combat, reduceMotion) {
  const queue = combat.eventsQueue.splice(0, combat.eventsQueue.length);
  if (queue.length === 0) return;

  for (const ev of queue) {
    if (ev.type === 'sfx') sound.playSfx(ev.sfx);
    if (reduceMotion) continue;

    if (ev.type === 'hit_enemy') {
      const card = root.querySelector(`.enemy-card[data-enemy-uid="${ev.target}"]`);
      if (card) {
        card.classList.add('fx-hit');
        spawnFloatingText(card, `-${ev.amount}`, 'dmg');
        setTimeout(() => card.classList.remove('fx-hit'), 260);
      }
      const stage = root.querySelector('.combat-arena');
      if (stage && ev.amount >= 10) {
        stage.classList.add('fx-shake');
        setTimeout(() => stage.classList.remove('fx-shake'), 240);
      }
    } else if (ev.type === 'hit_player') {
      const orb = root.querySelector('.combatant-player');
      if (orb) {
        orb.classList.add('fx-flash-red');
        spawnFloatingText(orb, `-${ev.amount}`, 'dmg');
        setTimeout(() => orb.classList.remove('fx-flash-red'), 280);
      }
    } else if (ev.type === 'float') {
      const anchor = ev.target === 'player'
        ? root.querySelector('.combatant-player')
        : root.querySelector(`.enemy-card[data-enemy-uid="${ev.target}"]`);
      if (anchor) spawnFloatingText(anchor, ev.text, ev.kind);
    }
  }
}

function spawnFloatingText(parent, text, kind) {
  const el = document.createElement('div');
  el.className = `floating-num kind-${kind || 'dmg'}`;
  el.textContent = text;
  parent.appendChild(el);
  setTimeout(() => el.remove(), 820);
}

function onCombatWon(run, combat, actions) {
  const rng = createSeededRng(run.seed, run.floor, 'loot');
  const mult = combat.roomType === 'sealed' ? 2 : 1;
  let goldGain = (combat.roomType === 'guardian' ? 85 : combat.roomType === 'elite' ? 40 : 16 + rng.int(0, 10)) * mult;
  goldGain += combat.player.bonusVictoryGold || 0;
  if (run.relics.includes('herradura_rota')) goldGain += 12;

  // Actualizar Bestiario kills
  for (const e of combat.enemies) {
    const prev = appState.save.codex.bestiaryKills[e.id] || 0;
    appState.save.codex.bestiaryKills[e.id] = prev + 1;
  }

  let bonusRelic = null;
  if (combat.roomType === 'elite' || combat.roomType === 'guardian') {
    const tier = combat.roomType === 'guardian' ? 'boss' : null;
    const avail = getDiscoverableRelics(tier).filter((r) => !run.relics.includes(r.id));
    if (avail.length > 0) bonusRelic = rng.pick(avail);
  } else if (combat.roomType === 'sealed' && rng.next() < 0.45) {
    const avail = getDiscoverableRelics('common').filter((r) => !run.relics.includes(r.id));
    if (avail.length > 0) bonusRelic = rng.pick(avail);
  }

  let bonusPotion = null;
  if (!run.isTutorial && run.potions.length < run.maxPotions && rng.next() < (combat.roomType === 'elite' ? 0.65 : 0.3)) {
    bonusPotion = rng.pick(POTIONS);
  }

  run.gold += goldGain;
  if (bonusRelic) {
    run.relics.push(bonusRelic.id);
    if (bonusRelic.effect?.onPickupMaxHp) {
      run.maxHp += bonusRelic.effect.onPickupMaxHp;
      run.hp += bonusRelic.effect.onPickupMaxHp;
    }
    if (bonusRelic.effect?.extraPotionSlot) {
      run.maxPotions = Math.min(4, run.maxPotions + bonusRelic.effect.extraPotionSlot);
    }
  }
  if (bonusPotion) {
    run.potions.push(bonusPotion.id);
  }

  run.pendingReward = {
    goldGain,
    bonusRelic: bonusRelic?.id || null,
    bonusPotion: bonusPotion?.id || null,
    cards: rollCardChoices(run, 3, 'loot_cards'),
    cardPicked: false
  };
  run.phase = 'reward';

  // Si estamos en tutorial antes del paso 9, avanzar automaticamente a win_loot
  if (tutorialController.active && tutorialController.stepIndex < 8) {
    tutorialController.stepIndex = 8;
  }

  syncCodexDiscoveries(appState.save, run);
  actions.checkAllAchievements(combat.roomType === 'guardian');
  actions.saveAndSync();
  renderCombatReward(document.getElementById('app-root'), actions);
}

export function renderCombatReward(root, actions) {
  const run = appState.run;
  const rew = run.pendingReward;
  if (!rew) {
    actions.advanceFloor();
    return;
  }

  const relic = rew.bonusRelic ? RELIC_MAP[rew.bonusRelic] : null;
  const pot = rew.bonusPotion ? POTION_MAP[rew.bonusPotion] : null;

  root.innerHTML = `
    <div class="screen-shell reward-shell">
      <div class="screen-header">
        <h2>Botin del Piso ${run.floor}</h2>
        <div class="header-pill">${svgSmallUi('gold')} Oro actual: <strong>${run.gold}</strong></div>
      </div>

      <div class="reward-summary">
        <span class="reward-chip">+${rew.goldGain} Oro saqueado</span>
        ${relic ? `<span class="reward-chip is-relic">Reliquia: <strong>${escapeHtml(relic.name)}</strong> &mdash; ${escapeHtml(relic.desc)}</span>` : ''}
        ${pot ? `<span class="reward-chip is-potion">Pocion: <strong>${escapeHtml(pot.name)}</strong></span>` : ''}
      </div>

      <h3>Elige una carta para tu mazo (o salta para mantenerlo fino)</h3>
      <div class="reward-cards-row">
        ${rew.cards.map((c, idx) => {
          const v = getCardView(c.id, c.upgraded);
          return `
            <button class="hand-card type-${v.type} is-playable" data-rew-idx="${idx}">
              <div class="card-top">
                <span class="card-cost">${v.cost}</span>
                <span class="card-title">${escapeHtml(v.name)}</span>
              </div>
              <div class="card-art">${svgCardGlyph(v.type, v.charId)}</div>
              <div class="card-type-line">${v.type.toUpperCase()}</div>
              <p class="card-desc">${escapeHtml(v.desc)}</p>
            </button>
          `;
        }).join('')}
      </div>

      <div class="reward-actions">
        <button class="btn btn-secondary btn-lg" id="btn-skip-reward">Saltar Botin y Ascender</button>
      </div>
    </div>
  `;

  root.querySelectorAll('[data-rew-idx]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.dataset.rewIdx);
      const picked = rew.cards[idx];
      if (picked) {
        run.deck.push({
          uid: `c-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          id: picked.id,
          upgraded: Boolean(picked.upgraded)
        });
      }
      finishReward();
    });
  });

  root.querySelector('#btn-skip-reward')?.addEventListener('click', finishReward);

  function finishReward() {
    run.pendingReward = null;
    appState.combat = null;
    tutorialController.notifyAction('finish_reward', actions);
    actions.advanceFloor();
  }
}
