import { createWorld } from './world.js';
import { LEVELS, CHAPTERS, ISLANDS, countBlocks, starsFor } from './levels.js';
import { newState, act, isClear, simulate } from './logic.js';
import { icon, ARROWS } from './icons.js';
import { decoHTML, cuteStars, FRAMES, framedHTML } from './skins.js';
import { itemPic } from './itempic.js';

const $ = id => document.getElementById(id);
const world = createWorld($('stage'));
world.portrait($('portrait'));
const MAX_CARS = 12, MAX_INNER = 4;
const WORD = Object.fromEntries(ARROWS.map(a => [a.dir, a.word]));

let lvIdx = 0, prog = [], running = false, stopReq = false;
const SAVE = 'robot-island-v3-stars', GUIDE = 'robot-island-g3-';
const saved = JSON.parse(localStorage.getItem(SAVE) || '{}');
let muted = localStorage.getItem('robot-island-mute') === '1';

// 지금까지 모은 준비물(지금 단계 것은 빼고 — 다시 해도 새로 얻는 느낌)
// 레벨1은 네모 상자에 부품을 붙이고, 레벨2·3은 섬마다 옷을 새로 모으고, 레벨4는 창고·레벨5는 집에 모음
const wearables = lv => LEVELS.filter(l => l.lv === lv && l.item !== 'boat');
const islandOf = i => ISLANDS[LEVELS[i].lv - 1];
const PARTS = wearables(1).map(l => l.item);
const FIXED = { 4: ['hat', 'scarf'], 5: ['santahat', 'scarf'] }; // 가을·겨울섬 로봇 옷차림
const SHORT = { 1: '부품', 2: '준비물', 3: '여름 놀이', 4: '곡식', 5: '장식' };
const BAG = { 1: '코코 · 부품', 2: '코코 · 준비물', 3: '코코 · 여름 놀이', 4: '코코의 창고 · 곡식', 5: '코코의 집 · 장식' };
// 지금까지 모은 것 (except 단계 것은 빼고 — 다시 해도 새로 얻는 느낌)
const got = (lv, except) => LEVELS.filter((l, k) => saved[k] && k !== except && l.lv === lv && l.item !== 'boat').map(l => l.item);
const outfitFor = i => { const lv = LEVELS[i].lv; return lv === 1 ? got(1, i) : [...PARTS, ...(FIXED[lv] || got(lv, i))]; };
function drawRoom(i, withNow = false) {
  const isl = islandOf(i);
  if (isl.kind !== 'barn' && isl.kind !== 'house') return world.setRoom(null);
  world.setRoom(isl.kind, withNow ? got(isl.lv) : got(isl.lv, i), wearables(isl.lv).map(l => l.item));
}
function resetAll() { world.reset(); world.setOutfit(outfitFor(lvIdx)); }
const hasBatchim = w => { const c = w.charCodeAt(w.length - 1) - 0xac00; return c >= 0 && c % 28 > 0; };
const eul = w => w + (hasBatchim(w) ? '을' : '를');

const drawBag = () => { const lv = LEVELS[lvIdx].lv; $('bagCount').textContent = `${BAG[lv]} ${got(lv).length}/${wearables(lv).length}`; };

// ---------- 소리 ----------
let actx;
function beep(notes, type = 'sine', len = 0.12, vol = 0.18) {
  if (muted) return;
  actx ||= new AudioContext();
  notes.forEach((f, i) => {
    const o = actx.createOscillator(), g = actx.createGain(), t = actx.currentTime + i * len;
    o.type = type; o.frequency.value = f;
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + len * 1.6);
    o.connect(g).connect(actx.destination); o.start(t); o.stop(t + len * 1.7);
  });
}
const SND = {
  add: () => beep([660], 'triangle', 0.06), move: () => beep([520], 'triangle', 0.07, 0.12),
  bump: () => beep([150, 110], 'square', 0.1, 0.1), fall: () => beep([500, 380, 260, 160], 'sine', 0.09),
  pick: () => beep([880, 1175, 1568], 'triangle', 0.07), nopick: () => beep([300, 250], 'triangle', 0.1),
  win: () => beep([523, 659, 784, 1047], 'triangle', 0.12), fail: () => beep([392, 330], 'triangle', 0.14),
};

