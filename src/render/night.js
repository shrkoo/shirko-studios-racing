import * as THREE from "three";

function glowTexture(){
 const c=document.createElement("canvas");c.width=64;c.height=64;
 const x=c.getContext("2d"),g=x.createRadialGradient(32,32,1,32,32,31);
 g.addColorStop(0,"rgba(255,255,255,.95)");g.addColorStop(.2,"rgba(255,180,120,.35)");g.addColorStop(1,"rgba(255,100,80,0)");
 x.fillStyle=g;x.fillRect(0,0,64,64);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t;
}
function cloudTexture(){
 const c=document.createElement("canvas");c.width=256;c.height=128;const x=c.getContext("2d");
 const g=x.createRadialGradient(128,64,8,128,64,116);g.addColorStop(0,"rgba(255,220,210,.48)");g.addColorStop(.55,"rgba(255,170,165,.2)");g.addColorStop(1,"rgba(255,150,150,0)");
 x.fillStyle=g;x.fillRect(0,0,256,128);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t;
}
export function createNightSystem(scene,camera,car,district){
 const skyMat=new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,uniforms:{uMode:{value:0}},vertexShader:`varying vec3 vDir;void main(){vDir=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}`,fragmentShader:`uniform float uMode;varying vec3 vDir;
 void main(){float h=clamp(normalize(vDir).y*.5+.5,0.0,1.0);
 vec3 night=mix(vec3(.12,.10,.27),vec3(.012,.018,.065),smoothstep(.48,1.0,h));
 vec3 day=mix(vec3(1.0,.72,.48),vec3(.20,.48,.78),smoothstep(.02,.72,h));
 vec3 sunset=mix(vec3(.96,.30,.28),vec3(.24,.12,.38),smoothstep(.04,.82,h));
 sunset=mix(sunset,vec3(1.0,.58,.34),smoothstep(.02,.22,h));
 vec3 col=uMode<.5?sunset:(uMode<1.5?night:day);
 gl_FragColor=vec4(col,1.0);}`});
 const sky=new THREE.Mesh(new THREE.SphereGeometry(3000,24,16),skyMat);sky.frustumCulled=false;scene.add(sky);
 const cloudMap=cloudTexture(),clouds=[];
 for(let i=0;i<9;i++){const m=new THREE.Sprite(new THREE.SpriteMaterial({map:cloudMap,color:0xffc0b0,transparent:true,opacity:.65,depthWrite:false,fog:false}));m.position.set((i-4)*250,150+i%3*35,-1050-(i%4)*110);m.scale.set(260,105,1);scene.add(m);clouds.push(m);}
 const tex=glowTexture(),sprites=[];
 for(let n=-5;n<=5;n++)for(const side of [-1,1]){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:tex,color:0x8c9cff,transparent:true,opacity:.72,blending:THREE.AdditiveBlending,depthWrite:false,fog:false}));s.position.set(n*90+side*19.1,6.65,side*17);s.scale.set(8,8,1);scene.add(s);sprites.push(s);}
 const carSprites=[];for(const x of [-.62,.62]){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:tex,color:0x9edcff,transparent:true,opacity:.8,blending:THREE.AdditiveBlending,depthWrite:false,fog:false}));s.position.set(x,.84,2.28);s.scale.set(3.5,3.5,1);car.userData.body.add(s);carSprites.push(s);}
 const count=36,geo=new THREE.BoxGeometry(.025,.025,1.7),mat=new THREE.MeshBasicMaterial({color:0x83dfff,transparent:true,opacity:.48,blending:THREE.AdditiveBlending,depthWrite:false}),streaks=new THREE.InstancedMesh(geo,mat,count),o=new THREE.Object3D();let seed=2026;const rand=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};
 for(let i=0;i<count;i++){o.position.set((rand()-.5)*17,(rand()-.5)*10,-5-rand()*23);o.rotation.z=(rand()-.5)*.12;o.scale.set(1,1,.5+rand()*2.2);o.updateMatrix();streaks.setMatrixAt(i,o.matrix);}streaks.instanceMatrix.needsUpdate=true;streaks.frustumCulled=false;camera.add(streaks);streaks.visible=false;
 let mode="sunset",effects=true;
 function applyMode(next){
  mode=next;const idx=mode==="sunset"?0:mode==="night"?1:2;skyMat.uniforms.uMode.value=idx;
  district.setLightingMode?.(mode);
  const fog=mode==="sunset"?0x9d6476:mode==="night"?0x252448:0x91aebe;
  scene.fog=new THREE.FogExp2(fog,mode==="night"?.00048:.00030);
  clouds.forEach(c=>{c.visible=mode!=="night";});
  sprites.forEach(s=>s.visible=mode==="night"&&effects);carSprites.forEach(s=>s.visible=mode==="night"&&effects);
  car.userData.headlights.forEach(l=>l.intensity=mode==="night"&&effects?5.5:0);
  car.userData.headlightCones.forEach(c=>c.visible=mode==="night"&&effects);
 }
 function setNight(on){applyMode(on?"night":"day");}
 function cycleMode(){applyMode(mode==="sunset"?"night":mode==="night"?"day":"sunset");}
 function setEffectsEnabled(on){effects=Boolean(on);sprites.forEach(s=>s.visible=mode==="night"&&effects);carSprites.forEach(s=>s.visible=mode==="night"&&effects);car.userData.headlightCones.forEach(c=>c.visible=mode==="night"&&effects);car.userData.headlights.forEach(l=>l.intensity=mode==="night"&&effects?5.5:0);if(!effects)streaks.visible=false;}
 function update(state){streaks.visible=Boolean(state.boost&&effects);}
 applyMode("sunset");return{setNight,cycleMode,setEffectsEnabled,update,get isNight(){return mode==="night";},get mode(){return mode;}};
}
