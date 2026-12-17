/**
 * Metaprogresion: arbol del Santuario (retablo SVG), desbloqueos y Ascensiones.
 */

export const SANCTUARY_NODES = [
  {
    id: 'vitality',
    name: 'Sangre Espesa',
    desc: '+4 HP maximos iniciales por nivel.',
    maxLevel: 5,
    baseCost: 15,
    stepCost: 15,
    x: 200,
    y: 260,
    requires: null
  },
  {
    id: 'coinpurse',
    name: 'Bolsa Cosida',
    desc: '+15 de oro inicial por nivel.',
    maxLevel: 4,
    baseCost: 15,
    stepCost: 18,
    x: 90,
    y: 195,
    requires: 'vitality'
  },
  {
    id: 'bounty',
    name: 'Cartas de Campana',
    desc: 'Las recompensas de combate muestran +1 carta adicional (nivel 1).',
    maxLevel: 1,
    baseCost: 45,
    stepCost: 0,
    x: 310,
    y: 195,
    requires: 'vitality'
  },
  {
    id: 'belt',
    name: 'Cinturon de Frascos',
    desc: '+1 ranura maxima de pociones (hasta 4).',
    maxLevel: 2,
    baseCost: 35,
    stepCost: 45,
    x: 90,
    y: 115,
    requires: 'coinpurse'
  },
  {
    id: 'merchantFavor',
    name: 'Salvo-Conducto',
    desc: '5% de descuento permanente en Mercaderes por nivel.',
    maxLevel: 3,
    baseCost: 25,
    stepCost: 25,
    x: 200,
    y: 155,
    requires: 'vitality'
  },
  {
    id: 'relicStart',
    name: 'Herencia de Cripta',
    desc: 'Empiezas cada run con 1 reliquia comun aleatoria.',
    maxLevel: 1,
    baseCost: 75,
    stepCost: 0,
    x: 200,
    y: 65,
    requires: 'merchantFavor'
  },
  {
    id: 'ashHarvest',
    name: 'Recogedor de Hollin',
    desc: '+15% de Ceniza ganada al caer por nivel.',
    maxLevel: 3,
    baseCost: 30,
    stepCost: 30,
    x: 310,
    y: 115,
    requires: 'bounty'
  },
  {
    id: 'unlockCosmetics',
    name: 'Blason de Oro Corrupto',
    desc: 'Desbloquea marcos y titulos de cronica en tu perfil.',
    maxLevel: 3,
    baseCost: 25,
    stepCost: 35,
    x: 330,
    y: 270,
    requires: 'vitality'
  }
];

export const SANCTUARY_COSMETICS = [
  { level: 0, frame: 'iron', title: 'Sin Nombre' },
  { level: 1, frame: 'bone', title: 'Portador de Ceniza' },
  { level: 2, frame: 'blood', title: 'Cronista de Campo' },
  { level: 3, frame: 'gold', title: 'Heredero de Siete Puntas' }
];

export const ASCENSION_MODIFIERS = [
  { level: 1, name: 'Frio en la Puerta', desc: 'Los enemigos tienen +10% HP y +15% Ceniza de recompensa.' },
  { level: 2, name: 'Bolsa Agujereada', desc: 'Empiezas con 20 menos de oro; +30% Ceniza.' },
  { level: 3, name: 'Afijos Tempranos', desc: 'Los enemigos desbloquean afijos 2 pisos antes; +45% Ceniza.' },
  { level: 4, name: 'Sombra de la Corona', desc: 'Empiezas con una Maldicion Peso de Corona en el mazo; +60% Ceniza.' },
  { level: 5, name: 'Cripta Despiadada', desc: 'Las Hogueras curan 20% en lugar de 30%; +80% Ceniza.' }
];

export function getSanctuaryNodeCost(node, currentLevel) {
  if (currentLevel >= node.maxLevel) return null;
  return node.baseCost + currentLevel * node.stepCost;
}

export function isSanctuaryNodeUnlocked(node, sanctuaryState) {
  if (!node.requires) return true;
  return (sanctuaryState[node.requires] || 0) >= 1;
}

export function calculateRunAsh(run, save) {
  const floorPart = run.floor * 2;
  const combatPart = run.kills || 0;
  const elitePart = (run.elites || 0) * 5;
  const guardianPart = (run.guardians || 0) * 20;
  let total = floorPart + combatPart + elitePart + guardianPart;

  const ashLevel = save.sanctuary?.ashHarvest || 0;
  let mult = 1 + ashLevel * 0.15 + (run.ascension || 0) * 0.15;
  if (run.relics?.includes('moneda_siete_puntas')) {
    mult += 0.5;
  }
  return Math.max(2, Math.round(total * mult));
}
