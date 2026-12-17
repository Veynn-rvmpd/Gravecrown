/**
 * Menu Principal espectacular de GRAVECROWN.
 */

import { appState } from '../engine/state.js';
import { svgCrownLogo, svgTowerBackdrop, svgSmallUi, svgCharCrest } from './icons.js';
import { CHARACTER_CODEX } from '../data/lore.js';

export function renderMenuScreen(root, actions) {
  const { save, user, online, selectedCharId } = appState;
  const charMeta = CHARACTER_CODEX[selectedCharId] || CHARACTER_CODEX.hidalgo;
  const hasActiveRun = Boolean(save.activeRun && save.activeRun.phase !== 'dead');

  root.innerHTML = `
    <div class="menu-stage" id="menu-stage">
      <div class="menu-fog menu-fog-1"></div>
      <div class="menu-fog menu-fog-2"></div>
      <canvas class="menu-embers" id="menu-embers" aria-hidden="true"></canvas>

      <div class="menu-tower-layer" id="menu-parallax-bg">
        ${svgTowerBackdrop()}
      </div>

      <div class="menu-content" id="menu-parallax-fg">
        <header class="menu-hero">
          <div class="menu-crown-wrap">
            ${svgCrownLogo('gc-crown-svg')}
          </div>
          <h1 class="menu-title">GRAVECROWN</h1>
          <p class="menu-subtitle">Una Europa que nunca existio. Una torre que no termina.</p>
        </header>

        <div class="menu-status-strip">
          <span class="status-pill">${svgSmallUi('ash')} Ceniza: <strong>${save.ash}</strong></span>
          <span class="status-pill">${svgSmallUi('skull')} Piso Maximo: <strong>${save.maxFloor || 0}</strong></span>
          <span class="status-pill">
            ${user ? `${svgSmallUi('verified')} ${escapeHtml(user.username)}` : `${svgSmallUi('skull')} Invitado: ${escapeHtml(save.guestName || 'Errante')}`}
          </span>
          <span class="status-pill ${online ? 'is-online' : 'is-offline'}">
            ${online ? 'Servidor en linea' : 'Modo sin conexion: ranking local'}
          </span>
        </div>

        <div class="menu-selected-banner">
          ${svgCharCrest(charMeta.id, 42)}
          <div>
            <div class="banner-label">Compania seleccionada</div>
            <div class="banner-name">${escapeHtml(charMeta.name)}</div>
          </div>
          <button class="btn btn-ghost btn-sm" id="btn-menu-switch-char">Cambiar</button>
        </div>

        <nav class="menu-actions" aria-label="Menu principal">
          ${hasActiveRun ? `<button class="btn btn-primary btn-lg" id="btn-continue-run">Continuar Ascension (Piso ${save.activeRun.floor})</button>` : ''}
          <button class="btn ${hasActiveRun ? 'btn-secondary' : 'btn-primary'} btn-lg" id="btn-new-run">Nueva Ascension</button>
          <button class="btn btn-secondary" id="btn-characters">Elegir Personaje</button>
          <button class="btn btn-secondary" id="btn-sanctuary">Santuario (${save.ash} Ceniza)</button>
          <button class="btn btn-secondary" id="btn-leaderboard">Leaderboard Global</button>
          <button class="btn btn-secondary" id="btn-codex">Codice, Cronica y Bestiario</button>
          <div class="menu-actions-row">
            <button class="btn btn-ghost" id="btn-account">${user ? 'Mi Cuenta' : 'Cuenta / Invitado'}</button>
            <button class="btn btn-ghost" id="btn-settings">Ajustes</button>
          </div>
        </nav>
      </div>
    </div>
  `;

  root.querySelector('#btn-new-run')?.addEventListener('click', () => {
    if (!save.tutorialCompleted && !hasActiveRun) {
      actions.startRun({ charId: selectedCharId, isTutorial: true });
    } else {
      actions.navigate('characters');
    }
  });
  root.querySelector('#btn-continue-run')?.addEventListener('click', () => actions.continueRun());
  root.querySelector('#btn-characters')?.addEventListener('click', () => actions.navigate('characters'));
  root.querySelector('#btn-menu-switch-char')?.addEventListener('click', () => actions.navigate('characters'));
  root.querySelector('#btn-sanctuary')?.addEventListener('click', () => actions.navigate('sanctuary'));
  root.querySelector('#btn-leaderboard')?.addEventListener('click', () => actions.navigate('leaderboard'));
  root.querySelector('#btn-codex')?.addEventListener('click', () => actions.openCodex('how_to_play'));
  root.querySelector('#btn-account')?.addEventListener('click', () => actions.navigate('auth'));
  root.querySelector('#btn-settings')?.addEventListener('click', () => actions.navigate('settings'));

  setupMenuAtmosphere(root, save.settings?.reduceMotion);
}

function setupMenuAtmosphere(root, reduceMotion) {
  const stage = root.querySelector('#menu-stage');
  const bg = root.querySelector('#menu-parallax-bg');
  const fg = root.querySelector('#menu-parallax-fg');
  const canvas = root.querySelector('#menu-embers');

  if (stage && bg && fg && !reduceMotion) {
    const onMove = (e) => {
      const rect = stage.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / Math.max(1, rect.width) - 0.5) * 2;
      const ny = ((e.clientY - rect.top) / Math.max(1, rect.height) - 0.5) * 2;
      bg.style.transform = `translate3d(${nx * -14}px, ${ny * -10}px, 0)`;
      fg.style.transform = `translate3d(${nx * 6}px, ${ny * 4}px, 0)`;
    };
    stage.addEventListener('pointermove', onMove);
  }

  if (canvas && !reduceMotion) {
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    let rafId = 0;
    const resize = () => {
      canvas.width = canvas.clientWidth || window.innerWidth;
      canvas.height = canvas.clientHeight || window.innerHeight;
    };
    resize();

    const embers = Array.from({ length: 34 }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      r: 0.9 + Math.random() * 2.1,
      vy: 0.35 + Math.random() * 0.8,
      vx: (Math.random() - 0.5) * 0.4,
      a: 0.2 + Math.random() * 0.55
    }));

    const tick = () => {
      if (!document.body.contains(canvas)) {
        cancelAnimationFrame(rafId);
        return;
      }
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (const p of embers) {
        p.y -= p.vy;
        p.x += p.vx + Math.sin(p.y * 0.02) * 0.25;
        if (p.y < -10) {
          p.y = canvas.height + 10;
          p.x = Math.random() * canvas.width;
        }
        ctx.fillStyle = `rgba(212, 130, 56, ${p.a})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
  }
}

export function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}
