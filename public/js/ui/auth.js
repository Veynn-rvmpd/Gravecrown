/**
 * Pantalla de Cuenta Opcional (Invitado / Registro / Inicio de Sesion / Exportar / Eliminar).
 */

import { appState, pushToast } from '../engine/state.js';
import {
  registerAccount,
  loginAccount,
  logoutAccount,
  pushCloudSave,
  deleteAccount
} from '../net/auth.js';
import { svgSmallUi } from './icons.js';
import { escapeHtml } from './menu.js';

function passwordStrength(pw) {
  let score = 0;
  if (pw.length >= 8) score += 1;
  if (pw.length >= 12) score += 1;
  if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) score += 1;
  if (/\d/.test(pw)) score += 1;
  if (/[^A-Za-z0-9]/.test(pw)) score += 1;
  if (score <= 1) return { label: 'Debil', cls: 'str-weak', pct: 25 };
  if (score <= 3) return { label: 'Aceptable', cls: 'str-mid', pct: 60 };
  return { label: 'Fuerte', cls: 'str-strong', pct: 100 };
}

export function renderAuthScreen(root, actions) {
  const { user, save, online } = appState;

  root.innerHTML = `
    <div class="screen-shell">
      <div class="screen-header">
        <button class="btn btn-ghost" id="btn-auth-back">Volver al Menu</button>
        <h2>Juramento y Cuenta</h2>
        <div class="header-pill">${online ? 'Servidor disponible' : 'Sin conexion (Modo local)'}</div>
      </div>

      <div class="auth-grid">
        ${user ? `
          <section class="auth-card">
            <h3>${svgSmallUi('verified')} Cuenta Verificada: ${escapeHtml(user.username)}</h3>
            <p class="muted-note">Tu Ceniza, Santuario, Codice, logros y run activa se sincronizan automaticamente con el servidor.</p>
            <div class="auth-actions-stack">
              <button class="btn btn-primary" id="btn-sync-now">Sincronizar con la Nube ahora</button>
              <button class="btn btn-secondary" id="btn-export-save">Exportar Progreso (JSON)</button>
              <button class="btn btn-ghost" id="btn-logout">Cerrar Sesion (Seguir como Invitado)</button>
            </div>

            <hr class="sep"/>
            <details class="danger-zone">
              <summary>Zona Irreversible: Eliminar Cuenta</summary>
              <p class="warn-text">Borra permanentemente tu cuenta, guardado en la nube y puntuaciones registradas.</p>
              <label for="del-pass">Tu contrasena</label>
              <input id="del-pass" type="password" autocomplete="current-password">
              <label for="del-confirm">Escribe ELIMINAR para confirmar</label>
              <input id="del-confirm" type="text" placeholder="ELIMINAR">
              <button class="btn btn-danger" id="btn-delete-account">Eliminar Cuenta Definitivamente</button>
            </details>
          </section>
        ` : `
          <section class="auth-card">
            <h3>Iniciar Sesion</h3>
            <form id="form-login" class="auth-form">
              <label for="login-user">Nombre de usuario</label>
              <input id="login-user" type="text" minlength="3" maxlength="16" required autocomplete="username">
              <label for="login-pass">Contrasena</label>
              <input id="login-pass" type="password" minlength="8" maxlength="128" required autocomplete="current-password">
              <label for="login-merge">Si hay conflicto de guardado</label>
              <select id="login-merge">
                <option value="merge">Combinar progreso local y nube (Recomendado)</option>
                <option value="cloud">Usar guardado de la nube</option>
                <option value="local">Conservar mi progreso local</option>
              </select>
              <button class="btn btn-primary" type="submit">Entrar con Cuenta</button>
            </form>
          </section>

          <section class="auth-card">
            <h3>Forjar Nueva Cuenta (Opcional)</h3>
            <form id="form-register" class="auth-form">
              <label for="reg-user">Usuario (3-16 letras/numeros/_/-)</label>
              <input id="reg-user" type="text" minlength="3" maxlength="16" required autocomplete="username">
              <label for="reg-pass">Contrasena (8-128 caracteres)</label>
              <input id="reg-pass" type="password" minlength="8" maxlength="128" required autocomplete="new-password">
              <div class="pw-meter">
                <div class="pw-meter-bar" id="pw-meter-bar"></div>
              </div>
              <span class="muted-note" id="pw-meter-label">Fortaleza: Introduce contrasena</span>
              <label class="checkbox-row">
                <input id="reg-migrate" type="checkbox" checked>
                <span>Migrar mi progreso local (${save.ash} Ceniza, Piso ${save.maxFloor}) a esta cuenta</span>
              </label>
              <button class="btn btn-gold" type="submit">Registrar y Sincronizar</button>
            </form>
          </section>
        `}

        <section class="auth-card">
          <h3>Modo Invitado y Respaldo Local</h3>
          <p class="muted-note">Puedes jugar completo sin cuenta. Tus datos permanecen en este navegador.</p>
          <div class="auth-form">
            <label for="guest-name-input">Nombre para el Leaderboard como invitado</label>
            <div class="seed-input-row">
              <input id="guest-name-input" type="text" minlength="3" maxlength="16" value="${escapeHtml(save.guestName || 'Errante')}">
              <button class="btn btn-secondary btn-sm" id="btn-save-guest" type="button">Guardar</button>
            </div>
            <button class="btn btn-ghost" id="btn-export-local" type="button">Exportar Progreso Local (JSON)</button>
          </div>
        </section>
      </div>
    </div>
  `;

  root.querySelector('#btn-auth-back')?.addEventListener('click', () => actions.navigate('menu'));

  const regPass = root.querySelector('#reg-pass');
  regPass?.addEventListener('input', () => {
    const res = passwordStrength(regPass.value);
    const bar = root.querySelector('#pw-meter-bar');
    const lbl = root.querySelector('#pw-meter-label');
    if (bar) {
      bar.style.width = `${res.pct}%`;
      bar.className = `pw-meter-bar ${res.cls}`;
    }
    if (lbl) lbl.textContent = `Fortaleza: ${res.label}`;
  });

  root.querySelector('#form-login')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const u = root.querySelector('#login-user').value.trim();
    const p = root.querySelector('#login-pass').value;
    const strat = root.querySelector('#login-merge').value;
    try {
      await loginAccount(u, p, strat);
      pushToast('Sesion iniciada', `Bienvenido de nuevo, ${u}.`);
      renderAuthScreen(root, actions);
    } catch (err) {
      pushToast('Error de acceso', err.message, 'warn');
    }
  });

  root.querySelector('#form-register')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const u = root.querySelector('#reg-user').value.trim();
    const p = root.querySelector('#reg-pass').value;
    const mig = root.querySelector('#reg-migrate').checked;
    try {
      await registerAccount(u, p, mig);
      pushToast('Cuenta registrada', `Estandarte guardado como ${u}.`);
      renderAuthScreen(root, actions);
    } catch (err) {
      pushToast('No se pudo registrar', err.message, 'warn');
    }
  });

  root.querySelector('#btn-sync-now')?.addEventListener('click', async () => {
    try {
      await pushCloudSave(appState.save);
      pushToast('Sincronizado', 'Progreso guardado en el servidor.');
    } catch (err) {
      pushToast('Error de red', err.message, 'warn');
    }
  });

  root.querySelector('#btn-logout')?.addEventListener('click', () => {
    logoutAccount(true);
    renderAuthScreen(root, actions);
  });

  root.querySelector('#btn-delete-account')?.addEventListener('click', async () => {
    const pass = root.querySelector('#del-pass').value;
    const confirm = root.querySelector('#del-confirm').value.trim();
    try {
      await deleteAccount(pass, confirm);
      pushToast('Cuenta eliminada', 'Tus registros han sido borrados del servidor.');
      renderAuthScreen(root, actions);
    } catch (err) {
      pushToast('No se elimino la cuenta', err.message, 'warn');
    }
  });

  root.querySelector('#btn-save-guest')?.addEventListener('click', () => {
    const val = root.querySelector('#guest-name-input').value.trim();
    if (val.length < 3 || val.length > 16 || !/^[a-zA-Z0-9_-]+$/.test(val)) {
      pushToast('Nombre invalido', 'Usa 3-16 letras, numeros, guion o guion bajo.', 'warn');
      return;
    }
    save.guestName = val;
    actions.saveAndSync();
    pushToast('Nombre actualizado', `Firmaras como ${val}.`);
  });

  const exportFn = () => {
    const blob = new Blob([JSON.stringify(appState.save, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `gravecrown-save-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };
  root.querySelector('#btn-export-save')?.addEventListener('click', exportFn);
  root.querySelector('#btn-export-local')?.addEventListener('click', exportFn);
}
