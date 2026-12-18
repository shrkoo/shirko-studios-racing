import * as THREE from "three";
import { makeDistrict } from "../world/district.js";
import { makeCar } from "../vehicles/car.js";
import { Drive } from "../physics/drive.js";
import { Input } from "./input.js";
import { Quality } from "./quality.js";
import { HUD } from "../ui/hud.js";
import { Engine } from "../audio/engine.js";

const loading = document.querySelector("#loading");

function showBootError(error) {
  console.error("Shirko Studios Racing failed to start:", error);
  if (!loading) return;
  loading.classList.remove("hide");
  loading.classList.add("error");
  loading.innerHTML = "بازی بارگذاری نشد<small>اتصال اینترنت و بارگذاری Three.js را بررسی کن و صفحه را دوباره بارگذاری کن.</small>";
}

try {
  const canvas = document.querySelector("#view");
  if (!canvas) throw new Error("Game canvas #view was not found");

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x819ca8);
  scene.fog = new THREE.FogExp2(0x819ca8, 0.00072);

  const camera = new THREE.PerspectiveCamera(65, window.innerWidth / window.innerHeight, 0.1, 2400);
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: false,
    powerPreference: "high-performance"
  });

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.25));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const sun = makeDistrict(scene);
  const car = makeCar(scene);
  const drive = new Drive(car);
  const input = new Input();
  const hud = new HUD();
  const quality = new Quality(renderer, sun);
  const audio = new Engine();
  const clock = new THREE.Clock();

  const smoke = [];
  const smokeGeometry = new THREE.SphereGeometry(0.22, 7, 6);
  const smokeMaterial = new THREE.MeshBasicMaterial({
    color: 0xb8c1c2,
    transparent: true,
    opacity: 0.2,
    depthWrite: false
  });

  for (let index = 0; index < 18; index += 1) {
    const particle = new THREE.Mesh(smokeGeometry, smokeMaterial.clone());
    particle.visible = false;
    scene.add(particle);
    smoke.push({ mesh: particle, life: 0 });
  }

  let smokeIndex = 0;
  let lastSmoke = 0;
  let lastMessage = 0;
  let state = {
    speed: 0, heading: 0, nitro: 100, score: 0, heat: 0,
    drifting: false, boost: false, gas: false
  };

  const fixedStep = 1 / 60;
  const maxFrameDelta = 0.1;
  let accumulator = 0;

  function emitSmoke() {
    const item = smoke[smokeIndex++ % smoke.length];
    const particle = item.mesh;
    particle.position.copy(car.position).add(
      new THREE.Vector3((Math.random() - 0.5) * 1.1, 0.22, -1.15)
        .applyAxisAngle(new THREE.Vector3(0, 1, 0), drive.heading)
    );
    particle.scale.setScalar(0.7 + Math.random() * 0.6);
    particle.material.opacity = 0.23;
    particle.visible = true;
    item.life = 1.1;
  }

  function simulate(step) {
    state = drive.update(input, step);
    for (const wheel of car.userData.wheels) {
      wheel.rotation.x -= state.speed * step * 1.9;
    }
  }

  function updateEffects(delta) {
    car.userData.flame.visible = Boolean(state.boost);
    car.userData.glow.intensity = state.boost ? 3.5 : 0;

    if (state.drifting && performance.now() - lastSmoke > 85) {
      emitSmoke();
      emitSmoke();
      lastSmoke = performance.now();
    }

    for (const item of smoke) {
      if (!item.mesh.visible) continue;
      item.life -= delta;
      item.mesh.position.y += delta * 0.55;
      item.mesh.scale.multiplyScalar(1 + delta * 0.65);
      item.mesh.material.opacity = Math.max(0, item.life * 0.2);
      if (item.life <= 0) item.mesh.visible = false;
    }
  }

  function renderFrame() {
    requestAnimationFrame(renderFrame);

    const frameDelta = Math.min(clock.getDelta(), maxFrameDelta);
    quality.update(frameDelta);

    accumulator += frameDelta;
    let steps = 0;
    while (accumulator >= fixedStep && steps < 6) {
      simulate(fixedStep);
      accumulator -= fixedStep;
      steps += 1;
    }
    // Avoid a spiral of death after a long tab suspension.
    if (steps === 6 && accumulator >= fixedStep) accumulator = 0;

    audio.update(state.speed, state.gas);
    updateEffects(frameDelta);

    const target = car.position.clone().add(
      new THREE.Vector3(0, 5.2, -11.8).applyAxisAngle(
        new THREE.Vector3(0, 1, 0), state.heading
      )
    );
    camera.position.lerp(target, 1 - Math.pow(0.001, frameDelta));
    camera.lookAt(car.position.x, 1.05, car.position.z + 2.2);

    const targetFov = state.boost ? 76 : 65;
    camera.fov = THREE.MathUtils.lerp(camera.fov, targetFov, Math.min(1, frameDelta * 3.5));
    camera.updateProjectionMatrix();

    if (performance.now() - lastMessage > 1400) {
      if (state.drifting) hud.say("دریفت حرفه‌ای • امتیاز در حال افزایش");
      else if (state.boost) hud.say("نیترو فعال");
      else if (state.speed < 1) hud.say("لس‌آنجلس • رانندگی آزاد");
      else hud.say("مسیر را انتخاب کن و سرعت بگیر");
      lastMessage = performance.now();
    }

    hud.update(state);
    renderer.render(scene, camera);
  }

  window.addEventListener("resize", () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });

  window.__shirkoGameBooted = true;
  if (loading) {
    loading.classList.add("hide");
    window.setTimeout(() => loading.remove(), 650);
  }

  hud.say("گاز را نگه دار؛ برای دریفت، ترمز دستی را بزن");
  renderFrame();
} catch (error) {
  showBootError(error);
}
