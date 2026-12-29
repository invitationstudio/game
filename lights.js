import * as THREE from 'three';
import { settings } from './settings.js';

const SUN_OFFSET = new THREE.Vector3(30, 50, 20);   // from the valley side

export function createLights(scene) {
  const q = settings.shadows;
  scene.add(new THREE.HemisphereLight(0xcfe3ff, 0x5a4a38, 1.2));

  const sun = new THREE.DirectionalLight(0xfff0d8, 2.6);
  sun.castShadow = q.enabled;
  sun.shadow.mapSize.set(q.mapSize, q.mapSize);
  Object.assign(sun.shadow.camera, { left: -q.range, right: q.range, top: q.range, bottom: -q.range, near: 1, far: 160 });
  sun.shadow.bias = -0.0005;
  sun.shadow.normalBias = 0.04;
  scene.add(sun, sun.target);

  // The shadow area travels with the truck.
  return {
    update(target) {
      sun.target.position.copy(target);
      sun.position.copy(target).add(SUN_OFFSET);
    },
  };
}
