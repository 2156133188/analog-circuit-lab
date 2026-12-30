import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createTopology,snapshotTopology} from './topology.js';
import {box} from './test-fixtures.mjs';

test('real geometry and aliases resolve across six curricula',()=>{
  for(const [course,count,grounds] of [['00',354,16],['01',354,16],['02',354,16],['05',359,16],['08',354,16],['09',356,18]]){
    const snapshot=box(course);
    assert.equal(snapshot.ports.size,count,course);
    assert.equal([...snapshot.ports.values()].filter(port=>port.net==='gnd').length,grounds,course);
    assert.equal(snapshot.fixed.net('GND.1'),'gnd');
  }
  const snapshot=box('02');
  assert.equal(snapshot.fixed.net('KIT.Uo'),snapshot.fixed.net('T329.132'));
  assert.equal(snapshot.fixed.net('KIT.S'),snapshot.fixed.net('RS.S'));
  assert.notEqual(snapshot.fixed.net('RL.A'),snapshot.fixed.net('RL.B'));
});

test('legacy default wires and teaching board conductors retain backend identity',()=>{
  const legacy=createTopology('01',{schematicBackend:'real-case',targets:[{id:'a'},{id:'b'},{id:'c'}],terminal:id=>id,
    schematicFixed:[['a','b']],schematicDefaults:new Set(['b/c']),snapshotCase:()=>({patches:[['b','c']]})});
  const old=snapshotTopology(legacy,{leads:{}});
  assert.equal(old.fixed.net('a'),old.fixed.net('b'));
  assert.equal(old.patches[0].source,'default');
  assert.equal(old.supported,false);
  const teaching=createTopology('02',{targets:[{id:'B'},{id:'b'},{id:'a'}]});
  const board=snapshotTopology(teaching,{patches:{one:['a','b']},leads:{}});
  assert.equal(board.fixed.net('B'),board.fixed.net('b'));
  assert.equal(board.patches[0].id,'a/b');
});
