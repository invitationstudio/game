// Truck movement (bicycle model in road coordinates, no Three.js).
import { ROAD_LENGTH, HALF_WIDTH, frameAt, curvatureAt, project } from './roadPath.js';

// Measured from the rear axle, which is the truck's origin.
export const TRUCK = {
  wheelbase: 4.2,
  front: 5.4,        // rear axle to front bumper
  rear: 1.6,         // rear axle to tail (5.4 + 1.6 = 7 m)
  halfWidth: 1.2,
  wheelRadius: 0.52,
};

const MAX_SPEED = 16.7;   // 60 km/h
const MAX_REVERSE = 3;
const MAX_STEER = 0.55;
const START_S = 20;
const STOP_S = ROAD_LENGTH + 3 - TRUCK.front;

export function createState() {
  return { s: START_S, d: -1.75, yaw: 0, speed: 0, steer: 0 };  // yaw is relative to the road
}

// throttle: 0..1, brake: 0..1, steer: -1 (left) .. 1 (right)
export function step(st, input, dt) {
  const { throttle, brake, steer } = input;
  let v = st.speed;
  if (throttle) {
    v += (v < 0 ? 6 : 2.4 * (1 - Math.max(v, 0) / MAX_SPEED) + 0.3) * dt;
  } else if (brake) {
    v -= (v > 0 ? 6 : 1.5) * dt;          // brake first, then reverse
  } else {
    v -= Math.sign(v) * Math.min(Math.abs(v), (0.35 + 0.002 * v * v) * dt);
  }
  v = Math.max(-MAX_REVERSE, Math.min(MAX_SPEED, v));

  // Less steering lock at speed, and the wheel turns at a finite rate.
  const limit = MAX_STEER / (1 + Math.abs(v) / 14);
  const target = steer * limit;
  st.steer += Math.max(-1.2 * dt, Math.min(1.2 * dt, target - st.steer));

  const k = curvatureAt(st.s);
  const ds = (v * Math.cos(st.yaw)) / (1 - st.d * k);
  st.s += ds * dt;
  st.d += v * Math.sin(st.yaw) * dt;
  st.yaw += ((v * Math.tan(st.steer)) / TRUCK.wheelbase - ds * k) * dt;
  st.yaw = Math.max(-0.6, Math.min(0.6, st.yaw));
  st.speed = v;

  keepOnRoad(st, dt);

  if (st.s > STOP_S) { st.s = STOP_S; st.speed = Math.min(st.speed, 0); }
  if (st.s < 3) { st.s = 3; st.speed = Math.max(st.speed, 0); }
}

// Returns how far each side of the truck sticks out past the road edges.
export function overhang(st) {
  const f = frameAt(st.s);
  const h = f.h + st.yaw;
  const ox = f.x + f.rx * st.d, oz = f.z + f.rz * st.d;
  let right = 0, left = 0;
  for (const along of [-TRUCK.rear, 0, TRUCK.wheelbase / 2, TRUCK.front]) {
    for (const side of [-TRUCK.halfWidth, TRUCK.halfWidth]) {
      const px = ox + Math.sin(h) * along + Math.cos(h) * side;
      const pz = oz - Math.cos(h) * along + Math.sin(h) * side;
      const { d } = project(px, pz, st.s + along);
      right = Math.max(right, d - HALF_WIDTH);
      left = Math.max(left, -HALF_WIDTH - d);
    }
  }
  return { left, right };
}

function keepOnRoad(st, dt) {
  const { left, right } = overhang(st);
  if (!left && !right) return;
  st.d += left - right;                       // push back onto the asphalt
  const outward = (right && st.yaw > 0) || (left && st.yaw < 0);
  if (outward) st.yaw *= Math.exp(-3 * dt);   // turn parallel to the edge
  st.speed *= Math.exp(-0.6 * dt);            // scraping slows you down
}
