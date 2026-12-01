'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Canvas, useFrame, useThree, ThreeEvent } from '@react-three/fiber';
import { OrbitControls, Sky, Float, RoundedBox, Html, Environment, Lightformer } from '@react-three/drei';
import * as THREE from 'three';
import { ArrowLeft, Heart, Move, Lock, X, Search, Smartphone, RotateCcw, ArrowUp, ArrowDown, ChevronLeft, ChevronRight } from 'lucide-react';

type PublicLock = { id: number; zone: string; skin: string; status: string; story: string | null };
type Mode = 'photo' | 'walk' | 'overview' | 'tour';
import { ZONE_PRICES, SKIN_PRICES, type Zone, type Skin } from '@/lib/pricing';
const SKINS: Skin[] = ['Iron','Gold','Diamond','Ruby'];
const ZONES: Zone[] = ['Standard','Premium_Eiffel','Sky_Balloon'];
const skinImage = (skin:string) => '/images/skin-'+(SKINS.includes(skin as Skin)?skin.toLowerCase():'iron')+'.png';
const PHOTOS = [
 {src:'https://upload.wikimedia.org/wikipedia/commons/thumb/6/68/Institut_France.jpg/1280px-Institut_France.jpg',source:'https://commons.wikimedia.org/wiki/File:Institut_France.jpg',author:'Benh LIEU SONG',title:'Institut de France',license:'https://creativecommons.org/licenses/by-sa/3.0/'},
 {src:'https://upload.wikimedia.org/wikipedia/commons/thumb/9/97/Pont_des_Arts%2C_Paris.jpg/1280px-Pont_des_Arts%2C_Paris.jpg',source:'https://commons.wikimedia.org/wiki/File:Pont_des_Arts,_Paris.jpg',author:'Benh LIEU SONG',title:'Pont des Arts · Seine',license:'https://creativecommons.org/licenses/by-sa/3.0/'},
 {src:'https://upload.wikimedia.org/wikipedia/commons/thumb/3/3a/Pont_des_Arts_and_Institut_de_France%2C_France.jpg/768px-Pont_des_Arts_and_Institut_de_France%2C_France.jpg',source:'https://commons.wikimedia.org/wiki/File:Pont_des_Arts_and_Institut_de_France,_France.jpg',author:'Melissa Guadalupe Huertas',title:'Pont des Arts · 2022',license:'https://creativecommons.org/licenses/by-sa/4.0/'}
];
function StudioLights(){
 return <Environment resolution={128} frames={1}><Lightformer intensity={3} color="#fff5dd" position={[0,4,3]} scale={[8,4,1]}/><Lightformer intensity={2} color="#d6e8ff" position={[-4,1,0]} rotation={[0,Math.PI/2,0]} scale={[4,5,1]}/><Lightformer intensity={1} color="#ffcf9b" position={[3,0,-4]} rotation={[0,Math.PI,0]} scale={[5,3,1]}/></Environment>;
}
function PhotoExperience({fr,onProduct,onLock,locks}:{fr:boolean;onProduct:(zone:Zone,skin:Skin)=>void;onLock:(l:PublicLock)=>void;locks:PublicLock[]}){
 const [view,setView]=useState(0),[failed,setFailed]=useState(false);
 const p=PHOTOS[view];
 const labels=fr?['Classique','Vue Tour Eiffel','Ballon dans le ciel']:['Classic','Eiffel Tower view','Sky balloon'];
 return <div className="absolute inset-0 overflow-hidden bg-[#151918]">
   <img key={p.src} src={p.src} onError={()=>setFailed(true)} alt={p.title} className="absolute inset-0 h-full w-full object-cover object-center" style={{display:failed?'none':'block'}}/>
   {failed&&<div className="absolute inset-0 flex items-center justify-center text-center text-white/80 px-8">{fr?'Photographie temporairement indisponible. La promenade 3D reste accessible.':'Photograph temporarily unavailable. The 3D walk is still available.'}</div>}
   <div className="absolute inset-x-0 top-[170px] bottom-[180px]">
    <Canvas camera={{position:[0,0,7],fov:42}} gl={{alpha:true,antialias:true}} dpr={[1,1.5]} onCreated={({gl})=>{gl.setClearColor(0x000000,0);gl.toneMapping=THREE.ACESFilmicToneMapping;}}>
     <ambientLight intensity={1.3}/><directionalLight position={[-3,4,5]} intensity={2.4}/><StudioLights/>
     {SKINS.map((skin,i)=><Float key={skin} speed={1.2} rotationIntensity={.22} floatIntensity={.12}>
       <group position={[(i-1.5)*.92,-.25,0]} rotation={[.08,(i-1.5)*.13,0]} onClick={e=>{e.stopPropagation();onProduct('Standard',skin);}}>
        <LockShape color={MATERIALS[skin]} skin={skin} scale={2.2}/>
        <Html center position={[0,-.57,0]}><button className="rounded-full border border-white/40 bg-black/85 px-2 py-1 text-[10px] text-white whitespace-nowrap" onClick={()=>onProduct('Standard',skin)}>{skin}</button></Html>
       </group>
     </Float>)}
    </Canvas>
   </div>
   <div className="absolute bottom-[70px] sm:bottom-[80px] inset-x-3 z-10 mx-auto flex max-w-3xl flex-col gap-2">
    <div className="flex justify-center gap-2">{PHOTOS.map((photo,i)=><button key={photo.title} aria-pressed={i===view} onClick={()=>{setFailed(false);setView(i);}} className={'rounded-full border px-3 py-1.5 text-[10px] text-white bg-black/80 '+(i===view?'border-amber-300':'border-white/30')}>{i+1} · {photo.title}</button>)}</div>
    <div className="grid grid-cols-3 gap-2">{ZONES.map((zone,i)=><button key={zone} onClick={()=>onProduct(zone,'Iron')} className="min-w-0 rounded-xl bg-[#171717]/90 border border-white/20 p-2 text-white text-left hover:border-amber-300"><span className="block text-[10px] sm:text-xs font-medium">{labels[i]}</span><span className="text-amber-100 text-xs sm:text-sm">{fr?'Dès':'From'} ${ZONE_PRICES[zone].toFixed(2)}</span></button>)}</div>
    {locks.length>0&&<div className="flex gap-2 overflow-x-auto">{locks.slice(0,12).map(l=><button key={l.id} onClick={()=>onLock(l)} className="flex shrink-0 items-center gap-1 rounded-lg bg-black/80 border border-white/20 px-2 py-1 text-xs"><img src={skinImage(l.skin)} alt="" className="h-7 w-7 rounded object-contain bg-white"/>#{l.id}</button>)}</div>}
    <p className="rounded bg-black/75 px-2 py-1 text-[10px] text-white/85 text-center">{fr?'Vue photographique historique · aperçu 3D, emplacement illustratif.':'Historic photograph · 3D preview, illustrative placement.'} <a className="underline" href={p.source} target="_blank" rel="noreferrer">{p.author}</a> · <a className="underline" href={p.license} target="_blank" rel="noreferrer">CC BY-SA</a></p>
   </div>
 </div>;
}
type Motion = { x: number; z: number };
const HALF = 77.5;
const SPAN = 155 / 7;
const METAL = '#34433e';
const MATERIALS: Record<string,string> = { Iron: '#9b9c99', Gold: '#d5a243', Diamond: '#bbdeef', Ruby: '#b91945' };
const rand = (n: number) => { const x = Math.sin(n * 12.9898 + 78.233) * 43758.5453; return x - Math.floor(x); };
const clamp = THREE.MathUtils.clamp;
const pos = (l: PublicLock): [number,number,number] => {
  const side = l.zone === 'Premium_Eiffel' ? -1 : rand(l.id * 11) < .5 ? -1 : 1;
  return l.zone === 'Sky_Balloon'
    ? [(rand(l.id * 17)-.5)*7.6, 3.7+rand(l.id*19)*2.4, -72+rand(l.id*23)*144]
    : [side*5.15, .72+rand(l.id*13)*.65, -74+rand(l.id*23)*148];
};

function beam(a: THREE.Vector3,b: THREE.Vector3) {
  const v=b.clone().sub(a);
  return { position:a.clone().add(b).multiplyScalar(.5), quaternion:new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),v.clone().normalize()), length:v.length() };
}

function BridgeStructure() {
  // Batches of repeated timber, riveted steel, rails and masonry, rather than thousands of separate draw calls.
  const batches = useMemo(() => {
    const rows: Record<string,{color:string; data: {position:THREE.Vector3; quaternion:THREE.Quaternion; scale:THREE.Vector3; color?:string}[]}> = {
      timber:{color:'#947151',data:[]}, metal:{color:METAL,data:[]}, stone:{color:'#b3a390',data:[]}, trim:{color:'#4b4941',data:[]},
    };
    function box(kind:string,x:number,y:number,z:number,w:number,h:number,d:number,color?:string) {
      rows[kind].data.push({position:new THREE.Vector3(x,y,z),quaternion:new THREE.Quaternion(),scale:new THREE.Vector3(w,h,d),color});
    }
    function strut(a:THREE.Vector3,b:THREE.Vector3,w:number,d=w) {
      const v=beam(a,b);rows.metal.data.push({...v,scale:new THREE.Vector3(w,v.length,d)});
    }
    box('metal',0,-.35,0,10.8,.45,155);
    for(let i=0;i<Math.ceil(155/.42);i++){
      const z=-HALF+(i+.5)*.42;
      if(z>HALF)break;
      box('timber',0,-.035,z,10.8,.14,.407,['#957354','#a48361','#876748','#a17d58','#987652'][Math.floor(rand(i+2)*5)]);
    }
    for(const side of [-1,1]){
      const x=side*5.35;
      box('trim',x,1.49,0,.22,.12,155);
      box('metal',x,.18,0,.09,.08,155);
      for(let i=0;i<=70;i++){
        const z=-HALF+i*155/70;
        box('metal',x,.78,z,.09,1.48,.09);
        if(i===70)continue;
        const z2=-HALF+(i+1)*155/70;
        strut(new THREE.Vector3(x,.22,z),new THREE.Vector3(x,1.4,z2),.045);
        strut(new THREE.Vector3(x,1.4,z),new THREE.Vector3(x,.22,z2),.045);
        for(let j=1;j<8;j++)box('metal',x,.8,z+(z2-z)*j/8,.016,1.15,.016);
      }
    }
    for(let i=0;i<=7;i++){
      const z=-HALF+i*SPAN;
      box('stone',0,-4.4,z,12,7.7,3.2);
      box('stone',0,-.85,z,12.6,.6,4.0);
      box('stone',0,-6.6,z,13.1,.55,4.1);
      for(let y=-6;y<-.9;y+=.55)box('trim',0,y,z,12.04,.025,3.23);
    }
    // Seven steel spans with curved ribs, vertical spandrels and cross bracing.
    for(let i=0;i<7;i++){
      const z0=-HALF+i*SPAN;
      for(const x of [-4.8,-2.4,0,2.4,4.8]){
        const arc=(t:number)=>new THREE.Vector3(x,-.85-3.5*Math.pow(2*t-1,2),z0+SPAN*t);
        for(let j=0;j<20;j++){
          const a=arc(j/20),b=arc((j+1)/20);strut(a,b,.18,.22);
          if(j%2===0){
            strut(a,new THREE.Vector3(x,-.49,a.z),.065);
            strut(a,new THREE.Vector3(x,-.49,b.z),.045);
          }
        }
      }
    }
    for(const side of [-1,1]){
      box('stone',0,-1.5,side*81,20,3.2,8);
      box('stone',0,-3,side*94,300,6,29);
      box('trim',0,.05,side*82,300,.24,3);
    }
    return rows;
  },[]);
  return <group>{Object.entries(batches).map(([key,b])=><BoxBatch key={key} color={b.color} data={b.data} metal={key==='metal'||key==='trim'}/>)}</group>;
}

function BoxBatch({color,data,metal=false}:{color:string;data:{position:THREE.Vector3;quaternion:THREE.Quaternion;scale:THREE.Vector3;color?:string}[];metal?:boolean}){
  const ref=useRef<THREE.InstancedMesh>(null);
  useEffect(()=>{
    if(!ref.current)return;
    const matrix=new THREE.Matrix4();
    data.forEach((v,i)=>{
      matrix.compose(v.position,v.quaternion,v.scale);
      ref.current!.setMatrixAt(i,matrix);
      ref.current!.setColorAt(i,new THREE.Color(v.color||'#ffffff'));
    });
    ref.current.instanceMatrix.needsUpdate=true;
    if(ref.current.instanceColor)ref.current.instanceColor.needsUpdate=true;
    ref.current.computeBoundingSphere();
  },[data]);
  return <instancedMesh ref={ref} args={[undefined,undefined,data.length]} receiveShadow castShadow>
    <boxGeometry args={[1,1,1]}/><meshStandardMaterial color={data.some(d=>d.color)?'#ffffff':color} roughness={metal?.43:.84} metalness={metal?.65:.02}/>
  </instancedMesh>;
}

function River(){
  const ref=useRef<THREE.ShaderMaterial>(null);
  const uniforms=useMemo(()=>({time:{value:0}}),[]);
  useFrame((_,d)=>{if(ref.current)ref.current.uniforms.time.value+=Math.min(d,.05);});
  return <mesh position={[0,-6.7,0]} rotation={[-Math.PI/2,0,0]}>
    <planeGeometry args={[620,175,1,1]}/>
    <shaderMaterial ref={ref} uniforms={uniforms} vertexShader={`
      varying vec3 wp;
      void main(){wp=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);}
    `} fragmentShader={`
      uniform float time;varying vec3 wp;
      void main(){
        vec2 p=wp.xz;float waves=sin(p.x*1.7+p.y*.9+time*.9)*.5+sin(p.x*.83-p.y*2.8-time*1.1)*.25+sin(p.x*4.9+p.y*3.1+time*1.6)*.12;
        float glint=pow(max(0.,sin(p.x*.32+p.y*1.4+waves*2.+time*.4)),18.);
        float fresnel=pow(1.-abs(normalize(cameraPosition-wp).y),3.);
        vec3 c=mix(vec3(.12,.22,.23),vec3(.46,.47,.45),fresnel)+waves*.025;
        c+=vec3(.65,.36,.14)*glint*exp(-abs(p.y-12.)*.035)*.55;
        gl_FragColor=vec4(c,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `}/>
  </mesh>;
}

function City(){
  const batches=useMemo(()=>{
    const facade:any[]=[],roof:any[]=[],windows:any[]=[];
    function box(arr:any[],x:number,y:number,z:number,w:number,h:number,d:number,color?:string){arr.push({position:new THREE.Vector3(x,y,z),quaternion:new THREE.Quaternion(),scale:new THREE.Vector3(w,h,d),color});}
    for(const side of [-1,1]){
      for(let i=0;i<22;i++){
        const x=(i-10.5)*14.2,z=side*(103+rand(i*7+side)*8),h=14+rand(i*13+side)*8;
        box(facade,x,h/2,z,13,h,13,['#d0bfa6','#c6b396','#d7c7ae'][i%3]);
        box(roof,x,h+.9,z,13.3,1.8,13.3);
        for(let level=0;level<Math.floor(h/3);level++){
          box(facade,x,2.9+level*3,z-side*6.61,13,.18,.25);
          for(let j=0;j<5;j++){
            const wx=x-4.7+j*2.35,y=1.8+level*3;
            box(windows,wx,y,z-side*6.53,.95,1.55,.08,rand(i*231+j*19+level*7)>.8?'#bd935a':'#404d53');
          }
        }
      }
    }
    return {facade,roof,windows};
  },[]);
  return <group>
    <BoxBatch color="#d0bfa6" data={batches.facade}/>
    <BoxBatch color="#5e6463" data={batches.roof}/>
    <BoxBatch color="#465258" data={batches.windows}/>
    {/* Stylised Institut de France, not a surveyed architectural model. */}
    <group position={[0,0,-104]}>
      <mesh position={[0,8,0]}><boxGeometry args={[32,16,15]}/><meshStandardMaterial color="#d5c4a6"/></mesh>
      <mesh position={[0,17,0]}><cylinderGeometry args={[8.2,8.2,5,32]}/><meshStandardMaterial color="#b9a88f"/></mesh>
      <mesh position={[0,19.5,0]}><sphereGeometry args={[8.2,32,20,0,Math.PI*2,0,Math.PI/2]}/><meshStandardMaterial color="#575d62" roughness={.58}/></mesh>
      <mesh position={[0,29,0]}><cylinderGeometry args={[.5,1.4,2.5,16]}/><meshStandardMaterial color="#b9a88f"/></mesh>
      {[-12,-8,-4,0,4,8,12].map(x=><mesh key={x} position={[x,7,8]}><cylinderGeometry args={[.65,.76,12,12]}/><meshStandardMaterial color="#e0d1b8"/></mesh>)}
    </group>
    {/* Riverside trees and Parisian street lamps. */}
    {[-1,1].flatMap(side=>Array.from({length:18},(_,i)=><group key={side+':'+i} position={[(i-8.5)*17,0,side*90]}>
      <mesh position={[0,2.3,0]}><cylinderGeometry args={[.13,.27,4.6,7]}/><meshStandardMaterial color="#62513d"/></mesh>
      <mesh position={[0,5,0]} scale={[1.1,1.25,1]}><icosahedronGeometry args={[2.8,1]}/><meshStandardMaterial color={i%2?'#586b42':'#66754a'}/></mesh>
    </group>))}
  </group>;
}

function Lamps(){
  return <group>{[-1,1].flatMap(side=>Array.from({length:7},(_,i)=><group key={side+':'+i} position={[side*4.65,0,-66+i*22]}>
    <mesh position={[0,.23,0]}><cylinderGeometry args={[.18,.24,.46,10]}/><meshStandardMaterial color={METAL}/></mesh>
    <mesh position={[0,1.95,0]}><cylinderGeometry args={[.055,.095,3.5,10]}/><meshStandardMaterial color={METAL} metalness={.65}/></mesh>
    <mesh position={[0,3.75,0]}><cylinderGeometry args={[.19,.27,.1,6]}/><meshStandardMaterial color={METAL}/></mesh>
    <mesh position={[0,4,0]}><cylinderGeometry args={[.22,.16,.46,6]}/><meshStandardMaterial color="#ffd79a" emissive="#edaa56" emissiveIntensity={.75}/></mesh>
    <mesh position={[0,4.3,0]}><coneGeometry args={[.29,.18,6]}/><meshStandardMaterial color={METAL}/></mesh>
  </group>))}</group>;
}

function Eiffel(){
  // Landmark silhouette in the distance, not a survey-accurate city model.
  const bars=useMemo(()=>{
    const rows:any[]=[];
    const add=(a:THREE.Vector3,b:THREE.Vector3,w:number)=>{const t=beam(a,b);rows.push({...t,scale:new THREE.Vector3(w,t.length,w)});};
    const sections=[{y:0,r:25},{y:32,r:15},{y:58,r:8},{y:100,r:3},{y:132,r:1.2}];
    for(let s=0;s<sections.length-1;s++){
      const a=sections[s],b=sections[s+1];
      const corner=(v:{y:number;r:number},i:number)=>new THREE.Vector3((i===0||i===3?-1:1)*v.r,v.y,(i<2?-1:1)*v.r);
      for(let i=0;i<4;i++){
        add(corner(a,i),corner(b,i),s===0?1.2:.5);
        add(corner(a,i),corner(b,(i+1)%4),.32);
        add(corner(b,i),corner(b,(i+1)%4),.65);
      }
    }
    add(new THREE.Vector3(0,132,0),new THREE.Vector3(0,146,0),.6);
    return rows;
  },[]);
  return <group position={[-420,-.2,18]} scale={1.55}><BoxBatch color="#645747" data={bars} metal/></group>;
}

function LockShape({color,scale=1,skin}:{color:string;scale?:number;skin?:string}){
 const gem=skin==='Ruby'||skin==='Diamond';
 const base=gem?(skin==='Ruby'?'#e3c897':'#e5e8ed'):color;
 const stone=skin==='Ruby'?'#b81049':'#c9f3ff';
  return <group scale={scale}>
    <RoundedBox args={[.25,.27,.105]} radius={gem ? .045 : .025} smoothness={3}>
      <meshStandardMaterial color={base} metalness={.85} roughness={.24}/>
    </RoundedBox>
    <mesh position={[0,.17,0]}><torusGeometry args={[.09,.017,6,16,Math.PI]}/><meshStandardMaterial color="#c5c4ba" metalness={.75} roughness={.25}/></mesh>
    {[-.09,.09].map(x=><mesh key={x} position={[x,.12,0]}><cylinderGeometry args={[.017,.017,.11,6]}/><meshStandardMaterial color="#c5c4ba" metalness={.75} roughness={.25}/></mesh>)}
    {gem? <group>{Array.from({length:18},(_,i)=>{const a=i/18*Math.PI*2;return <mesh key={i} position={[Math.sin(a)*.104,Math.cos(a)*.111,.061]} scale={[1,1,.65]}><icosahedronGeometry args={[.023,0]}/><meshPhysicalMaterial color={stone} metalness={.2} roughness={.09} clearcoat={1}/></mesh>;})}{Array.from({length:9},(_,i)=>{const a=i/8*Math.PI;return <mesh key={i} position={[Math.cos(a)*.09,.17+Math.sin(a)*.09,.016]}><icosahedronGeometry args={[.018,0]}/><meshPhysicalMaterial color={stone} roughness={.1} clearcoat={1}/></mesh>;})}</group>:<mesh position={[0,-.035,.055]}><circleGeometry args={[.017,12]}/><meshStandardMaterial color="#504432"/></mesh>}
  </group>;
}

function DecorativeLocks(){
  const items=useMemo(()=>Array.from({length:1800},(_,i)=>{
    const x=(i%2?-1:1)*5.19;
    return {position:new THREE.Vector3(x,.36+rand(i*31)*.87,-75+rand(i*13)*150),
      quaternion:new THREE.Quaternion().setFromEuler(new THREE.Euler(0,x>0?-Math.PI/2:Math.PI/2,(rand(i*7)-.5)*.26)),
      scale:new THREE.Vector3(.16+rand(i)*.06,.18,.075),
      color:['#877d6c','#aa9062','#8f9693','#a58465','#b1a695'][Math.floor(rand(i*11)*5)]};
  }),[]);
  return <group><BoxBatch color="#aa9062" data={items} metal/></group>;
}

function Balloon({color,position,onClick}:{color:string;position:[number,number,number];onClick?:()=>void}){
  const heart=useMemo(()=>{
    const s=new THREE.Shape();s.moveTo(0,-.38);s.bezierCurveTo(-.95,.21,-.5,.78,0,.39);s.bezierCurveTo(.5,.78,.95,.21,0,-.38);
    const g=new THREE.ExtrudeGeometry(s,{depth:.16,bevelEnabled:true,bevelSize:.1,bevelThickness:.1,bevelSegments:3,curveSegments:14});g.center();return g;
  },[]);
  useEffect(()=>()=>heart.dispose(),[heart]);
  return <group position={position}><Float speed={.8} rotationIntensity={.15} floatIntensity={.25}>
    <group onClick={onClick?(e:ThreeEvent<MouseEvent>)=>{e.stopPropagation();onClick();}:undefined}>
      <mesh geometry={heart}><meshStandardMaterial color={color} metalness={.28} roughness={.22}/></mesh>
      <mesh position={[0,-.94,0]}><cylinderGeometry args={[.008,.008,1.18,5]}/><meshBasicMaterial color="#9b8879"/></mesh>
      <group position={[0,-1.6,0]}><LockShape color="#d5a243" scale={1.4}/></group>
    </group>
  </Float></group>;
}

function OwnedLocks({locks,onSelect}:{locks:PublicLock[];onSelect:(l:PublicLock)=>void}){
  return <group>{locks.map(l=>{
    const p=pos(l);
    return l.zone==='Sky_Balloon'
      ? <Balloon key={l.id} color="#ad1744" position={p} onClick={()=>onSelect(l)}/>
      : <group key={l.id} position={p} rotation={[0,p[0]>0?-Math.PI/2:Math.PI/2,0]} onClick={e=>{e.stopPropagation();onSelect(l);}}>
        <LockShape color={MATERIALS[l.skin]||MATERIALS.Iron} skin={l.skin} scale={1.2}/>
      </group>;
  })}</group>;
}

function Navigation({mode,motion,focus,reset,onTourEnd}:{mode:Mode;motion:React.MutableRefObject<Motion>;focus:PublicLock|null;reset:number;onTourEnd:()=>void}){
  const {camera,gl}=useThree();
  const orbit=useRef<any>(null);
  const keys=useRef(new Set<string>());
  const started=useRef(0);
  const prevMode=useRef<Mode>('walk');
  useEffect(()=>{
    const down=(e:KeyboardEvent)=>{
      if((e.target as HTMLElement)?.matches('input,textarea,button'))return;
      const k=e.key.toLowerCase();if(['arrowup','arrowdown','arrowleft','arrowright','w','a','s','d','z','q'].includes(k)){e.preventDefault();keys.current.add(k);}
    };
    const up=(e:KeyboardEvent)=>keys.current.delete(e.key.toLowerCase());
    const blur=()=>{keys.current.clear();motion.current={x:0,z:0};};
    window.addEventListener('keydown',down);window.addEventListener('keyup',up);window.addEventListener('blur',blur);
    return()=>{window.removeEventListener('keydown',down);window.removeEventListener('keyup',up);window.removeEventListener('blur',blur);};
  },[motion]);
  useEffect(()=>{
    if(!orbit.current)return;
    if(mode==='tour'){started.current=0;return;}
    if(mode==='overview'){camera.position.set(45,34,88);orbit.current.target.set(0,0,0);}
    else {camera.position.set(0,2.25,67);orbit.current.target.set(0,1.6,50);}
    orbit.current.update();
    prevMode.current=mode;
  },[mode,reset,camera]);
  useEffect(()=>{
    if(!focus||!orbit.current)return;
    const [x,y,z]=pos(focus);
    camera.position.set(clamp(x*.40,-3.4,3.4),Math.max(2.15,y+.3),clamp(z+3,-74,74));
    orbit.current.target.set(x,y,z);orbit.current.update();
  },[focus,camera]);
  useFrame((_,delta)=>{
    const c=orbit.current;if(!c)return;
    if(mode==='tour'){
      started.current+=Math.min(delta,.05);
      const t=Math.min(1,started.current/42),z=70-140*t;
      camera.position.set(Math.sin(t*Math.PI*2)*2,2.25,z);
      c.target.set(Math.sin(t*Math.PI*2+.4)*2,1.65,z-12);camera.lookAt(c.target);
      if(t>=1){started.current=0;onTourEnd();}
      return;
    }
    if(mode==='walk'){
      const k=keys.current;const dx=motion.current.x+(k.has('arrowright')||k.has('d')?1:0)-(k.has('arrowleft')||k.has('a')||k.has('q')?1:0);
      const dz=motion.current.z+(k.has('arrowdown')||k.has('s')?1:0)-(k.has('arrowup')||k.has('w')||k.has('z')?1:0);
      if(dx||dz){
        const d=Math.min(delta,.05)*5;
        const nx=clamp(camera.position.x+dx*d,-4.7,4.7),nz=clamp(camera.position.z+dz*d,-76,76);
        c.target.x+=nx-camera.position.x;c.target.z+=nz-camera.position.z;
        camera.position.x=nx;camera.position.z=nz;
      }
      camera.position.y=clamp(camera.position.y,1.5,6);
      camera.position.x=clamp(camera.position.x,-4.9,4.9);camera.position.z=clamp(camera.position.z,-77,77);
    }
    c.update();
  });
  return <OrbitControls ref={orbit} makeDefault enableDamping dampingFactor={.09} enabled={mode!=='tour'} enablePan={mode==='overview'} minDistance={mode==='walk'?1.5:15} maxDistance={mode==='walk'?20:170} minPolarAngle={.25} maxPolarAngle={Math.PI*.54} rotateSpeed={.45} zoomSpeed={.55}/>;
}

class SceneBoundary extends React.Component<{children:React.ReactNode;fallback:React.ReactNode},{failed:boolean}>{
  state={failed:false};
  static getDerivedStateFromError(){return{failed:true};}
  render(){return this.state.failed?this.props.fallback:this.props.children;}
}

export default function BridgePage(){
  const router=useRouter(),params=useParams();
  const locale=typeof params?.locale==='string'?params.locale:'en';
  const fr=locale==='fr';
  const tr=(f:string,e:string)=>fr?f:e;
  const route=(p:string)=>'/'+locale+p;
  const [locks,setLocks]=useState<PublicLock[]>([]);
  const [status,setStatus]=useState<'loading'|'ready'|'error'>('loading');
  const [limited,setLimited]=useState(false);
  const [selected,setSelected]=useState<PublicLock|null>(null);
  const [focus,setFocus]=useState<PublicLock|null>(null);
  const [mode,setMode]=useState<Mode>('photo');
  const [product,setProduct]=useState<{zone:Zone;skin:Skin}|null>(null);
  const openProduct=(zone:Zone,skin:Skin)=>{setSelected(null);setProduct({zone,skin});};
  const openLock=(lock:PublicLock)=>{setProduct(null);setSelected(lock);};
  const [reset,setReset]=useState(0);
  const [query,setQuery]=useState('');
  const [searchError,setSearchError]=useState('');
  const [demo,setDemo]=useState(true);
  const [mobile,setMobile]=useState(false);
  const motion=useRef<Motion>({x:0,z:0});
  useEffect(()=>{
    const controller=new AbortController();
    fetch('/api/bridge-locks',{signal:controller.signal,cache:'no-store'})
      .then(r=>{if(!r.ok)throw Error('unavailable');return r.json();})
      .then(d=>{setLocks(Array.isArray(d.locks)?d.locks:[]);setLimited(Boolean(d.limited));setStatus('ready');})
      .catch(e=>{if(e.name!=='AbortError')setStatus('error');});
    const update=()=>setMobile(window.innerWidth<768);update();window.addEventListener('resize',update);
    return()=>{controller.abort();window.removeEventListener('resize',update);};
  },[]);
  const jump=async(e:React.FormEvent)=>{
    e.preventDefault();setSearchError('');
    const id=Number(query.replace(/^#/,'').trim());
    if(!Number.isInteger(id)||id<1||id>1000000){setSearchError(tr('Numéro de 1 à 1 000 000','Enter a number from 1 to 1,000,000'));return;}
    let found=locks.find(l=>l.id===id);
    if(!found){
      try{
        const r=await fetch('/api/bridge-locks?id='+id,{cache:'no-store'});
        if(!r.ok)throw Error();
        const d=await r.json();found=d.locks?.[0];
      }catch{setSearchError(tr('Recherche indisponible','Search unavailable'));return;}
    }
    if(!found){setSearchError(tr('Aucun cadenas acheté visible pour ce numéro.','No purchased lock visible for this number.'));return;}
    const lock=found;
    setLocks(prev=>prev.some(l=>l.id===lock.id)?prev:[lock,...prev]);setMode('walk');setFocus(lock);openLock(lock);
  };
  const selectMode=(m:Mode)=>{setFocus(null);setMode(m);setReset(v=>v+1);setProduct(null);setSelected(null);};
  const control=(x:number,z:number)=>({
    onPointerDown:(e:React.PointerEvent<HTMLButtonElement>)=>{e.currentTarget.setPointerCapture(e.pointerId);motion.current={x,z};},
    onPointerUp:()=>{motion.current={x:0,z:0};},
    onPointerCancel:()=>{motion.current={x:0,z:0};},
    onLostPointerCapture:()=>{motion.current={x:0,z:0};},
  });
  const pill='rounded-full border border-white/15 bg-[#171817]/90 px-3 py-2 text-xs font-medium text-white hover:bg-white/15 focus-visible:outline focus-visible:outline-2 focus-visible:outline-amber-300';
  const fallback=<div className="flex h-full items-center justify-center bg-[#22241f] p-8 text-center text-white"><div><p className="text-lg">{tr('La 3D est indisponible sur cet appareil.','3D is unavailable on this device.')}</p><button className={pill+' mt-4'} onClick={()=>router.push(route('/purchase'))}>{tr('Créer un cadenas','Create a lock')}</button></div></div>;
  return <main className="relative h-[100dvh] min-h-[480px] w-full overflow-hidden bg-[#262a27] text-white">
    {mode==='photo'?<SceneBoundary fallback={fallback}><PhotoExperience fr={fr} onProduct={openProduct} onLock={openLock} locks={locks}/></SceneBoundary>:<SceneBoundary fallback={fallback}>
      <Canvas shadows={!mobile} dpr={[1,mobile?1.25:1.6]} camera={{position:[0,2.25,67],fov:mobile?64:58,near:.08,far:1000}} gl={{antialias:true,powerPreference:'high-performance'}} style={{touchAction:'none'}} fallback={fallback}
        onCreated={({gl})=>{gl.toneMapping=THREE.ACESFilmicToneMapping;gl.toneMappingExposure=1.12;gl.outputColorSpace=THREE.SRGBColorSpace;}}>
        <color attach="background" args={['#cabaaa']}/>
        <fog attach="fog" args={['#cbbca9',125,780]}/>
        <Sky distance={450000} sunPosition={[-110,22,35]} turbidity={5.8} rayleigh={1.6} mieCoefficient={.004} mieDirectionalG={.82}/>
        <hemisphereLight args={['#e5e6e4','#7c6853',1.6]}/>
        <directionalLight position={[-65,43,25]} color="#ffcf98" intensity={2.5} castShadow={!mobile} shadow-mapSize-width={1024} shadow-mapSize-height={1024} shadow-camera-left={-45} shadow-camera-right={45} shadow-camera-top={85} shadow-camera-bottom={-85} shadow-bias={-.0002}/>
        <directionalLight position={[40,22,-70]} intensity={.5} color="#b5cbdc"/>
        <StudioLights/><River/><City/><Eiffel/><BridgeStructure/><Lamps/>
        {demo&&<><DecorativeLocks/>{Array.from({length:16},(_,i)=><Balloon key={i} color={i%3===0?'#bd274f':'#cc4965'} position={[(rand(i*7)-.5)*7,4+rand(i*13)*3,-70+rand(i*19)*140]}/>)}</>}
        <OwnedLocks locks={locks} onSelect={openLock}/>
        {ZONES.map((zone,i)=><group key={zone} position={[i===1?-4.5:4.5,i===2?3.7:1.6,56-i*5]}><Html center distanceFactor={8}><button className="whitespace-nowrap rounded-full bg-[#941f44] px-3 py-2 text-xs text-white border border-white/40" onClick={()=>openProduct(zone,'Iron')}>{zone==='Standard'?'Classic':zone==='Premium_Eiffel'?'Eiffel':'Balloon'} · ${ZONE_PRICES[zone]}</button></Html></group>)}
        <Navigation mode={mode} motion={motion} focus={focus} reset={reset} onTourEnd={()=>selectMode('walk')}/>
      </Canvas>
    </SceneBoundary>}
    <header className="absolute inset-x-0 top-0 z-20 bg-gradient-to-b from-black/65 to-transparent p-3 sm:p-5 pointer-events-none">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <button className={pill+' pointer-events-auto flex items-center gap-2'} onClick={()=>router.push(route(''))}><ArrowLeft size={15}/>{tr('Accueil','Home')}</button>
        <div className="text-center"><div className="text-[10px] uppercase tracking-[.24em] text-amber-100">LoveLockParis</div><h1 className="font-serif text-lg sm:text-2xl">Pont des Arts · 3D</h1></div>
        <button className="pointer-events-auto rounded-full bg-[#9f2346] px-4 py-2 text-xs font-semibold hover:bg-[#bb3157] flex items-center gap-2" onClick={()=>router.push(route('/purchase'))}><Heart size={15}/>{tr('Mon cadenas','Create a lock')}</button>
      </div>
      <div className="mt-3 flex flex-wrap justify-center gap-2 pointer-events-auto">
        {([['photo',tr('Vue réelle','Real view')],['walk',tr('Promenade 3D','3D walk')],['overview',tr('Vue aérienne','Overview')],['tour',tr('Visite guidée','Guided tour')]] as const).map(([m,label])=><button key={m} aria-pressed={mode===m} className={pill+(mode===m?' border-amber-300 text-amber-100':'')} onClick={()=>selectMode(m)}>{label}</button>)}
        <button className={pill} aria-label={tr('Réinitialiser la caméra','Reset camera')} onClick={()=>selectMode(mode)}><RotateCcw size={14}/></button>
      </div>
      <form className="mt-3 mx-auto flex max-w-[300px] gap-1 pointer-events-auto" onSubmit={jump}>
        <input className="min-w-0 flex-1 rounded-full bg-black/70 border border-white/20 px-3 py-2 text-xs text-white placeholder:text-white/55" value={query} onChange={e=>setQuery(e.target.value)} aria-label={tr('Numéro de cadenas','Lock number')} placeholder={tr('Rechercher un numéro','Find a lock number')}/>
        <button className={pill} aria-label={tr('Rechercher','Search')}><Search size={15}/></button>
      </form>
      {searchError&&<p className="mx-auto mt-1 max-w-xs text-center text-xs bg-black/75 rounded p-1">{searchError}</p>}
    </header>
    {mode!=='photo'&&<aside className="absolute right-3 top-[170px] sm:top-[180px] z-10 max-w-[160px] rounded-xl bg-black/70 p-3 text-[11px] border border-white/15">
      <div className="font-semibold">{tr('Collection limitée','Limited collection')}</div>
      <div className="text-lg font-serif text-amber-100">1 000 000</div>
      <div className="mt-1 text-white/75">{status==='loading'?tr('Chargement…','Loading…'):status==='error'?tr('Inventaire indisponible','Inventory unavailable'):tr('Cadenas achetés affichés : ','Purchased locks displayed: ')+locks.length}</div>
      {limited&&<div className="mt-1 text-white/65">{tr('Recherchez un autre numéro.','Search for more numbers.')}</div>}
      <label className="flex gap-2 items-center mt-2"><input type="checkbox" checked={demo} onChange={e=>setDemo(e.target.checked)}/>{tr('Décor virtuel','Virtual scenery')}</label>
    </aside>}
    {mode==='walk'&&<div className="absolute left-3 bottom-20 sm:bottom-16 z-20 grid grid-cols-3 gap-1 touch-none" aria-label={tr('Déplacements','Movement')}>
      <span/><button className={pill} aria-label={tr('Avancer','Forward')} {...control(0,-1)}><ArrowUp size={18}/></button><span/>
      <button className={pill} aria-label={tr('Gauche','Left')} {...control(-1,0)}><ChevronLeft size={18}/></button>
      <button className={pill} aria-label={tr('Reculer','Back')} {...control(0,1)}><ArrowDown size={18}/></button>
      <button className={pill} aria-label={tr('Droite','Right')} {...control(1,0)}><ChevronRight size={18}/></button>
    </div>}
    <div className="absolute bottom-3 inset-x-3 z-20 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
      <div className="max-w-xl rounded-lg bg-black/75 px-3 py-2 text-[10px] sm:text-xs text-white/80">
        <div>{mode==='photo'?tr('Choisissez un modèle ou explorez le pont en 3D.','Choose a design or explore the 3D bridge.'):tr('Glissez pour regarder · Pincez pour zoomer · Touchez un cadenas acheté','Drag to look · Pinch to zoom · Tap a purchased lock')}</div>
        {demo&&mode!=='photo'&&<div className="mt-1 text-amber-100">{tr('Cadenas et ballons décoratifs : illustration, non vendus.','Decorative locks and balloons: illustrative, not sold.')}</div>}
      </div>
      <button className={pill+' flex items-center justify-center gap-2'} onClick={()=>router.push(route('/ar-view'))}><Smartphone size={15}/>{tr('Réalité augmentée','AR view')}</button>
    </div>
    {product&&<section role="dialog" aria-label={tr('Personnaliser un cadenas','Customize a lock')} className="absolute z-40 inset-x-3 bottom-3 sm:bottom-16 sm:left-auto sm:right-5 sm:w-96 rounded-2xl bg-[#181a18] border border-white/15 shadow-xl p-4 max-h-[80dvh] overflow-y-auto">
     <button className="absolute right-3 top-3 p-2 text-white/70" aria-label={tr('Fermer','Close')} onClick={()=>setProduct(null)}><X size={18}/></button>
     <img src={skinImage(product.skin)} alt={product.skin} className="h-32 w-32 mx-auto rounded-xl bg-white object-contain"/>
     <h2 className="mt-3 text-xl font-serif">{tr('Votre cadenas LoveLockParis','Your LoveLockParis lock')}</h2>
     <p className="text-amber-100 text-xl mt-1">${(ZONE_PRICES[product.zone]+SKIN_PRICES[product.skin]).toFixed(2)}</p>
     <p className="mt-1 text-xs text-white/60">{tr('Avant les options de personnalisation.','Before optional personalization.')}</p>
     <div className="grid grid-cols-4 gap-2 mt-3">{SKINS.map(s=><button key={s} aria-pressed={s===product.skin} onClick={()=>setProduct(p=>p?{...p,skin:s}:p)} className={'rounded-lg border p-1 text-[10px] '+(s===product.skin?'border-amber-300':'border-white/20')}><img src={skinImage(s)} alt="" className="w-full aspect-square object-contain rounded bg-white"/>{s}</button>)}</div>
     <label className="block mt-3 text-xs">{tr('Emplacement','Location')}<select className="block w-full mt-1 rounded bg-[#292929] p-2" value={product.zone} onChange={e=>setProduct(p=>p?{...p,zone:e.target.value as Zone}:p)}>{ZONES.map((z,i)=><option key={z} value={z}>{(fr?['Classique','Vue Tour Eiffel','Ballon dans le ciel']:['Classic','Eiffel Tower view','Sky balloon'])[i]}</option>)}</select></label>
     <button className="w-full mt-4 rounded-full bg-[#a62249] py-3 text-sm font-semibold" onClick={()=>router.push(route('/purchase')+'?zone='+product.zone+'&skin='+product.skin)}>{tr('Personnaliser et choisir mon numéro','Customize and choose my number')}</button>
    </section>}
    {selected&&<section role="dialog" aria-label={tr('Détails du cadenas','Lock details')} className="absolute z-30 inset-x-3 bottom-3 sm:bottom-16 sm:left-auto sm:right-5 sm:w-80 rounded-2xl bg-[#181a18] border border-white/15 shadow-xl p-5">
      <button className="absolute right-3 top-3 p-2 text-white/70" aria-label={tr('Fermer','Close')} onClick={()=>setSelected(null)}><X size={18}/></button>
      <img src={skinImage(selected.skin)} alt={selected.skin} className="h-24 w-24 object-contain rounded-xl bg-white"/><p className="mt-2 text-xs text-amber-100">{tr('Cadenas acheté','Purchased lock')}</p>
      <h2 className="text-2xl font-serif mt-1">#{selected.id}</h2>
      <p className="mt-2 text-sm text-white/75">{selected.skin} · {selected.zone==='Sky_Balloon'?tr('Ballon','Balloon'):selected.zone==='Premium_Eiffel'?tr('Vue Tour Eiffel','Eiffel view'):tr('Classique','Standard')}</p>
      <p className="mt-3 whitespace-pre-wrap break-words max-h-32 overflow-auto text-sm">{selected.story||tr('Souvenir privé ou non renseigné.','Private or unpublished memory.')}</p>
      <button className={pill+' mt-4'} onClick={()=>router.push(route('/marketplace'))}>{tr('Marketplace','Marketplace')}</button>
    </section>}
  </main>;
}
