import * as THREE from 'three';

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x9ac4d2);
scene.fog = new THREE.Fog(0x9ac4d2, 120, 520);
const camera = new THREE.PerspectiveCamera(65, innerWidth/innerHeight, .1, 900);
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
const ground=new THREE.Mesh(new THREE.PlaneGeometry(1200,1200),mat(0x8c9877));ground.rotation.x=-Math.PI/2;ground.position.y=-.22;ground.receiveShadow=true;scene.add(ground);
const asphalt=mat(0x292d30,.95), line=mat(0xe9e3ce), sidewalk=mat(0xb9b5a8), concrete=mat(0x9b9b91), glass=new THREE.MeshPhysicalMaterial({color:0x172b38,roughness:.13,metalness:.45,clearcoat:1});
function plane(w,d,m,x,z,y=-.12){const o=new THREE.Mesh(new THREE.PlaneGeometry(w,d),m);o.rotation.x=-Math.PI/2;o.position.set(x,y,z);o.receiveShadow=true;scene.add(o);return o;}
plane(190,190,asphalt,0,0);
for(let k=-2;k<=2;k++){for(let i=-85;i<=85;i+=12){plane(4,.16,line,i,k*38,-.105);plane(.16,4,line,k*38,i,-.105);}}
for(let s of [-1,1]){plane(190,3,sidewalk,0,s*17,-.09);plane(3,190,sidewalk,s*17,0,-.09);}
for(let x=-90;x<=90;x+=12){for(let z=-90;z<=90;z+=12){if(Math.abs(x)<20||Math.abs(z)<20)continue;const h=12+Math.random()*65,w=6+Math.random()*7,d=6+Math.random()*7;const b=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat([0xaaa99e,0x7d898a,0xc0b8a5,0x687a80,0x8f9690][Math.floor(Math.random()*5)]));b.position.set(x+(Math.random()-.5)*3,h/2,z+(Math.random()-.5)*3);b.castShadow=true;b.receiveShadow=true;scene.add(b);for(let y=4;y<h-2;y+=5){const win=new THREE.Mesh(new THREE.BoxGeometry(w+.02,.65,.08),mat(0x526d78,.3,.2));win.position.set(b.position.x,y,b.position.z+d/2+.05);scene.add(win);}}}
// Downtown skyline in the distance and the Hollywood hills
for(let i=0;i<20;i++){const h=55+Math.random()*90,w=9+Math.random()*10,d=9+Math.random()*10;const b=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat(0x64787b));b.position.set(-130+i*14,h/2, -175-Math.random()*35);scene.add(b);}
const hillMat=mat(0x667b57);for(let i=0;i<7;i++){const hill=new THREE.Mesh(new THREE.SphereGeometry(1,16,10),hillMat);hill.scale.set(42+Math.random()*30,13+Math.random()*12,24);hill.position.set(-80+i*35,12,-260);scene.add(hill);}
const palmTrunk=mat(0x806344), palmLeaf=mat(0x2d6243);
function palm(x,z){const t=new THREE.Mesh(new THREE.CylinderGeometry(.22,.38,8,7),palmTrunk);t.position.set(x,4,z);t.rotation.z=(Math.random()-.5)*.1;scene.add(t);for(let i=0;i<8;i++){const a=i*Math.PI/4;const leaf=new THREE.Mesh(new THREE.ConeGeometry(.42,6,5),palmLeaf);leaf.position.set(x+Math.sin(a)*2,8.2,z+Math.cos(a)*2);leaf.rotation.z=Math.PI/2-Math.cos(a)*.5;leaf.rotation.x=Math.sin(a)*.5;scene.add(leaf);}}
for(let i=-8;i<=8;i++){palm(i*11,21);palm(i*11,-21);}
const car=new THREE.Group();scene.add(car);
const paint=mat(0x1767b3,.23,.72), black=mat(0x101416,.4,.25), chrome=mat(0xb8c3c7,.2,.85), rubber=mat(0x111315);
function box(p,w,h,d,m,x,y,z){const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;p.add(o);return o;}
function cyl(p,r1,r2,h,m,x,y,z,rz=0){const o=new THREE.Mesh(new THREE.CylinderGeometry(r1,r2,h,20),m);o.position.set(x,y,z);o.rotation.z=rz;o.castShadow=true;p.add(o);return o;}
// Detailed, original BMW-inspired sports coupe body (procedural geometry; no external model dependency)
box(car,2.08,.48,4.55,paint,0,.78,0);
box(car,1.94,.18,2.05,paint,0,1.02,-.75);
const cabin=new THREE.Mesh(new THREE.BoxGeometry(1.7,.78,2.12),glass);cabin.position.set(0,1.38,-.48);cabin.castShadow=true;car.add(cabin);
box(car,1.86,.13,1.96,paint,0,1.82,-.48);
box(car,2.02,.16,.28,black,0,.63,2.15);
box(car,2.02,.18,.28,black,0,.63,-2.16);
for(const x of [-.78,.78]){
 box(car,.48,.19,.09,mat(0xf4f5ee,.2),x,.88,2.28);
 box(car,.48,.16,.09,mat(0xff2636,.2),x,.88,-2.28);
 // kidney grille
}
box(car,.82,.4,.08,black,0,.78,2.31);
for(const x of [-.22,.22]){const kidney=new THREE.Mesh(new THREE.RoundedBoxGeometry(.27,.3,.1,3,.06),chrome);kidney.position.set(x,.8,2.37);car.add(kidney);for(let j=0;j<4;j++)box(car,.025,.27,.025,black,x-.09+j*.06,.8,2.43);}
for(const x of [-.78,.78])for(const z of [-1.48,1.48]){const wheel=new THREE.Group();wheel.position.set(x,.47,z);car.add(wheel);const tyre=new THREE.Mesh(new THREE.CylinderGeometry(.44,.44,.28,24),rubber);tyre.rotation.z=Math.PI/2;wheel.add(tyre);const rim=new THREE.Mesh(new THREE.CylinderGeometry(.25,.25,.3,16),chrome);rim.rotation.z=Math.PI/2;wheel.add(rim);for(let j=0;j<5;j++){const spoke=box(wheel,.035,.42,.04,chrome,0,0,0);spoke.rotation.z=j*Math.PI/5;} }
box(car,1.8,.12,.12,chrome,0,1.92,-1.45);
const plate=box(car,.55,.18,.035,mat(0xece8d9),0,.72,2.39);
const exhausts=[];for(const x of [-.65,.65]){const e=cyl(car,.09,.09,.18,chrome,x,.55,-2.3,Math.PI/2);exhausts.push(e);}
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
addEventListener('keydown',e=>{keys[e.code]=true;if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space'].includes(e.code))e.preventDefault();if(e.code==='KeyR')reset();});
addEventListener('keyup',e=>keys[e.code]=false);
document.querySelectorAll('[data-control]').forEach(b=>{const k=b.dataset.control;const down=e=>{e.preventDefault();touch[k]=true;};const up=e=>{e.preventDefault();touch[k]=false;};b.addEventListener('pointerdown',down);b.addEventListener('pointerup',up);b.addEventListener('pointerleave',up);b.addEventListener('pointercancel',up);});
const pressed=(...c)=>c.some(k=>keys[k]);let audio=null,engineOsc=null,engineGain=null;
function startAudio(){if(audio)return;const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;audio=new AC();engineOsc=audio.createOscillator();engineGain=audio.createGain();const filter=audio.createBiquadFilter();filter.type='lowpass';filter.frequency.value=450;engineOsc.type='sawtooth';engineOsc.frequency.value=55;engineGain.gain.value=.0001;engineOsc.connect(filter).connect(engineGain).connect(audio.destination);engineOsc.start();}
function revSound(){if(!audio)return;const o=audio.createOscillator(),g=audio.createGain();o.type='triangle';o.frequency.setValueAtTime(110,audio.currentTime);o.frequency.exponentialRampToValueAtTime(45,audio.currentTime+.45);g.gain.setValueAtTime(.12,audio.currentTime);g.gain.exponentialRampToValueAtTime(.001,audio.currentTime+.48);o.connect(g).connect(audio.destination);o.start();o.stop(audio.currentTime+.5);}
function reset(){car.position.set(0,0,0);heading=0;speed=0;slip=0;score=0;nitro=100;velocity.set(0,0,0);police.visible=false;policeHeat=0;message.textContent='LOS ANGELES — FREE ROAM';}
function animate(){requestAnimationFrame(animate);const dt=Math.min(clock.getDelta(),.035);const gas=pressed('KeyW','ArrowUp')||touch.accelerate,brake=pressed('KeyS','ArrowDown')||touch.brake,left=pressed('KeyA','ArrowLeft')||touch.left,right=pressed('KeyD','ArrowRight')||touch.right,hand=pressed('Space')||touch.handbrake,boost=(pressed('ShiftLeft','ShiftRight')||touch.nitro)&&nitro>0;
if(gas)startAudio();if(audio&&audio.state==='suspended')audio.resume();
if(gas)speed+=(boost?35:18)*dt;else speed-=2.7*dt;if(brake)speed-=31*dt;if(hand)speed-=1.5*dt;if(boost){speed+=23*dt;nitro=Math.max(0,nitro-28*dt);nitroGlow.intensity=3;}else{nitro=Math.min(100,nitro+7*dt);nitroGlow.intensity=0;}speed=THREE.MathUtils.clamp(speed,0,boost?82:59);
if(engineOsc){engineOsc.frequency.setTargetAtTime(48+speed*2.15,audio.currentTime,.08);engineGain.gain.setTargetAtTime(gas?.045:.008,audio.currentTime,.08);}
const steer=(right?1:0)-(left?1:0),targetSlip=hand&&speed>7?steer*.95:steer*(speed>12?.23:0);slip=THREE.MathUtils.lerp(slip,targetSlip,Math.min(1,dt*(hand?4:7)));heading+=steer*(.25+Math.min(speed/35,1)*.82)*dt*(speed/12)*(hand?1.6:1);
const forward=new THREE.Vector3(Math.sin(heading),0,Math.cos(heading)),side=new THREE.Vector3(Math.cos(heading),0,-Math.sin(heading));velocity.addScaledVector(forward,speed*dt*1.65);velocity.addScaledVector(side,slip*speed*dt*1.4);velocity.multiplyScalar(Math.pow(hand?.977:.92,dt*60));car.position.addScaledVector(velocity,dt);car.rotation.y=heading+slip*.42;car.rotation.z=THREE.MathUtils.lerp(car.rotation.z,-slip*.1,dt*5);
const drifting=Math.abs(slip)>.18&&speed>8;if(drifting){score+=Math.round(Math.abs(slip)*speed*dt*25);message.textContent='DRIFT BONUS  //  KEEP IT SIDEWAYS';if(performance.now()-lastSkid>95){for(const x of [-.82,.82]){const p=new THREE.Vector3(x,0,-1.3).applyAxisAngle(new THREE.Vector3(0,1,0),heading).add(car.position);skid(p.x,p.z,heading);}lastSkid=performance.now();}}else message.textContent=boost?'NITRO BOOST ACTIVE':speed<1?'LOS ANGELES — FREE ROAM':'FIND A CORNER. SEND IT.';
if(speed>32)policeHeat=Math.min(100,policeHeat+dt*5);else policeHeat=Math.max(0,policeHeat-dt*2);if(policeHeat>35)police.visible=true;if(police.visible){policePhase+=dt*9;const target=car.position.clone().add(new THREE.Vector3(Math.sin(heading+Math.PI)*10,0,Math.cos(heading+Math.PI)*10));police.position.lerp(target,dt*.8);police.position.y=0;police.rotation.y=Math.atan2(car.position.x-police.position.x,car.position.z-police.position.z);lamp1.material= Math.sin(policePhase)>0?red:blue;lamp2.material=Math.sin(policePhase)>0?blue:red;if(policeHeat<5)police.visible=false;}
speedEl.textContent=String(Math.round(speed*3.6)).padStart(3,'0');scoreEl.textContent=String(score).padStart(6,'0');gearEl.textContent=String(Math.max(1,Math.min(7,Math.floor(speed/9)+1)));nitroEl.style.width=nitro+'%';heatEl.style.width=policeHeat+'%';
const camTarget=car.position.clone().add(new THREE.Vector3(0,5.6,-11.5).applyAxisAngle(new THREE.Vector3(0,1,0),heading));camera.position.lerp(camTarget,1-Math.pow(.001,dt));camera.lookAt(car.position.x,1,car.position.z+2);renderer.render(scene,camera);}
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));});
animate();setTimeout(()=>$('#loading').classList.add('hidden'),900);