// ---------- 블록 그리기 ----------
const blockHTML = (b, extra = '') => {
  if (b.type === 'move') return `<div class="blk move ${extra}">${icon('arrow', '#fff', b.dir)}<span>${WORD[b.dir]}</span></div>`;
  if (b.type === 'pick') return `<div class="blk pick ${extra}">${icon('gem')}<span>보석 줍기</span></div>`;
  return `<div class="blk loop ${extra}">${icon('repeat')}<span>반복하기</span></div>`;
};
const node = el => { const t = el.dataset.type; return t === 'move' ? { type: 'move', dir: el.dataset.dir } : t === 'pick' ? { type: 'pick' } : { type: 'loop', n: 2, body: [] }; };

function drawShelf() {
  const allow = CHAPTERS[LEVELS[lvIdx].ch].blocks, items = [];
  ARROWS.forEach(a => items.push({ type: 'move', dir: a.dir }));
  if (allow.includes('pick')) items.push({ type: 'pick' });
  if (allow.includes('loop')) items.push({ type: 'loop' });
  $('shelf').innerHTML = items.map(b => blockHTML(b).replace('<div class="blk', `<div data-type="${b.type}" data-dir="${b.dir || ''}" class="blk src`)).join('');
}

function drawTrack() {
  const html = prog.map((b, i) => {
    if (b.type !== 'loop') return blockHTML(b, 'car').replace('<div', `<div data-path="${i}"`);
    const inner = b.body.map((c, j) => blockHTML(c).replace('<div', `<div data-path="${i}.${j}"`)).join('');
    return `<div class="car loopcar" data-path="${i}"><button class="times" data-times="${i}" title="눌러서 횟수 바꾸기">${icon('repeat')}<b>${b.n}번</b></button><div class="inner" data-loop="${i}">${inner}</div></div>`;
  }).join('');
  $('track').innerHTML = html || `<div class="empty">블록을 여기에 붙여요</div>`;
  const n = countBlocks(prog);
  $('count').textContent = n ? `블록 ${n}개` : '';
}
const elAt = path => $('track').querySelector(`[data-path="${path.join('.')}"]`);

// ---------- 기차에 넣고 빼기 ----------
function listOf(path) { return path.length === 1 ? prog : prog[path[0]].body; }
function insert(b, target) {
  const list = target.loop == null ? prog : prog[target.loop].body;
  const max = target.loop == null ? MAX_CARS : MAX_INNER;
  if (list.length >= max) { toast(target.loop == null ? '기차가 꽉 찼어요' : '반복 안에는 4개까지 넣어요'); return false; }
  list.splice(target.index, 0, b);
  return true;
}
function addByClick(b) {
  const last = prog[prog.length - 1];
  if (b.type !== 'loop' && last && last.type === 'loop' && last.body.length === 0) insert(b, { loop: prog.length - 1, index: 0 });
  else insert(b, { loop: null, index: prog.length });
  SND.add(); drawTrack(); world.clearTrail();
}

// 끌어다 놓기 (마우스·터치 공통)
let drag = null;
document.addEventListener('pointerdown', e => {
  if (running || e.button > 0) return;
  if (e.target.closest('.times')) return;
  const src = e.target.closest('.shelf .blk, #track [data-path]');
  if (!src) return;
  drag = { src, x: e.clientX, y: e.clientY, on: false };
});
document.addEventListener('pointermove', e => {
  if (!drag) return;
  if (!drag.on) {
    if (Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 8) return;
    drag.on = true;
    if (drag.src.dataset.path != null) {
      drag.path = drag.src.dataset.path.split('.').map(Number);
      drag.b = listOf(drag.path)[drag.path.at(-1)];
      drag.src.classList.add('dragging');
    } else drag.b = node(drag.src);
    drag.ghost = drag.src.cloneNode(true);
    drag.ghost.classList.add('ghost'); drag.ghost.classList.remove('dragging');
    document.body.appendChild(drag.ghost);
  }
  drag.ghost.style.left = e.clientX + 'px'; drag.ghost.style.top = e.clientY + 'px';
  drag.target = findTarget(e.clientX, e.clientY, drag.b);
  showBar(drag.target);
});
document.addEventListener('pointerup', e => {
  if (!drag) return;
  const d = drag; drag = null;
  if (!d.on) { if (d.src.classList.contains('src')) addByClick(node(d.src)); return; }
  d.ghost.remove(); showBar(null);
  if (d.path) listOf(d.path).splice(d.path.at(-1), 1);           // 원래 자리에서 빼기
  if (d.target) {
    const t = d.target;
    if (d.path && d.path.length === 1 && t.loop == null && d.path[0] < t.index) t.index--;
    if (d.path && d.path.length === 2 && t.loop === d.path[0] && d.path[1] < t.index) t.index--;
    if (d.path && d.path.length === 1 && t.loop != null && d.path[0] < t.loop) t.loop--;
    insert(d.b, t) && SND.add();
  }
  drawTrack(); world.clearTrail();
});

