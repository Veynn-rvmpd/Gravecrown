/**
 * Hub del Codice: pantalla unica accesible por teclado y lector de pantalla (ARIA)
 * con busqueda global y 8 pestanas alimentadas exclusivamente desde data/ y game/.
 */

import { appState, pushToast } from '../engine/state.js';
import { HOW_TO_PLAY_DATA, CHARACTER_CODEX, CHRONICLE_CHAPTERS } from '../data/lore.js';
import { GLOSSARY_LIST } from '../data/glossary.js';
import { BIOMES, FLOOR_MODIFIERS } from '../data/bestiary.js';
import { ALL_CARDS, getCardView } from '../game/cards.js';
import { RELICS } from '../game/relics.js';
import { POTIONS } from '../game/potions.js';
import { ACHIEVEMENTS } from '../game/achievements.js';
import { renderChronicleView } from './chronicle.js';
import { renderBestiaryView } from './bestiary-ui.js';
import { svgCharCrest, svgCardGlyph, svgStatusIcon, svgNodeIcon, svgSmallUi } from './icons.js';
import { escapeHtml } from './menu.js';

const CODEX_TABS = [
  { id: 'how_to_play', label: 'Como Jugar' },
  { id: 'chronicle', label: 'Cronica' },
  { id: 'bestiary', label: 'Bestiario' },
  { id: 'characters', label: 'Personajes' },
  { id: 'cards', label: 'Cartas' },
  { id: 'relics', label: 'Reliquias y Pociones' },
  { id: 'glossary', label: 'Glosario' },
  { id: 'biomes', label: 'Biomas y Logros' }
];

let activeTab = 'how_to_play';
let searchQuery = '';

export function setCodexTab(tabId) {
  if (CODEX_TABS.some((t) => t.id === tabId)) {
    activeTab = tabId;
  }
}

export function syncCodexDiscoveries(save, run = null) {
  if (!save.codex) save.codex = {};
  if (!Array.isArray(save.codex.loreUnlocked)) save.codex.loreUnlocked = ['prologo', 'cap1'];
  if (!Array.isArray(save.codex.charsPlayed)) save.codex.charsPlayed = [];
  if (!Array.isArray(save.codex.cardsSeen)) save.codex.cardsSeen = [];
  if (!Array.isArray(save.codex.relicsSeen)) save.codex.relicsSeen = [];
  if (!Array.isArray(save.codex.potionsSeen)) save.codex.potionsSeen = [];
  if (!Array.isArray(save.codex.bestiarySeen)) save.codex.bestiarySeen = [];
  if (!save.codex.bestiaryKills) save.codex.bestiaryKills = {};

  if (run) {
    if (run.charId && !save.codex.charsPlayed.includes(run.charId)) {
      save.codex.charsPlayed.push(run.charId);
    }
    for (const c of run.deck || []) {
      if (!save.codex.cardsSeen.includes(c.id)) save.codex.cardsSeen.push(c.id);
    }
    for (const r of run.relics || []) {
      if (!save.codex.relicsSeen.includes(r)) save.codex.relicsSeen.push(r);
    }
    for (const p of run.potions || []) {
      if (!save.codex.potionsSeen.includes(p)) save.codex.potionsSeen.push(p);
    }
  }

  const newlyUnlockedLore = [];
  const loreSet = new Set(save.codex.loreUnlocked);
  const maxFloor = Math.max(save.maxFloor || 0, run?.floor || 0);
  const totalGuardians = save.totalGuardians || 0;
  const totalRuns = save.totalRuns || 0;
  const charsPlayed = new Set(save.codex.charsPlayed);

  for (const ch of CHRONICLE_CHAPTERS) {
    if (loreSet.has(ch.id)) continue;
    const cond = ch.unlockCondition;
    let ok = false;
    if (cond.type === 'always') ok = true;
    else if (cond.type === 'floor' && maxFloor >= cond.floor) ok = true;
    else if (cond.type === 'floor_or_guardian' && (maxFloor >= cond.floor || totalGuardians >= cond.guardians)) ok = true;
    else if (cond.type === 'runs' && totalRuns >= cond.runs) ok = true;
    else if (cond.type === 'char' && charsPlayed.has(cond.charId)) ok = true;

    if (ok) {
      loreSet.add(ch.id);
      newlyUnlockedLore.push(ch);
      if (run && Array.isArray(run.runNewLore) && !run.runNewLore.includes(ch.title)) {
        run.runNewLore.push(ch.title);
      }
      pushToast('Nueva pagina en la Cronica', ch.title);
    }
  }
  save.codex.loreUnlocked = Array.from(loreSet);
  return newlyUnlockedLore;
}

