# SHIRKO STUDIOS — Los Angeles Street Racing

A mobile-friendly browser-based 3D street-racing prototype.

## World and vehicle
- Real Downtown Los Angeles street and building geometry loaded from OpenStreetMap (OSM) data around the downtown area. This is a real mapped district, not a complete recreation of all Los Angeles.
- BMW M4 Competition 3D model loaded as a GLB asset from the public `coopercodes/bmwGLB` repository.
- Model credit: “BMW M4 Competition M Package” by SRT Performance, via Sketchfab, licensed CC BY 4.0. Credit/source: https://skfb.ly/oyM8P
- OSM data © OpenStreetMap contributors, ODbL: https://www.openstreetmap.org/copyright

## Gameplay
- Third-person chase camera and arcade driving
- Mobile touch controls and keyboard controls
- Handbrake drift and drift score
- Nitro boost meter
- Police pursuit prototype with flashing lights
- Synthesized engine sound

## Controls
- **W / ↑** accelerate
- **S / ↓** brake
- **A / ←** steer left
- **D / →** steer right
- **Space** handbrake / drift
- **Shift** nitro
- **R** reset
- On phones, press and hold the on-screen controls.

## Network requirements
The game needs an internet connection to load Three.js, the BMW GLB asset, and live OpenStreetMap data from an Overpass API endpoint. If an external source is unavailable, the game may show a loading/data warning.

## Project status
This remains an early playable prototype. It is not a finished AAA open-world game. Vehicle physics, collision, traffic, missions, full Los Angeles coverage, and testing across multiple devices remain future work.
