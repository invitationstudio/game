// Indian goods truck, 7 m x 2.4 m x 3 m. Origin: on the ground under the rear axle.
// Forward is -Z. The body spans z = -5.4 (bumper) to z = +1.6 (tail).
import * as THREE from 'three';
import { TRUCK } from './physics.js';
import { signTexture } from './textures.js';

const std = (color, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.6, ...extra });

export function createTruck() {
  const group = new THREE.Group();
  group.rotation.order = 'YXZ';   // yaw, then pitch

  const paint = new THREE.MeshPhysicalMaterial({ color: 0xe8701a, roughness: 0.45, clearcoat: 0.6 });
  const green = std(0x1d7a4c), red = std(0xc0282d), yellow = std(0xf4c20d);
  const dark = std(0x1c1c1c), rubber = std(0x111111, { roughness: 0.95 });
  const steel = std(0x9a9a9a, { metalness: 0.6, roughness: 0.4 });
  const glass = std(0x223a4a, { metalness: 0.3, roughness: 0.1 });
  const lamp = std(0xfff3c4, { emissive: 0xffe9a0, emissiveIntensity: 0.6 });

  const box = (w, h, d, mat, x, y, z) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.position.set(x, y, z);
    m.castShadow = m.receiveShadow = true;
    group.add(m);
    return m;
  };

  // Chassis, fuel tank and bumpers
  box(1.1, 0.25, 6.6, dark, 0, 0.85, -1.8);
  box(0.45, 0.45, 1.3, steel, -0.9, 0.7, -2.1);
  box(2.4, 0.3, 0.2, yellow, 0, 0.75, -5.3);         // front bumper: z = -5.4
  box(2.3, 0.15, 0.12, red, 0, 0.8, 1.5);

  // Cab: z = -5.25 to -3.25
  box(2.3, 1.0, 2.0, paint, 0, 1.55, -4.25);         // lower
  box(2.3, 0.65, 2.0, paint, 0, 2.375, -4.25);       // upper
  box(2.05, 0.55, 0.04, glass, 0, 2.38, -5.26);      // windscreen
  box(0.07, 0.55, 0.05, yellow, 0, 2.38, -5.27);
  for (const x of [-1.155, 1.155]) {
    box(0.02, 0.5, 0.9, glass, x, 2.38, -4.55);
    box(0.02, 0.18, 1.9, green, x, 1.7, -4.25);
    box(0.08, 0.4, 0.15, dark, x, 2.3, -5.3); // mirrors
  }
  box(1.3, 0.45, 0.05, dark, 0, 1.45, -5.26);        // grille
  for (const x of [-0.85, 0.85]) box(0.3, 0.22, 0.05, lamp, x, 1.4, -5.27);

  // Painted crown above the cab: top at y = 3.0
  const sign = (text, bg, fg) => new THREE.MeshStandardMaterial({ map: signTexture(text, bg, fg), roughness: 0.6 });
  const crown = [green, green, green, green, green, sign('GOODS CARRIER', '#c0282d', '#ffe27a')];
  box(2.3, 0.3, 0.6, crown, 0, 2.85, -4.9);

  // Cargo body: z = -3.1 to +1.6
  box(2.4, 0.15, 4.7, dark, 0, 1.1, -0.75);
  for (const x of [-1.155, 1.155]) {
    box(0.08, 1.3, 4.7, green, x, 1.82, -0.75);
    box(0.09, 0.14, 4.7, yellow, x, 2.45, -0.75);
    for (let z = -2.8; z <= 1.3; z += 0.82) box(0.09, 1.3, 0.1, red, x, 1.82, z);
  }
  box(2.24, 1.3, 0.08, green, 0, 1.82, -3.06);
  const tail = [green, green, green, green, sign('HORN OK PLEASE', '#f4c20d', '#1d4f91'), green];
  box(2.24, 1.3, 0.08, tail, 0, 1.82, 1.56);
  // Tarpaulin over the load
  box(2.2, 0.75, 4.5, std(0x3565a8, { roughness: 0.85 }), 0, 2.45, -0.75);
  for (const x of [-0.9, 0.9]) box(0.16, 0.16, 0.05, red, x, 0.95, 1.58);

  // Wheels
  const R = TRUCK.wheelRadius;
  const spinners = [], steerPivots = [];
  const wheel = (width) => {
    const spin = new THREE.Group();
    const add = (geo, mat) => {
      const m = new THREE.Mesh(geo, mat);
      m.castShadow = true;
      spin.add(m);
    };
    add(new THREE.CylinderGeometry(R, R, width, 28).rotateZ(Math.PI / 2), rubber);
    add(new THREE.CylinderGeometry(R * 0.58, R * 0.58, width + 0.01, 20).rotateZ(Math.PI / 2), red);
    for (let i = 0; i < 3; i++)     // spokes make the rotation visible
      add(new THREE.BoxGeometry(width + 0.03, R * 1.05, 0.08).rotateX((i * Math.PI) / 3), steel);
    spinners.push(spin);
    return spin;
  };
  for (const side of [-1, 1]) {
    const pivot = new THREE.Group();                 // front wheels steer
    pivot.position.set(side * 1.0, R, -TRUCK.wheelbase);
    pivot.add(wheel(0.3));
    steerPivots.push(pivot);
    group.add(pivot);
    for (const x of [0.77, 1.05]) {                  // twin rear wheels
      const w = wheel(0.25);
      w.position.set(side * x, R, 0);
      group.add(w);
    }
  }

  let angle = 0;
  function update(state, dt) {
    angle = (angle - (state.speed / R) * dt) % (Math.PI * 2);
    spinners.forEach((w) => (w.rotation.x = angle));
    steerPivots.forEach((p) => (p.rotation.y = -state.steer));
  }

  return { group, update };
}
