# SHIRKO STUDIOS — Street Drift

A phone-friendly, real-time 3D street-driving prototype built with Three.js.

## Current prototype
- 3D scene with a third-person follow camera
- Driveable sports car with acceleration, braking and steering
- Arcade drift / handbrake handling and live drift score
- Practice area with roads, markings, buildings and trees
- Keyboard controls plus on-screen touch controls for phones

## Play
Open `index.html` through a static web server or publish this repository with GitHub Pages. Three.js is loaded from jsDelivr, so an internet connection is required.

### Controls
- **W / ↑** accelerate
- **S / ↓** brake
- **A / ←** steer left
- **D / →** steer right
- **Space** handbrake
- **R** reset car

On phones, use the on-screen steering, gas, brake and e-brake buttons.

## Roadmap
This is an early prototype, not a finished open-world game. The handling is arcade-style and needs real-device testing and tuning. Next: collision boundaries, checkpoints, improved vehicle physics, sound, traffic, car customization and missions.

## Technology
JavaScript ES modules · Three.js 0.169 · no build step required.
