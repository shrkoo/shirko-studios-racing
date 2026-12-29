import * as THREE from "three";

const CENTER = { lat: 34.0522, lon: -118.2437 };
const BBOX = { south: 34.0462, west: -118.2530, north: 34.0582, east: -118.2344 };
const ORIGIN_X = 3200;
const ENDPOINTS = [
  "https://overpass-api.de/api/interpreter",
  "https://overpass.kumi.systems/api/interpreter"
];

const ROAD_WIDTH = {
  motorway: 19, trunk: 16, primary: 13, secondary: 10,
  tertiary: 8, unclassified: 7, residential: 6.5,
  living_street: 6, service: 4.5, road: 7
};

function localPoint(lat, lon) {
  const x = (lon - CENTER.lon) * 111320 * Math.cos(CENTER.lat * Math.PI / 180);
  const z = -(lat - CENTER.lat) * 111320;
  return { x, z };
}

function createAccumulator() {
  return { positions: [], indices: [] };
}

function appendQuad(acc, a, b, halfWidth, y) {
  const dx = b.x - a.x, dz = b.z - a.z;
  const length = Math.hypot(dx, dz);
  if (length < 0.1) return;
  const nx = -dz / length * halfWidth, nz = dx / length * halfWidth;
  const base = acc.positions.length / 3;
  acc.positions.push(
    a.x + nx, y, a.z + nz,
    a.x - nx, y, a.z - nz,
    b.x + nx, y, b.z + nz,
    b.x - nx, y, b.z - nz
  );
  acc.indices.push(base, base + 2, base + 1, base + 2, base + 3, base + 1);
}

function appendRibbon(acc, points, width, y) {
  for (let i = 1; i < points.length; i++) appendQuad(acc, points[i - 1], points[i], width / 2, y);
}

function makeRibbonMesh(acc, material, parent) {
  if (!acc.indices.length) return;
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(acc.positions, 3));
  geometry.setIndex(acc.indices);
  geometry.computeVertexNormals();
  const mesh = new THREE.Mesh(geometry, material);
  mesh.receiveShadow = true;
  parent.add(mesh);
}

function numberTag(value, fallback) {
  if (value == null) return fallback;
  const match = String(value).match(/[0-9]+(?:\.[0-9]+)?/);
  if (!match) return fallback;
  let n = Number(match[0]);
  if (/ft|feet/i.test(String(value))) n *= 0.3048;
  return Number.isFinite(n) ? n : fallback;
}

function buildingHeight(tags) {
  const tagged = numberTag(tags.height, 0);
  if (tagged > 0) return THREE.MathUtils.clamp(tagged, 4, 170);
  const levels = numberTag(tags["building:levels"], 0);
  if (levels > 0) return THREE.MathUtils.clamp(levels * 3.25, 5, 150);
  const type = String(tags.building || "").toLowerCase();
  if (/commercial|office|hotel|retail|apartments/.test(type)) return 18;
  return 10 + ((Number(tags.id) || 0) % 5) * 1.2;
}

function hashNumber(value) {
  let x = Number(value) || 1;
  x = Math.imul(x ^ (x >>> 16), 0x45d9f3b);
  x = Math.imul(x ^ (x >>> 16), 0x45d9f3b);
  return (x ^ (x >>> 16)) >>> 0;
}

async function requestOSM() {
  const bbox = [BBOX.south, BBOX.west, BBOX.north, BBOX.east].join(",");
  const query = `[out:json][timeout:18];(way["building"](${bbox});way["highway"~"^(motorway|trunk|primary|secondary|tertiary|unclassified|residential|living_street|service|road)$"](${bbox});node["natural"="tree"](${bbox}););out body geom;`;
  let lastError;
  for (const endpoint of ENDPOINTS) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 14000);
    try {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded;charset=UTF-8" },
        body: "data=" + encodeURIComponent(query),
        signal: controller.signal
      });
      if (!response.ok) throw new Error("OpenStreetMap gateway: " + response.status);
      const data = await response.json();
      if (!Array.isArray(data.elements) || !data.elements.length) throw new Error("No map features returned");
      return data.elements;
    } catch (error) {
      lastError = error;
    } finally {
      clearTimeout(timeout);
    }
  }
  throw lastError || new Error("OpenStreetMap data unavailable");
}

