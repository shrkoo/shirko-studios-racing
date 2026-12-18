import * as THREE from "three";
import { GLTFLoader } from "https://unpkg.com/three@0.169.0/examples/jsm/loaders/GLTFLoader.js";
import { ASSETS } from "./assets.js";

const canvas=document.querySelector("#view"),scene=new THREE.Scene();
scene.background=new THREE.Color(0xf19a70);scene.fog=new THREE.FogExp2(0x9d6470,.00165);
const camera=new THREE.PerspectiveCamera(60,innerWidth/innerHeight,.1,3500);
const renderer=new THREE.WebGLRenderer({canvas,antialias:innerWidth>700,powerPreference:"high-performance"});
renderer.setPixelRatio(Math.min(devicePixelRatio,1.65));renderer.setSize(innerWidth,innerHeight);
renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.15;
renderer.shadowMap.enabled=innerWidth>700;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
scene.add(new THREE.HemisphereLight(0xffc7a2,0x293342,2.0));
const sun=new THREE.DirectionalLight(0xffc08c,3.2);sun.position.set(-180,220,100);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);scene.add(sun);
const mat=(c,r=.7,m=0)=>new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:m});
const roadMat=mat(0x242a31,.32,.28),lineMat=mat(0xe9e5d8,.55),sand=mat(0x6f5650),palmMat=mat(0x493a2e),leafMat=mat(0x244d3b),glass=mat(0x182b39,.16,.5);
const ground=new THREE.Mesh(new THREE.PlaneGeometry(2400,2400),mat(0x77605b));ground.rotation.x=-Math.PI/2;ground.position.y=-.12;ground.receiveShadow=true;scene.add(ground);
function box(parent,w,h,d,material,x,y,z){const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),material);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;parent.add(o);return o}
const road=new THREE.Mesh(new THREE.PlaneGeometry(30,2200),roadMat);road.rotation.x=-Math.PI/2;road.position.y=.01;scene.add(road);
for(let z=-1050;z<1100;z+=24){const dash=new THREE.Mesh(new THREE.PlaneGeometry(.22,10),lineMat);dash.rotation.x=-Math.PI/2;dash.position.set(0,.035,z);scene.add(dash)}
for(const x of [-14.5,14.5]){const curb=new THREE.Mesh(new THREE.BoxGeometry(.55,.22,2200),mat(0xb2a69a));curb.position.set(x,.05,0);scene.add(curb)}
function palm(x,z){const g=new THREE.Group();g.position.set(x,0,z);scene.add(g);const trunk=new THREE.Mesh(new THREE.CylinderGeometry(.22,.38,8,7),palmMat);trunk.position.y=4;trunk.rotation.z=-.08;g.add(trunk);for(let i=0;i<8;i++){const a=i*Math.PI/4;const leaf=new THREE.Mesh(new THREE.ConeGeometry(.42,6,5),leafMat);leaf.position.set(Math.sin(a)*2.1,7.6,Math.cos(a)*2.1);leaf.rotation.z=Math.cos(a)*.95;leaf.rotation.x=Math.sin(a)*.95;g.add(leaf)}}
for(let z=-950;z<1000;z+=42){palm(-21,z);palm(21,z+16)}
for(let i=0;i<90;i++){const z=-1000+i*23;for(const side of [-1,1]){const x=side*(34+Math.random()*65),h=10+Math.random()*52,w=12+Math.random()*22;const b=box(scene,w,h,w*.8,mat(new THREE.Color().setHSL(.57,.1,.16+Math.random()*.11)),x,h/2,z+Math.random()*12);if(Math.random()>.45){const win=new THREE.Mesh(new THREE.BoxGeometry(w*.75,h*.55,.04),new THREE.MeshBasicMaterial({color:0xffb875,transparent:true,opacity:.22}));win.position.set(x,h*.55,z+w*.41);scene.add(win)}}}
for(let x=-600;x<=600;x+=22){const hill=new THREE.Mesh(new THREE.ConeGeometry(50+Math.random()*70,90+Math.random()*100,7),mat(0x55404a));hill.position.set(x,-15,-1000-Math.random()*130);scene.add(hill)}
// Original city landmark sign.
const sign=box(scene,38,5,.7,mat(0x171b20),0,44,-930);const signCanvas=document.createElement("canvas");signCanvas.width=1024;signCanvas.height=160;const sc=signCanvas.getContext("2d");sc.fillStyle="#151a20";sc.fillRect(0,0,1024,160);sc.fillStyle="#f3e7d0";sc.font="bold 100px Arial";sc.textAlign="center";sc.fillText("SHIRKO HILLS",512,116);const signTex=new THREE.CanvasTexture(signCanvas);const signFace=new THREE.Mesh(new THREE.PlaneGeometry(38,5),new THREE.MeshBasicMaterial({map:signTex}));signFace.position.set(0,44.1,-929.58);scene.add(signFace);
// Wet road glints, shop frontage and street lights.
for(let z=-800;z<900;z+=95){for(const x of [-1,1]){const lamp=new THREE.Group();lamp.position.set(x*17,0,z);scene.add(lamp);const pole=new THREE.Mesh(new THREE.CylinderGeometry(.09,.12,7,6),mat(0x24272b));pole.position.y=3.5;lamp.add(pole);const arm=box(lamp,2.3,.12,.12,mat(0x24272b),x*-.9,6.8,0);const bulb=new THREE.PointLight(0xffbd83,1.2,22);bulb.position.set(x*-.9,6.5,0);lamp.add(bulb)}}
const shop=box(scene,16,6,5,mat(0x252a32),-28,3,-170);const shopText=document.createElement("canvas");shopText.width=512;shopText.height=128;const st=shopText.getContext("2d");st.fillStyle="#131820";st.fillRect(0,0,512,128);st.fillStyle="#f0bd83";st.font="bold 52px Arial";st.textAlign="center";st.fillText("SHIRKO FASHION",256,80);const shopFace=new THREE.Mesh(new THREE.PlaneGeometry(13,3),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(shopText)}));shopFace.position.set(-28,5.3,-167.42);scene.add(shopFace);
// Player car procedural fallback. GLB replaces body when present.
const car=new THREE.Group();scene.add(car);const body=new THREE.Group();car.add(body);const black=new THREE.MeshPhysicalMaterial({color:0x080c12,metalness:.85,roughness:.17,clearcoat:1}),red=new THREE.MeshStandardMaterial({color:0xff142e,emissive:0x9d0016,emissiveIntensity:2});
box(body,2.05,.48,4.35,black,0,.72,0);box(body,1.55,.62,1.65,glass,0,1.18,-.25);box(body,2.08,.16,.32,black,0,1.08,-1.92);for(const x of [-.7,.7])box(body,.43,.13,.06,red,x,.78,-2.18);
for(const x of [-.95,.95])for(const z of [-1.4,1.4]){const tire=new THREE.Mesh(new THREE.CylinderGeometry(.43,.43,.3,20),mat(0x090b0e,.95));tire.rotation.z=Math.PI/2;tire.position.set(x,.43,z);body.add(tire);const rim=new THREE.Mesh(new THREE.CylinderGeometry(.24,.24,.31,12),mat(0x9ba7b0,.22,.9));rim.rotation.z=Math.PI/2;rim.position.copy(tire.position);body.add(rim)}
for(const x of [-.65,.65]){const head=new THREE.PointLight(0xd8eaff,2,26);head.position.set(x,.8,2);body.add(head)}
let modelReady=false;new GLTFLoader().load(ASSETS.playerCar,g=>{const m=g.scene;const b=new THREE.Box3().setFromObject(m),s=b.getSize(new THREE.Vector3());m.scale.setScalar(4.35/Math.max(s.x,s.z));m.position.y=-b.min.y*m.scale.y;body.add(m);for(const o of [...body.children])if(o!==m)o.visible=false;modelReady=true},undefined,()=>console.info("Using procedural player car."));
// Camera and simple responsive arcade driving.
let speed=0,steer=0,heading=0,drift=0,gear=1,worldZ=0;const keys={};const controls={gas:false,brake:false,left:false,right:false,nitro:false,handbrake:false};
addEventListener("keydown",e=>{keys[e.key.toLowerCase()]=true;if(e.key.toLowerCase()==="m")toggleMenu(true)});addEventListener("keyup",e=>keys[e.key.toLowerCase()]=false);
document.querySelectorAll("[data-key]").forEach(b=>{const k=b.dataset.key;const on=e=>{e.preventDefault();controls[k]=true},off=e=>{e.preventDefault();controls[k]=false};b.addEventListener("pointerdown",on);["pointerup","pointercancel","pointerleave"].forEach(n=>b.addEventListener(n,off))});
const menu=document.querySelector("#menu");function toggleMenu(v){menu.classList.toggle("open",v);if(v)speed=0}document.querySelector("#resume").onclick=()=>toggleMenu(false);
document.querySelector("#accept").onclick=document.querySelector("#decline").onclick=()=>document.querySelector("#phone").classList.remove("show");
let phoneTimer=0;setTimeout(()=>{document.querySelector("#phone").classList.add("show");phoneTimer=setTimeout(()=>document.querySelector("#phone").classList.remove("show"),8500)},18000);
function drawMap(){const c=document.querySelector("#map"),ctx=c.getContext("2d");ctx.fillStyle="#101820";ctx.fillRect(0,0,220,220);ctx.strokeStyle="#39434c";ctx.lineWidth=7;for(let i=0;i<7;i++){ctx.beginPath();ctx.moveTo(i*38,0);ctx.lineTo(i*38,220);ctx.stroke();ctx.beginPath();ctx.moveTo(0,i*38);ctx.lineTo(220,i*38);ctx.stroke()}ctx.strokeStyle="#b46bdf";ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(105,195);ctx.lineTo(105,145);ctx.lineTo(145,105);ctx.lineTo(145,65);ctx.stroke();ctx.fillStyle="#f4e8d8";ctx.beginPath();ctx.moveTo(110,90);ctx.lineTo(101,108);ctx.lineTo(119,108);ctx.fill()}
drawMap();
const clock=document.querySelector("#phone-time");function frame(){requestAnimationFrame(frame);const dt=Math.min(clock._dt||.016,.04);clock._dt=0.016;
const gas=keys.w||keys.arrowup||controls.gas,brake=keys.s||keys.arrowdown||controls.brake,left=keys.a||keys.arrowleft||controls.left,right=keys.d||keys.arrowright||controls.right,nitro=keys.shift||controls.nitro,hand=keys.space||controls.handbrake;
if(!menu.classList.contains("open")){if(gas)speed+= (nitro?34:18)*dt;else speed-=7*dt;if(brake)speed-=34*dt;if(hand){speed-=4*dt;drift=Math.min(1,drift+dt*2)}else drift=Math.max(0,drift-dt*1.6);speed=THREE.MathUtils.clamp(speed,0, nitro?245:190);const turn=(left?1:0)-(right?1:0);steer=THREE.MathUtils.lerp(steer,turn,.09);heading+=steer*dt*(.45+speed/95)*(hand?1.6:1);worldZ-=speed*dt*.36;car.position.x=THREE.MathUtils.clamp(car.position.x+Math.sin(heading)*speed*dt*.12,-10,10);car.position.z=worldZ;car.rotation.y=heading;body.rotation.z=-steer*drift*.08;body.position.y=Math.sin(performance.now()*.012)*Math.min(speed/180,.04);gear=Math.min(6,1+Math.floor(speed/38))}
camera.position.set(car.position.x-Math.sin(heading)*8,5.5+speed*.006,8+Math.cos(heading)*-0.1);camera.position.z=worldZ+8;camera.lookAt(car.position.x,1.2,worldZ-9);camera.position.x=car.position.x-Math.sin(heading)*7;camera.position.y=5.1+speed*.008;camera.lookAt(car.position.x,1,worldZ-9);
const s=Math.round(speed);document.querySelector("#speed").textContent=s;document.querySelector("#gear").textContent=gear;document.querySelector("#needle").style.transform="rotate("+(-125+Math.min(speed/245,1)*250)+"deg)";
const t=new Date();clock.textContent=t.getHours().toString().padStart(2,"0")+":"+t.getMinutes().toString().padStart(2,"0");
renderer.render(scene,camera)}
frame();
addEventListener("resize",()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio,1.65))});
document.querySelector("#loading").classList.add("hide");setTimeout(()=>document.querySelector("#loading")?.remove(),700);
