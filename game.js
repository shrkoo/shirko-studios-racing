import * as THREE from 'three';

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x9bb7bd);
scene.fog = new THREE.Fog(0x9bb7bd, 90, 330);

const camera = new THREE.PerspectiveCamera(66, innerWidth / innerHeight, 0.1, 650);
camera.position.set(0, 7, -13);

const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.7));
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.15;
document.querySelector('#game').prepend(renderer.domElement);

scene.add(new THREE.HemisphereLight(0xe4f4ff, 0x485344, 2.0));
const sun = new THREE.DirectionalLight(0xffedcf, 3.0);
sun.position.set(-45, 80, 35);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
sun.shadow.camera.left = -100; sun.shadow.camera.right = 100;
sun.shadow.camera.top = 100; sun.shadow.camera.bottom = -100;
scene.add(sun);

const mat = (color, roughness=0.8, metalness=0) => new THREE.MeshStandardMaterial({color, roughness, metalness});
const ground = new THREE.Mesh(new THREE.PlaneGeometry(700,700), mat(0x53634e));
ground.rotation.x = -Math.PI/2; ground.position.y = -0.16; ground.receiveShadow = true; scene.add(ground);

const roadMat = mat(0x252b2b, 0.95);
const road = new THREE.Mesh(new THREE.PlaneGeometry(170,170), roadMat);
road.rotation.x=-Math.PI/2; road.position.y=-0.08; road.receiveShadow=true; scene.add(road);
const lineMat = new THREE.MeshBasicMaterial({color:0xe2dfc9});
function roadLine(x,z,w,d){const m=new THREE.Mesh(new THREE.PlaneGeometry(w,d),lineMat);m.rotation.x=-Math.PI/2;m.position.set(x,0,z);scene.add(m);}
for(let i=-75;i<=75;i+=12){roadLine(i,0,5,.16);roadLine(0,i,.16,5);}
const curbMat=mat(0xb9f36a);
for(let s of [-1,1]){const curb=new THREE.Mesh(new THREE.BoxGeometry(170,.12,.35),curbMat);curb.position.set(0,.02,s*15);scene.add(curb);}

const buildingMats=[0x697b7b,0x89928c,0x596a70,0xa0a39a,0x59635f].map(c=>mat(c));
for(let i=0;i<70;i++){
  const a=Math.random()*Math.PI*2, r=55+Math.random()*115;
  const w=7+Math.random()*13, h=9+Math.random()*35, d=7+Math.random()*13;
  const b=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),buildingMats[i%buildingMats.length]);
  b.position.set(Math.cos(a)*r,h/2-0.1,Math.sin(a)*r);b.castShadow=true;b.receiveShadow=true;scene.add(b);
  const roof=new THREE.Mesh(new THREE.BoxGeometry(w*.75,.25,d*.75),mat(0x343e3b));
  roof.position.set(b.position.x,h-.1,b.position.z);scene.add(roof);
}
const treeMat=mat(0x294a36), trunkMat=mat(0x554536);
for(let i=0;i<48;i++){
 const a=Math.random()*Math.PI*2,r=23+Math.random()*95,x=Math.cos(a)*r,z=Math.sin(a)*r;
 if(Math.abs(x)<19||Math.abs(z)<19)continue;
 const trunk=new THREE.Mesh(new THREE.CylinderGeometry(.22,.35,2.2,7),trunkMat);trunk.position.set(x,1,z);scene.add(trunk);
 const crown=new THREE.Mesh(new THREE.SphereGeometry(1.5,8,7),treeMat);crown.position.set(x,2.8,z);crown.scale.y=1.3;crown.castShadow=true;scene.add(crown);
}

const car = new THREE.Group(); scene.add(car);
const paint=mat(0xb9f36a,.27,.62), dark=mat(0x101716,.45,.25), glass= new THREE.MeshStandardMaterial({color:0x172b32,roughness:.16,metalness:.5}), tire=mat(0x111313);
function box(parent,w,h,d,material,x,y,z){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),material);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m;}
box(car,2.05,.55,4.25,paint,0,.72,0);
box(car,1.65,.68,2.05,paint,0,1.28,-.35);
box(car,1.5,.52,1.8,glass,0,1.34,-.35);
box(car,1.8,.13,.12,dark,0,1.72,.35);
box(car,1.9,.12,.15,dark,0,.45,1.7);
for(const x of [-.78,.78])for(const z of [-1.35,1.35]){
 const wheel=new THREE.Mesh(new THREE.CylinderGeometry(.43,.43,.28,18),tire);
 wheel.rotation.z=Math.PI/2;wheel.position.set(x,.43,z);wheel.castShadow=true;car.add(wheel);
 const hub=new THREE.Mesh(new THREE.CylinderGeometry(.2,.2,.3,12),mat(0x9ca6a0,.25,.8));hub.rotation.z=Math.PI/2;hub.position.copy(wheel.position);car.add(hub);
}
for(const x of [-.72,.72]){box(car,.35,.13,.08,mat(0xfff0c4),x,.78,2.14);box(car,.35,.13,.08,mat(0xff3d35),x,.78,-2.14);}