function findTarget(x, y, b) {
  const under = document.elementFromPoint(x, y);
  const inner = under && under.closest('.inner');
  if (inner && b.type !== 'loop' && !(drag.path && drag.path.length === 1 && drag.path[0] === +inner.dataset.loop))
    return { loop: +inner.dataset.loop, ...indexIn(inner, ':scope > .blk', x, y) };
  const r = $('track').getBoundingClientRect();
  if (x > r.left - 30 && x < r.right + 30 && y > r.top - 30 && y < r.bottom + 20)
    return { loop: null, ...indexIn($('track'), ':scope > .car', x, y) };
  return null;
}
function indexIn(box, sel, x, y) {
  const kids = [...box.querySelectorAll(sel)].filter(k => !k.classList.contains('dragging') || true);
  for (let k = 0; k < kids.length; k++) {
    const r = kids[k].getBoundingClientRect();
    if (y < r.bottom && (y < r.top || x < r.left + r.width / 2)) return { index: k, rect: r, before: true, box };
  }
  const last = kids.at(-1);
  return { index: kids.length, rect: last ? last.getBoundingClientRect() : box.getBoundingClientRect(), before: !last, box };
}
function showBar(t) {
  const bar = $('bar');
  if (!t) { bar.hidden = true; return; }
  const r = t.rect, x = t.before ? r.left - 13 : r.right + 5;
  Object.assign(bar.style, { left: x + 'px', top: r.top + 'px', height: (t.before && t.box === $('track') && !prog.length ? 82 : r.height) + 'px' });
  bar.hidden = false;
}

// 반복 횟수 바꾸기 (2~9)
$('track').addEventListener('click', e => {
  const t = e.target.closest('.times');
  if (!t || running) return;
  const b = prog[+t.dataset.times];
  b.n = b.n >= 9 ? 2 : b.n + 1;
  SND.add(); drawTrack();
});

// ---------- 실행 ----------
function* flat(list, base = [], loops = []) {
  for (let i = 0; i < list.length; i++) {
    const b = list[i], path = [...base, i];
    if (b.type === 'loop') for (let k = 0; k < b.n; k++) yield* flat(b.body, path, [...loops, { path, k, n: b.n }]);
    else yield { b, path, loops };
  }
}
function clearMarks() {
  $('track').querySelectorAll('.running').forEach(el => el.classList.remove('running'));
  prog.forEach((b, i) => { if (b.type === 'loop') { const t = elAt([i]); t && (t.querySelector('.times b').textContent = `${b.n}번`); } });
}

async function run() {
  if (running) { stopReq = true; return; }
  if (!prog.length) { $('track').classList.add('shake'); setTimeout(() => $('track').classList.remove('shake'), 400); toast('블록을 먼저 기차에 붙여요'); return; }
  const lv = LEVELS[lvIdx];
  running = true; stopReq = false; setRunUI(true); hideToast(); world.clearTrail(); resetAll();
  await world.wait(250);
  const st = newState(lv.map);
  let fail = null;
  for (const { b, path, loops } of flat(prog)) {
    if (stopReq) break;
    clearMarks();
    loops.forEach(l => { elAt(l.path).querySelector('.times b').textContent = `${l.k + 1}/${l.n}`; });
    elAt(path).classList.add('running');
    const ev = act(lv.map, st, b);
    if (ev.kind === 'move') { SND.move(); await world.move(ev.dir, ev.c, ev.r); }
    if (ev.kind === 'pick') { SND.pick(); await world.pick(ev.c, ev.r); }
    if (ev.kind === 'bump') { SND.bump(); await world.bump(ev.dir); fail = `앗, ${ev.what}에 부딪혔어요!`; break; }
    if (ev.kind === 'fall') { SND.fall(); await world.fall(ev.dir); fail = '퐁당! 물에 빠졌어요'; break; }
    if (ev.kind === 'nopick') { SND.nopick(); await world.nopick(); fail = '여기에는 보석이 없어요'; break; }
    await world.wait(140);
  }
  if (stopReq) { clearMarks(); resetAll(); running = false; setRunUI(false); return; }
  if (!fail && !isClear(st)) fail = st.gems.size ? `보석이 아직 ${st.gems.size}개 남았어요` : `${eul(lv.name)} 아직 못 가졌어요`;
  if (fail) {
    SND.fail();
    toast(fail, true);
  } else {
    clearMarks();
    SND.win();
    const kind = islandOf(lvIdx).kind;
    if (lv.item === 'boat') await world.sail(); else await world.equip(kind === 'barn' || kind === 'house' ? 'keep' : 'wear', wearables(lv.lv).map(l => l.item));
    win(countBlocks(prog));
  }
  running = false; setRunUI(false);
}
function setRunUI(on) {
  $('dock').classList.toggle('locked', on);
  $('runBtn').classList.toggle('stop', on);
  $('runBtn').innerHTML = on ? `${icon('stop')}멈춤` : `${icon('play')}출발`;
}

