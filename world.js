// 3D 섬과 로봇 (임시 모델: 코드로 만든 도형 — 나중에 트리포 GLB로 교체)
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { makeItem, SLOT } from './items.js';

const THEMES = {
  // sky·sunC·sunI = 하늘빛·햇빛 색·세기, fx = 떠다니는 것
  grass: { sky: '#cfeefa', sunC: '#fff1d6', sunI: 2.4, fx: null, sea: '#2fa7c0', shallow: '#6fd3df', sand: '#f1d6a0', grassA: '#8cc96b', grassB: '#7dbd5e', tree: 'round', leaf: '#4f9e4a', leaf2: '#4f9e4a', decor: null },
  spring: { sky: '#ffe0ec', sunC: '#ffe6ee', sunI: 2.35, fx: 'petal', sea: '#4fc3c4', shallow: '#a3ece2', sand: '#f6dcb0', grassA: '#a6d97a', grassB: '#97cd6b', tree: 'round', leaf: '#ffb7d0', leaf2: '#ffd3e3', decor: ['#ffffff', '#ffd23f', '#ff9cc8'] },
  summer: { sky: '#e2fbff', sunC: '#ffffff', sunI: 2.75, fx: 'glint', sea: '#12bdb0', shallow: '#86f1e3', sand: '#f7e2a8', grassA: '#7fd36a', grassB: '#70c85c', tree: 'palm', leaf: '#3fa34d', leaf2: '#56b85a', decor: null },
  autumn: { sky: '#ffd8b0', sunC: '#ffc38a', sunI: 2.45, fx: 'leaf', sea: '#2b8f98', shallow: '#7cc8c3', sand: '#f0d3a0', grassA: '#d9c46a', grassB: '#cdb65c', tree: 'round', leaf: '#e8743b', leaf2: '#f2a33a', decor: ['#e8743b', '#d9452f', '#f2a33a'] },
  winter: { sky: '#dce9ff', sunC: '#e4eeff', sunI: 2.1, fx: 'snow', sea: '#5b86a2', shallow: '#b3d4e2', sand: '#e6eef5', grassA: '#f4f8fc', grassB: '#e4edf5', tree: 'pine', leaf: '#2f7d55', leaf2: '#ffffff', decor: null },
};
let C = THEMES.grass;
const FACE = { down: 0, right: Math.PI / 2, up: Math.PI, left: -Math.PI / 2 };
const DIR = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
const ease = t => t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2;

