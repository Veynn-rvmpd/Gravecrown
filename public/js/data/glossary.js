/**
 * Fuente unica de verdad para estados, palabras clave y terminos tacticos.
 * Alimenta tanto los tooltips de combate como la pestana Glosario del Codice.
 */

export const GLOSSARY_ENTRIES = {
  // Estados de combate
  strength: {
    id: 'strength',
    category: 'status',
    name: 'Fuerza',
    short: 'Aumenta el dano de tus ataques.',
    detail: 'Cada acumulacion suma +1 de dano plano a cada golpe de Ataque.',
    example: 'Ejemplo: Estocada (6) con Fuerza 3 inflige 9 de dano.',
    icon: 'strength'
  },
  dexterity: {
    id: 'dexterity',
    category: 'status',
    name: 'Destreza',
    short: 'Aumenta el bloqueo obtenido por cartas.',
    detail: 'Cada acumulacion suma +1 de bloqueo adicional al jugar cartas defensivas.',
    example: 'Ejemplo: Rodela (5) con Destreza 2 otorga 7 de bloqueo.',
    icon: 'dexterity'
  },
  vulnerable: {
    id: 'vulnerable',
    category: 'status',
    name: 'Vulnerable',
    short: 'Recibe un 50% mas de dano de Ataques.',
    detail: 'Dura un numero determinado de turnos y baja 1 al final de cada turno.',
    example: 'Ejemplo: Un golpe de 10 sobre un objetivo Vulnerable inflige 15.',
    icon: 'vulnerable'
  },
  weak: {
    id: 'weak',
    category: 'status',
    name: 'Debil',
    short: 'Inflige un 25% menos de dano con Ataques.',
    detail: 'Reduce el dano saliente de Ataques redondeando hacia abajo. Baja 1 por turno.',
    example: 'Ejemplo: Un ataque enemigo de 12 con Debil inflige 9.',
    icon: 'weak'
  },
  poison: {
    id: 'poison',
    category: 'status',
    name: 'Veneno',
    short: 'Causa dano al inicio de su turno e ignora bloqueo.',
    detail: 'Inflige dano igual a las cargas al comienzo del turno del afectado y se reduce en 1.',
    example: 'Ejemplo: Veneno 6 quita 6 HP directos antes de que actue y pasa a 5.',
    icon: 'poison'
  },
  bleed: {
    id: 'bleed',
    category: 'status',
    name: 'Sangrado',
    short: 'Pierde HP tras realizar un ataque.',
    detail: 'Cada vez que el portador ejecuta un ataque pierde HP igual al Sangrado, y luego baja en 1.',
    example: 'Ejemplo: Un enemigo con Sangrado 4 pierde 4 HP al golpearte.',
    icon: 'bleed'
  },
  armor: {
    id: 'armor',
    category: 'status',
    name: 'Armadura',
    short: 'Otorga bloqueo fijo al final de cada turno.',
    detail: 'A diferencia del bloqueo temporal, la Armadura persiste y refresca defensa cada ronda.',
    example: 'Ejemplo: Armadura 4 concede 4 de bloqueo automatico antes del turno enemigo.',
    icon: 'armor'
  },
  thorns: {
    id: 'thorns',
    category: 'status',
    name: 'Espinas',
    short: 'Devuelve dano a quien te ataque.',
    detail: 'Cada golpe recibido inflige al atacante tanto dano como cargas de Espinas poseas.',
    example: 'Ejemplo: Con Espinas 3, un golpe multiple de 3 impactos devuelve 9 de dano.',
    icon: 'thorns'
  },
  ritual: {
    id: 'ritual',
    category: 'status',
    name: 'Ritual',
    short: 'Gana Fuerza al terminar el turno.',
    detail: 'Convierte la espera en sentencia: suma acumulaciones de Fuerza cada ronda.',
    example: 'Ejemplo: Ritual 2 otorga +2 de Fuerza al cerrar cada turno.',
    icon: 'ritual'
  },
  cursed: {
    id: 'cursed',
    category: 'status',
    name: 'Maldito',
    short: 'Aumenta el dano recibido de toda fuente en 25%.',
    detail: 'Marca impia que empeora hemorragias, venenos y golpes fisicos durante su duracion.',
    example: 'Ejemplo: Maldito 2 acelera tu caida frente a afijos y guardianes.',
    icon: 'cursed'
  },
  vow: {
    id: 'vow',
    category: 'status',
    name: 'Voto',
    short: 'Juramento activo del Templario que potencia absoluciones.',
    detail: 'Acumula fe quebrada al pagar HP propio; ciertas cartas consumen Voto para curar o castigar.',
    example: 'Ejemplo: 3 cargas de Voto multiplican la curacion de Absolucion.',
    icon: 'vow'
  },
  frenzy: {
    id: 'frenzy',
    category: 'status',
    name: 'Frenesi',
    short: 'Multiplica el dano cuando falta sangre.',
    detail: 'Cada carga suma dano adicional proporcional a la vida perdida en combate.',
    example: 'Ejemplo: Al 50% de HP con Frenesi 4, tus hachazos parten escudos.',
    icon: 'frenzy'
  },

  // Palabras clave de cartas
  exile: {
    id: 'exile',
    category: 'keyword',
    name: 'Exiliar',
    short: 'La carta sale de este combate al jugarse.',
    detail: 'No va al descarte; se aparta a la pila de Exilio hasta que acabe la pelea.',
    example: 'Ejemplo: Sirve para quemar maldiciones o efectos unicos muy potentes.',
    icon: 'cursed'
  },
  retain: {
    id: 'retain',
    category: 'keyword',
    name: 'Retener',
    short: 'Permanece en tu mano al terminar el turno.',
    detail: 'No se descarta cuando pasas turno, permitiendote guardar bloqueos o remates.',
    example: 'Ejemplo: Guarda Ultima Guardia para el turno de golpe letal del Guardian.',
    icon: 'armor'
  },
  innate: {
    id: 'innate',
    category: 'keyword',
    name: 'Innata',
    short: 'Siempre aparece en tu mano inicial del turno 1.',
    detail: 'Garantiza apertura estable al comienzo de cada combate.',
    example: 'Ejemplo: Hilera de Estacas Innata protege tu primer turno de carga.',
    icon: 'dexterity'
  },
  ethereal: {
    id: 'ethereal',
    category: 'keyword',
    name: 'Eterea',
    short: 'Si sigue en mano al fin del turno, se exilia.',
    detail: 'Si no la usas en el turno que la robas, se desvanece del combate.',
    example: 'Ejemplo: Algunas visiones y maldiciones etereas desaparecen si las ignoras.',
    icon: 'ritual'
  },
  exhaust: {
    id: 'exhaust',
    category: 'keyword',
    name: 'Agotar',
    short: 'Consume la carta tras usarla o descarta una aleatoria.',
    detail: 'Algunas tecnicas agotan otra carta de tu mano para acelerar el ciclado del mazo.',
    example: 'Ejemplo: Agotar cartas debiles deja un mazo rapido en combates largos.',
    icon: 'bleed'
  },

  // Conceptos basicos
  block: {
    id: 'block',
    category: 'concept',
    name: 'Bloqueo',
    short: 'Escudo temporal que absorbe dano hasta tu proximo turno.',
    detail: 'Se consume antes que tus puntos de vida y se reinicia a 0 al empezar tu turno (salvo efectos como Temple).',
    example: 'Ejemplo: Si tienes 10 de bloqueo y te golpean por 14, solo pierdes 4 HP.',
    icon: 'block'
  },
  intent: {
    id: 'intent',
    category: 'concept',
    name: 'Intent',
    short: 'Anuncio de la accion enemiga en su turno.',
    detail: 'Muestra si el enemigo atacara, bloqueara, lanzara maldiciones o se fortalecera.',
    example: 'Ejemplo: Espada + 14 significa que planea golpearte por 14 este turno.',
    icon: 'strength'
  }
};

export const GLOSSARY_LIST = Object.values(GLOSSARY_ENTRIES);

export function findGlossaryTerm(id) {
  return GLOSSARY_ENTRIES[id] || null;
}

export function renderGlossaryTooltipHtml(id) {
  const g = findGlossaryTerm(id);
  if (!g) return '';
  return `<div class="gc-tooltip-item"><strong>${g.name}:</strong> ${g.short}</div>`;
}
