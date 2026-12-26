// 부품·준비물·곡식·장식 (임시 모델) — makeItem(id)는 가운데가 (0,0,0)인 모델, SLOT은 로봇에 입힐 자리
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

const mat = (c, extra = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.7, ...extra });
function part(g, geo, m, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) {
  const o = new THREE.Mesh(geo, m);
  o.position.set(x, y, z); o.rotation.set(rx, ry, rz); o.castShadow = true;
  g.add(o); return o;
}
function star(r1, r2, depth) {
  const s = new THREE.Shape();
  for (let i = 0; i < 10; i++) {
    const r = i % 2 ? r2 : r1, a = Math.PI / 2 + i * Math.PI / 5;
    i ? s.lineTo(Math.cos(a) * r, Math.sin(a) * r) : s.moveTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  const g = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: true, bevelSize: 0.01, bevelThickness: 0.01, bevelSegments: 1 });
  g.center(); return g;
}

const BUILD = {
  hat(g) { // 밀짚모자
    part(g, new THREE.CylinderGeometry(0.42, 0.42, 0.04, 32), mat('#f2c95c'));
    part(g, new THREE.CylinderGeometry(0.24, 0.27, 0.2, 32), mat('#f2c95c'), 0, 0.11);
    part(g, new THREE.CylinderGeometry(0.275, 0.275, 0.06, 32), mat('#e4574f'), 0, 0.05);
  },
  bag(g) { // 배낭
    part(g, new RoundedBoxGeometry(0.42, 0.42, 0.2, 3, 0.08), mat('#e8894a'));
    part(g, new RoundedBoxGeometry(0.44, 0.16, 0.22, 3, 0.06), mat('#c96a30'), 0, 0.15, 0.01);
    part(g, new RoundedBoxGeometry(0.2, 0.12, 0.05, 2, 0.03), mat('#c96a30'), 0, -0.06, 0.11);
  },
  scarf(g) { // 목도리
    part(g, new THREE.TorusGeometry(0.24, 0.065, 12, 32), mat('#e4574f'), 0, 0, 0, Math.PI / 2);
    part(g, new RoundedBoxGeometry(0.11, 0.24, 0.06, 2, 0.03), mat('#e4574f'), 0.12, -0.13, 0.24, 0, 0, 0.25);
    part(g, new RoundedBoxGeometry(0.115, 0.04, 0.065, 2, 0.015), mat('#ffffff'), 0.15, -0.21, 0.24, 0, 0, 0.25);
  },
  boots(g) { // 장화 한 켤레
    [-0.13, 0.13].forEach(x => {
      part(g, new RoundedBoxGeometry(0.17, 0.2, 0.24, 2, 0.06), mat('#ffd23f'), x, 0, 0.01);
      part(g, new RoundedBoxGeometry(0.175, 0.04, 0.245, 2, 0.02), mat('#3a8fd8'), x, 0.08, 0.01);
    });
  },
  goggles(g) { // 고글
    const rim = mat('#5b6b80'), lens = mat('#8fe0ff', { roughness: 0.15, emissive: '#3fb6e0', emissiveIntensity: 0.25 });
    [-0.08, 0.08].forEach(x => {
      part(g, new THREE.TorusGeometry(0.065, 0.022, 10, 24), rim, x);
      part(g, new THREE.CircleGeometry(0.06, 24), lens, x, 0, 0.005);
    });
    part(g, new RoundedBoxGeometry(0.06, 0.03, 0.03, 1, 0.01), rim);
  },
  map(g) { // 둘둘 만 지도
    part(g, new THREE.CylinderGeometry(0.07, 0.07, 0.46, 20), mat('#f3e2b8'), 0, 0, 0, 0, 0, Math.PI / 2);
    [-0.1, 0.1].forEach(x => part(g, new THREE.CylinderGeometry(0.075, 0.075, 0.03, 20), mat('#d0463e'), x, 0, 0, 0, 0, Math.PI / 2));
  },
  bottle(g) { // 물병
    part(g, new THREE.CylinderGeometry(0.075, 0.075, 0.24, 20), mat('#4aa3e8', { roughness: 0.3 }));
    part(g, new THREE.CylinderGeometry(0.05, 0.05, 0.06, 16), mat('#ffffff'), 0, 0.15);
  },
  compass(g) { // 나침반
    part(g, new THREE.CylinderGeometry(0.1, 0.1, 0.035, 28), mat('#e8b93a', { metalness: 0.4, roughness: 0.35 }), 0, 0, 0, Math.PI / 2);
    part(g, new THREE.CircleGeometry(0.075, 28), mat('#ffffff'), 0, 0, 0.019);
    part(g, new THREE.ConeGeometry(0.02, 0.1, 8), mat('#e4574f'), 0, 0.03, 0.022);
  },
  lunch(g) { // 도시락
    part(g, new RoundedBoxGeometry(0.26, 0.16, 0.18, 2, 0.05), mat('#ff8fb8'));
    part(g, new RoundedBoxGeometry(0.27, 0.04, 0.19, 2, 0.02), mat('#ffffff'), 0, 0.03);
  },
  lamp(g) { // 머리 전등
    part(g, new THREE.CylinderGeometry(0.06, 0.07, 0.08, 20), mat('#3b4a5e'), 0, 0, 0, Math.PI / 2);
    part(g, new THREE.CircleGeometry(0.05, 20), mat('#fff6b0', { emissive: '#ffe14d', emissiveIntensity: 1.2 }), 0, 0, 0.041);
  },
  scope(g) { // 망원경
    part(g, new THREE.CylinderGeometry(0.06, 0.06, 0.3, 20), mat('#c58b3c', { metalness: 0.3, roughness: 0.4 }), -0.08, 0, 0, 0, 0, Math.PI / 2);
    part(g, new THREE.CylinderGeometry(0.045, 0.045, 0.22, 20), mat('#e0b25a', { metalness: 0.3, roughness: 0.4 }), 0.16, 0, 0, 0, 0, Math.PI / 2);
  },
  flower(g) { // 꽃
    const petal = mat('#ff7eb3');
    for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2; part(g, new THREE.SphereGeometry(0.055, 12, 10), petal, Math.cos(a) * 0.07, Math.sin(a) * 0.07); }
    part(g, new THREE.SphereGeometry(0.05, 12, 10), mat('#ffd23f'), 0, 0, 0.02);
  },
  flag(g) { // 작은 깃발
    part(g, new THREE.CylinderGeometry(0.015, 0.015, 0.5, 8), mat('#8a5c33'));
    part(g, new RoundedBoxGeometry(0.22, 0.14, 0.02, 1, 0.01), mat('#3fb35c'), 0.12, 0.17);
    part(g, star(0.04, 0.018, 0.01), mat('#ffffff'), 0.12, 0.17, 0.012);
  },
  badge(g) { // 별 배지
    part(g, star(0.09, 0.04, 0.03), mat('#ffcf3d', { metalness: 0.4, roughness: 0.3, emissive: '#ffb300', emissiveIntensity: 0.2 }));
  },
  // ---------- 레벨2 봄 꽃섬 옷 ----------
  crown(g) { // 꽃 왕관
    part(g, new THREE.TorusGeometry(0.24, 0.04, 10, 32), mat('#6fbf5a'), 0, 0, 0, Math.PI / 2);
    const cols = ['#ff7eb3', '#ffd23f', '#ffffff', '#b98cff', '#ff9f5a', '#7ec8ff'];
    cols.forEach((c, i) => {
      const a = i / cols.length * Math.PI * 2, x = Math.cos(a) * 0.24, z = Math.sin(a) * 0.24;
      for (let k = 0; k < 5; k++) { const b = k / 5 * Math.PI * 2; part(g, new THREE.SphereGeometry(0.035, 10, 8), mat(c), x + Math.cos(b) * 0.04, 0.05, z + Math.sin(b) * 0.04); }
      part(g, new THREE.SphereGeometry(0.03, 10, 8), mat('#ffcf3d'), x, 0.07, z);
    });
  },
  wings(g) { // 나비 날개
    const up = mat('#ff9cc8', { roughness: 0.5 }), low = mat('#b98cff', { roughness: 0.5 });
    [-1, 1].forEach(s => {
      const a = part(g, new THREE.SphereGeometry(0.2, 20, 14), up, s * 0.2, 0.1, 0, 0, 0, s * -0.5); a.scale.set(1, 0.75, 0.12);
      const b = part(g, new THREE.SphereGeometry(0.14, 20, 14), low, s * 0.16, -0.14, 0, 0, 0, s * 0.5); b.scale.set(1, 0.8, 0.12);
      part(g, new THREE.SphereGeometry(0.05, 12, 8), mat('#ffffff'), s * 0.24, 0.13, 0.025).scale.z = 0.3;
    });
  },
  lei(g) { // 꽃목걸이
    const cols = ['#ff7eb3', '#ffd23f', '#ffffff', '#ff9f5a'];
    for (let i = 0; i < 16; i++) {
      const a = i / 16 * Math.PI * 2;
      part(g, new THREE.SphereGeometry(0.05, 10, 8), mat(cols[i % 4]), Math.cos(a) * 0.25, Math.sin(a * 2) * 0.01, Math.sin(a) * 0.25);
    }
  },
  pinkboots(g) { // 분홍 장화
    [-0.13, 0.13].forEach(x => {
      part(g, new RoundedBoxGeometry(0.17, 0.2, 0.24, 2, 0.06), mat('#ff8fb8'), x, 0, 0.01);
      part(g, new RoundedBoxGeometry(0.175, 0.04, 0.245, 2, 0.02), mat('#ffffff'), x, 0.08, 0.01);
      part(g, new THREE.SphereGeometry(0.03, 10, 8), mat('#ffd23f'), x, 0.02, 0.135);
    });
  },
  sunglass(g) { // 선글라스
    const lens = mat('#2b2f45', { roughness: 0.15, metalness: 0.3 }), rim = mat('#ff5fa2');
    [-0.1, 0.1].forEach(x => {
      part(g, new RoundedBoxGeometry(0.16, 0.11, 0.03, 2, 0.04), rim, x);
      part(g, new RoundedBoxGeometry(0.13, 0.085, 0.02, 2, 0.03), lens, x, 0, 0.012);
    });
    part(g, new RoundedBoxGeometry(0.06, 0.025, 0.025, 1, 0.01), rim, 0, 0.02);
  },
  ribbon(g) { // 리본
    const red = mat('#ff5a7a');
    part(g, new THREE.ConeGeometry(0.09, 0.16, 16), red, -0.09, 0, 0, 0, 0, Math.PI / 2);
    part(g, new THREE.ConeGeometry(0.09, 0.16, 16), red, 0.09, 0, 0, 0, 0, -Math.PI / 2);
    part(g, new THREE.SphereGeometry(0.045, 12, 10), mat('#ff3d66'));
  },
  umbrella(g) { // 우산
    part(g, new THREE.CylinderGeometry(0.015, 0.015, 0.9, 8), mat('#8a5c33'), 0, 0, 0);
    const cols = ['#ff9cc8', '#fff3b0', '#a8e0ff', '#c9b3ff'];
    for (let i = 0; i < 8; i++) {
      const seg = new THREE.ConeGeometry(0.46, 0.2, 2, 1, true, i / 8 * Math.PI * 2, Math.PI / 4);
      part(g, seg, mat(cols[i % 4], { side: THREE.DoubleSide }), 0, 0.5, 0);
    }
    part(g, new THREE.SphereGeometry(0.03, 10, 8), mat('#ff5fa2'), 0, 0.62, 0);
  },
  bee(g) { // 꿀벌 친구
    const b = part(g, new THREE.SphereGeometry(0.1, 16, 12), mat('#ffd23f')); b.scale.set(1.3, 1, 1);
    [-0.04, 0.04].forEach(x => part(g, new THREE.TorusGeometry(0.098, 0.015, 8, 24), mat('#2b2f45'), x, 0, 0, 0, Math.PI / 2));
    [-1, 1].forEach(s => { const w = part(g, new THREE.SphereGeometry(0.07, 12, 8), mat('#ffffff', { transparent: true, opacity: 0.85 }), 0, 0.09, s * 0.06, s * 0.6); w.scale.set(1, 0.3, 0.7); });
    [-0.03, 0.03].forEach(z => part(g, new THREE.SphereGeometry(0.015, 8, 6), mat('#2b2f45'), 0.12, 0.03, z));
  },
  rainbow(g) { // 무지개 배지
    ['#ff6b6b', '#ffd23f', '#6fd36f', '#5ab0ff'].forEach((c, i) =>
      part(g, new THREE.TorusGeometry(0.11 - i * 0.025, 0.013, 8, 24, Math.PI), mat(c)));
    part(g, new THREE.SphereGeometry(0.035, 10, 8), mat('#ffffff'), -0.1, 0, 0.01);
    part(g, new THREE.SphereGeometry(0.035, 10, 8), mat('#ffffff'), 0.1, 0, 0.01);
  },

  // ---------- 레벨1 로봇 부품 (네모 상자에 붙음) ----------
  legs(g) { [-0.13, 0.13].forEach(x => part(g, new RoundedBoxGeometry(0.14, 0.18, 0.2, 2, 0.06), mat('#9aa3b2'), x)); },
  head(g) { part(g, new RoundedBoxGeometry(0.6, 0.44, 0.5, 4, 0.16), mat('#f4f6fa', { roughness: 0.5 })); },
  eyes(g) {
    part(g, new RoundedBoxGeometry(0.46, 0.28, 0.04, 3, 0.08), mat('#1f2a44', { roughness: 0.3 }));
    const eye = mat('#7ff3ff', { emissive: '#4fe6ff', emissiveIntensity: 0.9 });
    [-0.1, 0.1].forEach(x => part(g, new THREE.SphereGeometry(0.045, 16, 12), eye, x, 0.03, 0.025));
  },
  mouth(g) { part(g, new THREE.TorusGeometry(0.055, 0.014, 8, 20, Math.PI), mat('#7ff3ff', { emissive: '#4fe6ff', emissiveIntensity: 0.9 }), 0, 0, 0, 0, 0, Math.PI); },
  arms(g) {
    const grey = mat('#9aa3b2'), hand = mat('#ffb347', { roughness: 0.5 });
    [-1, 1].forEach(s => {
      part(g, new THREE.CapsuleGeometry(0.055, 0.16, 4, 10), grey, s * 0.32, 0, 0, 0, 0, s * 0.2);
      part(g, new THREE.SphereGeometry(0.07, 14, 10), hand, s * 0.35, -0.14, 0);
    });
  },
  antenna(g) {
    part(g, new THREE.CylinderGeometry(0.015, 0.015, 0.2, 8), mat('#9aa3b2'), 0, 0.08);
    part(g, new THREE.SphereGeometry(0.06, 16, 12), mat('#ffb347', { emissive: '#ff8a00', emissiveIntensity: 0.3 }), 0, 0.2);
  },
  ears(g) {
    [-1, 1].forEach(s => {
      part(g, new THREE.CylinderGeometry(0.08, 0.08, 0.06, 20), mat('#ffb347', { roughness: 0.5 }), s * 0.32, 0, 0, 0, 0, Math.PI / 2);
      part(g, new THREE.CylinderGeometry(0.045, 0.045, 0.02, 16), mat('#9aa3b2'), s * 0.355, 0, 0, 0, 0, Math.PI / 2);
    });
  },
  buttons(g) {
    part(g, new RoundedBoxGeometry(0.26, 0.11, 0.04, 2, 0.02), mat('#ffb347', { roughness: 0.5 }));
    ['#ff5a5a', '#ffd23f', '#4cd27a'].forEach((c, i) => part(g, new THREE.SphereGeometry(0.025, 12, 8), mat(c, { emissive: c, emissiveIntensity: 0.4 }), -0.07 + i * 0.07, 0, 0.025));
  },
  battery(g) {
    part(g, new RoundedBoxGeometry(0.26, 0.2, 0.08, 2, 0.03), mat('#3b4a5e'));
    [0, 1, 2].forEach(i => part(g, new RoundedBoxGeometry(0.05, 0.12, 0.02, 1, 0.01), mat('#5dff8a', { emissive: '#2fe06a', emissiveIntensity: 0.8 }), -0.07 + i * 0.07, 0, -0.045));
  },
  // ---------- 레벨3 여름 놀이 ----------
  sunhat(g) {
    part(g, new THREE.CylinderGeometry(0.44, 0.44, 0.03, 32), mat('#4aa3e8'));
    part(g, new THREE.CylinderGeometry(0.24, 0.27, 0.2, 32), mat('#4aa3e8'), 0, 0.11);
    part(g, new THREE.CylinderGeometry(0.275, 0.275, 0.05, 32), mat('#ffffff'), 0, 0.04);
  },
  snorkel(g) {
    part(g, new RoundedBoxGeometry(0.42, 0.18, 0.05, 2, 0.05), mat('#ff8a3d'));
    part(g, new RoundedBoxGeometry(0.35, 0.13, 0.03, 2, 0.04), mat('#9fe6ff', { roughness: 0.1, emissive: '#3fb6e0', emissiveIntensity: 0.2 }), 0, 0, 0.02);
    part(g, new THREE.CylinderGeometry(0.025, 0.025, 0.42, 10), mat('#ffd23f'), 0.25, 0.14, -0.02);
    part(g, new THREE.SphereGeometry(0.035, 10, 8), mat('#ff8a3d'), 0.25, 0.36, -0.02);
  },
  tube(g) {
    const ring = new THREE.Group(); ring.rotation.x = Math.PI / 2; g.add(ring);
    for (let i = 0; i < 8; i++) part(ring, new THREE.TorusGeometry(0.36, 0.1, 12, 6, Math.PI / 4), mat(i % 2 ? '#ffffff' : '#ff6f91', { roughness: 0.4 }), 0, 0, 0, 0, 0, i * Math.PI / 4);
  },
  flippers(g) {
    [-0.13, 0.13].forEach(x => {
      part(g, new RoundedBoxGeometry(0.16, 0.05, 0.26, 2, 0.02), mat('#2fc79a'), x, 0, 0.04);
      part(g, new RoundedBoxGeometry(0.24, 0.03, 0.16, 2, 0.015), mat('#2fc79a'), x, -0.01, 0.22);
    });
  },
  watergun(g) {
    part(g, new RoundedBoxGeometry(0.11, 0.12, 0.28, 2, 0.04), mat('#ff8a3d'));
    part(g, new THREE.CylinderGeometry(0.06, 0.06, 0.12, 16), mat('#4aa3e8', { roughness: 0.3 }), 0, 0.1, -0.03);
    part(g, new THREE.CylinderGeometry(0.025, 0.025, 0.14, 10), mat('#ffd23f'), 0, 0.02, 0.2, Math.PI / 2);
    part(g, new RoundedBoxGeometry(0.07, 0.14, 0.07, 2, 0.02), mat('#ff8a3d'), 0, -0.11, -0.06);
  },
  bucket(g) {
    part(g, new THREE.CylinderGeometry(0.11, 0.085, 0.16, 20), mat('#e4574f'));
    part(g, new THREE.TorusGeometry(0.11, 0.012, 8, 24), mat('#ffd23f'), 0, 0.08, 0, Math.PI / 2);
    part(g, new THREE.TorusGeometry(0.1, 0.01, 8, 20, Math.PI), mat('#ffd23f'), 0, 0.08);
  },
  surfboard(g) {
    const b = part(g, new THREE.SphereGeometry(0.5, 24, 16), mat('#ffd23f', { roughness: 0.4 })); b.scale.set(0.38, 1, 0.07);
    const st = part(g, new THREE.SphereGeometry(0.5, 24, 16), mat('#ff6f91', { roughness: 0.4 }), 0, 0, 0.005); st.scale.set(0.08, 0.92, 0.07);
  },
  beachball(g) {
    ['#ff5a5a', '#ffffff', '#4aa3e8', '#ffffff', '#ffd23f', '#ffffff'].forEach((c, i) =>
      part(g, new THREE.SphereGeometry(0.16, 16, 12, i * Math.PI / 3, Math.PI / 3), mat(c, { roughness: 0.4 })));
  },
  // ---------- 레벨4 가을 곡식 (창고에 넣음) ----------
  apple(g) {
    part(g, new THREE.SphereGeometry(0.14, 20, 16), mat('#e0393e', { roughness: 0.4 }));
    part(g, new THREE.CylinderGeometry(0.012, 0.012, 0.08, 6), mat('#6b4423'), 0, 0.15);
    const l = part(g, new THREE.SphereGeometry(0.05, 10, 8), mat('#4fa34a'), 0.05, 0.16, 0, 0, 0, -0.6); l.scale.set(1, 0.4, 0.5);
  },
  persimmon(g) {
    const b = part(g, new THREE.SphereGeometry(0.14, 20, 16), mat('#ff8a2a', { roughness: 0.4 })); b.scale.y = 0.78;
    for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2, l = part(g, new THREE.SphereGeometry(0.05, 10, 8), mat('#4f7f3a'), Math.cos(a) * 0.045, 0.11, Math.sin(a) * 0.045, 0, -a, 0); l.scale.set(1, 0.3, 0.6); }
  },
  chestnut(g) {
    const b = part(g, new THREE.SphereGeometry(0.13, 20, 16), mat('#7a4a26', { roughness: 0.35 })); b.scale.set(1, 0.95, 0.75);
    const c = part(g, new THREE.SphereGeometry(0.13, 20, 16, 0, Math.PI * 2, Math.PI * 0.62, Math.PI * 0.38), mat('#d8b483'), 0, 0.005); c.scale.set(1.01, 0.96, 0.76);
    part(g, new THREE.ConeGeometry(0.025, 0.05, 8), mat('#c9a77a'), 0, 0.14);
  },
  rice(g) {
    const stalk = mat('#d9b544'), grain = mat('#f0cf5a');
    for (let i = 0; i < 7; i++) {
      const a = (i - 3) * 0.08;
      part(g, new THREE.CylinderGeometry(0.01, 0.01, 0.42, 6), stalk, Math.sin(a) * 0.2, 0, 0, 0, 0, -a);
      const h = part(g, new THREE.SphereGeometry(0.035, 10, 8), grain, Math.sin(a) * 0.43 + 0.03, 0.2, 0, 0, 0, -a - 0.5); h.scale.set(0.8, 2, 0.8);
    }
    part(g, new THREE.CylinderGeometry(0.05, 0.05, 0.04, 14), mat('#b5833f'), 0, -0.05);
  },
  sweetpotato(g) {
    const b = part(g, new THREE.SphereGeometry(0.1, 20, 14), mat('#a0466e', { roughness: 0.5 }), 0, 0, 0, 0, 0, 0.35); b.scale.set(1.8, 0.85, 0.85);
  },
  pumpkin(g) {
    const o = mat('#ff9a2a', { roughness: 0.5 });
    for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2, b = part(g, new THREE.SphereGeometry(0.1, 16, 12), o, Math.cos(a) * 0.07, 0, Math.sin(a) * 0.07); b.scale.set(1, 0.95, 1); }
    part(g, new THREE.CylinderGeometry(0.02, 0.03, 0.08, 8), mat('#4f7f3a'), 0, 0.11);
  },
  corn(g) {
    const c = part(g, new THREE.SphereGeometry(0.08, 16, 12), mat('#ffd23f', { roughness: 0.5 })); c.scale.set(1, 2.6, 1);
    [-1, 1].forEach(s => { const h = part(g, new THREE.SphereGeometry(0.08, 14, 10), mat('#7cbf4a'), s * 0.05, -0.05, 0.02, 0, 0, s * 0.35); h.scale.set(0.5, 2.3, 0.6); });
  },
  mushroom(g) {
    part(g, new THREE.CylinderGeometry(0.045, 0.055, 0.14, 14), mat('#f4ead2'), 0, -0.04);
    const cap = part(g, new THREE.SphereGeometry(0.13, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2), mat('#9b5a33'), 0, 0.02); cap.scale.y = 0.75;
    [[0.05, 0.03], [-0.05, 0.05], [0, -0.06]].forEach(([x, z]) => part(g, new THREE.SphereGeometry(0.017, 8, 6), mat('#f4ead2'), x, 0.1, z));
  },
  songpyeon(g) {
    ['#ffffff', '#ff9cc8', '#8fd36f'].forEach((c, i) => {
      const b = part(g, new THREE.SphereGeometry(0.07, 16, 12), mat(c, { roughness: 0.6 }), -0.1 + i * 0.1, 0, i === 1 ? 0.04 : 0, 0, 0, 0); b.scale.set(1.3, 0.75, 0.85);
    });
  },
  // ---------- 레벨5 크리스마스 장식 (집에 놓음) ----------
  xtree(g) {
    part(g, new THREE.CylinderGeometry(0.05, 0.06, 0.14, 10), mat('#7a4a26'), 0, -0.36);
    const green = mat('#2f8f57');
    [[0.36, 0.34, -0.17], [0.29, 0.3, 0.03], [0.2, 0.26, 0.21]].forEach(([r, h, y]) => part(g, new THREE.ConeGeometry(r, h, 18), green, 0, y));
    ['#ff5a5a', '#ffd23f', '#4aa3e8', '#ff9cc8', '#ffffff'].forEach((c, i) => {
      const a = i * 2.4, y = -0.18 + i * 0.09, r = 0.27 - i * 0.04;
      part(g, new THREE.SphereGeometry(0.035, 10, 8), mat(c, { emissive: c, emissiveIntensity: 0.3 }), Math.cos(a) * r, y, Math.sin(a) * r + 0.03);
    });
  },
  tstar(g) { part(g, star(0.16, 0.07, 0.05), mat('#ffcf3d', { metalness: 0.4, roughness: 0.3, emissive: '#ffb300', emissiveIntensity: 0.5 })); },
  wreath(g) {
    part(g, new THREE.TorusGeometry(0.16, 0.06, 12, 28), mat('#2f8f57'));
    for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2 + 0.3; part(g, new THREE.SphereGeometry(0.025, 8, 6), mat('#e0393e'), Math.cos(a) * 0.16, Math.sin(a) * 0.16, 0.05); }
    const red = mat('#e0393e');
    part(g, new THREE.ConeGeometry(0.05, 0.09, 12), red, -0.05, -0.17, 0.05, 0, 0, Math.PI / 2);
    part(g, new THREE.ConeGeometry(0.05, 0.09, 12), red, 0.05, -0.17, 0.05, 0, 0, -Math.PI / 2);
  },
  stocking(g) {
    const red = mat('#e0393e');
    part(g, new RoundedBoxGeometry(0.13, 0.26, 0.07, 2, 0.03), red, 0, 0.02);
    part(g, new RoundedBoxGeometry(0.22, 0.11, 0.07, 2, 0.04), red, 0.045, -0.11);
    part(g, new RoundedBoxGeometry(0.16, 0.07, 0.08, 2, 0.03), mat('#ffffff'), 0, 0.15);
  },
  gift(g) {
    part(g, new RoundedBoxGeometry(0.26, 0.22, 0.26, 2, 0.02), mat('#e0393e'));
    const y = mat('#ffd23f');
    part(g, new THREE.BoxGeometry(0.05, 0.225, 0.265), y); part(g, new THREE.BoxGeometry(0.265, 0.225, 0.05), y);
    part(g, new THREE.TorusGeometry(0.045, 0.018, 8, 16), y, -0.04, 0.14, 0, 0, 0, 0.5);
    part(g, new THREE.TorusGeometry(0.045, 0.018, 8, 16), y, 0.04, 0.14, 0, 0, 0, -0.5);
  },
  candycane(g) {
    for (let i = 0; i < 8; i++) part(g, new THREE.CylinderGeometry(0.03, 0.03, 0.05, 12), mat(i % 2 ? '#ffffff' : '#e0393e'), 0, -0.2 + i * 0.05);
    part(g, new THREE.TorusGeometry(0.07, 0.03, 10, 20, Math.PI), mat('#e0393e'), -0.07, 0.18);
  },
  snowman(g) {
    const w = mat('#ffffff', { roughness: 0.6 });
    part(g, new THREE.SphereGeometry(0.16, 20, 16), w, 0, -0.12);
    part(g, new THREE.SphereGeometry(0.11, 20, 16), w, 0, 0.1);
    part(g, new THREE.TorusGeometry(0.085, 0.025, 8, 20), mat('#e0393e'), 0, 0.02, 0, Math.PI / 2);
    part(g, new THREE.ConeGeometry(0.02, 0.09, 8), mat('#ff8a2a'), 0, 0.1, 0.14, Math.PI / 2);
    [-0.04, 0.04].forEach(x => part(g, new THREE.SphereGeometry(0.014, 8, 6), mat('#2b2f45'), x, 0.14, 0.1));
  },
  lights(g) {
    const cols = ['#ff5a5a', '#ffd23f', '#4cd27a', '#4aa3e8', '#ff9cc8'];
    for (let i = 0; i < 9; i++) {
      const x = -0.4 + i * 0.1, y = -Math.sin(i / 8 * Math.PI) * 0.06;
      part(g, new THREE.SphereGeometry(0.03, 10, 8), mat(cols[i % 5], { emissive: cols[i % 5], emissiveIntensity: 0.8 }), x, y - 0.03);
      if (i < 8) part(g, new THREE.CylinderGeometry(0.006, 0.006, 0.105, 4), mat('#2f6b3f'), x + 0.05, y, 0, 0, 0, Math.PI / 2);
    }
  },
  bell(g) {
    part(g, new THREE.CylinderGeometry(0.05, 0.13, 0.17, 20), mat('#ffcf3d', { metalness: 0.5, roughness: 0.3 }));
    part(g, new THREE.SphereGeometry(0.05, 14, 10), mat('#ffcf3d', { metalness: 0.5, roughness: 0.3 }), 0, 0.085);
    part(g, new THREE.SphereGeometry(0.03, 10, 8), mat('#b5833f'), 0, -0.09);
    part(g, new THREE.TorusGeometry(0.04, 0.016, 8, 16), mat('#e0393e'), 0, 0.14);
  },
  santahat(g) {
    part(g, new THREE.TorusGeometry(0.25, 0.06, 12, 28), mat('#ffffff', { roughness: 0.9 }), 0, 0, 0, Math.PI / 2);
    part(g, new THREE.ConeGeometry(0.25, 0.42, 24), mat('#e0393e'), 0.04, 0.2, 0, 0, 0, -0.25);
    part(g, new THREE.SphereGeometry(0.06, 12, 10), mat('#ffffff', { roughness: 0.9 }), 0.13, 0.4);
  },
  boat(g) { // 돛단배 (마지막 단계 — 입지 않음)
    part(g, new RoundedBoxGeometry(1.1, 0.26, 0.6, 3, 0.12), mat('#b5834f'), 0, 0.13);
    part(g, new RoundedBoxGeometry(0.95, 0.06, 0.46, 2, 0.03), mat('#8a5c33'), 0, 0.27);
    part(g, new THREE.CylinderGeometry(0.03, 0.03, 1.2, 10), mat('#8a5c33'), 0.1, 0.85);
    const sail = new THREE.Shape(); sail.moveTo(0, 0); sail.lineTo(0, 0.9); sail.lineTo(0.55, 0.05); sail.lineTo(0, 0);
    part(g, new THREE.ShapeGeometry(sail), mat('#fff8ec', { side: THREE.DoubleSide }), 0.13, 0.4, 0);
  },
};

