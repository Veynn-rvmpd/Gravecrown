/**
 * Pantalla de Ajustes y Accesibilidad.
 */

import { appState, pushToast } from '../engine/state.js';
import { sound } from '../audio/audio.js';

export function renderSettingsScreen(root, actions) {
  const s = appState.save.settings;

  root.innerHTML = `
    <div class="screen-shell">
      <div class="screen-header">
        <button class="btn btn-ghost" id="btn-set-back">Volver al Menu</button>
        <h2>Ajustes y Accesibilidad</h2>
        <div class="header-pill">Idioma: Espanol (Preparado para i18n)</div>
      </div>

      <div class="settings-grid">
        <section class="settings-card">
          <h3>Sonido Procedural</h3>
          <label for="set-vol">Volumen maestro (${Math.round((s.masterVolume ?? 0.55) * 100)}%)</label>
          <input id="set-vol" type="range" min="0" max="100" value="${Math.round((s.masterVolume ?? 0.55) * 100)}">

          <label class="checkbox-row">
            <input id="set-mute" type="checkbox" ${s.muted ? 'checked' : ''}>
            <span>Silenciar audio (Atajo: tecla M)</span>
          </label>
        </section>

        <section class="settings-card">
          <h3>Accesibilidad y Lectura</h3>
          <label class="checkbox-row">
            <input id="set-motion" type="checkbox" ${s.reduceMotion ? 'checked' : ''}>
            <span>Reducir movimiento (sin sacudidas, particulas ni giro de pagina)</span>
          </label>
          <label class="checkbox-row">
            <input id="set-contrast" type="checkbox" ${s.highContrast ? 'checked' : ''}>
            <span>Modo Alto Contraste</span>
          </label>
          <label class="checkbox-row">
            <input id="set-colorblind" type="checkbox" ${s.colorblindMode ? 'checked' : ''}>
            <span>Modo Daltonico (etiquetas explicitas en marcos e intents)</span>
          </label>
          <label for="set-text-scale">Tamano de texto</label>
          <select id="set-text-scale">
            <option value="small" ${s.textScale === 'small' ? 'selected' : ''}>Compacto</option>
            <option value="normal" ${s.textScale === 'normal' ? 'selected' : ''}>Normal</option>
            <option value="large" ${s.textScale === 'large' ? 'selected' : ''}>Grande</option>
          </select>
        </section>

        <section class="settings-card">
          <h3>Juego y Tutorial</h3>
          <label class="checkbox-row">
            <input id="set-tooltips" type="checkbox" ${s.showTooltips !== false ? 'checked' : ''}>
            <span>Mostrar tooltips explicativos de estados y keywords en combate</span>
          </label>
          <div class="settings-actions">
            <button class="btn btn-secondary" id="btn-repeat-tut">Repetir Tutorial Interactivo</button>
          </div>
          <p class="muted-note">Consola de depuracion para pruebas: pulsa la tecla de acento grave (`) si esta habilitada.</p>
        </section>
      </div>
    </div>
  `;

  root.querySelector('#btn-set-back')?.addEventListener('click', () => actions.navigate('menu'));

  const sync = () => {
    sound.applySettings(appState.save.settings);
    actions.applyAccessibilityClasses();
    actions.saveAndSync();
  };

  root.querySelector('#set-vol')?.addEventListener('input', (e) => {
    appState.save.settings.masterVolume = Number(e.target.value) / 100;
    sound.applySettings(appState.save.settings);
    renderSettingsScreen(root, actions);
    actions.saveAndSync();
  });

  root.querySelector('#set-mute')?.addEventListener('change', (e) => {
    appState.save.settings.muted = e.target.checked;
    sync();
  });

  root.querySelector('#set-motion')?.addEventListener('change', (e) => {
    appState.save.settings.reduceMotion = e.target.checked;
    sync();
  });

  root.querySelector('#set-contrast')?.addEventListener('change', (e) => {
    appState.save.settings.highContrast = e.target.checked;
    sync();
  });

  root.querySelector('#set-colorblind')?.addEventListener('change', (e) => {
    appState.save.settings.colorblindMode = e.target.checked;
    sync();
  });

  root.querySelector('#set-text-scale')?.addEventListener('change', (e) => {
    appState.save.settings.textScale = e.target.value;
    sync();
  });

  root.querySelector('#set-tooltips')?.addEventListener('change', (e) => {
    appState.save.settings.showTooltips = e.target.checked;
    sync();
  });

  root.querySelector('#btn-repeat-tut')?.addEventListener('click', () => {
    pushToast('Tutorial preparado', 'Iniciando combate guiado por El Cronista.');
    actions.startRun({ charId: 'hidalgo', isTutorial: true });
  });
}
