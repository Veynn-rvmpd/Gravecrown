/**
 * Santuario: retablo SVG de mejoras permanentes con Ceniza y cosmeticos.
 */

import { appState, pushToast } from '../engine/state.js';
import {
  SANCTUARY_NODES,
  SANCTUARY_COSMETICS,
  getSanctuaryNodeCost,
  isSanctuaryNodeUnlocked
} from '../game/meta.js';
import { svgSmallUi } from './icons.js';
import { escapeHtml } from './menu.js';

let selectedNodeId = 'vitality';

export function renderSanctuaryScreen(root, actions) {
  const { save } = appState;
  const sanc = save.sanctuary || {};
  const node = SANCTUARY_NODES.find((n) => n.id === selectedNodeId) || SANCTUARY_NODES[0];
  const lvl = sanc[node.id] || 0;
  const cost = getSanctuaryNodeCost(node, lvl);
  const unlocked = isSanctuaryNodeUnlocked(node, sanc);

  const linesSvg = SANCTUARY_NODES.filter((n) => n.requires).map((n) => {
    const parent = SANCTUARY_NODES.find((p) => p.id === n.requires);
    const active = (sanc[parent.id] || 0) >= 1;
    return `<line x1="${parent.x}" y1="${parent.y}" x2="${n.x}" y2="${n.y}"
      stroke="${active ? '#a8842c' : '#3a322d'}" stroke-width="${active ? '2.5' : '1.5'}" stroke-dasharray="${active ? 'none' : '4 4'}"/>`;
  }).join('');

  root.innerHTML = `
    <div class="screen-shell">
      <div class="screen-header">
        <button class="btn btn-ghost" id="btn-sanc-back">Volver al Menu</button>
        <h2>Santuario de Ceniza</h2>
        <div class="header-pill">${svgSmallUi('ash')} Ceniza disponible: <strong>${save.ash}</strong></div>
      </div>

      <div class="sanctuary-layout">
        <div class="retablo-board">
          <svg class="retablo-svg" viewBox="0 0 400 330" xmlns="http://www.w3.org/2000/svg">
            <rect x="12" y="12" width="376" height="306" rx="6" fill="#120f14" stroke="#473a28" stroke-width="1.5"/>
            <path d="M40 318 L200 18 L360 318" stroke="#262028" stroke-width="1" fill="none"/>
            ${linesSvg}
            ${SANCTUARY_NODES.map((n) => {
              const nl = sanc[n.id] || 0;
              const isOpen = isSanctuaryNodeUnlocked(n, sanc);
              const maxed = nl >= n.maxLevel;
              const isSel = n.id === node.id;
              const fill = maxed ? '#7a5c1d' : nl > 0 ? '#5c1419' : isOpen ? '#241e26' : '#141115';
              const stroke = isSel ? '#e6c56c' : maxed ? '#c8a248' : isOpen ? '#8c7d6b' : '#383035';
              return `
                <g class="retablo-node ${isOpen ? 'is-open' : 'is-locked'}" data-node-id="${n.id}" style="cursor:pointer">
                  <circle cx="${n.x}" cy="${n.y}" r="22" fill="${fill}" stroke="${stroke}" stroke-width="${isSel ? 3 : 2}"/>
                  <text x="${n.x}" y="${n.y + 4}" text-anchor="middle" fill="#e6dfd3" font-size="11" font-family="serif">${nl}/${n.maxLevel}</text>
                  <text x="${n.x}" y="${n.y + 35}" text-anchor="middle" fill="#b8afa0" font-size="10">${escapeHtml(n.name)}</text>
                </g>
              `;
            }).join('')}
          </svg>
        </div>

        <aside class="sanctuary-inspector">
          <h3>${escapeHtml(node.name)}</h3>
          <p class="muted-note">Nivel actual: <strong>${lvl} / ${node.maxLevel}</strong></p>
          <p>${escapeHtml(node.desc)}</p>

          ${!unlocked ? `<p class="warn-text">Requiere desbloquear antes el nodo previo del retablo.</p>` : ''}

          <div class="inspector-cta">
            ${cost === null
              ? `<button class="btn btn-secondary" disabled>Nivel Maximo Alcanzado</button>`
              : `<button class="btn btn-primary" id="btn-buy-node" ${!unlocked || save.ash < cost ? 'disabled' : ''}>
                  Ofrendar ${cost} Ceniza
                </button>`}
          </div>

          <hr class="sep"/>
          <h4>Blasones y Titulos</h4>
          <p class="muted-note">Desbloqueados con "Blason de Oro Corrupto" (nivel ${sanc.unlockCosmetics || 0}).</p>
          <div class="cosmetic-list">
            ${SANCTUARY_COSMETICS.map((c) => {
              const canUse = (sanc.unlockCosmetics || 0) >= c.level;
              const active = save.cosmetics?.title === c.title;
              return `
                <button class="btn btn-sm ${active ? 'btn-gold' : 'btn-ghost'} btn-cosmetic"
                  data-frame="${c.frame}" data-title="${escapeHtml(c.title)}" ${canUse ? '' : 'disabled'}>
                  ${escapeHtml(c.title)} ${canUse ? '' : '(Bloqueado)'}
                </button>
              `;
            }).join('')}
          </div>
        </aside>
      </div>
    </div>
  `;

  root.querySelector('#btn-sanc-back')?.addEventListener('click', () => actions.navigate('menu'));

  root.querySelectorAll('.retablo-node').forEach((g) => {
    g.addEventListener('click', () => {
      selectedNodeId = g.dataset.nodeId;
      renderSanctuaryScreen(root, actions);
    });
  });

  root.querySelector('#btn-buy-node')?.addEventListener('click', () => {
    if (!unlocked || cost === null || save.ash < cost) return;
    save.ash -= cost;
    save.sanctuary[node.id] = lvl + 1;
    actions.saveAndSync();
    pushToast('Retablo tallado', `${node.name} sube a nivel ${lvl + 1}.`);
    renderSanctuaryScreen(root, actions);
  });

  root.querySelectorAll('.btn-cosmetic').forEach((btn) => {
    btn.addEventListener('click', () => {
      save.cosmetics = { frame: btn.dataset.frame, title: btn.dataset.title };
      actions.saveAndSync();
      renderSanctuaryScreen(root, actions);
    });
  });
}
