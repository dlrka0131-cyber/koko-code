// 게임 규칙(화면과 상관없는 계산) — 시험할 때도 이걸로 정답을 돌려 봄
export const DIRS = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
const WALK = new Set(['S', 'F', 'J', 'G', 'B']);

export function parse(map) {
  const lv = { rows: map.length, cols: map[0].length, gems: new Set(), start: null, flag: null };
  map.forEach((row, r) => [...row].forEach((ch, c) => {
    if (ch === 'S') lv.start = [c, r];
    if (ch === 'F') lv.flag = [c, r];
    if (ch === 'J') lv.gems.add(`${c},${r}`);
  }));
  return lv;
}
const at = (map, c, r) => (map[r] && map[r][c]) || '.';

// 프로그램을 한 걸음씩 펼침: { node, path } — path는 화면에서 반짝일 블록 위치
export function* steps(prog, base = []) {
  for (let i = 0; i < prog.length; i++) {
    const b = prog[i], path = [...base, i];
    if (b.type === 'loop') for (let k = 0; k < b.n; k++) yield* steps(b.body, path);
    else yield { node: b, path };
  }
}

export function newState(map) {
  const p = parse(map);
  return { c: p.start[0], r: p.start[1], gems: new Set(p.gems), flag: p.flag };
}

// 한 걸음 실행 → 일어난 일
export function act(map, st, node) {
  if (node.type === 'move') {
    const [dc, dr] = DIRS[node.dir];
    const c = st.c + dc, r = st.r + dr, ch = at(map, c, r);
    if (ch === 'T' || ch === 'R') return { kind: 'bump', dir: node.dir, what: ch === 'T' ? '나무' : '바위' };
    if (!WALK.has(ch)) return { kind: 'fall', dir: node.dir };
    st.c = c; st.r = r;
    return { kind: 'move', dir: node.dir, c, r };
  }
  if (node.type === 'pick') {
    const k = `${st.c},${st.r}`;
    if (!st.gems.has(k)) return { kind: 'nopick' };
    st.gems.delete(k);
    return { kind: 'pick', c: st.c, r: st.r };
  }
}

export function isClear(st) {
  return st.gems.size === 0 && (!st.flag || (st.c === st.flag[0] && st.r === st.flag[1]));
}

// 처음부터 끝까지 한 번에 (힌트 길·시험용)
export function simulate(map, prog) {
  const st = newState(map), path = [];
  for (const { node } of steps(prog)) {
    const e = act(map, st, node);
    if (e.kind === 'move') path.push([e.c, e.r]);
    if (e.kind === 'bump' || e.kind === 'fall' || e.kind === 'nopick') return { ok: false, why: e.kind, path };
  }
  return { ok: isClear(st), path };
}