export function renderCodexScreen(root, actions) {
  root.innerHTML = `
    <div class="screen-shell codex-shell">
      <div class="screen-header">
        <button class="btn btn-ghost" id="btn-codex-back">Volver</button>
        <h2>Codice de la Torre</h2>
        <div class="codex-search-wrap">
          <input id="codex-search" type="search" placeholder="Buscar en todo el Codice..." value="${escapeHtml(searchQuery)}" aria-label="Buscar en el Codice">
        </div>
      </div>

      <div class="codex-tabs" role="tablist" aria-label="Secciones del Codice">
        ${CODEX_TABS.map((t) => `
          <button class="tab-btn ${activeTab === t.id ? 'is-active' : ''}" role="tab" aria-selected="${activeTab === t.id}" data-codex-tab="${t.id}">
            ${escapeHtml(t.label)}
          </button>
        `).join('')}
      </div>

      <div class="codex-panel" id="codex-panel" role="tabpanel"></div>
    </div>
  `;

  root.querySelector('#btn-codex-back')?.addEventListener('click', () => actions.closeCodex());
  const searchInp = root.querySelector('#codex-search');
  searchInp?.addEventListener('input', () => {
    searchQuery = searchInp.value;
    renderCodexTabContent(root.querySelector('#codex-panel'), actions);
  });

  root.querySelectorAll('[data-codex-tab]').forEach((btn) => {
    btn.addEventListener('click', () => {
      activeTab = btn.dataset.codexTab;
      renderCodexScreen(root, actions);
    });
  });

  renderCodexTabContent(root.querySelector('#codex-panel'), actions);
}

