import test from 'node:test';
import assert from 'node:assert/strict';
import {createLab00Guide,lab00Connections,nearLab00Instrument,restoreLab00View} from './guide-lab00.js';
import {defaults} from './shortcuts.js';
import {createGuideAssist} from './guide-assist.js';

test('leaving a demo mid-action publishes the unlocked guide without waiting for the status timeout',async t=>{
  t.mock.timers.enable({apis:['setTimeout']});
  const step={id:'intro:view',automation:{type:'lab00View',stage:'view'}};
  let lastBusy;
  const helper=createGuideAssist({lesson:{id:'00'},assist:{snapshot:()=>({}),restore(){},busy:false},
    getStep:()=>step,exitBrowse(){},focus(){},refresh:()=>{lastBusy=helper.busy;}});
  t.after(()=>helper.dispose());
  helper.start();
  helper.stepDemo();
  assert.equal(lastBusy,true);
  helper.end();
  t.mock.timers.tick(100);
  await new Promise(resolve=>setImmediate(resolve));
  assert.equal(helper.busy,false);
  assert.equal(lastBusy,false);
});

test('close-up cues stay quiet until the camera backs away or zooms out',()=>{
  let near=false;
  const approach=(distance,fill=0)=>near=nearLab00Instrument(distance,fill,near);
  assert.equal(approach(115,.32),false);
  assert.equal(approach(44),false);
  assert.equal(approach(38),true);
  assert.equal(approach(44),true);
  assert.equal(approach(52),false);
  assert.equal(approach(102,.75),true);
  assert.equal(approach(102,.61),true);
  assert.equal(approach(102,.49),false);
});

test('camera cues follow unfinished actions, including out-of-order input and remapped keys',()=>{
  const keys={...defaults,forward:'F'},lesson=createLab00Guide(keys);
  const lab00={down:true};
  const next=()=>lesson.getStep({state:{lab00},captures:{}});
  assert.deepEqual(next().coach?.keys,['F','A','S','D']);
  lab00.move=true;
  keys.up='PageUp';
  lesson.refreshShortcuts();
  assert.deepEqual(next().coach?.keys,['PageUp']);
  lab00.up=true;
  assert.equal(next().coach?.gesture,'camera');
  lab00.camera=true;
  assert.equal(next().coach?.gesture,'hints');
  lab00.hints=true;
  assert.equal(next().anchor.station,'gen');
  assert.equal(next().coach,undefined);
  lab00.genFocus=true;
  assert.equal(next().anchor.station,'scope');
  lab00.scopeFocus=true;
  assert.equal(next().coach?.button,'nav-overview');
  assert.deepEqual(next().coach.keys,[keys.overview]);
});

test('the schematic step follows overview and responds to the current shortcut binding',()=>{
  const keys={...defaults},lesson=createLab00Guide(keys),terminal=id=>id;
  const lab00=restoreLab00View({move:true,up:true,down:true,camera:true,hints:true,genFocus:true,scopeFocus:true});
  const data={state:{lab00,leads:lab00Connections(terminal)},terminal,captures:{},wiringReady:()=>false};
  const next=()=>lesson.getStep(data);
  assert.equal(next().id,'intro:focus');
  lab00.overview=true;
  const step=next();
  assert.equal(step.id,'intro:schematic');
  assert.equal(step.phase,2);
  assert.deepEqual(step.coach,{button:'nav-schematic',label:'打开电路图',keys:['F']});
  assert.deepEqual(step.automation,{type:'lab00Schematic'});
  assert.match(step.text,/查缺补漏/);
  assert.equal(lesson.timeline[step.index+1][0],'wire:genTip');
  keys.schematic='G';
  lesson.refreshShortcuts();
  assert.deepEqual(next().coach.keys,['G']);
  assert.match(next().title,/按 G/);
  assert.equal(lab00.schematicVisited,false);
  lab00.schematicVisited=true;
  assert.equal(restoreLab00View(lab00).schematicVisited,true);
  assert.equal(next().id,'intro:wiringView');
});

