import * as THREE from "three";
export function makeCar(scene){
 const car=new THREE.Group();scene.add(car);
 const mat=(color,roughness=.45,metalness=.2)=>new THREE.MeshStandardMaterial({color,roughness,metalness});
 const paint=new THREE.MeshPhysicalMaterial({color:0x086bd7,metalness:.72,roughness:.2,clearcoat:1,clearcoatRoughness:.08});
 const glass=new THREE.MeshPhysicalMaterial({color:0x102733,metalness:.35,roughness:.12,clearcoat:1,transmission:.05});
 const black=mat(0x101619,.38,.35),rubber=mat(0x090c0e,.9),chrome=mat(0xb9c9d1,.2,.9);
 const headlight=new THREE.MeshStandardMaterial({color:0xe9f8ff,emissive:0x9bdcff,emissiveIntensity:3.2});
 const tail=new THREE.MeshStandardMaterial({color:0xff273b,emissive:0xff1025,emissiveIntensity:2.4});
 const add=(parent,geo,material,x,y,z)=>{const m=new THREE.Mesh(geo,material);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m;};
 const body=new THREE.Group();car.add(body);
 add(body,new THREE.BoxGeometry(1.98,.48,4.35),paint,0,.72,0);add(body,new THREE.BoxGeometry(2.04,.28,1.22),paint,0,.94,1.45);add(body,new THREE.BoxGeometry(2.02,.27,1.12),paint,0,.92,-1.55);
 const cabin=add(body,new THREE.BoxGeometry(1.67,.68,2.05),glass,0,1.31,-.23);cabin.scale.set(1,1,.96);
 add(body,new THREE.BoxGeometry(1.78,.09,.13),black,0,1.72,.7);add(body,new THREE.BoxGeometry(1.78,.09,.13),black,0,1.72,-1.18);
 add(body,new THREE.BoxGeometry(2.08,.12,.38),black,0,.48,2.12);add(body,new THREE.BoxGeometry(1.95,.18,.42),black,0,.42,-2.05);
 for(const x of [-1,1]){const lamp=add(body,new THREE.BoxGeometry(.48,.16,.09),headlight,x*.62,.84,2.18);lamp.rotation.y=x*-.12;add(body,new THREE.BoxGeometry(.46,.13,.09),tail,x*.64,.82,-2.18);for(let j=0;j<3;j++)add(body,new THREE.BoxGeometry(.055,.025,.42),black,x*.48,.99,1.42+j*.12);const mirror=add(body,new THREE.BoxGeometry(.24,.13,.32),paint,x*1.03,1.28,.45);mirror.rotation.z=x*.12;}
 for(const x of [-.65,.65])add(body,new THREE.BoxGeometry(.09,.34,.1),black,x,1.2,-1.8);add(body,new THREE.BoxGeometry(2.12,.1,.38),black,0,1.39,-1.82);
 const wheels=[];for(const x of [-.91,.91])for(const z of [-1.42,1.42]){const p=new THREE.Group();p.position.set(x,.43,z);body.add(p);const tire=add(p,new THREE.CylinderGeometry(.42,.42,.29,28),rubber,0,0,0);tire.rotation.z=Math.PI/2;const rim=add(p,new THREE.CylinderGeometry(.285,.285,.305,24),chrome,0,0,0);rim.rotation.z=Math.PI/2;const hub=add(p,new THREE.CylinderGeometry(.09,.09,.32,16),black,0,0,0);hub.rotation.z=Math.PI/2;for(let s=0;s<6;s++){const spoke=add(p,new THREE.BoxGeometry(.045,.045,.48),chrome,0,0,0);spoke.rotation.x=s*Math.PI/3;}wheels.push(p);}
 for(const x of [-.48,.48]){const ex=add(body,new THREE.CylinderGeometry(.085,.085,.19,12),chrome,x,.42,-2.22);ex.rotation.x=Math.PI/2;}
 const flame=add(body,new THREE.ConeGeometry(.19,.85,12),new THREE.MeshBasicMaterial({color:0x4bcaff,transparent:true,opacity:.9}),0,.48,-2.65);flame.rotation.x=-Math.PI/2;flame.visible=false;
 const glow=new THREE.PointLight(0x1c9cff,0,9);glow.position.set(0,.7,-2.8);body.add(glow);
 const headlights=[],headlightCones=[];
 for(const x of [-.62,.62]){const target=new THREE.Object3D();target.position.set(x,.2,42);body.add(target);const spot=new THREE.SpotLight(0x9bdcff,5.5,48,.36,.72,1.5);spot.position.set(x,.8,2.18);spot.target=target;spot.castShadow=false;body.add(spot);headlights.push(spot);
  const cone=add(body,new THREE.ConeGeometry(5.2,25,16,1,true),new THREE.MeshBasicMaterial({color:0x8bcfff,transparent:true,opacity:.055,depthWrite:false,side:THREE.DoubleSide}),x,.58,14.5);cone.rotation.x=-Math.PI/2;headlightCones.push(cone);}
 car.userData={wheels,flame,glow,body,headlights,headlightCones};return car;
}
