import * as THREE from 'three';
import { settings } from './settings.js';
import { pointAt, frameAt, ROAD_LENGTH } from './roadPath.js';
import { TRUCK, createState, step } from './physics.js';
import { createRoad } from './road.js';
import { createCliffs } from './cliffs.js';
import { createScenery } from './scenery.js';
import { createTruck } from './truck.js';
import { createSky } from './sky.js';
import { createLights } from './lights.js';
import { createPostProcessing } from './postprocessing.js';
import { createCameraRig } from './cameraRig.js';
import { createInput } from './input.js';

const R = settings.renderer;
const renderer = new THREE.WebGLRenderer({ antialias: R.antialias, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, R.maxPixelRatio));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.toneMapping = R.toneMapping ? THREE.ACESFilmicToneMapping : THREE.NoToneMapping;
renderer.toneMappingExposure = R.exposure;
renderer.shadowMap.enabled = settings.shadows.enabled;
renderer.shadowMap.type = settings.shadows.soft ? THREE.PCFSoftShadowMap : THREE.PCFShadowMap;
document.body.appendChild(renderer.domElement);

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(settings.camera.fov, window.innerWidth / window.innerHeight, 0.2, settings.camera.far);

const sky = createSky(scene);
const lights = createLights(scene);
scene.add(createRoad(), createCliffs(), createScenery());
const truck = createTruck();
scene.add(truck.group);

const post = createPostProcessing(renderer, scene, camera);
const rig = createCameraRig(camera, truck.group);
const readInput = createInput(() => rig.next());
const state = createState();

function placeTruck() {
  const f = frameAt(state.s);
  const p = pointAt(state.s, state.d);
  const ahead = pointAt(state.s + TRUCK.wheelbase, state.d);
  truck.group.position.set(p.x, p.y + 0.02, p.z);
  truck.group.rotation.set(Math.atan2(ahead.y - p.y, TRUCK.wheelbase), -(f.h + state.yaw), 0);
}

const fpsEl = document.getElementById('fps');
const infoEl = document.getElementById('info');
let frames = 0, since = performance.now(), last = since;

renderer.setAnimationLoop((now) => {
  const dt = Math.min(Math.max((now - last) / 1000, 0), 0.05);
  last = now;

  step(state, readInput(), dt);
  placeTruck();
  truck.update(state, dt);
  rig.update(state.s, dt);
  lights.update(truck.group.position);
  sky.update(camera);
  post.render();

  frames++;
  if (now - since >= 500) {
    fpsEl.textContent = `FPS: ${Math.round((frames * 1000) / (now - since))}`;
    frames = 0;
    since = now;
  }
  const arrived = state.s > ROAD_LENGTH - 12 ? '\nYou reached the dhaba. Chai time!' : '';
  infoEl.textContent =
    `${Math.round(Math.abs(state.speed) * 3.6)} km/h${state.speed < -0.1 ? ' (reverse)' : ''}   camera: ${rig.name}\n` +
    `W/S drive, brake, reverse   A/D steer   C camera${arrived}`;
});

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
  post.resize();
});