// ---------- 알림과 창 ----------
function toast(msg, retry = false) {
  const t = $('toast');
  t.innerHTML = `<span>${msg}</span>` + (retry ? `<button class="btn blue" id="retryBtn">${icon('reset')}다시 하기</button>` : '');
  t.hidden = false;
  clearTimeout(t._h);
  if (retry) $('retryBtn').onclick = () => { hideToast(); clearMarks(); resetAll(); };
  else t._h = setTimeout(hideToast, 2200);
}
function hideToast() { $('toast').hidden = true; }

// 팝업: 섬 분위기에 맞는 꾸밈(skins.js)을 입혀서 띄움
function modal(html, wire, low = false, theme = document.body.dataset.theme || 'grass') {
  $('card').className = `card skin-${theme}`; $('card').style.cssText = '';
  $('card').innerHTML = decoHTML(theme) + html;
  $('modal').classList.toggle('low', low); $('modal').hidden = false; wire && wire();
}
// 성공·안내 팝업: 제미나이가 그린 섬별 틀 그림 위에 제목·내용만 얹음
function framedModal(title, body, wire) {
  const theme = FRAMES[document.body.dataset.theme] ? document.body.dataset.theme : 'grass', c = $('card');
  c.className = `card framed skin-${theme}`;
  c.style.cssText = `--ar:${FRAMES[theme].ar};background-image:url(frames/${theme}.webp)`;
  c.innerHTML = framedHTML(theme, title, body);
  $('modal').classList.remove('low'); $('modal').hidden = false;
  const h = c.querySelector('.fRib h2'); let s = parseFloat(getComputedStyle(h).fontSize); // 긴 제목은 리본에 맞게 줄임
  while (h.scrollWidth > h.clientWidth + 1 && s > 14) { s -= 1; h.style.fontSize = s + 'px'; }
  const p = c.querySelector('.fPanel'); let k = 1; // 내용이 판보다 길면 조금씩 작게
  while (p.scrollHeight > p.clientHeight + 1 && k > .66) { k -= .04; c.style.setProperty('--k', k); }
  wire && wire();
}
const ribbon = t => `<div class="ribbon"><h2>${t}</h2></div>`;
function closeModal() { $('modal').hidden = true; }
const stars = (n, c = '#ffc83d', off = '#dfe7eb') => [0, 1, 2].map(i => icon('star', i < n ? c : off)).join('');

