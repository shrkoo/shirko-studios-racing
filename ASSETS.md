# ASSETS AND LICENSES

## Original procedural environment
- `src/world/cinematic-city.js`: original procedural hill, billboard texture, palm trees and utility poles created in code for Shirko Studios Racing. No copied game artwork or third-party image assets.
- `src/render/night.js`: original procedural sky gradient and cloud texture generated at runtime with Canvas/WebGL shader code.
- `src/world/real-la.js`: road/building geometry generated from OpenStreetMap data.

## OpenStreetMap
- Source: https://www.openstreetmap.org/
- Data license: Open Database License (ODbL) 1.0.
- Required attribution: © OpenStreetMap contributors.
- Copyright and license: https://www.openstreetmap.org/copyright

## Three.js
- Current import: Three.js 0.169.0 from the unpkg CDN via the import map in `index.html`.
- License: MIT, https://github.com/mrdoob/three.js/blob/dev/LICENSE
- Note: the library is still loaded remotely in this phase; it has not yet been vendored into the repository.
