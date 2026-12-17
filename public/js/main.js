/**
 * Punto de entrada cliente de GRAVECROWN: router de pantallas, atajos,
 * transiciones, sincronizacion inicial y consola de depuracion oculta.
 */

import { appState, subscribe, persistSave, pushToast } from './engine/state.js';
import { createNewRun, refreshUpcomingFloors, getBiomeForFloor } from './game/tower.js';
import { createCombatState } from './game/combat.js';
import { calculateRunAsh } from './game/meta.js';
import { evaluateAchievements } from './game/achievements.js';
import { checkHealth } from './net/api.js';
import { pushCloudSave, restoreSessionFromToken } from './net/auth.js';
import { sound } from './audio/audio.js';
import { renderMenuScreen } from './ui/menu.js';
import { renderCharactersScreen } from './ui/characters.js';
import { renderMapAndRoomScreen } from './ui/map.js';
import { renderCombatScreen } from './ui/combat-ui.js';
import { renderSanctuaryScreen } from './ui/sanctuary.js';
import { renderLeaderboardScreen } from './ui/leaderboard.js';
import { renderAuthScreen } from './ui/auth.js';
import { renderSettingsScreen } from './ui/settings.js';
import { renderCodexScreen, setCodexTab, syncCodexDiscoveries } from './ui/codex.js';
import { renderTutorialOverlay, tutorialController } from './ui/tutorial.js';
import { escapeHtml } from './ui/menu.js';

export const DEBUG_CONSOLE_ENABLED = true;

const appRoot = document.getElementById('app-root');
const toastRoot = document.getElementById('toast-root');
const tutorialRoot = document.getElementById('tutorial-root');
const smokeVeil = document.getElementById('smoke-veil');
const debugModal = document.getElementById('debug-console');

