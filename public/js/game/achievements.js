/**
 * ~25 Logros sombrios (incluyendo logros del Codice y Bestiario).
 */

import { BESTIARY_ENTRIES } from '../data/bestiary.js';

export const ACHIEVEMENTS = [
  { id: 'first_blood', name: 'Primera Sangre', desc: 'Abate a tu primer enemigo en la Torre.', ash: 5 },
  { id: 'first_death', name: 'Polvo al Polvo', desc: 'Cae por primera vez en la Torre.', ash: 8 },
  { id: 'floor_5', name: 'Bajo el Osario', desc: 'Alcanza el Piso 5.', ash: 8 },
  { id: 'floor_10', name: 'Umbral del Primer Guardian', desc: 'Alcanza el Piso 10.', ash: 12 },
  { id: 'floor_20', name: 'Mas Alla de la Cera', desc: 'Alcanza el Piso 20.', ash: 20 },
  { id: 'floor_25', name: 'Digno de Ascension', desc: 'Supera el Piso 25 y desbloquea Ascensiones.', ash: 25 },
  { id: 'floor_40', name: 'Veterano de la Corona', desc: 'Alcanza el Piso 40.', ash: 35 },
  { id: 'floor_50', name: 'Sobre las Nubes', desc: 'Alcanza el Piso 50 y desbloquea el Epilogo.', ash: 50 },
  { id: 'guardian_1', name: 'Matarreyes Menor', desc: 'Derrota a un Guardian de tramo.', ash: 15 },
  { id: 'guardian_5', name: 'Verdugo de Tronos', desc: 'Derrota a 5 Guardianes acumulados.', ash: 25 },
  { id: 'elite_hunter', name: 'Cazador de Elites', desc: 'Derrota a 10 Elites acumulados.', ash: 20 },
  { id: 'all_chars_unlocked', name: 'Todas las Banderas', desc: 'Desbloquea a los 7 personajes jugables.', ash: 25 },
  { id: 'rich_mercenary', name: 'Oro que Pesa', desc: 'Acumula 250 de oro en una misma run.', ash: 10 },
  { id: 'sanctuary_patron', name: 'Mecena del Retablo', desc: 'Mejora 5 niveles en el Santuario.', ash: 15 },
  { id: 'ascended', name: 'Juramento Cruel', desc: 'Inicia y supera el piso 5 en Ascension 1+.', ash: 20 },
  { id: 'thin_deck', name: 'Acero Puro', desc: 'Vence a un Guardian con 12 cartas o menos.', ash: 20 },
  { id: 'poison_master', name: 'Boticario de la Compana', desc: 'Aplica 20+ de Veneno en un solo enemigo.', ash: 12 },
  { id: 'iron_wall', name: 'Muralla de Toledo', desc: 'Acumula 40+ de Bloqueo en un solo turno.', ash: 12 },
  { id: 'tutorial_done', name: 'Instruido por el Cronista', desc: 'Completa el tutorial interactivo.', ash: 10 },
  { id: 'estudioso', name: 'Estudioso', desc: 'Descubre 15 enemigos en el Bestiario.', ash: 15 },
  { id: 'cronista_menor', name: 'Cronista Menor', desc: 'Desbloquea 8 capitulos de la Cronica.', ash: 18 },
  { id: 'cronica_completa', name: 'Archivero de la Torre', desc: 'Desbloquea todos los capitulos de la Cronica.', ash: 40 },
  { id: 'bestiario_completo', name: 'Bestiario Completo', desc: 'Avista o estudia a los 45 enemigos del Bestiario.', ash: 60 },
  { id: 'collector_cards', name: 'Maestro de Naipes', desc: 'Registra 50 cartas distintas en el Codice.', ash: 20 },
  { id: 'collector_relics', name: 'Saqueador de Reliquias', desc: 'Registra 20 reliquias distintas en el Codice.', ash: 20 }
];

export const ACHIEVEMENT_MAP = Object.fromEntries(ACHIEVEMENTS.map((a) => [a.id, a]));

export function evaluateAchievements(save, runContext = null) {
  const unlockedNow = [];
  const has = new Set(save.achievements || []);

  const grant = (id) => {
    if (!has.has(id) && ACHIEVEMENT_MAP[id]) {
      has.add(id);
      unlockedNow.push(ACHIEVEMENT_MAP[id]);
      save.ash = (save.ash || 0) + ACHIEVEMENT_MAP[id].ash;
    }
  };

  if ((save.totalKills || 0) >= 1) grant('first_blood');
  if ((save.totalRuns || 0) >= 1) grant('first_death');
  if ((save.maxFloor || 0) >= 5) grant('floor_5');
  if ((save.maxFloor || 0) >= 10) grant('floor_10');
  if ((save.maxFloor || 0) >= 20) grant('floor_20');
  if ((save.maxFloor || 0) >= 25) grant('floor_25');
  if ((save.maxFloor || 0) >= 40) grant('floor_40');
  if ((save.maxFloor || 0) >= 50) grant('floor_50');
  if ((save.totalGuardians || 0) >= 1) grant('guardian_1');
  if ((save.totalGuardians || 0) >= 5) grant('guardian_5');
  if ((save.totalElites || 0) >= 10) grant('elite_hunter');
  if ((save.unlockedChars?.length || 0) >= 7) grant('all_chars_unlocked');
  if (save.tutorialCompleted) grant('tutorial_done');

  const sancTotal = Object.values(save.sanctuary || {}).reduce((a, b) => a + (b || 0), 0);
  if (sancTotal >= 5) grant('sanctuary_patron');

  const seenCount = save.codex?.bestiarySeen?.length || 0;
  if (seenCount >= 15) grant('estudioso');
  if (seenCount >= BESTIARY_ENTRIES.length) grant('bestiario_completo');

  const loreCount = save.codex?.loreUnlocked?.length || 0;
  if (loreCount >= 8) grant('cronista_menor');
  if (loreCount >= 15) grant('cronica_completa');

  if ((save.codex?.cardsSeen?.length || 0) >= 50) grant('collector_cards');
  if ((save.codex?.relicsSeen?.length || 0) >= 20) grant('collector_relics');

  if (runContext) {
    if ((runContext.gold || 0) >= 250) grant('rich_mercenary');
    if ((runContext.ascension || 0) >= 1 && (runContext.floor || 0) >= 5) grant('ascended');
    if (runContext.justBeatGuardian && (runContext.deck?.length || 99) <= 12) grant('thin_deck');
    if (runContext.maxPoisonApplied >= 20) grant('poison_master');
    if (runContext.maxBlockReached >= 40) grant('iron_wall');
  }

  save.achievements = Array.from(has);
  return unlockedNow;
}
