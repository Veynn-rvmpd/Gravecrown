/**
 * Biblioteca de ilustraciones e iconos SVG grabados para GRAVECROWN.
 * Regla estricta: cero emojis en toda la aplicacion.
 */

export function svgCrownLogo(className = 'gc-crown-svg') {
  return `<svg class="${className}" viewBox="0 0 220 120" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <defs>
      <linearGradient id="gcGold" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#d4af52"/>
        <stop offset="55%" stop-color="#9e7a26"/>
        <stop offset="100%" stop-color="#4e3810"/>
      </linearGradient>
      <linearGradient id="gcBlood" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#a8181f"/>
        <stop offset="100%" stop-color="#430608"/>
      </linearGradient>
    </defs>
    <path d="M26 84 L16 32 L58 58 L84 18 L108 50 L124 26 L138 54 L168 22 L198 44 L188 84 Z"
      fill="url(#gcGold)" stroke="#1a1410" stroke-width="2.5" stroke-linejoin="round"/>
    <path d="M108 50 L114 34 L119 52 L114 68 Z" fill="#0b0a0c"/>
    <path d="M24 84 H190 L185 97 H30 Z" fill="#6a521b" stroke="#1a1410" stroke-width="2"/>
    <circle cx="58" cy="70" r="5" fill="url(#gcBlood)" stroke="#1a1410" stroke-width="1.5"/>
    <circle cx="110" cy="68" r="6.5" fill="url(#gcBlood)" stroke="#1a1410" stroke-width="1.5"/>
    <circle cx="162" cy="70" r="5" fill="url(#gcBlood)" stroke="#1a1410" stroke-width="1.5"/>
    <path class="crown-drip" d="M110 75 C113 84 114 96 110 107 C106 96 107 84 110 75 Z" fill="url(#gcBlood)"/>
    <path class="crown-drip crown-drip-2" d="M58 76 C60 85 61 95 58 103 C55 95 56 85 58 76 Z" fill="url(#gcBlood)"/>
    <path d="M150 28 L156 14 L163 24" stroke="#a8842c" stroke-width="2" stroke-linecap="round"/>
    <path d="M72 44 L78 58 M146 42 L139 58" stroke="#1a1410" stroke-width="1.8"/>
  </svg>`;
}

export function svgTowerBackdrop() {
  return `<svg class="gc-tower-svg" viewBox="0 0 360 520" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <path d="M135 520 L145 340 L132 330 L142 210 L130 200 L144 90 L158 35 L170 65 L180 12 L192 60 L205 32 L218 92 L230 200 L218 210 L228 330 L215 340 L225 520 Z"
      fill="#100e13" stroke="#2a242c" stroke-width="1.5"/>
    <path d="M152 520 L158 360 L166 220 L172 95" stroke="#1d1820" stroke-width="1.2"/>
    <path d="M206 520 L200 360 L194 220 L188 95" stroke="#1d1820" stroke-width="1.2"/>
    <rect x="172" y="132" width="16" height="28" rx="8" fill="#4f0d12" opacity="0.8"/>
    <rect x="174" y="254" width="12" height="22" rx="6" fill="#6f4f18" opacity="0.65"/>
    <rect x="171" y="388" width="18" height="32" rx="9" fill="#3a0a0e" opacity="0.7"/>
    <path d="M90 520 L118 420 L136 440 L142 520 Z" fill="#0d0b0f"/>
    <path d="M270 520 L242 420 L224 440 L218 520 Z" fill="#0d0b0f"/>
  </svg>`;
}

