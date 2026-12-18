import * as THREE from "three";

export function makeDistrict(scene){
  const mat=(color,roughness=.82,metalness=0)=>new THREE.MeshStandardMaterial({color,roughness,metalness});
  const ground=new THREE.Mesh(new THREE.PlaneGeometry(2400,2400),mat(0x69746b));
  ground.rotation.x=-Math.PI/2;ground.position.y=-.16;ground.receiveShadow=true;scene.add(ground);

  const asphalt=mat(0x202629,.96),concrete=mat(0x777d78),lane=mat(0xd8d4c6),yellow=mat(0xe4b84b),glass=mat(0x273b42,.24,.35);
  const roadGroup=new THREE.Group();scene.add(roadGroup);
  for(let n=-5;n<=5;n++){
    const z=n*90,x=n*90;
    const a=new THREE.Mesh(new THREE.PlaneGeometry(22,2200),asphalt);a.rotation.x=-Math.PI/2;a.position.set(0,.006,z);roadGroup.add(a);
    const b=new THREE.Mesh(new THREE.PlaneGeometry(2200,22),asphalt);b.rotation.x=-Math.PI/2;b.position.set(x,.007,0);roadGroup.add(b);
    // Raised sidewalks along both sides of each avenue.
    for(const side of [-1,1]){
      const s1=new THREE.Mesh(new THREE.BoxGeometry(2200,.22,3.2),concrete);s1.position.set(0,.06,z+side*13);roadGroup.add(s1);
      const s2=new THREE.Mesh(new THREE.BoxGeometry(3.2,.22,2200),concrete);s2.position.set(x+side*13,.06,0);roadGroup.add(s2);
    }
    // Broken white lane lines and double yellow center lines.
    const dashGeo=new THREE.BoxGeometry(.18,.025,5.5),yellowGeo=new THREE.BoxGeometry(.16,.03,2200);
    for(const side of [-1,1]){
      const d=new THREE.InstancedMesh(dashGeo,lane,38),o=new THREE.Object3D();
      for(let j=0;j<38;j++){o.position.set(side*4,.035,z-1045+j*55);o.updateMatrix();d.setMatrixAt(j,o.matrix);}
      d.instanceMatrix.needsUpdate=true;roadGroup.add(d);
    }
    const y1=new THREE.Mesh(yellowGeo,yellow);y1.position.set(x-.18,.04,0);roadGroup.add(y1);
    const y2=new THREE.Mesh(yellowGeo,yellow);y2.position.set(x+.18,.04,0);roadGroup.add(y2);
  }

  // Downtown blocks: varied silhouettes, glass towers, rooftop crowns and lit windows.
  const palette=[0x747f82,0x9a9b91,0x5e6d73,0xb0a895,0x65777b,0x8c9793];
  const buildingGeo=new THREE.BoxGeometry(1,1,1),buildings=new THREE.Group();scene.add(buildings);
  const windowGeo=new THREE.BoxGeometry(1.05,1.05,.08),windowMat=new THREE.MeshStandardMaterial({color:0xffdca0,emissive:0xffa64a,emissiveIntensity:.42,roughness:.35});
  const windowInstances=new THREE.InstancedMesh(windowGeo,windowMat,1150);const dummy=new THREE.Object3D();let wi=0;
  let seed=8147;const rand=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};
  for(let gx=-5;gx<=5;gx++)for(let gz=-5;gz<=5;gz++){
    if(Math.abs(gx)<=0||Math.abs(gz)<=0)continue;
    const cx=gx*90+((rand()-.5)*8),cz=gz*90+((rand()-.5)*8);
    const w=24+rand()*22,d=24+rand()*22,h=18+rand()*105;
    const shell=new THREE.Mesh(buildingGeo,mat(palette[Math.floor(rand()*palette.length)],.48,.24));
    shell.position.set(cx,h/2,cz);shell.scale.set(w,h,d);shell.castShadow=true;shell.receiveShadow=true;buildings.add(shell);
    // Recessed-looking window bands on the two street-facing sides.
    const floors=Math.min(13,Math.floor(h/4.2)),cols=Math.max(2,Math.floor(w/4.8));
    for(let f=0;f<floors;f++)for(let c=0;c<cols;c++){
      if(rand()<.24||wi>=1150)continue;
      dummy.position.set(cx-w/2+2.6+c*4.5,2.4+f*4.1,cz+d/2+.055);dummy.scale.set(2.2,1.45,1);dummy.updateMatrix();windowInstances.setMatrixAt(wi++,dummy.matrix);
    }
    if(rand()>.55){
      const crown=new THREE.Mesh(new THREE.BoxGeometry(w*.72,2,d*.72),mat(0x46575c,.35,.55));crown.position.set(cx,h+1,cz);buildings.add(crown);
    }
  }
  windowInstances.count=wi;windowInstances.instanceMatrix.needsUpdate=true;scene.add(windowInstances);

  // Palms and street lamps, instanced to keep the mobile draw-call count low.
  const trunkGeo=new THREE.CylinderGeometry(.28,.48,8,7),leafGeo=new THREE.ConeGeometry(2.7,7,7);
  const trunks=new THREE.InstancedMesh(trunkGeo,mat(0x73543a),52),leaves=new THREE.InstancedMesh(leafGeo,mat(0x28543a),52);let pi=0;
  for(let n=-5;n<=5;n++)for(const side of [-1,1]){
    if(pi>=52)break;dummy.position.set(n*90+side*16,4,side*14);dummy.rotation.set(0,0,0);dummy.updateMatrix();trunks.setMatrixAt(pi,dummy.matrix);
    dummy.position.y=10;dummy.scale.set(1,1,1);dummy.updateMatrix();leaves.setMatrixAt(pi++,dummy.matrix);
  }
  trunks.count=pi;leaves.count=pi;trunks.instanceMatrix.needsUpdate=true;leaves.instanceMatrix.needsUpdate=true;scene.add(trunks,leaves);

  const poleGeo=new THREE.CylinderGeometry(.09,.13,7,7),armGeo=new THREE.BoxGeometry(2.4,.12,.12),lampGeo=new THREE.BoxGeometry(.8,.16,.35);
  const poles=new THREE.Group();scene.add(poles);
  for(let n=-5;n<=5;n++)for(const side of [-1,1]){
    const x=n*90+side*17,z=side*17;
    const pole=new THREE.Mesh(poleGeo,mat(0x343b3c,.55,.65));pole.position.set(x,3.5,z);poles.add(pole);
    const arm=new THREE.Mesh(armGeo,mat(0x343b3c));arm.position.set(x+1.05,6.7,z);poles.add(arm);
    const bulb=new THREE.Mesh(lampGeo,new THREE.MeshBasicMaterial({color:0xffd18a}));bulb.position.set(x+2.1,6.65,z);poles.add(bulb);
  }

  // Distant skyline gives the district a recognizable LA basin silhouette.
  for(let n=0;n<28;n++){
    const h=65+(n*47)%155,w=18+(n%4)*5;
    const tower=new THREE.Mesh(new THREE.BoxGeometry(w,h,w),mat(n%3?0x596a70:0x78858a,.42,.3));
    tower.position.set((n-14)*39,h/2-2,-560-(n%3)*30);scene.add(tower);
  }
  const sun=new THREE.DirectionalLight(0xffdfb5,2.25);sun.position.set(-110,170,90);sun.castShadow=true;
  sun.shadow.mapSize.set(1024,1024);sun.shadow.camera.left=-160;sun.shadow.camera.right=160;sun.shadow.camera.top=160;sun.shadow.camera.bottom=-160;scene.add(sun);
  scene.add(new THREE.HemisphereLight(0xd7e9f4,0x475343,1.55));
  return sun;
}