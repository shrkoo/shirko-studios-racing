import * as THREE from "three";

export function makeCar(scene){
  const car=new THREE.Group();scene.add(car);
  const mat=(color,roughness=.45,metalness=.2)=>new THREE.MeshStandardMaterial({color,roughness,metalness});
  const paint=new THREE.MeshPhysicalMaterial({color:0x086bd7,metalness:.72,roughness:.2,clearcoat:1,clearcoatRoughness:.08});
  const glass=new THREE.MeshPhysicalMaterial({color:0x102733,metalness:.35,roughness:.12,clearcoat:1,transmission:.05});
  const black=mat(0x101619,.38,.35),rubber=mat(0x090c0e,.9),chrome=mat(0xb9c9d1,.2,.9);
  const headlight=new THREE.MeshStandardMaterial({color:0xe9f8ff,emissive:0x9bdcff,emissiveIntensity:2.5});
  const tail=new THREE.MeshStandardMaterial({color:0xff273b,emissive:0xff1025,emissiveIntensity:1.8});
  const add=(parent,geo,material,x,y,z)=>{const m=new THREE.Mesh(geo,material);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m;};
  const body=new THREE.Group();car.add(body);
  // Sculpted low coupe silhouette, split into hood, cabin and rear deck.
  add(body,new THREE.BoxGeometry(1.98,.48,4.35),paint,0,.72,0);
  add(body,new THREE.BoxGeometry(2.04,.28,1.22),paint,0,.94,1.45);
  add(body,new THREE.BoxGeometry(2.02,.27,1.12),paint,0,.92,-1.55);
  const cabin=add(body,new THREE.BoxGeometry(1.67,.68,2.05),glass,0,1.31,-.23);
  cabin.scale.set(1,1,.96);
  add(body,new THREE.BoxGeometry(1.78,.09,.13),black,0,1.72,.7);
  add(body,new THREE.BoxGeometry(1.78,.09,.13),black,0,1.72,-1.18);
  // Front splitter, rear diffuser and sculpted side skirts.
  add(body,new THREE.BoxGeometry(2.08,.12,.38),black,0,.48,2.12);
  add(body,new THREE.BoxGeometry(1.95,.18,.42),black,0,.42,-2.05);
  for(const x of [-1,1]){
    add(body,new THREE.BoxGeometry(.12,.2,3.1),black,x*.96,.48,0);
    add(body,new THREE.BoxGeometry(.1,.18,1.1),paint,x*.99,.69,.65);
    const lamp=add(body,new THREE.BoxGeometry(.48,.16,.09),headlight,x*.62,.84,2.18);
    lamp.rotation.y=x*-.12;
    add(body,new THREE.BoxGeometry(.46,.13,.09),tail,x*.64,.82,-2.18);
    // Hood vents and mirrors.
    for(let j=0;j<3;j++)add(body,new THREE.BoxGeometry(.055,.025,.42),black,x*.48,.99,1.42+j*.12);
    const mirror=add(body,new THREE.BoxGeometry(.24,.13,.32),paint,x*1.03,1.28,.45);mirror.rotation.z=x*.12;
  }
  // Rear wing with uprights.
  for(const x of [-.65,.65])add(body,new THREE.BoxGeometry(.09,.34,.1),black,x,1.2,-1.8);
  add(body,new THREE.BoxGeometry(2.12,.1,.38),black,0,1.39,-1.82);
  // Wheels: tyre, alloy rim, hub and six spokes, each on a spin pivot.
  const wheels=[];
  for(const x of [-.91,.91])for(const z of [-1.42,1.42]){
    const pivot=new THREE.Group();pivot.position.set(x,.43,z);body.add(pivot);
    const tire=add(pivot,new THREE.CylinderGeometry(.42,.42,.29,28),rubber,0,0,0);tire.rotation.z=Math.PI/2;
    const rim=add(pivot,new THREE.CylinderGeometry(.285,.285,.305,24),chrome,0,0,0);rim.rotation.z=Math.PI/2;
    const hub=add(pivot,new THREE.CylinderGeometry(.09,.09,.32,16),black,0,0,0);hub.rotation.z=Math.PI/2;
    for(let s=0;s<6;s++){const spoke=add(pivot,new THREE.BoxGeometry(.045,.045,.48),chrome,0,0,0);spoke.rotation.x=s*Math.PI/3;}
    wheels.push(pivot);
  }
  // Twin exhausts and a controllable nitro flame.
  for(const x of [-.48,.48]){const exhaust=add(body,new THREE.CylinderGeometry(.085,.085,.19,12),chrome,x,.42,-2.22);exhaust.rotation.x=Math.PI/2;}
  const flameMat=new THREE.MeshBasicMaterial({color:0x4bcaff,transparent:true,opacity:.9});
  const flame=add(body,new THREE.ConeGeometry(.19,.85,12),flameMat,0,.48,-2.65);flame.rotation.x=-Math.PI/2;flame.visible=false;
  const glow=new THREE.PointLight(0x1c9cff,0,9);glow.position.set(0,.7,-2.8);body.add(glow);
  const leftLamp=new THREE.PointLight(0x9bdcff,1.1,18);leftLamp.position.set(-.6,.8,2.25);body.add(leftLamp);
  const rightLamp=leftLamp.clone();rightLamp.position.x=.6;body.add(rightLamp);
  car.userData={wheels,flame,glow,body};
  return car;
}