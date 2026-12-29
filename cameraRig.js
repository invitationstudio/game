import * as THREE from 'three';
import { pointAt, project } from './roadPath.js';
import { settings } from './settings.js';

// Positions in the truck's own space (forward is -Z).
const VIEWS = [
  { name: 'Chase', pos: [0, 5.5, 12], look: [0, 1.8, -5], smooth: true },
  { name: 'Front', pos: [0, 2.6, -13], look: [0, 1.6, -3] },
  { name: 'Wheel', pos: [2.7, 0.75, -7], look: [0.9, 0.7, -3.6] },
];

export function createCameraRig(camera, truck) {
  let index = 0;
  let snap = true;
  const wanted = new THREE.Vector3(), look = new THREE.Vector3(), current = new THREE.Vector3();

  return {
    get name() { return VIEWS[index].name; },
    next() { index = (index + 1) % VIEWS.length; snap = true; },
    update(s, dt) {
      const view = VIEWS[index];
      truck.updateMatrixWorld();
      wanted.set(...view.pos).applyMatrix4(truck.matrixWorld);
      look.set(...view.look).applyMatrix4(truck.matrixWorld);

      // Never let the camera go into the cliff or under the road.
      const rc = project(wanted.x, wanted.z, s);
      const ground = pointAt(rc.s, 0).y;
      const d = THREE.MathUtils.clamp(rc.d, -4.2, 7);
      const p = pointAt(rc.s, d);
      wanted.set(p.x, Math.max(wanted.y, ground + 0.4), p.z);

      if (snap || !view.smooth) {
        camera.position.copy(wanted);
        current.copy(look);
        snap = false;
      } else {
        const a = 1 - Math.exp(-settings.camera.chaseStiffness * dt);
        camera.position.lerp(wanted, a);
        current.lerp(look, 1 - Math.exp(-10 * dt));
      }
      camera.lookAt(current);
    },
  };
}
