import {test} from 'node:test';
import assert from 'node:assert/strict';
import {defaults,loadShortcuts,saveShortcuts,movement,shortcutKey} from './shortcuts.js';

const key='analog-lab-shortcuts-v1';
function storage(saved){
  const entries=new Map(saved===undefined?[]:[[key,JSON.stringify(saved)]]);
  Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{getItem:k=>entries.get(k)??null,
    setItem:(k,v)=>entries.set(k,v)}});
  return entries;
}

test('ships F with movement order intact and respects remapping',()=>{
  storage();
  assert.equal(loadShortcuts().schematic,'F');
  assert.deepEqual(movement,['forward','back','left','right','up','down']);
  assert.equal(saveShortcuts({...defaults,schematic:'K'}),true);
  assert.equal(loadShortcuts().schematic,'K');
  assert.equal(shortcutKey({key:'f'}),'F');
});

test('legacy F and G assignments survive migration and new binding is saved',()=>{
  const entries=storage({forward:'F',back:'G',report:'R'});
  assert.deepEqual(loadShortcuts(),{...defaults,forward:'F',back:'G',report:'R',schematic:'H'});
  assert.equal(JSON.parse(entries.get(key)).schematic,'H');
});

test('persisted swaps and default resets retain a unique binding',()=>{
  storage({...defaults,report:'F',schematic:'J'});
  assert.equal(loadShortcuts().report,'F');
  assert.equal(loadShortcuts().schematic,'J');
  saveShortcuts(defaults);
  assert.deepEqual(loadShortcuts(),defaults);
});

test('corrupt and unavailable storage falls back safely',()=>{
  const entries=storage();entries.set(key,'{');
  assert.deepEqual(loadShortcuts(),defaults);
  Object.defineProperty(globalThis,'localStorage',{configurable:true,get(){throw new Error('disabled');}});
  assert.deepEqual(loadShortcuts(),defaults);
  assert.equal(saveShortcuts(defaults),false);
});
