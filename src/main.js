import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import './style.css';

const $ = id => document.getElementById(id);
const renderer = new THREE.WebGLRenderer({canvas:$('game'), antialias:true, powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(devicePixelRatio,1.7)); renderer.setSize(innerWidth,innerHeight);
renderer.shadowMap.enabled=true; renderer.shadowMap.type=THREE.PCFSoftShadowMap; renderer.outputColorSpace=THREE.SRGBColorSpace;
const scene=new THREE.Scene();scene.background=new THREE.Color('#a7e5f7');scene.fog=new THREE.Fog('#b9eaf6',60,155);
const camera=new THREE.PerspectiveCamera(45,innerWidth/innerHeight,.1,250);
scene.add(new THREE.HemisphereLight(0xffffff,0x8cb3d5,2.2));
const sun=new THREE.DirectionalLight(0xffffff,2.5);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-30,right:30,top:35,bottom:-35,near:1,far:100});sun.shadow.bias=-.0004;scene.add(sun,sun.target);
const mat=(color,extra={})=>new THREE.MeshStandardMaterial({color,roughness:.7,...extra});
const pink=mat('#f6519e'), palePink=mat('#ffadd1'), blue=mat('#52c9e8'), deepBlue=mat('#36a9dc'), yellow=mat('#ffd759'), white=mat('#ffffff'), purple=mat('#9c82e4'), floorA=mat('#a1e8f1'),floorB=mat('#8eddf0');
let course=new THREE.Group();scene.add(course);
function box(w,h,d,material,x,y,z,parent=course){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),material);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m}
const cloudMat=mat('#ffffff');
function cloud(x,y,z,s=1){const g=new THREE.Group();for(const [a,b,c,r] of [[0,0,0,1],[-.9,-.15,0,.7],[.9,-.2,0,.75],[.35,.35,0,.75]]){const m=new THREE.Mesh(new THREE.SphereGeometry(r,12,8),cloudMat);m.position.set(a,b,c);g.add(m)}g.position.set(x,y,z);g.scale.setScalar(s);scene.add(g)}
for(let i=0;i<42;i++){const side=i%2?1:-1;cloud(side*(10+(i*13%29)),-5+(i%4)*2,20-i*2.9,1.5+(i%3)*.5)}
const loader=new GLTFLoader(),cache=new Map();
function asset(name,x,y,z,scale=1,rotation=0,parent=course){
 if(!cache.has(name))cache.set(name,new Promise((resolve,reject)=>loader.load(`${import.meta.env.BASE_URL}assets/fall-guys/${name}.glb`,g=>resolve(g.scene),undefined,reject)));
 const holder=new THREE.Group();holder.position.set(x,y,z);holder.rotation.y=rotation;holder.scale.setScalar(scale);parent.add(holder);
 cache.get(name).then(model=>{const clone=model.clone();clone.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true}});holder.add(clone)}).catch(err=>console.warn(`Could not load ${name}`,err));return holder;
}
// Successive rounds have narrower platforms, larger gaps and more/faster sweepers.
const levels=[
 {name:'Sky High Run',difficulty:'EASY',width:10,platforms:[{z:5,d:14},{z:-10,d:12},{z:-24,d:12},{z:-39,d:14},{z:-56,d:16}],sweepers:[[-10,1.2],[-39,-1.5]],bumpers:[[-3,-20],[0,-23],[3,-20],[-2,-27],[2,-27]],checkpoint:-22,finish:-60},
 {name:'Bumper Boulevard',difficulty:'MEDIUM',width:9,platforms:[{z:5,d:14},{z:-11,d:12},{z:-26,d:12},{z:-42,d:14},{z:-60,d:16}],sweepers:[[-11,1.7],[-26,-1.8],[-42,1.9]],bumpers:[[-2.7,-7],[2.7,-7],[-2.3,-23],[2.3,-23],[0,-30],[-2,-38],[2,-38]],checkpoint:-25,finish:-64},
 {name:'Chaos Crossing',difficulty:'HARD',width:8,platforms:[{z:5,d:14},{z:-11,d:12},{z:-26,d:12},{z:-43,d:14},{z:-62,d:16}],sweepers:[[-11,2.2],[-26,-2.3],[-43,2.5],[-58,-2.1]],bumpers:[[-2,-7],[2,-7],[0,-15],[-2.4,-22],[2.4,-22],[-2,-39],[2,-39],[0,-47],[-2,-54],[2,-54]],checkpoint:-25,finish:-66}
];
let levelIndex=0,sweepers=[],bumpers=[];
function label(text){const c=document.createElement('canvas');c.width=1024;c.height=256;const ctx=c.getContext('2d');ctx.fillStyle='#f44896';ctx.fillRect(0,0,1024,256);ctx.textAlign='center';ctx.textBaseline='middle';ctx.lineWidth=13;ctx.strokeStyle='#b92070';ctx.font='900 150px sans-serif';ctx.strokeText(text,512,128);ctx.fillStyle='white';ctx.fillText(text,512,128);const tex=new THREE.CanvasTexture(c);tex.colorSpace=THREE.SRGBColorSpace;return tex}
const signMaterial=new THREE.MeshBasicMaterial({map:label('FINISH!'),side:THREE.DoubleSide});
function buildCourse(){
 scene.remove(course);course=new THREE.Group();scene.add(course);sweepers=[];bumpers=[];
 const level=levels[levelIndex],w=level.width;
 level.platforms.forEach((p,i)=>{
  box(w,.8,p.d,i%2?deepBlue:blue,0,-.42,p.z);box(w-.25,.12,p.d-.15,i%2?floorB:floorA,0,.04,p.z);
  for(let z=p.z-p.d/2+1;z<p.z+p.d/2;z+=2)box(w-.35,.025,.045,white,0,.115,z);
  for(const x of [-w/2+.15,w/2-.15]){box(.24,.3,p.d,pink,x,.18,p.z);box(.12,.08,p.d,yellow,x,.37,p.z)}
  for(let x=-w/2+.5;x<w/2;x+=1)box(.48,.18,.06,i%2?yellow:palePink,x,-.05,p.z+p.d/2+.02);
 });
 for(let x=-w/2+.5;x<w/2;x+=1)for(let z=level.finish-1;z<level.finish+1;z++)box(1,.03,1,(Math.round(x+w/2-.5)+Math.round(z-level.finish+1))%2?white:purple,x,.13,z);
 for(let x=-w/2+1;x<w/2;x+=2)box(1,.025,.38,white,x,.13,8);
 asset('hot-hair-balloon-01',-12,3,-7,1.05);asset('hot-hair-ballon-02',12,5,-25,1.2);asset('hot-hair-balloon-03',-14,4,-52,1.1);asset('blue-tower',-7,-1,-18,1);asset('tower-purple',7,-1,-45,.75);
 for(const p of level.platforms){asset('flag-01-2',-w/2,.4,p.z+p.d/2-.5,2);asset('flag-02-2',w/2,.4,p.z+p.d/2-.5,2,Math.PI)}
 for(const [x,z] of level.bumpers){asset('bumper',x,.14,z,2.4);bumpers.push({x,z,r:.52})}
 asset('gate-01',-w/2+1,.15,level.checkpoint-9,1.15);asset('gate-02',w/2-1,.15,level.checkpoint-9,1.15);
 const archZ=level.finish-2;box(.65,5,.7,pink,-w/2+.8,2.5,archZ);box(.65,5,.7,pink,w/2-.8,2.5,archZ);box(w-1,1.15,.75,pink,0,5,archZ);box(w-1,.15,.8,yellow,0,5.65,archZ);
 const sign=new THREE.Mesh(new THREE.PlaneGeometry(w-2,.9),signMaterial);sign.position.set(0,5,archZ+.41);course.add(sign);
 for(const [z,speed] of level.sweepers){const group=new THREE.Group();group.position.set(0,.18,z);course.add(group);const bar=new THREE.Mesh(new THREE.BoxGeometry(w-.6,.42,.42),pink);bar.position.y=.53;bar.castShadow=true;group.add(bar);for(let x=-w/2+1;x<w/2;x+=1.7){const stripe=new THREE.Mesh(new THREE.BoxGeometry(.35,.44,.44),yellow);stripe.position.set(x,.53,0);group.add(stripe)}asset('rotating-spinner-01',0,0,0,1.5,0,group);sweepers.push({group,z,speed,half:(w-.6)/2})}
 $('level-name').textContent=level.name;$('round-name').textContent=level.name.toUpperCase();$('round-number').textContent=`ROUND 0${levelIndex+1} / 03`;
}
const faceMat=mat('#fff1dc'),eyeMat=mat('#25223b');
const profile=[];for(let i=0;i<=20;i++){const y=i/20*1.7;let r=.48;if(y<.28)r=.48*Math.sqrt(Math.max(0,1-((.28-y)/.28)**2));if(y>1.2)r=.48*Math.sqrt(Math.max(0,1-((y-1.2)/.5)**2));profile.push(new THREE.Vector2(r,y))}
const bodyGeo=new THREE.LatheGeometry(profile,32);
function makeBean(color){const group=new THREE.Group(),bodyMat=mat(color),body=new THREE.Mesh(bodyGeo,bodyMat);body.castShadow=true;group.add(body);
 const face=new THREE.Mesh(new THREE.SphereGeometry(.36,24,16),faceMat);face.scale.set(1,.72,.22);face.position.set(0,1.12,-.445);group.add(face);
 for(const x of [-.12,.12]){const eye=new THREE.Mesh(new THREE.SphereGeometry(.055,12,8),eyeMat);eye.scale.set(.75,1.5,.6);eye.position.set(x,1.12,-.525);group.add(eye)}
 const arms=[],feet=[];for(const side of [-1,1]){const arm=new THREE.Mesh(new THREE.CapsuleGeometry(.13,.38,4,12),bodyMat);arm.position.set(side*.53,.85,0);arm.rotation.z=side*-.6;arm.castShadow=true;group.add(arm);arms.push(arm);const foot=new THREE.Mesh(new THREE.SphereGeometry(.19,16,10),bodyMat);foot.scale.set(.9,.6,1.35);foot.position.set(side*.23,.1,-.05);foot.castShadow=true;group.add(foot);feet.push(foot)}scene.add(group);return {group,body,arms,feet,vx:0,vz:0,vy:0,grounded:true,invulnerable:0,checkpoint:false,finished:false};}
