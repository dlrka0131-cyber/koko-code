// 팝업 위에 띄울 "얻은 물건" 그림 — 3D 물건을 작은 화면에 한 번 그려 그림으로 바꿔 둠
import * as THREE from 'three';
import { makeItem } from './items.js';

let r, scene, cam;
const cache = {};

export function itemPic(id) {
  if (cache[id]) return cache[id];
  if (!r) {
    r = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
    r.setSize(260, 260, false);
    r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.1;
    scene = new THREE.Scene();
    scene.add(new THREE.HemisphereLight(0xffffff, 0xbcd8e2, 1.8));
    const sun = new THREE.DirectionalLight(0xffffff, 2.4); sun.position.set(2, 4, 3); scene.add(sun);
    cam = new THREE.PerspectiveCamera(30, 1, 0.1, 50); cam.position.set(0, 1.3, 4.2); cam.lookAt(0, 0, 0);
  }
  const o = makeItem(id), g = new THREE.Group();
  const box = new THREE.Box3().setFromObject(o), size = box.getSize(new THREE.Vector3());
  const s = 1.7 / Math.max(size.x, size.y, size.z);
  o.scale.multiplyScalar(s);
  o.position.copy(box.getCenter(new THREE.Vector3()).multiplyScalar(-s));
  g.add(o); g.rotation.y = -0.45; scene.add(g);
  r.render(scene, cam);
  cache[id] = r.domElement.toDataURL();
  scene.remove(g);
  return cache[id];
}
