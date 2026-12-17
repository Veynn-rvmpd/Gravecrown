/**
 * RNG determinista Mulberry32 y utilidades de derivacion por semilla y piso.
 */

export function hashString(str) {
  let h = 2166136261 >>> 0;
  const s = String(str ?? 'gravecrown');
  for (let i = 0; i < s.length; i += 1) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function mulberry32(seed) {
  let a = (typeof seed === 'number' ? seed : hashString(seed)) >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function createSeededRng(seedStr, floorIndex = 0, channel = 'main') {
  const mixed = `${seedStr}::f${floorIndex}::${channel}`;
  const rand = mulberry32(hashString(mixed));
  return {
    next: rand,
    int(min, max) {
      return min + Math.floor(rand() * (max - min + 1));
    },
    pick(arr) {
      if (!arr || arr.length === 0) return null;
      return arr[Math.floor(rand() * arr.length)];
    },
    shuffle(arr) {
      const copy = arr.slice();
      for (let i = copy.length - 1; i > 0; i -= 1) {
        const j = Math.floor(rand() * (i + 1));
        const tmp = copy[i];
        copy[i] = copy[j];
        copy[j] = tmp;
      }
      return copy;
    },
    weighted(items) {
      const total = items.reduce((acc, it) => acc + Math.max(0, it.weight || 0), 0);
      if (total <= 0) return items[0]?.value ?? null;
      let roll = rand() * total;
      for (const it of items) {
        roll -= Math.max(0, it.weight || 0);
        if (roll <= 0) return it.value;
      }
      return items[items.length - 1]?.value ?? null;
    }
  };
}

export function generateSeedString() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let out = 'GC-';
  for (let i = 0; i < 8; i += 1) {
    out += chars[Math.floor(Math.random() * chars.length)];
  }
  return out;
}