function win(used) {
  const lv = LEVELS[lvIdx], n = starsFor(lv, used);
  saved[lvIdx] = Math.max(saved[lvIdx] || 0, n);
  localStorage.setItem(SAVE, JSON.stringify(saved));
  drawBag(); drawRoom(lvIdx, true);
  const sail = lv.item === 'boat', end = lvIdx === LEVELS.length - 1, kind = islandOf(lvIdx).kind;
  const GOT = { part: `${eul(lv.name)} 달았어요!`, wear: `${eul(lv.name)} 얻었어요!`, barn: `${eul(lv.name)} 창고에 넣었어요!`, house: `${eul(lv.name)} 집에 놓았어요!` };
  const title = !sail ? GOT[kind] : end ? '모든 섬 여행 완료!' : `레벨${lv.lv} 완료!`;
  const STORY = {
    1: '네모 상자 코코가 멋진 로봇이 되었어요! 배를 타고 봄섬으로 떠나요.',
    2: '여행 준비물을 모두 챙겼어요. 배를 타고 여름섬으로 떠나요.',
    3: '여름 놀이를 실컷 했어요. 배를 타고 가을섬으로 떠나요.',
    4: '창고가 곡식으로 가득 찼어요. 배를 타고 겨울섬으로 떠나요.',
    5: '집을 예쁘게 꾸몄어요. 다섯 섬 여행을 모두 마쳤어요!',
  };
  const story = sail ? STORY[lv.lv] + '<br>' : '';
  const msg = story + (n === 3 ? `블록 ${used}개로 성공했어요. 최고예요!` : `블록 ${used}개로 성공했어요. 블록 ${lv.best}개로도 할 수 있어요!`);
  const nextLabel = end ? `${icon('play')}첫 화면으로` : sail ? `${icon('play')}레벨${lv.lv + 1}로 가기` : `${icon('play')}다음 단계`;
  framedModal(title, `<div class="fRow"><img class="fPrize" src="${itemPic(lv.item)}" alt=""><div class="bigstars">${cuteStars(n)}</div></div><p class="msg">${msg}</p>
    <div class="btns"><button class="btn again" id="againBtn">${icon('reset')}다시 하기</button>
    <button class="btn start" id="nextBtn">${nextLabel}</button></div>`, () => {
    $('againBtn').onclick = () => { closeModal(); resetAll(); };
    $('nextBtn').onclick = () => { closeModal(); end ? showHome() : load(lvIdx + 1, sail); };
  });
}

function levelList(show = LEVELS[lvIdx].lv) {
  const isl = ISLANDS[show - 1];
  const tabs = ISLANDS.map(x => `<button class="tab ${x.theme} ${x.lv === show ? 'on' : ''}" data-tab="${x.lv}">레벨${x.lv} ${x.name}</button>`).join('');
  const html = CHAPTERS.map((ch, ci) => ch.lv !== show ? '' : `<h3>${ch.name}</h3><div class="lv">` +
    LEVELS.map((l, i) => l.ch !== ci ? '' : `<button class="lvbtn ${i === lvIdx ? 'now' : ''}" data-lv="${i}"><b>${l.no}</b><small>${l.name}</small><span class="st">${stars(saved[i] || 0, '#ffc83d', '#c8d8de')}</span></button>`).join('')
    + `</div>`).join('');
  modal(`${ribbon('단계 고르기')}<div class="tabs">${tabs}</div>
    <div class="island ${isl.theme}"><p class="learn">배우는 것: ${isl.learn} · 모으는 것: ${BAG[show].split(' · ')[1]}</p>${html}</div>
    <div class="wipe" id="wipe"><button class="btn blue" id="homeBtn">첫 화면으로</button><button class="btn grey" id="wipeBtn">${icon('reset')}처음부터 다시 하기</button></div>`, () => {
    $('homeBtn').onclick = showHome;
    $('card').querySelectorAll('.tab').forEach(b => b.onclick = () => levelList(+b.dataset.tab));
    $('card').querySelectorAll('.lvbtn').forEach(b => b.onclick = () => { closeModal(); load(+b.dataset.lv); });
    $('wipeBtn').onclick = () => {
      $('wipe').innerHTML = `<span>모은 준비물과 별이 모두 지워져요. 정말 처음부터 할까요?</span>
        <button class="btn grey" id="noBtn">아니요</button><button class="btn start" id="yesBtn">처음부터 하기</button>`;
      $('noBtn').onclick = levelList;
      $('yesBtn').onclick = () => {
        Object.keys(saved).forEach(k => delete saved[k]);
        Object.keys(localStorage).filter(k => k.startsWith('robot-island-') && k !== 'robot-island-mute').forEach(k => localStorage.removeItem(k));
        closeModal(); showHome();
      };
    };
  }, false, isl.theme);
}
$('modal').addEventListener('click', e => { if (e.target === $('modal') && !$('card').querySelector('.guide')) closeModal(); });

