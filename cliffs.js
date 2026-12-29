// The rock cliff (left) and the valley slope (right).
import * as THREE from 'three';
import { PATH_LENGTH, pointAt } from './roadPath.js';
import { settings } from './settings.js';

const noise = (s, t) =>
  Math.sin(s * 0.21 + t * 9) * 0.5 + Math.sin(s * 0.083 - t * 17) * 0.35 + Math.sin(s * 0.47 + t * 31) * 0.15;

// t = 0 at the road edge, 1 at the far edge. Returns {d, dy} relative to the road.
export function cliffProfile(s, t) {
  const bump = settings.scenery.cliffDetail ? noise(s, t) : 0;
  const rise = 16 + 7 * Math.sin(s / 37) + 4 * Math.sin(s / 13);
  return {
    d: -4.5 - 24 * t * t - (t > 0 ? (bump + 1) * 1.6 : 0),
    dy: t === 0 ? 0 : rise * Math.pow(t, 0.6) + bump * 1.2,
  };
}

export function valleyProfile(s, t) {
  const bump = settings.scenery.cliffDetail ? noise(s + 100, t) : 0;
  const shoulder = 0.07;                 // flat grassy verge
  if (t <= shoulder) return { d: 4 + (t / shoulder) * 3, dy: -0.02 };
  const u = (t - shoulder) / (1 - shoulder);
  return { d: 7 + 38 * u, dy: -50 * Math.pow(u, 0.85) + bump * 2.5 * Math.min(1, u * 4) };
}

function surface(profile, rows, flip, colourFor, extraRows = []) {
  const ts = [...extraRows];
  for (let j = 0; j <= rows; j++) ts.push(j / rows);
  ts.sort((a, b) => a - b);

  const pos = [], col = [], idx = [];
  const n = Math.ceil(PATH_LENGTH / 3);
  const w = ts.length;
  for (let i = 0; i <= n; i++) {
    const s = (PATH_LENGTH * i) / n;
    ts.forEach((t) => {
      const q = profile(s, t);
      const p = pointAt(s, q.d, q.dy);
      pos.push(p.x, p.y, p.z);
      const c = colourFor(s, t);
      col.push(c.r, c.g, c.b);
    });
  }
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < w - 1; j++) {
      const a = i * w + j, b = a + 1, c = a + w, e = c + 1;
      if (flip) idx.push(a, b, c, b, e, c);
      else idx.push(a, c, b, b, c, e);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  const mesh = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({
    vertexColors: true, roughness: 0.95, flatShading: true, side: THREE.DoubleSide,
  }));
  mesh.receiveShadow = true;
  return mesh;
}

export function createCliffs() {
  const group = new THREE.Group();
  const rock = new THREE.Color();
  group.add(surface(cliffProfile, 9, false, (s, t) => {
    if (t > 0.85) return rock.set(0x5c6b3a);
    return rock.set(0x7a6c5d).multiplyScalar(0.85 + 0.25 * Math.abs(noise(s * 1.7, t * 2)));
  }));
  group.add(surface(valleyProfile, 12, true, (s, t) =>
    rock.set(t < 0.1 ? 0x6b7a3c : 0x425a32).multiplyScalar(0.9 + 0.15 * noise(s, t)), [0.07]));

  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(5000, 5000),
    new THREE.MeshStandardMaterial({ color: 0x3f5440, roughness: 1 }),
  );
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -55;
  group.add(floor);
  return group;
}