export function svgNodeIcon(type, size = 28) {
  const s = size;
  const wrap = (inner) => `<svg width="${s}" height="${s}" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${inner}</svg>`;
  switch (type) {
    case 'combat':
      return wrap(`
        <path d="M7 25 L23 9 M20 7 L25 12 M6 22 L10 26" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>
        <path d="M25 25 L9 9 M12 7 L7 12 M26 22 L22 26" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>
      `);
    case 'elite':
      return wrap(`
        <path d="M8 7 C5 10 5 14 8 15 M24 7 C27 10 27 14 24 15" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
        <path d="M10 13 C10 8 22 8 22 13 V21 L19 23 V27 H13 V23 L10 21 Z" stroke="currentColor" stroke-width="2" fill="rgba(122,15,20,0.35)"/>
        <circle cx="13.5" cy="16" r="1.6" fill="currentColor"/><circle cx="18.5" cy="16" r="1.6" fill="currentColor"/>
      `);
    case 'campfire':
      return wrap(`
        <path d="M16 4 C19 9 23 13 22 19 C21.5 23 19 25 16 25 C13 25 10.5 23 10 19 C9.5 14 13 11 16 4 Z" stroke="currentColor" stroke-width="2" fill="rgba(168,132,44,0.28)"/>
        <path d="M16 13 C17.5 16 18.5 18 18 20.5 C17.5 22 16.8 23 16 23 C15.2 23 14.5 22 14 20.5 C13.5 18 14.5 16 16 13 Z" fill="currentColor"/>
        <path d="M7 27 L25 25 M7 25 L25 27" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
      `);
    case 'event':
      return wrap(`
        <path d="M11 11 C11 7 21 7 21 12 C21 15 16 16 16 20" stroke="currentColor" stroke-width="2.3" stroke-linecap="round"/>
        <path d="M13 15 L19 13" stroke="#0b0a0c" stroke-width="2"/>
        <circle cx="16" cy="25.5" r="2" fill="currentColor"/>
      `);
    case 'shop':
      return wrap(`
        <path d="M12 9 L10 6 H22 L20 9" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>
        <path d="M11 10 C8 14 7 23 11 26 H21 C25 23 24 14 21 10 Z" stroke="currentColor" stroke-width="2" fill="rgba(168,132,44,0.24)"/>
        <circle cx="16" cy="18" r="3" stroke="currentColor" stroke-width="1.8"/>
      `);
    case 'treasure':
      return wrap(`
        <rect x="6" y="11" width="20" height="15" rx="2" stroke="currentColor" stroke-width="2" fill="rgba(168,132,44,0.2)"/>
        <path d="M6 17 H26 M16 14 V20" stroke="currentColor" stroke-width="2"/>
        <circle cx="16" cy="17" r="2.2" fill="currentColor"/>
      `);
    case 'altar':
      return wrap(`
        <path d="M9 7 H23 L19 16 C18.5 18 13.5 18 13 16 Z" stroke="currentColor" stroke-width="2" fill="rgba(122,15,20,0.4)"/>
        <path d="M16 18 V25 M11 26 H21" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>
        <path d="M14 11 H18 M16 9 V13" stroke="currentColor" stroke-width="1.5"/>
      `);
    case 'sealed':
      return wrap(`
        <rect x="8" y="14" width="16" height="13" rx="2" stroke="currentColor" stroke-width="2" fill="rgba(63,90,58,0.25)"/>
        <path d="M11 14 V10 C11 6.5 21 6.5 21 10 V14" stroke="currentColor" stroke-width="2"/>
        <path d="M7 9 L25 27 M25 9 L7 27" stroke="currentColor" stroke-width="1.4" opacity="0.65"/>
      `);
    case 'guardian':
      return wrap(`
        <path d="M5 24 L4 10 L11 16 L16 6 L21 16 L28 10 L27 24 Z" stroke="currentColor" stroke-width="2" fill="rgba(122,15,20,0.45)" stroke-linejoin="round"/>
        <circle cx="16" cy="18" r="2.2" fill="currentColor"/>
      `);
    default:
      return wrap(`<circle cx="16" cy="16" r="9" stroke="currentColor" stroke-width="2"/>`);
  }
}

