import * as THREE from "three";
import { GLTFLoader } from "https://unpkg.com/three@0.169.0/examples/jsm/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "https://unpkg.com/three@0.169.0/examples/jsm/libs/meshopt_decoder.module.js";
import { loadLosAngelesDistrict } from "./src/world/los-angeles.js";

const $=s=>document.querySelector(s),isMobile=matchMedia("(max-width: 700px)").matches,scene=new THREE.Scene();
scene.background=new THREE.Color(0xe98e70);scene.fog=new THREE.FogExp2(0x9c6870,.00115);
const camera=new THREE.PerspectiveCamera(60,innerWidth/innerHeight,.1,2800);
const renderer=new THREE.WebGLRenderer({canvas:$("#view"),antialias:!isMobile,powerPreference:"low-power"});
renderer.setPixelRatio(Math.min(devicePixelRatio,isMobile?.82:1.5));renderer.setSize(innerWidth,innerHeight);renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.18;renderer.shadowMap.enabled=!isMobile;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
// Throttled real-time cube reflections for the player paint; deliberately low-cost on phones.
let dynamicReflectionTarget=null,dynamicReflectionCamera=null,dynamicReflectionFrame=0;
function bindDynamicReflection(root){
 if(!dynamicReflectionTarget||!root)return;
 const apply=m=>{if(!m||!("envMap" in m))return;const name=(m.name||"").toLowerCase();if(m===peykanBlue||m===chrome||/paint|body|blue|exterior|car.?shell|chrome|metal/.test(name)){m.envMap=dynamicReflectionTarget.texture;m.envMapIntensity=isMobile?.72:1.05;m.needsUpdate=true;}};
 if(root.isMaterial)apply(root);else root.traverse?.(node=>{if(node.isMesh){const list=Array.isArray(node.material)?node.material:[node.material];list.forEach(apply);}});
}
function setupDynamicReflections(){
 const size=isMobile?64:128;
 dynamicReflectionTarget=new THREE.WebGLCubeRenderTarget(size,{generateMipmaps:true,minFilter:THREE.LinearMipmapLinearFilter,magFilter:THREE.LinearFilter,type:THREE.UnsignedByteType});
 dynamicReflectionTarget.texture.mapping=THREE.CubeReflectionMapping;
 dynamicReflectionCamera=new THREE.CubeCamera(.1,650,dynamicReflectionTarget);scene.add(dynamicReflectionCamera);
 bindDynamicReflection(playerBody);
}
const hemi=new THREE.HemisphereLight(0xffc7ad,0x302a37,1.8);scene.add(hemi);
const sun=new THREE.DirectionalLight(0xffbd83,3.5);sun.position.set(-180,58,180);sun.castShadow=true;sun.shadow.mapSize.set(768,768);sun.shadow.camera.left=-90;sun.shadow.camera.right=90;sun.shadow.camera.top=90;sun.shadow.camera.bottom=-90;sun.shadow.bias=-.00015;scene.add(sun);
const fill=new THREE.DirectionalLight(0x9c8acb,.55);fill.position.set(100,70,-200);scene.add(fill);
const mat=(c,r=.55,m=0,extra={})=>new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:m,...extra});
function addFlakeClearcoat(material){
 material.onBeforeCompile=shader=>{
  shader.vertexShader=shader.vertexShader.replace("#include <common>",`#include <common>
varying vec3 vShirkoPaintWorld;`);
  shader.vertexShader=shader.vertexShader.replace("#include <worldpos_vertex>",`#include <worldpos_vertex>
vShirkoPaintWorld=worldPosition.xyz;`);
  shader.fragmentShader=shader.fragmentShader.replace("#include <common>",`#include <common>
varying vec3 vShirkoPaintWorld;
float shirkoFlakeHash(vec3 p){p=fract(p*.1031);p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);}`);
  shader.fragmentShader=shader.fragmentShader.replace("#include <opaque_fragment>",`float flakeScale=34.0;
 vec3 flakeCell=floor(vShirkoPaintWorld*flakeScale);
 vec3 flakeRnd=vec3(shirkoFlakeHash(flakeCell),shirkoFlakeHash(flakeCell+17.17),shirkoFlakeHash(flakeCell+41.41));
 vec3 flakeLocal=fract(vShirkoPaintWorld*flakeScale)-.5;
 float flakeDot=1.0-smoothstep(.12,.24,length(flakeLocal-(flakeRnd-.5)*.52));
 float flakeOn=step(.79,flakeRnd.z);
 float flakeView=pow(max(dot(normalize(normal),normalize(-vViewPosition)),0.0),7.0);
 vec3 flakeColor=mix(vec3(.48,.68,.96),vec3(.92,.97,1.0),flakeRnd.x);
 outgoingLight+=flakeColor*flakeDot*flakeOn*flakeView*.42;
#include <opaque_fragment>`);
 };
 material.customProgramCacheKey=()=> "shirko-clearcoat-flakes-v1";
 material.needsUpdate=true;
 return material;
}
function proceduralSurface(base,repeatX,repeatY,bumpScale){
 const size=256,colorCanvas=document.createElement("canvas"),heightCanvas=document.createElement("canvas");
 colorCanvas.width=colorCanvas.height=heightCanvas.width=heightCanvas.height=size;
 const colorCtx=colorCanvas.getContext("2d"),heightCtx=heightCanvas.getContext("2d"),colorData=colorCtx.createImageData(size,size),heightData=heightCtx.createImageData(size,size);
 const rand=new Uint8Array(size*size);for(let i=0;i<rand.length;i++)rand[i]=Math.random()*256;
 const baseColor=new THREE.Color(base),br=Math.round(baseColor.r*255),bg=Math.round(baseColor.g*255),bb=Math.round(baseColor.b*255);
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){
  const i=(y*size+x)*4,n=rand[y*size+x]/255-.5;
  const broad=Math.sin(x*.045+Math.sin(y*.027)*2.1)*.20+Math.cos(y*.052+Math.sin(x*.019)*2.4)*.17;
  const grain=Math.sin(x*.73+y*.41)*.10+Math.cos(y*.91-x*.63)*.08;
  const v=THREE.MathUtils.clamp(.5+n*.52+broad+grain,0,1),shade=1+(v-.5)*.34;
  colorData.data[i]=THREE.MathUtils.clamp(br*shade+(v-.5)*17,0,255);
  colorData.data[i+1]=THREE.MathUtils.clamp(bg*shade+(v-.5)*15,0,255);
  colorData.data[i+2]=THREE.MathUtils.clamp(bb*shade+(v-.5)*13,0,255);
  colorData.data[i+3]=255;
  const h=THREE.MathUtils.clamp(128+(v-.5)*112+grain*35,0,255);
  heightData.data[i]=heightData.data[i+1]=heightData.data[i+2]=h;heightData.data[i+3]=255;
 }
 colorCtx.putImageData(colorData,0,0);heightCtx.putImageData(heightData,0,0);
 const map=new THREE.CanvasTexture(colorCanvas);map.colorSpace=THREE.SRGBColorSpace;map.wrapS=map.wrapT=THREE.RepeatWrapping;map.repeat.set(repeatX,repeatY);map.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());
 const bump=new THREE.CanvasTexture(heightCanvas);bump.colorSpace=THREE.NoColorSpace;bump.wrapS=bump.wrapT=THREE.RepeatWrapping;bump.repeat.set(repeatX,repeatY);bump.anisotropy=map.anisotropy;
 const normalCanvas=document.createElement("canvas");normalCanvas.width=normalCanvas.height=size;const normalCtx=normalCanvas.getContext("2d"),normalData=normalCtx.createImageData(size,size);
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){const i=(y*size+x)*4,l=heightData.data[(y*size+((x+size-1)%size))*4],r=heightData.data[(y*size+((x+1)%size))*4],u=heightData.data[(((y+size-1)%size)*size+x)*4],d=heightData.data[(((y+1)%size)*size+x)*4];const nx=(l-r)*.035,ny=(u-d)*.035,nz=1,len=Math.hypot(nx,ny,nz);normalData.data[i]=128+nx/len*127;normalData.data[i+1]=128+ny/len*127;normalData.data[i+2]=128+nz/len*127;normalData.data[i+3]=255;}
 normalCtx.putImageData(normalData,0,0);const normal=new THREE.CanvasTexture(normalCanvas);normal.colorSpace=THREE.NoColorSpace;normal.wrapS=normal.wrapT=THREE.RepeatWrapping;normal.repeat.set(repeatX,repeatY);normal.anisotropy=map.anisotropy;
 const roughness=new THREE.CanvasTexture(heightCanvas);roughness.colorSpace=THREE.NoColorSpace;roughness.wrapS=roughness.wrapT=THREE.RepeatWrapping;roughness.repeat.set(repeatX,repeatY);
 return {map,bump,normal,roughness,bumpScale};
}
const roadSurface=proceduralSurface(0x555258,4,180,.055),dirtSurface=proceduralSurface(0x76605a,220,220,.19),rockSurface=proceduralSurface(0x685044,5,4,.24);
const asphalt=mat(0xffffff,.68,.035,{map:roadSurface.map,bumpMap:roadSurface.bump,normalMap:roadSurface.normal,normalScale:new THREE.Vector2(.24,.24),roughnessMap:roadSurface.roughness,bumpScale:roadSurface.bumpScale});
const white=mat(0xe9e3dc,.48),dark=mat(0x11151b,.5),palmBark=mat(0x493a31),leaf=mat(0x263e35),windowMat=mat(0x718a91,.17,.5,{emissive:0x26343b,emissiveIntensity:.3});
const ground=new THREE.Mesh(new THREE.PlaneGeometry(2600,2600),mat(0xffffff,.96,0,{map:dirtSurface.map,bumpMap:dirtSurface.bump,bumpScale:dirtSurface.bumpScale}));ground.rotation.x=-Math.PI/2;ground.position.y=-.18;ground.receiveShadow=true;scene.add(ground);
const road=new THREE.Mesh(new THREE.PlaneGeometry(46,2400),asphalt);road.rotation.x=-Math.PI/2;road.position.y=0;road.receiveShadow=true;scene.add(road);
// Dense roadside city district: sidewalks, curbs, varied architecture and lit windows.
const sidewalkMat=mat(0x77777a,.9),curbMat=mat(0xaaa6a0,.82),buildingMats=[0x5a5554,0x77716b,0x494d55,0x8a786a,0x5c6268].map(c=>mat(c,.82,.08));
const windowMatLit=new THREE.MeshStandardMaterial({color:0xffd6a0,emissive:0xffa94f,emissiveIntensity:1.15,roughness:.42});
const windowMatDark=new THREE.MeshStandardMaterial({color:0x26323b,emissive:0x18232c,emissiveIntensity:.18,roughness:.5});
for(const side of [-1,1]){
 const sidewalk=new THREE.Mesh(new THREE.PlaneGeometry(12,2400),sidewalkMat);sidewalk.rotation.x=-Math.PI/2;sidewalk.position.set(side*29,.015,0);scene.add(sidewalk);
 const curb=new THREE.Mesh(new THREE.BoxGeometry(.42,.24,2400),curbMat);curb.position.set(side*23.2,.12,0);curb.receiveShadow=true;scene.add(curb);
}
const windowGeo=new THREE.BoxGeometry(.12,1.05,1.45),windowInstances=new THREE.InstancedMesh(windowGeo,windowMatLit,900);
const darkWindowInstances=new THREE.InstancedMesh(windowGeo,windowMatDark,900);
const dummy=new THREE.Object3D();let litCount=0,darkCount=0;
for(const side of [-1,1]){
 for(let row=0;row<10;row++){
  const z=-850+row*188;
  for(let col=0;col<3;col++){
   const x=side*(39+col*24+(Math.random()-.5)*5),w=13+Math.random()*9,d=17+Math.random()*15,h=18+Math.random()*52;
   const building=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),buildingMats[Math.floor(Math.random()*buildingMats.length)]);
   building.position.set(x,h/2,z+(Math.random()-.5)*28);building.castShadow=!isMobile;building.receiveShadow=!isMobile;scene.add(building);
   const roof=new THREE.Mesh(new THREE.BoxGeometry(w*.88,.8,d*.86),mat(0x34363b,.9));
   roof.position.set(x,h+.35,building.position.z);scene.add(roof);
   // Rooftop mechanical units break up the skyline silhouette.
   if(row%2===0){const unit=new THREE.Mesh(new THREE.BoxGeometry(w*.28,1.8,d*.22),mat(0x55575b,.75));unit.position.set(x-w*.2,h+1.6,building.position.z);scene.add(unit);}
   const faceX=x-side*(w/2+.09),faceZ=building.position.z;
   const floors=Math.max(2,Math.floor(h/4.2)),bays=Math.max(2,Math.floor(d/4.2));
   for(let fy=0;fy<floors;fy++)for(let bz=0;bz<bays;bz++){
    dummy.position.set(faceX,2.1+fy*3.65,faceZ-d/2+2.2+bz*4.05);dummy.rotation.set(0,side===1?Math.PI/2:-Math.PI/2,0);dummy.scale.set(1,1,1);dummy.updateMatrix();
    if(Math.random()>.43&&litCount<900)windowInstances.setMatrixAt(litCount++,dummy.matrix);
    else if(darkCount<900)darkWindowInstances.setMatrixAt(darkCount++,dummy.matrix);
   }
   // Ground-floor storefront glazing and a restrained illuminated sign.
   if(col<2){const shop=new THREE.Mesh(new THREE.BoxGeometry(.16,2.7,d*.72),new THREE.MeshBasicMaterial({color:0x9bc4ce,transparent:true,opacity:.26}));shop.position.set(faceX,1.65,faceZ);scene.add(shop);}
  }
 }
}
windowInstances.count=litCount;darkWindowInstances.count=darkCount;windowInstances.instanceMatrix.needsUpdate=true;darkWindowInstances.instanceMatrix.needsUpdate=true;scene.add(darkWindowInstances,windowInstances);
// Repeating street lamps with warm emissive heads; no per-lamp dynamic lights.
const lampMetal=mat(0x292d32,.48,.72),lampGlow=new THREE.MeshBasicMaterial({color:0xffc58a});
for(let z=-860;z<940;z+=105)for(const side of [-1,1]){
 const x=side*25.8,pole=new THREE.Mesh(new THREE.CylinderGeometry(.075,.12,7.2,8),lampMetal);pole.position.set(x,3.6,z);scene.add(pole);
 const arm=new THREE.Mesh(new THREE.BoxGeometry(1.6,.09,.1),lampMetal);arm.position.set(x-side*.72,7.05,z);scene.add(arm);
 const head=new THREE.Mesh(new THREE.BoxGeometry(.62,.16,.34),lampGlow);head.position.set(x-side*1.35,6.94,z);scene.add(head);
}

