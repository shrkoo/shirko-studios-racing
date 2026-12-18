# Shirko Studios Racing — Milestone 1

Mobile-first static browser racing prototype. No backend.

## Milestone 1
- Playable third-person car driving in a procedural Downtown-LA-inspired district.
- Touch and keyboard controls.
- Custom arcade handling, handbrake drift, drift score/combo and nitro.
- Generic M4-inspired procedural sports car; no brand logos or external model dependency.
- Instanced building blocks and palm trees, chase camera, Web Audio engine sound.
- Adaptive pixel ratio for mobile performance.

## Run locally
Serve this folder with a static server (ES modules require HTTP, not file://):
```bash
npx serve .
```

## GitHub Pages deployment
1. Open repository Settings → Pages.
2. Set Build and deployment source to GitHub Actions.
3. Push changes to main. The existing Pages workflow checks JavaScript modules and deploys the repository root.
4. Open https://shrkoo.github.io/shirko-studios-racing/

## Controls
Touch: left, right, gas, brake, handbrake, nitro.
Keyboard: WASD / arrows, Space handbrake, Shift nitro.

## Folder structure
- src/core — game bootstrap, input and adaptive quality
- src/world — procedural first district
- src/vehicles — player car
- src/physics — arcade driving and drift model
- src/audio — engine audio
- src/ui — HUD
- index.html and style.css — mobile interface

## Scope
Milestone 1 is a playable procedural district inspired by Downtown Los Angeles. It is not yet a real OSM extract.
Milestone 2 will add the offline OSM converter and streamed tiles for Downtown LA, Hollywood, freeways and Santa Monica/Venice, plus day/night and ocean.
Milestone 3: police pursuit, roadblocks, vehicle damage and crash effects.
Milestone 4: street races, checkpoints, rewards and garage.

No third-party vehicle model or map data is bundled in Milestone 1. Three.js is loaded from unpkg at runtime (MIT License).
