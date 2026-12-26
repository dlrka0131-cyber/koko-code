// 아이콘(SVG) — 이모지 대신 직접 그림
const ROT = { up: 0, right: 90, down: 180, left: 270 };
const S = (body, extra = '') => `<svg viewBox="0 0 40 40" width="1em" height="1em" aria-hidden="true" ${extra}>${body}</svg>`;

export function icon(name, color = '#fff', dir = 'up') {
  switch (name) {
    case 'arrow': return S(`<path d="M20 5 L34 20 H25 V35 H15 V20 H6 Z" fill="${color}" stroke="${color}" stroke-width="3" stroke-linejoin="round"/>`, `style="transform:rotate(${ROT[dir]}deg)"`);
    case 'gem': return S(`<path d="M12 6 H28 L36 16 L20 36 L4 16 Z" fill="${color}"/><path d="M4 16 H36 M12 6 L16 16 L20 36 L24 16 L28 6" fill="none" stroke="rgba(0,0,0,.18)" stroke-width="2" stroke-linejoin="round"/>`);
    case 'repeat': return S(`<g fill="none" stroke="${color}" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"><path d="M8 22 A12 12 0 0 1 30 12"/><path d="M31 4 V13 H22"/><path d="M32 18 A12 12 0 0 1 10 28"/><path d="M9 36 V27 H18"/></g>`);
    case 'play': return S(`<path d="M12 7 L33 20 L12 33 Z" fill="${color}" stroke="${color}" stroke-width="4" stroke-linejoin="round"/>`);
    case 'stop': return S(`<rect x="9" y="9" width="22" height="22" rx="4" fill="${color}"/>`);
    case 'reset': return S(`<g fill="none" stroke="${color}" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"><path d="M9 20 A11 11 0 1 0 13 11"/><path d="M12 3 V12 H21"/></g>`);
    case 'star': return S(`<path d="M20 4 L25 15 L37 16 L28 24 L31 36 L20 30 L9 36 L12 24 L3 16 L15 15 Z" fill="${color}" stroke="${color}" stroke-width="2.5" stroke-linejoin="round"/>`);
    case 'flag': return S(`<path d="M11 36 V5" stroke="${color}" stroke-width="4" stroke-linecap="round"/><path d="M12 6 H32 L27 13 L32 20 H12 Z" fill="${color}"/>`);
    case 'trash': return S(`<g fill="none" stroke="${color}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><path d="M7 11 H33"/><path d="M15 11 V6 H25 V11"/><path d="M10 11 L12 35 H28 L30 11"/></g>`);
    case 'bulb': return S(`<g fill="none" stroke="${color}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><path d="M14 27 C8 22 9 6 20 6 C31 6 32 22 26 27 Z"/><path d="M15 32 H25 M17 36 H23"/></g>`);
    case 'sound': return S(`<path d="M7 15 H13 L21 8 V32 L13 25 H7 Z" fill="${color}"/><g fill="none" stroke="${color}" stroke-width="3.5" stroke-linecap="round"><path d="M26 14 Q30 20 26 26"/><path d="M30 10 Q37 20 30 30"/></g>`);
    case 'mute': return S(`<path d="M7 15 H13 L21 8 V32 L13 25 H7 Z" fill="${color}"/><g stroke="${color}" stroke-width="3.5" stroke-linecap="round"><path d="M26 15 L35 25 M35 15 L26 25"/></g>`);
    case 'home': return S(`<path d="M10 18 V34 H30 V18" fill="${color}"/><path d="M4 20 L20 6 L36 20" fill="none" stroke="${color}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/><rect x="16.5" y="24" width="7" height="10" rx="2" fill="#fff"/>`);
    case 'grid': return S(`<g fill="${color}"><rect x="6" y="6" width="12" height="12" rx="3"/><rect x="22" y="6" width="12" height="12" rx="3"/><rect x="6" y="22" width="12" height="12" rx="3"/><rect x="22" y="22" width="12" height="12" rx="3"/></g>`);
  }
  return '';
}

export const ARROWS = [
  { dir: 'up', word: '위로' },
  { dir: 'down', word: '아래로' },
  { dir: 'left', word: '왼쪽으로' },
  { dir: 'right', word: '오른쪽으로' },
];
