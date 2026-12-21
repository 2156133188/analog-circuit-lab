import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';
import assert from 'node:assert/strict';

const base=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../../../apps/lab3d');
const file=(...names)=>path.join(base,...names);
const assets=file('game','assets','real-case');
const panel=JSON.parse(fs.readFileSync(path.join(assets,'panel.json')));
const lib=createRequire(import.meta.url)(file('vendor','circuit.js'));
const circuit=fs.readFileSync(file('game','real-case-circuit.js'),'utf8');
const {caseNetwork,solveCase}=await import('data:text/javascript;base64,'+Buffer.from(circuit).toString('base64'));
const toggles={power:false,pots:[.5,.5,.5],switches:Array(12).fill(false),pulse:[false,false],clockHz:10,chip:true};

function glbManifest(file){
  const data=fs.readFileSync(file);
  assert.equal(data.toString('utf8',0,4),'glTF');
  assert.equal(data.readInt32LE(8),data.length);
  return JSON.parse(data.toString('utf8',20,20+data.readInt32LE(12)));
}

for(const id of ['01','02','05','08','09']){
  const kit=JSON.parse(fs.readFileSync(path.join(assets,'kits',id+'.json')));
  const model=glbManifest(path.join(assets,'kits',id+'.glb'));
  for(const c of kit.controls)assert(model.nodes.some(n=>n.name===c.node),'missing control: '+c.node);
  const valid=new Set([...kit.ports,...panel.ports].map(p=>p.id));
  assert.equal(new Set(kit.ports.map(p=>p.id)).size,kit.ports.length);
  for(const p of kit.ports)for(const a of ['x','y','z'])assert(Number.isFinite(p[a]),p.id);
  for(const variant of [kit.internalPatches??[],kit.defaultPatches??[],...Object.values(kit.configurations).map(c=>c.patches)]){
    for(const pair of variant)assert(pair.every(key=>valid.has(key)),pair.join(' -> '));
  }
  const state={voltage:12,negativeVoltage:12,psuOn:true,negOn:['05','08'].includes(id),
    balance:0,load:2400,tail:'current',genOn:true,waveform:'sine',frequency:1000,vpp:.03,loop:false,
    leads:{psuPlus:'KIT.VCC',psuMinus:'KIT.GND',genGnd:'KIT.GND',ch1Gnd:'KIT.GND',ch2Gnd:'KIT.GND'}};
  if(state.negOn)Object.assign(state.leads,{negMinus:'KIT.VEE',negCommon:'KIT.GND'});
  const input={'01':'SIG','02':'S','05':'A','08':'Ui1','09':'C'}[id];
  const output={'01':'SIG','02':'Uo','05':'Uo1','08':'Uo','09':'A'}[id];
  Object.assign(state.leads,{genTip:'KIT.'+input,ch1Tip:'KIT.'+input,ch2Tip:'KIT.'+output});
  if(id==='01'){
    Object.assign(state.leads,{genGnd:'KIT.COM',ch1Gnd:'KIT.COM',ch2Gnd:'GND.1',ch2Tip:'UA.1'});
    delete state.leads.psuPlus;delete state.leads.psuMinus;state.psuOn=false;
  }
  const run=(wires=kit.defaultPatches??[])=>solveCase(caseNetwork(id,panel,kit,state,wires,toggles),lib);
  const result=run();assert(!result.fault,id+': '+result.fault);
  assert(result.scope.vpp2>.0001, id+' no signal');
  assert(result.scope.vpp1>.0001,id+' no input');
  console.log(id,'AC',result.scope.vpp1,result.scope.vpp2,'gain',result.scope.vpp2/result.scope.vpp1);
  if(id==='08'){
    for(const [variant,cfg] of Object.entries(kit.configurations)){
      const r=run(cfg.patches);
      assert(!r.fault,r.fault);
      const gain=r.scope.vpp2/r.scope.vpp1;
      if(['INV','NONINV','SUM','DIFF'].includes(variant))assert(gain>9.8&&gain<11.2,variant+' '+gain);
      console.log('  '+variant,gain);
    }
  }
  if(id==='09'){
    state.genOn=false;state.psuOn=false;state.leads.ch2Tip='KIT.C';
    toggles.power=true;
    const r=run([['KIT.A','KIT.B']]);
    assert(r.powered&&!r.fault,r.fault);
    // Regression range for the current simulator with the default virtual adjustment.
    assert(r.scope.frequency>650&&r.scope.frequency<850,r.scope.frequency);
    assert(r.scope.vpp2>1,r.scope.vpp2);
    toggles.power=false;
    console.log('  loop',r.scope.frequency,r.scope.vpp2);
  }
}
const chip=glbManifest(path.join(assets,'kits','UA741.glb'));
assert(chip.meshes.length>0);