function box(p,w,h,d,m,x,y,z){const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;p.add(o);return o}
for(let x=-19;x<=19;x+=9.5){const edge=new THREE.Mesh(new THREE.PlaneGeometry(.17,2400),white);edge.rotation.x=-Math.PI/2;edge.position.set(x,.025,0);scene.add(edge)}
for(let lane=-13.5;lane<=13.5;lane+=9){for(let z=-900;z<920;z+=46){const d=new THREE.Mesh(new THREE.PlaneGeometry(.19,14),white);d.rotation.x=-Math.PI/2;d.position.set(lane,.028,z);scene.add(d)}}
// Wet asphalt reflection streaks: inexpensive translucent elongated highlights.
for(let i=0;i<100;i++){const streak=new THREE.Mesh(new THREE.PlaneGeometry(.3+Math.random()*2,3+Math.random()*18),new THREE.MeshBasicMaterial({color:i%3?0xffc59a:0x8e9bb7,transparent:true,opacity:.025+Math.random()*.045,depthWrite:false}));streak.rotation.x=-Math.PI/2;streak.position.set((Math.random()-.5)*35,.035,-1000+Math.random()*2000);scene.add(streak)}
function palm(x,z){const g=new THREE.Group();g.position.set(x,0,z);scene.add(g);const trunk=new THREE.Mesh(new THREE.CylinderGeometry(.19,.34,9,8),palmBark);trunk.position.y=4.5;trunk.rotation.z=-.06;g.add(trunk);for(let i=0;i<7;i++){const a=i*Math.PI*2/7;const frond=new THREE.Mesh(new THREE.ConeGeometry(.38,7.2,5),leaf);frond.position.set(Math.sin(a)*2.1,8.2,Math.cos(a)*2.1);frond.rotation.z=Math.cos(a)*.95;frond.rotation.x=Math.sin(a)*.95;g.add(frond)}}
for(let z=-900;z<980;z+=78){palm(-29,z);palm(29,z+15)}
// Downtown skyline silhouettes, glowing windows and atmospheric depth.
for(let i=0;i<28;i++){const x=-190+i*14+(Math.random()-.5)*8,h=65+Math.random()*150,w=9+Math.random()*14,d=12+Math.random()*14;const b=box(scene,w,h,d,mat(0x34313b,.42,.3),x,h/2,-760-Math.random()*100);if(i%2===0){const facade=new THREE.Mesh(new THREE.PlaneGeometry(w*.8,h*.82),new THREE.MeshBasicMaterial({color:0xffc18b,transparent:true,opacity:.2}));facade.position.set(x,h*.53,-760-Math.random()*100+d/2+.02);scene.add(facade)}}
for(let i=0;i<13;i++){const x=175+i*20,h=24+Math.random()*38;const hill=new THREE.Mesh(new THREE.ConeGeometry(42+Math.random()*30,h,7),mat(0xffffff,.92,0,{map:rockSurface.map,bumpMap:rockSurface.bump,normalMap:rockSurface.normal,normalScale:new THREE.Vector2(.5,.5),bumpScale:rockSurface.bumpScale}));hill.position.set(x,h/2-5,-850-i*7);scene.add(hill)}
// Photogrammetry-scanned rocks (SceneCrate CC0 lightweight GLB).
const rockAssetLoader=new GLTFLoader();rockAssetLoader.setMeshoptDecoder(MeshoptDecoder);loadChunkedGLB(rockAssetLoader,"./assets/chunks/rocks",3,gltf=>{
 const source=gltf.scene;const scanBounds=new THREE.Box3().setFromObject(source),scanSize=scanBounds.getSize(new THREE.Vector3());
 const maxDim=Math.max(scanSize.x,scanSize.y,scanSize.z);const scale=maxDim>0?5.5/maxDim:1;
 const placements=[[-34,-690],[-40,-810],[36,-760],[42,-910]];
 for(let i=0;i<placements.length;i++){const rock=source.clone(true);rock.scale.setScalar(scale*(.8+(i%3)*.18));rock.position.set(placements[i][0],.1,placements[i][1]);rock.rotation.y=i*1.17;rock.traverse(n=>{if(n.isMesh){n.castShadow=!isMobile;n.receiveShadow=!isMobile;}});scene.add(rock);}
},undefined,error=>console.warn("Photogrammetry rock asset unavailable.",error));
// Ridge landmark on the far right.
const ridgeSign=box(scene,38,5,.65,mat(0xeee9df,.8),252,57,-880);const signCanvas=document.createElement("canvas");signCanvas.width=1024;signCanvas.height=150;const sx=signCanvas.getContext("2d");sx.fillStyle="#f5f2e9";sx.fillRect(0,0,1024,150);sx.fillStyle="#252329";sx.font="bold 100px Arial";sx.textAlign="center";sx.fillText("SHIRKO HILLS",512,112);const signFace=new THREE.Mesh(new THREE.PlaneGeometry(37,4.7),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(signCanvas)}));signFace.position.set(252,57.1,-879.62);scene.add(signFace);
// Shop to the left, lit display and pedestrians.
const store=box(scene,18,8,7,mat(0x27272c,.4,.3),-39,4,-185);const storeGlow=new THREE.PointLight(0xffb67d,3,35);storeGlow.position.set(-39,5,-178);scene.add(storeGlow);const shopC=document.createElement("canvas");shopC.width=768;shopC.height=160;const sh=shopC.getContext("2d");sh.fillStyle="#10151c";sh.fillRect(0,0,768,160);sh.fillStyle="#f2c38f";sh.font="bold 86px Arial";sh.textAlign="center";sh.fillText("SHIRKO FASHION",384,112);const shopSign=new THREE.Mesh(new THREE.PlaneGeometry(16,3.4),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(shopC)}));shopSign.position.set(-39,7.2,-181.35);scene.add(shopSign);
for(let i=0;i<5;i++){const human=new THREE.Group();human.position.set(-30-i*2,.0,-165-i*4);scene.add(human);const torso=new THREE.Mesh(new THREE.CylinderGeometry(.22,.28,1.1,7),mat([0x343f4d,0x6e5142,0x283e45][i%3]));torso.position.y=1.25;human.add(torso);const head=new THREE.Mesh(new THREE.SphereGeometry(.22,8,8),mat(0xb78a6c));head.position.y=2;human.add(head)}
// Utility poles and wires.
for(let z=-850;z<900;z+=125){for(const side of [-1,1]){const x=side*36;const pole=new THREE.Mesh(new THREE.CylinderGeometry(.11,.16,10,7),dark);pole.position.set(x,5,z);scene.add(pole);const cross=box(scene,4,.12,.12,dark,x-side*1.1,9.3,z);const bulb=new THREE.PointLight(0xffbd8c,.7,24);bulb.position.set(x-side*1.1,9,z);scene.add(bulb)}}
for(let z=-800;z<800;z+=125){const wire=new THREE.Mesh(new THREE.CylinderGeometry(.025,.025,73,5),mat(0x28252a));wire.rotation.z=Math.PI/2;wire.position.set(0,9.3,z);scene.add(wire)}
// Signal lights in the distance.
for(const [x,z] of [[-13,-360],[13,-360]]){const pole=box(scene,.2,9,.2,dark,x,4.5,z);box(scene,2.4,.18,.18,dark,x,8.7,z);for(let i=0;i<3;i++){const bulb=new THREE.Mesh(new THREE.SphereGeometry(.22,10,10),new THREE.MeshBasicMaterial({color:[0xff302e,0xffc64a,0x42e878][i]}));bulb.position.set(x,8.1-i*.55,z-.15);scene.add(bulb)}}
// Vehicles with simple detailed silhouettes, brake lamps and wheel groups.
function makeTraffic(type,x,z,color){const g=new THREE.Group();g.position.set(x,0,z);scene.add(g);const w=type==="bus"?2.9:type==="suv"?2.25:2.05,l=type==="bus"?9:type==="suv"?5.1:4.5,h=type==="bus"?3.4:1.55;const paint=mat(color,.23,.7,{clearcoat:1});box(g,w,.65,l,paint,0,.68,0);box(g,w*.82,h*.55,l*.48,mat(0x172b37,.15,.4),0,1.3,-.25);for(const xx of [-w*.42,w*.42])for(const zz of [-l*.32,l*.32]){const t=new THREE.Mesh(new THREE.CylinderGeometry(.4,.4,.25,18),mat(0x08090c,.9));t.rotation.z=Math.PI/2;t.position.set(xx,.42,zz);g.add(t)}for(const xx of [-w*.34,w*.34]){const lamp=new THREE.Mesh(new THREE.BoxGeometry(.38,.19,.05),new THREE.MeshBasicMaterial({color:0xff142b}));lamp.position.set(xx,.83,-l/2-.03);g.add(lamp)}return g}
const traffic=[makeTraffic("sedan",-8,-28,0x171b22),makeTraffic("suv",8,-38,0x080b10),makeTraffic("bus",14,-72,0x34383b),makeTraffic("sedan",-2,-145,0x44464b),makeTraffic("sedan",5,-210,0x262b30)];
// Police helicopter with independently rotating rotor.
const heli=new THREE.Group();heli.position.set(105,92,-410);scene.add(heli);const heliBody=mat(0x202a32,.4,.55);const fus=new THREE.Mesh(new THREE.CapsuleGeometry(1.35,5.5,5,10),heliBody);fus.rotation.z=Math.PI/2;heli.add(fus);const tail=box(heli,5,.18,.25,heliBody,-4,0,0);const fin=box(heli,.22,1.5,.25,heliBody,-6,.65,0);const rotor=new THREE.Group();rotor.position.y=1.5;heli.add(rotor);for(let i=0;i<4;i++){const blade=box(rotor,13,.08,.28,mat(0x14191e),0,0,0);blade.rotation.y=i*Math.PI/2}const rotorHub=new THREE.Mesh(new THREE.CylinderGeometry(.25,.25,.35,8),mat(0x555b61));rotorHub.position.y=.12;rotor.add(rotorHub);
// Player car: detailed high-poly classic blue Peykan sedan.
const player=new THREE.Group();scene.add(player);
const vehicleAssetLoader=new GLTFLoader();vehicleAssetLoader.setMeshoptDecoder(MeshoptDecoder);
async function loadChunkedGLB(loader,base,count,onLoad){try{const parts=await Promise.all(Array.from({length:count},(_,i)=>fetch(base+"."+i+".bin").then(r=>{if(!r.ok)throw new Error("GLB chunk "+i+" unavailable");return r.arrayBuffer()})));const total=parts.reduce((n,p)=>n+p.byteLength,0),joined=new Uint8Array(total);let offset=0;for(const part of parts){joined.set(new Uint8Array(part),offset);offset+=part.byteLength;}loader.parse(joined.buffer,"",onLoad,error=>console.warn("Chunked GLB parse failed",error));}catch(error){console.warn("Chunked GLB unavailable; keeping fallback.",error);}}
loadChunkedGLB(vehicleAssetLoader,"./assets/chunks/peykan",18,gltf=>{
 const modelRoot=new THREE.Group();modelRoot.add(gltf.scene);
 let bounds=new THREE.Box3().setFromObject(modelRoot),size=bounds.getSize(new THREE.Vector3());
 if(size.x>size.z){modelRoot.rotation.y=Math.PI/2;modelRoot.updateMatrixWorld(true);bounds.setFromObject(modelRoot);size=bounds.getSize(new THREE.Vector3());}
 const longest=Math.max(size.x,size.z);if(longest>0)modelRoot.scale.setScalar(4.55/longest);
 modelRoot.updateMatrixWorld(true);bounds.setFromObject(modelRoot);
 const center=bounds.getCenter(new THREE.Vector3());modelRoot.position.set(-center.x,-bounds.min.y,-center.z);
 modelRoot.traverse(node=>{if(node.isMesh){node.castShadow=!isMobile;node.receiveShadow=!isMobile;if(node.material){const mats=Array.isArray(node.material)?node.material:[node.material];const updated=mats.map(m=>{if("envMapIntensity" in m)m.envMapIntensity=1.1;const n=(m.name||"").toLowerCase(),c=m.color;const blue=c&&c.b>c.r*1.08&&c.b>c.g*1.04;if(/paint|body|blue|exterior|car.?shell/.test(n)||blue){const paint=m.isMeshPhysicalMaterial?m.clone():new THREE.MeshPhysicalMaterial().copy(m);paint.clearcoat=1;paint.clearcoatRoughness=.1;return addFlakeClearcoat(paint);}return m;});node.material=Array.isArray(node.material)?updated:updated[0];}}});
 for(const child of [...playerBody.children])if(!brakeLights.includes(child))child.visible=false;
 playerBody.add(modelRoot);
 bindDynamicReflection(modelRoot);
 player.userData.detailedCar=modelRoot;
},undefined,error=>console.warn("Detailed Peykan GLB unavailable; keeping built-in fallback.",error));

