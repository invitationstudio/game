import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { SMAAPass } from 'three/addons/postprocessing/SMAAPass.js';
import { VignetteShader } from 'three/addons/shaders/VignetteShader.js';
import { settings } from './settings.js';

export function createPostProcessing(renderer, scene, camera) {
  const q = settings.postprocessing;
  if (!q.enabled) {
    return { render: () => renderer.render(scene, camera), resize() {} };
  }

  const size = renderer.getDrawingBufferSize(new THREE.Vector2());
  const target = new THREE.WebGLRenderTarget(size.x, size.y, {
    type: THREE.HalfFloatType,
    samples: settings.renderer.antialias ? 4 : 0,
  });
  const composer = new EffectComposer(renderer, target);
  composer.addPass(new RenderPass(scene, camera));
  if (q.bloom) composer.addPass(new UnrealBloomPass(size, q.bloomStrength, 0.4, 0.85));
  composer.addPass(new OutputPass());          // tone mapping + colour space
  if (q.vignette) {
    const vignette = new ShaderPass(VignetteShader);
    vignette.uniforms.offset.value = 0.9;
    vignette.uniforms.darkness.value = 1.1;
    composer.addPass(vignette);
  }
  if (q.smaa) composer.addPass(new SMAAPass());

  const resize = () => {
    composer.setPixelRatio(renderer.getPixelRatio());
    composer.setSize(window.innerWidth, window.innerHeight);
  };
  resize();
  return { render: () => composer.render(), resize };
}
