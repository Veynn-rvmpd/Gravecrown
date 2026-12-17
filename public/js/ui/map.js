/**
 * Mapa de la Torre Infinita, salas especiales (Hoguera, Evento, Mercader, Tesoro, Altar)
 * y pantalla epica de Muerte con envio al Leaderboard.
 */

import { appState, pushToast } from '../engine/state.js';
import { createSeededRng } from '../engine/rng.js';
import { BIOMES, FLOOR_MODIFIERS } from '../data/bestiary.js';
import { CHARACTER_CODEX } from '../data/lore.js';
import { getCardView, getRewardPoolForChar, NEUTRAL_CARDS } from '../game/cards.js';
import { RELIC_MAP, getDiscoverableRelics } from '../game/relics.js';
import { POTIONS, POTION_MAP } from '../game/potions.js';
import { EVENTS } from '../game/events.js';
import { generateShopStock } from '../game/shop.js';
import { calculateRunAsh } from '../game/meta.js';
import { submitScore, computeLocalScorePreview } from '../net/leaderboard.js';
import { sound } from '../audio/audio.js';
import { svgNodeIcon, svgCharCrest, svgSmallUi } from './icons.js';
import { escapeHtml } from './menu.js';

let showDeckModal = false;

export function renderMapAndRoomScreen(root, actions) {
  const run = appState.run;
  if (!run) {
    actions.navigate('menu');
    return;
  }

  if (run.phase === 'dead') {
    renderDeathScreen(root, actions);
    return;
  }
  if (run.phase === 'campfire') {
    renderCampfireRoom(root, actions);
    return;
  }
  if (run.phase === 'event') {
    renderEventRoom(root, actions);
    return;
  }
  if (run.phase === 'shop') {
    renderShopRoom(root, actions);
    return;
  }
  if (run.phase === 'treasure') {
    renderTreasureRoom(root, actions);
    return;
  }
  if (run.phase === 'altar') {
    renderAltarRoom(root, actions);
    return;
  }

  const currentFloorObj = run.upcomingFloors[0];
  const biome = BIOMES.find((b) => b.id === currentFloorObj?.biomeId) || BIOMES[0];
  const mod = FLOOR_MODIFIERS.find((m) => m.id === currentFloorObj?.modifierId);
  const record = Math.max(appState.save.maxFloor || 0, run.floor);

  root.innerHTML = `
    <div class="screen-shell map-shell" id="map-root" style="--biome-tint:${biome.tint};--biome-bg:${biome.bgAccent}">
      <header class="map-hud" id="map-hud">
        <div class="map-floor-hero">
          <div class="floor-giant">PISO ${run.floor}</div>
          <div class="floor-sub">Record Personal: Piso ${record} &bull; Semilla: <code>${escapeHtml(run.seed)}</code></div>
        </div>

        <div class="map-stats-row">
          <span>${svgCharCrest(run.charId, 24)} ${escapeHtml(CHARACTER_CODEX[run.charId]?.name || '')}</span>
          <span>HP: <strong>${run.hp}/${run.maxHp}</strong></span>
          <span>${svgSmallUi('gold')} Oro: <strong>${run.gold}</strong></span>
          <span>Mazo: <strong>${run.deck.length}</strong> cartas</span>
          <button class="btn btn-ghost btn-sm" id="btn-map-deck">Ver Mazo</button>
          <button class="btn btn-ghost btn-sm" id="btn-map-codex">Codice (C)</button>
          <button class="btn btn-ghost btn-sm" id="btn-map-menu">Menu</button>
        </div>
      </header>

      <div class="biome-banner">
        <strong>${escapeHtml(biome.name)}</strong> &mdash; ${escapeHtml(biome.desc)}
        <div class="muted-note">Peligro del bioma: ${escapeHtml(biome.hazard)} ${mod && mod.id !== 'none' ? `| Modificador: ${escapeHtml(mod.name)} (${escapeHtml(mod.desc)})` : ''}</div>
      </div>

      <section class="tower-paths" id="map-paths">
        ${run.upcomingFloors.map((fl, fIdx) => {
          const isNow = fIdx === 0;
          const flBiome = BIOMES.find((b) => b.id === fl.biomeId) || BIOMES[0];
          return `
            <div class="tower-floor-row ${isNow ? 'is-current-floor' : 'is-future-floor'}">
              <div class="tf-label">
                <span>PISO ${fl.floor}</span>
                <small>${escapeHtml(flBiome.name)}</small>
              </div>
              <div class="tf-options">
                ${fl.options.map((opt) => `
                  <button class="room-node type-${opt.type}" data-room-type="${opt.type}" ${isNow ? '' : 'disabled'}>
                    <span class="room-node-ico">${svgNodeIcon(opt.type, 28)}</span>
                    <span class="room-node-title">${escapeHtml(opt.label)}</span>
                    <span class="room-node-hint">${escapeHtml(opt.hint)}</span>
                  </button>
                `).join('')}
              </div>
            </div>
          `;
        }).join('')}
      </section>

      ${showDeckModal ? renderDeckModal(run) : ''}
    </div>
  `;

  root.querySelector('#btn-map-menu')?.addEventListener('click', () => {
    actions.saveAndSync();
    actions.navigate('menu');
  });
  root.querySelector('#btn-map-codex')?.addEventListener('click', () => actions.openCodex('how_to_play'));
  root.querySelector('#btn-map-deck')?.addEventListener('click', () => { showDeckModal = true; renderMapAndRoomScreen(root, actions); });
  root.querySelector('#btn-close-deck')?.addEventListener('click', () => { showDeckModal = false; renderMapAndRoomScreen(root, actions); });

  root.querySelectorAll('.is-current-floor .room-node').forEach((btn) => {
    btn.addEventListener('click', () => {
      actions.enterRoom(btn.dataset.roomType);
    });
  });
}

