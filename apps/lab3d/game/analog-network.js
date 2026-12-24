import {emptyReading,dmmTestConfig,dmmUsesVoltageInput} from './real-case-circuit.js';

const aliases={
  '01':{SIG:'in',COM:'gnd'},
  '02':{VCC:'vcc',GND:'gnd',S:'in',Ui:'ui',B:'b',C:'c',E:'e',Uo:'out'},
  '05':{VCC:'vcc',VEE:'vee',GND:'gnd',A:'in1',B:'in2'},
  '09':{VCC:'vcc',GND:'gnd',A:'netout',B:'netin',C:'out'}
};
const componentValue=value=>{
  const text=String(value), number=parseFloat(text);
  return /[µμu]/.test(text)?number*1e-6:number;
};

export function analogNetwork(panel,kit,state,patches,settings){
  const {course,terminal,rails}=panel;
  const pinNets=new Map(panel.ports.map(port=>[port.id,port.net]));
  const parent=new Map();
  function find(net){
    if(parent.has(net))parent.set(net,find(parent.get(net)));
    return parent.get(net)??net;
  }
  const ground='gnd';
  function physical(id){return pinNets.get(terminal(id));}
  function node(id){return find(physical(id)??id);}
  function connect(a,b){
    a=find(a);b=find(b);
    if(!a||!b||a===b)return;
    if(b===ground)parent.set(a,b);else parent.set(b,a);
  }
  for(const [a,b] of patches)connect(physical(a),physical(b));
  if(settings.freeSwitch)connect(physical('RESET.A'),physical('RESET.B'));
  const reading=emptyReading(), elements=[], drivers=new Map();
  const lead=Object.fromEntries(Object.entries(state.leads).map(([key,id])=>[key,id?node(id):null]));
  const active=new Set([...patches.flat(),...Object.values(state.leads).filter(Boolean)].map(node));
  const kitNode=id=>find(aliases[course]?.[id]??id);
  const add=(type,a,b,value,extra={})=>{if(a&&b&&a!==b)elements.push({type,a,b,value,...extra});};
  const fail=message=>{reading.fault??=message;};
  function drive(a,b,volts,label,dynamic){
    if(!a||!b)return;
    if(a===b){if(volts||dynamic)fail(label+' 输出短接');return;}
    if(drivers.has(a)||drivers.has(b)&&b!==ground){
      fail(label+' 与另一输出短接');return;
    }
    drivers.set(a,{b,volts});
    const src='source/'+label;
    if(dynamic)elements.push({type:'VSIN',a:src,b,...dynamic});
    else add('V',src,b,volts);
    add('R',src,a,dynamic?50:.1);
  }
  const connected=(pin,rail)=>pin&&node(pin)===node(rail);
  if(settings.power){
    for(const [key,value,label] of [['plus',12,'+12 V'],['minus',-12,'−12 V'],['plus5',5,'+5 V'],
      ['minus5',-5,'−5 V'],['dc1',settings.dc1,'直流可调 1'],['dc2',settings.dc2,'直流可调 2']]){
      const id=rails[key], a=node(id);
      if(active.has(a))drive(a,ground,value,label);
    }
  }
  if(state.psuOn)drive(lead.psuPlus,lead.psuMinus,+state.voltage,'外置电源');
  if(state.negOn)drive(lead.negMinus,lead.negCommon,-state.negativeVoltage,'外置负电源');
  if(state.genOn)drive(lead.genTip,lead.genGnd,0,'信号源',{freq:state.frequency,wave:state.waveform,amp:state.vpp/2});
  const differentialInputGround=course==='05'&&lead.genTip===node('KIT.A')&&lead.genGnd===node('KIT.B');
  const measurementGrounds=['ch1Gnd','ch2Gnd','meterGnd',...(differentialInputGround?[]:['genGnd'])]
    .map(key=>lead[key]).filter(Boolean);
  if(new Set(measurementGrounds).size>1)
    fail('信号源、示波器和毫伏表的地夹需接公共地');
  const powered=(pin,rail,a,b,on)=>settings.power&&connected(pin,rail)||on&&a===node(pin)&&b===ground;
  if(course!=='01'){
    reading.powered=!!powered('KIT.VCC',rails.plus,lead.psuPlus,lead.psuMinus,state.psuOn);
    if(course==='05'||course==='08')
      reading.negativePowered=!!powered('KIT.VEE',rails.minus,lead.negMinus,lead.negCommon,state.negOn);
  }
  for(const {ref,component_type:type,value,terminals} of kit.components){
    const [a,b,c]=terminals.split('|').map(kitNode);
    if(type==='res'&&!(course==='02'&&ref==='R1'))add('R',a,b,componentValue(value),{id:'kit_'+ref});
    if(type==='film'||type==='can')add('C',a,b,componentValue(value),{id:'kit_'+ref});
    if(type==='npn'||type==='sample')elements.push({type:'Q',c,b,e:a});
    if(type==='diode')add('D',a,b,0,{modelId:'diode4007'});
    if(type==='toggle')add('R',b,settings.tail==='current'?c:a,.04);
    if(type==='knob')elements.push({type:'POT',a,b:c,w:b,value:100,pos:.5+.48*settings.balance});
  }
  for(const p of panel.passives){
    const a=node(p.a),b=node(p.b);
    if(active.has(a)||active.has(b))add(p.type,a,b,p.value,{id:p.a});
  }
  for(const p of panel.pots){
    const a=node(p.a),w=node(p.w),b=node(p.b);
    if(![a,w,b].some(n=>active.has(n)))continue;
    const ratio=settings.rotary[p.id]??.5;
    add('R',a,w,Math.max(1,p.value*ratio));
    add('R',w,b,Math.max(1,p.value*(1-ratio)));
  }
  if(course==='02')add('R',kitNode('VCC'),kitNode('B'),20000+settings.bias*100000);
  if(course==='08'&&settings.chip&&reading.powered&&reading.negativePowered){
    const trimConnected=node('NULL.1')===node('NULL.A')&&node('NULL.5')===node('NULL.B')&&node('KIT.VEE')===node('NULL.W');
    const offset=.001+(trimConnected?((settings.rotary['POT.100K']??.5)-.5)*.02:0);
    const vcc=settings.power&&connected('KIT.VCC',rails.plus)?12:Number(state.voltage);
    const vee=settings.power&&connected('KIT.VEE',rails.minus)?-12:-Number(state.negativeVoltage);
    elements.push({type:'OA',p:node('KIT.NON'),n:node('KIT.INV'),out:node('KIT.Uo'),
      vcc,vee,A:2e4,rin:2e6,vos:offset*2e4});
  }
  if(course==='09'){
    add('C',node('C3.A'),node('C3.B'),1e-8,{id:'panel_C3'});
    add('C',node('C4.A'),node('C4.B'),1e-8,{id:'panel_C4'});
    add('R',node('KIT.C'),node('KIT.F'),Math.max(1,(1-settings.feedback)*10000));
  }
  const dmmTest=dmmTestConfig(state);
  const diodeTest=dmmTest?.mode==='DIODE'&&lead.dmmRed&&lead.dmmBlack;
  const resistanceTest=dmmTest?.mode==='OHM'&&lead.dmmRed&&lead.dmmBlack;
  if(diodeTest||resistanceTest){
    if(reading.powered||reading.negativePowered||state.genOn||drivers.has(lead.dmmRed)||drivers.has(lead.dmmBlack))
      fail('请先关闭被测回路电源和信号源');
    else add('I',lead.dmmBlack,lead.dmmRed,dmmTest.current,{compliance:dmmTest.compliance});
  }
  if(lead.dmmRed&&lead.dmmBlack&&dmmUsesVoltageInput(state))add('R',lead.dmmRed,lead.dmmBlack,1e7);
  for(const key of ['ch1','ch2','meter']){
    add('R',lead[key+'Tip'],lead[key+'Gnd'],key==='meter'?1e6:1e7);
    if(key!=='meter')add('C',lead[key+'Tip'],lead[key+'Gnd'],15e-12);
  }
  const observed={caseCommon:ground};
  const oscillator=course==='09'&&node('KIT.A')===node('KIT.B')&&reading.powered&&!state.genOn;
  const across=(a,b,x,y)=>[node(a),node(b)].sort().join('/')===[node(x),node(y)].sort().join('/');
  const es=['KIT.C','KIT.SER','KIT.A','KIT.GND'];
  const [r1,r2]=[0,2].map(i=>oscillator&&across('KIT.Ra','KIT.Rb',es[i],es[i+1])?16000*100000/116000:16000);
  const [c1,c2]=['C3','C4'].map(key=>oscillator&&across('KIT.Ca','KIT.Cb',key+'.A',key+'.B')?2e-8:1e-8);
  return {elements,lead,observed,reading,frequency:state.frequency||1000,diodeTest,resistanceTest,dmmTest,
    oscillator,oscHz:1/(2*Math.PI*Math.sqrt(r1*r2*c1*c2)),feedback:settings.feedback,
    oscNodes:{out:node('KIT.C'),netin:node('KIT.B'),netout:node('KIT.A')}};
}
