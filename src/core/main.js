import * as THREE from "three";
import {makeRealLADistrict} from "../world/real-la.js";
import {createTraffic} from "../world/traffic.js";
import {addCinematicCity} from "../world/cinematic-city.js";
import {makeCar} from "../vehicles/car.js?v=shirko-black-coupe-1";
import {Drive} from "../physics/drive.js";
import {Input} from "./input.js";
import {Quality} from "./quality.js";
import {HUD} from "../ui/hud.js";
import {Engine} from "../audio/engine.js";
import {createNightSystem} from "../render/night.js";

const loading=document.querySelector("#loading");
function showBootError(error){console.error("Shirko Studios Racing failed to start:",error);if(!loading)return;loading.classList.remove("hide");loading.classList.add("error");loading.innerHTML="بازی بارگذاری نشد<small>اتصال اینترنت و بارگذاری Three.js را بررسی کن و صفحه را دوباره بارگذاری کن.</small>";}
try{
 const canvas=document.querySelector("#view");if(!canvas)throw new Error("Game canvas #view was not found");
 const scene=new THREE.Scene();scene.background=new THREE.Color(0x252448);scene.fog=new THREE.FogExp2(0x252448,.00048);
 const camera=new THREE.PerspectiveCamera(65,innerWidth/innerHeight,.1,2400);
 const renderer=new THREE.WebGLRenderer({canvas,antialias:false,powerPreference:"high-performance"});renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.25));renderer.setSize(innerWidth,innerHeight);renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.12;renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
 const district=await makeRealLADistrict(scene);addCinematicCity(scene);const mapCredit=document.querySelector("#map-credit");if(mapCredit){mapCredit.hidden=!district.isRealMap;if(district.isRealMap)mapCredit.textContent=`© OpenStreetMap contributors • ${district.roadCount} خیابان • ${district.buildingCount} ساختمان`;}const car=makeCar(scene),drive=new Drive(car),input=new Input(),hud=new HUD(),audio=new Engine(),traffic=createTraffic(scene,district.roadPaths||[]);
 const night=createNightSystem(scene,camera,car,district),quality=new Quality(renderer,district.sun,enabled=>night.setEffectsEnabled(enabled)),clock=new THREE.Clock();
 const toggle=document.querySelector("#day-night");toggle?.addEventListener("click",()=>{night.cycleMode();toggle.textContent=night.mode==="sunset"?"غروب":night.mode==="night"?"☀ روز":"☾ شب";});
 const smoke=[],smokeGeometry=new THREE.SphereGeometry(.22,7,6),smokeMaterial=new THREE.MeshBasicMaterial({color:0xb8c1c2,transparent:true,opacity:.2,depthWrite:false});
 for(let i=0;i<18;i++){const mesh=new THREE.Mesh(smokeGeometry,smokeMaterial.clone());mesh.visible=false;scene.add(mesh);smoke.push({mesh,life:0});}
 let smokeIndex=0,lastSmoke=0,lastMessage=0,state={speed:0,heading:0,nitro:100,score:0,heat:0,drifting:false,boost:false,gas:false};
 const fixedStep=1/60,maxFrameDelta=.1;let accumulator=0;
 function emitSmoke(){const item=smoke[smokeIndex++%smoke.length],p=item.mesh;p.position.copy(car.position).add(new THREE.Vector3((Math.random()-.5)*1.1,.22,-1.15).applyAxisAngle(new THREE.Vector3(0,1,0),drive.heading));p.scale.setScalar(.7+Math.random()*.6);p.material.opacity=.23;p.visible=true;item.life=1.1;}
 function simulate(step){state=drive.update(input,step);for(const wheel of car.userData.wheels)wheel.rotation.x-=state.speed*step*1.9;}
 function updateEffects(delta){car.userData.flame.visible=Boolean(state.boost);car.userData.glow.intensity=state.boost?3.5:0;if(state.drifting&&performance.now()-lastSmoke>85){emitSmoke();emitSmoke();lastSmoke=performance.now();}
  for(const item of smoke){if(!item.mesh.visible)continue;item.life-=delta;item.mesh.position.y+=delta*.55;item.mesh.scale.multiplyScalar(1+delta*.65);item.mesh.material.opacity=Math.max(0,item.life*.2);if(item.life<=0)item.mesh.visible=false;}night.update(state);}
 function renderFrame(){requestAnimationFrame(renderFrame);const dt=Math.min(clock.getDelta(),maxFrameDelta);quality.update(dt);accumulator+=dt;let steps=0;while(accumulator>=fixedStep&&steps<6){simulate(fixedStep);accumulator-=fixedStep;steps++;}if(steps===6&&accumulator>=fixedStep)accumulator=0;
  audio.update(state.speed,state.gas);traffic.update(dt);updateEffects(dt);
  const target=car.position.clone().add(new THREE.Vector3(0,5.2,-11.8).applyAxisAngle(new THREE.Vector3(0,1,0),state.heading));camera.position.lerp(target,1-Math.pow(.001,dt));camera.lookAt(car.position.x,1.05,car.position.z+2.2);
  camera.fov=THREE.MathUtils.lerp(camera.fov,state.boost?76:65,Math.min(1,dt*3.5));camera.updateProjectionMatrix();
  if(performance.now()-lastMessage>1400){if(state.drifting)hud.say("دریفت حرفه‌ای • امتیاز در حال افزایش");else if(state.boost)hud.say("نیترو فعال");else if(state.speed<1)hud.say(night.isNight?"شب لس‌آنجلس • رانندگی آزاد":"لس‌آنجلس • رانندگی آزاد");else hud.say("مسیر را انتخاب کن و سرعت بگیر");lastMessage=performance.now();}
  hud.update(state);renderer.render(scene,camera);}
 window.addEventListener("resize",()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);});
 window.__shirkoGameBooted=true;if(loading){loading.classList.add("hide");setTimeout(()=>loading.remove(),650);}if(toggle)toggle.textContent="غروب";hud.say(district.isRealMap?`نقشهٔ واقعی لس‌آنجلس • ترافیک ${traffic.count} خودرو`:"نقشهٔ آنلاین در دسترس نبود؛ محیط جایگزین بارگذاری شد");renderFrame();
}catch(error){showBootError(error);}
