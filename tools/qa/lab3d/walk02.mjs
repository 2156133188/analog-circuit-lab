// Lab 02 real-student walker: drives the guided timeline with real mouse clicks (no shortcuts/cheat APIs).
// Usage: LAB_PORT=8794 node walk02.mjs [maxActions=120]
import net from 'node:net';
const port=Number(process.env.LAB_PORT||8794);
const maxActions=Number(process.argv[2]||120);
const sock=net.connect(port,'127.0.0.1');let buf='',n=1;const wait=new Map();
sock.on('data',c=>{buf+=c;let i;while((i=buf.indexOf('\n'))>=0){const m=JSON.parse(buf.slice(0,i));buf=buf.slice(i+1);const w=wait.get(m._id);wait.delete(m._id);w&&(m.error?w.rej(new Error(m.error)):w.res(m.result));}});
const rpc=(cmd,a={})=>new Promise((res,rej)=>{const _id=n++;wait.set(_id,{res,rej});sock.write(JSON.stringify({...a,cmd,_id})+'\n');});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const log=(...a)=>console.log(...a);
async function settle(){await rpc('settle');await sleep(140);}
async function ev(code){return await rpc('eval',{code});}
async function getStep(){return await ev(`const g=window.BenchGame;const s=g.guide?.step;if(!s)return null;return {id:s.id,title:s.title,text:s.text,action:s.action,phase:s.phase,anchor:s.anchor,secondary:s.secondary,automation:s.automation,aim:s.aim,expected:s.expected,portName:s.portName,complete:s.complete,reading:s.reading,key:s.key};`);}
async function worldOf(kind,id){return await rpc('worldOf',{kind,id});}
async function click(x,y){await rpc('mouse',{x,y,action:'click',steps:1,delay:30});}
async function moveClick(x,y){await rpc('mouse',{x,y,action:'move',steps:6});await sleep(220);await click(x,y);}
async function focusStation(s){await ev(`window.BenchGame.focus(${JSON.stringify(s)});return 1`);await settle();await sleep(750);}
async function clickLocate(){await rpc('click',{selector:'.lab-guide [data-locate]',timeout:3000});await settle();await sleep(850);}
const inSafe=p=>p&&p.x>20&&p.x<1432&&p.y>62&&p.y<892&&(!Number.isFinite(p.ndcZ)||p.ndcZ<=1);
async function projectWorld(world){return await rpc('project',{world});}
async function leadScreen(id){const w=await worldOf('lead',id);return w?await projectWorld(w):null;}
async function portScreen(id){
  const pos=await ev(`const g=window.BenchGame;const t=g.hardware.targets.find(t=>t.id===${JSON.stringify(id)}||t.slot===${JSON.stringify(id)});return t?[t.pos.x,t.pos.y,t.pos.z]:null`);
  if(!pos)return null;
  return await projectWorld(pos);
}
async function issueAt(x,y){
  return await ev(`const e=document.elementFromPoint(${Math.round(x)},${Math.round(y)});if(!e)return 'none';const g=e.closest('.guide-bubble,.guide-card,.guide-target,.guide-cues,.guide-secondary');if(g)return (g.className.baseVal??g.className??'').split(' ')[0]+' pe='+getComputedStyle(g).pointerEvents;if(e.tagName==='CANVAS')return 'canvas';return e.tagName+'.'+(e.className||'');`);
}
async function clickControl(key,focus){
  const tries=focus?[focus,'board']:['board'];
  for(const f of tries){
    await focusStation(f);const w=await worldOf('control',key);if(!w)continue;
    for(let a=0;a<6;a++){
      const p=await projectWorld(w);
      if(p&&p.x>24&&p.x<1085&&p.y>74&&p.y<845){
        await moveClick(p.x,p.y);await settle();await sleep(160);return p;
      }
      const sx=560,sy=470,dx=(p&&p.x>=1085)?-140:50;
      await rpc('mouse',{x:sx,y:sy,action:'move',steps:2});await rpc('mouse',{x:sx,y:sy,action:'down',steps:1});
      await rpc('mouse',{x:sx+dx,y:sy,action:'move',steps:8});await rpc('mouse',{x:sx+dx,y:sy,action:'up',steps:1});
      await settle();await sleep(320);
    }
  }
  throw new Error('control not found '+key);
}
async function keypad(btn,text,unit,station){
  await clickControl(btn,station);await sleep(200);
  for(const ch of String(text)){await clickControl(ch==='.'?'digit.':('digit'+ch),station);await sleep(110);}
  await clickControl(unit,station);await sleep(400);
}
async function doLead(leadId,portId){
  let held=await ev('return window.BenchGame.leads.held');
  if(held!==leadId){
    for(let attempt=0;attempt<5;attempt++){
      const s=await getStep();
      const st=s?.anchor?.type==='lead'?s.anchor.station:null;
      const focus=st&&['dmm','gen','scope','psu','board','millivolt'].includes(st)?st:((s?.anchor?.type==='port'||s?.anchor?.station==='board')?'board':'home');
      await focusStation(focus);await sleep(350);
      let lp=await leadScreen(leadId);
      if(!inSafe(lp)){
        await clickLocate();await sleep(350);
        lp=await leadScreen(leadId);
      }
      if(!inSafe(lp)){log('   ! lead offscreen',leadId,JSON.stringify(lp));continue;}
      const cover=await issueAt(lp.x,lp.y);
      if(cover&&cover!=='canvas')log('   · under overlay at pick:',leadId,cover);
      await moveClick(lp.x,lp.y);await sleep(320);
      held=await ev('return window.BenchGame.leads.held');
      if(held===leadId)break;
      log('   ! pick miss',leadId,'held='+held,'at',Math.round(lp.x),Math.round(lp.y));
      if(held){await rpc('key',{key:'Escape'});await settle();await sleep(550);}
    }
  }
  if(held!==leadId)throw new Error('could not pick lead '+leadId+' (held='+held+')');
  if(!portId){
    // unplug: drop the probe on the empty bench area in front of the case
    await moveClick(330,795);await settle();await sleep(450);
    const now=await ev(`return window.BenchGame.state.leads[${JSON.stringify(leadId)}]`);
    log('   unplug',leadId,'->',now);
    if(now)throw new Error('unplug failed '+leadId);
    return;
  }
  // aiming: single locate click should bring the board and the target port into view
  await clickLocate();
  let tp=await portScreen(portId);
  if(!inSafe(tp)){
    log('   ! port offscreen after locate',portId,JSON.stringify(tp));
    for(let k=0;k<3;k++){
      const sx=560,sy=470,dx=(tp&&tp.x>=1085)?-150:60;
      await rpc('mouse',{x:sx,y:sy,action:'move',steps:2});await rpc('mouse',{x:sx,y:sy,action:'down',steps:1});
      await rpc('mouse',{x:sx+dx,y:sy,action:'move',steps:8});await rpc('mouse',{x:sx+dx,y:sy,action:'up',steps:1});
      await settle();await sleep(300);tp=await portScreen(portId);
      if(inSafe(tp))break;
    }
  }
  if(!inSafe(tp))throw new Error('port offscreen '+portId+' '+JSON.stringify(tp));
  const cover=await issueAt(tp.x,tp.y);
  if(cover&&cover!=='canvas')log('   · under overlay at port:',portId,cover);
  await rpc('mouse',{x:tp.x,y:tp.y,action:'move',steps:8});await sleep(280);
  const cand=await ev('const l=window.BenchGame.leads;return {cand:l.candidate,label:l.candidateLabel}');
  await click(tp.x,tp.y);await settle();await sleep(480);
  let now=await ev(`return window.BenchGame.state.leads[${JSON.stringify(leadId)}]`);
  if(now!==portId){
    log('   ! attach miss',leadId,'->',portId,'cand='+JSON.stringify(cand),'now='+now,'at',Math.round(tp.x),Math.round(tp.y));
    const tp2=await portScreen(portId);
    if(inSafe(tp2)){
      await rpc('mouse',{x:tp2.x,y:tp2.y,action:'move',steps:8});await sleep(300);
      await click(tp2.x,tp2.y);await settle();await sleep(480);
      now=await ev(`return window.BenchGame.state.leads[${JSON.stringify(leadId)}]`);
    }
  }
  if(now!==portId)throw new Error('attach failed '+leadId+' -> '+portId+' now='+now+' cand='+JSON.stringify(cand));
  log('   lead',leadId,'->',portId,'('+cand.label+')');
}
async function doPatch(a,b,connected){
  if(connected){
    await focusStation('board');await sleep(300);
    const w1=await worldOf('port',a),w2=await worldOf('port',b);
    let p1=await projectWorld(w1);
    if(!inSafe(p1)){await clickLocate();p1=await projectWorld(w1);}
    if(!inSafe(p1))throw new Error('patch port offscreen '+a);
    await moveClick(p1.x,p1.y);await sleep(160);
    let held=await ev('return window.BenchGame.hardware.patchHeld');
    if(!held)throw new Error('patch not held '+a);
    let p2=await projectWorld(w2);
    if(!inSafe(p2)){await clickLocate();p2=await projectWorld(w2);}
    if(!inSafe(p2))throw new Error('patch port offscreen '+b);
    await rpc('mouse',{x:p2.x,y:p2.y,action:'move',steps:8});await sleep(260);
    await click(p2.x,p2.y);await settle();await sleep(300);
    const has=await ev(`return window.BenchGame.hardware.hasPatch(${JSON.stringify(a)},${JSON.stringify(b)})`);
    if(!has)throw new Error('patch failed '+a+' '+b);
    log('   patch on',a,b);
  }else{
    await focusStation('board');await sleep(500);
    const key=[a,b].sort().join('/');
    for(let attempt=0;attempt<10;attempt++){
      const info=await ev(`const g=window.BenchGame;const j=g.hardware.jumpPlugs.find(j=>j.key===${JSON.stringify(key)});if(!j)return null;const l=Object.values(g.state.leads||{});return {a:j.aWorld,b:j.bWorld,occ:[l.includes(j.a),l.includes(j.b)],n:g.hardware.jumpPlugs.length}`);
      if(!info)return;
      let ends=(info.occ[0]&&!info.occ[1])?['b','a']:['a','b'];
      let done=false;
      for(const end of ends){
        const p=await projectWorld(info[end]);
        if(!inSafe(p))continue;
        for(const [ox,oy] of [[0,0],[0,-4],[-3,-3],[0,-8],[3,-3],[0,-12],[0,4],[-4,4],[4,4],[0,-16]]){
          const x=p.x+ox,y=p.y+oy;
          await rpc('mouse',{x,y,action:'move',steps:3});await sleep(170);
          const tip=await ev('return document.getElementById("pointer-tip")?.textContent||""');
          if(!tip.includes('点击拔线'))continue;
          await click(x,y);await settle();await sleep(340);
          const now=await ev(`return {has:window.BenchGame.hardware.hasPatch(${JSON.stringify(a)},${JSON.stringify(b)}),keys:window.BenchGame.hardware.jumpPlugs.map(j=>j.key)}`);
          if(!now.has){done=true;break;}
        }
        if(done)break;
      }
      if(done){log('   patch off',key);return;}
      await focusStation('board');await sleep(450);
    }
    throw new Error('unpatch failed '+key);
  }
}
function fmt(v){return Number.isFinite(Number(v))?String(Number(Number(v).toPrecision(5))):String(v);}

