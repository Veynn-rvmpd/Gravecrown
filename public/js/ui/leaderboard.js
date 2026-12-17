/**
 * Leaderboard Global, Semanal, por Personaje y Mis Mejores Runs.
 */

import { appState } from '../engine/state.js';
import { fetchLeaderboard } from '../net/leaderboard.js';
import { CHARACTER_CODEX } from '../data/lore.js';
import { svgCharCrest, svgSmallUi } from './icons.js';
import { escapeHtml } from './menu.js';

let currentTab = 'global';
let charFilter = 'hidalgo';

export async function renderLeaderboardScreen(root, actions) {
  root.innerHTML = `
    <div class="screen-shell">
      <div class="screen-header">
        <button class="btn btn-ghost" id="btn-lb-back">Volver al Menu</button>
        <h2>Cronica de Caidos &mdash; Top 100</h2>
        <div class="header-pill" id="lb-mode-pill">Consultando...</div>
      </div>

      <div class="lb-controls">
        <div class="tabs-bar">
          <button class="tab-btn ${currentTab === 'global' ? 'is-active' : ''}" data-tab="global">Global</button>
          <button class="tab-btn ${currentTab === 'week' ? 'is-active' : ''}" data-tab="week">Semanal</button>
          <button class="tab-btn ${currentTab === 'char' ? 'is-active' : ''}" data-tab="char">Por Personaje</button>
          <button class="tab-btn ${currentTab === 'mine' ? 'is-active' : ''}" data-tab="mine">Mis Mejores Runs</button>
        </div>

        ${currentTab === 'char' ? `
          <select id="lb-char-select" aria-label="Filtrar por personaje">
            ${Object.values(CHARACTER_CODEX).map((c) => `
              <option value="${c.id}" ${charFilter === c.id ? 'selected' : ''}>${escapeHtml(c.name)}</option>
            `).join('')}
          </select>
        ` : ''}
      </div>

      <div class="lb-table-wrap" id="lb-body">
        <p class="muted-note">Recogiendo pergaminos...</p>
      </div>
    </div>
  `;

  root.querySelector('#btn-lb-back')?.addEventListener('click', () => actions.navigate('menu'));
  root.querySelectorAll('.tab-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      currentTab = btn.dataset.tab;
      renderLeaderboardScreen(root, actions);
    });
  });
  root.querySelector('#lb-char-select')?.addEventListener('change', (e) => {
    charFilter = e.target.value;
    renderLeaderboardScreen(root, actions);
  });

  const bodyEl = root.querySelector('#lb-body');
  const pillEl = root.querySelector('#lb-mode-pill');

  try {
    const res = await fetchLeaderboard({
      charId: currentTab === 'char' ? charFilter : '',
      week: currentTab === 'week',
      mine: currentTab === 'mine'
    });
    if (pillEl) {
      pillEl.textContent = res.mode === 'online'
        ? 'Ranking Global en linea'
        : 'Modo sin conexion: ranking local';
    }
    const entries = res.entries || [];
    if (entries.length === 0) {
      bodyEl.innerHTML = `<p class="empty-msg">Nadie ha grabado aun su epitafio en esta categoria.</p>`;
      return;
    }

    const activeName = (appState.user ? appState.user.username : appState.save.guestName || '').toLowerCase();

    bodyEl.innerHTML = `
      <table class="lb-table">
        <thead>
          <tr>
            <th>#</th>
            <th>Nombre</th>
            <th>Compania</th>
            <th>Piso</th>
            <th>Score</th>
            <th>Asc.</th>
            <th>Fecha</th>
          </tr>
        </thead>
        <tbody>
          ${entries.map((e) => {
            const isSelf = activeName && e.username.toLowerCase() === activeName;
            const medalClass = e.rank <= 3 ? `medal-top-${e.rank}` : '';
            const charInfo = CHARACTER_CODEX[e.charId];
            const dateStr = new Date(e.createdAt).toLocaleDateString('es-ES');
            return `
              <tr class="${isSelf ? 'is-self-row' : ''}">
                <td class="rank-cell ${medalClass}">
                  ${e.rank <= 3 ? svgSmallUi('skull', 15) : ''} #${e.rank}
                </td>
                <td>
                  ${escapeHtml(e.username)}
                  ${e.verified ? `<span title="Cuenta verificada">${svgSmallUi('verified', 14)}</span>` : ''}
                </td>
                <td class="char-cell">${svgCharCrest(e.charId, 24)} ${escapeHtml(charInfo?.name || e.charId)}</td>
                <td><strong>Piso ${e.maxFloor}</strong></td>
                <td>${e.score}</td>
                <td>${e.ascension || 0}</td>
                <td>${dateStr}</td>
              </tr>
            `;
          }).join('')}
        </tbody>
      </table>
    `;
  } catch (err) {
    if (pillEl) pillEl.textContent = 'Aviso';
    bodyEl.innerHTML = `<p class="warn-text">${escapeHtml(err.message || 'No se pudo cargar el ranking')}</p>`;
  }
}
