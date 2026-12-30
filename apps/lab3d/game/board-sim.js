import {measureCourse} from './course-circuits.js';
import {boardNode} from './board-assets.js';
import {dmmUsesVoltageInput} from './real-case-circuit.js';
import {GENERATOR_RESISTANCE,generatorSamplesPerPeriod,generatorSource} from './generator-panel.js';

const transistor=()=>globalThis.CircuitLab.MODELS.q9013;
const span=values=>values?Math.max(...values)-Math.min(...values):null;
const numeric=value=>parseFloat(value);
function capacitance(value){
  if(/[μµ]/.test(value))return numeric(value)*1e-6;
  if(/nF/i.test(value))return numeric(value)*1e-9;
  return numeric(value);
}

export function measureBoard(course,state,components) {
  if(course.id==='01')return measureCourse(course,state);
  const l=state.leads;
  const posOK=l.psuPlus==='vcc'&&l.psuMinus==='gnd';
  const negOK=l.negMinus==='vee'&&l.negCommon==='gnd';
  const result={dmm:null,meter:null,powered:state.psuOn&&posOK,negativePowered:state.negOn&&negOK,
    fault:null,notes:[],scope:{ch1:null,ch2:null,time:[],vpp1:null,vpp2:null}};
  const reject=message=>({...result,fault:message});
  if(state.psuOn&&l.psuPlus&&l.psuMinus&&!posOK)return reject('正电源应接 +12 V 和 0 V');
  if(course.dual&&state.negOn&&l.negMinus&&l.negCommon&&!negOK)return reject('负电源应接 −12 V 和 0 V');
  const scopeGrounds=[l.ch1Gnd,l.ch2Gnd].filter(Boolean);
  if(new Set(scopeGrounds).size>1)return reject('示波器两通道共地，请检查地夹');
  if(state.genOn&&l.genTip&&l.genTip===l.genGnd)return reject('信号源输出短接');
  const elements=[];
  function add(type, a,b,value,extra={}) {if(a!==b)elements.push({type,a,b,value,...extra});}
  for(const component of components){
    const {ref,value,component_type:kind}=component;
    const [a,b,c]=component.terminals.split('|').map(id=>boardNode(course.id,id));
    if(kind==='res')add('R',a,b,numeric(value));
    if(kind==='can'||kind==='film')add('C',a,b,capacitance(value));
    if(kind==='npn')elements.push({type:'Q',e:a,b,c,model:transistor()});
    if(kind==='removable_resistor'&&state.load<1e9)add('R',a,b,state.load);
    if(kind==='slide'&&state[ref])add('R',a,b,.045);
    if(kind==='toggle')add('R',b,state.tail==='current'?c:a,.045);
    if(kind==='knob'){
      if(ref==='RP1')add('R',a,c,Math.max(.1,state.bias));
      if(course.id==='05'&&ref==='RP')elements.push({type:'POT',a,b:c,w:b,value:100,pos:.5+state.balance*.48});
      if(course.id==='09'&&ref==='RP')add('R',a,c,Math.max(.1,10000*(1-state.feedback)));
    }
    if(kind==='dip'&&result.powered&&result.negativePowered)
      elements.push({type:'OA',id:'U1',n:'inv',p:'non',out:'out',vcc:state.voltage,vee:-state.negativeVoltage,A:1e5});
  }
  for(const [a,b] of Object.values(state.patches))add('R',a,b,.045);
  if(result.powered)add('V','vcc','gnd',state.voltage);
  if(result.negativePowered)add('V','vee','gnd',-state.negativeVoltage);
  if(course.id==='09'&&state.loop)add('R','netout','netin',.045);
  if(l.genTip&&l.genGnd&&l.genTip!==l.genGnd&&state.genOn){
    elements.push({type:'VSIN',a:'_gen',b:l.genGnd,...generatorSource(state)});
    add('R','_gen',l.genTip,GENERATOR_RESISTANCE);
  }
  const dmmReady=!!(l.dmmRed&&l.dmmBlack)&&dmmUsesVoltageInput(state);
  if(dmmReady)add('R',l.dmmRed,l.dmmBlack,1e7);
  const channels=['ch1','ch2'].map(ch=>[l[ch+'Tip'],l[ch+'Gnd']]);
  for(const [tip,ground] of channels)if(tip&&ground){add('R',tip,ground,1e7);add('C',tip,ground,15e-12);}
  if(!dmmReady&&!channels.some(([tip,ground])=>tip&&ground))return result;
  try {
    const simulator=new globalThis.CircuitLab.Simulator({elements});
    const dc=simulator.dc();
    if(!dc.ok)return reject('电路未收敛，请检查接线和反馈回路');
    if(dmmReady)result.dmm=simulator.vAt(dc.v,l.dmmRed)-simulator.vAt(dc.v,l.dmmBlack);
    if(!channels.some(([tip,ground])=>tip&&ground))return result;
    const frequency=course.id==='09'&&state.loop&&!state.genOn?1/(2*Math.PI*16000*1e-8):state.frequency;
    const nodes=[...new Set(channels.flat().filter(n=>n&&n!=='gnd'))];
    // The RC oscillator uses a steady-state estimate for its self-excited waveform.
    if(course.id==='09'&&state.loop&&result.powered&&!state.genOn){
      const gain=Math.max(0,(state.feedback-.2)*1.8),amplitude=Math.min(state.voltage*.31,gain*state.voltage*.29);
      const time=Array.from({length:321},(_,i)=>i/(160*frequency));
      const volts=(node,t)=>simulator.vAt(dc.v,node)+(node==='out'?amplitude:['netin','netout'].includes(node)?amplitude/3:0)*Math.sin(2*Math.PI*frequency*t);
      const [ch1,ch2]=channels.map(([tip,ground])=>tip&&ground?time.map(t=>volts(tip,t)-volts(ground,t)):null);
      result.scope={time,ch1,ch2,vpp1:span(ch1),vpp2:span(ch2),frequency};
      return result;
    }
    const samples=generatorSamplesPerPeriod(elements,80);
    const transient=simulator.transient({h:1/(frequency*samples),tstop:7/frequency,nodes});
    if(!transient.ok)return reject('当前接线无法获得波形');
    const from=Math.max(0,transient.t.length-4*samples-1);
    const offset=transient.t[from];
    const time=Array.from(transient.t.slice(from),t=>t-offset);
    const [ch1,ch2]=channels.map(([tip,ground])=>{
      if(!tip||!ground)return null;
      return time.map((_,i)=>(transient.waves[tip]?.[from+i]??0)-(transient.waves[ground]?.[from+i]??0));
    });
    result.scope={time,ch1,ch2,vpp1:span(ch1),vpp2:span(ch2),frequency};
    return result;
  } catch(error){
    console.warn(error);
    return reject('无法求解当前电路，请检查接线');
  }
}