export function svgCharCrest(charId, size = 48) {
  const s = size;
  const shield = (bg, accent, emblem) => `<svg width="${s}" height="${s}" viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <path d="M8 7 H40 V24 C40 35 24 43 24 43 C24 43 8 35 8 24 Z" fill="${bg}" stroke="${accent}" stroke-width="2.2"/>
    <path d="M12 11 H36 V23 C36 31.5 24 38.5 24 38.5 C24 38.5 12 31.5 12 23 Z" stroke="${accent}" stroke-width="0.9" opacity="0.45"/>
    ${emblem}
  </svg>`;

  switch (charId) {
    case 'hidalgo':
      return shield('#2c0c10', '#c8a248', `
        <path d="M24 12 V34 M17 19 H31 M20 15 L24 12 L28 15" stroke="#e5c876" stroke-width="2.2" stroke-linecap="round"/>
        <circle cx="24" cy="24" r="3.5" stroke="#c8a248" stroke-width="1.6"/>
      `);
    case 'lansquenete':
      return shield('#1c1917', '#b58d34', `
        <path d="M15 33 L33 13 M18 13 L30 33" stroke="#d8cfc0" stroke-width="2.3" stroke-linecap="round"/>
        <path d="M21 28 L27 28" stroke="#b58d34" stroke-width="2.5"/>
      `);
    case 'arquero':
      return shield('#132219', '#9ab88a', `
        <path d="M19 12 C28 17 28 31 19 36" stroke="#c8b07b" stroke-width="2.4" fill="none"/>
        <path d="M19 12 V36" stroke="#8a857b" stroke-width="1.1"/>
        <path d="M14 24 H34 M30 21 L34 24 L30 27" stroke="#d8cfc0" stroke-width="2" stroke-linecap="round"/>
      `);
    case 'templario':
      return shield('#241d22', '#b83238', `
        <path d="M24 13 V33 M15 22 H33" stroke="#d43f46" stroke-width="4" stroke-linecap="square"/>
        <path d="M24 15 V31 M17 22 H31" stroke="#e6d6c3" stroke-width="1.2"/>
      `);
    case 'ulfhednar':
      return shield('#1a1f26', '#8ea9c4', `
        <path d="M15 29 L18 15 L24 20 L30 15 L33 29 L24 35 Z" stroke="#c8d6e5" stroke-width="2" fill="rgba(142,169,196,0.2)"/>
        <circle cx="20.5" cy="24" r="1.4" fill="#c8d6e5"/><circle cx="27.5" cy="24" r="1.4" fill="#c8d6e5"/>
      `);
    case 'meiga':
      return shield('#1a2216', '#79a86d', `
        <path d="M28 13 C18 13 15 24 20 33" stroke="#9ec48e" stroke-width="2.4" stroke-linecap="round"/>
        <path d="M20 33 L26 26" stroke="#7d6440" stroke-width="2.2" stroke-linecap="round"/>
        <circle cx="27" cy="21" r="2.2" fill="#9ec48e"/>
      `);
    case 'husar':
      return shield('#2c1317', '#d1a854', `
        <path d="M17 32 C17 20 23 14 33 13 C28 18 26 23 26 32" stroke="#e2cca0" stroke-width="2" fill="rgba(209,168,84,0.18)"/>
        <path d="M20 20 L30 17 M20 24 L29 22 M20 28 L27 27" stroke="#e2cca0" stroke-width="1.5"/>
      `);
    default:
      return shield('#1a181c', '#8f887d', `<circle cx="24" cy="24" r="6" stroke="#8f887d" stroke-width="2"/>`);
  }
}

export function svgCardGlyph(type, charId = '') {
  const stroke = type === 'attack' ? '#c93b42' : type === 'defense' ? '#7b99b5' : type === 'power' ? '#c8a248' : type === 'curse' ? '#8c4c9e' : '#79a86d';
  const shapes = {
    attack: `<path d="M14 46 L46 14 M38 12 L48 12 L48 22 M12 40 L20 48" stroke="${stroke}" stroke-width="3.2" stroke-linecap="round"/><path d="M20 24 L36 40" stroke="${stroke}" stroke-width="1.8" opacity="0.5"/>`,
    defense: `<path d="M14 14 H46 V30 C46 42 30 50 30 50 C30 50 14 42 14 30 Z" stroke="${stroke}" stroke-width="3" fill="rgba(123,153,181,0.15)"/><path d="M30 18 V44 M20 28 H40" stroke="${stroke}" stroke-width="1.8" opacity="0.7"/>`,
    skill: `<circle cx="30" cy="30" r="15" stroke="${stroke}" stroke-width="2.6"/><path d="M30 11 V49 M11 30 H49 M20 20 L40 40 M40 20 L20 40" stroke="${stroke}" stroke-width="1.6" opacity="0.75"/>`,
    power: `<path d="M30 10 L35 23 L49 23 L38 32 L42 46 L30 37 L18 46 L22 32 L11 23 L25 23 Z" stroke="${stroke}" stroke-width="2.5" fill="rgba(200,162,72,0.18)"/>`,
    curse: `<path d="M20 18 C20 11 40 11 40 18 V32 L35 36 V44 H25 V36 L20 32 Z" stroke="${stroke}" stroke-width="2.5" fill="rgba(140,76,158,0.2)"/><path d="M16 14 L44 46 M44 14 L16 46" stroke="${stroke}" stroke-width="1.8" opacity="0.6"/>`
  };
  return `<svg class="card-glyph-svg" viewBox="0 0 60 60" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" data-char="${charId}">${shapes[type] || shapes.skill}</svg>`;
}

