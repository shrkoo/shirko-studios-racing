import * as THREE from "three";

function staticEnv() {
  const c=document.createElement("canvas"); c.width=256; c.height=128;
  const x=c.getContext("2d"),g=x.createLinearGradient(0,0,0,128);
  g.addColorStop(0,"#17213c");g.addColorStop(.5,"#71839a");g.addColorStop(1,"#d1a98e");
  x.fillStyle=g;x.fillRect(0,0,256,128);
  for(let i=0;i<18;i++){x.fillStyle=i%2?"#b8cce0":"#354960";x.fillRect(i*16,78+(i%4)*5,9,50);}
  const t=new THREE.CanvasTexture(c);t.mapping=THREE.EquirectangularReflectionMapping;t.colorSpace=THREE.SRGBColorSpace;return t;
}
function windowTexture(){
  const c=document.createElement("canvas");c.width=32;c.height=32;const x=c.getContext("2d");
  x.fillStyle="#080b13";x.fillRect(0,0,32,32);x.fillStyle="#ffd38a";x.fillRect(5,5,22,22);x.fillStyle="#fff2c7";x.fillRect(7,7,3,18);
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t;
}
export function makeDistrict(scene){
  const env=staticEnv();
  const mat=(color,roughness=.82,metalness=0)=>new THREE.MeshStandardMaterial({color,roughness,metalness});
  const ground=new THREE.Mesh(new THREE.PlaneGeometry(2400,2400),mat(0x171b2c,.94));ground.rotation.x=-Math.PI/2;ground.position.y=-.16;ground.receiveShadow=true;scene.add(ground);
  const asphalt=new THREE.MeshStandardMaterial({color:0x111a25,roughness:.2,metalness:.38,envMap:env,envMapIntensity:.34});
  const concrete=mat(0x34394b),lane=mat(0xe7e9f4,.48),yellow=mat(0xffc45f,.45),road=new THREE.Group();scene.add(road);
  for(let n=-5;n<=5;n++){
    const z=n*90,x=n*90,a=new THREE.Mesh(new THREE.PlaneGeometry(22,2200),asphalt);a.rotation.x=-Math.PI/2;a.position.set(0,.006,z);road.add(a);
    const b=new THREE.Mesh(new THREE.PlaneGeometry(2200,22),asphalt);b.rotation.x=-Math.PI/2;b.position.set(x,.007,0);road.add(b);
    for(const side of [-1,1]){
      const s1=new THREE.Mesh(new THREE.BoxGeometry(2200,.22,3.2),concrete);s1.position.set(0,.06,z+side*13);road.add(s1);
      const s2=new THREE.Mesh(new THREE.BoxGeometry(3.2,.22,2200),concrete);s2.position.set(x+side*13,.06,0);road.add(s2);
      const d=new THREE.InstancedMesh(new THREE.BoxGeometry(.18,.025,5.5),lane,38),o=new THREE.Object3D();
      for(let j=0;j<38;j++){o.position.set(side*4,.035,z-1045+j*55);o.updateMatrix();d.setMatrixAt(j,o.matrix);}d.instanceMatrix.needsUpdate=true;road.add(d);
    }
    for(const offset of [-.18,.18]){const y=new THREE.Mesh(new THREE.BoxGeometry(.16,.03,2200),yellow);y.position.set(x+offset,.04,0);road.add(y);}
  }
  const palette=[0x30374c,0x55516d,0x283b53,0x66576b,0x344c61,0x4a5368],buildings=new THREE.Group();scene.add(buildings);
  const winMat=new THREE.MeshStandardMaterial({color:0x9d8b72,emissive:0xffffff,emissiveMap:windowTexture(),emissiveIntensity:2.2,roughness:.38});
  const win=new THREE.InstancedMesh(new THREE.BoxGeometry(1.05,1.05,.08),winMat,1150),o=new THREE.Object3D();let wi=0,seed=8147;
  const rand=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};
  for(let gx=-5;gx<=5;gx++)for(let gz=-5;gz<=5;gz++){
    if(gx===0||gz===0)continue;
    const cx=gx*90+(rand()-.5)*8,cz=gz*90+(rand()-.5)*8,w=24+rand()*22,d=24+rand()*22,h=18+rand()*105;
    const shell=new THREE.Mesh(new THREE.BoxGeometry(1,1,1),mat(palette[Math.floor(rand()*palette.length)],.48,.24));shell.position.set(cx,h/2,cz);shell.scale.set(w,h,d);shell.castShadow=true;shell.receiveShadow=true;buildings.add(shell);
    const floors=Math.min(13,Math.floor(h/4.2)),cols=Math.max(2,Math.floor(w/4.8));
    for(let f=0;f<floors;f++)for(let c=0;c<cols;c++){if(rand()<.24||wi>=1150)continue;o.position.set(cx-w/2+2.6+c*4.5,2.4+f*4.1,cz+d/2+.055);o.scale.set(2.2,1.45,1);o.updateMatrix();win.setMatrixAt(wi++,o.matrix);}
    if(rand()>.55){const crown=new THREE.Mesh(new THREE.BoxGeometry(w*.72,2,d*.72),mat(0x222e43,.35,.55));crown.position.set(cx,h+1,cz);buildings.add(crown);}
  }
  win.count=wi;win.instanceMatrix.needsUpdate=true;scene.add(win);
  const trunks=new THREE.InstancedMesh(new THREE.CylinderGeometry(.28,.48,8,7),mat(0x46364a),52),leaves=new THREE.InstancedMesh(new THREE.ConeGeometry(2.7,7,7),mat(0x173e43),52);let pi=0;
  for(let n=-5;n<=5;n++)for(const side of [-1,1]){if(pi>=52)break;o.position.set(n*90+side*16,4,side*14);o.scale.set(1,1,1);o.rotation.set(0,0,0);o.updateMatrix();trunks.setMatrixAt(pi,o.matrix);o.position.y=10;o.updateMatrix();leaves.setMatrixAt(pi++,o.matrix);}
  trunks.count=pi;leaves.count=pi;trunks.instanceMatrix.needsUpdate=true;leaves.instanceMatrix.needsUpdate=true;scene.add(trunks,leaves);
  const poles=new THREE.Group();scene.add(poles);
  for(let n=-5;n<=5;n++)for(const side of [-1,1]){
    const x=n*90+side*17,z=side*17,p=new THREE.Mesh(new THREE.CylinderGeometry(.09,.13,7,7),mat(0x252b3b,.55,.65));p.position.set(x,3.5,z);poles.add(p);
    const arm=new THREE.Mesh(new THREE.BoxGeometry(2.4,.12,.12),mat(0x252b3b));arm.position.set(x+1.05,6.7,z);poles.add(arm);
    const bulb=new THREE.Mesh(new THREE.BoxGeometry(.8,.16,.35),new THREE.MeshBasicMaterial({color:0xffc978}));bulb.position.set(x+2.1,6.65,z);poles.add(bulb);
  }
  for(let n=0;n<28;n++){const h=65+(n*47)%155,w=18+(n%4)*5,t=new THREE.Mesh(new THREE.BoxGeometry(w,h,w),mat(n%3?0x273b54:0x51436a,.42,.3));t.position.set((n-14)*39,h/2-2,-560-(n%3)*30);scene.add(t);}
  const sun=new THREE.DirectionalLight(0xffc99b,.28);sun.position.set(-110,170,90);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);sun.shadow.camera.left=-160;sun.shadow.camera.right=160;sun.shadow.camera.top=160;sun.shadow.camera.bottom=-160;scene.add(sun);
  const hemi=new THREE.HemisphereLight(0x6b75d8,0x11162d,.55);scene.add(hemi);const ambient=new THREE.AmbientLight(0x46518a,.32);scene.add(ambient);
  const setNight=night=>{sun.intensity=night?.28:1.75;sun.color.set(night?0x8094ff:0xffdfb5);hemi.intensity=night?.55:1.35;hemi.color.set(night?0x6b75d8:0xd7e9f4);hemi.groundColor.set(night?0x11162d:0x475343);ambient.intensity=night?.32:.5;winMat.emissiveIntensity=night?2.2:.08;asphalt.roughness=night?.2:.82;asphalt.metalness=night?.38:.05;asphalt.envMapIntensity=night?.34:.08;};
  setNight(true);return {sun,hemi,ambient,setNight,environment:env};
}
