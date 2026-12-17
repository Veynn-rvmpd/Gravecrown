/**
 * Estado global reactivo ligero de la aplicacion.
 */

import { loadLocalSave, writeLocalSave, loadToken } from './save.js';

export const appState = {
  screen: 'menu',
  previousScreen: 'menu',
  save: loadLocalSave(),
  user: null,
  token: loadToken(),
  online: true,
  serverEngine: 'desconocido',
  selectedCharId: 'hidalgo',
  selectedAscension: 0,
  run: null,
  combat: null,
  notifications: [],
  listeners: new Set()
};

export function subscribe(fn) {
  appState.listeners.add(fn);
  return () => appState.listeners.delete(fn);
}

export function notifyStateChange(reason = 'update') {
  for (const fn of appState.listeners) {
    try {
      fn(appState, reason);
    } catch (err) {
      console.error('[STATE]', err);
    }
  }
}

export function persistSave(syncCloudFn = null) {
  appState.save = writeLocalSave(appState.save);
  notifyStateChange('save');
  if (typeof syncCloudFn === 'function' && appState.token && appState.online) {
    syncCloudFn(appState.save).catch(() => {});
  }
}

export function pushToast(title, body = '', kind = 'info') {
  const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
  const toast = { id, title, body, kind };
  appState.notifications.push(toast);
  notifyStateChange('toast');
  setTimeout(() => {
    appState.notifications = appState.notifications.filter((t) => t.id !== id);
    notifyStateChange('toast');
  }, 4600);
}