export function makeItem(id) {
  const g = new THREE.Group();
  BUILD[id](g);
  return g;
}

// 로봇 몸(body 그룹) 기준 자리: [x, y, z, 회전x, 회전y, 회전z, 크기]
// 로봇 앞쪽이 +z, 머리 위가 y≈1.08, 등이 z≈-0.22
export const SLOT = {
  hat: [0, 1.09, 0, 0, 0, 0, 1],
  bag: [0, 0.5, -0.33, 0, 0, 0, 1],
  scarf: [0, 0.645, 0, 0, 0, 0, 1],
  boots: [0, 0.12, 0, 0, 0, 0, 1],
  goggles: [0, 1.13, 0.28, 0, 0, 0, 1],
  map: [0, 0.78, -0.33, 0, 0, 0, 1],
  bottle: [0.27, 0.44, -0.33, 0, 0, 0, 1],
  compass: [-0.13, 0.48, 0.23, 0, 0, 0, 0.9],
  lunch: [-0.29, 0.42, -0.33, 0, Math.PI / 2, 0, 0.85],
  lamp: [0, 1.25, 0.27, 0, 0, 0, 0.9],
  scope: [0.05, 0.56, -0.46, 0, 0, 0.6, 1],
  flower: [0.24, 1.17, 0.12, 0, 0, 0.3, 0.9],
  flag: [-0.15, 1.0, -0.36, 0, 0, 0, 1],
  badge: [0.13, 0.48, 0.23, 0, 0, 0, 0.9],
  crown: [0, 1.1, 0, 0, 0, 0, 1],
  wings: [0, 0.62, -0.25, 0, 0, 0, 1],
  lei: [0, 0.645, 0, 0, 0, 0, 1],
  pinkboots: [0, 0.12, 0, 0, 0, 0, 1],
  sunglass: [0, 0.9, 0.29, 0, 0, 0, 1],
  ribbon: [0, 1.22, 0, 0, 0, 0, 0.9],
  umbrella: [0.3, 1.05, -0.18, -0.15, 0, -0.25, 1],
  bee: [0.48, 1.15, 0.1, 0, -0.4, 0, 1],
  rainbow: [0, 0.5, 0.23, 0, 0, 0, 1],
  legs: [0, 0.15, 0, 0, 0, 0, 1],
  head: [0, 0.86, 0, 0, 0, 0, 1],
  eyes: [0, 0.87, 0.25, 0, 0, 0, 1],
  mouth: [0, 0.8, 0.275, 0, 0, 0, 1],
  arms: [0, 0.45, 0, 0, 0, 0, 1],
  antenna: [0, 1.08, 0, 0, 0, 0, 1],
  ears: [0, 0.86, 0, 0, 0, 0, 1],
  buttons: [0, 0.45, 0.22, 0, 0, 0, 1],
  battery: [0, 0.47, -0.22, 0, 0, 0, 1],
  sunhat: [0, 1.09, 0, 0, 0, 0, 1],
  snorkel: [0, 0.92, 0.28, 0, 0, 0, 1],
  tube: [0, 0.36, 0, 0, 0, 0, 1],
  flippers: [0, 0.07, 0.05, 0, 0, 0, 1],
  watergun: [0.36, 0.28, 0.12, 0, 0, 0, 1],
  bucket: [-0.37, 0.2, 0.06, 0, 0, 0, 1],
  surfboard: [0, 0.75, -0.33, 0, 0, 0.25, 1],
  beachball: [-0.55, 1.2, 0.05, 0, 0, 0, 1],
  santahat: [0, 1.09, 0, 0, 0, 0, 1],
};
