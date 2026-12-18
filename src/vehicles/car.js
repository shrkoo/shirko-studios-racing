import * as THREE from "three";
import { GLTFLoader } from "https://unpkg.com/three@0.169.0/examples/jsm/loaders/GLTFLoader.js";

// Lightweight original Shirko coupe. Keeps the public car API used by Drive/HUD.
export function makeCar(scene){
 const car=new THREE.Group(); scene.add(car);
 const body=new THREE.Group(); car.add(body);
 const mat=(color,roughness=.45,metalness=.2,extra={})=>new THREE.MeshStandardMaterial({color,roughness,metalness,...extra});
 const paint=new THREE.MeshPhysicalMaterial({color:0x090d12,metalness:.78,roughness:.19,clearcoat:1,clearcoatRoughness:.07});
 const glass=new THREE.MeshPhysicalMaterial({color:0x07141b,metalness:.42,roughness:.12,clearcoat:1});
 const rubber=mat(0x080a0c,.94), dark=mat(0x11171b,.35,.55), alloy=mat(0x9caab2,.22,.92);
 const led=new THREE.MeshStandardMaterial({color:0xffffff,emissive:0xc9eaff,emissiveIntensity:2.6});
 const red=new THREE.MeshStandardMaterial({color:0xff1830,emissive:0xff001e,emissiveIntensity:3});
 const add=(p,g,m,x=0,y=0,z=0)=>{const o=new THREE.Mesh(g,m);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;p.add(o);return o;};
 // Sculpted low body, split into simple low-poly panels for mobile performance.
 add(body,new THREE.BoxGeometry(1.98,.42,4.35),paint,0,.68,0);
 add(body,new THREE.BoxGeometry(2.04,.23,1.12),paint,0,.84,1.48);
 add(body,new THREE.BoxGeometry(2.02,.22,1.08),paint,0,.82,-1.58);
 const hood=add(body,new THREE.BoxGeometry(1.86,.075,1.22),paint,0,.91,1.1);
 const roof=add(body,new THREE.BoxGeometry(1.48,.13,.98),paint,0,1.58,-.34);
 roof.rotation.x=-.035;
 const windshield=add(body,new THREE.BoxGeometry(1.53,.52,.075),glass,0,1.31,.53);windshield.rotation.x=-.31;
 const rearGlass=add(body,new THREE.BoxGeometry(1.5,.48,.07),glass,0,1.3,-1.12);rearGlass.rotation.x=.34;
 for(const x of [-.77,.77]){
  const side=add(body,new THREE.BoxGeometry(.055,.43,1.22),glass,x,1.31,-.27);
  const pillar=add(body,new THREE.BoxGeometry(.075,.52,.09),dark,x,1.34,-.32);
  add(body,new THREE.BoxGeometry(.12,.12,.34),paint,x*1.28,1.18,.36);
  // slim front and rear light bars
  add(body,new THREE.BoxGeometry(.42,.075,.045),led,x*.68,.79,2.19);
  add(body,new THREE.BoxGeometry(.48,.105,.05),red,x*.67,.78,-2.19);
  add(body,new THREE.BoxGeometry(.08,.27,.12),dark,x,1.3,-1.78);
 }
 add(body,new THREE.BoxGeometry(1.85,.1,.24),dark,0,.48,2.12);
 add(body,new THREE.BoxGeometry(1.9,.13,.3),dark,0,.43,-2.1);
 // rear wing and supports
 for(const x of [-.62,.62])add(body,new THREE.BoxGeometry(.07,.28,.08),dark,x,1.04,-1.91);
 add(body,new THREE.BoxGeometry(2.05,.075,.36),paint,0,1.18,-1.94);
 // grille, lower splitter and side skirts
 add(body,new THREE.BoxGeometry(.92,.17,.035),dark,0,.57,2.19);
 add(body,new THREE.BoxGeometry(2.1,.07,.35),dark,0,.39,2.22);
 for(const x of [-1,1])add(body,new THREE.BoxGeometry(.08,.16,2.6),dark,x,.48,0);
 const wheels=[];
 for(const x of [-.94,.94])for(const z of [-1.4,1.4]){
  const p=new THREE.Group();p.position.set(x,.43,z);body.add(p);
  const tire=add(p,new THREE.CylinderGeometry(.405,.405,.28,24),rubber);tire.rotation.z=Math.PI/2;
  const rim=add(p,new THREE.CylinderGeometry(.285,.285,.295,24),alloy);rim.rotation.z=Math.PI/2;
  const inner=add(p,new THREE.CylinderGeometry(.105,.105,.31,16),dark);inner.rotation.z=Math.PI/2;
  for(let i=0;i<5;i++){const spoke=add(p,new THREE.BoxGeometry(.045,.045,.48),alloy);spoke.rotation.x=i*Math.PI/2.5;}
  wheels.push(p);
 }
 for(const x of [-.48,.48]){const e=add(body,new THREE.CylinderGeometry(.075,.075,.2,12),alloy,x,.43,-2.22);e.rotation.x=Math.PI/2;}
 const plate=add(body,new THREE.BoxGeometry(.62,.16,.025),mat(0xe4e8e9,.6),0,.62,-2.205);
 // SHIRKO plate lettering as a tiny generated canvas texture.
 const canvas=document.createElement("canvas");canvas.width=256;canvas.height=64;
 const ctx=canvas.getContext("2d");ctx.fillStyle="#e9ecec";ctx.fillRect(0,0,256,64);ctx.fillStyle="#101820";ctx.font="bold 42px Arial";ctx.textAlign="center";ctx.textBaseline="middle";ctx.fillText("SHIRKO",128,33);
 const tex=new THREE.CanvasTexture(canvas);plate.material=new THREE.MeshBasicMaterial({map:tex});
 const flame=add(body,new THREE.ConeGeometry(.16,.78,10),new THREE.MeshBasicMaterial({color:0x40bfff,transparent:true,opacity:.88}),0,.45,-2.62);flame.rotation.x=-Math.PI/2;flame.visible=false;
 const glow=new THREE.PointLight(0x159cff,0,8);glow.position.set(0,.65,-2.7);body.add(glow);
 const headlights=[],headlightCones=[];
 for(const x of [-.62,.62]){
  const target=new THREE.Object3D();target.position.set(x,.18,40);body.add(target);
  const spot=new THREE.SpotLight(0xc9eaff,5,45,.34,.72,1.5);spot.position.set(x,.82,2.15);spot.target=target;body.add(spot);headlights.push(spot);
  const cone=add(body,new THREE.ConeGeometry(4.5,23,12,1,true),new THREE.MeshBasicMaterial({color:0x9ed8ff,transparent:true,opacity:.045,depthWrite:false,side:THREE.DoubleSide}),x,.58,13.8);cone.rotation.x=-Math.PI/2;headlightCones.push(cone);
 }

 // Load the generated Shirko sports coupe asynchronously; keep the procedural car as a safe fallback.
 const gltfLoader=new GLTFLoader();
 gltfLoader.load("https://v3b.fal.media/files/b/0ab6f2f1/TdGlcDHuE_WszW2aMiWG1_base_basic_pbr.glb",gltf=>{
  const modelRoot=new THREE.Group();
  modelRoot.add(gltf.scene);
  let box=new THREE.Box3().setFromObject(modelRoot);
  const size=box.getSize(new THREE.Vector3());
  // Normalize the longest horizontal axis to the existing vehicle length.
  if(size.x>size.z){modelRoot.rotation.y=Math.PI/2;modelRoot.updateMatrixWorld(true);box.setFromObject(modelRoot);}
  const rotatedSize=box.getSize(new THREE.Vector3());
  const longest=Math.max(rotatedSize.x,rotatedSize.z);
  if(longest>0)modelRoot.scale.setScalar(4.35/longest);
  modelRoot.updateMatrixWorld(true);
  box.setFromObject(modelRoot);
  const center=box.getCenter(new THREE.Vector3());
  const floor=box.min.y;
  modelRoot.position.set(-center.x,-floor,-center.z);
  modelRoot.traverse(node=>{
   if(node.isMesh){
    node.castShadow=true;node.receiveShadow=true;
    if(node.material){const mats=Array.isArray(node.material)?node.material:[node.material];for(const material of mats){if("envMapIntensity" in material)material.envMapIntensity=1.15;}}
   }
  });
  // Keep the existing wheel groups and driving effects/API; replace only the old body panels.
  for(const child of [...body.children]){
   if(wheels.includes(child)||child===flame||child===glow||headlights.includes(child)||headlightCones.includes(child)||headlights.some(light=>light.target===child))continue;
   child.visible=false;
  }
  body.add(modelRoot);
  car.userData.modelRoot=modelRoot;
 },undefined,error=>console.warn("Shirko GLB load failed; using built-in car.",error));

 car.userData={wheels,flame,glow,body,headlights,headlightCones};
 return car;
}
