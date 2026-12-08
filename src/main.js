import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import './style.css';

const $ = id => document.getElementById(id);
const canvas = $('game');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.7));
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
const scene = new THREE.Scene();
scene.background = new THREE.Color('#a7e5f7');
scene.fog = new THREE.Fog('#b9eaf6', 60, 155);
const camera = new THREE.PerspectiveCamera(45, innerWidth / innerHeight, .1, 250);
const hemi = new THREE.HemisphereLight(0xffffff, 0x8cb3d5, 2.2); scene.add(hemi);
const sun = new THREE.DirectionalLight(0xffffff, 2.5); sun.position.set(-18, 35, 20); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, {left:-30,right:30,top:35,bottom:-35,near:1,far:100}); sun.shadow.bias=-.0004; scene.add(sun); scene.add(sun.target);
const mat = (color, extra={}) => new THREE.MeshStandardMaterial({color, roughness:.7, ...extra});
const pink=mat('#f6519e'), hotPink=mat('#ef3c8f'), palePink=mat('#ffadd1'), blue=mat('#52c9e8'), deepBlue=mat('#36a9dc'), yellow=mat('#ffd759'), white=mat('#ffffff'), purple=mat('#9c82e4');
function box(w,h,d,material,x,y,z, radius=0){
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w,h,d),material); mesh.position.set(x,y,z); mesh.castShadow=true; mesh.receiveShadow=true; scene.add(mesh); return mesh;
}
function cylinder(r1,r2,h,material,x,y,z,segments=32){const m=new THREE.Mesh(new THREE.CylinderGeometry(r1,r2,h,segments),material);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;scene.add(m);return m}
// Clouds form a soft, low horizon under the floating course.
const cloudMat=mat('#ffffff');
function cloud(x,y,z,s=1){const g=new THREE.Group(); for(const [a,b,c,r] of [[0,0,0,1],[-.9,-.15,0,.7],[.9,-.2,0,.75],[.35,.35,0,.75]]){const m=new THREE.Mesh(new THREE.SphereGeometry(r,12,8),cloudMat);m.position.set(a,b,c);g.add(m)}g.position.set(x,y,z);g.scale.setScalar(s);scene.add(g)}
for(let i=0;i<42;i++){const side=i%2?1:-1;cloud(side*(10+(i*13%29)), -5+(i%4)*2, 20-i*2.9, 1.5+(i%3)*.5)}
// Each platform has its own collision surface; gaps are real and must be jumped.
const platforms=[{z:5,d:14},{z:-10,d:12},{z:-24,d:12},{z:-39,d:14},{z:-56,d:16}];
platforms.forEach((p,i)=>{
  box(10,.8,p.d, i%2?deepBlue:blue,0,-.42,p.z);
  box(9.75,.12,p.d-.15,i%2?mat('#8eddf0'):mat('#a1e8f1'),0,.04,p.z);
  // Subtle runway tiles make speed and movement easier to read.
  for(let z=p.z-p.d/2+1;z<p.z+p.d/2;z+=2){box(9.65,.025,.045,white,0,.115,z)}
  for(const x of [-4.85,4.85]){box(.24,.3,p.d,pink,x,.18,p.z);box(.12,.08,p.d,yellow,x,.37,p.z)}
  // Candy stripe fascia on the front edges.
  for(let x=-4.5;x<5;x+=1){box(.48,.18,.06,i%2?yellow:palePink,x,-.05,p.z+p.d/2+.02)}
});
// Starting grid and finish line.
for(let x=-4;x<=4;x+=2) box(1,.025,.38,white,x,.13,8);
for(let x=-4.5;x<5;x+=1) for(let z=-61;z<-59;z+=1) box(1,.03,1,((Math.round(x+4.5)+Math.round(z+61))%2)?white:purple,x,.13,z);
// Arrow decals on the runway.
function arrow(x,z){const shape=new THREE.Shape();shape.moveTo(-.45,.3);shape.lineTo(0,-.3);shape.lineTo(.45,.3);shape.lineTo(.22,.3);shape.lineTo(0,.02);shape.lineTo(-.22,.3);shape.closePath();const m=new THREE.Mesh(new THREE.ShapeGeometry(shape),new THREE.MeshBasicMaterial({color:'#fff4ff',side:THREE.DoubleSide}));m.rotation.x=-Math.PI/2;m.position.set(x,.14,z);scene.add(m)}
for(let z=3;z>-57;z-=5) if(platforms.some(p=>Math.abs(z-p.z)<p.d/2-.5)) for(let x of [-3.4,3.4]) arrow(x,z);
// Real Fall Guys pack models: banners, gates, bumpers, balloons and spinning hubs.
const loader=new GLTFLoader(); const cache=new Map();
function asset(name,x,y,z,scale=1,rotation=0,parent=scene){
  if(!cache.has(name)) cache.set(name,new Promise((resolve,reject)=>loader.load(`${import.meta.env.BASE_URL}assets/fall-guys/${name}.glb`,g=>resolve(g.scene),undefined,reject)));
  const holder=new THREE.Group();holder.position.set(x,y,z);holder.rotation.y=rotation;holder.scale.setScalar(scale);parent.add(holder);
  cache.get(name).then(model=>{const clone=model.clone();clone.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true}});holder.add(clone)}).catch(err=>console.warn(`Could not load ${name}`,err)); return holder;
}
asset('hot-hair-balloon-01',-12,3,-7,1.05);asset('hot-hair-ballon-02',12,5,-25,1.2);asset('hot-hair-balloon-03',-14,4,-52,1.1);
asset('blue-tower',-7,-1,-18,1);asset('tower-purple',7,-1,-45,.75);
for(const z of [10,-4,-16,-30,-46,-63]){asset('flag-01-2',-5,.4,z,2.5);asset('flag-02-2',5,.4,z,2.5,Math.PI)}
for(const [x,z] of [[-3,-20],[0,-23],[3,-20],[-2,-27],[2,-27]]) asset('bumper',x,.14,z,2.4);
asset('gate-01',-3.1,.15,-34,1.3);asset('gate-02',3.1,.15,-34,1.3);
asset('yellow-sign',-5.8,0,2,2.6,Math.PI/2);asset('pink-sign',5.8,0,-49,2.6,-Math.PI/2);
// Finish arch.
box(.65,5,.7,pink,-4,2.5,-62);box(.65,5,.7,pink,4,2.5,-62);box(8.6,1.15,.75,pink,0,5,-62);box(8.6,.15,.8,yellow,0,5.65,-62);
function label(text, w=1024,h=256){let c=document.createElement('canvas');c.width=w;c.height=h;let ctx=c.getContext('2d');ctx.fillStyle='#f44896';ctx.fillRect(0,0,w,h);ctx.textAlign='center';ctx.textBaseline='middle';ctx.lineWidth=13;ctx.strokeStyle='#b92070';ctx.font='900 150px sans-serif';ctx.strokeText(text,w/2,h/2);ctx.fillStyle='white';ctx.fillText(text,w/2,h/2);let tex=new THREE.CanvasTexture(c);tex.colorSpace=THREE.SRGBColorSpace;return tex}
const finishSign=new THREE.Mesh(new THREE.PlaneGeometry(6.5,.9),new THREE.MeshBasicMaterial({map:label('FINISH!'),side:THREE.DoubleSide}));finishSign.position.set(0,5,-61.59);scene.add(finishSign);
// Rotating sweeper bars are both visible and physical obstacles.
const sweepers=[];
for(const [z,speed] of [[-10,1.2],[-39,-1.5]]){
 const group=new THREE.Group();group.position.set(0,.18,z);scene.add(group);
 const bar=new THREE.Mesh(new THREE.BoxGeometry(8,.42,.42),pink);bar.position.y=.53;bar.castShadow=true;group.add(bar);
 for(const x of [-3.3,-1.6,1.6,3.3]){const stripe=new THREE.Mesh(new THREE.BoxGeometry(.35,.44,.44),yellow);stripe.position.set(x,.53,0);group.add(stripe)}
 asset('rotating-spinner-01',0,0,0,1.5,0,group);sweepers.push({group,z,speed});
}
// Friendly bean racer, built from simple geometry so it is readable on every screen.
const player=new THREE.Group();scene.add(player);
const bodyMat=mat('#f94591'), faceMat=mat('#fff1dc'), eyeMat=mat('#25223b');
const profile=[];for(let i=0;i<=20;i++){const y=i/20*1.7;let r=.48;if(y<.28)r=.48*Math.sqrt(Math.max(0,1-Math.pow((.28-y)/.28,2)));if(y>1.2)r=.48*Math.sqrt(Math.max(0,1-Math.pow((y-1.2)/.5,2)));profile.push(new THREE.Vector2(r,y))}
const body=new THREE.Mesh(new THREE.LatheGeometry(profile,32),bodyMat);body.castShadow=true;player.add(body);
const face=new THREE.Mesh(new THREE.SphereGeometry(.36,24,16),faceMat);face.scale.set(1,.72,.22);face.position.set(0,1.12,-.445);player.add(face);
for(const x of [-.12,.12]){const eye=new THREE.Mesh(new THREE.SphereGeometry(.055,12,8),eyeMat);eye.scale.set(.75,1.5,.6);eye.position.set(x,1.12,-.525);player.add(eye)}
const arms=[];for(const side of [-1,1]){let arm=new THREE.Mesh(new THREE.CapsuleGeometry(.13,.38,4,12),bodyMat);arm.position.set(side*.53,.85,0);arm.rotation.z=side*-.6;arm.castShadow=true;player.add(arm);arms.push(arm)}
const feet=[];for(const side of [-1,1]){let foot=new THREE.Mesh(new THREE.SphereGeometry(.19,16,10),bodyMat);foot.scale.set(.9,.6,1.35);foot.position.set(side*.23,.1,-.05);foot.castShadow=true;player.add(foot);feet.push(foot)}
let state='intro', elapsed=0, bestProgress=0, checkpoint=false, vy=0, grounded=true, vx=0,vz=0, jumpQueued=false, invulnerable=0, muted=false, audio;
const keys=new Set();const stick={x:0,y:0}; let toastTimer;
function showToast(text){$('toast').textContent=text;$('toast').classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').classList.remove('show'),2100)}
function beep(freq=500,duration=.1){if(muted)return;try{audio ||= new (window.AudioContext||window.webkitAudioContext)();const osc=audio.createOscillator(),gain=audio.createGain();osc.type='sine';osc.frequency.value=freq;gain.gain.setValueAtTime(.05,audio.currentTime);gain.gain.exponentialRampToValueAtTime(.001,audio.currentTime+duration);osc.connect(gain);gain.connect(audio.destination);osc.start();osc.stop(audio.currentTime+duration)}catch{}}
function resetPlayer(){player.position.set(0,.15,checkpoint?-22:8);vx=0;vz=0;vy=0;grounded=true;invulnerable=1.2}
function start(){stick.x=stick.y=0;pointer=null;knob.style.transform='';jumpQueued=false;state='playing';elapsed=0;bestProgress=0;checkpoint=false;resetPlayer();$('intro').classList.add('hidden');$('finish').classList.add('hidden');$('mobile-controls').classList.remove('inactive');showToast('RACE TO THE FINISH!');beep(600,.15)}
function restart(){start()}
$('start').addEventListener('click',start);$('again').addEventListener('click',start);$('restart').addEventListener('click',restart);
$('sound').addEventListener('click',()=>{muted=!muted;$('sound').textContent=muted?'♪':'♫';$('sound').style.opacity=muted?'.5':'1';$('sound').setAttribute('aria-label',muted?'Turn sound on':'Turn sound off');if(!muted)beep()});
window.addEventListener('keydown',e=>{if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space'].includes(e.code))e.preventDefault();keys.add(e.code);if(e.code==='Space'&&!e.repeat){if(state==='intro')start();else jumpQueued=true}});window.addEventListener('keyup',e=>keys.delete(e.code));window.addEventListener('blur',()=>{keys.clear();stick.x=stick.y=0;pointer=null;knob.style.transform=''});
const joystick=$('joystick'), knob=$('joystick-inner');let pointer=null;
function updateStick(e){const r=joystick.getBoundingClientRect(),dx=e.clientX-(r.left+r.width/2),dy=e.clientY-(r.top+r.height/2),max=r.width*.32,dist=Math.hypot(dx,dy),f=dist>max?max/dist:1;stick.x=dx*f/max;stick.y=dy*f/max;knob.style.transform=`translate(${dx*f}px, ${dy*f}px)`}
joystick.addEventListener('pointerdown',e=>{e.preventDefault();if(pointer!==null)return;pointer=e.pointerId;joystick.setPointerCapture(pointer);updateStick(e)});joystick.addEventListener('pointermove',e=>{if(e.pointerId===pointer)updateStick(e)});function releaseStick(e){if(e.pointerId!==pointer)return;pointer=null;stick.x=stick.y=0;knob.style.transform=''}joystick.addEventListener('pointerup',releaseStick);joystick.addEventListener('pointercancel',releaseStick);joystick.addEventListener('lostpointercapture',releaseStick);$('jump').addEventListener('pointerdown',e=>{e.preventDefault();jumpQueued=true});
function formatTime(t){const m=Math.floor(t/60).toString().padStart(2,'0'),s=Math.floor(t%60).toString().padStart(2,'0'),cs=Math.floor((t%1)*100).toString().padStart(2,'0');return `${m}:${s}.${cs}`}
function finish(){state='finished';$('final-time').textContent=formatTime(elapsed);$('finish').classList.remove('hidden');$('mobile-controls').classList.add('inactive');beep(880,.4)}
resetPlayer();$('mobile-controls').classList.add('inactive');
const clock=new THREE.Clock();let anim=0;
function frame(){requestAnimationFrame(frame);const dt=Math.min(clock.getDelta(),.035);anim+=dt;
 for(const s of sweepers)s.group.rotation.y+=s.speed*dt;
 if(state==='playing'){
  elapsed+=dt;invulnerable=Math.max(0,invulnerable-dt);
  let ix=(keys.has('KeyD')||keys.has('ArrowRight')?1:0)-(keys.has('KeyA')||keys.has('ArrowLeft')?1:0)+stick.x;
  let iz=(keys.has('KeyS')||keys.has('ArrowDown')?1:0)-(keys.has('KeyW')||keys.has('ArrowUp')?1:0)+stick.y;
  const len=Math.hypot(ix,iz);if(len>1){ix/=len;iz/=len}const moving=Math.hypot(ix,iz)>.1;
  vx=THREE.MathUtils.damp(vx,ix*8,10,dt);vz=THREE.MathUtils.damp(vz,iz*8,10,dt);
  player.position.x+=vx*dt;player.position.z+=vz*dt;
  if(moving){const target=Math.atan2(-ix,-iz);let diff=Math.atan2(Math.sin(target-player.rotation.y),Math.cos(target-player.rotation.y));player.rotation.y+=diff*Math.min(1,dt*12)}
  if(jumpQueued&&grounded){vy=9.5;grounded=false;beep(550,.12)}jumpQueued=false;
  const oldY=player.position.y;vy-=23*dt;player.position.y+=vy*dt;grounded=false;
  for(const p of platforms){if(Math.abs(player.position.x)<5.05&&Math.abs(player.position.z-p.z)<p.d/2&&oldY>=.13&&player.position.y<=.15&&vy<=0){player.position.y=.15;vy=0;grounded=true;break}}
  if(player.position.y < -7){resetPlayer();showToast(checkpoint?'BACK TO THE CHECKPOINT!':'WHOOPS! TRY AGAIN');beep(180,.2)}
  if(!checkpoint&&player.position.z<-21&&player.position.y>=0){checkpoint=true;showToast('CHECKPOINT REACHED! ✦');beep(750,.2)}
  if(invulnerable<=0&&player.position.y<.85){for(const s of sweepers){const dx=player.position.x,dz=player.position.z-s.z, a=s.group.rotation.y;const along=dx*Math.cos(a)-dz*Math.sin(a),across=dx*Math.sin(a)+dz*Math.cos(a);if(Math.abs(along)<4.2&&Math.abs(across)<.48){vx=Math.sin(a)*9;vz=Math.cos(a)*9;vy=5;grounded=false;invulnerable=1;showToast('WATCH OUT!');beep(220,.15);break}}}
  if(player.position.z<-60&&player.position.y>=0&&Math.abs(player.position.x)<5)finish();
  bestProgress=Math.max(bestProgress,THREE.MathUtils.clamp((8-player.position.z)/68,0,1));$('progress-fill').style.width=`${bestProgress*100}%`;$('progress-text').textContent=`${Math.floor(bestProgress*100)}%`;
  const [main,frac]=formatTime(elapsed).split('.');$('timer').innerHTML=`${main}<span>.${frac}</span>`;
  const walk=moving&&grounded?Math.sin(anim*13):0;arms[0].rotation.x=walk*.45;arms[1].rotation.x=-walk*.45;feet[0].position.z=-.05+walk*.12;feet[1].position.z=-.05-walk*.12;body.scale.y=grounded?1+Math.abs(walk)*.025:1.08;
 }
 const mobile=innerWidth<700;let desired,look;
 if(state==='intro'){desired=new THREE.Vector3(mobile?10:13,12,24);look=new THREE.Vector3(0,0,-12)}else{desired=new THREE.Vector3(player.position.x*.35, mobile?10:9, player.position.z+(mobile?16:14));look=new THREE.Vector3(player.position.x*.3,1,player.position.z-7)}
 camera.position.lerp(desired,1-Math.exp(-dt*2.8));camera.lookAt(look);sun.position.set(player.position.x-18,35,player.position.z+20);sun.target.position.set(player.position.x,0,player.position.z-8);sun.target.updateMatrixWorld();renderer.render(scene,camera)
}
camera.position.set(13,12,24);frame();
window.addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio,1.7))});
