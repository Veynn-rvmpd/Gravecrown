/**
 * 15 Pociones de combate para GRAVECROWN.
 */

export const POTIONS = [
  { id: 'pocion_sangre', name: 'Vino de Campana', desc: 'Recupera 15 HP al instante.', effect: { heal: 15 } },
  { id: 'pocion_hierro', name: 'Aceite de Temple', desc: 'Otorga 14 de Bloqueo.', effect: { block: 14 } },
  { id: 'pocion_furia', name: 'Aguardiente de Polvora', desc: 'Gana +3 Fuerza este combate.', effect: { strength: 3 } },
  { id: 'pocion_destreza', name: 'Balsamo de Cuero', desc: 'Gana +3 Destreza este combate.', effect: { dexterity: 3 } },
  { id: 'pocion_veneno', name: 'Esencia de Belladona', desc: 'Aplica 8 de Veneno a todos los enemigos.', effect: { poisonAll: 8 } },
  { id: 'pocion_sangrado', name: 'Polvo de Vidrio', desc: 'Aplica 6 de Sangrado e inflige 8 de dano a todos.', effect: { bleedAll: 6, damageAll: 8 } },
  { id: 'pocion_energia', name: 'Sal de Amoniaco', desc: 'Gana +2 Energia y roba 2 cartas.', effect: { energy: 2, draw: 2 } },
  { id: 'pocion_fuego', name: 'Frasco de Alquitran', desc: 'Inflige 22 de dano a todos los enemigos.', effect: { damageAll: 22 } },
  { id: 'pocion_espinas', name: 'Tintura de Zarza', desc: 'Gana +5 de Espinas todo el combate.', effect: { thorns: 5 } },
  { id: 'pocion_armadura', name: 'Plomo Liquido', desc: 'Gana +5 de Armadura todo el combate.', effect: { armor: 5 } },
  { id: 'pocion_debilitante', name: 'Ceniza de Ojo', desc: 'Aplica 3 Vulnerable y 3 Debil a todos.', effect: { vulnerableAll: 3, weakAll: 3 } },
  { id: 'pocion_purga', name: 'Agua de Sacristia', desc: 'Limpia todos tus debuffs y gana 8 Bloqueo.', effect: { cleanseSelf: 99, block: 8 } },
  { id: 'pocion_oro', name: 'Licor Dorado', desc: 'Gana 25 de oro de run al instante.', effect: { gold: 25 } },
  { id: 'pocion_robar', name: 'Extracto de Vigilia', desc: 'Roba 4 cartas ahora mismo.', effect: { draw: 4 } },
  { id: 'pocion_alma', name: 'Incienso de Cripta', desc: 'Invoca 3 Almas (si eres Meiga) o gana +2 Fuerza y +8 Bloqueo.', effect: { spiritOrBuff: true } }
];

export const POTION_MAP = Object.fromEntries(POTIONS.map((p) => [p.id, p]));
