// Pure maths for the road centre line (no Three.js).
// s = distance along the road, d = sideways offset (+ is right, towards the valley).
// heading h: 0 = towards -Z, positive = turned right.
export const ROAD_LENGTH = 900;   // asphalt ends here
export const PATH_LENGTH = 960;   // ground continues for the dhaba forecourt
export const HALF_WIDTH = 4.0;    // two 3.5 m lanes plus 0.5 m shoulders
const STEP = 1;

const headingAt = (s) => 0.65 * Math.sin(s / 95) + 0.3 * Math.sin(s / 43);
const heightAt = (s) => {
  const c = Math.min(s, ROAD_LENGTH - 30);           // flat at the dhaba
  return c * 0.035 + 1.2 * Math.sin(c / 75);
};

const samples = [];
let x = 0, z = 0;
for (let i = 0; i <= PATH_LENGTH / STEP; i++) {
  const s = i * STEP;
  samples.push({ x, z, y: heightAt(s) });
  const h = headingAt(s + STEP / 2);
  x += Math.sin(h) * STEP;
  z -= Math.cos(h) * STEP;
}

export function frameAt(s) {
  const c = Math.max(0, Math.min(PATH_LENGTH - 0.001, s));
  const i = Math.floor(c / STEP);
  const t = c / STEP - i;
  const a = samples[i], b = samples[i + 1];
  const h = headingAt(c);
  return {
    x: a.x + (b.x - a.x) * t,
    y: a.y + (b.y - a.y) * t,
    z: a.z + (b.z - a.z) * t,
    h,
    rx: Math.cos(h),   // unit vector pointing right
    rz: Math.sin(h),
  };
}

export const curvatureAt = (s) => (headingAt(s + 0.5) - headingAt(s - 0.5));

export function pointAt(s, d, dy = 0) {
  const f = frameAt(s);
  return { x: f.x + f.rx * d, y: f.y + dy, z: f.z + f.rz * d };
}

// World position -> road coordinates, starting from a nearby guess.
export function project(px, pz, sGuess) {
  let s = sGuess;
  for (let i = 0; i < 5; i++) {
    const f = frameAt(s);
    s += (px - f.x) * Math.sin(f.h) - (pz - f.z) * Math.cos(f.h);
    s = Math.max(0, Math.min(PATH_LENGTH, s));
  }
  const f = frameAt(s);
  return { s, d: (px - f.x) * f.rx + (pz - f.z) * f.rz };
}
