import {test} from 'node:test';
import assert from 'node:assert/strict';
import {connectionDisplay} from './render.js';

test('strict visibility requires current evidence and suppresses an open contact',()=>{
  const jumper={kind:'jumper',id:'j'},contact={kind:'switch',id:'s'},local={...jumper,local:true};
  const matched={reason:'committed-patch'};
  assert.equal(connectionDisplay(jumper,'full',false),'reference');
  assert.equal(connectionDisplay(jumper,'missing',false),'hidden');
  assert.equal(connectionDisplay(jumper,'missing',matched),'matched');
  assert.equal(connectionDisplay(jumper,'full',matched),'matched');
  assert.equal(connectionDisplay(contact,'full',false),'hidden');
  assert.equal(connectionDisplay(contact,'missing',{reason:'closed-contact'}),'matched');
  assert.equal(connectionDisplay(local,'full'),'hidden');
  assert.equal(connectionDisplay(local,'full',matched),'matched');
});

test('pre-wired connections stay distinct with either source of fixture information',()=>{
  for(const mode of ['full','missing']){
    assert.equal(connectionDisplay({kind:'lead',fixture:true},mode),'fixture');
    assert.equal(connectionDisplay({kind:'lead'},mode,{reason:'fixture'}),'fixture');
  }
});