test('step assist and demo open the schematic briefly, then close it and advance',async t=>{
  t.mock.timers.enable({apis:['setTimeout']});
  for(const mode of ['auto','stepDemo']){
    const calls=[];
    const schematic={id:'intro:schematic',automation:{type:'lab00Schematic'}};
    let step=schematic;
    const helper=createGuideAssist({lesson:{id:'00'},getStep:()=>step,isBrowsing:()=>false,exitBrowse(){},refresh(){},
      assist:{snapshot:()=>({}),restore(){},busy:false,
        openSchematic(){calls.push('open');step={id:'intro:wiringView'};return true;},
        closeSchematic(){calls.push('close');}}});
    if(mode==='stepDemo')helper.start();
    const run=helper[mode]();
    assert.deepEqual(calls,['open']);
    t.mock.timers.tick(1300);
    await run;
    await new Promise(resolve=>setImmediate(resolve));
    assert.deepEqual(calls,['open','close']);
    assert.equal(helper.busy,false);
    helper.dispose();
  }
});

test('after viewing the schematic, a usable wiring view points at the probe and then the socket',()=>{
  const lesson=createLab00Guide(),terminal=id=>id;
  const lab00={move:true,up:true,down:true,camera:true,hints:true,genFocus:true,scopeFocus:true,overview:true,schematicVisited:true};
  const state={lab00,leads:lab00Connections(terminal)};
  let ready=false;
  const data={state,terminal,captures:{},portLabel:()=> '上接线孔',leadName:()=> '信号源探头',wiringReady:()=>ready};
  const next=()=>lesson.getStep(data);
  const view=next();
  assert.equal(view.id,'intro:wiringView');
  assert.equal(lesson.timeline[view.index][0],'wire:genTip');
  assert.equal(view.anchor.station,'board');
  assert.equal(view.coach.gesture,'wiring');
  assert.equal(view.automation.type,'lab00WiringView');
  assert.equal(view.expected,undefined);
  ready=true;
  assert.equal(next().id,'wire:genTip');
  assert.equal(next().anchor.type,'lead');
  assert.match(next().title,/拿起信号源探头/);
  ready=false;
  assert.equal(next().id,'intro:wiringView');
  data.held='genTip';
  assert.equal(next().id,'intro:wiringView');
  assert.match(next().title,/看清接线孔/);
  assert.equal(next().expected,undefined);
  ready=true;
  assert.equal(next().anchor.id,'KIT.SIG');
  assert.equal(next().anchor.type,'port');
  assert.equal(next().coach,undefined);
  data.held=null;
  ready=false;
  state.leads.genTip='wrong';
  assert.equal(next().wrong,true);
  state.leads.genTip=null;
  state.genOn=true;
  assert.equal(next().anchor.id,'genOn');
  state.genOn=false;
  state.leads.genTip='KIT.SIG';
  assert.equal(next().id,'power');
});

test('after confirming readings, each action points at its real toolbar button',()=>{
  const lesson=createLab00Guide({...defaults,report:'R',handout:'H'});
  const data={state:{lab00:{}},captures:{'intro:scope':[1000,1]},values:{}};
  const next=()=>lesson.getStep(data);
  assert.equal(next().coach?.button,'nav-waveform');
  data.values['0:2']=[[[0,0],[1,1]]];
  assert.equal(next().coach?.button,'nav-report');
  assert.deepEqual(next().coach.keys,['R']);
  data.state.lab00.compareVisited=true;
  assert.equal(next().coach?.button,'nav-handout');
  assert.deepEqual(next().coach.keys,['H']);
  data.taken=true;
  assert.equal(next().coach?.button,'nav-report');
  Object.assign(data.values,{'0:0':1000,'0:1':1});
  assert.equal(next().action,'submit');
  assert.equal(next().coach,undefined);
});