export function svgStatusIcon(id, size = 18) {
  const s = size;
  const wrap = (inner, color = 'currentColor') =>
    `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" style="color:${color}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${inner}</svg>`;
  switch (id) {
    case 'strength': return wrap(`<path d="M6 18 L18 6 M13 6 H18 V11" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>`, '#d14b4b');
    case 'dexterity': return wrap(`<path d="M12 3 L19 7 V13 C19 17.5 12 21 12 21 C12 21 5 17.5 5 13 V7 Z" stroke="currentColor" stroke-width="2"/>`, '#6ea4c9');
    case 'vulnerable': return wrap(`<path d="M5 19 L19 5 M9 5 L15 11 M13 15 L19 19" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>`, '#d67c3b');
    case 'weak': return wrap(`<path d="M12 5 V17 M7 12 L12 17 L17 12" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>`, '#9c8f7b');
    case 'poison': return wrap(`<path d="M12 3 C15 8 18 11 18 15 A6 6 0 1 1 6 15 C6 11 9 8 12 3 Z" stroke="currentColor" stroke-width="2" fill="rgba(79,140,69,0.3)"/>`, '#67ad5b');
    case 'bleed': return wrap(`<path d="M12 4 C14 9 17 12 17 16 A5 5 0 1 1 7 16 C7 12 10 9 12 4 Z" fill="currentColor"/>`, '#b8252c');
    case 'armor': return wrap(`<rect x="5" y="5" width="14" height="14" rx="2" stroke="currentColor" stroke-width="2"/>`, '#a3acb8');
    case 'thorns': return wrap(`<path d="M4 18 L9 6 L12 14 L15 6 L20 18" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>`, '#b69c47');
    case 'ritual': return wrap(`<circle cx="12" cy="12" r="8" stroke="currentColor" stroke-width="1.8"/><path d="M12 4 L17 18 L6 9 H18 L7 18 Z" stroke="currentColor" stroke-width="1.2"/>`, '#a66bc4');
    case 'cursed': return wrap(`<path d="M7 7 L17 17 M17 7 L7 17" stroke="currentColor" stroke-width="2.4"/><circle cx="12" cy="12" r="9" stroke="currentColor" stroke-width="1.5"/>`, '#9a5cb5');
    case 'vow': return wrap(`<path d="M12 3 V21 M7 9 H17" stroke="currentColor" stroke-width="2.4"/>`, '#d4b362');
    case 'frenzy': return wrap(`<path d="M6 17 L10 7 L14 14 L18 6" stroke="currentColor" stroke-width="2.3" stroke-linecap="round"/>`, '#d94c38');
    case 'block': return wrap(`<path d="M12 3 L19 6 V12 C19 16.5 12 21 12 21 C12 21 5 16.5 5 12 V6 Z" fill="rgba(110,164,201,0.3)" stroke="currentColor" stroke-width="2"/>`, '#6ea4c9');
    case 'energy': return wrap(`<polygon points="13,2 6,14 12,14 11,22 18,10 12,10" fill="currentColor"/>`, '#d4af52');
    default: return wrap(`<circle cx="12" cy="12" r="6" stroke="currentColor" stroke-width="2"/>`, '#c2b9a7');
  }
}