// 레벨-단계 번호로 찾음
// 레벨 전체 미션 — 레벨마다 1단계에 처음 들어갈 때 (모을 물건 9개를 그림으로 보여 줌)
const MISSIONS = {
  1: '네모 상자 코코의<br>부품을 모아<br>로봇으로 만들어요!',
  2: '봄섬에서 코코의<br>여행 준비물을 챙겨요!',
  3: '여름섬에서 신나는<br>여름 놀이 물건을 모아요!',
  4: '가을 곡식을 모아<br>코코의 창고를 채워요!',
  5: '크리스마스 장식을 모아<br>코코의 집을 꾸며요!',
};
document.fonts && document.fonts.load('20px GriunCoco'); // 미션 창 글꼴 미리 받기
function mission(i, then) {
  const lv = LEVELS[i].lv;
  framedModal(`레벨${lv} 미션`, `<p class="mGoal">${MISSIONS[lv]}</p>
    <div class="btns"><button class="btn start big" id="okBtn">${icon('play')}시작하기</button></div>`, () => { $('okBtn').onclick = () => { closeModal(); then && then(); }; });
}

// 새 블록 안내 — 레벨-단계 번호로 찾음
const GUIDES = {
  '1-1': { title: '이렇게 움직여요', show: [{ type: 'move', dir: 'right' }, { type: 'move', dir: 'down' }],
    text: '블록을 누르면 기차에 붙어요.<br>출발을 누르면 코코가 차례대로 움직여요.' },
  '2-1': { title: '새 블록: 보석 줍기', show: [{ type: 'pick' }],
    text: '보석 칸에 도착해서 쓰면 보석을 주워요.<br>보석을 모두 줍고 준비물까지 가면 성공이에요.' },
  '3-1': { title: '새 블록: 반복하기', show: [{ type: 'loop' }],
    text: '안에 넣은 블록을 여러 번 해요. 숫자를 누르면 횟수가 바뀌어요.<br>블록을 적게 쓰면 별을 더 받아요!' },
  '4-1': { title: '반복 안에 여러 개', show: [{ type: 'move', dir: 'right' }, { type: 'pick' }],
    text: '반복하기 안에 블록을 여러 개 넣으면,<br>차례대로 하고 다시 처음부터 해요.' },
  '5-1': { title: '모두 써 봐요', show: [{ type: 'move', dir: 'up' }, { type: 'pick' }, { type: 'loop' }],
    text: '지금까지 배운 블록을 모두 써 봐요.' },
  '5-6': { title: '고치기', show: [{ type: 'loop' }],
    text: '기차가 잘못 붙어 있어요. 출발해 보고 어디가 틀렸는지 찾아요.<br>블록을 끌어서 빼거나, 새 블록을 넣거나, 숫자를 바꿔서 고쳐요.' },
};
function guide(i) {
  const g = GUIDES[`${LEVELS[i].lv}-${LEVELS[i].no}`]; if (!g) return;
  framedModal(g.title, `<div class="guide"><div class="show">${g.show.map(b => blockHTML(b)).join('')}</div><p class="msg">${g.text}</p>
    <div class="btns"><button class="btn start" id="okBtn">알겠어요</button></div></div>`, () => { $('okBtn').onclick = closeModal; });
}

// ---------- 단계 ----------
async function load(i, fromBoat = false) {
  lvIdx = i;
  leaveHome();
  const lv = LEVELS[i], isl = ISLANDS.find(k => k.lv === lv.lv);
  document.body.dataset.theme = isl.theme;
  world.load(lv.map, lv.item, isl.theme);
  prog = lv.bug ? JSON.parse(JSON.stringify(lv.bug)) : []; // 고치기 단계는 틀린 기차가 미리 붙어 있음
  world.setOutfit(outfitFor(i));
  drawRoom(i); drawBag();
  $('lvBtn').innerHTML = `${icon('grid')}레벨${lv.lv} · ${lv.no}단계`;
  $('say').innerHTML = lv.say;
  $('goal').innerHTML = `<span class="st">${stars(3)}</span>블록 ${lv.best}개면 별 3개`;
  drawShelf(); drawTrack(); hideToast();
  history.replaceState(null, '', '#' + (i + 1));
  const first = !localStorage.getItem(GUIDE + i);
  // 새 섬 첫 단계: 배를 타고 도착하는 장면 (처음 오거나, 앞 레벨에서 배 타고 왔을 때)
  if (lv.no === 1 && lv.lv > 1 && (first || fromBoat)) {
    running = true; $('dock').classList.add('locked');
    await world.arrive();
    running = false; $('dock').classList.remove('locked');
  }
  if (first) { localStorage.setItem(GUIDE + i, '1'); lv.no === 1 ? mission(i, () => guide(i)) : guide(i); }
}

