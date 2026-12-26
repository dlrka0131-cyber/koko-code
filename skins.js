// 섬마다 다른 팝업 꾸밈 (제미나이 시안 A·B·C를 바탕으로)
// 처음 섬 = A 과자 상자, 봄섬 = C 나무 판자, 여름섬 = B 하늘 구름, 가을섬 = C 가을색, 겨울섬 = B 겨울색
const svg = (vb, body) => `<svg viewBox="${vb}" aria-hidden="true">${body}</svg>`;

const conf = c => svg('0 0 10 16', `<rect width="10" height="16" rx="2.5" fill="${c}"/>`);
const sparkle = (c = '#ffd84a') => svg('0 0 20 20', `<path d="M10 0 L12.6 7.4 L20 10 L12.6 12.6 L10 20 L7.4 12.6 L0 10 L7.4 7.4Z" fill="${c}"/>`);
const lego = c => svg('0 0 40 36', `<rect x="7" y="3" width="10" height="10" rx="3" fill="${c}"/><rect x="23" y="3" width="10" height="10" rx="3" fill="${c}"/>
  <rect x="2" y="10" width="36" height="24" rx="5" fill="${c}"/><rect x="2" y="26" width="36" height="8" rx="4" fill="#000" opacity=".14"/><rect x="6" y="13" width="14" height="4" rx="2" fill="#fff" opacity=".45"/>`);
const cap = (c, dot) => svg('0 0 30 30', `<rect x="2" y="2" width="26" height="26" rx="8" fill="${c}"/><rect x="2" y="20" width="26" height="8" rx="4" fill="#000" opacity=".12"/><circle cx="15" cy="14" r="5" fill="${dot}"/>`);
const bracket = c => svg('0 0 34 34', `<path d="M3 3 H31 V12 H12 V31 H3 Z" fill="${c}"/><path d="M3 3 H31 V7 H7 V31 H3Z" fill="#fff" opacity=".35"/><circle cx="8" cy="8" r="2.6" fill="#7a4a1c"/><circle cx="24" cy="8" r="2.2" fill="#7a4a1c"/><circle cx="8" cy="24" r="2.2" fill="#7a4a1c"/>`);
const petal = (c = '#ffb3cc') => svg('0 0 20 20', `<path d="M10 1 C17 6 16 14 10 19 C4 14 3 6 10 1Z" fill="${c}"/><path d="M10 5 V15" stroke="#ff8fb3" stroke-width="1.3"/>`);
const flower = () => svg('0 0 40 40', [0, 72, 144, 216, 288].map(a => `<ellipse cx="20" cy="10" rx="7" ry="9" fill="#ffc2d6" transform="rotate(${a} 20 20)"/>`).join('') + `<circle cx="20" cy="20" r="6" fill="#ffd84a"/>`);
const maple = c => svg('0 0 40 40', `<path d="M20 2 L24 12 L34 8 L29 18 L38 22 L28 25 L30 34 L20 28 L10 34 L12 25 L2 22 L11 18 L6 8 L16 12 Z" fill="${c}" stroke="${c}" stroke-width="2" stroke-linejoin="round"/><path d="M20 27 V39" stroke="#8a4a1a" stroke-width="2.5" stroke-linecap="round"/>`);
const acorn = () => svg('0 0 40 44', `<ellipse cx="20" cy="27" rx="11" ry="13" fill="#d39a5a"/><ellipse cx="16" cy="24" rx="3" ry="5" fill="#fff" opacity=".35"/><path d="M7 20 Q20 5 33 20 Z" fill="#7a4a22"/><rect x="18.5" y="4" width="3" height="7" rx="1.5" fill="#7a4a22"/>`);
const flake = (c = '#a9d2f5') => svg('0 0 40 40', `<g stroke="${c}" stroke-width="3.2" stroke-linecap="round"><path d="M20 3V37M5.3 11.5L34.7 28.5M5.3 28.5L34.7 11.5"/><path d="M20 9 L15 4 M20 9 L25 4 M20 31 L15 36 M20 31 L25 36"/></g>`);
const ornament = c => svg('0 0 30 34', `<rect x="11" y="1" width="8" height="6" rx="2" fill="#d9b04a"/><circle cx="15" cy="20" r="12" fill="${c}"/><circle cx="11" cy="16" r="3.5" fill="#fff" opacity=".5"/>`);
const cloud = () => svg('0 0 60 32', `<g fill="#fff"><circle cx="18" cy="19" r="11"/><circle cx="32" cy="13" r="13"/><circle cx="45" cy="20" r="10"/><rect x="9" y="19" width="45" height="12" rx="6"/></g>`);
const rainbow = () => svg('0 0 200 100', `<g fill="none" stroke-width="11" stroke-linecap="round">${['#ff9a9a', '#ffc46b', '#ffe877', '#9ce09a', '#86cbff', '#c2a6ff']
  .map((c, i) => `<path d="M${14 + i * 11} 100 A${86 - i * 11} ${86 - i * 11} 0 0 1 ${186 - i * 11} 100" stroke="${c}"/>`).join('')}</g>`);
const snowcap = () => {
  let d = 'M0 14'; for (let x = 0; x < 200; x += 20) d += ` Q${x + 10} ${x % 40 ? 2 : -2} ${x + 20} 14`;
  return `<svg viewBox="0 0 200 30" preserveAspectRatio="none" aria-hidden="true"><path d="${d} L200 22 Q150 30 100 23 Q50 30 0 22Z" fill="#fff"/><path d="${d}" fill="none" stroke="#e4f0fa" stroke-width="2"/></svg>`;
};

