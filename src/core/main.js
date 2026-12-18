import * as THREE from "three";
import {makeDistrict} from "../world/district.js";
import {makeCar} from "../vehicles/car.js";
import {Drive} from "../physics/drive.js";
import {Input} from "./input.js";
import {Quality} from "./quality.js";
import {HUD} from "../ui/hud.js";
import {Engine} from "../audio/engine.js";

const canvas=document.querySelector("#view"),scene=new THREE.Scene();
scene.background=new THREE.Color(0x819ca8);scene.fog=new THREE.FogExp2(0x819ca8,.00072);
const camera=new THREE.PerspectiveCamera(65,innerWidth/innerHeight,.1,2400);
const renderer=new THREE.WebGLRenderer({canvas,antialias:false,powerPreference:"high-performance"});
renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.25));renderer.setSize(innerWidth,innerHeight);
renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.12;
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
makeDistrict(scene);
const car=makeCar(scene),drive=new Drive(car),input=new Input(),hud=new HUD(),quality=new Quality(renderer),audio=new Engine(),clock=new THREE.Clock();
const smoke=[];
const smokeGeo=new THREE.SphereGeometry(.22,7,6),smokeMat=new THREE.MeshBasicMaterial({color:0xb8c1c2,transparent:true,opacity:.2,depthWrite:false});
for(let i=0;i<18;i++){const p=new THREE.Mesh(smokeGeo,smokeMat.clone());p.visible=false;scene.add(p);smoke.push({mesh:p,life:0});}
let smokeIndex=0,lastSmoke=0,lastMessage=0;
const loading=document.querySelector("#loading");
loading?.classList.add("hide");setTimeout(()=>loading?.remove(),700);
hud.say("گاز را نگه دار؛ برای دریفت، ترمز دستی را بزن");
function emitSmoke(){
  const item=smoke[smokeIndex++%smoke.length],p=item.mesh;
  p.position.copy(car.position).add(new THREE.Vector3((Math.random()-.5)*1.1,.22,-1.15).applyAxisAngle(new THREE.Vector3(0,1,0),drive.heading));
  p.scale.setScalar(.7+Math.random()*.6);p.material.opacity=.23;p.visible=true;item.life=1.1;
}
function frame(){
  requestAnimationFrame(frame);
  const dt=Math.min(clock.getDelta(),.035),s=drive.update(input,dt);
  quality.update(dt);audio.update(s.speed,s.gas);
  for(const w of car.userData.wheels)w.rotation.x-=s.speed*dt*1.9;
  car.userData.flame.visible=!!s.boost;car.userData.glow.intensity=s.boost?3.5:0;
  if(s.drifting&&performance.now()-lastSmoke>85){emitSmoke();emitSmoke();lastSmoke=performance.now();}
  for(const item of smoke){if(!item.mesh.visible)continue;item.life-=dt;item.mesh.position.y+=dt*.55;item.mesh.scale.multiplyScalar(1+dt*.65);item.mesh.material.opacity=Math.max(0,item.life*.2);if(item.life<=0)item.mesh.visible=false;}
  const target=car.position.clone().add(new THREE.Vector3(0,5.2,-11.8).applyAxisAngle(new THREE.Vector3(0,1,0),s.heading));
  camera.position.lerp(target,1-Math.pow(.001,dt));camera.lookAt(car.position.x,1.05,car.position.z+2.2);
  const targetFov=s.boost?76:65;camera.fov=THREE.MathUtils.lerp(camera.fov,targetFov,Math.min(1,dt*3.5));camera.updateProjectionMatrix();
  if(performance.now()-lastMessage>1400){if(s.drifting)hud.say("دریفت حرفه‌ای • امتیاز در حال افزایش");else if(s.boost)hud.say("نیترو فعال");else if(s.speed<1)hud.say("لس‌آنجلس • رانندگی آزاد");else hud.say("مسیر را انتخاب کن و سرعت بگیر");lastMessage=performance.now();}
  hud.update(s);renderer.render(scene,camera);
}
addEventListener("resize",()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);});
frame();