function renderDeckModal(run) {
  return `
    <div class="modal-backdrop" role="dialog" aria-label="Mazo actual">
      <div class="modal-box">
        <div class="modal-head">
          <h3>Tu Mazo (${run.deck.length} cartas)</h3>
          <button class="btn btn-ghost btn-sm" id="btn-close-deck">Cerrar</button>
        </div>
        <div class="pile-grid">
          ${run.deck.map((c) => {
            const v = getCardView(c.id, c.upgraded);
            return `<div class="pile-item"><strong>[${v?.cost ?? 0}] ${escapeHtml(v?.name || c.id)}</strong><p>${escapeHtml(v?.desc || '')}</p></div>`;
          }).join('')}
        </div>
      </div>
    </div>
  `;
}

function renderCampfireRoom(root, actions) {
  const run = appState.run;
  const noHeal = run.relics.includes('brujula_armada');
  let pct = run.ascension >= 5 ? 0.2 : 0.3;
  if (run.relics.includes('piedra_lumbre')) pct += 0.15;
  const healAmount = Math.max(1, Math.round(run.maxHp * pct));
  const upgradables = run.deck.filter((c) => !c.upgraded && getCardView(c.id, false)?.upgrade);

  root.innerHTML = `
    <div class="screen-shell room-shell">
      <div class="screen-header">
        <h2>Hoguera del Piso ${run.floor}</h2>
        <div class="header-pill">HP: ${run.hp}/${run.maxHp}</div>
      </div>
      <p class="room-narrative">Huesos secos arden con humo azulado. El calor apenas llega a las botas, pero basta para templar hierro o cerrar carne.</p>

      <div class="campfire-choices">
        <button class="btn btn-primary btn-lg" id="btn-camp-heal" ${noHeal ? 'disabled' : ''}>
          Descansar (+${healAmount} HP)${noHeal ? ' [Bloqueado por Astrolabio]' : ''}
        </button>
      </div>

      <h3>O forjar y mejorar una carta (+):</h3>
      <div class="pile-grid">
        ${upgradables.length === 0 ? '<p class="muted-note">Todas tus cartas ya estan mejoradas.</p>' : upgradables.map((c) => {
          const v = getCardView(c.id, false);
          const up = getCardView(c.id, true);
          return `
            <button class="pile-item is-selectable" data-up-uid="${c.uid}">
              <strong>${escapeHtml(v.name)} &rarr; ${escapeHtml(up.name)}</strong>
              <p>${escapeHtml(up.desc)}</p>
            </button>
          `;
        }).join('')}
      </div>
      ${upgradables.length === 0 && noHeal ? `<button class="btn btn-secondary" id="btn-camp-leave">Seguir ascendiendo</button>` : ''}
    </div>
  `;

  root.querySelector('#btn-camp-heal')?.addEventListener('click', () => {
    run.hp = Math.min(run.maxHp, run.hp + healAmount);
    sound.playSfx('heal');
    pushToast('Hoguera', `Recuperas ${healAmount} HP.`);
    actions.advanceFloor();
  });

  root.querySelectorAll('[data-up-uid]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const card = run.deck.find((c) => c.uid === btn.dataset.upUid);
      if (card) {
        card.upgraded = true;
        pushToast('Acero Templado', `${getCardView(card.id, true).name} mejorada.`);
      }
      actions.advanceFloor();
    });
  });

  root.querySelector('#btn-camp-leave')?.addEventListener('click', () => actions.advanceFloor());
}