sock.on('connect',async()=>{
  let actions=0;
  try{
    await ev(`document.querySelector('dialog.controls-guide[open] .controls-guide-close')?.click();return 1`);await sleep(300);
    for(let i=0;i<maxActions;i++){
      const st=await getStep();if(!st){log('no step');break;}
      if(st.id==='done'){log('DONE: '+st.title);break;}
      if(st.action==='result'){log('RESULT');break;}
      if(st.action==='submit'){log('STOP at submit: '+st.id+' · '+st.title);break;}
      if(st.action==='task'){
        await rpc('click',{selector:'.lab-guide .guide-primary',timeout:3000});await sleep(650);
        await ev(`document.querySelector('dialog.original-reader[open] .original-close')?.click();return 1`);await sleep(450);
        actions++;log('task: opened handout');continue;
      }
      if(st.action==='report'||st.id==='report'){
        log('STOP at report step: '+st.id+' · '+st.title);break;
      }
      if(st.action==='capture'){
        const reading=st.reading??null;
        await rpc('click',{selector:'.lab-guide .guide-primary',timeout:3000});await settle();await sleep(700);
        const st2=await getStep();
        log('capture',st.id,'·',st.title,'->',JSON.stringify(reading),'| next:',st2?.id);
        actions++;continue;
      }
      const au=st.automation;
      if(!au){log('STOP (no automation): '+st.id+' · '+st.title+' — '+st.text);break;}
      if(au.type==='lead'){await doLead(au.id,au.port);await settle();await sleep(300);actions++;continue;}
      if(au.type==='patch'){
        const connected=au.connected!==false&&!st.id.includes(':off:');
        const a=st.anchor?.id??au.a,b=st.secondary?.id??au.b;
        await doPatch(a,b,connected);actions++;continue;
      }
      if(au.type==='device'){
        if(au.key==='case:DIFF.TAIL'){
          const target=st.title.includes('恒流源')?'current':'resistor';
          const readTail=()=>ev('const t=window.BenchGame.hardware.settings.tail;return t??"resistor"');
          let cur=await readTail(),k=0;
          while(cur!==target&&k<6){await clickControl('case:DIFF.TAIL',st.anchor?.station||'board');await sleep(480);cur=await readTail();k++;}
          log('tail ->',cur,'want',target,'clicks',k);
          if(cur!==target)throw new Error('tail mismatch want '+target+' now '+cur);
          actions++;continue;
        }
        log('STOP unhandled device '+au.key+': '+st.id+' · '+st.title);break;
      }
      if(au.type==='casePower'){
        const cur=await ev('return window.BenchGame.hardware.powered');
        if(cur!==au.enabled){await clickControl('case:POWER','board');await sleep(500);}
        const now=await ev('return window.BenchGame.hardware.powered');
        log('power ->',now);if(now!==au.enabled)throw new Error('power mismatch want '+au.enabled);
        actions++;continue;
      }
      if(au.type==='setting'){
        const key=au.key,target=au.value;
        let cur=await ev(`return window.BenchGame.state[${JSON.stringify(key)}]`);
        if(key==='dmmMode'){
          let k=0;while(cur!==target&&k<40){await clickControl('dmmMode','dmm');await sleep(230);cur=await ev('return window.BenchGame.state.dmmMode');k++;}
          const idx=await ev('return window.BenchGame.state.dmmIndex');
          log('dmmMode ->',cur,'idx',idx,'clicks',k);if(cur!==target)throw new Error('dmmMode mismatch');
        }else if(key==='waveform'){
          let k=0;while(cur!==target&&k<6){await clickControl('waveform','gen');await sleep(350);cur=await ev('return window.BenchGame.state.waveform');k++;}
          log('waveform ->',cur);if(cur!==target)throw new Error('waveform mismatch');
        }else if(key==='frequency'){
          if(cur!==target){
            await keypad('genFreq',String(target),'genUnit','gen');
            cur=await ev('return window.BenchGame.state.frequency');
            if(Math.abs(cur-target)>target*.005){
              // retry once with Enter instead of unit key
              await keypad('genFreq',String(target),'genEnter','gen');await sleep(300);
              cur=await ev('return window.BenchGame.state.frequency');
            }
          }
          log('frequency ->',cur,'want',target);if(Math.abs(cur-target)>target*.005)throw new Error('frequency mismatch');
        }else if(key==='vpp'){
          if(Math.abs(cur-target)>.006){
            const txt=Number(target).toFixed(4);
            await keypad('vpp',txt,'genUnit','gen');
            cur=await ev('return window.BenchGame.state.vpp');
            if(Math.abs(cur-target)>.006){
              await keypad('vpp',txt,'genEnter','gen');await sleep(300);
              cur=await ev('return window.BenchGame.state.vpp');
            }
          }
          log('vpp ->',cur,'want',target);if(Math.abs(cur-target)>.006)throw new Error('vpp mismatch '+cur+' vs '+target);
        }else if(['genOn','ch1On','ch2On','scopeRunning'].includes(key)){
          if(cur!==target){
            const map={genOn:'genOn',ch1On:'ch1',ch2On:'ch2',scopeRunning:'run'};
            await clickControl(map[key],key==='genOn'?'gen':'scope');await sleep(420);
            cur=await ev(`return window.BenchGame.state[${JSON.stringify(key)}]`);
            if(cur!==target){await clickControl(map[key],key==='genOn'?'gen':'scope');await sleep(420);cur=await ev(`return window.BenchGame.state[${JSON.stringify(key)}]`);}
          }
          log(key,'->',cur);if(cur!==target)throw new Error(key+' mismatch want '+target);
        }else{log('STOP unhandled setting '+key);break;}
        actions++;continue;
      }
      log('STOP unhandled automation '+au.type+': '+st.id+' · '+st.title);break;
    }
  }catch(e){log('ERROR: '+String(e&&e.message||e));}
  try{const s=await getStep();log('--- guide now: '+(s?s.id+' · '+s.title+' '+JSON.stringify(s):'null'));}catch{}
  log('--- actions: '+actions);
  sock.end();setTimeout(()=>process.exit(0),80);
});