export function createWorld(container) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  container.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 200);
  const hemi = new THREE.HemisphereLight('#cfeefa', '#8a7a5a', 1.15); scene.add(hemi);
  const sun = new THREE.DirectionalLight('#fff1d6', 2.4);
  sun.position.set(-5, 10, 6);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -8, right: 8, top: 8, bottom: -8 });
  sun.shadow.bias = -0.0005;
  scene.add(sun);

  const mat = (c, extra = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.85, ...extra });
  const mesh = (geo, m, x, y, z, parent, shadow = true) => {
    const o = new THREE.Mesh(geo, m);
    o.position.set(x, y, z); o.castShadow = shadow; o.receiveShadow = true;
    parent.add(o); return o;
  };

  // ---------- 로봇 (한 번만 만들고 단계마다 옮김) ----------
  const robot = new THREE.Group();
  const body = new THREE.Group(); robot.add(body);
  // 처음엔 아무것도 없는 네모 상자 — 다리·머리·눈… 은 부품으로 하나씩 붙음
  mesh(new RoundedBoxGeometry(0.5, 0.42, 0.42, 4, 0.14), mat('#f4f6fa', { roughness: 0.5 }), 0, 0.42, 0, body);
  scene.add(robot);
  const worn = new THREE.Group(); body.add(worn);
  const LIFT = 0.15; // 다리가 없으면 상자가 땅에 닿게 내림
  const putOn = (obj, id) => {
    const [x, y, z, rx, ry, rz, s] = SLOT[id];
    obj.position.set(x, y, z); obj.rotation.set(rx, ry, rz); obj.scale.setScalar(s);
    worn.add(obj); obj.userData.id = id;
    if (id === 'legs') body.position.y = 0;
  };
  function setOutfit(ids) {
    worn.clear();
    body.position.y = -LIFT;
    ids.forEach(id => { if (SLOT[id]) putOn(makeItem(id), id); });
  }

  // 물보라 고리
  const splash = mesh(new THREE.TorusGeometry(0.3, 0.05, 8, 32), mat('#ffffff', { transparent: true, opacity: 0 }), 0, -0.3, 0, scene, false);
  splash.rotation.x = -Math.PI / 2;

  // ---------- 단계 불러오기 ----------
  let level = null, cols = 0, rows = 0, map = null;
  let gems = new Map(), blockers = new Map(), goal = null, boat = null, trail = [];
  const cell = (c, r) => [c - (cols - 1) / 2, r - (rows - 1) / 2];
  const Y0 = 0.16; // 로봇 발 높이

  function clearLevel() {
    if (!level) return;
    scene.remove(level);
    level.traverse(o => { if (o.geometry) o.geometry.dispose(); });
  }

  let itemId = null;
  function load(m, item, theme = 'grass') {
    C = THEMES[theme] || THEMES.grass;
    clearLevel();
    map = m; rows = m.length; cols = m[0].length; itemId = item;
    level = new THREE.Group(); scene.add(level);
    gems = new Map(); blockers = new Map(); goal = null; boat = null; trail = [];

    const span = Math.max(cols, rows * 1.15);
    const R = span * 0.62 + 1;
    const sea = mesh(new THREE.CircleGeometry(60, 64), mat(C.sea, { roughness: 0.4 }), 0, -0.55, 0, level, false);
    sea.rotation.x = -Math.PI / 2;
    const sh = mesh(new THREE.CircleGeometry(R, 64), mat(C.shallow, { roughness: 0.4 }), 0, -0.54, 0, level, false);
    sh.rotation.x = -Math.PI / 2;
    mesh(new RoundedBoxGeometry(cols + 1.2, 0.6, rows + 1.2, 4, 0.45), mat(C.sand), 0, -0.45, 0, level, false);
    hemi.color.set(C.sky); sun.color.set(C.sunC); sun.intensity = C.sunI;
    seasonFx(span, R);

    m.forEach((row, r) => [...row].forEach((ch, c) => {
      const [x, z] = cell(c, r);
      if (ch === '.') return;
      if (ch === 'W' || ch === 'B') {
        mesh(new THREE.BoxGeometry(1, 0.2, 1), mat(C.shallow, { roughness: 0.3 }), x, -0.22, z, level, false);
        if (ch === 'B') bridge(x, z);
        return;
      }
      mesh(new RoundedBoxGeometry(0.97, 0.36, 0.97, 3, 0.07), mat((r + c) % 2 ? C.grassA : C.grassB), x, -0.02, z, level);
      if (ch === 'T') blockers.set(`${c},${r}`, tree(x, z));
      if (ch === 'R') blockers.set(`${c},${r}`, rock(x, z));
      if (ch === 'J') gems.set(`${c},${r}`, gem(x, z));
      if (ch === 'F') item === 'boat' ? makeDock(x, z) : makeGoal(x, z);
      if (ch === 'S') { start = [c, r]; }
      if (C.decor && ch === 'G' && (c * 7 + r * 13) % 3 === 0) flowers(x, z, c + r);
    }));

    const dist = Math.max(0.78, span / 6 * 1.05);
    camera.position.set(0, 8.6 * dist, 9.6 * dist);
    camera.lookAt(0, -0.2, -0.45 * dist);
    camBase = camera.position.clone();
    reset();
    resize();
  }
  let start = [0, 0], camBase = null, orbit = false;
  // 메인 화면용: 카메라가 섬 둘레를 천천히 돎
  function showcase(on = true) { orbit = on; }

  function bridge(x, z) {
    const wood = mat('#b5834f'), dark = mat('#8a5c33');
    for (let i = 0; i < 5; i++) mesh(new RoundedBoxGeometry(0.9, 0.08, 0.17, 2, 0.03), wood, x, 0.08, z - 0.4 + i * 0.2, level);
    [-0.44, 0.44].forEach(dx => mesh(new RoundedBoxGeometry(0.07, 0.24, 1.0, 2, 0.03), dark, x + dx, 0.2, z, level));
  }
  function tree(x, z) {
    const g = new THREE.Group(); g.position.set(x, 0, z); level.add(g);
    if (C.tree === 'palm') {
      const bark = mat('#b0855a');
      for (let i = 0; i < 4; i++) mesh(new THREE.CylinderGeometry(0.07, 0.09, 0.26, 10), bark, i * 0.03, 0.3 + i * 0.24, 0, g).rotation.z = -0.08;
      const leaf = mat(C.leaf);
      for (let i = 0; i < 6; i++) {
        const a = i / 6 * Math.PI * 2, l = mesh(new THREE.SphereGeometry(0.3, 14, 10), leaf, 0.09 + Math.cos(a) * 0.24, 1.18, Math.sin(a) * 0.24, g);
        l.scale.set(1, 0.18, 0.4); l.rotation.y = -a; l.rotation.z = -0.35;
      }
      [[0.04, 0.06], [0.14, -0.05], [0.06, -0.1]].forEach(([dx, dz]) => mesh(new THREE.SphereGeometry(0.06, 10, 8), mat('#7a4a26'), 0.09 + dx, 1.08, dz, g));
      return g;
    }
    if (C.tree === 'pine') {
      mesh(new THREE.CylinderGeometry(0.07, 0.09, 0.3, 10), mat('#7a4a26'), 0, 0.3, 0, g);
      const green = mat(C.leaf), snow = mat('#ffffff', { roughness: 0.9 });
      [[0.42, 0.44, 0.6], [0.33, 0.38, 0.86], [0.22, 0.32, 1.1]].forEach(([r, h, y]) => {
        mesh(new THREE.ConeGeometry(r, h, 16), green, 0, y, 0, g);
        mesh(new THREE.ConeGeometry(r * 0.55, h * 0.45, 16), snow, 0, y + h * 0.3, 0, g);
      });
      return g;
    }
    mesh(new THREE.CylinderGeometry(0.09, 0.13, 0.5, 10), mat('#8b5a35'), 0, 0.4, 0, g);
    const leaf = mat(C.leaf), leaf2 = mat(C.leaf2);
    mesh(new THREE.SphereGeometry(0.36, 20, 16), leaf, 0, 0.85, 0, g);
    mesh(new THREE.SphereGeometry(0.26, 20, 16), leaf2, -0.2, 0.72, 0.12, g);
    mesh(new THREE.SphereGeometry(0.24, 20, 16), leaf2, 0.2, 0.75, 0.08, g);
    return g;
  }
  // 봄섬 풀밭의 작은 꽃 (보석·준비물과 헷갈리지 않게 아주 작고 낮게)
  function flowers(x, z, seed) {
    const cols = C.decor;
    [[-0.3, -0.28], [0.28, 0.3], [0.3, -0.25]].slice(0, 2 + seed % 2).forEach(([dx, dz], i) => {
      const c = mat(cols[(seed + i) % 3]);
      for (let k = 0; k < 4; k++) { const a = k / 4 * Math.PI * 2; mesh(new THREE.SphereGeometry(0.035, 8, 6), c, x + dx + Math.cos(a) * 0.04, 0.18, z + dz + Math.sin(a) * 0.04, level, false); }
      mesh(new THREE.SphereGeometry(0.025, 8, 6), mat('#ffb300'), x + dx, 0.2, z + dz, level, false);
    });
  }
  function rock(x, z) {
    const g = new THREE.Group(); g.position.set(x, 0, z); level.add(g);
    const a = mesh(new THREE.DodecahedronGeometry(0.3, 0), mat('#a4a9b0', { flatShading: true }), 0, 0.32, 0, g);
    a.scale.set(1.15, 0.8, 1);
    mesh(new THREE.DodecahedronGeometry(0.16, 0), mat('#b9bec4', { flatShading: true }), 0.26, 0.25, 0.18, g);
    return g;
  }
  function gem(x, z) {
    const g = mesh(new THREE.OctahedronGeometry(0.24, 0),
      mat('#ff5fa2', { flatShading: true, roughness: 0.25, emissive: '#ff2f86', emissiveIntensity: 0.35 }), x, 0.62, z, level);
    g.scale.y = 1.35;
    g.userData.home = [x, z];
    return g;
  }
  // 준비물: 칸 위에 떠서 빙글빙글
  function makeGoal(x, z) {
    mesh(new THREE.CylinderGeometry(0.34, 0.38, 0.05, 28), mat('#fff3b0', { transparent: true, opacity: 0.75, emissive: '#ffe14d', emissiveIntensity: 0.3 }), x, 0.18, z, level, false);
    goal = makeItem(itemId);
    // 작은 준비물(나침반·배지 등)도 섬 위에서 잘 보이게 크기를 맞춤
    const size = new THREE.Box3().setFromObject(goal).getSize(new THREE.Vector3());
    const s = Math.min(3.2, Math.max(1.4, 0.62 / Math.max(size.x, size.y, size.z)));
    goal.scale.setScalar(s);
    goal.position.set(x, 0.65, z);
    goal.userData.home = [x, z]; goal.userData.s = s;
    level.add(goal);
  }
  // 마지막 단계: 나무 선착장과 배
  function makeDock(x, z) {
    const wood = mat('#b5834f');
    for (let i = 0; i < 4; i++) mesh(new RoundedBoxGeometry(0.2, 0.08, 0.92, 2, 0.03), wood, x - 0.33 + i * 0.22, 0.2, z, level);
    boat = makeItem('boat');
    boat.position.set(x + 1.35, -0.5, z);
    boat.rotation.y = Math.PI;
    level.add(boat);
  }

  // ---------- 움직임 ----------
  const tweens = [];
  let busy = false;
  const tween = (ms, fn) => new Promise(res => tweens.push({ t0: performance.now(), ms, fn, res }));
  const wait = ms => tween(ms, () => {});
  let face = 0;

  async function turn(dir) {
    const to = FACE[dir];
    let d = to - face; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI;
    if (Math.abs(d) < 0.01) return;
    const from = face;
    await tween(180, t => { robot.rotation.y = from + d * ease(t); });
    face = to; robot.rotation.y = to;
  }
  async function move(dir, c, r) {
    busy = true;
    await turn(dir);
    const [fx, fz] = [robot.position.x, robot.position.z], [tx, tz] = cell(c, r);
    await tween(480, t => {
      const e = ease(t);
      robot.position.set(fx + (tx - fx) * e, Y0 + Math.sin(Math.PI * t) * 0.18, fz + (tz - fz) * e);
    });
    busy = false;
  }
  async function bump(dir) {
    busy = true;
    await turn(dir);
    const [dx, dz] = DIR[dir], [fx, fz] = [robot.position.x, robot.position.z];
    await tween(200, t => robot.position.set(fx + dx * 0.3 * t, Y0, fz + dz * 0.3 * t));
    const key = (() => { const c = Math.round(fx + (cols - 1) / 2) + dx, r = Math.round(fz + (rows - 1) / 2) + dz; return `${c},${r}`; })();
    const ob = blockers.get(key);
    await tween(420, t => {
      const s = Math.sin(t * Math.PI * 6) * (1 - t);
      robot.position.set(fx + dx * 0.3 * (1 - t), Y0, fz + dz * 0.3 * (1 - t));
      body.rotation.z = s * 0.25;
      if (ob) ob.rotation.z = s * 0.12;
    });
    body.rotation.z = 0; if (ob) ob.rotation.z = 0;
    busy = false;
  }
  async function fall(dir) {
    busy = true;
    await turn(dir);
    const [dx, dz] = DIR[dir], [fx, fz] = [robot.position.x, robot.position.z];
    await tween(420, t => robot.position.set(fx + dx * 0.75 * t, Y0 + Math.sin(Math.PI * t) * 0.25, fz + dz * 0.75 * t));
    const [sx, sz] = [robot.position.x, robot.position.z];
    splash.position.set(sx, -0.3, sz);
    await tween(650, t => {
      robot.position.y = Y0 - t * 1.4;
      body.rotation.x = t * 0.6;
      splash.scale.setScalar(1 + t * 2.2);
      splash.material.opacity = 0.9 * (1 - t);
    });
    robot.visible = false; splash.material.opacity = 0;
    busy = false;
  }
  async function pick(c, r) {
    busy = true;
    const g = gems.get(`${c},${r}`);
    await tween(420, t => {
      robot.position.y = Y0 + Math.sin(Math.PI * t) * 0.3;
      if (g) { g.position.y = 0.62 + t * 1.2; g.scale.setScalar(1 - t * 0.9); g.scale.y *= 1.35; }
    });
    if (g) g.visible = false;
    busy = false;
  }
  async function nopick() {
    busy = true;
    await tween(600, t => { body.rotation.y = Math.sin(t * Math.PI * 4) * 0.5 * (1 - t); });
    body.rotation.y = 0;
    busy = false;
  }
  async function celebrate() {
    busy = true;
    const f0 = face;
    await tween(1100, t => {
      robot.position.y = Y0 + Math.abs(Math.sin(t * Math.PI * 2)) * 0.45;
      robot.rotation.y = f0 + t * Math.PI * 2;
    });
    robot.rotation.y = f0;
    busy = false;
  }

  // 준비물이 로봇에게 날아와 입혀짐 → 한 바퀴 돌며 자랑
  async function equip(mode = 'wear', order = []) {
    busy = true;
    if (goal && mode === 'keep' && roomKind && portraitEl) {
      // 1) 섬 위 물건이 오른쪽 위 '내 집/창고' 창으로 날아감 (창이 위에 덮여 있어 창 안으로 쏙 들어가 보임)
      goal.userData.flying = true;
      goal.traverse(o => { if (o.isMesh) { o.userData.cs ??= o.castShadow; o.castShadow = false; } }); // 하늘 높이 뜨면 그림자가 바다에 떨어져 엉뚱한 데로 가는 것처럼 보임
      const from = goal.position.clone(), s0 = goal.scale.x;
      const [sx, sy, sz] = roomSpot(itemId, order);
      const c = renderer.domElement.getBoundingClientRect(), p = portraitEl.getBoundingClientRect();
      roomCam(p.width / p.height);
      const v = new THREE.Vector3(ROOM.x + sx, sy, sz).project(pcam); // 창 안 자리 → 창 위 위치
      const px = p.left - c.left + (v.x + 1) / 2 * p.width, py = p.top - c.top + (1 - v.y) / 2 * p.height;
      const ray = new THREE.Vector3(px / c.width * 2 - 1, 1 - py / c.height * 2, 0.5).unproject(camera).sub(camera.position).normalize();
      const to = camera.position.clone().addScaledVector(ray, camera.position.distanceTo(from) * 0.55);
      await tween(750, t => {
        const e = t * t * (3 - 2 * t);
        goal.position.lerpVectors(from, to, e); goal.position.y += Math.sin(Math.PI * t) * 0.9;
        goal.scale.setScalar(s0 * (1 - 0.45 * e)); goal.rotation.y += 0.2;
      });
      goal.visible = false;
      // 2) 창 안(집·창고)에서 앞쪽으로 들어와 제자리에 놓임
      const o = makeItem(itemId); fit(o, roomSize(itemId)); const s1 = o.scale.x;
      rooms[roomKind].userData.items.add(o);
      const a = new THREE.Vector3(sx * 0.5, sy + 0.5, 1.6), b = new THREE.Vector3(sx, sy, sz);
      await tween(550, t => {
        const e = 1 - (1 - t) ** 3;
        o.position.lerpVectors(a, b, e); o.position.y += Math.sin(Math.PI * t) * 0.25;
        o.scale.setScalar(s1 * (1.6 - 0.6 * e)); o.rotation.y = (1 - e) * Math.PI * 2;
      });
    } else if (goal && mode === 'keep') {
      goal.userData.flying = true;
      const from = goal.position.clone(), s0 = goal.scale.x;
      await tween(800, t => {
        goal.position.set(from.x + t * 2.5, from.y + t * 3.2, from.z - t * 1.5);
        goal.scale.setScalar(s0 * (1 - t * 0.7)); goal.rotation.y += 0.2;
      });
      goal.visible = false;
    } else if (goal) {
      goal.userData.flying = true;
      const from = goal.position.clone(), s0 = goal.scale.x;
      const to = new THREE.Vector3(robot.position.x, 1.5, robot.position.z);
      await tween(650, t => {
        goal.position.lerpVectors(from, to, t); goal.position.y += Math.sin(Math.PI * t) * 0.8;
        goal.scale.setScalar(s0 + (1 - s0) * t);
      });
      goal.visible = false;
      putOn(makeItem(itemId), itemId);
    }
    await celebrate();
    busy = false;
  }
  // 마지막: 배에 올라타서 떠나기
  async function sail() {
    busy = true;
    await turn('right');
    const [fx, fz] = [robot.position.x, robot.position.z], bx = boat.position.x;
    await tween(600, t => robot.position.set(fx + (bx - fx) * t, Y0 + Math.sin(Math.PI * t) * 0.5 - 0.42 * t, fz));
    const r0 = robot.position.x, b0 = boat.position.x;
    await tween(3200, t => {
      const d = t * t * 7;
      boat.position.x = b0 + d; robot.position.x = r0 + d;
      boat.rotation.z = Math.sin(t * 20) * 0.04; robot.rotation.z = boat.rotation.z;
    });
    busy = false;
  }

  // 레벨2 시작: 배를 타고 섬 왼쪽에서 들어와 출발 칸에 내림
  async function arrive() {
    busy = true;
    const [sx, sz] = cell(start[0], start[1]);
    const ship = makeItem('boat'); level.add(ship);
    const bx = sx - 1.45, far = bx - 7;
    ship.position.set(far, -0.5, sz);
    face = FACE.right; robot.rotation.set(0, face, 0);
    robot.position.set(far, Y0 - 0.42, sz);
    await tween(2600, t => {
      const e = 1 - (1 - t) ** 3, x = far + (bx - far) * e;
      ship.position.x = x; robot.position.x = x;
      ship.rotation.z = Math.sin(t * 18) * 0.03 * (1 - t); robot.rotation.z = ship.rotation.z;
    });
    robot.rotation.z = 0;
    await tween(550, t => robot.position.set(bx + (sx - bx) * t, Y0 - 0.42 * (1 - t) + Math.sin(Math.PI * t) * 0.45, sz));
    await turn('down');
    busy = false;
  }

  function reset() {
    if (goal) { goal.traverse(o => { if (o.isMesh && o.userData.cs !== undefined) o.castShadow = o.userData.cs; }); const [x, z] = goal.userData.home; goal.visible = true; goal.userData.flying = false; goal.position.set(x, 0.65, z); goal.scale.setScalar(goal.userData.s); }
    if (boat) { boat.position.x = cell(cols - 1, 0)[0] + 1.35; boat.rotation.z = 0; }
    tweens.length = 0; busy = false;
    const [x, z] = cell(start[0], start[1]);
    robot.position.set(x, Y0, z); robot.visible = true;
    face = 0; robot.rotation.set(0, 0, 0); body.rotation.set(0, 0, 0);
    gems.forEach(g => { g.visible = true; g.position.y = 0.62; g.scale.set(1, 1.35, 1); });
  }

  function showTrail(cells) {
    clearTrail();
    cells.forEach(([c, r], i) => {
      const [x, z] = cell(c, r);
      const d = mesh(new THREE.CircleGeometry(0.13, 24), mat('#ffffff', { transparent: true, opacity: 0.85 }), x, 0.17, z, level, false);
      d.rotation.x = -Math.PI / 2; d.userData.i = i;
      trail.push(d);
    });
  }
  function clearTrail() { trail.forEach(d => level.remove(d)); trail = []; }

  // ---------- 계절 효과: 벚꽃잎·물결 반짝임·단풍잎·눈(+얼음 조각) ----------
  let fx = null, floes = [], lastT = 0;
  const rnd = (a, b) => a + Math.random() * (b - a);
  const dummy = new THREE.Object3D();
  function seasonFx(span, R) {
    fx = null; floes = [];
    const kind = C.fx; if (!kind) return;
    const W = span * 1.7 + 4;
    let geo, m, N;
    if (kind === 'glint') { geo = new THREE.CircleGeometry(0.11, 12); geo.rotateX(-Math.PI / 2); geo.scale(2.2, 1, 0.28); m = new THREE.MeshBasicMaterial({ color: '#f2fffd', transparent: true, opacity: 0.6 }); N = 28; }
    else if (kind === 'snow') { geo = new THREE.SphereGeometry(0.028, 6, 4); m = new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.85 }); N = 30; }
    else { geo = new THREE.SphereGeometry(0.065, 8, 6); geo.scale(1, 0.22, 0.62); m = new THREE.MeshStandardMaterial({ roughness: 0.7, side: THREE.DoubleSide }); N = kind === 'leaf' ? 14 : 18; }
    const im = new THREE.InstancedMesh(geo, m, N); im.frustumCulled = false; level.add(im);
    const cols2 = kind === 'petal' ? ['#ffbcd3', '#ffd8e6', '#fff0f5'] : ['#e8743b', '#d9452f', '#f2a33a', '#c9622a'];
    const data = [];
    for (let i = 0; i < N; i++) {
      const d = { x: rnd(-W / 2, W / 2), y: rnd(0, 6), z: rnd(-W / 2, W / 2), s: rnd(0.7, 1.3), ph: rnd(0, 6.3), sp: rnd(0.6, 1.1) };
      if (kind === 'glint') { const a = rnd(0, 6.3), rr = rnd(R + 0.4, R + W * 0.5); d.x = Math.cos(a) * rr; d.z = Math.sin(a) * rr; d.y = -0.535; }
      if (kind === 'petal' || kind === 'leaf') im.setColorAt(i, new THREE.Color(cols2[i % cols2.length]));
      data.push(d);
    }
    fx = { im, data, kind, W };
    if (kind === 'snow') { // 바다 위 얼음 조각
      const ice = mat('#f4f9ff', { roughness: 0.35 });
      for (let i = 0; i < 4; i++) {
        const a = i / 4 * Math.PI * 2 + 0.4, rr = R + 1 + (i % 2) * 1.4, r0 = 0.18 + (i % 2) * 0.08;
        const f = mesh(new THREE.CylinderGeometry(r0, r0 * 1.08, 0.14, 6), ice, Math.cos(a) * rr, -0.5, Math.sin(a) * rr, level, false);
        f.rotation.y = i; f.userData.ph = i * 1.7; floes.push(f);
      }
    }
  }
  function stepFx(t, dt) {
    floes.forEach(f => { f.position.y = -0.5 + Math.sin(t * 1.2 + f.userData.ph) * 0.025; });
    if (!fx) return;
    const { im, data, kind, W } = fx;
    data.forEach((d, i) => {
      if (kind === 'glint') {
        const k = Math.max(0, Math.sin(t * 1.8 * d.sp + d.ph)) ** 4 * d.s;
        dummy.position.set(d.x, d.y, d.z); dummy.rotation.set(0, 0, 0); dummy.scale.setScalar(k * 1.2 + 0.001);
      } else {
        const fall = kind === 'snow' ? 0.28 : 0.2;
        d.y -= dt * fall * d.sp; d.x += Math.sin(t * 0.6 + d.ph) * dt * 0.18;
        if (d.y < -0.5) { d.y = rnd(4.5, 6); d.x = rnd(-W / 2, W / 2); d.z = rnd(-W / 2, W / 2); }
        dummy.position.set(d.x, d.y, d.z);
        dummy.rotation.set(t * 0.5 * d.sp + d.ph, t * 0.35 * d.sp, Math.sin(t * 0.6 + d.ph) * 0.6);
        dummy.scale.setScalar(d.s);
      }
      dummy.updateMatrix(); im.setMatrixAt(i, dummy.matrix);
    });
    im.instanceMatrix.needsUpdate = true;
  }

  // ---------- 그리기 ----------
  function resize() {
    const w = container.clientWidth, h = container.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h; camera.updateProjectionMatrix();
    renderer.render(scene, camera);
  }
  new ResizeObserver(resize).observe(container);

  // ---------- 내 창고 · 내 집 ----------
  const ROOM = new THREE.Vector3(300, 0, 0);
  const rooms = {}; let roomKind = null;
  const fit = (o, size) => { const b = new THREE.Box3().setFromObject(o).getSize(new THREE.Vector3()); o.scale.setScalar(size / Math.max(b.x, b.y, b.z)); return o; };
  function buildBarn() {
    const g = new THREE.Group(); g.position.copy(ROOM); scene.add(g);
    const lamp = new THREE.PointLight('#ffe6c4', 4, 7, 1.2); lamp.position.set(0, 1.8, 1.2); g.add(lamp);
    mesh(new THREE.BoxGeometry(2.8, 0.1, 1.8), mat('#b98a5a'), 0, -0.05, 0, g);
    mesh(new THREE.BoxGeometry(2.8, 2.3, 0.1), mat('#c8553d'), 0, 1.1, -0.8, g);
    for (let i = 0; i < 6; i++) mesh(new THREE.BoxGeometry(0.02, 2.3, 0.02), mat('#a9442f'), -1.15 + i * 0.46, 1.1, -0.74, g, false);
    [-1.3, 1.3].forEach(x => mesh(new THREE.BoxGeometry(0.1, 2.3, 1.8), mat('#b84a33'), x, 1.1, 0, g));
    const wood = mat('#8a5c33');
    [0.1, 0.75, 1.4].forEach(y => mesh(new THREE.BoxGeometry(2.4, 0.06, 0.55), wood, 0, y, -0.45, g));
    [-0.37, 0.37].forEach(x => mesh(new THREE.BoxGeometry(0.05, 1.36, 0.55), wood, x, 0.75, -0.45, g));
    g.userData.items = new THREE.Group(); g.add(g.userData.items);
    return g;
  }
  const BARN_SPOT = i => [(-0.75 + (i % 3) * 0.75), 1.4 - Math.floor(i / 3) * 0.65 + 0.2, -0.42];
  function buildHouse() {
    const g = new THREE.Group(); g.position.copy(ROOM); scene.add(g);
    const lamp = new THREE.PointLight('#ffe6c4', 4, 7, 1.2); lamp.position.set(0, 1.8, 1.2); g.add(lamp);
    mesh(new THREE.BoxGeometry(2.8, 0.1, 1.9), mat('#d9b48a'), 0, -0.05, 0, g);
    mesh(new THREE.BoxGeometry(2.8, 2.1, 0.1), mat('#f3dfc6'), 0, 1.0, -0.8, g);
    mesh(new THREE.BoxGeometry(2.8, 0.45, 0.12), mat('#c98d5a'), 0, 0.22, -0.78, g);
    [-1.35, 1.35].forEach(x => mesh(new THREE.BoxGeometry(0.1, 2.1, 1.9), mat('#ead2b4'), x, 1.0, 0, g));
    // 창문(밖에 눈)
    mesh(new THREE.BoxGeometry(0.66, 0.56, 0.06), mat('#ffffff'), -0.15, 1.1, -0.74, g);
    mesh(new THREE.BoxGeometry(0.56, 0.46, 0.04), mat('#a9d8f0', { emissive: '#7fc4e8', emissiveIntensity: 0.3 }), -0.15, 1.1, -0.71, g, false);
    mesh(new THREE.BoxGeometry(0.03, 0.46, 0.05), mat('#ffffff'), -0.15, 1.1, -0.69, g, false);
    mesh(new THREE.BoxGeometry(0.56, 0.03, 0.05), mat('#ffffff'), -0.15, 1.1, -0.69, g, false);
    // 벽난로
    mesh(new THREE.BoxGeometry(0.74, 0.62, 0.3), mat('#b5533c'), 0.72, 0.31, -0.62, g);
    mesh(new THREE.BoxGeometry(0.42, 0.34, 0.02), mat('#2b1d1a'), 0.72, 0.22, -0.465, g, false);
    mesh(new THREE.ConeGeometry(0.1, 0.2, 10), mat('#ff9a2a', { emissive: '#ff6a00', emissiveIntensity: 1 }), 0.72, 0.15, -0.5, g, false);
    mesh(new THREE.BoxGeometry(0.84, 0.06, 0.38), mat('#7a4a26'), 0.72, 0.65, -0.6, g);
    g.userData.items = new THREE.Group(); g.add(g.userData.items);
    return g;
  }
  // 장식마다 정해진 자리 [x, y, z, 크기]
  const HOUSE_SPOT = {
    xtree: [-0.85, 0.5, -0.3, 1.0], tstar: [-0.85, 1.1, -0.3, 0.24], gift: [-0.42, 0.13, 0.15, 0.28],
    wreath: [0.72, 1.2, -0.72, 0.4], stocking: [0.55, 0.47, -0.42, 0.3], lights: [-0.15, 1.62, -0.72, 1.6],
    bell: [-0.15, 1.5, -0.72, 0.2], candycane: [0.3, 1.1, -0.72, 0.34], snowman: [0.35, 0.21, 0.3, 0.44],
  };
  const roomSpot = (id, order) => roomKind === 'barn' ? BARN_SPOT(Math.max(0, order.indexOf(id))) : HOUSE_SPOT[id];
  const roomSize = id => roomKind === 'barn' ? 0.42 : HOUSE_SPOT[id][3];
  // kind: 'barn' | 'house' | null(로봇) — ids: 지금까지 모은 것 (순서대로)
  function setRoom(kind, ids = [], order = []) {
    roomKind = kind;
    Object.entries(rooms).forEach(([k, r]) => { r.visible = k === kind; }); // 창고·집이 같은 자리라 하나만 보이게
    if (!kind) return;
    const g = rooms[kind] ||= kind === 'barn' ? buildBarn() : buildHouse();
    g.visible = true;
    const box = g.userData.items; box.clear();
    ids.forEach(id => {
      const o = makeItem(id);
      const [x, y, z] = roomSpot(id, order); fit(o, roomSize(id)); o.position.set(x, y, z);
      box.add(o);
    });
  }

  // "내 로봇" 창: 같은 장면을 로봇 가까이에서 한 번 더 그림 (빙글 돌며 등 쪽 준비물도 보이게)
  const pcam = new THREE.PerspectiveCamera(30, 1, 0.1, 50);
  let portraitEl = null;
  function roomCam(asp) {
    pcam.position.set(ROOM.x, 1.15, 5.1);
    pcam.lookAt(ROOM.x, 0.85, -0.3);
    pcam.aspect = asp; pcam.updateProjectionMatrix(); pcam.updateMatrixWorld();
  }
  function portrait(el) { portraitEl = el; }
  function drawPortrait(t) {
    if (!portraitEl) return;
    const c = renderer.domElement.getBoundingClientRect(), p = portraitEl.getBoundingClientRect();
    const w = p.width, h = p.height, x = p.left - c.left, y = c.bottom - p.bottom;
    if (w < 10) return;
    if (roomKind) roomCam(w / h);
    else {
      const a = t * 0.6, rp = robot.position;
      pcam.position.set(rp.x + Math.sin(a) * 3.6, rp.y + 1.7, rp.z + Math.cos(a) * 3.6);
      pcam.lookAt(rp.x, rp.y + 0.68, rp.z);
    }
    pcam.aspect = w / h; pcam.updateProjectionMatrix();
    renderer.setScissorTest(true);
    renderer.setScissor(x, y, w, h); renderer.setViewport(x, y, w, h);
    renderer.setClearColor(roomKind ? '#f6ead6' : '#dff3fa', 1); renderer.clear();
    renderer.render(scene, pcam);
    renderer.setScissorTest(false);
    renderer.setClearColor('#000000', 0);
    renderer.setViewport(0, 0, c.width, c.height);
  }

  const clock = new THREE.Clock();
  renderer.setAnimationLoop(() => {
    const now = performance.now(), t = clock.getElapsedTime();
    for (let i = tweens.length - 1; i >= 0; i--) {
      const tw = tweens[i], k = Math.min(1, (now - tw.t0) / tw.ms);
      tw.fn(k);
      if (k >= 1) { tweens.splice(i, 1); tw.res(); }
    }
    gems.forEach(g => { if (g.visible && g.scale.x === 1) { g.rotation.y = t * 1.2; g.position.y = 0.62 + Math.sin(t * 2) * 0.05; } });
    if (goal && goal.visible && !goal.userData.flying) { goal.rotation.y = t * 1.1; goal.position.y = 0.65 + Math.sin(t * 2) * 0.06; }
    if (boat && !busy) boat.position.y = -0.5 + Math.sin(t * 1.6) * 0.03;
    if (!busy && robot.visible) robot.position.y = Y0 + Math.abs(Math.sin(t * 2.4)) * 0.03;
    trail.forEach(d => { d.material.opacity = 0.45 + 0.4 * Math.max(0, Math.sin(t * 4 - d.userData.i * 0.6)); });
    stepFx(t, Math.min(0.05, t - lastT)); lastT = t;
    if (orbit && camBase) {
      const a = t * 0.12, R = Math.hypot(camBase.x, camBase.z);
      camera.position.set(Math.sin(a) * R, camBase.y, Math.cos(a) * R);
      camera.lookAt(0, -0.2, 0);
    }
    renderer.render(scene, camera);
    drawPortrait(t);
  });

  return { load, reset, move, bump, fall, pick, nopick, celebrate, equip, sail, arrive, showcase, setOutfit, setRoom, portrait, wait, showTrail, clearTrail };
}