// [가로%, 세로%, 크기px, 기울기deg, 그림]
const at = (x, y, w, r, s, cls = '') => `<i class="${cls}" style="left:${x}%;top:${y}%;width:${w}px;--r:${r}deg">${s}</i>`;
// 네 모서리: 판 모서리에 딱 붙게 (px로 안쪽으로)
const corners = s => [['0%', '0%', 0], ['100%', '0%', 90], ['100%', '100%', 180], ['0%', '100%', 270]].map(([x, y, r]) =>
  `<i style="left:calc(${x} ${x === '0%' ? '+' : '-'} 13px);top:calc(${y} ${y === '0%' ? '+' : '-'} 13px);width:30px;--r:${r}deg">${s}</i>`).join('');

const DECO = {
  grass: () => corners(cap('#ffcf4a', '#5ab4f0'))
    + at(-4, 30, 46, -14, lego('#e94f5a')) + at(103, 62, 46, 12, lego('#3b8de6')) + at(97, 92, 30, -8, lego('#ffc83d'))
    + [['#ff7aa8', 6, -6, 20], ['#5ab4f0', 16, -12, -30], ['#ffc83d', 28, -9, 40], ['#7fd6a0', 72, -10, -20], ['#b99bff', 84, -6, 30], ['#ff9f6b', 94, -12, 10],
       ['#5ab4f0', -6, 60, 25], ['#ff7aa8', 106, 30, -35], ['#7fd6a0', -5, 86, 10]].map(([c, x, y, r]) => at(x, y, 10, r, conf(c))).join('')
    + at(-7, 8, 22, 0, sparkle()) + at(108, 12, 18, 0, sparkle()) + at(50, -12, 16, 0, sparkle('#fff4a8')),
  spring: () => corners(bracket('#e7b84f'))
    + at(-5, 18, 40, 0, flower()) + at(104, 80, 36, 20, flower())
    + [[8, -8, 20], [24, -12, -40], [80, -10, 60], [93, -4, -20], [-5, 55, 30], [105, 40, -50], [104, 12, 80], [-3, 92, -10], [60, 104, 40]].map(([x, y, r]) => at(x, y, 18, r, petal())).join('')
    + at(-6, 5, 20, 0, sparkle()) + at(107, 62, 18, 0, sparkle()),
  summer: () => at(50, 0, 300, 0, rainbow(), 'rainbow')
    + at(-3, 86, 90, 0, cloud()) + at(102, 82, 80, 0, cloud()) + at(-6, 24, 60, 0, cloud()) + at(106, 30, 54, 0, cloud())
    + at(10, -8, 20, 0, sparkle()) + at(90, -6, 22, 0, sparkle()) + at(104, 6, 14, 0, sparkle('#fff')) + at(-4, 50, 16, 0, sparkle('#fff4a8')),
  autumn: () => corners(bracket('#d99a3a'))
    + [['#f0782d', -6, 22, -20, 40], ['#e2452f', 104, 16, 25, 38], ['#ffb72c', 105, 72, -40, 34], ['#e2452f', -4, 78, 30, 32], ['#f0782d', 20, -10, 15, 28], ['#ffb72c', 82, -10, -25, 30], ['#c9361f', 58, 104, 40, 26]]
      .map(([c, x, y, r, w]) => at(x, y, w, r, maple(c))).join('')
    + at(-5, 96, 34, -12, acorn()) + at(102, 98, 30, 14, acorn()) + at(50, -12, 16, 0, sparkle()),
  winter: () => at(50, 0, 0, 0, snowcap(), 'snowcap')
    + [[-6, 20, 30], [106, 26, 26], [-4, 70, 22], [104, 78, 30], [14, -12, 20], [86, -12, 22], [40, 106, 18], [70, 104, 22]].map(([x, y, w], i) => at(x, y, w, i * 17, flake(i % 2 ? '#bfe0fb' : '#9cc8f0'))).join('')
    + at(-2, 44, 28, -10, ornament('#e8474f')) + at(102, 50, 28, 12, ornament('#3fae6a')) + at(100, 6, 18, 0, sparkle('#ffd84a')),
};

export function decoHTML(theme) { return `<div class="deco">${(DECO[theme] || DECO.grass)()}</div>`; }

// 웃는 별 — 제미나이가 그린 별 그림 (frames/star_on·star_off.webp), 못 받은 별은 회색
export function cuteStars(n) {
  return [0, 1, 2].map(i => `<img class="cstar${i < n ? '' : ' off'}" src="frames/star_${i < n ? 'on' : 'off'}.webp" alt="">`).join('');
}

// ---------- 제미나이 그림 틀 (frames/*.webp) ----------
// 그림 안 자리 (그림 크기에 대한 %): 리본 [위, 아래, 왼, 오른] · 판 [위, 아래, 왼, 오른]
export const FRAMES = {
  grass:  { ar: .8582, rib: [31, 47, 16, 84], panel: [51, 95, 10, 90] },
  spring: { ar: .9755, rib: [32, 47, 17, 83], panel: [50, 93, 12, 88] },
  summer: { ar: .9791, rib: [32, 47, 13, 87], panel: [53, 94, 10, 90] },
  autumn: { ar: .99,   rib: [32, 47, 16, 84], panel: [50, 94, 12, 88] },
  winter: { ar: .9791, rib: [29.5, 44, 14, 86], panel: [48, 94, 10, 90] },
};
export function framedHTML(theme, title, body) {
  const f = FRAMES[theme] || FRAMES.grass, box = ([t, b, l, r]) => `top:${t}%;height:${b - t}%;left:${l}%;width:${r - l}%`;
  return `<div class="fRib" style="${box(f.rib)}"><h2>${title}</h2></div><div class="fPanel" style="${box(f.panel)}">${body}</div>`;
}