export function svgIntentIcon(intentType, size = 20) {
  const s = size;
  const wrap = (inner) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${inner}</svg>`;
  switch (intentType) {
    case 'attack': return wrap(`<path d="M5 19 L19 5 M14 5 H19 V10" stroke="#d94545" stroke-width="2.3" stroke-linecap="round"/>`);
    case 'multi_attack': return wrap(`<path d="M4 17 L15 6 M9 20 L20 9" stroke="#e0564b" stroke-width="2.2" stroke-linecap="round"/>`);
    case 'defend': return wrap(`<path d="M12 4 L18 7 V12 C18 16 12 20 12 20 C12 20 6 16 6 12 V7 Z" stroke="#6ea4c9" stroke-width="2.2"/>`);
    case 'attack_defend': return wrap(`<path d="M12 4 L18 7 V12 C18 16 12 20 12 20 C12 20 6 16 6 12 V7 Z" stroke="#6ea4c9" stroke-width="1.8"/><path d="M5 19 L19 5" stroke="#d94545" stroke-width="2.2" stroke-linecap="round"/>`);
    case 'buff': return wrap(`<path d="M12 19 V5 M7 10 L12 5 L17 10" stroke="#d4af52" stroke-width="2.3" stroke-linecap="round"/>`);
    case 'debuff': return wrap(`<circle cx="12" cy="12" r="7" stroke="#9d63b8" stroke-width="2"/><path d="M9 12 H15" stroke="#9d63b8" stroke-width="2"/>`);
    case 'fog': return wrap(`<path d="M5 9 H19 M3 13 H21 M6 17 H18" stroke="#8a8275" stroke-width="2" stroke-linecap="round"/>`);
    default: return wrap(`<circle cx="12" cy="12" r="6" stroke="#b0a798" stroke-width="2"/>`);
  }
}

export function svgEnemySilhouette(silhouette = 'knight', family = 'undead', size = 140) {
  const accent = family === 'folklore' ? '#6c9c5e' : family === 'horror' ? '#c9a13b' : '#a8222a';
  const base = '#181419';
  const stroke = '#6e645b';

  const bodies = {
    knight: `
      <path d="M46 126 L52 72 L42 64 L54 44 L54 28 L70 16 L86 28 L86 44 L98 64 L88 72 L94 126 Z" fill="${base}" stroke="${stroke}" stroke-width="2.2"/>
      <path d="M62 32 H78 M70 22 V42" stroke="${accent}" stroke-width="2.5"/>
      <path d="M36 96 L46 38 L52 40 L44 96 Z" fill="#2c262a" stroke="${stroke}" stroke-width="1.5"/>
      <circle cx="63" cy="30" r="2.2" fill="${accent}"/><circle cx="77" cy="30" r="2.2" fill="${accent}"/>
    `,
    pike: `
      <path d="M42 126 L48 64 L58 46 L56 26 L70 16 L84 26 L82 46 L92 64 L98 126 Z" fill="${base}" stroke="${stroke}" stroke-width="2"/>
      <path d="M24 124 L38 14 L42 14 L28 124 Z" fill="#423b38"/><path d="M38 14 L34 6 L43 9 Z" fill="${accent}"/>
      <path d="M98 124 L112 24 L116 24 L102 124 Z" fill="#423b38"/>
      <circle cx="64" cy="30" r="2" fill="${accent}"/><circle cx="76" cy="30" r="2" fill="${accent}"/>
    `,
    scribe: `
      <path d="M44 126 L48 56 C48 34 60 22 70 22 C80 22 92 34 92 56 L96 126 Z" fill="${base}" stroke="${stroke}" stroke-width="2"/>
      <rect x="34" y="64" width="26" height="34" rx="2" fill="#2b211c" stroke="${accent}" stroke-width="1.8"/>
      <path d="M94 56 L112 36" stroke="#d8cfc0" stroke-width="2" stroke-linecap="round"/>
      <path d="M60 36 C64 42 76 42 80 36" stroke="${accent}" stroke-width="2"/>
    `,
    beast: `
      <path d="M26 112 C26 76 46 56 64 56 L78 36 L98 28 L108 42 L98 58 L114 78 C118 98 106 118 86 120 H40 Z" fill="${base}" stroke="${stroke}" stroke-width="2.2"/>
      <path d="M52 56 L46 40 L60 48 M68 50 L66 34 L76 44 M84 44 L86 28 L92 40" stroke="${accent}" stroke-width="2"/>
      <circle cx="92" cy="40" r="3" fill="${accent}"/>
      <path d="M98 52 L114 48 L104 58" stroke="#d8cfc0" stroke-width="1.8"/>
    `,
    giant: `
      <path d="M32 126 L38 54 L28 42 L48 24 C56 14 84 14 92 24 L112 42 L102 54 L108 126 Z" fill="${base}" stroke="${stroke}" stroke-width="2.5"/>
      <circle cx="70" cy="30" r="7" fill="#09070a" stroke="${accent}" stroke-width="2.4"/>
      <circle cx="70" cy="30" r="2.8" fill="${accent}"/>
      <path d="M38 72 L20 112 M102 72 L120 112" stroke="${stroke}" stroke-width="4" stroke-linecap="round"/>
    `,
    wraith: `
      <path d="M40 124 C46 92 44 54 54 34 C60 20 80 20 86 34 C96 54 94 92 100 124 L84 114 L70 126 L56 114 Z" fill="${base}" stroke="${stroke}" stroke-width="2"/>
      <path d="M58 40 C62 36 66 36 66 42 M74 42 C74 36 78 36 82 40" stroke="${accent}" stroke-width="2.2"/>
      <path d="M62 54 C66 64 74 64 78 54" stroke="${accent}" stroke-width="2"/>
    `,
    crown: `
      <path d="M36 126 L44 62 L56 46 L52 24 L62 34 L70 12 L78 34 L88 24 L84 46 L96 62 L104 126 Z" fill="#1e1710" stroke="#c8a248" stroke-width="2.4"/>
      <path d="M58 58 H82 L78 78 H62 Z" fill="#0b0a0c" stroke="#c8a248" stroke-width="1.5"/>
      <circle cx="64" cy="48" r="2.6" fill="#d43f46"/><circle cx="76" cy="48" r="2.6" fill="#d43f46"/>
      <path d="M32 76 L18 52 M108 76 L122 52" stroke="#c8a248" stroke-width="2.4" stroke-linecap="round"/>
    `,
    worm: `
      <path d="M48 124 C36 96 42 54 58 32 C66 20 78 20 84 32 C98 54 104 96 92 124 Z" fill="${base}" stroke="${stroke}" stroke-width="2"/>
      <path d="M50 56 C58 50 82 50 90 56 M46 74 C58 68 82 68 94 74 M44 92 C58 86 82 86 96 92" stroke="${accent}" stroke-width="1.8"/>
      <path d="M56 26 L62 12 L70 22 L78 12 L84 26" stroke="#c8a248" stroke-width="2"/>
      <circle cx="64" cy="36" r="2.2" fill="${accent}"/><circle cx="76" cy="36" r="2.2" fill="${accent}"/>
    `,
    hag: `
      <path d="M42 126 L48 68 L36 60 L54 38 C56 22 82 22 84 38 L104 60 L92 68 L98 126 Z" fill="${base}" stroke="${stroke}" stroke-width="2"/>
      <path d="M28 124 L36 38 M32 34 C38 28 44 34 40 42" stroke="#856b46" stroke-width="2.4"/>
      <circle cx="64" cy="34" r="2" fill="${accent}"/><circle cx="76" cy="34" r="2" fill="${accent}"/>
    `
  };

  return `<svg class="enemy-svg" width="${size}" height="${size}" viewBox="0 0 140 140" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    ${bodies[silhouette] || bodies.knight}
  </svg>`;
}

export function svgLoreIllustration(kind) {
  const wrap = (inner) => `<svg class="lore-illus-svg" viewBox="0 0 260 200" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <rect x="6" y="6" width="248" height="188" rx="4" fill="#120f13" stroke="#4d3f2c" stroke-width="1.5"/>
    <rect x="14" y="14" width="232" height="172" stroke="#2c241c" stroke-width="1"/>
    ${inner}
  </svg>`;

  switch (kind) {
    case 'crown':
      return wrap(`
        <path d="M70 132 L58 68 L94 94 L130 46 L166 94 L202 68 L190 132 Z" stroke="#c8a248" stroke-width="2.6" fill="rgba(168,132,44,0.12)"/>
        <path d="M130 100 L130 156" stroke="#8c161b" stroke-width="3.5" stroke-linecap="round"/>
        <circle cx="130" cy="108" r="7" fill="#7a0f14" stroke="#c8a248" stroke-width="1.5"/>
      `);
    case 'map':
      return wrap(`
        <path d="M40 42 L210 38 L218 152 L176 164 L144 138 L46 158 Z" fill="#1d1814" stroke="#6c5942" stroke-width="2"/>
        <path d="M62 72 Q104 54 130 88 T194 74" stroke="#a8842c" stroke-width="1.8" stroke-dasharray="4 4"/>
        <path d="M148 122 L198 156" stroke="#7a0f14" stroke-width="3"/>
        <circle cx="130" cy="88" r="6" stroke="#c93b42" stroke-width="2"/>
      `);
    case 'banner':
      return wrap(`
        <path d="M84 32 V168 M84 42 H178 L156 82 L178 122 H84" stroke="#a8842c" stroke-width="2.4" fill="rgba(122,15,20,0.25)"/>
        <path d="M122 58 V106 M104 82 H140" stroke="#d8cfc0" stroke-width="3"/>
      `);
    case 'tower':
      return wrap(`
        <path d="M104 176 L112 42 L130 24 L148 42 L156 176 Z" fill="#1b171d" stroke="#786c5e" stroke-width="2"/>
        <path d="M56 120 Q96 106 130 120 T208 112" stroke="#4f4842" stroke-width="2" opacity="0.7"/>
        <rect x="124" y="66" width="12" height="22" rx="6" fill="#7a0f14"/>
      `);
    case 'quill':
      return wrap(`
        <path d="M64 156 C96 132 132 82 184 38 C162 78 134 114 96 142 Z" fill="rgba(216,207,192,0.16)" stroke="#c8bfa8" stroke-width="2"/>
        <path d="M64 156 L50 166" stroke="#c8a248" stroke-width="2.5"/>
        <path d="M110 156 H204 M124 142 H194" stroke="#6e5e46" stroke-width="1.5"/>
      `);
    default:
      return wrap(`
        <circle cx="130" cy="100" r="46" stroke="#8f7848" stroke-width="2"/>
        <path d="M130 44 V156 M74 100 H186" stroke="#7a0f14" stroke-width="2"/>
      `);
  }
}

export function svgSmallUi(name, size = 16) {
  const s = size;
  const wrap = (inner) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${inner}</svg>`;
  switch (name) {
    case 'ash': return wrap(`<path d="M12 3 L19 13 L12 21 L5 13 Z" fill="rgba(168,160,149,0.35)" stroke="currentColor" stroke-width="2"/>`);
    case 'gold': return wrap(`<circle cx="12" cy="12" r="8" fill="rgba(168,132,44,0.35)" stroke="currentColor" stroke-width="2"/><path d="M12 8 V16 M9 12 H15" stroke="currentColor" stroke-width="1.6"/>`);
    case 'verified': return wrap(`<path d="M12 2 L19 5 V11 C19 16 12 21 12 21 C12 21 5 16 5 11 V5 Z" fill="rgba(168,132,44,0.28)" stroke="#d4af52" stroke-width="2"/><path d="M8.5 12 L11 14.5 L15.5 9.5" stroke="#d4af52" stroke-width="2" stroke-linecap="round"/>`);
    case 'lock': return wrap(`<rect x="5" y="11" width="14" height="10" rx="2" stroke="currentColor" stroke-width="2"/><path d="M8 11 V8 A4 4 0 0 1 16 8 V11" stroke="currentColor" stroke-width="2"/>`);
    case 'skull': return wrap(`<path d="M7 10 A5 5 0 0 1 17 10 V15 L15 17 V20 H9 V17 L7 15 Z" stroke="currentColor" stroke-width="1.8"/><circle cx="10" cy="11" r="1.2" fill="currentColor"/><circle cx="14" cy="11" r="1.2" fill="currentColor"/>`);
    case 'book': return wrap(`<path d="M4 5 H11 C12 5 12 6 12 7 V20 C12 19 11 18 10 18 H4 Z M20 5 H13 C12 5 12 6 12 7 V20 C12 19 13 18 14 18 H20 Z" stroke="currentColor" stroke-width="1.8"/>`);
    case 'sound': return wrap(`<path d="M4 9 H8 L14 5 V19 L8 15 H4 Z" stroke="currentColor" stroke-width="1.8"/><path d="M17 9 C18.5 10.5 18.5 13.5 17 15" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>`);
    case 'mute': return wrap(`<path d="M4 9 H8 L14 5 V19 L8 15 H4 Z" stroke="currentColor" stroke-width="1.8"/><path d="M17 9 L21 15 M21 9 L17 15" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>`);
    default: return wrap(`<circle cx="12" cy="12" r="5" stroke="currentColor" stroke-width="2"/>`);
  }
}
