// Gradient sky, fog and distant snow peaks.
import * as THREE from 'three';
import { canvasTexture } from './textures.js';
import { settings } from './settings.js';

const HORIZON = 0xbfd4e6;

export function createSky(scene) {
  const q = settings.atmosphere;
  scene.background = q.sky
    ? canvasTexture(4, 512, (ctx, w, h) => {
        const g = ctx.createLinearGradient(0, 0, 0, h);
        g.addColorStop(0, '#2f66b5');
        g.addColorStop(0.65, '#bfd4e6');
        g.addColorStop(1, '#bfd4e6');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, w, h);
      })
    : new THREE.Color(HORIZON);
  if (q.fog) scene.fog = new THREE.Fog(HORIZON, q.fogNear, q.fogFar);

  const peaks = new THREE.Group();
  if (q.peaks) {
    const mat = new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 1, fog: false });
    const snow = new THREE.Color(0xf4f7ff), rock = new THREE.Color(0x7c91ad);
    for (let i = 0; i < 26; i++) {
      const height = 420 + 260 * Math.abs(Math.sin(i * 2.7));
      const geo = new THREE.ConeGeometry(height * 0.75, height, 9, 6);
      const p = geo.attributes.position;
      const colours = [];
      for (let v = 0; v < p.count; v++) {
        const x = p.getX(v), y = p.getY(v), z = p.getZ(v);
        const jag = 1 + 0.18 * Math.sin(x * 0.05 + y * 0.03 + i) * Math.sin(z * 0.06);
        p.setXYZ(v, x * jag, y, z * jag);
        const c = y / height + 0.5 + 0.07 * Math.sin(x * 0.09 + z * 0.07) > 0.62 ? snow : rock;
        colours.push(c.r, c.g, c.b);
      }
      geo.setAttribute('color', new THREE.Float32BufferAttribute(colours, 3));
      const m = new THREE.Mesh(geo, mat);
      const a = (i / 26) * Math.PI * 2;
      const dist = 1800 + 250 * Math.sin(i * 1.9);
      m.position.set(Math.cos(a) * dist, height / 2 - 140, Math.sin(a) * dist);
      peaks.add(m);
    }
    scene.add(peaks);
  }

  // Keep the peaks at a constant distance so you never reach them.
  return { update: (camera) => peaks.position.set(camera.position.x, 0, camera.position.z) };
}
