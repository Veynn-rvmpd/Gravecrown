/**
 * Bestiario del Codice: 45+ fichas con estados Desconocido / Avistado / Estudiado / Dominado,
 * filtros, progreso por familia, Afijos y Biomas.
 */

import { appState } from '../engine/state.js';
import { BESTIARY_ENTRIES, AFFIXES, BIOMES, FLOOR_MODIFIERS } from '../data/bestiary.js';
import { svgEnemySilhouette, svgSmallUi } from './icons.js';
import { escapeHtml } from './menu.js';

let filterFamily = 'all';
let filterCategory = 'all';
let filterBiome = 'all';
let filterState = 'all';
let selectedEnemyId = 'recluta_hueco';

export function getBestiaryStatus(enemyId, save) {
  const kills = save.codex?.bestiaryKills?.[enemyId] || 0;
  const seen = (save.codex?.bestiarySeen || []).includes(enemyId);
  if (kills >= 5) return { key: 'mastered', label: 'DOMINADO', kills };
  if (kills >= 1) return { key: 'studied', label: 'ESTUDIADO', kills };
  if (seen) return { key: 'seen', label: 'AVISTADO', kills };
  return { key: 'unknown', label: 'DESCONOCIDO', kills: 0 };
}

export function renderBestiaryView(container, query = '') {
  const { save } = appState;
  const seenSet = new Set(save.codex?.bestiarySeen || []);
  const discoveredCount = BESTIARY_ENTRIES.filter((e) => seenSet.has(e.id)).length;

  const families = [
    { id: 'undead', label: 'No Muertos Historicos' },
    { id: 'folklore', label: 'Folclore Europeo' },
    { id: 'horror', label: 'Horrores de la Corona' }
  ];

  const q = query.trim().toLowerCase();
  const filtered = BESTIARY_ENTRIES.filter((e) => {
    const st = getBestiaryStatus(e.id, save);
    if (filterFamily !== 'all' && e.family !== filterFamily) return false;
    if (filterCategory !== 'all' && e.category !== filterCategory) return false;
    if (filterBiome !== 'all' && !e.biomes.includes(filterBiome)) return false;
    if (filterState !== 'all' && st.key !== filterState) return false;
    if (q) {
      const visibleName = st.key === 'unknown' ? '???' : e.name.toLowerCase();
      const hay = `${visibleName} ${e.lore.toLowerCase()} ${e.category}`;
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  const active = filtered.find((e) => e.id === selectedEnemyId) || filtered[0] || BESTIARY_ENTRIES[0];
  const st = getBestiaryStatus(active.id, save);

  container.innerHTML = `
    <div class="bestiary-wrap">
      <div class="bestiary-progress-bar">
        <div class="prog-summary">
          <strong>Descubiertos ${discoveredCount} de ${BESTIARY_ENTRIES.length}</strong>
          <div class="family-bars">
            ${families.map((fam) => {
              const allFam = BESTIARY_ENTRIES.filter((x) => x.family === fam.id);
              const found = allFam.filter((x) => seenSet.has(x.id)).length;
              const pct = Math.round((found / Math.max(1, allFam.length)) * 100);
              return `
                <div class="fam-bar-item">
                  <span>${fam.label}: ${found}/${allFam.length}</span>
                  <div class="mini-track"><div class="mini-fill" style="width:${pct}%"></div></div>
                </div>
              `;
            }).join('')}
          </div>
        </div>

        <div class="bestiary-filters">
          <select id="bf-family" aria-label="Filtrar familia">
            <option value="all">Todas las familias</option>
            ${families.map((f) => `<option value="${f.id}" ${filterFamily === f.id ? 'selected' : ''}>${f.label}</option>`).join('')}
          </select>
          <select id="bf-cat" aria-label="Filtrar categoria">
            <option value="all">Todas las categorias</option>
            <option value="normal" ${filterCategory === 'normal' ? 'selected' : ''}>Normal</option>
            <option value="elite" ${filterCategory === 'elite' ? 'selected' : ''}>Elite</option>
            <option value="guardian" ${filterCategory === 'guardian' ? 'selected' : ''}>Guardian</option>
          </select>
          <select id="bf-biome" aria-label="Filtrar bioma">
            <option value="all">Todos los biomas</option>
            ${BIOMES.map((b) => `<option value="${b.id}" ${filterBiome === b.id ? 'selected' : ''}>${escapeHtml(b.name)}</option>`).join('')}
          </select>
          <select id="bf-state" aria-label="Filtrar estado">
            <option value="all">Cualquier estado</option>
            <option value="unknown" ${filterState === 'unknown' ? 'selected' : ''}>Desconocido</option>
            <option value="seen" ${filterState === 'seen' ? 'selected' : ''}>Avistado</option>
            <option value="studied" ${filterState === 'studied' ? 'selected' : ''}>Estudiado (1+)</option>
            <option value="mastered" ${filterState === 'mastered' ? 'selected' : ''}>Dominado (5+)</option>
          </select>
        </div>
      </div>

      <div class="bestiary-grid">
        <div class="bestiary-list">
          ${filtered.map((e) => {
            const est = getBestiaryStatus(e.id, save);
            const activeCls = e.id === active.id ? 'is-active' : '';
            return `
              <button class="bestiary-item ${activeCls} state-${est.key}" data-eid="${e.id}">
                <span class="b-cat badge-${e.category}">${e.category.toUpperCase()}</span>
                <span class="b-name">${est.key === 'unknown' ? '???' : escapeHtml(e.name)}</span>
                <span class="b-state">${est.label}</span>
              </button>
            `;
          }).join('')}
        </div>

        <article class="bestiary-sheet parchment-page">
          <div class="sheet-head">
            <div class="sheet-plate ${st.key === 'unknown' ? 'is-blacked' : ''}">
              ${svgEnemySilhouette(active.silhouette, active.family, 130)}
            </div>
            <div>
              <div class="sheet-badges">
                <span class="badge badge-${active.category}">${active.category.toUpperCase()}</span>
                <span class="badge">${st.label} (Abatidos: ${st.kills})</span>
              </div>
              <h3>${st.key === 'unknown' ? 'Criatura Desconocida' : escapeHtml(active.name)}</h3>
              <p class="muted-note">
                Familia: ${active.family === 'undead' ? 'No Muerto Historico' : active.family === 'folklore' ? 'Folclore Europeo' : 'Horror de la Corona'}
                &bull; Biomas: ${active.biomes.map((bid) => BIOMES.find((b) => b.id === bid)?.name || bid).join(', ')}
              </p>
            </div>
          </div>

          ${st.key === 'unknown' ? `
            <p class="muted-note">Aun no has cruzado acero con este horror en la Torre.</p>
          ` : ''}

          ${st.key === 'seen' ? `
            <p class="muted-note">Avistado en combate. Derrotalo <strong>1 vez</strong> para registrar su historia y patron de ataque.</p>
          ` : ''}

          ${(st.key === 'studied' || st.key === 'mastered') ? `
            <div class="sheet-section">
              <h4>Cronica y Leyenda</h4>
              <p>${escapeHtml(active.lore)}</p>
              ${active.humanBackstory ? `<p class="muted-note"><strong>Origen humano:</strong> ${escapeHtml(active.humanBackstory)}</p>` : ''}
            </div>
            <div class="sheet-section">
              <h4>Patron e Intents</h4>
              <p>${escapeHtml(active.pattern)}</p>
              <p class="muted-note"><strong>Recompensa:</strong> ${escapeHtml(active.reward)}</p>
            </div>
          ` : ''}

          ${st.key === 'mastered' ? `
            <div class="sheet-section">
              <h4>Dominio Tactico (5+ Abatidos)</h4>
              <p><strong>Debilidad:</strong> ${escapeHtml(active.weakness)}</p>
              <p><strong>Estadisticas base:</strong> ${active.baseHp} HP &bull; ${active.baseDmg} Dano base (Escala por piso: <code>base * (1 + 0.06 * piso)^1.15</code>)</p>
              <p><strong>Afijos posibles:</strong> ${(active.affixes || []).map((aid) => AFFIXES.find((a) => a.id === aid)?.name || aid).join(', ') || 'Ninguno'}</p>
            </div>
          ` : st.key === 'studied' ? `
            <p class="muted-note">${svgSmallUi('lock', 13)} Abate ${5 - st.kills} mas para desbloquear estadisticas exactas y debilidad.</p>
          ` : ''}
        </article>
      </div>

      <section class="bestiary-extras">
        <div class="extra-box">
          <h4>Afijos de Profundidad</h4>
          <ul>
            ${AFFIXES.map((a) => `<li><strong>${escapeHtml(a.name)} (Piso ${a.minFloor}+):</strong> ${escapeHtml(a.desc)}</li>`).join('')}
          </ul>
        </div>
        <div class="extra-box">
          <h4>Modificadores de Piso</h4>
          <ul>
            ${FLOOR_MODIFIERS.map((m) => `<li><strong>${escapeHtml(m.name)}:</strong> ${escapeHtml(m.desc)}</li>`).join('')}
          </ul>
        </div>
      </section>
    </div>
  `;

  container.querySelector('#bf-family')?.addEventListener('change', (e) => {
    filterFamily = e.target.value;
    renderBestiaryView(container, query);
  });
  container.querySelector('#bf-cat')?.addEventListener('change', (e) => {
    filterCategory = e.target.value;
    renderBestiaryView(container, query);
  });
  container.querySelector('#bf-biome')?.addEventListener('change', (e) => {
    filterBiome = e.target.value;
    renderBestiaryView(container, query);
  });
  container.querySelector('#bf-state')?.addEventListener('change', (e) => {
    filterState = e.target.value;
    renderBestiaryView(container, query);
  });
  container.querySelectorAll('.bestiary-item').forEach((btn) => {
    btn.addEventListener('click', () => {
      selectedEnemyId = btn.dataset.eid;
      renderBestiaryView(container, query);
    });
  });
}
