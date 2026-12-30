import {opAmpConfigurations,opAmpOffset,rails,supplies} from '../analog-case-data.js';
import {resetContact} from '../analog-connectivity.js';
import {analogRecipes} from '../analog-course-guide.js';
import {lab00Connections} from '../guide-lab00.js';
import {lab01Samples,lab01Wiring} from '../guide-lab01.js';
import {staticNodes,substitutionResistors,substitutionCapacitors} from '../guide-course.js';

const voltage={dmmBlack:'KIT.GND'};
const scope=(a,b,c)=>({genTip:a,genGnd:'KIT.GND',ch1Tip:b,ch1Gnd:'KIT.GND',ch2Tip:c,ch2Gnd:'KIT.GND'});
const output={ch1Tip:'KIT.C',ch1Gnd:'KIT.GND'};
const loop=[['KIT.A','KIT.B']];
const opAmpFigures={pins:'8-1',inverting:'8-2',noninverting:'8-4(a)',sum:'8-3',difference:'8-5',integral:'8-6',differential:'8-7'};
function stage(course,id,title,drawing,figure,pairs=[],leads={},extra={}){
  const {direct=false,fixture=[],banks=[],reset=false,power=true,note=''}=extra;
  const connections=[...(power?supplies[course]??[]:[]),...pairs].map(([from,to])=>({
    id:'patch.'+from+'--'+to,kind:'jumper',from,to,policy:'equivalent'
  }));
  for(const [lead,to] of Object.entries(leads))connections.push({id:'lead.'+lead,kind:'lead',lead,to,
    policy:direct?'direct':'equivalent',fixture:fixture.includes(lead)});
  for(const bank of banks)for(const [index,branch] of bank.branches.entries()){
    for(const [side,to] of branch.entries())connections.push({
      id:bank.id+'.'+(index+1)+'.'+(side===0?'a':'b'),kind:'jumper',from:bank.parts[index][side],to,
      role:{bank:bank.id,index,side},policy:'equivalent'
    });
  }
  if(course==='08'&&drawing==='inverting')connections.push({id:'local.input-feedback',kind:'jumper',
    from:'INR1.B',to:'FB.A',local:true,without:'KIT.INV',policy:'equivalent'});
  if(reset)connections.push({id:'switch.reset',kind:'switch',from:resetContact[0],to:resetContact[1],
    prerequisites:['patch.KIT.INV--RESET.A','patch.RESET.B--KIT.Uo']});
  return {course,id,title,drawing,figure,connections,banks,note};
}
const signals=Object.fromEntries(lab01Wiring.map(([key,,pin])=>[key,pin]));
const fixtures=Object.keys(lab00Connections(id=>id));
const introGrounds={genGnd:'GND.1',ch1Gnd:'GND.2',ch1Tip:'SIGNAL.CH1',dmmBlack:'GND.3'};
const resistorBank={id:'res',...substitutionResistors};
const capacitorBank={id:'cap',...substitutionCapacitors};
const figures={
  '00':[
    stage('00','intro-signal','示波器测量','signal','1-1',[],{...introGrounds,genTip:'KIT.SIG'},{fixture:fixtures}),
    stage('00','intro-dc','直流电压测量','signal','1-1',[],{dmmRed:rails.dc1,dmmBlack:'GND.3'},{fixture:fixtures})
  ],
  '01':[
    stage('01','signal','信号并联测量','signal','1-1',[],signals),
    ...lab01Samples.flatMap(([a,b],row)=>[[a,b],[b,a]].map(([red,black],i)=>stage('01','sample:'+row+':'+(i+1),
      (row===0?'二极管':'三极管')+' · 红 '+red+'／黑 '+black,'sample','1-2',[],{dmmRed:'KIT.'+red,dmmBlack:'KIT.'+black},{direct:true})))
  ],
  '09':[
    stage('09','sweep','选频网络扫频','filter','9-2',[],scope('KIT.C','KIT.C','KIT.A'),{power:false}),
    ...staticNodes.map(pin=>stage('09','static:'+pin,'静态工作点 · '+pin,'oscillator','9-2',[],{...voltage,dmmRed:'KIT.'+pin})),
    ...[1,2].map(n=>stage('09','static:BE'+n,'静态工作点 · UBE '+n,'oscillator','9-2',[],{dmmRed:'KIT.B'+n,dmmBlack:'KIT.E'+n})),
    ...[['osc','闭环起振',[]],['rr','并联电阻',[resistorBank]],['rrc','并联电阻和电容',[resistorBank,capacitorBank]],
      ['cc','并联电容',[capacitorBank]],['restore','恢复原选频网络',[]]].map(([id,title,banks])=>stage('09',id,title,'oscillator','9-2',loop,output,
      {banks,note:banks.includes(resistorBank)?'箱体并联电阻 100 kΩ':''})),
    stage('09','feedback-output','反馈 · 测 Uo','oscillator','9-2',[],scope('KIT.B','KIT.B','KIT.C')),
    stage('09','feedback-uf','反馈 · 测 Uf','oscillator','9-2',[],scope('KIT.B','KIT.B','KIT.E1')),
    stage('09','feedback-ohm','反馈电阻测量','oscillator','9-2',[],{dmmRed:'KIT.C',dmmBlack:'KIT.E1'})
  ]
};
for(const [course,recipes] of Object.entries(analogRecipes)){
  figures[course]=recipes.map((recipe,i)=>{
    const drawing=course==='08'?Object.keys(opAmpConfigurations).find(key=>opAmpConfigurations[key]===recipe.patches)
      :course==='02'?(i===10||i===11?'resistance':'amplifier'):'differential';
    const figure=opAmpFigures[drawing]&&course==='08'?opAmpFigures[drawing]:course==='02'?(drawing==='resistance'?'2-4':'2-1'):'5-1';
    const pairs=course==='08'?[...opAmpOffset,...recipe.patches]:recipe.patches??[];
    const notes={integral:'实验箱接线版 · 使用 RESET 开关',differential:'实验箱接线版 · 同相端直接接地'};
    return stage(course,'measure:'+i,recipe.title,drawing,figure,pairs,recipe.leads,
      {reset:drawing==='integral',note:course==='08'?notes[drawing]:''});
  });
}
figures['08'].push(stage('08','pins','μA741 引脚与调零','pins','8-1',opAmpOffset));

export const getStages=course=>figures[course]??[];

export async function loadSheet(course,signal){
  if(!figures[course])throw new Error('没有此实验的图纸');
  const response=await fetch('game/schematic/diagrams/'+course+'.json?v=ui-34',{signal});
  if(!response.ok)throw new Error('图纸请求失败（'+response.status+'）');
  return response.json();
}