function renderCodexTabContent(panel, actions) {
  const q = searchQuery.trim().toLowerCase();
  const { save } = appState;

  if (activeTab === 'how_to_play') {
    panel.innerHTML = `
      <div class="htp-grid">
        <section class="htp-card htp-wide">
          <div class="htp-head-row">
            <div>
              <h3>Objetivo de la Ascension</h3>
              <p>${escapeHtml(HOW_TO_PLAY_DATA.objective)}</p>
            </div>
            <button class="btn btn-gold" id="btn-codex-repeat-tut">Repetir Tutorial Interactivo</button>
          </div>
        </section>

        <section class="htp-card">
          <h3>Tu Turno en 5 Pasos</h3>
          <ol class="htp-list">
            ${HOW_TO_PLAY_DATA.turnSteps.map((s) => `<li><strong>${escapeHtml(s.step)}:</strong> ${escapeHtml(s.text)}</li>`).join('')}
          </ol>
        </section>

        <section class="htp-card">
          <h3>Tipos y Marcos de Carta</h3>
          <ul class="htp-list">
            ${HOW_TO_PLAY_DATA.cardFrames.map((c) => `<li><strong>${escapeHtml(c.type)}:</strong> ${escapeHtml(c.desc)}</li>`).join('')}
          </ul>
        </section>

        <section class="htp-card">
          <h3>Salas de la Torre</h3>
          <ul class="htp-rooms">
            ${HOW_TO_PLAY_DATA.rooms.map((r) => `
              <li>
                <span class="room-ico">${svgNodeIcon(r.id, 20)}</span>
                <div><strong>${escapeHtml(r.name)}:</strong> ${escapeHtml(r.desc)}</div>
              </li>
            `).join('')}
          </ul>
        </section>

        <section class="htp-card">
          <h3>Las Dos Monedas y Controles</h3>
          <ul class="htp-list">
            ${HOW_TO_PLAY_DATA.currencies.map((c) => `<li>${svgSmallUi(c.icon, 15)} <strong>${escapeHtml(c.name)}:</strong> ${escapeHtml(c.desc)}</li>`).join('')}
          </ul>
          <h4>Atajos</h4>
          <ul class="htp-list">
            ${HOW_TO_PLAY_DATA.shortcuts.map((k) => `<li><code>${escapeHtml(k.key)}</code> &mdash; ${escapeHtml(k.action)}</li>`).join('')}
          </ul>
        </section>

        <section class="htp-card htp-wide">
          <h3>8 Consejos para Supervivientes</h3>
          <div class="tips-cols">
            ${HOW_TO_PLAY_DATA.noviceTips.map((t, i) => `<div class="tip-pill"><strong>${i + 1}.</strong> ${escapeHtml(t)}</div>`).join('')}
          </div>
        </section>
      </div>
    `;
    panel.querySelector('#btn-codex-repeat-tut')?.addEventListener('click', () => {
      actions.startRun({ charId: 'hidalgo', isTutorial: true });
    });
    return;
  }

  if (activeTab === 'chronicle') {
    renderChronicleView(panel, searchQuery);
    return;
  }

  if (activeTab === 'bestiary') {
    renderBestiaryView(panel, searchQuery);
    return;
  }

  if (activeTab === 'characters') {
    const chars = Object.values(CHARACTER_CODEX).filter((c) =>
      !q || `${c.name} ${c.origin} ${c.historical} ${c.mechanicName}`.toLowerCase().includes(q)
    );
    panel.innerHTML = `
      <div class="codex-cards-grid">
        ${chars.map((c) => `
          <article class="codex-box">
            <div class="box-head">
              ${svgCharCrest(c.id, 44)}
              <div>
                <h4>${escapeHtml(c.name)}</h4>
                <p class="muted-note">${escapeHtml(c.origin)} &bull; ${c.hp} HP &bull; ${escapeHtml(c.mechanicName)}</p>
              </div>
            </div>
            <p>${escapeHtml(c.historical)}</p>
            <p class="muted-note">${escapeHtml(c.fate)}</p>
            <p><strong>Ejemplo:</strong> ${escapeHtml(c.mechanicExample)}</p>
          </article>
        `).join('')}
      </div>
    `;
    return;
  }

  if (activeTab === 'cards') {
    const seen = new Set(save.codex?.cardsSeen || []);
    const list = ALL_CARDS.filter((c) => {
      if (c.id.endsWith('_tut')) return false;
      if (!q) return true;
      return `${c.name} ${c.desc} ${c.charId} ${c.type}`.toLowerCase().includes(q);
    });
    panel.innerHTML = `
      <p class="muted-note">Cartas registradas en tus partidas: <strong>${seen.size}</strong> / ${ALL_CARDS.length - 2}. (Se muestran todas para consulta de reglas.)</p>
      <div class="codex-card-catalog">
        ${list.map((c) => {
          const up = getCardView(c.id, true);
          const known = seen.has(c.id);
          return `
            <article class="mini-card-entry type-${c.type} ${known ? '' : 'is-unseen'}">
              <div class="mce-top">
                <span class="mce-cost">${c.cost}</span>
                <strong>${escapeHtml(c.name)}</strong>
                <span class="mce-char">${escapeHtml(c.charId)}</span>
              </div>
              <div class="mce-glyph">${svgCardGlyph(c.type, c.charId)}</div>
              <p>${escapeHtml(c.desc)}</p>
              ${up && up.upgraded ? `<p class="mce-up"><strong>(+):</strong> ${escapeHtml(up.desc)}</p>` : ''}
            </article>
          `;
        }).join('')}
      </div>
    `;
    return;
  }

  if (activeTab === 'relics') {
    const seenR = new Set(save.codex?.relicsSeen || []);
    const seenP = new Set(save.codex?.potionsSeen || []);
    const relics = RELICS.filter((r) => !q || `${r.name} ${r.desc} ${r.tier}`.toLowerCase().includes(q));
    const potions = POTIONS.filter((p) => !q || `${p.name} ${p.desc}`.toLowerCase().includes(q));
    panel.innerHTML = `
      <h3>Reliquias (${seenR.size} / ${RELICS.length} encontradas)</h3>
      <div class="codex-cards-grid">
        ${relics.map((r) => `
          <article class="codex-box ${seenR.has(r.id) ? '' : 'is-unseen'}">
            <h4>${escapeHtml(r.name)} <span class="badge">${r.tier}</span></h4>
            <p>${escapeHtml(r.desc)}</p>
          </article>
        `).join('')}
      </div>
      <h3 style="margin-top:1.2rem">Pociones (${seenP.size} / ${POTIONS.length} encontradas)</h3>
      <div class="codex-cards-grid">
        ${potions.map((p) => `
          <article class="codex-box ${seenP.has(p.id) ? '' : 'is-unseen'}">
            <h4>${escapeHtml(p.name)}</h4>
            <p>${escapeHtml(p.desc)}</p>
          </article>
        `).join('')}
      </div>
    `;
    return;
  }

  if (activeTab === 'glossary') {
    const items = GLOSSARY_LIST.filter((g) => !q || `${g.name} ${g.short} ${g.detail}`.toLowerCase().includes(q));
    panel.innerHTML = `
      <div class="codex-cards-grid">
        ${items.map((g) => `
          <article class="codex-box">
            <div class="box-head">
              ${svgStatusIcon(g.icon, 26)}
              <div>
                <h4>${escapeHtml(g.name)} <span class="badge">${g.category}</span></h4>
                <p><strong>${escapeHtml(g.short)}</strong></p>
              </div>
            </div>
            <p>${escapeHtml(g.detail)}</p>
            <p class="muted-note">${escapeHtml(g.example)}</p>
          </article>
        `).join('')}
      </div>
    `;
    return;
  }

  if (activeTab === 'biomes') {
    const achSet = new Set(save.achievements || []);
    panel.innerHTML = `
      <h3>Biomas de la Torre</h3>
      <div class="codex-cards-grid">
        ${BIOMES.map((b) => `
          <article class="codex-box" style="border-left:4px solid ${b.tint}">
            <h4>${escapeHtml(b.name)}</h4>
            <p>${escapeHtml(b.desc)}</p>
            <p class="muted-note"><strong>Peligro:</strong> ${escapeHtml(b.hazard)}</p>
          </article>
        `).join('')}
      </div>
      <h3 style="margin-top:1.2rem">Modificadores de Piso</h3>
      <div class="codex-cards-grid">
        ${FLOOR_MODIFIERS.map((m) => `
          <article class="codex-box">
            <h4>${escapeHtml(m.name)}</h4>
            <p>${escapeHtml(m.desc)}</p>
          </article>
        `).join('')}
      </div>
      <h3 style="margin-top:1.2rem">Logros (${achSet.size} / ${ACHIEVEMENTS.length})</h3>
      <div class="codex-cards-grid">
        ${ACHIEVEMENTS.map((a) => `
          <article class="codex-box ${achSet.has(a.id) ? 'ach-done' : 'is-unseen'}">
            <h4>${escapeHtml(a.name)} (+${a.ash} Ceniza)</h4>
            <p>${escapeHtml(a.desc)}</p>
          </article>
        `).join('')}
      </div>
    `;
  }
}
