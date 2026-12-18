import * as THREE from 'three';
window.__RACING_GAME_BOOTED__ = true;
clearTimeout(window.__RACING_BOOT_TIMEOUT);
import { GLTFLoader } from 'https://cdn.jsdelivr.net/npm/three@0.169.0/examples/jsm/loaders/GLTFLoader.js';

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x9ac4d2);
scene.fog = new THREE.Fog(0x9ac4d2, 650, 3400);
const camera = new THREE.PerspectiveCamera(65, innerWidth/innerHeight, .1, 5000);
camera.position.set(0,7,-14);
const renderer = new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));
renderer.setSize(innerWidth,innerHeight);
renderer.shadowMap.enabled=true; renderer.shadowMap.type=THREE.PCFSoftShadowMap;
renderer.toneMapping=THREE.ACESFilmicToneMapping; renderer.toneMappingExposure=1.12;
document.querySelector('#game').prepend(renderer.domElement);
scene.add(new THREE.HemisphereLight(0xe4f5ff,0x59604a,2));
const sun=new THREE.DirectionalLight(0xffe4bd,3.2); sun.position.set(-80,120,45); sun.castShadow=true;
sun.shadow.mapSize.set(2048,2048); sun.shadow.camera.left=-140;sun.shadow.camera.right=140;sun.shadow.camera.top=140;sun.shadow.camera.bottom=-140;scene.add(sun);
const mat=(c,r=.75,m=0)=>new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:m});
const ground=new THREE.Mesh(new THREE.PlaneGeometry(7000,7000),mat(0x747a70));ground.rotation.x=-Math.PI/2;ground.position.y=-.3;ground.receiveShadow=true;scene.add(ground);
const asphalt=mat(0x292d30,.96), line=mat(0xe9e3ce), sidewalk=mat(0xb9b5a8), glass=new THREE.MeshPhysicalMaterial({color:0x172b38,roughness:.13,metalness:.45,clearcoat:1});
const MAP={lat:34.0430,lon:-118.2500};
function project(lat,lon){return {x:(lon-MAP.lon)*92300,z:-(lat-MAP.lat)*111320};}
function addRoad(a,b,width){const dx=b.x-a.x,dz=b.z-a.z,len=Math.hypot(dx,dz);if(len<.2)return;const px=-dz/len*width/2,pz=dx/len*width/2;const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute([a.x+px,.005,a.z+pz,a.x-px,.005,a.z-pz,b.x+px,.005,b.z+pz,b.x-px,.005,b.z-pz],3));g.setIndex([0,2,1,2,3,1]);g.computeVertexNormals();const m=new THREE.Mesh(g,asphalt);m.receiveShadow=true;scene.add(m);}
function addBuilding(nodes,tags){if(nodes.length<4)return;const pts=nodes.map(n=>project(n.lat,n.lon));const shape=new THREE.Shape();shape.moveTo(pts[0].x,-pts[0].z);for(let i=1;i<pts.length;i++)shape.lineTo(pts[i].x,-pts[i].z);shape.closePath();const raw=parseFloat(tags.height)||((parseInt(tags['building:levels'])||3)*3.2);const h=THREE.MathUtils.clamp(raw,5,95);const g=new THREE.ExtrudeGeometry(shape,{depth:h,bevelEnabled:false});g.rotateX(-Math.PI/2);const colors=[0xaaa99e,0x7d898a,0xc0b8a5,0x687a80,0x8f9690];const m=new THREE.Mesh(g,mat(colors[Math.abs(Math.round(pts[0].x+pts[0].z))%colors.length]));m.position.y=0;m.castShadow=true;m.receiveShadow=true;scene.add(m);}
async function loadRealLosAngeles(){const query='[out:json][timeout:35];(way[highway](34.035,-118.275,34.061,-118.222);way[building](34.035,-118.275,34.061,-118.222););out body;>;out skel qt;';const urls=['https://overpass-api.de/api/interpreter?data=','https://overpass.kumi.systems/api/interpreter?data='];let data=null;for(const base of urls){const controller=new AbortController();const timer=setTimeout(()=>controller.abort(),10000);try{const res=await fetch(base+encodeURIComponent(query),{signal:controller.signal});if(!res.ok)continue;data=await res.json();if(data.elements?.length)break;}catch(e){console.warn('Map source unavailable:',base,e.name||e);}finally{clearTimeout(timer);}}if(!data){message.textContent='LOS ANGELES MAP DATA UNAVAILABLE — CHECK CONNECTION';mapReady=true;finishLoading();return;}const nodes=new Map();for(const e of data.elements)if(e.type==='node')nodes.set(e.id,e);let roads=0,buildings=0;for(const e of data.elements){if(e.type!=='way'||!e.nodes)continue;const pts=e.nodes.map(id=>nodes.get(id)).filter(Boolean);if(e.tags?.highway&&pts.length>1){let w=4;const h=e.tags.highway;if(['motorway','trunk'].includes(h))w=15;else if(['primary','secondary'].includes(h))w=11;else if(['tertiary'].includes(h))w=8;else if(['residential','unclassified'].includes(h))w=6;else if(['service'].includes(h))w=4;for(let i=1;i<pts.length;i++)addRoad(project(pts[i-1].lat,pts[i-1].lon),project(pts[i].lat,pts[i].lon),w);roads++;}if(e.tags?.building&&buildings<900&&pts.length>3){addBuilding(pts,e.tags);buildings++;}}message.textContent='DOWNTOWN LOS ANGELES — REAL OPENSTREETMAP DATA';mapReady=true;finishLoading();console.info('LA map loaded',roads,'roads',buildings,'buildings');}
loadRealLosAngeles();
const car=new THREE.Group();scene.add(car);
const paint=mat(0x1767b3,.23,.72), black=mat(0x101416,.4,.25), chrome=mat(0xb8c3c7,.2,.85), rubber=mat(0x111315);
function box(p,w,h,d,m,x,y,z){const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;p.add(o);return o;}
function cyl(p,r1,r2,h,m,x,y,z,rz=0){const o=new THREE.Mesh(new THREE.CylinderGeometry(r1,r2,h,20),m);o.position.set(x,y,z);o.rotation.z=rz;o.castShadow=true;p.add(o);return o;}
// Load a real BMW M4 Competition GLB model (CC BY 4.0); keep a fallback only if the remote asset fails.
const fallbackGroup=new THREE.Group();car.add(fallbackGroup);const fallback=box(fallbackGroup,2.05,.65,4.45,paint,0,.8,0);box(fallbackGroup,1.7,.7,2.1,glass,0,1.35,-.35);
const wheelMeshes=[];for(const x of [-.78,.78])for(const z of [-1.4,1.4]){const w=new THREE.Mesh(new THREE.CylinderGeometry(.42,.42,.28,20),rubber);w.rotation.z=Math.PI/2;w.position.set(x,.43,z);fallbackGroup.add(w);wheelMeshes.push(w);}
const BMW_MODEL='https://raw.githubusercontent.com/coopercodes/bmwGLB/main/bmw_m4_competition_m_package.glb';
const bmwLoader=new GLTFLoader();bmwLoader.load(BMW_MODEL,gltf=>{const model=gltf.scene;model.rotation.y=Math.PI;let bounds=new THREE.Box3().setFromObject(model);let size=bounds.getSize(new THREE.Vector3());if(size.x>size.z){model.rotation.y+=Math.PI/2;bounds.setFromObject(model);size=bounds.getSize(new THREE.Vector3());}const scale=4.55/Math.max(size.z,.01);model.scale.setScalar(scale);bounds.setFromObject(model);model.position.y=-bounds.min.y;fallbackGroup.visible=false;car.add(model);car.userData.realBMW=true;carReady=true;message.textContent='BMW M4 COMPETITION — READY';finishLoading();},undefined,error=>{console.error('BMW model load failed',error);carReady=true;message.textContent='BMW MODEL COULD NOT LOAD — USING FALLBACK';finishLoading();});
setTimeout(()=>{if(!carReady){carReady=true;message.textContent='BMW STILL LOADING — BACKUP CAR READY';finishLoading();}},12000);
const nitroGlow=new THREE.PointLight(0x28aaff,0,12);nitroGlow.position.set(0,.5,-2.8);car.add(nitroGlow);
const skidMat=new THREE.MeshBasicMaterial({color:0x101313,transparent:true,opacity:.48});const skids=[];
function skid(x,z,a){const m=new THREE.Mesh(new THREE.PlaneGeometry(.18,1.3),skidMat);m.rotation.x=-Math.PI/2;m.rotation.z=-a;m.position.set(x,.008,z);scene.add(m);skids.push(m);if(skids.length>130)scene.remove(skids.shift());}
// Police interceptor follows after the player reaches speed
const police=new THREE.Group();scene.add(police);police.visible=false;
const copPaint=mat(0xe7e9e7,.3,.25), red=mat(0xff172d,.25), blue=mat(0x147bff,.25);
box(police,1.95,.5,4,copPaint,0,.72,0);box(police,1.65,.58,1.8,glass,0,1.22,-.3);box(police,.9,.13,.12,black,0,1.55,.5);
for(const x of [-.75,.75])for(const z of [-1.3,1.3]){const w=new THREE.Mesh(new THREE.CylinderGeometry(.4,.4,.26,16),rubber);w.rotation.z=Math.PI/2;w.position.set(x,.4,z);police.add(w);}
const lightbar= new THREE.Group();police.add(lightbar);box(lightbar,1.05,.12,.28,black,0,1.65,.05);const lamp1=box(lightbar,.42,.16,.25,red,-.28,1.76,.05),lamp2=box(lightbar,.42,.16,.25,blue,.28,1.76,.05);
const keys={},touch={};let speed=0,heading=0,slip=0,score=0,nitro=100,policeHeat=0,policePhase=0,lastSkid=0;
const velocity=new THREE.Vector3(),clock=new THREE.Clock();
const $=s=>document.querySelector(s), speedEl=$('#speed'),scoreEl=$('#score'),gearEl=$('#gear'),message=$('#message'),nitroEl=$('#nitro-fill'),heatEl=$('#heat');
let mapReady=false,carReady=false;function finishLoading(){if(mapReady&&carReady)$('#loading').classList.add('hidden');}
addEventListener('keydown',e=>{keys[e.code]=true;if(['KeyW','ArrowUp'].includes(e.code))startAudio();if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space'].includes(e.code))e.preventDefault();if(e.code==='KeyR')reset();});
addEventListener('keyup',e=>keys[e.code]=false);
document.querySelectorAll('[data-control]').forEach(b=>{const k=b.dataset.control;const down=e=>{e.preventDefault();startAudio();touch[k]=true;try{b.setPointerCapture(e.pointerId);}catch(_){}};const up=e=>{e.preventDefault();touch[k]=false;};b.addEventListener('pointerdown',down);b.addEventListener('pointerup',up);b.addEventListener('pointerleave',up);b.addEventListener('pointercancel',up);});
const pressed=(...c)=>c.some(k=>keys[k]);let audio=null,engineOsc=null,engineGain=null;
function startAudio(){if(audio)return;const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;audio=new AC();engineOsc=audio.createOscillator();engineGain=audio.createGain();const filter=audio.createBiquadFilter();filter.type='lowpass';filter.frequency.value=450;engineOsc.type='sawtooth';engineOsc.frequency.value=55;engineGain.gain.value=.0001;engineOsc.connect(filter).connect(engineGain).connect(audio.destination);engineOsc.start();}
function revSound(){if(!audio)return;const o=audio.createOscillator(),g=audio.createGain();o.type='triangle';o.frequency.setValueAtTime(110,audio.currentTime);o.frequency.exponentialRampToValueAtTime(45,audio.currentTime+.45);g.gain.setValueAtTime(.12,audio.currentTime);g.gain.exponentialRampToValueAtTime(.001,audio.currentTime+.48);o.connect(g).connect(audio.destination);o.start();o.stop(audio.currentTime+.5);}
function reset(){car.position.set(0,0,0);heading=0;speed=0;slip=0;score=0;nitro=100;velocity.set(0,0,0);police.visible=false;policeHeat=0;message.textContent='LOS ANGELES — FREE ROAM';}
function animate(){requestAnimationFrame(animate);const dt=Math.min(clock.getDelta(),.035);const gas=pressed('KeyW','ArrowUp')||touch.accelerate,brake=pressed('KeyS','ArrowDown')||touch.brake,left=pressed('KeyA','ArrowLeft')||touch.left,right=pressed('KeyD','ArrowRight')||touch.right,hand=pressed('Space')||touch.handbrake,boost=(pressed('ShiftLeft','ShiftRight')||touch.nitro)&&nitro>0;
if(audio&&audio.state==='suspended')audio.resume();
if(gas)speed+=(boost?35:18)*dt;else speed-=2.7*dt;if(brake)speed-=31*dt;if(hand)speed-=1.5*dt;if(boost){speed+=23*dt;nitro=Math.max(0,nitro-28*dt);nitroGlow.intensity=3;}else{nitro=Math.min(100,nitro+7*dt);nitroGlow.intensity=0;}speed=THREE.MathUtils.clamp(speed,0,boost?82:59);
if(engineOsc){engineOsc.frequency.setTargetAtTime(48+speed*2.15,audio.currentTime,.08);engineGain.gain.setTargetAtTime(gas?.045:.008,audio.currentTime,.08);}
const steer=(right?1:0)-(left?1:0),targetSlip=hand&&speed>7?steer*.95:steer*(speed>12?.23:0);slip=THREE.MathUtils.lerp(slip,targetSlip,Math.min(1,dt*(hand?4:7)));heading+=steer*(.25+Math.min(speed/35,1)*.82)*dt*(speed/12)*(hand?1.6:1);
const forward=new THREE.Vector3(Math.sin(heading),0,Math.cos(heading)),side=new THREE.Vector3(Math.cos(heading),0,-Math.sin(heading));velocity.addScaledVector(forward,speed*dt*1.65);velocity.addScaledVector(side,slip*speed*dt*1.4);velocity.multiplyScalar(Math.pow(hand?.977:.92,dt*60));car.position.addScaledVector(velocity,dt);car.rotation.y=heading+slip*.42;car.rotation.z=THREE.MathUtils.lerp(car.rotation.z,-slip*.1,dt*5);
const drifting=Math.abs(slip)>.18&&speed>8;if(drifting){score+=Math.round(Math.abs(slip)*speed*dt*25);message.textContent='DRIFT BONUS  //  KEEP IT SIDEWAYS';if(performance.now()-lastSkid>95){for(const x of [-.82,.82]){const p=new THREE.Vector3(x,0,-1.3).applyAxisAngle(new THREE.Vector3(0,1,0),heading).add(car.position);skid(p.x,p.z,heading);}lastSkid=performance.now();}}else message.textContent=boost?'NITRO BOOST ACTIVE':speed<1?'LOS ANGELES — FREE ROAM':'FIND A CORNER. SEND IT.';
if(speed>32)policeHeat=Math.min(100,policeHeat+dt*5);else policeHeat=Math.max(0,policeHeat-dt*2);if(policeHeat>35)police.visible=true;if(police.visible){policePhase+=dt*9;const target=car.position.clone().add(new THREE.Vector3(Math.sin(heading+Math.PI)*10,0,Math.cos(heading+Math.PI)*10));police.position.lerp(target,dt*.8);police.position.y=0;police.rotation.y=Math.atan2(car.position.x-police.position.x,car.position.z-police.position.z);lamp1.material= Math.sin(policePhase)>0?red:blue;lamp2.material=Math.sin(policePhase)>0?blue:red;if(policeHeat<5)police.visible=false;}
speedEl.textContent=String(Math.round(speed*3.6)).padStart(3,'0');scoreEl.textContent=String(score).padStart(6,'0');gearEl.textContent=String(Math.max(1,Math.min(7,Math.floor(speed/9)+1)));nitroEl.style.width=nitro+'%';heatEl.style.width=policeHeat+'%';
const camTarget=car.position.clone().add(new THREE.Vector3(0,5.6,-11.5).applyAxisAngle(new THREE.Vector3(0,1,0),heading));camera.position.lerp(camTarget,1-Math.pow(.001,dt));camera.lookAt(car.position.x,1,car.position.z+2);renderer.render(scene,camera);}
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));});
animate();setTimeout(()=>{if(!mapReady||!carReady)message.textContent='LOADING REAL LOS ANGELES MAP AND BMW M4…';},900);setTimeout(()=>{if(!mapReady){mapReady=true;message.textContent='MAP SERVER SLOW — FREE ROAM READY';}if(!carReady){carReady=true;message.textContent='BMW STILL LOADING — DRIVE WITH THE BACKUP CAR';}finishLoading();},13000);
