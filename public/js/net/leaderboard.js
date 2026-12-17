/**
 * Comunicacion del leaderboard global con respaldo local offline.
 */

import { apiRequest } from './api.js';
import { appState, notifyStateChange } from '../engine/state.js';
import { loadLocalScores, saveLocalScore } from '../engine/save.js';

export function computeLocalScorePreview(stats) {
  const base =
    stats.floor * 100 +
    stats.kills * 10 +
    stats.elites * 50 +
    stats.guardians * 500 +
    Math.min(stats.gold, 5000) +
    (stats.ascension || 0) * 250;
  const penalty = Math.max(0, (stats.turns || stats.floor) - stats.floor * 8) * 2;
  return Math.max(0, base - penalty);
}

export async function submitScore(payload) {
  const localEntry = {
    id: `local-${Date.now()}`,
    username: appState.user ? appState.user.username : payload.username,
    charId: payload.charId,
    seed: payload.seed,
    maxFloor: payload.floor,
    score: computeLocalScorePreview(payload),
    ascension: payload.ascension || 0,
    kills: payload.kills,
    elites: payload.elites,
    guardians: payload.guardians,
    cause: payload.cause,
    verified: Boolean(appState.user),
    createdAt: Date.now()
  };
  saveLocalScore(localEntry);

  try {
    const res = await apiRequest('/api/score', {
      method: 'POST',
      token: appState.token || null,
      body: payload
    });
    appState.online = true;
    return { mode: 'online', entry: res.entry, rank: res.rank };
  } catch (err) {
    if (err.offline || err.status === 503) {
      appState.online = false;
      notifyStateChange('network');
      const local = loadLocalScores();
      const rank = local.findIndex((s) => s.seed === localEntry.seed && s.username === localEntry.username) + 1;
      return { mode: 'offline', entry: localEntry, rank: rank || 1 };
    }
    throw err;
  }
}

export async function fetchLeaderboard({ charId = '', week = false, mine = false } = {}) {
  const params = new URLSearchParams();
  if (charId) params.set('char', charId);
  if (week) params.set('week', '1');
  if (mine) params.set('mine', '1');

  try {
    const res = await apiRequest(`/api/leaderboard?${params.toString()}`, {
      token: appState.token || null
    });
    appState.online = true;
    return { mode: 'online', entries: res.entries || [] };
  } catch (err) {
    if (err.offline) {
      appState.online = false;
      notifyStateChange('network');
    }
    let list = loadLocalScores();
    if (charId) list = list.filter((e) => e.charId === charId);
    if (week) {
      const cutoff = Date.now() - 7 * 24 * 60 * 60 * 1000;
      list = list.filter((e) => e.createdAt >= cutoff);
    }
    if (mine && appState.user) {
      list = list.filter((e) => e.username === appState.user.username);
    }
    return {
      mode: 'offline',
      entries: list.slice(0, 100).map((e, i) => ({ ...e, rank: i + 1 }))
    };
  }
}
