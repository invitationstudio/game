// Trees, grass, barriers and the dhaba.
import * as THREE from 'three';
import { ROAD_LENGTH, PATH_LENGTH, frameAt, pointAt } from './roadPath.js';
import { cliffProfile, valleyProfile } from './cliffs.js';
import { signTexture } from './textures.js';
import { settings } from './settings.js';

// Repeatable random numbers, so the scene is the same every run.
let seed = 7;
const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);

const dummy = new THREE.Object3D();
function place(mesh, i, p, scale, rotY = 0) {
  dummy.position.set(p.x, p.y, p.z);
  dummy.rotation.set(0, rotY, 0);
  dummy.scale.setScalar(scale);
  dummy.updateMatrix();
  mesh.setMatrixAt(i, dummy.matrix);
}

const std = (color, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.9, ...extra });

function createTrees(count) {
  const parts = [
    new THREE.CylinderGeometry(0.18, 0.28, 2, 6).translate(0, 1, 0),
    new THREE.ConeGeometry(1.8, 3.6, 8).translate(0, 3, 0),
    new THREE.ConeGeometry(1.3, 3.2, 8).translate(0, 4.8, 0),
  ];
  const mats = [std(0x4a3424), std(0x1f4027), std(0x27502f)];
  const meshes = parts.map((g, k) => {
    const m = new THREE.InstancedMesh(g, mats[k], count);
    m.castShadow = m.receiveShadow = true;
    return m;
  });
  for (let i = 0; i < count; i++) {
    const s = rand() * PATH_LENGTH;
    const onCliff = i % 4 === 0;
    const q = onCliff ? cliffProfile(s, 0.88 + rand() * 0.12) : valleyProfile(s, 0.14 + rand() * 0.8);
    const p = pointAt(s, q.d, q.dy - 0.7);
    const scale = 0.7 + rand() * 0.8;
    meshes.forEach((m) => place(m, i, p, scale));
  }
  return meshes;
}

function createGrass(count) {
  const geo = new THREE.ConeGeometry(0.09, 0.35, 4).translate(0, 0.17, 0);
  const mesh = new THREE.InstancedMesh(geo, std(0x7d8f3f), count);
  mesh.receiveShadow = true;
  for (let i = 0; i < count; i++) {
    const s = rand() * ROAD_LENGTH;
    const d = i % 5 === 0 ? -4.05 - rand() * 0.4 : 4.6 + rand() * 2.3;
    place(mesh, i, pointAt(s, d, -0.03), 0.6 + rand() * 0.9, rand() * 6);
  }
  return mesh;
}

function createBarriers() {
  const count = Math.floor(PATH_LENGTH / 2);
  const mesh = new THREE.InstancedMesh(
    new THREE.BoxGeometry(0.35, 0.7, 1.4).translate(0, 0.35, 0), std(0xffffff), count);
  const yellow = new THREE.Color(0xf2b705), black = new THREE.Color(0x111111);
  for (let i = 0; i < count; i++) {
    const s = i * 2 + 1;
    place(mesh, i, pointAt(s, s > ROAD_LENGTH ? 5 : 4.35), 1, -frameAt(s).h);
    mesh.setColorAt(i, i % 2 ? yellow : black);
  }
  mesh.castShadow = mesh.receiveShadow = true;
  return mesh;
}

// Built facing +Z, i.e. towards the arriving truck.
function createDhaba() {
  const g = new THREE.Group();
  const add = (geo, mat, x, y, z) => {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, y, z);
    m.castShadow = m.receiveShadow = true;
    g.add(m);
    return m;
  };
  const box = (w, h, d, mat, x, y, z) => add(new THREE.BoxGeometry(w, h, d), mat, x, y, z);
  const wood = std(0x6b4a2b), wall = std(0xd9c3a0), red = std(0xb03a2e), rope = std(0xc8a96a);

  box(7, 3, 0.25, wall, 0, 1.5, -2);
  box(0.25, 3, 2.5, wall, -3.4, 1.5, -0.8);
  box(0.25, 3, 2.5, wall, 3.4, 1.5, -0.8);
  for (const x of [-3.4, -1.1, 1.1, 3.4]) box(0.15, 2.8, 0.15, wood, x, 1.4, 1.8);
  box(7.8, 0.15, 5, red, 0, 3.15, -0.1).rotation.x = 0.08;
  box(3, 0.95, 0.7, wood, -1.6, 0.48, -0.6);                       // counter
  add(new THREE.CylinderGeometry(0.3, 0.25, 0.4, 12), std(0xaaaaaa, { metalness: 0.7, roughness: 0.35 }), -2.2, 1.15, -0.6);
  for (const x of [0.9, 2.5]) {                                     // charpais
    box(0.9, 0.08, 1.8, rope, x, 0.45, 0.8);
    for (const dx of [-0.4, 0.4])
      for (const dz of [-0.85, 0.85]) box(0.08, 0.45, 0.08, wood, x + dx, 0.22, 0.8 + dz);
  }
  const sign = new THREE.MeshStandardMaterial({ map: signTexture('HIMALAYAN DHABA', '#1e5aa8', '#ffe27a') });
  box(5, 0.9, 0.1, sign, 0, 3.55, 2.3);
  return g;
}

export function createScenery() {
  const group = new THREE.Group();
  const q = settings.scenery;
  if (q.trees) group.add(...createTrees(q.treeCount));
  if (q.grass) group.add(createGrass(q.grassCount));
  if (q.barriers) group.add(createBarriers());
  if (q.dhaba) {
    const s = ROAD_LENGTH + 18;
    const dhaba = createDhaba();
    const p = pointAt(s, -0.3);
    dhaba.position.set(p.x, p.y, p.z);
    dhaba.rotation.y = -frameAt(s).h;
    group.add(dhaba);
  }
  return group;
}
