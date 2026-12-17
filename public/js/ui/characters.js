/**
 * Pantalla de seleccion de personaje, semilla, ascension y ficha historica del Codice.
 */

import { appState, pushToast } from '../engine/state.js';
import { generateSeedString } from '../engine/rng.js';
import { CHARACTER_CODEX } from '../data/lore.js';
import { ASCENSION_MODIFIERS } from '../game/meta.js';
import { RELICS } from '../game/relics.js';
import { svgCharCrest, svgSmallUi } from './icons.js';
import { escapeHtml } from './menu.js';

const CHAR_ORDER = ['hidalgo', 'lansquenete', 'arquero', 'templario', 'ulfhednar', 'meiga', 'husar'];

export function renderCharactersScreen(root, actions) {
  const { save, selectedCharId, selectedAscension } = appState;
  const current = CHARACTER_CODEX[selectedCharId] || CHARACTER_CODEX.hidalgo;
  const isUnlocked = save.unlockedChars.includes(current.id);
  const starterRelic = RELICS.find((r) => r.charId === current.id && r.tier === 'starter');
  const maxAsc = save.maxFloor >= 25 ? Math.min(5, (save.maxAscension || 0) + 1) : 0;

  root.innerHTML = `
    <div class="screen-shell">
      <div class="screen-header">
        <button class="btn btn-ghost" id="btn-chars-back">Volver al Menu</button>
        <h2>Elegir Compania</h2>
        <div class="header-pill">${svgSmallUi('ash')} Ceniza: <strong>${save.ash}</strong></div>
      </div>

      <div class="chars-layout">
        <aside class="chars-roster" aria-label="Personajes">
          ${CHAR_ORDER.map((id) => {
            const c = CHARACTER_CODEX[id];
            const unlocked = save.unlockedChars.includes(id);
            const active = id === current.id;
            return `
              <button class="char-tile ${active ? 'is-active' : ''} ${unlocked ? '' : 'is-locked'}" data-char="${id}">
                ${svgCharCrest(id, 44)}
                <div class="char-tile-info">
                  <div class="char-tile-name">${escapeHtml(c.name)}</div>
                  <div class="char-tile-sub">
                    ${unlocked ? `${c.origin} | ${c.hp} HP` : `${svgSmallUi('lock')} Requiere ${c.unlockCost} Ceniza`}
                  </div>
                </div>
              </button>
            `;
          }).join('')}
        </aside>

        <section class="char-dossier">
          <div class="dossier-head">
            ${svgCharCrest(current.id, 68)}
            <div>
              <h3>${escapeHtml(current.name)}</h3>
              <p class="dossier-meta">${escapeHtml(current.origin)} &mdash; ${escapeHtml(current.role)} &mdash; <strong>${current.hp} HP</strong></p>
              <p class="dossier-quote">${escapeHtml(current.startQuote)}</p>
            </div>
          </div>

          <div class="dossier-grid">
            <article class="dossier-box">
              <h4>Quien fue</h4>
              <p>${escapeHtml(current.historical)}</p>
            </article>
            <article class="dossier-box">
              <h4>Que le ocurrio en Gravecrown</h4>
              <p>${escapeHtml(current.fate)}</p>
            </article>
            <article class="dossier-box">
              <h4>Mecanica: ${escapeHtml(current.mechanicName)}</h4>
              <p>${escapeHtml(current.mechanicDesc)}</p>
              <p class="muted-note">${escapeHtml(current.mechanicExample)}</p>
            </article>
            <article class="dossier-box">
              <h4>Estilo y Reliquia Inicial</h4>
              <p><strong>${escapeHtml(starterRelic?.name || '')}:</strong> ${escapeHtml(starterRelic?.desc || '')}</p>
              <p class="muted-note">Mazo recomendado: ${escapeHtml(current.archetype)}</p>
            </article>
          </div>

          <article class="dossier-tips">
            <h4>Consejos de Campana</h4>
            <ul>
              ${current.tips.map((t) => `<li>${escapeHtml(t)}</li>`).join('')}
            </ul>
          </article>

          <div class="run-launch-bar">
            <div class="launch-field">
              <label for="input-seed">Semilla de la Torre</label>
              <div class="seed-input-row">
                <input id="input-seed" type="text" maxlength="32" placeholder="Aleatoria si vacia" value="">
                <button class="btn btn-ghost btn-sm" id="btn-gen-seed" type="button">Nueva</button>
              </div>
            </div>

            <div class="launch-field">
              <label for="select-ascension">Ascension ${save.maxFloor < 25 ? '(Desbloqueo: Piso 25)' : ''}</label>
              <select id="select-ascension" ${save.maxFloor < 25 ? 'disabled' : ''}>
                <option value="0">Ascension 0 (Estandar)</option>
                ${ASCENSION_MODIFIERS.filter((a) => a.level <= maxAsc).map((a) => `
                  <option value="${a.level}" ${selectedAscension === a.level ? 'selected' : ''}>
                    Ascension ${a.level}: ${escapeHtml(a.name)}
                  </option>
                `).join('')}
              </select>
            </div>

            <div class="launch-cta">
              ${isUnlocked
                ? `<button class="btn btn-primary btn-lg" id="btn-embark">Descender a la Torre</button>`
                : `<button class="btn btn-gold btn-lg" id="btn-unlock-char">Reclutar por ${current.unlockCost} Ceniza</button>`}
            </div>
          </div>
        </section>
      </div>
    </div>
  `;

  root.querySelector('#btn-chars-back')?.addEventListener('click', () => actions.navigate('menu'));
  root.querySelectorAll('.char-tile').forEach((btn) => {
    btn.addEventListener('click', () => {
      appState.selectedCharId = btn.dataset.char;
      renderCharactersScreen(root, actions);
    });
  });

  root.querySelector('#btn-gen-seed')?.addEventListener('click', () => {
    const inp = root.querySelector('#input-seed');
    if (inp) inp.value = generateSeedString();
  });

  root.querySelector('#select-ascension')?.addEventListener('change', (e) => {
    appState.selectedAscension = Number(e.target.value) || 0;
  });

  root.querySelector('#btn-unlock-char')?.addEventListener('click', () => {
    if (save.ash < current.unlockCost) {
      pushToast('Ceniza insuficiente', `Necesitas ${current.unlockCost} de Ceniza para reclutar a ${current.name}.`, 'warn');
      return;
    }
    save.ash -= current.unlockCost;
    if (!save.unlockedChars.includes(current.id)) {
      save.unlockedChars.push(current.id);
    }
    actions.saveAndSync();
    pushToast('Guerrero reclutado', `${current.name} responde a tu estandarte.`);
    renderCharactersScreen(root, actions);
  });

  root.querySelector('#btn-embark')?.addEventListener('click', () => {
    const seedVal = root.querySelector('#input-seed')?.value?.trim() || '';
    const ascVal = Number(root.querySelector('#select-ascension')?.value || 0);
    actions.startRun({
      charId: current.id,
      seed: seedVal,
      ascension: ascVal,
      isTutorial: false
    });
  });
}
