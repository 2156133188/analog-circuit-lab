import assert from 'node:assert/strict';
import fs from 'node:fs';
import CircuitLab from '../vendor/circuit.js';
import {analogCaseData,supplies,opAmpConfigurations} from './analog-case-data.js';
import {analogNetwork} from './analog-network.js';
import {solveCase} from './real-case-circuit.js';

const read=file=>JSON.parse(fs.readFileSync(new URL(file,import.meta.url),'utf8'));
const geometry=read('assets/analog-v2/geometry.json');
const settings={power:true,bias:.5,balance:0,tail:'resistor',feedback:.5,dc1:.2,dc2:.1,rotary:{},chip:true};
const common={waveform:'sine',frequency:1000,vpp:.05,voltage:12,dmmMode:'V'};
function check(course,state,patches=[],overrides={}){
  const kit=read('assets/real-case/kits/'+course+'.json');
  const panel=analogCaseData(course,geometry,kit);
  const ports=new Set(panel.ports.map(p=>p.id));
  for(const id of [...patches.flat(),...Object.values(state.leads)])assert(ports.has(panel.terminal(id)),course+' '+id);
  const network=analogNetwork(panel,kit,{...common,...state},patches,{...settings,...overrides});
  const result=solveCase(network,CircuitLab);
  assert.equal(result.fault,null,course);
  return result;
}
assert.equal(geometry.ports.filter(p=>p.style==='jack').length,245);
const lab01=check('01',{genOn:true,vpp:2.263,leads:{genTip:'KIT.SIG',genGnd:'GND.1',
  ch1Tip:'SIGNAL.CH1',ch1Gnd:'GND.2',meterTip:'SIGNAL.METER',meterGnd:'GND.3'}},[],{power:false});
assert(Math.abs(lab01.meter-.8)<.015);
const diode=check('01',{dmmMode:'DIODE',leads:{dmmRed:'KIT.A',dmmBlack:'KIT.B'}});
assert(diode.dmm>.4&&diode.dmm<.9);
const lab02=check('02',{genOn:true,leads:{genTip:'KIT.S',genGnd:'GND.1',ch1Tip:'KIT.Ui',ch1Gnd:'GND.2',
  ch2Tip:'KIT.Uo',ch2Gnd:'GND.3',dmmRed:'KIT.C',dmmBlack:'KIT.GND'}},supplies['02']);
assert(lab02.powered&&lab02.dmm>2&&lab02.dmm<12&&lab02.scope.vpp2>lab02.scope.vpp1*3);
const diffState={genOn:true,leads:{genTip:'KIT.A',genGnd:'GND.1',ch1Tip:'KIT.Uo1',
  ch1Gnd:'GND.2',ch2Tip:'KIT.Uo2',ch2Gnd:'GND.3',dmmRed:'KIT.Uo1',dmmBlack:'KIT.GND'}};
const lab05=check('05',diffState,[...supplies['05'],['KIT.B','KIT.GND']]);
const mode05=check('05',diffState,[...supplies['05'],['KIT.A','KIT.B']],{tail:'current'});
assert(lab05.powered&&lab05.negativePowered&&lab05.scope.vpp1>0&&lab05.scope.vpp2>0);
assert(mode05.scope.vpp1<lab05.scope.vpp1);
const lab05DifferentialPhysical=check('05',{genOn:true,vpp:.1*Math.SQRT2,leads:{genTip:'KIT.A',genGnd:'KIT.B',
  ch1Tip:'KIT.A',ch1Gnd:'GND.2',ch2Tip:'KIT.B',ch2Gnd:'GND.3'}},supplies['05']);
const lab05CommonPhysical=check('05',{genOn:true,vpp:2*Math.SQRT2,leads:{genTip:'KIT.A',genGnd:'GND.1',
  ch1Tip:'KIT.A',ch1Gnd:'GND.2',ch2Tip:'KIT.Uo1',ch2Gnd:'GND.3'}},[...supplies['05'],['KIT.A','KIT.B']]);
