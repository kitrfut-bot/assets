// Lightweight simulation of the game loop, without requiring a browser or GPU.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import * as THREE from 'three';

class Element {
  constructor() { this.listeners = {}; this.style = {}; this.classList = {add(){},remove(){}}; this.textContent = ''; this.innerHTML = ''; }
  addEventListener(name, handler) { (this.listeners[name] ||= []).push(handler); }
  dispatch(name, event = {}) { for (const handler of this.listeners[name] || []) handler({preventDefault(){}, ...event}); }
  getBoundingClientRect() { return {left:0,top:0,width:100,height:100}; }
  setPointerCapture() {}
  getContext() { return new Proxy({}, {get: (_,key) => key === 'measureText' ? () => ({width:100}) : () => {}}); }
}
const elements = new Map();
const get = id => {if (!elements.has(id)) elements.set(id, new Element());return elements.get(id)};
get('map').width=180;get('map').height=260;
let nextFrame;
const sandbox = {
  THREE: {...THREE, WebGLRenderer:class {constructor(){this.shadowMap={}} setPixelRatio(){} setSize(){} render(){}}, Clock:class {getDelta(){return 1/60}}},
  GLTFLoader:class {load(_url, onLoad){onLoad({scene:new THREE.Group()})}},
  document:{getElementById:get,createElement:()=>new Element()},
  window:new Element(),innerWidth:390,innerHeight:844,devicePixelRatio:1,
  requestAnimationFrame:cb=>{nextFrame=cb},setTimeout:()=>0,clearTimeout(){},console,Math,
};
let source=fs.readFileSync('src/main.js','utf8').replace(/^import .*;\n/gm,'').replaceAll('import.meta.env.BASE_URL', "'/'");
source+='\n globalThis.gameTest = {get levels(){return levels},get player(){return player},get bots(){return bots},get state(){return state},get levelIndex(){return levelIndex}, get stick(){return stick}};';
vm.runInNewContext(source,sandbox);
const game=sandbox.gameTest;
function tick(n){for(let i=0;i<n;i++)nextFrame()}
get('start').dispatch('click');assert.equal(game.state,'playing');
const initial=game.player.group.position.z;
get('joystick').dispatch('pointerdown',{pointerId:1,clientX:50,clientY:0});tick(100);assert(game.player.group.position.z<initial-2,'touch joystick should move player forward');
get('jump').dispatch('pointerdown');tick(1);assert(game.player.group.position.y>.15,'touch jump should lift player');
get('joystick').dispatch('pointerup',{pointerId:1});assert.equal(game.stick.y,0);
for(let level=0;level<3;level++){
  if(level>0)assert.equal(game.levelIndex,level);
  tick(60*45);
  const finishedBots=game.bots.filter(b=>b.finished).length;
  assert(finishedBots>0,`at least one bot should finish level ${level+1}`);
  const config=game.levels[level];game.player.group.position.set(0,.15,config.finish+.02);game.player.vz=-5;game.player.invulnerable=1;tick(1);
  assert.equal(game.state,'finished',`level ${level+1} should finish`);
  assert.match(get('finish-eyebrow').textContent,/PLACE [1-5] OF 5/);
  get('again').dispatch('click');assert.equal(game.state,'playing');
}
assert.equal(game.levelIndex,0,'play again should return to round one');
console.log('Touch input, bot racing, all three round transitions and replay passed.');
