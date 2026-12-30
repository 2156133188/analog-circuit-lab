import {test} from 'node:test';
import assert from 'node:assert/strict';
import {box} from './test-fixtures.mjs';
import {matchConnections} from './match.js';
import {getStages} from './catalog.js';

const stage=(course,id)=>getStages(course).find(entry=>entry.id===id);
const ids=(s,wires,leads,settings,state)=>new Set(matchConnections(s,box(s.course,wires,leads,settings,state)).keys());
const jumper=(s,a,b)=>s.connections.find(e=>e.from===a&&e.to===b).id;

test('05 differentiates differential return from common-ground return',()=>{
  const diff=stage('05','measure:7'),common=stage('05','measure:8');
  assert(ids(diff,[],{genGnd:'KIT.B'}).has('lead.genGnd'));
  assert(!ids(common,[['KIT.A','KIT.B']],{genGnd:'KIT.B'}).has('lead.genGnd'));
  assert(ids(common,[['KIT.A','KIT.B']],{genGnd:'GND.4'}).has('lead.genGnd'));
});

test('08 lights only reached branches, ignores chip power and rejects physical shorts even with RESET closed',()=>{
  const s=stage('08','measure:0');
  const input=jumper(s,'KIT.Ui1','INR1.A'),inv=jumper(s,'INR1.B','KIT.INV'),fb=jumper(s,'KIT.INV','FB.A');
  assert.deepEqual(ids(s,[['KIT.Ui1','INR1.A'],['INR1.B','FB.A']],{}, {chip:false}),new Set([input,'local.input-feedback']));
  const wired=[['KIT.Ui1','INR1.A'],['INR1.B','KIT.INV'],['KIT.INV','FB.A']];
  assert.deepEqual(ids(s,wired),new Set([input,inv,fb]));
  assert.deepEqual(ids(s,[...wired,['KIT.INV','KIT.Uo']]),new Set([input]));
  const integral=stage('08','measure:24');
  const pair=[['KIT.INV','RESET.A'],['RESET.B','KIT.Uo']];
  assert(ids(integral,pair,{}, {freeSwitch:true}).has('switch.reset'));
  assert.equal(ids(integral,[...pair,['KIT.INV','KIT.Uo']],{}, {freeSwitch:true}).size,0);
});

test('09 supports one-to-one assignment with exchanged and reversed equal parts',()=>{
  const s=stage('09','rr');
  const wires=[['KIT.Rb2','KIT.C'],['KIT.Ra2','KIT.SER'],['KIT.Rb','KIT.A'],['KIT.Ra','KIT.GND']];
  assert.deepEqual(ids(s,wires),new Set(['res.1.a','res.1.b','res.2.a','res.2.b']));
  assert.equal(ids(s,wires.slice(0,2)).size,2);
  assert.deepEqual(ids(s,[...wires,['KIT.C','KIT.A']]),new Set(['res.1.b','res.2.b']));
});

test('aliases, fixture identity, wrong sockets, and conductive path evidence',()=>{
  const s=stage('02','measure:3');
  assert(ids(s,[],{ch2Tip:'T329.132'}).has('lead.ch2Tip'));
  assert(!ids(s,[],{dmmRed:'KIT.B'}, {},{dmmSocket:'dmmMilliamp'}).has('lead.dmmRed'));
  const diode=stage('01','sample:0:1');
  assert(ids(diode,[],{dmmRed:'KIT.A',dmmBlack:'KIT.B'}).has('lead.dmmRed'));
  assert.equal(ids(diode,[],{dmmRed:'KIT.B',dmmBlack:'KIT.A'}).size,0);
  const op=stage('08','measure:0');
  const snapshot=box('08');
  const spare=[...snapshot.ports.keys()].find(id=>!snapshot.protectedNets.has(snapshot.fixed.net(id)));
  const match=matchConnections(op,box('08',[['KIT.Ui1',spare],[spare,'INR1.A']]));
  assert.equal(match.get(jumper(op,'KIT.Ui1','INR1.A')).patches.length,2);
  assert.equal(ids(op,[['KIT.Ui1','INR1.A'],['INR1.B','KIT.Uo']]).size,1);
});
