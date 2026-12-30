import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createConductors, analogConductors} from './analog-connectivity.js';

test('conductors normalize aliases, preserve common ground and connect physical nets only',()=>{
  const graph=createConductors(id=>({A:'a',B:'b',G:'gnd'}[id]),[['A','B'],['B','G'],['G','missing']]);
  assert.equal(graph.node('A'),'gnd');
  assert.equal(graph.node('missing'),'missing');
});

test('RESET closes only the working network',()=>{
  const ports=[{id:'RESET.A',net:'inv'},{id:'RESET.B',net:'out'}];
  assert.equal(analogConductors(ports,id=>id,[],false).node('RESET.A'),'inv');
  const working=analogConductors(ports,id=>id,[],true);
  assert.equal(working.node('RESET.A'),working.node('RESET.B'));
});
