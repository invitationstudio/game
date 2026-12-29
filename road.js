import * as THREE from 'three';
import { ROAD_LENGTH, PATH_LENGTH, HALF_WIDTH, pointAt } from './roadPath.js';
import { canvasTexture } from './textures.js';

// Flat strip between offsets -half and +half, from s0 to s1.
function ribbon(s0, s1, half, lift, material, tile) {
  const pos = [], uv = [], idx = [];
  const n = Math.ceil(s1 - s0);
  for (let i = 0; i <= n; i++) {
    const s = s0 + ((s1 - s0) * i) / n;
    for (const side of [-1, 1]) {
      const p = pointAt(s, side * half, lift);
      pos.push(p.x, p.y, p.z);
      uv.push((side + 1) / 2, s / tile);
    }
    if (i < n) {
      const a = i * 2;
      idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  const mesh = new THREE.Mesh(geo, material);
  mesh.receiveShadow = true;
  return mesh;
}

export function createRoad() {
  const asphalt = canvasTexture(256, 512, (ctx, w, h) => {
    ctx.fillStyle = '#45474a';
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 6000; i++) {
      const g = 50 + Math.random() * 45;
      ctx.fillStyle = `rgb(${g},${g},${g})`;
      ctx.fillRect(Math.random() * w, Math.random() * h, 2, 2);
    }
    ctx.fillStyle = '#e8e8e0';
    ctx.fillRect(14, 0, 5, h);          // edge lines
    ctx.fillRect(w - 19, 0, 5, h);
    ctx.fillStyle = '#f0c030';
    ctx.fillRect(w / 2 - 3, 0, 6, h / 2); // dashed centre line
  });
  asphalt.wrapT = THREE.RepeatWrapping;

  const group = new THREE.Group();
  group.add(ribbon(0, ROAD_LENGTH, HALF_WIDTH, 0.02,
    new THREE.MeshStandardMaterial({ map: asphalt, roughness: 0.9 }), 6));
  group.add(ribbon(ROAD_LENGTH, PATH_LENGTH, HALF_WIDTH + 0.6, 0.015,
    new THREE.MeshStandardMaterial({ color: 0x8a7358, roughness: 1 }), 6));
  return group;
}
