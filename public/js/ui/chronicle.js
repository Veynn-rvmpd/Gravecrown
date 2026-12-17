/**
 * Libro de Cronica: pergamino ennegrecido, capitulares goticas, marginalia e ilustraciones SVG.
 */

import { appState } from '../engine/state.js';
import { CHRONICLE_CHAPTERS } from '../data/lore.js';
import { svgLoreIllustration, svgSmallUi } from './icons.js';
import { escapeHtml } from './menu.js';

let selectedChapterId = 'prologo';

export function renderChronicleView(container, query = '') {
  const unlocked = new Set(appState.save.codex?.loreUnlocked || ['prologo', 'cap1']);
  const q = query.trim().toLowerCase();

  const filtered = q
    ? CHRONICLE_CHAPTERS.filter((ch) =>
        ch.title.toLowerCase().includes(q) ||
        ch.roman.toLowerCase().includes(q) ||
        (unlocked.has(ch.id) && ch.paragraphs.some((p) => p.toLowerCase().includes(q)))
      )
    : CHRONICLE_CHAPTERS;

  const active = filtered.find((c) => c.id === selectedChapterId) || filtered[0] || CHRONICLE_CHAPTERS[0];
  const isUnlocked = unlocked.has(active.id);

  container.innerHTML = `
    <div class="chronicle-book">
      <aside class="chronicle-index" aria-label="Capitulos de la Cronica">
        <div class="index-progress">Paginas reveladas: ${unlocked.size} / ${CHRONICLE_CHAPTERS.length}</div>
        ${filtered.map((ch) => {
          const open = unlocked.has(ch.id);
          const isSel = ch.id === active.id;
          return `
            <button class="chronicle-idx-btn ${isSel ? 'is-active' : ''} ${open ? '' : 'is-locked'}" data-ch="${ch.id}">
              <span class="ch-roman">${escapeHtml(ch.roman)}</span>
              <span class="ch-name">${open ? escapeHtml(ch.title) : `${svgSmallUi('lock', 13)} Pagina Sellada`}</span>
            </button>
          `;
        }).join('')}
      </aside>

      <div class="chronicle-spread" id="chronicle-spread">
        ${isUnlocked ? `
          <article class="parchment-page page-left">
            <div class="page-header-roman">${escapeHtml(active.roman)}</div>
            <h3 class="page-title">${escapeHtml(active.title)}</h3>
            <p class="marginalia">${escapeHtml(active.marginalia)}</p>
            ${active.paragraphs.map((p, idx) => `
              <p class="chronicle-para ${idx === 0 ? 'has-dropcap' : ''}">${escapeHtml(p)}</p>
            `).join('')}
            <blockquote class="chronicle-quote">${escapeHtml(active.quote)}</blockquote>
          </article>
          <aside class="parchment-page page-right">
            <div class="illus-frame">
              ${svgLoreIllustration(active.illustration)}
            </div>
            <div class="page-footer-note">Archivo de la Torre-Cripta &mdash; ${escapeHtml(active.unlockText)}</div>
          </aside>
        ` : `
          <article class="parchment-page page-locked">
            <div class="locked-sigil">${svgSmallUi('lock', 42)}</div>
            <h3>${escapeHtml(active.roman)} &mdash; Pagina Sellada</h3>
            <p>La tinta de este capitulo aun no ha tocado el pergamino.</p>
            <p class="unlock-hint"><strong>Condicion:</strong> ${escapeHtml(active.unlockText)}</p>
          </article>
        `}
      </div>
    </div>
  `;

  container.querySelectorAll('.chronicle-idx-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      selectedChapterId = btn.dataset.ch;
      renderChronicleView(container, query);
      const spread = container.querySelector('#chronicle-spread');
      if (spread && !appState.save.settings?.reduceMotion) {
        spread.classList.remove('page-flip');
        void spread.offsetWidth;
        spread.classList.add('page-flip');
      }
    });
  });
}