assert(lab05DifferentialPhysical.scope.vpp1>0&&lab05DifferentialPhysical.scope.vpp2>0);
assert(lab05CommonPhysical.scope.vpp1>0&&lab05CommonPhysical.scope.vpp2>0);
const differentialInput=lab05DifferentialPhysical.scope.ch1.map((value,index)=>value-lab05DifferentialPhysical.scope.ch2[index]);
const differentialInputRms=Math.sqrt(differentialInput.slice(0,-1).reduce((sum,value)=>sum+value*value,0)/
  (differentialInput.length-1));
assert(Math.abs(differentialInputRms-.05)<.005);
const expected={inverting:-2,noninverting:2.2,sum:-3,difference:-1};
for(const [mode,pairs] of Object.entries(opAmpConfigurations)){
  const ac=['integral','differential'].includes(mode);
  const reading=check('08',{genOn:ac,waveform:mode==='integral'?'square':'sine',frequency:100,
    leads:ac?{genTip:'KIT.AC',genGnd:'GND.1',ch1Tip:'KIT.AC',ch1Gnd:'GND.2',ch2Tip:'KIT.Uo',ch2Gnd:'GND.3'}
      :{dmmRed:'KIT.Uo',dmmBlack:'KIT.GND'}},[...supplies['08'],...pairs]);
  assert(reading.powered&&reading.negativePowered,mode);
  if(ac)assert(reading.scope.vpp2>.0005,mode);
  else assert(Math.abs(reading.dmm-expected[mode])<.08,mode+' '+reading.dmm);
}
const state09={leads:{ch1Tip:'KIT.C',ch1Gnd:'GND.3',dmmRed:'KIT.C1',dmmBlack:'KIT.GND'}};
const lab09=check('09',state09,[...supplies['09'],['KIT.A','KIT.B']]);
assert(lab09.oscillating&&lab09.scope.frequency>400&&lab09.scope.frequency<1300);
const other09=check('09',state09,[...supplies['09'],['KIT.A','KIT.B'],['KIT.Ra','KIT.C'],['KIT.Rb','KIT.SER']]);
assert(other09.oscillating&&Math.abs(other09.scope.frequency-lab09.scope.frequency)>5);
for(const [a,b,c,d] of [['KIT.Ra','KIT.Rb','KIT.A','KIT.GND'],
  ['KIT.Ca','KIT.Cb','C3.A','C3.B'],['KIT.Ca','KIT.Cb','C4.A','C4.B']]){
  const changed=check('09',state09,[...supplies['09'],['KIT.A','KIT.B'],[a,c],[b,d]]);
  assert(changed.oscillating&&Math.abs(changed.scope.frequency-lab09.scope.frequency)>5,[a,b,c,d].join('/'));
}
const resistors09=[['KIT.Ra','KIT.C'],['KIT.Rb','KIT.SER'],['KIT.Ra2','KIT.GND'],['KIT.Rb2','KIT.A']];
const capacitors09=[['KIT.Ca','C3.A'],['KIT.Cb','C3.B'],['KIT.Ca2','C4.B'],['KIT.Cb2','C4.A']];
for(const [expected,wires] of [[1153.9,resistors09],[576.9,[...resistors09,...capacitors09]],[497.4,capacitors09]]){
  const changed=check('09',state09,[...supplies['09'],['KIT.A','KIT.B'],...wires],{feedback:.825});
  assert(changed.oscillating&&changed.settling&&Math.abs(changed.scope.frequency-expected)<expected*.02,expected+' Hz');
}
assert.equal(check('09',state09,[['KIT.A','KIT.B']]).powered,false);
console.log('01',lab01.meter.toFixed(3),'Vrms; diode',diode.dmm.toFixed(3),'V');
console.log('02',lab02.dmm.toFixed(3),'V; AC',lab02.scope.vpp2.toFixed(3),'Vpp');
console.log('05 differential/common',lab05.scope.vpp1.toFixed(4),mode05.scope.vpp1.toFixed(4),'Vpp');
console.log('08: all six op-amp configurations passed');
console.log('09',lab09.scope.frequency.toFixed(1),'Hz; with 100k',other09.scope.frequency.toFixed(1),'Hz');