$('lvBtn').onclick = () => !running && levelList();
$('runBtn').innerHTML = `${icon('play')}출발`;
$('runBtn').onclick = run;
$('resetBtn').innerHTML = icon('reset');
$('resetBtn').onclick = () => { if (running) { stopReq = true; return; } hideToast(); clearMarks(); resetAll(); };
$('clearBtn').innerHTML = icon('trash');
$('clearBtn').onclick = () => { if (running) return; prog = []; drawTrack(); hideToast(); resetAll(); };
$('hintBtn').innerHTML = icon('bulb', '#1f5f7a');
$('goHome').innerHTML = `${icon('home', '#1f5f7a')}<span>처음으로</span>`;
$('goHome').onclick = () => !running && (closeModal(), showHome());
$('hintBtn').onclick = () => {
  if (running) return;
  resetAll();
  world.showTrail(simulate(LEVELS[lvIdx].map, LEVELS[lvIdx].sol).path);
  toast('반짝이는 점을 따라가 봐요');
};
const drawSound = () => { $('soundBtn').innerHTML = icon(muted ? 'mute' : 'sound', '#1f5f7a'); };
$('soundBtn').onclick = () => { muted = !muted; localStorage.setItem('robot-island-mute', muted ? '1' : '0'); drawSound(); };
drawSound();

// 시험용 손잡이
window.__game = { load, run, setProg: p => { prog = JSON.parse(JSON.stringify(p)); drawTrack(); }, LEVELS, get running() { return running; } };

// ---------- 첫 화면 ----------
// 이어서 할 단계: 아직 못 깬 첫 단계 (레벨 안으로 좁힐 수 있음)
const nextOf = lv => { const ks = LEVELS.map((l, k) => k).filter(k => lv == null || LEVELS[k].lv === lv); return ks.find(k => !saved[k]) ?? ks[0]; };
// 첫 화면 그림(home.jpg, 제미나이) 속 섬 자리 — 그림 크기에 대한 % [왼쪽, 위, 너비, 높이]
// 그림(21:9) 속 섬 자리 [왼쪽, 위, 너비, 높이] %, 진행 표시 자리 [x, y] % — 이름표는 그림에 있음
const ISLE_BOX = { 1: [4, 57, 23, 38], 2: [18.4, 31, 19.6, 33], 3: [39.2, 37.5, 21, 35], 4: [62.6, 31, 19.6, 33], 5: [74.3, 57.5, 22, 39] };
const PROG_AT = { 1: [20.3, 92.6], 2: [32.7, 60.4], 3: [55.1, 68.4], 4: [78.9, 60.4], 5: [91.2, 93] };
function showHome() {
  closeModal(); hideToast();
  const k = nextOf(), lv = LEVELS[k];
  document.body.classList.add('home');
  $('home').hidden = false;
  world.setRoom(null);
  const started = Object.keys(saved).length > 0;
  $('resume').textContent = started ? `이어서 하기 · 레벨${lv.lv} ${lv.no}단계` : '';
  $('resume').hidden = !started;
  $('homeStart').onclick = () => load(k);
  // 그림 속 섬을 누르면 그 레벨로
  $('isles').innerHTML = ISLANDS.map(x => {
    const [l, t, w, h] = ISLE_BOX[x.lv];
    const [px, py] = PROG_AT[x.lv];
    return `<button class="hot isle ${x.theme}" data-lv="${x.lv}" style="left:${l}%;top:${t}%;width:${w}%;height:${h}%" aria-label="레벨${x.lv} ${x.name}"></button>
      <span class="prog ${x.theme}" style="left:${px}%;top:${py}%">${SHORT[x.lv]} ${got(x.lv).length}/${wearables(x.lv).length}</span>`;
  }).join('');
  $('isles').querySelectorAll('.isle').forEach(b => b.onclick = () => load(nextOf(+b.dataset.lv)));
  history.replaceState(null, '', location.pathname);
}
function leaveHome() {
  if (!document.body.classList.contains('home')) return;
  document.body.classList.remove('home'); $('home').hidden = true;
}

const fromHash = parseInt(location.hash.slice(1), 10);
if (fromHash >= 1 && fromHash <= LEVELS.length) load(fromHash - 1); else showHome();
