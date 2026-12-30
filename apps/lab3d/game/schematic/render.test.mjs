import {test} from 'node:test';
import assert from 'node:assert/strict';
import {connectionDisplay,endpointLabel} from './render.js';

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

test('fallback endpoint labels prefer instrument names and port labels over raw IDs',()=>{
  const labels={'SUP.+12':'箱内 +12 V','NULL.1':'第二组 8P · 1（调零）','J134.758':'箱内 直流可调 1'};
  const portLabel=id=>labels[id];
  assert.equal(endpointLabel('dmmRed',portLabel),'万用表红表笔');
  assert.equal(endpointLabel('SUP.+12',portLabel),'箱内 +12 V');
  assert.equal(endpointLabel('NULL.1',portLabel),'第二组 8P · 1（调零）');
  assert.equal(endpointLabel('J134.758',portLabel),'箱内 直流可调 1');
  assert.equal(endpointLabel('KIT.VCC',()=>null),'VCC');
});
