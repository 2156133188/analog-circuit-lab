import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {getStages} from './catalog.js';
import {followStage} from './stage.js';
import {box} from './test-fixtures.mjs';
import {matchConnections} from './match.js';

test('all recipe, drawing and physical endpoint references resolve',()=>{
  for(const [course,count] of [['00',2],['01',9],['02',13],['05',11],['08',27],['09',17]]){
    const stages=getStages(course), snapshot=box(course);
    const sheet=JSON.parse(readFileSync(new URL('diagrams/'+course+'.json',import.meta.url),'utf8'));
    assert.equal(stages.length,count,course);
    for(const stage of stages){
      assert.ok(sheet.figures[stage.drawing],stage.drawing);
      const {connections}=stage;
      assert.equal(new Set(connections.map(e=>e.id)).size,connections.length);
      for(const {from,to} of connections){
        if(from)assert.ok(snapshot.fixed.resolve(from),from);
        assert.ok(snapshot.fixed.resolve(to),to);
      }
      const patches=connections.filter(e=>e.kind==='jumper'&&!e.local).map(e=>[e.from,e.to]);
      const leads=Object.fromEntries(connections.filter(e=>e.kind==='lead').map(e=>[e.lead,e.to]));
      const evidence=matchConnections(stage,box(course,patches,leads));
      assert.deepEqual([...evidence.keys()].sort(),connections.filter(e=>e.kind!=='switch'&&!e.local).map(e=>e.id).sort(),course+' '+stage.id);
      for(const edge of connections.filter(e=>e.kind==='jumper'&&!e.role&&!e.local)){
        const less=patches.filter(([a,b])=>a!==edge.from||b!==edge.to);
        assert.ok(!matchConnections(stage,box(course,less,leads)).has(edge.id),course+' '+stage.id+' '+edge.id);
      }
    }
  }
});

test('follows wrapped guide steps, probe polarity and 09 substitution/feedback phases',()=>{
  assert.equal(followStage('08',{courseStep:{id:'measure:24:patch:2'}}),'measure:24');
  assert.equal(followStage('01',{sample:[3,2]}),'sample:3:2');
  assert.equal(followStage('09',{id:'sub-wire:rrc:KIT.Ca'}),'rrc');
  assert.equal(followStage('09',{id:'feedback-ch2-uf'}),'feedback-uf');
  assert.equal(followStage('09',{id:'feedback-ohm-mode'}),'feedback-ohm');
});
