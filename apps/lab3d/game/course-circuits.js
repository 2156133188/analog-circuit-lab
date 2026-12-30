import {dmmHasCourseInput} from './real-case-circuit.js';

import {GENERATOR_RESISTANCE,generatorRmsFactor,generatorSamplesPerPeriod,generatorShape,generatorSource} from './generator-panel.js';

const clip=(x,lo,hi)=>Math.max(lo,Math.min(hi,x));
const peak=values=>values?Math.max(...values)-Math.min(...values):null;
export const rcValues={r1:[16000,18000,22000],r2:[16000,18000,22000],c1:[10e-9,12e-9,15e-9],c2:[10e-9,12e-9,15e-9]};

function linearSegments({initial,delay,rise,hold,fall}) {
  return [[0,delay,initial,initial],[delay,delay+rise,initial,-initial],
    [delay+rise,delay+rise+hold,-initial,-initial],
    [delay+rise+hold,delay+rise+hold+fall,-initial,initial]].filter(([a,b])=>b>a);
}

export function measureCourse(course,s,age=0) {
  const source=generatorSource(s);
  if(course.id==='02'){
    return BenchSim.measure(dmmHasCourseInput(s)?s:{...s,leads:{...s.leads,dmmRed:null,dmmBlack:null}},source,GENERATOR_RESISTANCE,generatorSamplesPerPeriod([source],160));
  }
  const l=s.leads;
  const blank={dmm:null,meter:null,scope:{ch1:null,ch2:null,time:[],vpp1:null,vpp2:null},fault:null,powered:false,negativePowered:false,notes:[]};
  const posConnected=l.psuPlus==='vcc'&&l.psuMinus==='gnd';
  const negConnected=l.negMinus==='vee'&&l.negCommon==='gnd';
  const positive=s.psuOn&&posConnected;
  const negative=course.dual&&s.negOn&&negConnected;
  const drives=s.genOn&&l.genTip&&l.genGnd==='gnd';
  const result={...blank,powered:positive,negativePowered:negative};
  if(s.psuOn&&l.psuPlus&&l.psuMinus&&!posConnected)result.fault='检查正电源接线，红线接 +V，黑线接 0V';
  if(course.dual&&s.negOn&&l.negMinus&&l.negCommon&&!negConnected)result.fault='检查负电源接线，蓝线接 −V，灰线接 0V';
  if(s.genOn&&l.genTip&&l.genTip===l.genGnd)result.fault='信号源输出短接';
  const earths=new Set([l.genGnd,l.ch1Gnd,l.ch2Gnd,l.meterGnd].filter(Boolean));
  if(earths.size>1)result.fault='仪器地夹共地，不同节点被短接';
  else if([...earths].some(n=>n!=='gnd'))result.fault='仪器参考地应接板上 COM 或 0V';
  if(result.fault)return result;

  const dc={gnd:0};
  const ac={};
  let frequency=source.freq;
  const v=s.voltage, neg=s.negativeVoltage;
  const input=t=>source.offset+source.amp*generatorShape(source,t*source.freq);
  if(positive)dc.vcc=v;
  if(negative)dc.vee=-neg;
  const onBoth=positive&&negative&&v>=3&&neg>=3;

  if(course.id==='01'){
    if(drives&&l.genTip==='in'){
      dc.in=source.dc;
      ac.in=input;
      if(l.meterTip==='in'&&l.meterGnd==='gnd'){
        result.meter=source.amp*generatorRmsFactor(source);
      }
    }
    if(dmmHasCourseInput(s)&&s.dmmMode==='DIODE'&&l.dmmBlack&&l.dmmRed){
      const pair=l.dmmRed+'/'+l.dmmBlack;
      result.dmm={ 'A/B':.648,'2/1':.677,'2/3':.663 }[pair]??(l.dmmRed===l.dmmBlack?0:'OL');
    }
  }

  if(course.id==='05'){
    dc.in1=dc.in2=0;
    if(onBoth){
      const tail=s.tail==='current'?1.08e-3:Math.max(0,(neg-.66)/12000);
      const voltage=v-tail*.5*4700;
      Object.assign(dc,{B1:0,B2:0,C1:voltage,C2:voltage,E1:-.66,E2:-.66,TAIL:-.66,out1:0,out2:0});
      const from1=drives&&l.genTip==='in1',from2=drives&&l.genTip==='in2';
      const a=t=>from1?input(t):from2?(s.inputMode==='diff'?-input(t):s.inputMode==='common'?input(t):0):0;
      const b=t=>from2?input(t):from1?(s.inputMode==='diff'?-input(t):s.inputMode==='common'?input(t):0):0;
      dc.in1=dc.B1=from1?source.dc:from2?(s.inputMode==='diff'?-source.dc:s.inputMode==='common'?source.dc:0):0;
      dc.in2=dc.B2=from2?source.dc:from1?(s.inputMode==='diff'?-source.dc:s.inputMode==='common'?source.dc:0):0;
      ac.in1=ac.B1=a;ac.in2=ac.B2=b;
      const commonGain=-4700/(2*(s.tail==='current'?240000:12000));
      const swing=(t,side)=>{
        const differential=-4700*tail*.5*Math.tanh((a(t)-b(t))/.052);
        return clip(voltage+side*differential+commonGain*(a(t)+b(t))*.5,-.42,v)-voltage;
      };
      ac.C1=ac.out1=t=>swing(t,1);
      ac.C2=ac.out2=t=>swing(t,-1);
    }
  }
  if(course.id==='08'){
    const from1=drives&&l.genTip==='in1',from2=drives&&l.genTip==='in2';
    const reference=['SUM','DIFF'].includes(s.card)?s.reference:0;
    dc.in1=from1?source.dc:0;dc.in2=from2?source.dc:reference;
    ac.in1=from1?input:()=>0;ac.in2=from2?input:()=>reference;
    dc.tp1=dc.in1;dc.tp2=dc.in2;ac.tp1=ac.in1;ac.tp2=ac.in2;
    if(onBoth){
      const limit=x=>clip(x,-neg+1.5,v-1.5);
      const gain={INV:[-2,0],NONINV:[3,0],SUM:[-1,-1],DIFF:[-1,1]};
      if(s.card==='INT'){
        const omega=2*Math.PI*source.freq,timeConstant=1e-3;
        const segments=source.timing?linearSegments(source.timing):null;
        const shapeMean=source.amp?(source.dc-source.offset)/source.amp:0;
        const centeredIntegral=segments?.reduce((sum,[a,b,y0,y1])=>{
          const width=b-a;
          return sum+(y0-shapeMean)*width*(1-a-width/2)+(y1-y0)*width*((1-a)/2-width/3);
        },0);
        const linear=t=>{
          if(!from1)return 0;
          if(!segments)return source.amp/(omega*timeConstant)*Math.cos(omega*t);
          const phase=(t*source.freq)%1;
          const integral=segments.reduce((sum,[a,b,y0,y1])=>{
            const elapsed=clip(phase-a,0,b-a);
            return sum+(y0-shapeMean)*elapsed+(y1-y0)*elapsed**2/(2*(b-a));
          },0);
          return source.amp/(source.freq*timeConstant)*(centeredIntegral-integral);
        };
        dc.out=0;ac.out=t=>limit(linear(t));
      }else{
        const [a,b]=gain[s.card]??gain.INV;
        dc.out=limit(a*dc.in1+b*dc.in2);
        ac.out=t=>limit(a*ac.in1(t)+b*ac.in2(t));
      }
    }
  }
  if(course.id==='09'){
    const [r1,r2,c1,c2]=Object.entries(rcValues).map(([key,values])=>values[s[key]||0]);
    const feedbackFrequency=1/(2*Math.PI*Math.sqrt(r1*r2*c1*c2));
    const b=1+r1/r2+c2/c1;
    const gain=3.18;
    if(positive&&v>=4){
      Object.assign(dc,{B1:.68,B2:1.08,C1:v*.48,C2:v*.53,E1:.02,E2:.42,out:v*.5,fb:0,return:0,netin:0,netout:0});
      if(s.loop&&drives&&['netin','fb','out'].includes(l.genTip)){
        result.fault='断开信号源后再合上 LOOP';return result;
      }
      if(s.loop&&gain>b){
        frequency=feedbackFrequency;
        const limit=v*.32;
        const rate=clip((gain/b-1)*160,1,20);
        const amplitude=limit/(1+(limit/.004-1)*Math.exp(-rate*age));
        result.oscillating=true;
        result.settling=amplitude<limit*.999;
        ac.out=ac.netin=t=>dc.out+amplitude*Math.sin(2*Math.PI*frequency*t);
        ac.netout=ac.fb=ac.return=t=>amplitude/b*Math.sin(2*Math.PI*frequency*t);
      }else if(!s.loop&&drives&&l.genTip==='netin'){
        const w=2*Math.PI*frequency;
        function response(harmonic){
          const wh=w*harmonic, term=wh*r1*c2-1/(wh*r2*c1);
          return [1/Math.hypot(b,term),-Math.atan2(term,b)];
        }
        ac.netin=input;
        dc.netin=source.dc;
        const harmonics=[];
        const segments=source.timing?linearSegments(source.timing):null;
        for(let n=1;n<=23;n++){
          let sin=0,cos=0;
          if(!segments){if(n===1)sin=1;}
          else for(const [a,b,y0,y1] of segments){
            const angle=2*Math.PI*n,slope=(y1-y0)/(b-a);
            sin+=2*slope*(Math.sin(angle*b)-Math.sin(angle*a))/angle**2;
            cos+=2*slope*(Math.cos(angle*b)-Math.cos(angle*a))/angle**2;
          }
          if(sin||cos)harmonics.push([n,sin,cos,...response(n)]);
        }
        ac.netout=ac.fb=ac.return=t=>source.amp*harmonics.reduce((sum,[n,sin,cos,ratio,phase])=>{
          const x=w*n*t+phase;
          return sum+ratio*(sin*Math.sin(x)+cos*Math.cos(x));
        },0);
      }
    }
  }
  if(result.dmm===null&&dmmHasCourseInput(s)&&l.dmmRed&&l.dmmBlack&&s.dmmMode!=='DIODE'){
    const read=n=>dc[n]??(ac[n]?0:null);
    const a=read(l.dmmRed),b=read(l.dmmBlack);
    if(a!==null&&b!==null)result.dmm=a-b;
  }
  // Eight acquired periods allow the short timebase to show detail and the longer timebase to repeat a triggered sweep.
  const count=8*generatorSamplesPerPeriod([source],120);
  const time=Array.from({length:count+1},(_,i)=>8*i/(count*frequency));
  function channel(k){
    const tip=l[k+'Tip'], ground=l[k+'Gnd'];
    if(!tip||ground!=='gnd'||(!ac[tip]&&dc[tip]===undefined))return null;
    return time.map(t=>ac[tip]?ac[tip](t):dc[tip]);
  }
  const ch1=channel('ch1'),ch2=channel('ch2');
  result.scope={time,ch1,ch2,vpp1:peak(ch1),vpp2:peak(ch2),frequency};
  return result;
}