const skidMat=new THREE.MeshBasicMaterial({color:0x171b1b,transparent:true,opacity:.42});
const skidMarks=[];
function addSkid(x,z,rotation){const m=new THREE.Mesh(new THREE.PlaneGeometry(.17,1.5),skidMat);m.rotation.x=-Math.PI/2;m.rotation.z=-rotation;m.position.set(x,.005,z);scene.add(m);skidMarks.push(m);if(skidMarks.length>90){scene.remove(skidMarks.shift());}}

const keys={};const touch={left:false,right:false,accelerate:false,brake:false,handbrake:false};
addEventListener('keydown',e=>{keys[e.code]=true;if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space'].includes(e.code))e.preventDefault();if(e.code==='KeyR')reset();});
addEventListener('keyup',e=>keys[e.code]=false);
document.querySelectorAll('[data-control]').forEach(btn=>{
 const k=btn.dataset.control;
 const on=e=>{e.preventDefault();touch[k]=true;};
 const off=e=>{e.preventDefault();touch[k]=false;};
 btn.addEventListener('pointerdown',on);btn.addEventListener('pointerup',off);
 btn.addEventListener('pointerleave',off);btn.addEventListener('pointercancel',off);
});
const pressed=(...codes)=>codes.some(c=>keys[c]);
let speed=0,heading=0,slip=0,score=0,driftTime=0,lastSkid=0;
const velocity=new THREE.Vector3();
const clock=new THREE.Clock();
const speedEl=document.querySelector('#speed'),scoreEl=document.querySelector('#score'),gearEl=document.querySelector('#gear'),message=document.querySelector('#message');
function reset(){car.position.set(0,0,0);heading=0;speed=0;slip=0;score=0;velocity.set(0,0,0);message.textContent='CAR RESET — FIND YOUR LINE';}
function animate(){
 requestAnimationFrame(animate);
 const dt=Math.min(clock.getDelta(),.035);
 const gas=pressed('KeyW','ArrowUp')||touch.accelerate;
 const brake=pressed('KeyS','ArrowDown')||touch.brake;
 const left=pressed('KeyA','ArrowLeft')||touch.left;
 const right=pressed('KeyD','ArrowRight')||touch.right;
 const hand=pressed('Space')||touch.handbrake;
 const steer=(right?1:0)-(left?1:0);
 if(gas)speed+=20*dt;else speed-=3.2*dt;
 if(brake)speed-=34*dt;
 if(hand)speed-=2*dt;
 speed=THREE.MathUtils.clamp(speed,0,58);
 const steerPower=(.28+Math.min(speed/35,1)*.8);
 const targetSlip=hand&&speed>7?steer*.9:steer*(speed>12?.24:0);
 slip=THREE.MathUtils.lerp(slip,targetSlip,Math.min(1,dt*(hand?4:7)));
 heading+=steer*steerPower*dt*(speed/12)*(hand?1.55:1);
 const forward=new THREE.Vector3(Math.sin(heading),0,Math.cos(heading));
 const side=new THREE.Vector3(Math.cos(heading),0,-Math.sin(heading));
 velocity.addScaledVector(forward,speed*dt*1.7);
 velocity.addScaledVector(side,slip*speed*dt*1.5);
 velocity.multiplyScalar(Math.pow(hand?.975:.91,dt*60));
 car.position.addScaledVector(velocity,dt);
 car.rotation.y=heading+slip*.45;
 car.rotation.z=THREE.MathUtils.lerp(car.rotation.z,-slip*.12,dt*5);
 car.position.y=0;
 const drifting=Math.abs(slip)>.18&&speed>8;
 if(drifting){driftTime+=dt;score+=Math.round(Math.abs(slip)*speed*dt*22);message.textContent='DRIFTING — HOLD THE ANGLE';}
 else {driftTime=0;if(speed<1)message.textContent='READY? PRESS ACCELERATE';else message.textContent='FIND A CORNER. SEND IT.';}
 if(drifting&&performance.now()-lastSkid>100){for(const x of [-.8,.8]){const p=new THREE.Vector3(x,.05,-1.2).applyAxisAngle(new THREE.Vector3(0,1,0),heading).add(car.position);addSkid(p.x,p.z,heading);}lastSkid=performance.now();}
 speedEl.textContent=String(Math.round(speed*3.6)).padStart(3,'0');
 scoreEl.textContent=String(score).padStart(6,'0');
 gearEl.textContent=String(Math.max(1,Math.min(6,Math.floor(speed/9)+1)));
 const camTarget=car.position.clone().add(new THREE.Vector3(0,5.4,-10.5).applyAxisAngle(new THREE.Vector3(0,1,0),heading));
 camera.position.lerp(camTarget,1-Math.pow(.001,dt));
 camera.lookAt(car.position.x,car.position.y+1,car.position.z+2);
 renderer.render(scene,camera);
}
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio,1.7));});
animate();
setTimeout(()=>document.querySelector('#loading').classList.add('hidden'),700);