function renderEventRoom(root, actions) {
  const run = appState.run;
  const rng = createSeededRng(run.seed, run.floor, 'event_room');
  if (!run.pendingEvent) {
    const pool = EVENTS.filter((e) => run.floor >= (e.minFloor || 1));
    run.pendingEvent = rng.pick(pool) || EVENTS[0];
  }
  const ev = run.pendingEvent;

  root.innerHTML = `
    <div class="screen-shell room-shell">
      <div class="screen-header">
        <h2>${escapeHtml(ev.title)}</h2>
        <div class="header-pill">Piso ${run.floor} &bull; HP ${run.hp}/${run.maxHp} &bull; ${run.gold} Oro</div>
      </div>
      <blockquote class="event-text">${escapeHtml(ev.text)}</blockquote>
      <div class="event-choices">
        ${ev.choices.map((ch, idx) => {
          const disabled = ch.reqGold && run.gold < ch.reqGold;
          return `
            <button class="btn btn-secondary event-choice-btn" data-ev-choice="${idx}" ${disabled ? 'disabled' : ''}>
              <strong>${escapeHtml(ch.label)}</strong>
              <small>${escapeHtml(ch.detail)}</small>
            </button>
          `;
        }).join('')}
      </div>
    </div>
  `;

  root.querySelectorAll('[data-ev-choice]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const ch = ev.choices[Number(btn.dataset.evChoice)];
      if (!ch) return;
      applyEventEffect(run, ch.effect || {}, rng, actions);
      run.pendingEvent = null;
      if (run.hp <= 0) {
        run.deathCause = ev.title;
        actions.onRunDefeat();
        return;
      }
      actions.advanceFloor();
    });
  });
}

