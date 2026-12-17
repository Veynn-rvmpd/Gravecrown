/**
 * Operaciones de cuenta, sincronizacion en la nube y migracion local->nube.
 */

import { apiRequest } from './api.js';
import { appState, notifyStateChange, pushToast } from '../engine/state.js';
import {
  saveToken,
  writeLocalSave,
  mergeCloudAndLocalSave,
  createDefaultSave
} from '../engine/save.js';

export async function registerAccount(username, password, migrateLocal = true) {
  const res = await apiRequest('/api/register', {
    method: 'POST',
    body: { username, password }
  });
  appState.token = res.token;
  appState.user = res.user;
  appState.online = true;
  saveToken(res.token);

  if (migrateLocal) {
    await pushCloudSave(appState.save);
  } else {
    appState.save = writeLocalSave({
      ...createDefaultSave(),
      settings: appState.save.settings
    });
    await pushCloudSave(appState.save);
  }

  notifyStateChange('auth');
  return res.user;
}

export async function loginAccount(username, password, mergeStrategy = 'merge') {
  const res = await apiRequest('/api/login', {
    method: 'POST',
    body: { username, password }
  });
  appState.token = res.token;
  appState.user = res.user;
  appState.online = true;
  saveToken(res.token);

  await syncSaveAfterAuth(mergeStrategy);
  notifyStateChange('auth');
  return res.user;
}

export async function syncSaveAfterAuth(strategy = 'merge') {
  if (!appState.token) return null;
  try {
    const cloudRes = await apiRequest('/api/save', { token: appState.token });
    const cloudSave = cloudRes.save;
    if (!cloudSave) {
      await pushCloudSave(appState.save);
      return appState.save;
    }

    if (strategy === 'cloud') {
      appState.save = writeLocalSave(cloudSave);
    } else if (strategy === 'local') {
      await pushCloudSave(appState.save);
    } else {
      appState.save = writeLocalSave(mergeCloudAndLocalSave(appState.save, cloudSave));
      await pushCloudSave(appState.save);
    }
    notifyStateChange('save');
    return appState.save;
  } catch (err) {
    if (err.offline) {
      appState.online = false;
      notifyStateChange('network');
    }
    throw err;
  }
}

export async function restoreSessionFromToken() {
  if (!appState.token) return null;
  try {
    const cloudRes = await apiRequest('/api/save', { token: appState.token });
    const parts = appState.token.split('.');
    const b64 = (parts[0] || '').replace(/-/g, '+').replace(/_/g, '/');
    const pad = b64.length % 4 === 0 ? '' : '='.repeat(4 - (b64.length % 4));
    const payload = JSON.parse(atob(b64 + pad));
    appState.user = { id: payload.uid, username: payload.u };
    appState.online = true;
    if (cloudRes.save) {
      appState.save = writeLocalSave(mergeCloudAndLocalSave(appState.save, cloudRes.save));
    }
    notifyStateChange('auth');
    return appState.user;
  } catch (err) {
    if (err.status === 401) {
      logoutAccount(false);
      return null;
    }
    if (err.offline) {
      appState.online = false;
      notifyStateChange('network');
    }
    return null;
  }
}

export async function pushCloudSave(saveData) {
  if (!appState.token) return null;
  try {
    const res = await apiRequest('/api/save', {
      method: 'PUT',
      token: appState.token,
      body: saveData
    });
    appState.online = true;
    return res;
  } catch (err) {
    if (err.offline) {
      appState.online = false;
      notifyStateChange('network');
    }
    throw err;
  }
}

export function logoutAccount(showMsg = true) {
  appState.token = null;
  appState.user = null;
  saveToken(null);
  notifyStateChange('auth');
  if (showMsg) {
    pushToast('Sesion cerrada', 'Continuas como errante sin juramento.');
  }
}

export async function deleteAccount(password, confirm) {
  if (!appState.token) throw new Error('No hay sesion activa');
  await apiRequest('/api/account', {
    method: 'DELETE',
    token: appState.token,
    body: { password, confirm }
  });
  logoutAccount(false);
}
