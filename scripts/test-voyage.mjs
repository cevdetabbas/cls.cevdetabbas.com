import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
let wall=0;
const node=()=>({style:{},setAttribute(k,v){this[k]=v;}});
const panels=Array.from({length:6},()=>{const map=new Map();return {...node(),querySelector(s){if(!map.has(s))map.set(s,node());return map.get(s);},querySelectorAll(){return [{complete:true,naturalWidth:2172}];}};});
const extras=new Map();
const root={dataset:{},querySelectorAll(){return panels;},querySelector(s){if(!extras.has(s)){const item=node();item.querySelector=()=>node();extras.set(s,item);}return extras.get(s);}};
const context=vm.createContext({Math,Date,URLSearchParams,performance:{now:()=>wall},window:{location:{search:''}}});
vm.runInContext(fs.readFileSync('htdocs/vendor/suncalc-2.0.2.js','utf8'),context);
vm.runInContext(fs.readFileSync('htdocs/voyage.js','utf8'),context);
const scene=context.window.createPilotVoyage(root);
const day=new Date('2026-09-25T18:00:00Z');
scene.update(day);
assert.equal(root.dataset.place,'coast');
assert.equal(root.dataset.sky,'day');
for(const expected of ['alpine','desert','island','forest','city','coast']) {
 for(let i=0;i<10;i++){wall+=1000;scene.update(day);}
 assert.equal(root.dataset.place,expected);
}
const prior=root.dataset.place;
wall+=3600000;scene.update(day);assert.equal(root.dataset.place,prior);
scene.update(new Date('2026-09-26T03:00:00Z'));
assert.equal(root.dataset.sky,'night');
assert.equal(extras.get('.photo-sun').style.opacity,'0');
assert.equal(extras.get('.photo-moon').style.opacity,'1');
assert.ok(Number(root.dataset.moonPhase)>0);
for(const place of ['alpine','desert','island','forest','city']) for(const state of ['day','night']) assert.ok(fs.statSync(`htdocs/images/dynamic-places/${place}-${state}.jpg`).size>10000);
console.log('Six-place rotation OK: 10-second cadence, full cycle, idle pause, day/night, moon and all assets.');