function applyEventEffect(run, ef, rng, actions) {
  if (ef.gold) run.gold = Math.max(0, run.gold + ef.gold);
  if (ef.gambleGold) {
    run.gold = Math.max(0, run.gold - ef.gambleGold);
    if (rng.next() < 0.5) {
      run.gold += ef.gambleGold * 3;
      pushToast('Suerte de Osario', `Ganas ${ef.gambleGold * 3} oro.`);
    } else {
      pushToast('Dados Cargados', 'Los esqueletos se quedan tu bolsa.', 'warn');
    }
  }
  if (ef.maxHp) {
    run.maxHp = Math.max(10, run.maxHp + ef.maxHp);
    run.hp = Math.min(run.maxHp, run.hp + Math.max(0, ef.maxHp));
  }
  if (ef.hp) {
    run.hp = Math.max(0, Math.min(run.maxHp, run.hp + ef.hp));
  }
  if (ef.ash) {
    appState.save.ash += ef.ash;
  }
  if (ef.addCurse) {
    run.deck.push({ uid: `c-ev-${Date.now()}`, id: ef.addCurse, upgraded: false });
  }
  if (ef.addCurse2) {
    run.deck.push({ uid: `c-ev2-${Date.now()}`, id: ef.addCurse2, upgraded: false });
  }
  if (ef.specificCard) {
    run.deck.push({ uid: `c-ev-${Date.now()}`, id: ef.specificCard, upgraded: false });
  }
  if (ef.randomNeutral) {
    const c = rng.pick(NEUTRAL_CARDS);
    if (c) run.deck.push({ uid: `c-ev-${Date.now()}`, id: c.id, upgraded: false });
  }
  if (ef.randomRareClass || ef.randomLegendaryClass) {
    const rarity = ef.randomLegendaryClass ? 'legendary' : 'rare';
    const pool = getRewardPoolForChar(run.charId).filter((c) => c.rarity === rarity);
    const c = rng.pick(pool);
    if (c) run.deck.push({ uid: `c-ev-${Date.now()}`, id: c.id, upgraded: false });
  }
  if (ef.upgradeRandom) {
    const pool = run.deck.filter((c) => !c.upgraded && getCardView(c.id, false)?.upgrade);
    const pick = rng.pick(pool);
    if (pick) pick.upgraded = true;
  }
  if (ef.removeRandom && run.deck.length > 4) {
    const idx = rng.int(0, run.deck.length - 1);
    run.deck.splice(idx, 1);
  }
  if (ef.duplicateRandom && run.deck.length > 0) {
    const pick = rng.pick(run.deck);
    if (pick) run.deck.push({ ...pick, uid: `c-dup-${Date.now()}` });
  }
  if (ef.randomPotion && run.potions.length < run.maxPotions) {
    run.potions.push(rng.pick(POTIONS).id);
  }
  if (ef.randomPotion2 && run.potions.length < run.maxPotions) {
    run.potions.push(rng.pick(POTIONS).id);
  }
  if (ef.specificPotion && run.potions.length < run.maxPotions) {
    run.potions.push(ef.specificPotion);
  }
  if (ef.randomRelic) {
    const avail = getDiscoverableRelics(ef.randomRelic).filter((r) => !run.relics.includes(r.id));
    const r = rng.pick(avail);
    if (r) {
      run.relics.push(r.id);
      if (r.effect?.onPickupMaxHp) {
        run.maxHp += r.effect.onPickupMaxHp;
        run.hp += r.effect.onPickupMaxHp;
      }
      pushToast('Reliquia obtenida', r.name);
    }
  }
  actions.saveAndSync();
}

