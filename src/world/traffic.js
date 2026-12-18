import * as THREE from "three";

const palette=[0xb7bdc4,0x202a34,0x9d2933,0xc4a76a,0x315f8a,0xeeeeea,0x383b42];
function makeTrafficCar(scene,color){
 const car=new THREE.Group();
 const paint=new THREE.MeshStandardMaterial({color,roughness:.34,metalness:.48});
 const glass=new THREE.MeshStandardMaterial({color:0x172b38,roughness:.16,metalness:.35});
 const dark=new THREE.MeshStandardMaterial({color:0x101316,roughness:.82});
 const head=new THREE.MeshStandardMaterial({color:0xd9f4ff,emissive:0x8bcfff,emissiveIntensity:1.6});
 const tail=new THREE.MeshStandardMaterial({color:0xff263c,emissive:0xff1025,emissiveIntensity:1.8});
 const add=(g,m,x,y,z)=>{const o=new THREE.Mesh(g,m);o.position.set(x,y,z);o.castShadow=false;o.receiveShadow=true;car.add(o);return o;};
 add(new THREE.BoxGeometry(1.82,.48,4.05),paint,0,.62,0);
 add(new THREE.BoxGeometry(1.52,.62,1.95),glass,0,1.08,-.18);
 add(new THREE.BoxGeometry(1.9,.18,.3),dark,0,.38,1.92);
 add(new THREE.BoxGeometry(1.9,.14,.3),dark,0,.36,-1.92);
 for(const x of [-.62,.62]){
  add(new THREE.BoxGeometry(.38,.12,.07),head,x,.75,2.04);
  add(new THREE.BoxGeometry(.38,.12,.07),tail,x,.72,-2.04);
  for(const z of [-1.35,1.35]){
   const wheel=add(new THREE.CylinderGeometry(.34,.34,.22,12),dark,x*1.43,.34,z);
   wheel.rotation.z=Math.PI/2;
  }
 }
 scene.add(car);
 return car;
}
function nearestSegment(points){
 let best=0,bestDistance=Infinity;
 for(let i=0;i<points.length-1;i++){
  const a=points[i],b=points[i+1],mx=(a[0]+b[0])*.5,mz=(a[1]+b[1])*.5,d=mx*mx+mz*mz;
  if(d<bestDistance){bestDistance=d;best=i;}
 }
 return best;
}
export function createTraffic(scene,roadPaths=[]){
 const candidates=roadPaths.filter(p=>p.length>2).map(points=>({points,index:nearestSegment(points)}))
  .filter(p=>{const a=p.points[p.index],b=p.points[p.index+1];return Math.hypot((a[0]+b[0])*.5,(a[1]+b[1])*.5)<650;})
  .sort((a,b)=>Math.hypot(a.points[a.index][0],a.points[a.index][1])-Math.hypot(b.points[b.index][0],b.points[b.index][1]));
 const routes=candidates.slice(0,18);
 const cars=[];
 for(let i=0;i<Math.min(12,routes.length);i++){
  const route=routes[i],dir=i%2?1:-1,mesh=makeTrafficCar(scene,palette[i%palette.length]);
  const segment=route.index,progress=.18+(i%4)*.17;
  cars.push({mesh,points:route.points,segment,progress,dir,speed:7+(i%5)*1.5,lane:(i%2?1:-1)*1.55});
 }
 function update(dt){
  for(const c of cars){
   const pts=c.points;
   if(c.segment<0||c.segment>=pts.length-1)continue;
   let a=pts[c.segment],b=pts[c.segment+1],dx=b[0]-a[0],dz=b[1]-a[1],len=Math.hypot(dx,dz);
   if(len<.1)continue;
   c.progress+=c.speed*dt/len;
   while(c.progress>=1){
    c.progress-=1;c.segment+=c.dir;
    if(c.segment>=pts.length-1){c.segment=pts.length-2;c.dir=-1;}
    if(c.segment<0){c.segment=0;c.dir=1;}
   }
   a=pts[c.segment];b=pts[c.segment+1];dx=b[0]-a[0];dz=b[1]-a[1];len=Math.max(.1,Math.hypot(dx,dz));
   const t=c.dir>0?c.progress:1-c.progress;
   const nx=-dz/len,nz=dx/len;
   c.mesh.position.set(a[0]+dx*t+nx*c.lane,.08,a[1]+dz*t+nz*c.lane);
   c.mesh.rotation.y=Math.atan2(dx*c.dir,dz*c.dir);
  }
 }
 return {update,count:cars.length};
}