const contactCanvas=document.createElement("canvas");contactCanvas.width=contactCanvas.height=128;const contactCtx=contactCanvas.getContext("2d"),contactGrad=contactCtx.createRadialGradient(64,64,5,64,64,62);contactGrad.addColorStop(0,"rgba(0,0,0,.42)");contactGrad.addColorStop(.55,"rgba(0,0,0,.18)");contactGrad.addColorStop(1,"rgba(0,0,0,0)");contactCtx.fillStyle=contactGrad;contactCtx.fillRect(0,0,128,128);const contactShadow=new THREE.Mesh(new THREE.PlaneGeometry(5.2,8.2),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(contactCanvas),transparent:true,depthWrite:false,opacity:.8}));contactShadow.rotation.x=-Math.PI/2;contactShadow.position.y=.018;player.add(contactShadow);
const playerBody=new THREE.Group();player.add(playerBody);
const peykanBlue=addFlakeClearcoat(new THREE.MeshPhysicalMaterial({color:0x0756b9,metalness:.58,roughness:.24,clearcoat:1,clearcoatRoughness:.1}));
const blueDark=new THREE.MeshStandardMaterial({color:0x07336c,metalness:.45,roughness:.3});
const glass=new THREE.MeshPhysicalMaterial({color:0x101d29,metalness:.22,roughness:.12,transparent:true,opacity:.94,clearcoat:1});
const chrome=new THREE.MeshStandardMaterial({color:0xc6d0d7,metalness:.92,roughness:.2});
const rubber=new THREE.MeshStandardMaterial({color:0x090b0e,roughness:.88});
const lampGlass=new THREE.MeshPhysicalMaterial({color:0xffe6b2,emissive:0xffb95c,emissiveIntensity:.65,roughness:.18});
const tailGlass=new THREE.MeshStandardMaterial({color:0xc7192b,emissive:0x690815,emissiveIntensity:.55,roughness:.25});
function roundedPart(w,h,d,r,material,x,y,z,bevel=.07){
 const s=new THREE.Shape(),hw=w/2,hh=h/2;
 s.moveTo(-hw+r,-hh);s.lineTo(hw-r,-hh);s.quadraticCurveTo(hw,-hh,hw,-hh+r);
 s.lineTo(hw,hh-r);s.quadraticCurveTo(hw,hh,hw-r,hh);s.lineTo(-hw+r,hh);
 s.quadraticCurveTo(-hw,hh,-hw,hh-r);s.lineTo(-hw,-hh+r);s.quadraticCurveTo(-hw,-hh,-hw+r,-hh);
 const g=new THREE.ExtrudeGeometry(s,{depth:d-2*bevel,steps:1,curveSegments:12,bevelEnabled:true,bevelSegments:5,bevelSize:bevel,bevelThickness:bevel});
 g.translate(0,0,-(d-2*bevel)/2);g.computeVertexNormals();
 const m=new THREE.Mesh(g,material);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;playerBody.add(m);return m;
}
function detailBox(w,h,d,material,x,y,z){return roundedPart(w,h,d,Math.min(.08,w*.18,h*.18),material,x,y,z,.025)}
// Pressed steel body, distinct bonnet, boot and roof volumes.
roundedPart(2.12,.62,4.55,.22,peykanBlue,0,.72,0,.09);
roundedPart(2.04,.22,1.05,.12,peykanBlue,0,1.02,1.62,.055);
roundedPart(2.04,.2,.9,.12,peykanBlue,0,1.02,-1.72,.05);
roundedPart(1.76,.86,2.38,.22,peykanBlue,0,1.35,-.12,.12);
// Classic upright cabin glazing, front and rear screens.
const windshield=new THREE.Mesh(new THREE.BoxGeometry(1.53,.56,.035),glass);windshield.position.set(0,1.48,.78);windshield.rotation.x=-.24;playerBody.add(windshield);
const rearGlass=new THREE.Mesh(new THREE.BoxGeometry(1.5,.52,.035),glass);rearGlass.position.set(0,1.49,-1.08);rearGlass.rotation.x=.22;playerBody.add(rearGlass);
for(const side of [-1,1]){
 const sx=side*.891;
 // Side windows divided by the characteristic central B-pillar.
 for(const z of [-.67,.43]){
  const win=new THREE.Mesh(new THREE.BoxGeometry(.035,.49,.92),glass);win.position.set(sx,1.48,z);win.rotation.x=z<0?.08:-.08;playerBody.add(win);
 }
 detailBox(.055,.48,.07,chrome,sx,1.47,-.12);
 // Doors, handles, mirrors and chrome beltline.
 detailBox(.035,.045,.23,chrome,side*1.04,1.04,-.15);
 detailBox(.18,.12,.22,peykanBlue,side*1.02,1.62,.72);
 const belt=detailBox(.035,.045,2.35,chrome,side*1.055,.99,-.1);
}
// Front grille and four round headlamps.
detailBox(1.02,.29,.07,chrome,0,.79,2.29);
for(let i=0;i<9;i++)detailBox(.025,.23,.025,blueDark,-.43+i*.108,.79,2.335);
for(const x of [-.72,.72]){
 const headlamp=new THREE.Mesh(new THREE.CylinderGeometry(.19,.19,.075,32),lampGlass);headlamp.rotation.x=Math.PI/2;headlamp.position.set(x,.86,2.31);playerBody.add(headlamp);
 const tail=new THREE.Mesh(new THREE.BoxGeometry(.34,.28,.07),tailGlass);tail.position.set(x,.82,-2.31);playerBody.add(tail);
 const indicator=new THREE.Mesh(new THREE.BoxGeometry(.1,.2,.075),lampGlass);indicator.position.set(x*1.16,.83,2.31);playerBody.add(indicator);
}
// Full-width chrome bumpers, overriders and rear registration plate.
detailBox(2.22,.13,.16,chrome,0,.48,2.31);detailBox(2.22,.13,.16,chrome,0,.48,-2.31);
for(const x of [-.78,.78]){detailBox(.12,.22,.13,chrome,x,.52,2.32);detailBox(.12,.22,.13,chrome,x,.52,-2.32)}
detailBox(.56,.19,.035,blueDark,0,.72,-2.355);
// Four detailed wheels with sidewalls, polished steel hubcaps and lug nuts.
const wheels=[];
for(const x of [-1,1])for(const z of [-1.48,1.48]){
 const tire=new THREE.Mesh(new THREE.CylinderGeometry(.43,.43,.27,40,2),rubber);tire.rotation.z=Math.PI/2;tire.position.set(x,.43,z);tire.castShadow=true;playerBody.add(tire);wheels.push(tire);
 const hub=new THREE.Mesh(new THREE.CylinderGeometry(.255,.255,.29,32,1),chrome);hub.rotation.z=Math.PI/2;hub.position.set(x*1.015,.43,z);playerBody.add(hub);
 const cap=new THREE.Mesh(new THREE.CylinderGeometry(.12,.12,.3,24),blueDark);cap.rotation.z=Math.PI/2;cap.position.set(x*1.02,.43,z);playerBody.add(cap);
 for(let n=0;n<8;n++){const a=n*Math.PI/4;const lug=new THREE.Mesh(new THREE.SphereGeometry(.025,8,8),chrome);lug.position.set(x*1.17,.43+Math.cos(a)*.18,z+Math.sin(a)*.18);playerBody.add(lug)}
}
const brakeLights=[];for(const x of [-.7,.7]){const l=new THREE.PointLight(0xff142a,0,8);l.position.set(x,.82,-2.4);playerBody.add(l);brakeLights.push(l)}
setupDynamicReflections();
// Environment fallback gradient and optional panorama.
new THREE.TextureLoader().load("./assets/textures/skybox_sunset.jpg",t=>{t.mapping=THREE.EquirectangularReflectionMapping;t.colorSpace=THREE.SRGBColorSpace;scene.background=t;scene.environment=t;},undefined,()=>{const c=document.createElement("canvas");c.width=32;c.height=256;const ctx=c.getContext("2d"),grad=ctx.createLinearGradient(0,0,0,256);grad.addColorStop(0,"#51446f");grad.addColorStop(.4,"#d47c83");grad.addColorStop(.78,"#f5a064");grad.addColorStop(1,"#ffd09a");ctx.fillStyle=grad;ctx.fillRect(0,0,32,256);const tex=new THREE.CanvasTexture(c);scene.background=tex;});
const cloudGroup=new THREE.Group();scene.add(cloudGroup);for(let i=0;i<35;i++){const cloud=new THREE.Mesh(new THREE.SphereGeometry(12+Math.random()*24,8,6),new THREE.MeshBasicMaterial({color:i%2?0xf5b08f:0xc58ca3,transparent:true,opacity:.08,depthWrite:false}));cloud.scale.set(2,.22,.5);cloud.position.set(-450+Math.random()*900,80+Math.random()*110,-700-Math.random()*500);cloudGroup.add(cloud)}
// Touch controls, keyboard and simple arcade driving state.
const keys={},touch={};document.querySelectorAll("[data-control]").forEach(b=>{const k=b.dataset.control;b.addEventListener("pointerdown",e=>{e.preventDefault();touch[k]=true});["pointerup","pointercancel","pointerleave"].forEach(n=>b.addEventListener(n,e=>{e.preventDefault();touch[k]=false}))});
addEventListener("keydown",e=>{keys[e.key.toLowerCase()]=true;if(e.key.toLowerCase()==="m")toggleMenu(true)});addEventListener("keyup",e=>keys[e.key.toLowerCase()]=false);
const menu=$("#menu");function toggleMenu(v){menu.classList.toggle("open",v)}$("#resume").onclick=()=>toggleMenu(false);$("#menu-open").addEventListener("click",()=>toggleMenu(true));
$("#accept").onclick=$("#decline").onclick=()=>$("#phone").classList.remove("visible");
function scheduleCall(){setTimeout(()=>{$("#phone").classList.add("visible");setTimeout(()=>$("#phone").classList.remove("visible"),11000);scheduleCall()},150000+Math.random()*60000)}setTimeout(scheduleCall,35000);
function drawMap(){const c=$("#map"),ctx=c.getContext("2d");ctx.fillStyle="#111923";ctx.fillRect(0,0,240,240);ctx.strokeStyle="#4a535c";ctx.lineWidth=8;for(let i=0;i<8;i++){ctx.beginPath();ctx.moveTo(i*35,0);ctx.lineTo(i*35,240);ctx.stroke();ctx.beginPath();ctx.moveTo(0,i*35);ctx.lineTo(240,i*35);ctx.stroke()}ctx.strokeStyle="#b56be8";ctx.lineWidth=6;ctx.beginPath();ctx.moveTo(115,228);ctx.lineTo(115,167);ctx.lineTo(157,126);ctx.lineTo(157,52);ctx.stroke();ctx.fillStyle="#fff";ctx.beginPath();ctx.moveTo(120,98);ctx.lineTo(109,120);ctx.lineTo(131,120);ctx.fill();ctx.fillStyle="#e9c88d";ctx.fillRect(35,52,15,15);ctx.fillStyle="#d99d7b";ctx.fillRect(185,65,16,16)}drawMap();
let cityBounds=null;const cityLoading=$("#loading-status");
loadLosAngelesDistrict(scene,{mobile:isMobile,onStatus:message=>{if(cityLoading)cityLoading.textContent=message;}}).then(result=>{
 if(!result)return;
 player.position.set(result.origin.x,0,result.origin.z);cityBounds=result.bounds;
 for(const vehicle of traffic){vehicle.position.x+=result.mapOffset.x;vehicle.position.z=result.origin.z+Math.abs(vehicle.position.z);}
 heli.position.x+=result.mapOffset.x;heli.position.z+=result.mapOffset.z;
 if(cityLoading)cityLoading.textContent="لس‌آنجلس آماده شد • "+result.buildings+" ساختمان سه‌بعدی";
}).catch(error=>{
 console.warn("Los Angeles OSM district unavailable; using built-in city fallback.",error);
 if(cityLoading)cityLoading.textContent="نقشه آنلاین در دسترس نبود؛ شهر جایگزین بارگذاری شد";
}).finally(()=>{
 $("#loading")?.classList.add("hide");
 setTimeout(()=>$("#loading")?.remove(),700);
});
let speed=0,gear=1,heading=0,steer=0,drift=0;const maxSpeed=245,clock=$("#phone-clock");
let lastFrame=0;function animate(now=0){requestAnimationFrame(animate);if(isMobile&&now-lastFrame<32)return;lastFrame=now;const dt=Math.min(1/30,.035);const gas=keys.w||keys.arrowup||touch.gas,brake=keys.s||keys.arrowdown||touch.brake,left=keys.a||keys.arrowleft||touch.left,right=keys.d||keys.arrowright||touch.right,nitro=keys.shift||touch.nitro,hand=keys.space||touch.handbrake;
if(!menu.classList.contains("open")){if(gas)speed+=(nitro?38:20)*dt;else speed-=6.5*dt;if(brake)speed-=42*dt;if(hand){speed-=3*dt;drift=Math.min(1,drift+dt*2.2)}else drift=Math.max(0,drift-dt*1.5);speed=THREE.MathUtils.clamp(speed,0,maxSpeed);const turn=(left?1:0)-(right?1:0);steer=THREE.MathUtils.lerp(steer,turn,.12);heading+=steer*dt*(.45+speed/90)*(hand?1.5:1);player.position.x+=Math.sin(heading)*speed*dt*.105;player.position.z+=Math.cos(heading)*speed*dt*.105;if(cityBounds){player.position.x=THREE.MathUtils.clamp(player.position.x,cityBounds.minX,cityBounds.maxX);player.position.z=THREE.MathUtils.clamp(player.position.z,cityBounds.minZ,cityBounds.maxZ);}player.rotation.y=heading;playerBody.rotation.z=-steer*drift*.07;for(const w of wheels)w.rotation.x-=speed*dt*.12;for(const l of brakeLights)l.intensity=brake?3.5:0;gear=speed<1?1:Math.min(6,1+Math.floor(speed/41))}
camera.fov=60+speed*.016;camera.updateProjectionMatrix();camera.position.set(player.position.x-Math.sin(heading)*8,6.1+speed*.004,player.position.z-Math.cos(heading)*14);camera.lookAt(player.position.x+Math.sin(heading)*13,1.15,player.position.z+Math.cos(heading)*13);heli.rotation.y+=dt*.15;rotor.rotation.y+=dt*14;for(const t of traffic){t.position.z+=dt*speed*.055;if(t.position.z<player.position.z-35)t.position.z=player.position.z+250;}
$("#speed").textContent=String(Math.round(speed));$("#gear").textContent=String(gear);$("#needle").style.transform="rotate("+(-135+speed/maxSpeed*270)+"deg)";const clockNow=new Date();if(clock)clock.textContent=clockNow.getHours().toString().padStart(2,"0")+":"+clockNow.getMinutes().toString().padStart(2,"0");if(dynamicReflectionCamera&&dynamicReflectionTarget&&dynamicReflectionFrame++%(isMobile?42:12)===0){
 const wasVisible=player.visible;player.visible=false;
 try{dynamicReflectionCamera.position.set(player.position.x,player.position.y+1.05,player.position.z);dynamicReflectionCamera.update(renderer,scene);}
 catch(error){console.warn("Dynamic car reflections skipped.",error)}
 finally{player.visible=wasVisible;}
 }
 renderer.render(scene,camera)}
animate();addEventListener("resize",()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio,isMobile?1.05:1.5))});window.__shirkoBooted=true;