function renderShopRoom(root, actions) {
  const run = appState.run;
  const rng = createSeededRng(run.seed, run.floor, 'shop');
  if (!run.pendingShop) {
    run.pendingShop = generateShopStock(run, rng);
  }
  const shop = run.pendingShop;

  root.innerHTML = `
    <div class="screen-shell room-shell">
      <div class="screen-header">
        <h2>Mercader de la Cripta</h2>
        <div class="header-pill">${svgSmallUi('gold')} Oro: <strong>${run.gold}</strong></div>
      </div>
      <p class="room-narrative">"Todo lo que ves pertenecio a un rey mejor armado que tu. Paga en oro antes de que se enfrie."</p>

      <h3>Cartas</h3>
      <div class="shop-grid">
        ${shop.cards.map((it, i) => {
          const v = getCardView(it.id, false);
          return `
            <button class="shop-item ${it.sold ? 'is-sold' : ''}" data-shop-card="${i}" ${it.sold || run.gold < it.price ? 'disabled' : ''}>
              <strong>${escapeHtml(v.name)} (${v.cost})</strong>
              <p>${escapeHtml(v.desc)}</p>
              <span class="shop-price">${it.sold ? 'VENDIDO' : `${it.price} Oro`}</span>
            </button>
          `;
        }).join('')}
      </div>

      <h3>Reliquias y Pociones</h3>
      <div class="shop-grid">
        ${shop.relics.map((it, i) => {
          const r = RELIC_MAP[it.id];
          return `
            <button class="shop-item ${it.sold ? 'is-sold' : ''}" data-shop-relic="${i}" ${it.sold || run.gold < it.price ? 'disabled' : ''}>
              <strong>${escapeHtml(r.name)}</strong>
              <p>${escapeHtml(r.desc)}</p>
              <span class="shop-price">${it.sold ? 'VENDIDO' : `${it.price} Oro`}</span>
            </button>
          `;
        }).join('')}
        ${shop.potions.map((it, i) => {
          const p = POTION_MAP[it.id];
          const full = run.potions.length >= run.maxPotions;
          return `
            <button class="shop-item ${it.sold ? 'is-sold' : ''}" data-shop-pot="${i}" ${it.sold || full || run.gold < it.price ? 'disabled' : ''}>
              <strong>${escapeHtml(p.name)}</strong>
              <p>${escapeHtml(p.desc)}</p>
              <span class="shop-price">${it.sold ? 'VENDIDO' : full ? 'Cinturon lleno' : `${it.price} Oro`}</span>
            </button>
          `;
        }).join('')}
      </div>

      <div class="shop-service-bar">
        <button class="btn btn-secondary" id="btn-shop-remove" ${shop.removedThisShop || run.gold < shop.removePrice || run.deck.length <= 5 ? 'disabled' : ''}>
          Purgar 1 carta del mazo (${shop.removePrice} Oro)
        </button>
        <button class="btn btn-primary" id="btn-shop-leave">Abandonar Mercader</button>
      </div>
    </div>
  `;

  root.querySelectorAll('[data-shop-card]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const it = shop.cards[Number(btn.dataset.shopCard)];
      if (!it || it.sold || run.gold < it.price) return;
      run.gold -= it.price;
      it.sold = true;
      run.deck.push({ uid: `c-shop-${Date.now()}`, id: it.id, upgraded: false });
      renderShopRoom(root, actions);
    });
  });

  root.querySelectorAll('[data-shop-relic]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const it = shop.relics[Number(btn.dataset.shopRelic)];
      if (!it || it.sold || run.gold < it.price) return;
      run.gold -= it.price;
      it.sold = true;
      run.relics.push(it.id);
      const r = RELIC_MAP[it.id];
      if (r?.effect?.onPickupMaxHp) {
        run.maxHp += r.effect.onPickupMaxHp;
        run.hp += r.effect.onPickupMaxHp;
      }
      renderShopRoom(root, actions);
    });
  });

  root.querySelectorAll('[data-shop-pot]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const it = shop.potions[Number(btn.dataset.shopPot)];
      if (!it || it.sold || run.gold < it.price || run.potions.length >= run.maxPotions) return;
      run.gold -= it.price;
      it.sold = true;
      run.potions.push(it.id);
      renderShopRoom(root, actions);
    });
  });

  root.querySelector('#btn-shop-remove')?.addEventListener('click', () => {
    if (shop.removedThisShop || run.gold < shop.removePrice || run.deck.length <= 5) return;
    // Eliminar la primera maldicion o carta basica si hay, o mostrar seleccion simple: eliminamos la primera carta elegible mediante selector rapido
    const cursesFirst = [...run.deck].sort((a, b) => {
      const va = getCardView(a.id, a.upgraded)?.type === 'curse' ? 0 : 1;
      const vb = getCardView(b.id, b.upgraded)?.type === 'curse' ? 0 : 1;
      return va - vb;
    });
    const target = cursesFirst[0];
    if (target) {
      run.gold -= shop.removePrice;
      shop.removedThisShop = true;
      run.shopRemovals = (run.shopRemovals || 0) + 1;
      run.deck = run.deck.filter((c) => c.uid !== target.uid);
      pushToast('Carta purgada', `${getCardView(target.id, target.upgraded).name} retirada del mazo.`);
      renderShopRoom(root, actions);
    }
  });

  root.querySelector('#btn-shop-leave')?.addEventListener('click', () => {
    run.pendingShop = null;
    actions.advanceFloor();
  });
}