function makeBuilding(element, parent, palette, roofMaterial, windows, dummy, windowLimit) {
  const geometry = element.geometry;
  if (!geometry || geometry.length < 4) return { count: 0 };
  const points = geometry.map(p => localPoint(p.lat, p.lon));
  const first = points[0], last = points[points.length - 1];
  if (Math.hypot(first.x - last.x, first.z - last.z) > 2.5) return { count: 0 };
  const unique = points.slice(0, -1);
  if (unique.length < 3) return { count: 0 };

  let minX = Infinity, maxX = -Infinity, minZ = Infinity, maxZ = -Infinity;
  let centerX = 0, centerZ = 0;
  for (const p of unique) {
    minX = Math.min(minX, p.x); maxX = Math.max(maxX, p.x);
    minZ = Math.min(minZ, p.z); maxZ = Math.max(maxZ, p.z);
    centerX += p.x; centerZ += p.z;
  }
  centerX /= unique.length; centerZ /= unique.length;
  const area = Math.abs(unique.reduce((sum, p, i) => {
    const next = unique[(i + 1) % unique.length];
    return sum + p.x * next.z - next.x * p.z;
  }, 0)) * 0.5;
  if (area < 18 || area > 18000) return { count: 0 };

  const height = buildingHeight(element.tags || {});
  const shape = new THREE.Shape();
  shape.moveTo(unique[0].x, -unique[0].z);
  for (let i = 1; i < unique.length; i++) shape.lineTo(unique[i].x, -unique[i].z);
  shape.closePath();

  const materials = [palette[hashNumber(element.id) % palette.length], roofMaterial];
  const extrusion = new THREE.ExtrudeGeometry(shape, { depth: height, bevelEnabled: false, curveSegments: 1 });
  extrusion.rotateX(-Math.PI / 2);
  extrusion.computeVertexNormals();
  const building = new THREE.Mesh(extrusion, materials);
  building.position.y = 0;
  building.castShadow = false;
  building.receiveShadow = true;
  parent.add(building);

  let addedWindows = 0;
  for (let i = 0; i < unique.length && windows.count < windowLimit; i++) {
    const a = unique[i], b = unique[(i + 1) % unique.length];
    const dx = b.x - a.x, dz = b.z - a.z;
    const length = Math.hypot(dx, dz);
    if (length < 5) continue;
    let nx = -dz / length, nz = dx / length;
    const mx = (a.x + b.x) * 0.5, mz = (a.z + b.z) * 0.5;
    if (nx * (mx - centerX) + nz * (mz - centerZ) < 0) { nx = -nx; nz = -nz; }
    const angle = Math.atan2(nx, nz);
    const bays = Math.min(14, Math.floor((length - 2) / 3.1));
    const floors = Math.min(24, Math.floor((height - 2.5) / 3.1));
    for (let floor = 0; floor < floors && windows.count < windowLimit; floor++) {
      for (let bay = 0; bay < bays && windows.count < windowLimit; bay++) {
        const along = 1.55 + (bay + 0.5) * ((length - 3.1) / Math.max(1, bays));
        dummy.position.set(a.x + dx / length * along + nx * 0.075, 1.7 + floor * 3.1, a.z + dz / length * along + nz * 0.075);
        dummy.rotation.set(0, angle, 0);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        windows.setMatrixAt(windows.count++, dummy.matrix);
        addedWindows++;
      }
    }
  }

  if (height > 28 && (hashNumber(element.id) % 4 === 0)) {
    const unit = new THREE.Mesh(
      new THREE.BoxGeometry(Math.max(2, (maxX - minX) * 0.18), 1.8, Math.max(2, (maxZ - minZ) * 0.16)),
      roofMaterial
    );
    unit.position.set(centerX, height + 0.9, centerZ);
    parent.add(unit);
  }
  return { count: 1, windows: addedWindows };
}

function addTrees(elements, parent, maxTrees) {
  const treeNodes = elements.filter(e => e.type === "node" && e.tags?.natural === "tree").slice(0, maxTrees);
  if (!treeNodes.length) return 0;
  const trunkMaterial = new THREE.MeshStandardMaterial({ color: 0x554236, roughness: 0.95 });
  const crownMaterial = new THREE.MeshStandardMaterial({ color: 0x315744, roughness: 0.94 });
  const trunks = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.16, 0.22, 4.2, 6), trunkMaterial, treeNodes.length);
  const crowns = new THREE.InstancedMesh(new THREE.SphereGeometry(2.2, 7, 6), crownMaterial, treeNodes.length);
  const dummy = new THREE.Object3D();
  treeNodes.forEach((node, index) => {
    const p = localPoint(node.lat, node.lon);
    dummy.position.set(p.x, 2.1, p.z); dummy.rotation.set(0, 0, 0); dummy.scale.set(1, 1, 1); dummy.updateMatrix(); trunks.setMatrixAt(index, dummy.matrix);
    dummy.position.set(p.x, 5.2, p.z); dummy.scale.set(1.15, 1.35, 1.15); dummy.updateMatrix(); crowns.setMatrixAt(index, dummy.matrix);
  });
  trunks.instanceMatrix.needsUpdate = true; crowns.instanceMatrix.needsUpdate = true;
  parent.add(trunks, crowns);
  return treeNodes.length;
}

