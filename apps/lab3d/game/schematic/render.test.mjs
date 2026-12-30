import {test} from 'node:test';
import assert from 'node:assert/strict';
import {connectionDisplay} from './render.js';

test('strict visibility requires current evidence and suppresses an open contact',()=>{
  const jumper={kind:'jumper',id:'j'},contact={kind:'switch',id:'s'};
  assert.equal(connectionDisplay(jumper,'full',false),'reference');
  assert.equal(connectionDisplay(jumper,'missing',false),'hidden');
  assert.equal(connectionDisplay(jumper,'missing',true),'matched');
  assert.equal(connectionDisplay(contact,'full',false),'hidden');
  assert.equal(connectionDisplay(contact,'missing',true),'matched');
});