const player=makeBean('#f94591');const bots=['#8060d8','#ffbe3e','#4fc7ae','#f08b4b'].map((c,i)=>({...makeBean(c),color:c,lane:[-2.6,-1.3,1.3,2.6][i],speed:5.2+i*.28,phase:i*1.7}));
let state='intro',elapsed=0,bestProgress=0,jumpQueued=false,muted=false,audio;const keys=new Set(),stick={x:0,y:0};let toastTimer,pointer=null;
const joystick=$('joystick'),knob=$('joystick-inner');
function showToast(text){$('toast').textContent=text;$('toast').classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').classList.remove('show'),2100)}
function beep(freq=500,duration=.1){if(muted)return;try{audio ||= new(window.AudioContext||window.webkitAudioContext)();const osc=audio.createOscillator(),gain=audio.createGain();osc.type='sine';osc.frequency.value=freq;gain.gain.setValueAtTime(.05,audio.currentTime);gain.gain.exponentialRampToValueAtTime(.001,audio.currentTime+duration);osc.connect(gain);gain.connect(audio.destination);osc.start();osc.stop(audio.currentTime+duration)}catch{}}
function resetRacer(r,x=0){r.group.position.set(x,.15,r.checkpoint?levels[levelIndex].checkpoint:8);r.group.rotation.y=0;r.vx=0;r.vz=0;r.vy=0;r.grounded=true;r.invulnerable=1.2}
function startRound(){stick.x=stick.y=0;pointer=null;knob.style.transform='';jumpQueued=false;keys.clear();state='playing';elapsed=0;bestProgress=0;player.checkpoint=false;player.finished=false;buildCourse();resetRacer(player);bots.forEach(b=>{b.checkpoint=false;b.finished=false;resetRacer(b,b.lane)});$('intro').classList.add('hidden');$('finish').classList.add('hidden');$('mobile-controls').classList.remove('inactive');showToast(`ROUND ${levelIndex+1}: ${levels[levelIndex].difficulty} · RACE THE BOTS!`);beep(600,.15)}
$('start').addEventListener('click',()=>{levelIndex=0;startRound()});$('restart').addEventListener('click',startRound);$('again').addEventListener('click',()=>{levelIndex=levelIndex<levels.length-1?levelIndex+1:0;startRound()});
$('sound').addEventListener('click',()=>{muted=!muted;$('sound').textContent=muted?'♪':'♫';$('sound').style.opacity=muted?'.5':'1';$('sound').setAttribute('aria-label',muted?'Turn sound on':'Turn sound off');if(!muted)beep()});
window.addEventListener('keydown',e=>{if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space'].includes(e.code))e.preventDefault();keys.add(e.code);if(e.code==='Space'&&!e.repeat){if(state==='intro'){levelIndex=0;startRound()}else jumpQueued=true}});window.addEventListener('keyup',e=>keys.delete(e.code));window.addEventListener('blur',()=>{keys.clear();stick.x=stick.y=0;pointer=null;knob.style.transform=''});
function updateStick(e){const r=joystick.getBoundingClientRect(),dx=e.clientX-(r.left+r.width/2),dy=e.clientY-(r.top+r.height/2),max=r.width*.32,dist=Math.hypot(dx,dy),f=dist>max?max/dist:1;stick.x=dx*f/max;stick.y=dy*f/max;knob.style.transform=`translate(${dx*f}px, ${dy*f}px)`}
joystick.addEventListener('pointerdown',e=>{e.preventDefault();if(pointer!==null)return;pointer=e.pointerId;joystick.setPointerCapture(pointer);updateStick(e)});joystick.addEventListener('pointermove',e=>{if(e.pointerId===pointer)updateStick(e)});function releaseStick(e){if(e.pointerId!==pointer)return;pointer=null;stick.x=stick.y=0;knob.style.transform=''}joystick.addEventListener('pointerup',releaseStick);joystick.addEventListener('pointercancel',releaseStick);joystick.addEventListener('lostpointercapture',releaseStick);$('jump').addEventListener('pointerdown',e=>{e.preventDefault();jumpQueued=true});
function formatTime(t){return `${Math.floor(t/60).toString().padStart(2,'0')}:${Math.floor(t%60).toString().padStart(2,'0')}.${Math.floor((t%1)*100).toString().padStart(2,'0')}`}
function rank(){return 1+bots.filter(b=>b.finished||b.group.position.z<player.group.position.z).length}
function finish(){state='finished';const place=rank(),last=levelIndex===levels.length-1;$('final-time').textContent=formatTime(elapsed);$('finish-eyebrow').textContent=`ROUND ${levelIndex+1} COMPLETE · PLACE ${place} OF 5`;$('finish-title').innerHTML=last?'ALL ROUNDS<br><em>COMPLETE!</em>':'FANTASTIC<br><em>FINISH!</em>';$('finish-message').textContent=last?'You conquered all three courses!':`Next up: ${levels[levelIndex+1].name} (${levels[levelIndex+1].difficulty.toLowerCase()}).`;$('again').innerHTML=last?'PLAY AGAIN <span>➜</span>':'NEXT ROUND <span>➜</span>';$('finish').classList.remove('hidden');$('mobile-controls').classList.add('inactive');beep(880,.4)}
function floorUnder(x,z){const level=levels[levelIndex];return Math.abs(x)<level.width/2+.05&&level.platforms.some(p=>Math.abs(z-p.z)<p.d/2)}
// All racers share gravity, gaps and obstacle knockback.
function physics(r,dt,isPlayer){const pos=r.group.position;r.invulnerable=Math.max(0,r.invulnerable-dt);pos.x+=r.vx*dt;pos.z+=r.vz*dt;const oldY=pos.y;r.vy-=23*dt;pos.y+=r.vy*dt;r.grounded=false;
 if(oldY>=.13&&pos.y<=.15&&r.vy<=0&&floorUnder(pos.x,pos.z)){pos.y=.15;r.vy=0;r.grounded=true}
 if(pos.y < -7){resetRacer(r,isPlayer?0:r.lane);if(isPlayer){showToast(r.checkpoint?'BACK TO THE CHECKPOINT!':'WHOOPS! TRY AGAIN');beep(180,.2)}return}
 const level=levels[levelIndex];if(!r.checkpoint&&pos.z<level.checkpoint&&r.grounded){r.checkpoint=true;if(isPlayer){showToast('CHECKPOINT REACHED! ✦');beep(750,.2)}}
 if(r.invulnerable<=0&&pos.y<.85){for(const s of sweepers){const dx=pos.x,dz=pos.z-s.z,a=s.group.rotation.y,along=dx*Math.cos(a)-dz*Math.sin(a),across=dx*Math.sin(a)+dz*Math.cos(a);if(Math.abs(along)<s.half+.3&&Math.abs(across)<.48){const side=across<0?-1:1;r.vx=Math.sin(a)*9*side;r.vz=Math.cos(a)*9*side;r.vy=5;r.grounded=false;r.invulnerable=1;if(isPlayer){showToast('WATCH OUT!');beep(220,.15)}break}}
  if(r.invulnerable<=0)for(const b of bumpers){const dx=pos.x-b.x,dz=pos.z-b.z,dist=Math.hypot(dx,dz);if(dist<b.r+.4){const nx=dist?dx/dist:1,nz=dist?dz/dist:0;pos.x=b.x+nx*(b.r+.4);pos.z=b.z+nz*(b.r+.4);r.vx=nx*7;r.vz=nz*7;r.vy=3.2;r.grounded=false;r.invulnerable=.7;if(isPlayer)beep(300,.1);break}}
 }
}
function animateBean(r,moving,t){const walk=moving&&r.grounded?Math.sin(t*13):0;r.arms[0].rotation.x=walk*.45;r.arms[1].rotation.x=-walk*.45;r.feet[0].position.z=-.05+walk*.12;r.feet[1].position.z=-.05-walk*.12;r.body.scale.y=r.grounded?1+Math.abs(walk)*.025:1.08}
function updateBot(b,dt,t){if(b.finished)return;const level=levels[levelIndex],pos=b.group.position;
 if(b.invulnerable<.65){const targetX=b.lane+Math.sin(t*.8+b.phase)*.35;b.vx=THREE.MathUtils.damp(b.vx,THREE.MathUtils.clamp((targetX-pos.x)*3,-2,2),5,dt);b.vz=THREE.MathUtils.damp(b.vz,-(b.speed+levelIndex*.3),5,dt)}
 // Jump before each edge and occasionally over a nearby sweeper or bumper.
 if(b.grounded){const p=level.platforms.find(p=>Math.abs(pos.z-p.z)<p.d/2&&Math.abs(pos.x)<level.width/2);const nearEdge=p&&pos.z-(p.z-p.d/2)<1.45;const nearObstacle=sweepers.some(s=>pos.z-s.z>0&&pos.z-s.z<1.4)||bumpers.some(o=>Math.abs(pos.x-o.x)<.9&&pos.z-o.z>0&&pos.z-o.z<1.3);if(nearEdge||nearObstacle){b.vy=9.5;b.grounded=false}}
 physics(b,dt,false);animateBean(b,true,t+b.phase);if(pos.z<level.finish&&pos.y>=0){b.finished=true;pos.z=level.finish-.7;b.vx=b.vz=0}
}
const map=$('map'),ctx=map.getContext('2d');
function drawMap(){const level=levels[levelIndex],w=map.width,h=map.height,start=12,end=level.finish-4,scale=(h-20)/(start-end);const y=z=>10+(start-z)*scale,x=v=>w/2+v*9;ctx.clearRect(0,0,w,h);for(const p of level.platforms){ctx.fillStyle='#8edbea';ctx.fillRect(x(-level.width/2),y(p.z+p.d/2),level.width*9,p.d*scale);ctx.strokeStyle='#fff';ctx.lineWidth=2;ctx.strokeRect(x(-level.width/2),y(p.z+p.d/2),level.width*9,p.d*scale)}ctx.fillStyle='#ffc94e';ctx.fillRect(x(-level.width/2),y(level.checkpoint),level.width*9,3);ctx.fillStyle='#7d62be';ctx.fillRect(x(-level.width/2),y(level.finish),level.width*9,4);ctx.strokeStyle='#f3529a';ctx.lineWidth=3;for(const s of sweepers){ctx.beginPath();ctx.moveTo(x(-s.half),y(s.z));ctx.lineTo(x(s.half),y(s.z));ctx.stroke()}for(const b of bots){ctx.fillStyle=b.color;ctx.beginPath();ctx.arc(x(b.group.position.x),y(Math.max(end,b.group.position.z)),5,0,Math.PI*2);ctx.fill();ctx.strokeStyle='white';ctx.lineWidth=1.5;ctx.stroke()}ctx.fillStyle='#f3378e';ctx.beginPath();ctx.arc(x(player.group.position.x),y(Math.max(end,player.group.position.z)),7,0,Math.PI*2);ctx.fill();ctx.strokeStyle='white';ctx.lineWidth=3;ctx.stroke();$('race-rank').textContent=`${rank()} / 5`}
buildCourse();resetRacer(player);bots.forEach(b=>resetRacer(b,b.lane));$('mobile-controls').classList.add('inactive');
const clock=new THREE.Clock();let anim=0;
function frame(){requestAnimationFrame(frame);const dt=Math.min(clock.getDelta(),.035);anim+=dt;for(const s of sweepers)s.group.rotation.y+=s.speed*dt;
 if(state==='playing'){
  elapsed+=dt;let ix=(keys.has('KeyD')||keys.has('ArrowRight')?1:0)-(keys.has('KeyA')||keys.has('ArrowLeft')?1:0)+stick.x,iz=(keys.has('KeyS')||keys.has('ArrowDown')?1:0)-(keys.has('KeyW')||keys.has('ArrowUp')?1:0)+stick.y;const len=Math.hypot(ix,iz);if(len>1){ix/=len;iz/=len}const moving=Math.hypot(ix,iz)>.1;
  if(player.invulnerable<.65){player.vx=THREE.MathUtils.damp(player.vx,ix*8,10,dt);player.vz=THREE.MathUtils.damp(player.vz,iz*8,10,dt)}
  if(moving){const target=Math.atan2(-ix,-iz),diff=Math.atan2(Math.sin(target-player.group.rotation.y),Math.cos(target-player.group.rotation.y));player.group.rotation.y+=diff*Math.min(1,dt*12)}
  if(jumpQueued&&player.grounded){player.vy=9.5;player.grounded=false;beep(550,.12)}jumpQueued=false;physics(player,dt,true);animateBean(player,moving,anim);bots.forEach(b=>updateBot(b,dt,anim));
  const pos=player.group.position,level=levels[levelIndex];bestProgress=Math.max(bestProgress,THREE.MathUtils.clamp((8-pos.z)/(8-level.finish),0,1));$('progress-fill').style.width=`${bestProgress*100}%`;$('progress-text').textContent=`${Math.floor(bestProgress*100)}%`;const [main,frac]=formatTime(elapsed).split('.');$('timer').innerHTML=`${main}<span>.${frac}</span>`;
  if(pos.z<level.finish&&pos.y>=0&&Math.abs(pos.x)<level.width/2)finish();
 }
 drawMap();const mobile=innerWidth<700;let desired,look;const pos=player.group.position;
 if(state==='intro'){desired=new THREE.Vector3(mobile?10:13,12,24);look=new THREE.Vector3(0,0,-12)}else{desired=new THREE.Vector3(pos.x*.35,mobile?10:9,pos.z+(mobile?16:14));look=new THREE.Vector3(pos.x*.3,1,pos.z-7)}
 camera.position.lerp(desired,1-Math.exp(-dt*2.8));camera.lookAt(look);sun.position.set(pos.x-18,35,pos.z+20);sun.target.position.set(pos.x,0,pos.z-8);sun.target.updateMatrixWorld();renderer.render(scene,camera)
}
camera.position.set(13,12,24);frame();window.addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio,1.7))});