export async function loadLosAngelesDistrict(scene, options = {}) {
  const mobile = options.mobile === true;
  const onStatus = typeof options.onStatus === "function" ? options.onStatus : () => {};
  onStatus("در حال دریافت نقشه واقعی مرکز لس‌آنجلس...");
  const elements = await requestOSM();
  const group = new THREE.Group();
  group.position.x = ORIGIN_X;
  group.name = "ShirkoLosAngelesOSM";
  scene.add(group);

  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(1900, 1450),
    new THREE.MeshStandardMaterial({ color: 0x626963, roughness: 0.98 })
  );
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -0.22;
  ground.receiveShadow = true;
  group.add(ground);

  const sidewalkAcc = createAccumulator(), roadAcc = createAccumulator();
  const markingAcc = createAccumulator();
  const roads = elements.filter(e => e.type === "way" && e.tags?.highway && e.geometry?.length > 1);
  const buildings = elements.filter(e => e.type === "way" && e.tags?.building && e.geometry?.length >= 4);
  const maxRoads = mobile ? 380 : 700;
  const maxBuildings = mobile ? 520 : 950;
  const selectedRoads = roads.slice(0, maxRoads);
  const selectedBuildings = buildings.slice(0, maxBuildings);

  let nearest = { x: 0, z: 0, distance: Infinity };
  for (const way of selectedRoads) {
    const points = way.geometry.map(p => localPoint(p.lat, p.lon));
    const highway = way.tags.highway;
    const width = ROAD_WIDTH[highway] || 6.5;
    appendRibbon(sidewalkAcc, points, width + 2.8, 0.012);
    appendRibbon(roadAcc, points, width, 0.045);
    if (["motorway", "trunk", "primary", "secondary", "tertiary"].includes(highway)) {
      for (let i = 1; i < points.length; i++) {
        const a = points[i - 1], b = points[i], length = Math.hypot(b.x - a.x, b.z - a.z);
        for (let offset = 0; offset < length; offset += 13) {
          const end = Math.min(length, offset + 5.2);
          const p1 = { x: a.x + (b.x - a.x) * offset / length, z: a.z + (b.z - a.z) * offset / length };
          const p2 = { x: a.x + (b.x - a.x) * end / length, z: a.z + (b.z - a.z) * end / length };
          appendQuad(markingAcc, p1, p2, 0.075, 0.068);
        }
      }
    }
    for (let i = 1; i < points.length; i++) {
      const a = points[i - 1], b = points[i];
      const dx = b.x - a.x, dz = b.z - a.z, len2 = dx * dx + dz * dz;
      const t = len2 ? THREE.MathUtils.clamp(-(a.x * dx + a.z * dz) / len2, 0, 1) : 0;
      const px = a.x + dx * t, pz = a.z + dz * t, distance = px * px + pz * pz;
      if (distance < nearest.distance) nearest = { x: px, z: pz, distance };
    }
  }

  const sidewalkMat = new THREE.MeshStandardMaterial({ color: 0x99958c, roughness: 0.92 });
  const asphaltMat = new THREE.MeshStandardMaterial({ color: 0x34383b, roughness: 0.88, metalness: 0.015 });
  const markingMat = new THREE.MeshStandardMaterial({ color: 0xd8d0b9, roughness: 0.8 });
  makeRibbonMesh(sidewalkAcc, sidewalkMat, group);
  makeRibbonMesh(roadAcc, asphaltMat, group);
  makeRibbonMesh(markingAcc, markingMat, group);

  const palette = [0x77736c, 0x88847b, 0x5c6268, 0x9b9184, 0x64666a, 0x777d7c, 0xaaa092, 0x52575d]
    .map(color => new THREE.MeshStandardMaterial({ color, roughness: 0.82, metalness: 0.04 }));
  const roofMaterial = new THREE.MeshStandardMaterial({ color: 0x44484a, roughness: 0.9 });
  const windowMaterial = new THREE.MeshPhysicalMaterial({ color: 0x344c5a, roughness: 0.18, metalness: 0.48, clearcoat: 0.7 });
  const windowLimit = mobile ? 15000 : 28000;
  const windows = new THREE.InstancedMesh(new THREE.BoxGeometry(1.35, 1.15, 0.065), windowMaterial, windowLimit);
  windows.count = 0;
  const dummy = new THREE.Object3D();
  let buildingCount = 0;
  for (const element of selectedBuildings) {
    const result = makeBuilding(element, group, palette, roofMaterial, windows, dummy, windowLimit);
    buildingCount += result.count;
  }
  windows.count = windows.count;
  windows.instanceMatrix.needsUpdate = true;
  group.add(windows);
  const treeCount = addTrees(elements, group, mobile ? 100 : 220);

  const origin = { x: ORIGIN_X + nearest.x, z: nearest.z };
  const bounds = { minX: ORIGIN_X - 820, maxX: ORIGIN_X + 820, minZ: -620, maxZ: 620 };
  onStatus("مرکز لس‌آنجلس آماده شد");
  return { origin, mapOffset: { x: ORIGIN_X, z: 0 }, bounds, buildings: buildingCount, roads: selectedRoads.length, trees: treeCount };
}