function renderTreasureRoom(root, actions) {
  const run = appState.run;
  const rng = createSeededRng(run.seed, run.floor, 'treasure');
  const goldAmt = 45 + rng.int(0, 25) + (run.relics.includes('llave_maestra') ? 35 : 0);
  const avail = getDiscoverableRelics().filter((r) => !run.relics.includes(r.id) && r.tier !== 'boss');
  const relic = rng.pick(avail);

  root.innerHTML = `
    <div class="screen-shell room-shell">
      <h2>Camara del Tesoro &mdash; Piso ${run.floor}</h2>
      <p class="room-narrative">Un arcon de hierro negro permanece abierto como una mandibula cansada.</p>
      <div class="reward-summary">
        <span class="reward-chip">+${goldAmt} Oro</span>
        ${relic ? `<span class="reward-chip is-relic">${escapeHtml(relic.name)}: ${escapeHtml(relic.desc)}</span>` : ''}
      </div>
      <button class="btn btn-primary btn-lg" id="btn-take-treasure">Recoger Botin y Subir</button>
    </div>
  `;

  root.querySelector('#btn-take-treasure')?.addEventListener('click', () => {
    run.gold += goldAmt;
    if (relic) {
      run.relics.push(relic.id);
      if (relic.effect?.onPickupMaxHp) {
        run.maxHp += relic.effect.onPickupMaxHp;
        run.hp += relic.effect.onPickupMaxHp;
      }
    }
    actions.advanceFloor();
  });
}

function renderAltarRoom(root, actions) {
  const run = appState.run;
  const rng = createSeededRng(run.seed, run.floor, 'altar');

  root.innerHTML = `
    <div class="screen-shell room-shell">
      <h2>Altar Maldito &mdash; Piso ${run.floor}</h2>
      <p class="room-narrative">Una copa llena de sebo y agujas pide sangre o condena a cambio de hierro antiguo.</p>
      <div class="event-choices">
        <button class="btn btn-secondary event-choice-btn" id="btn-altar-blood">
          <strong>Sangrar sobre el Altar (-14 HP)</strong>
          <small>Obtienes 1 Reliquia Rara y +15 Ceniza.</small>
        </button>
        <button class="btn btn-secondary event-choice-btn" id="btn-altar-curse">
          <strong>Aceptar Peso de Corona (+1 Maldicion)</strong>
          <small>+10 HP Maximos, +10 HP curados y mejoras 1 carta (+).</small>
        </button>
        <button class="btn btn-ghost" id="btn-altar-leave">Dar la espalda al Altar</button>
      </div>
    </div>
  `;

  root.querySelector('#btn-altar-blood')?.addEventListener('click', () => {
    run.hp = Math.max(0, run.hp - 14);
    appState.save.ash += 15;
    if (run.hp <= 0) {
      run.deathCause = 'Altar Maldito';
      actions.onRunDefeat();
      return;
    }
    const avail = getDiscoverableRelics('rare').filter((r) => !run.relics.includes(r.id));
    const r = rng.pick(avail);
    if (r) {
      run.relics.push(r.id);
      pushToast('Ofrenda aceptada', `Recibes ${r.name}.`);
    }
    actions.advanceFloor();
  });

  root.querySelector('#btn-altar-curse')?.addEventListener('click', () => {
    run.deck.push({ uid: `c-altar-${Date.now()}`, id: 'maldicion_peso', upgraded: false });
    run.maxHp += 10;
    run.hp = Math.min(run.maxHp, run.hp + 10);
    const up = run.deck.find((c) => !c.upgraded && getCardView(c.id, false)?.upgrade);
    if (up) up.upgraded = true;
    actions.advanceFloor();
  });

  root.querySelector('#btn-altar-leave')?.addEventListener('click', () => actions.advanceFloor());
}