const actions = {
  navigate(screen) {
    if (appState.screen !== 'codex') {
      appState.previousScreen = appState.screen;
    }
    appState.screen = screen;
    triggerSmokeTransition(() => renderCurrentScreen());
  },

  openCodex(tabId = 'how_to_play') {
    if (appState.screen !== 'codex') {
      appState.previousScreen = appState.screen;
    }
    setCodexTab(tabId);
    appState.screen = 'codex';
    renderCurrentScreen();
  },

  closeCodex() {
    appState.screen = appState.previousScreen || 'menu';
    renderCurrentScreen();
  },

  saveAndSync() {
    if (appState.run) {
      appState.run.activeCombat = appState.combat || null;
      appState.save.activeRun = appState.run;
      appState.save.maxFloor = Math.max(appState.save.maxFloor || 0, appState.run.floor || 0);
      appState.save.maxAscension = Math.max(appState.save.maxAscension || 0, appState.run.ascension || 0);
    }
    persistSave((saveData) => pushCloudSave(saveData));
  },

  applyAccessibilityClasses() {
    const s = appState.save.settings || {};
    document.body.classList.toggle('reduce-motion', Boolean(s.reduceMotion));
    document.body.classList.toggle('high-contrast', Boolean(s.highContrast));
    document.body.classList.toggle('colorblind-mode', Boolean(s.colorblindMode));
    document.body.dataset.textScale = s.textScale || 'normal';
  },

  startRun({ charId, seed = '', ascension = 0, isTutorial = false }) {
    sound.ensureContext();
    const run = createNewRun({ charId, seed, ascension, save: appState.save, isTutorial });
    appState.run = run;
    appState.combat = null;
    appState.save.activeRun = run;

    syncCodexDiscoveries(appState.save, run);
    this.checkAllAchievements(false);
    this.saveAndSync();

    if (isTutorial) {
      tutorialController.start();
      this.enterRoom('combat');
    } else {
      tutorialController.stop();
      this.navigate('map');
    }
  },

  continueRun() {
    sound.ensureContext();
    const saved = appState.save.activeRun;
    if (!saved) {
      pushToast('Sin partida activa', 'Inicia una Nueva Ascension.', 'warn');
      return;
    }
    appState.run = saved;
    if (saved.phase === 'combat' && saved.activeCombat) {
      appState.combat = saved.activeCombat;
      this.navigate('combat');
    } else {
      appState.combat = null;
      this.navigate('map');
    }
  },

  enterRoom(roomType) {
    const run = appState.run;
    if (!run) return;
    run.currentRoom = roomType;
    run.floorsSinceCampfire = roomType === 'campfire' ? 0 : (run.floorsSinceCampfire || 0) + 1;

    if (roomType === 'combat' || roomType === 'elite' || roomType === 'sealed' || roomType === 'guardian') {
      const combat = createCombatState(run, roomType);
      appState.combat = combat;
      run.activeCombat = combat;
      run.phase = 'combat';
      this.saveAndSync();
      this.navigate('combat');
      return;
    }

    run.phase = roomType;
    this.saveAndSync();
    this.navigate('map');
  },

  advanceFloor() {
    const run = appState.run;
    if (!run) return;
    run.floor += 1;
    run.phase = 'map';
    run.activeCombat = null;
    appState.combat = null;
    refreshUpcomingFloors(run);

    appState.save.maxFloor = Math.max(appState.save.maxFloor || 0, run.floor);
    syncCodexDiscoveries(appState.save, run);
    this.checkAllAchievements(false);
    this.saveAndSync();

    const biome = getBiomeForFloor(run.seed, run.floor);
    sound.startBiomeDrone(biome.audioKey);
    this.navigate('map');
  },

  onRunDefeat() {
    const run = appState.run;
    if (!run) return;
    sound.playSfx('death');
    run.phase = 'dead';
    run.activeCombat = null;
    appState.combat = null;

    const ashEarned = calculateRunAsh(run, appState.save);
    run.ashEarned = ashEarned;
    appState.save.ash = (appState.save.ash || 0) + ashEarned;
    appState.save.totalRuns = (appState.save.totalRuns || 0) + 1;
    appState.save.totalKills = (appState.save.totalKills || 0) + (run.kills || 0);
    appState.save.totalElites = (appState.save.totalElites || 0) + (run.elites || 0);
    appState.save.totalGuardians = (appState.save.totalGuardians || 0) + (run.guardians || 0);
    appState.save.maxFloor = Math.max(appState.save.maxFloor || 0, run.floor || 0);

    syncCodexDiscoveries(appState.save, run);
    this.checkAllAchievements(false);
    this.saveAndSync();
    this.navigate('map');
  },

  completeTutorial() {
    appState.save.tutorialCompleted = true;
    appState.run = null;
    appState.combat = null;
    appState.save.activeRun = null;
    this.checkAllAchievements(false);
    this.saveAndSync();
    pushToast('Tutorial completado', 'La Torre-Cripta aguarda tu primera ascension real.');
    this.navigate('characters');
  },

  checkAllAchievements(justBeatGuardian) {
    const ctx = appState.run ? { ...appState.run, justBeatGuardian } : null;
    const newly = evaluateAchievements(appState.save, ctx);
    for (const ach of newly) {
      pushToast(`Logro: ${ach.name}`, `${ach.desc} (+${ach.ash} Ceniza)`);
    }
  },

  refreshView() {
    renderCurrentScreen();
  }
};

function triggerSmokeTransition(cb) {
  if (appState.save.settings?.reduceMotion || !smokeVeil) {
    cb();
    return;
  }
  smokeVeil.classList.add('is-active');
  setTimeout(() => {
    cb();
    smokeVeil.classList.remove('is-active');
  }, 150);
}

function renderCurrentScreen() {
  if (!appRoot) return;
  const s = appState.screen;

  if (s === 'menu') {
    sound.startBiomeDrone('menu');
    renderMenuScreen(appRoot, actions);
  } else if (s === 'characters') {
    renderCharactersScreen(appRoot, actions);
  } else if (s === 'map') {
    if (appState.run) {
      const b = getBiomeForFloor(appState.run.seed, appState.run.floor);
      sound.startBiomeDrone(b.audioKey);
    }
    renderMapAndRoomScreen(appRoot, actions);
  } else if (s === 'combat') {
    if (appState.run) {
      const b = getBiomeForFloor(appState.run.seed, appState.run.floor);
      sound.startBiomeDrone(b.audioKey);
    }
    renderCombatScreen(appRoot, actions);
  } else if (s === 'sanctuary') {
    renderSanctuaryScreen(appRoot, actions);
  } else if (s === 'leaderboard') {
    renderLeaderboardScreen(appRoot, actions);
  } else if (s === 'auth') {
    renderAuthScreen(appRoot, actions);
  } else if (s === 'settings') {
    renderSettingsScreen(appRoot, actions);
  } else if (s === 'codex') {
    renderCodexScreen(appRoot, actions);
  } else {
    renderMenuScreen(appRoot, actions);
  }

  renderTutorialOverlay(tutorialRoot, actions);
}

