// All quality settings live here. Save the file and Vite reloads the page.
export const settings = {
  renderer: {
    maxPixelRatio: 1.5,
    antialias: true,      // MSAA
    toneMapping: true,    // ACES filmic
    exposure: 1.0,
  },
  shadows: {
    enabled: true,
    soft: true,
    mapSize: 2048,
    range: 45,            // metres around the truck that receive sharp shadows
  },
  postprocessing: {
    enabled: true,        // false = render directly, skipping every effect below
    bloom: false,
    bloomStrength: 0.25,
    vignette: true,
    smaa: false,
  },
  atmosphere: {
    fog: true,
    fogNear: 120,
    fogFar: 750,
    sky: true,            // gradient sky
    peaks: true,          // distant snow peaks
  },
  scenery: {
    trees: true,
    treeCount: 1400,
    grass: true,
    grassCount: 9000,
    barriers: true,
    dhaba: true,
    cliffDetail: true,    // bumpy rock; false = smooth slopes
  },
  camera: {
    fov: 60,
    far: 4000,
    chaseStiffness: 4,    // higher = follows more tightly
  },
};