function renderDeathScreen(root, actions) {
  const run = appState.run;
  const save = appState.save;
  const ashEarned = run.ashEarned ?? calculateRunAsh(run, save);
  const estScore = computeLocalScorePreview({
    floor: run.floor,
    kills: run.kills,
    elites: run.elites,
    guardians: run.guardians,
    gold: run.gold,
    ascension: run.ascension,
    turns: run.turns
  });
  const charMeta = CHARACTER_CODEX[run.charId] || CHARACTER_CODEX.hidalgo;
  const isLogged = Boolean(appState.user);

  root.innerHTML = `
    <div class="screen-shell death-shell">
      <div class="death-banner">
        <div class="death-skull">${svgSmallUi('skull', 52)}</div>
        <h1>HAS CAIDO EN EL PISO ${run.floor}</h1>
        <p class="death-quote">${escapeHtml(charMeta.deathQuote)}</p>
        <p class="death-cause">Causa de muerte: <strong>${escapeHtml(run.deathCause || 'Desconocida')}</strong></p>
      </div>

      <div class="death-stats-grid">
        <div class="death-stat"><span>Puntuacion</span><strong>${estScore}</strong></div>
        <div class="death-stat"><span>Ceniza Ganada</span><strong>+${ashEarned}</strong></div>
        <div class="death-stat"><span>Enemigos Abatidos</span><strong>${run.kills}</strong></div>
        <div class="death-stat"><span>Elites / Guardianes</span><strong>${run.elites} / ${run.guardians}</strong></div>
        <div class="death-stat"><span>Oro Final</span><strong>${run.gold}</strong></div>
        <div class="death-stat"><span>Semilla</span><strong>${escapeHtml(run.seed)}</strong></div>
      </div>

      <div class="death-unlocks">
        ${run.runNewLore?.length ? `<p><strong>Nuevas paginas de Cronica:</strong> ${run.runNewLore.map(escapeHtml).join(', ')}</p>` : ''}
        ${run.runNewBestiary?.length ? `<p><strong>Bestiario descubierto:</strong> ${run.runNewBestiary.map(escapeHtml).join(', ')}</p>` : ''}
      </div>

      <div class="death-submit-box">
        ${!run.scoreSubmitted ? `
          ${!isLogged ? `
            <label for="death-guest-name">Nombre para el Leaderboard</label>
            <input id="death-guest-name" type="text" minlength="3" maxlength="16" value="${escapeHtml(save.guestName || 'Errante')}">
          ` : `<p class="muted-note">Enviaras tu epitafio verificado como <strong>${escapeHtml(appState.user.username)}</strong>.</p>`}
          <button class="btn btn-gold btn-lg" id="btn-submit-score">Grabar en el Leaderboard</button>
        ` : `
          <p class="rank-feedback">${escapeHtml(run.scoreFeedback || 'Puntuacion registrada.')}</p>
        `}
      </div>

      <div class="death-actions">
        <button class="btn btn-primary" id="btn-death-new">Nueva Ascension</button>
        <button class="btn btn-secondary" id="btn-death-sanctuary">Ir al Santuario (${save.ash} Ceniza)</button>
        <button class="btn btn-ghost" id="btn-death-menu">Volver al Menu</button>
      </div>
    </div>
  `;

  root.querySelector('#btn-submit-score')?.addEventListener('click', async () => {
    const guestInp = root.querySelector('#death-guest-name');
    const guestName = guestInp ? guestInp.value.trim() : save.guestName;
    if (!isLogged) {
      if (!guestName || guestName.length < 3 || guestName.length > 16 || !/^[a-zA-Z0-9_-]+$/.test(guestName)) {
        pushToast('Nombre invalido', 'Usa 3-16 letras, numeros, guion o guion bajo.', 'warn');
        return;
      }
      save.guestName = guestName;
    }
    try {
      const res = await submitScore({
        username: guestName,
        seed: run.seed,
        charId: run.charId,
        floor: run.floor,
        kills: run.kills,
        elites: run.elites,
        guardians: run.guardians,
        gold: run.gold,
        ascension: run.ascension,
        turns: Math.max(run.floor, run.turns || run.floor),
        cause: run.deathCause || 'Caido en combate'
      });
      run.scoreSubmitted = true;
      run.scoreFeedback = res.mode === 'online'
        ? `Has subido al puesto #${res.rank} del Leaderboard Global.`
        : `Guardado en ranking local (Puesto #${res.rank}). Modo sin conexion.`;
      actions.saveAndSync();
      renderDeathScreen(root, actions);
    } catch (err) {
      pushToast('No se pudo enviar', err.message, 'warn');
    }
  });

  root.querySelector('#btn-death-new')?.addEventListener('click', () => {
    save.activeRun = null;
    appState.run = null;
    actions.saveAndSync();
    actions.navigate('characters');
  });

  root.querySelector('#btn-death-sanctuary')?.addEventListener('click', () => {
    save.activeRun = null;
    appState.run = null;
    actions.saveAndSync();
    actions.navigate('sanctuary');
  });

  root.querySelector('#btn-death-menu')?.addEventListener('click', () => {
    save.activeRun = null;
    appState.run = null;
    actions.saveAndSync();
    actions.navigate('menu');
  });
}
