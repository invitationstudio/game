# Himalaya Truck

Needs Node.js 20.19+ or 22.12+.

    npm install
    npm run dev

Open the address Vite prints (usually http://localhost:5173).

Controls: W/S or up/down = throttle, brake, then reverse. A/D or left/right = steer. C = camera.

Quality switches are in `src/settings.js`.

| File | Contents |
|---|---|
| truck.js | Truck model and wheels |
| road.js | Road surface |
| cliffs.js | Cliff and valley |
| sky.js | Sky, fog, snow peaks |
| lights.js | Sun and shadows |
| postprocessing.js | Effects |
| scenery.js | Trees, grass, barriers, dhaba |
| roadPath.js, physics.js | Road shape and driving |
