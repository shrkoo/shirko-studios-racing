import * as THREE from "three";

function makeSignTexture(){
 const c=document.createElement("canvas");c.width=1024;c.height=256;const x=c.getContext("2d");
 x.fillStyle="#101b20";x.fillRect(0,0,1024,256);x.strokeStyle="#f4b77c";x.lineWidth=12;x.strokeRect(12,12,1000,232);
 x.shadowColor="#ff9d59";x.shadowBlur=28;x.fillStyle="#fff0d9";x.font="900 142px Arial";x.textAlign="center";x.textBaseline="middle";x.fillText("SHIRKO",512,132);
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t;
}
export function addCinematicCity(scene){
 const group=new THREE.Group();group.name="Shirko City sunset dressing";scene.add(group);
 const hill=new THREE.Mesh(new THREE.SphereGeometry(1,20,12),new THREE.MeshStandardMaterial({color:0x51404e,roughness:1}));
 hill.scale.set(980,175,300);hill.position.set(0,55,-1420);group.add(hill);
 const sign=new THREE.Mesh(new THREE.PlaneGeometry(190,48),new THREE.MeshBasicMaterial({map:makeSignTexture(),transparent:false,side:THREE.DoubleSide}));
 sign.position.set(0,205,-1170);group.add(sign);
 const palmTrunk=new THREE.CylinderGeometry(.22,.48,10,5),trunkMat=new THREE.MeshStandardMaterial({color:0x75513b,roughness:1});
 const trunk=new THREE.InstancedMesh(palmTrunk,trunkMat,42),dummy=new THREE.Object3D();
 const leafGeo=new THREE.ConeGeometry(.42,6.5,5);leafGeo.rotateX(Math.PI/2);
 const leaves=new THREE.InstancedMesh(leafGeo,new THREE.MeshStandardMaterial({color:0x315b48,roughness:1}),42*7);
 let li=0;
 for(let i=0;i<42;i++){
  const side=i%2===0?-1:1,z=150-(Math.floor(i/2)*34),x=side*(24+((i*13)%11));
  dummy.position.set(x,5,z);dummy.rotation.set(0,0,0);dummy.updateMatrix();trunk.setMatrixAt(i,dummy.matrix);
  for(let k=0;k<7;k++){dummy.position.set(x+Math.cos(k*Math.PI*2/7)*2.1,9.3+Math.sin(k*2.1)*.55,z+Math.sin(k*Math.PI*2/7)*2.1);dummy.rotation.set(Math.PI/2,0,k*Math.PI*2/7);dummy.scale.set(.7,1,.7);dummy.updateMatrix();leaves.setMatrixAt(li++,dummy.matrix);}
 }
 trunk.instanceMatrix.needsUpdate=true;leaves.instanceMatrix.needsUpdate=true;group.add(trunk,leaves);
 const poleGeo=new THREE.CylinderGeometry(.07,.1,8,5),poles=new THREE.InstancedMesh(poleGeo,new THREE.MeshStandardMaterial({color:0x3c4145,roughness:.8}),18);
 for(let i=0;i<18;i++){dummy.position.set((i%2?1:-1)*19,4,80-Math.floor(i/2)*42);dummy.scale.set(1,1,1);dummy.updateMatrix();poles.setMatrixAt(i,dummy.matrix);}
 poles.instanceMatrix.needsUpdate=true;group.add(poles);
 return group;
}
