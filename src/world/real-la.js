import * as THREE from "three";
import { makeDistrict as makeProceduralDistrict } from "./district.js";

const CENTER={lat:34.0522,lon:-118.2437};
const BOUNDS="34.035,-118.270,34.075,-118.220";
const OVERPASS="https://overpass-api.de/api/interpreter";
const MAX_BUILDINGS=1250;

function localPoint(lat,lon){
 const x=(lon-CENTER.lon)*111320*Math.cos(CENTER.lat*Math.PI/180);
 const z=-(lat-CENTER.lat)*111320;
 return [x,z];
}
function roadWidth(tags){
 const type=tags.highway||"residential";
 if(["motorway","trunk"].includes(type))return 15;
 if(["motorway_link","trunk_link","primary"].includes(type))return 11;
 if(["secondary","primary_link"].includes(type))return 9;
 if(["tertiary","secondary_link"].includes(type))return 7;
 if(["service","living_street","residential"].includes(type))return 5.2;
 return 3.8;
}
function makeRoadMesh(ways){
 const positions=[];
 for(const way of ways){
  const pts=(way.geometry||[]).map(p=>localPoint(p.lat,p.lon));
  const width=roadWidth(way.tags||{})/2;
  for(let i=1;i<pts.length;i++){
   const [ax,az]=pts[i-1],[bx,bz]=pts[i],dx=bx-ax,dz=bz-az,len=Math.hypot(dx,dz);
   if(len<.5)continue;
   const ox=-dz/len*width,oz=dx/len*width;
   positions.push(ax+ox,.015,az+oz,ax-ox,.015,az-oz,bx-ox,.015,bz-oz,
    ax+ox,.015,az+oz,bx-ox,.015,bz-oz,bx+ox,.015,bz+oz);
  }
 }
 const geo=new THREE.BufferGeometry();
 geo.setAttribute("position",new THREE.Float32BufferAttribute(positions,3));
 geo.computeVertexNormals();
 return new THREE.Mesh(geo,new THREE.MeshStandardMaterial({color:0x20252d,roughness:.34,metalness:.16}));
}
function makeRoadMarkings(ways){
 const points=[];
 for(const way of ways){
  const type=way.tags?.highway||"";
  if(!["motorway","trunk","primary","secondary"].includes(type))continue;
  const pts=(way.geometry||[]).map(p=>localPoint(p.lat,p.lon));
  for(let i=1;i<pts.length;i++){
   const [ax,az]=pts[i-1],[bx,bz]=pts[i],dx=bx-ax,dz=bz-az,len=Math.hypot(dx,dz);
   if(len<18)continue;
   const dash=Math.min(7,len/4),gap= Math.min(7,len/4);
   for(let d=0;d<len;d+=dash+gap){
    const end=Math.min(len,d+dash);
    points.push(ax+dx/len*d,.035,az+dz/len*d,bx===ax?ax:ax+dx/len*end,.035,az+dz/len*end);
   }
  }
 }
 const geo=new THREE.BufferGeometry();geo.setAttribute("position",new THREE.Float32BufferAttribute(points,3));
 return new THREE.LineSegments(geo,new THREE.LineBasicMaterial({color:0xd9d8d1,transparent:true,opacity:.72}));
}
function makeBuildings(scene,ways){
 const palette=[0x555d68,0x69717b,0x444e5b,0x777b80,0x394b59,0x6a625c,0x4c5961];
 const group=new THREE.Group();group.name="OpenStreetMap building footprints";
 let count=0,seed=20261218;
 const random=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};
 for(const way of ways){
  if(count>=MAX_BUILDINGS)break;
  const geometry=way.geometry||[];
  if(geometry.length<4)continue;
  const points=geometry.map(p=>localPoint(p.lat,p.lon));
  const shape=new THREE.Shape();
  shape.moveTo(points[0][0],-points[0][1]);
  for(let i=1;i<points.length;i++)shape.lineTo(points[i][0],-points[i][1]);
  shape.closePath();
  const rawHeight=Number.parseFloat(String(way.tags?.["height"]||"").replace(/[^0-9.]/g,""));
  const levels=Number.parseFloat(way.tags?.["building:levels"]||"");
  const height=THREE.MathUtils.clamp(Number.isFinite(rawHeight)?rawHeight:(Number.isFinite(levels)?levels*3.25:8+random()*17),4,180);
  const geo=new THREE.ExtrudeGeometry(shape,{depth:height,bevelEnabled:false,curveSegments:1});
  geo.rotateX(-Math.PI/2);
  const material=new THREE.MeshStandardMaterial({color:palette[Math.floor(random()*palette.length)],roughness:.78,metalness:.08});
  const mesh=new THREE.Mesh(geo,material);
  mesh.castShadow=false;mesh.receiveShadow=true;group.add(mesh);count++;
 }
 scene.add(group);
 return {group,count};
}
async function requestOSM(){
 const query=`[out:json][timeout:45];(way["highway"~"^(motorway|trunk|primary|secondary|tertiary|residential|unclassified|service|living_street|motorway_link|trunk_link|primary_link|secondary_link)$"](${BOUNDS});way["building"](${BOUNDS}););out geom;`;
 const controller=new AbortController();
 const timeout=setTimeout(()=>controller.abort(),50000);
 try{
  const response=await fetch(OVERPASS,{method:"POST",headers:{"Content-Type":"application/x-www-form-urlencoded;charset=UTF-8"},body:"data="+encodeURIComponent(query),signal:controller.signal});
  if(!response.ok)throw new Error("OpenStreetMap data service returned "+response.status);
  const data=await response.json();
  if(!Array.isArray(data.elements)||!data.elements.length)throw new Error("No city map features were returned");
  return data.elements;
 }finally{clearTimeout(timeout);}
}
export async function makeRealLADistrict(scene){
 try{
  const elements=await requestOSM();
  const roads=elements.filter(e=>e.type==="way"&&e.tags?.highway&&e.geometry?.length>1);
  const buildings=elements.filter(e=>e.type==="way"&&e.tags?.building&&e.geometry?.length>=4);
  if(roads.length<20)throw new Error("The returned street network is incomplete");
  const ground=new THREE.Mesh(new THREE.PlaneGeometry(6500,6500),new THREE.MeshStandardMaterial({color:0x303b3e,roughness:1}));
  ground.rotation.x=-Math.PI/2;ground.position.y=-.12;ground.receiveShadow=true;scene.add(ground);
  const roadMesh=makeRoadMesh(roads);scene.add(roadMesh);scene.add(makeRoadMarkings(roads));
  const buildingData=makeBuildings(scene,buildings);
  const sun=new THREE.DirectionalLight(0xffc99b,.28);sun.position.set(-110,170,90);scene.add(sun);
  const hemi=new THREE.HemisphereLight(0x6b75d8,0x11162d,.65);scene.add(hemi);
  const ambient=new THREE.AmbientLight(0x46518a,.35);scene.add(ambient);
  const setLightingMode=mode=>{
   if(mode==="night"){sun.intensity=.28;sun.color.set(0x8094ff);hemi.intensity=.65;hemi.color.set(0x6b75d8);hemi.groundColor.set(0x11162d);ambient.intensity=.35;}
   else if(mode==="sunset"){sun.intensity=1.05;sun.color.set(0xffa66f);hemi.intensity=.82;hemi.color.set(0xc17b91);hemi.groundColor.set(0x493344);ambient.intensity=.42;}
   else{sun.intensity=1.55;sun.color.set(0xffdfb5);hemi.intensity=1.2;hemi.color.set(0xd7e9f4);hemi.groundColor.set(0x475343);ambient.intensity=.5;}
  };
  const setNight=night=>setLightingMode(night?"night":"day");
  setLightingMode("sunset");
  return {sun,hemi,ambient,setNight,setLightingMode,isRealMap:true,roadCount:roads.length,buildingCount:buildingData.count,roadPaths:roads.map(w=>(w.geometry||[]).map(p=>localPoint(p.lat,p.lon))).filter(p=>p.length>2)};
 }catch(error){
  console.warn("Real Los Angeles map could not be loaded; using the existing local fallback.",error);
  const fallback=makeProceduralDistrict(scene);
  return {...fallback,isRealMap:false,mapError:String(error?.message||error)};
 }
}
