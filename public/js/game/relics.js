/**
 * ~50 Reliquias de GRAVECROWN:
 * - 7 Reliquias iniciales (una por personaje)
 * - 43 Reliquias de botin, tienda, evento y Guardianes
 */

export const RELICS = [
  // Iniciales (7)
  { id: 'gorjal_toledano', name: 'Gorjal de Acero Toledano', tier: 'starter', charId: 'hidalgo', desc: 'Empiezas cada combate con +3 de Bloqueo y +1 Armadura.', effect: { startBlock: 3, startArmor: 1 } },
  { id: 'bolsa_saqueo', name: 'Bolsa de Saqueo', tier: 'starter', charId: 'lansquenete', desc: 'Cada enemigo abatido otorga +6 de oro extra.', effect: { killGold: 6 } },
  { id: 'arco_tejo_tallado', name: 'Arco de Tejo Tallado', tier: 'starter', charId: 'arquero', desc: 'Empiezas cada combate con +2 cargas de Aluvion.', effect: { startVolley: 2 } },
  { id: 'sello_roto_orden', name: 'Sello Roto de la Orden', tier: 'starter', charId: 'templario', desc: 'Cuando pagas HP por una carta, ganas +1 Voto adicional y +2 Bloqueo.', effect: { selfDmgBonusVow: 1, selfDmgBlock: 2 } },
  { id: 'colmillo_fenrir', name: 'Colmillo de Fenrir', tier: 'starter', charId: 'ulfhednar', desc: 'Empiezas cada combate con +2 Frenesi. Al matar recuperas 2 HP.', effect: { startFrenzy: 2, killHeal: 2 } },
  { id: 'hoz_meiga', name: 'Hoz de Meiga', tier: 'starter', charId: 'meiga', desc: 'Empiezas cada combate con 1 Alma invocada y aplicas +1 Veneno extra.', effect: { startSouls: 1, bonusPoison: 1 } },
  { id: 'ala_chamuscada', name: 'Ala Chamuscada', tier: 'starter', charId: 'husar', desc: 'En el turno 1 de cada combate robas +1 carta y ganas +1 Impetu.', effect: { turn1Draw: 1, startMomentum: 1 } },

  // Comunes y Raras (28)
  { id: 'rosario_hueso', name: 'Rosario de Vertebras', tier: 'common', desc: 'Al empezar cada combate ganas +4 de Bloqueo.', effect: { startBlock: 4 } },
  { id: 'polvora_francesa', name: 'Polvora de Metz', tier: 'common', desc: 'Tu primer Ataque de cada combate inflige +4 de dano.', effect: { firstAttackBonus: 4 } },
  { id: 'espuela_oxidada', name: 'Espuela de Hierro', tier: 'common', desc: 'Ganas +1 Fuerza en el turno 1 de cada combate.', effect: { startStrength: 1 } },
  { id: 'vellon_lana', name: 'Capa de Lana Seca', tier: 'common', desc: 'Ganas +1 Destreza al comenzar el combate.', effect: { startDexterity: 1 } },
  { id: 'diente_cuervo', name: 'Pico de Cuervo', tier: 'common', desc: 'Al vencer un combate curas 3 HP.', effect: { postCombatHeal: 3 } },
  { id: 'bula_falsa', name: 'Bula de Indulgencia Falsa', tier: 'common', desc: 'Precios del Mercader reducidos un 15%.', effect: { shopDiscount: 0.15 } },
  { id: 'clavo_feretro', name: 'Clavo de Feretro', tier: 'common', desc: 'Comienzas los combates con +2 de Espinas.', effect: { startThorns: 2 } },
  { id: 'frasco_bilis', name: 'Frasco de Bilis Negra', tier: 'common', desc: 'Aplica 2 Veneno a un enemigo aleatorio al empezar el combate.', effect: { startEnemyPoison: 2 } },
  { id: 'lima_acero', name: 'Lima de Armero', tier: 'common', desc: 'Todas tus cartas con coste 2 o mas infligen +3 dano.', effect: { heavyCardBonus: 3 } },
  { id: 'herradura_rota', name: 'Herradura Partida', tier: 'common', desc: 'Ganas +12 de oro adicional al abrir cofres o vencer combates.', effect: { bonusCombatGold: 12 } },
  { id: 'tintero_plomo', name: 'Tintero de Plomo', tier: 'common', desc: 'Robas +1 carta en el primer turno de combate.', effect: { turn1Draw: 1 } },
  { id: 'cuerda_ahorcado', name: 'Nudo de Ahorcado', tier: 'common', desc: 'Cada vez que exilias una carta, inflige 4 de dano al primer enemigo.', effect: { onExileDamage: 4 } },
  { id: 'caliz_estano', name: 'Caliz de Estano', tier: 'common', desc: '+10 HP maximos al recogerla.', effect: { onPickupMaxHp: 10 } },
  { id: 'piedra_lumbre', name: 'Pedernal de Chispa', tier: 'common', desc: 'Las Hogueras curan un 15% adicional.', effect: { campfireBonus: 0.15 } },
  { id: 'anillo_plaga', name: 'Anillo de los Cuatro Jinetes', tier: 'rare', desc: 'Cada vez que aplicas Sangrado, tambien aplicas 1 de Veneno.', effect: { bleedAddsPoison: 1 } },
  { id: 'relicario_dedo', name: 'Relicario del Dedo Falso', tier: 'rare', desc: 'Al empezar cada combate aplica 1 Vulnerable a todos los enemigos.', effect: { startEnemyVuln: 1 } },
  { id: 'yelmo_abollado', name: 'Yelmo Abollado de Pavia', tier: 'rare', desc: 'Ganas +2 de Armadura al empezar cada combate.', effect: { startArmor: 2 } },
  { id: 'moneda_caronte', name: 'Obolo de Caronte', tier: 'rare', desc: 'Si llegarias a 0 HP por primera vez en la run, sobrevives con 25% HP y se consume.', effect: { reviveOnce: true } },
  { id: 'vela_sebo_humano', name: 'Vela de Sebo', tier: 'rare', desc: 'Tu maximo de energia por turno aumenta en +1 el turno 1 y turno 3.', effect: { oddTurnEnergy: 1 } },
  { id: 'estandarte_negro', name: 'Estandarte de la Compania', tier: 'rare', desc: 'Ganas +2 Fuerza si tienes 3 o menos cartas en la mano al final del turno.', effect: { lowHandStrength: 2 } },
  { id: 'llave_maestra', name: 'Llave de Celda Sellada', tier: 'rare', desc: 'Cada sala de Tesoro otorga +35 de oro extra.', effect: { treasureGold: 35 } },
  { id: 'ampolla_mercurio', name: 'Ampolla de Azogue', tier: 'rare', desc: 'Al usar cualquier pocion ganas +1 Energia y robas 1 carta.', effect: { potionBonus: true } },
  { id: 'corona_espinas_hierro', name: 'Diadema de Hierro', tier: 'rare', desc: 'Ganas +4 de Espinas al empezar el combate.', effect: { startThorns: 4 } },
  { id: 'manual_esgrima', name: 'Tratado de Carranza', tier: 'rare', desc: 'Cada vez que juegas 3 Ataques en un turno, robas 1 carta.', effect: { attack3Draw: 1 } },
  { id: 'cinturon_alquimista', name: 'Tahali de Alquimista', tier: 'rare', desc: 'Aumenta tus ranuras maximas de pocion en +1.', effect: { extraPotionSlot: 1 } },
  { id: 'cruz_teutona', name: 'Cruz Negra del Baltico', tier: 'rare', desc: 'Conservas hasta 6 de Bloqueo al cambiar de turno.', effect: { retainBlock: 6 } },
  { id: 'espejo_ahumado', name: 'Espejo de Plata Negra', tier: 'rare', desc: 'Cada 4 turnos ganas +1 Energia extra.', effect: { every4TurnEnergy: 1 } },
  { id: 'salmo_roto', name: 'Salmo Roto', tier: 'rare', desc: 'Reduce en 1 el dano que te infliges con tus propias cartas.', effect: { selfDmgReduce: 1 } },

  // Guardian / Legendarias (15)
  { id: 'corona_astillada', name: 'Astilla de la Corona', tier: 'boss', desc: '+1 de Energia maxima en todos los turnos. Empiezas cada combate con 1 Maldicion en el mazo.', effect: { maxEnergy: 1, combatCurse: 1 } },
  { id: 'corazon_tarasca', name: 'Escama de La Tarasca', tier: 'boss', desc: 'Empiezas cada combate con +8 Bloqueo y +4 Espinas.', effect: { startBlock: 8, startThorns: 4 } },
  { id: 'ojo_tartalo', name: 'Ojo Seco de Tartalo', tier: 'boss', desc: 'Todos tus Ataques infligen +3 de dano base.', effect: { startStrength: 3 } },
  { id: 'pluma_cronista', name: 'Pluma del Cronista', tier: 'boss', desc: 'Robas +1 carta al comienzo de cada turno (6 en vez de 5).', effect: { drawPerTurn: 1 } },
  { id: 'brujula_armada', name: 'Astrolabio Ahogado', tier: 'boss', desc: '+1 Energia maxima en combate, pero ya no puedes curarte en Hogueras.', effect: { maxEnergy: 1, noCampfireHeal: true } },
  { id: 'campana_peste', name: 'Campanilla de Peste', tier: 'boss', desc: 'Todos los enemigos empiezan con 4 Veneno y 2 Debil.', effect: { startEnemyPoison: 4, startEnemyWeak: 2 } },
  { id: 'anillo_gusanos', name: 'Anillo de la Reina', tier: 'boss', desc: 'Recuperas 6 HP al vencer cada combate.', effect: { postCombatHeal: 6 } },
  { id: 'cetro_oro_hueco', name: 'Cetro del Rey Dorado', tier: 'boss', desc: '+1 Energia maxima. Pierdes 15 de oro al entrar en combates de Elite o Guardian.', effect: { maxEnergy: 1, bossGoldTax: 15 } },
  { id: 'llave_maestre_roto', name: 'Cadena del Gran Maestre', tier: 'boss', desc: 'Empiezas con +2 Fuerza y +2 Destreza en cada combate.', effect: { startStrength: 2, startDexterity: 2 } },
  { id: 'aguila_beresina', name: 'Aguila de Beresina', tier: 'boss', desc: 'Cada vez que juegas 4 cartas en un turno ganas +6 Bloqueo.', effect: { card4Block: 6 } },
  { id: 'rama_aliso', name: 'Rama del Rey de los Alisos', tier: 'boss', desc: 'Cada vez que el enemigo recibe Maldito o Vulnerable, pierde 4 HP.', effect: { debuffBurn: 4 } },
  { id: 'yunque_duque', name: 'Trozo de Yunque del Duque', tier: 'boss', desc: 'Ganas +4 Armadura al empezar cada combate.', effect: { startArmor: 4 } },
  { id: 'cera_eterna', name: 'Mecha de las Mil Velas', tier: 'boss', desc: 'Ganas +1 Energia maxima, pero empiezas el combate con 1 de Sangrado.', effect: { maxEnergy: 1, startSelfBleed: 1 } },
  { id: 'moneda_siete_puntas', name: 'Marco de Siete Puntas', tier: 'boss', desc: 'Ganas +50% de Ceniza al final de la run.', effect: { ashBonusPct: 0.5 } },
  { id: 'reliquia_cronica', name: 'Sello del Cronista Supremo', tier: 'boss', desc: 'Aumenta tu HP maximo en +18 y curas 18 HP al instante.', effect: { onPickupMaxHp: 18 } }
];

export const RELIC_MAP = Object.fromEntries(RELICS.map((r) => [r.id, r]));

export function getDiscoverableRelics(tier = null) {
  return RELICS.filter((r) => r.tier !== 'starter' && (!tier || r.tier === tier));
}