function renderToasts() {
  if (!toastRoot) return;
  toastRoot.innerHTML = appState.notifications.map((t) => `
    <div class="gc-toast kind-${t.kind}">
      <strong>${escapeHtml(t.title)}</strong>
      ${t.body ? `<span>${escapeHtml(t.body)}</span>` : ''}
    </div>
  `).join('');
}

// Atajos globales de teclado
document.addEventListener('keydown', (e) => {
  const tag = (e.target && e.target.tagName || '').toLowerCase();
  const inInput = tag === 'input' || tag === 'textarea' || tag === 'select';

  if (DEBUG_CONSOLE_ENABLED && e.key === '`') {
    e.preventDefault();
    toggleDebugConsole();
    return;
  }

  if (inInput) return;

  if (e.key === 'm' || e.key === 'M') {
    appState.save.settings.muted = !appState.save.settings.muted;
    sound.applySettings(appState.save.settings);
    actions.saveAndSync();
    pushToast(appState.save.settings.muted ? 'Audio silenciado' : 'Audio activo');
    return;
  }

  if (e.key === 'c' || e.key === 'C') {
    if (appState.screen === 'codex') actions.closeCodex();
    else actions.openCodex('how_to_play');
    return;
  }

  if (e.key === 'Escape' && appState.screen === 'codex') {
    actions.closeCodex();
    return;
  }

  if (appState.screen === 'combat' && appState.combat && !appState.combat.victory) {
    if (e.code === 'Space') {
      e.preventDefault();
      document.getElementById('btn-end-turn')?.click();
      return;
    }
    if (e.key >= '1' && e.key <= '9') {
      const idx = Number(e.key) - 1;
      const cardBtn = document.querySelector(`.hand-card[data-hand-idx="${idx}"]`);
      if (cardBtn) cardBtn.click();
    }
  }
});

function toggleDebugConsole() {
  if (!debugModal) return;
  debugModal.classList.toggle('is-open');
  if (!debugModal.classList.contains('is-open')) return;
  debugModal.innerHTML = `
    <div class="debug-box">
      <strong>Consola de Depuracion</strong>
      <div class="debug-row">
        <button class="btn btn-ghost btn-sm" id="dbg-ash">+100 Ceniza</button>
        <button class="btn btn-ghost btn-sm" id="dbg-gold">+100 Oro (run)</button>
        <button class="btn btn-ghost btn-sm" id="dbg-heal">Curar completo</button>
        <button class="btn btn-ghost btn-sm" id="dbg-floor">+5 Pisos</button>
        <button class="btn btn-ghost btn-sm" id="dbg-close">Cerrar</button>
      </div>
    </div>
  `;
  debugModal.querySelector('#dbg-close')?.addEventListener('click', () => debugModal.classList.remove('is-open'));
  debugModal.querySelector('#dbg-ash')?.addEventListener('click', () => {
    appState.save.ash += 100;
    actions.saveAndSync();
    renderCurrentScreen();
  });
  debugModal.querySelector('#dbg-gold')?.addEventListener('click', () => {
    if (appState.run) {
      appState.run.gold += 100;
      actions.saveAndSync();
      renderCurrentScreen();
    }
  });
  debugModal.querySelector('#dbg-heal')?.addEventListener('click', () => {
    if (appState.run) {
      appState.run.hp = appState.run.maxHp;
      actions.saveAndSync();
      renderCurrentScreen();
    }
  });
  debugModal.querySelector('#dbg-floor')?.addEventListener('click', () => {
    if (appState.run) {
      appState.run.floor += 5;
      refreshUpcomingFloors(appState.run);
      actions.saveAndSync();
      renderCurrentScreen();
    }
  });
}

// Arranque inicial
subscribe((_, reason) => {
  if (reason === 'toast') renderToasts();
});

async function bootstrap() {
  actions.applyAccessibilityClasses();
  sound.applySettings(appState.save.settings || {});
  syncCodexDiscoveries(appState.save, null);

  renderCurrentScreen();

  try {
    const h = await checkHealth();
    appState.online = Boolean(h && h.ok);
    appState.serverEngine = h?.engine || 'desconocido';
  } catch {
    appState.online = false;
  }

  if (appState.token && appState.online) {
    await restoreSessionFromToken().catch(() => {});
  }
  renderCurrentScreen();
}

bootstrap();
