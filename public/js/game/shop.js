/**
 * Generacion de tienda del Mercader y calculo de precios con descuentos.
 */

import { getRewardPoolForChar } from './cards.js';
import { getDiscoverableRelics } from './relics.js';
import { POTIONS } from './potions.js';

export function getShopDiscount(run) {
  let discount = (run.meta?.merchantFavor || 0) * 0.05;
  if (run.relics.includes('bula_falsa')) discount += 0.15;
  return Math.min(0.45, discount);
}

export function priceWithDiscount(basePrice, discount) {
  return Math.max(5, Math.round(basePrice * (1 - discount)));
}

export function generateShopStock(run, rng) {
  const discount = getShopDiscount(run);
  const pool = getRewardPoolForChar(run.charId);
  const pickedCards = rng.shuffle(pool).slice(0, 5).map((card) => {
    const base = card.rarity === 'legendary' ? 115 : card.rarity === 'rare' ? 75 : card.rarity === 'neutral' ? 50 : 42;
    return {
      kind: 'card',
      id: card.id,
      price: priceWithDiscount(base + rng.int(-5, 8), discount),
      sold: false
    };
  });

  const availRelics = getDiscoverableRelics().filter((r) => !run.relics.includes(r.id) && r.tier !== 'boss');
  const pickedRelics = rng.shuffle(availRelics).slice(0, 2).map((relic) => {
    const base = relic.tier === 'rare' ? 155 : 105;
    return {
      kind: 'relic',
      id: relic.id,
      price: priceWithDiscount(base + rng.int(-10, 12), discount),
      sold: false
    };
  });

  const pickedPotions = rng.shuffle(POTIONS).slice(0, 2).map((pot) => ({
    kind: 'potion',
    id: pot.id,
    price: priceWithDiscount(42 + rng.int(-4, 8), discount),
    sold: false
  }));

  const removeBase = 55 + (run.shopRemovals || 0) * 25;

  return {
    cards: pickedCards,
    relics: pickedRelics,
    potions: pickedPotions,
    removePrice: priceWithDiscount(removeBase, discount),
    removedThisShop: false
  };
}
