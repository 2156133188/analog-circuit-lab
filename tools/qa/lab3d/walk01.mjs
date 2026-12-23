// Walker for lab 01 (常用电子仪器的使用): drives the real-time timeline guide with real mouse clicks.
// Usage: LAB_PORT=8792 node walk01.mjs [maxSteps=400]
import net from 'node:net';
import { readFileSync } from 'node:fs';
const GF=JSON.parse(readFileSync(new URL('../../../apps/lab3d/game/assets/course-documents/01/index.json',import.meta.url),'utf8')).guideFields;
const PROG='modian-guided-01-original-report-v1';
const port=Number(process.env.LAB_PORT||8792);
const maxSteps=Number(process.argv[2]||400);
const sock=net.connect(port,'127.0.0.1');let buf='',n=1;const wait=new Map();
sock.on('data',c=>{buf+=c;let i;while((i=buf.indexOf('\n'))>=0){const m=JSON.parse(buf.slice(0,i));buf=buf.slice(i+1);const w=wait.get(m._id);wait.delete(m._id);w&&(m.error?w.rej(new Error(m.error)):w.res(m.result));}});
const rpc=(cmd,a={})=>new Promise((res,rej)=>{const _id=n++;wait.set(_id,{res,rej});sock.write(JSON.stringify({...a,cmd,_id})+'\n');});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const log=(...a)=>console.log(...a);
async function settle(){await rpc('settle');await sleep(120);}
async function guide(){return await rpc('guide',{});}
async function ev(code){return await rpc('eval',{code});}
async function worldOf(kind,id){return await rpc('worldOf',{kind,id});}
async function click(x,y){await rpc('mouse',{x,y,action:'click',steps:1,delay:30});}
async function focusStation(s){await ev(`window.BenchGame.focus(${JSON.stringify(s)});return 1`);await settle();await sleep(140);}
async function home(){await focusStation('home');}
async function clickWorld(w){const p=await rpc('project',{world:w});if(!p||p.x<10||p.x>1090||p.y<70||p.y>845)return null;await rpc('mouse',{x:p.x,y:p.y,action:'move',steps:3});await sleep(60);await click(p.x,p.y);return p;}
async function clickControl(key,focus){
  const tries=focus?[focus,'board']:['board'];
  for(const f of tries){
    await focusStation(f);const w=await worldOf('control',key);if(!w)continue;
    for(let a=0;a<5;a++){
      const p=await rpc('project',{world:w});
      if(p&&p.x>24&&p.x<1090&&p.y>70&&p.y<845){const q=await clickWorld(w);if(q){await settle();return q;}break;}
      const sx=560,sy=470,dx=(p&&p.x>=1090)?-130:40;
      await rpc('mouse',{x:sx,y:sy,action:'move',steps:2});await rpc('mouse',{x:sx,y:sy,action:'down',steps:1});
      await rpc('mouse',{x:sx+dx,y:sy,action:'move',steps:8});await rpc('mouse',{x:sx+dx,y:sy,action:'up',steps:1});
      await settle();await sleep(300);
    }
  }
  throw new Error('control not found '+key);
}
async function keypad(btn,text,unit){
  await clickControl(btn,'gen');await sleep(200);
  for(const ch of String(text)){await clickControl(ch==='.'?'digit.':'digit'+ch,'gen');await sleep(110);}
  await clickControl(unit,'gen');await sleep(350);
}
async function doLead(leadId,portId){
  let lw=null,lp=null,held=null;
  for(let attempt=0;attempt<10;attempt++){
    await settle();
    if(leadId.startsWith('dmm') && await ev('return window.BenchGame.focused')!=='dmm'){await focusStation('dmm');await sleep(650);}
    lw=await worldOf('lead',leadId);lp=await rpc('project',{world:lw});
    if(!(lp&&lp.x>24&&lp.x<1090&&lp.y>70&&lp.y<845&&lp.ndcZ<=1)){
      await focusStation('home');await sleep(650);
      lp=await rpc('project',{world:lw});
    }
    if(!(lp&&lp.x>24&&lp.x<1090&&lp.y>70&&lp.y<845&&lp.ndcZ<=1)){
      await ev('document.querySelector(".lab-guide [data-locate]")?.click();return 1');await settle();await sleep(600);
      lp=await rpc('project',{world:lw});
    }
    await rpc('mouse',{x:lp.x,y:lp.y,action:'move',steps:4});await sleep(230);await click(lp.x,lp.y);await sleep(320);
    held=await ev('return window.BenchGame.leads.held');
    if(held===leadId)break;
    if(held){
      const dx=210+((attempt*57)%400),dy=775+((attempt*31)%40);
      await rpc('mouse',{x:dx,y:dy,action:'move',steps:6});await sleep(160);await click(dx,dy);await sleep(300);
      log('   peeled '+held+' aside');held=null;
      const pw=await ev(`const g=window.BenchGame;const w=g.leads.leadPosition(${JSON.stringify(leadId)});return w?[w.x,w.y,w.z]:null`);
      if(pw){const a=await rpc('project',{world:pw});if(a&&a.x>24&&a.x<1090&&a.y>70&&a.y<845&&a.ndcZ<=1){await rpc('mouse',{x:a.x,y:a.y,action:'move',steps:4});await sleep(230);await click(a.x,a.y);await sleep(320);held=await ev('return window.BenchGame.leads.held');if(held===leadId)break;}}
    }
  }
  if(held!==leadId)throw new Error('could not pick lead '+leadId+' (held='+held+')');
  await clickPort(portId);
  await sleep(350);
  const after=await ev(`const g=window.BenchGame;const l=g.state.leads[${JSON.stringify(leadId)}];const t=g.hardware.targets.find(t=>t.id===${JSON.stringify(portId)}||t.slot===${JSON.stringify(portId)});return {cur:l,ok:h=>h,eq:!!t}`);
  log('   lead',leadId,'->',portId);
  return after;
}
async function clickPort(portId){
  for(let k=0;k<3;k++){
    const pos=await ev(`const g=window.BenchGame;const t=g.hardware.targets.find(t=>t.id===${JSON.stringify(portId)}||t.slot===${JSON.stringify(portId)});return t?[t.pos.x,t.pos.y,t.pos.z]:null`);
    if(!pos)throw new Error('target not found '+portId);
    let tp=await rpc('project',{world:pos});
    if(tp.x<15||tp.x>1085||tp.y<40||tp.y>845){await ev('document.querySelector(".lab-guide [data-locate]")?.click();return 1');await settle();await sleep(600);tp=await rpc('project',{world:pos});}
    await rpc('mouse',{x:tp.x,y:tp.y,action:'move',steps:8});await sleep(240);
    const cand=await ev('return window.BenchGame.leads.candidate');
    await click(tp.x,tp.y);await settle();await sleep(450);
    if(cand===portId)return true;
  }
  return false;
}
async function doPatch(a,b){
  await focusStation('board');await sleep(700);
  const w1=await worldOf('port',a),w2=await worldOf('port',b);
  let p1=await rpc('project',{world:w1});
  if(p1.x<20||p1.x>1085){await ev('document.querySelector(".lab-guide [data-locate]")?.click();return 1');await sleep(250);await ev('document.querySelector(".lab-guide [data-locate]")?.click();return 1');await settle();await sleep(350);p1=await rpc('project',{world:w1});}
  await click(p1.x,p1.y);await sleep(150);
  const held=await ev('return window.BenchGame.hardware.patchHeld');
  if(!held)throw new Error('patch not held '+a);
  const p2=await rpc('project',{world:w2});
  await rpc('mouse',{x:p2.x,y:p2.y,action:'move',steps:8});await sleep(220);await click(p2.x,p2.y);await settle();await sleep(220);
  const has=await ev(`return window.BenchGame.hardware.hasPatch(${JSON.stringify(a)},${JSON.stringify(b)})`);
  if(!has)throw new Error('patch failed '+a+' '+b);
}
async function ensureDialog(open){
  const isOpen=await ev(`return !!document.querySelector('dialog.report-reader[open]')`);
  if(open&&!isOpen){await rpc('click',{selector:'.lab-guide .guide-primary'});await sleep(700);}
}
async function fillField(key,text){
  const index=GF[key];
  if(index===undefined)throw new Error('no guideField for '+key);
  await ensureDialog(true);
  let vis=await ev(`return !!document.querySelector('dialog.report-reader[open] [data-field="${index}"]')`);
  for(let k=0;k<3&&!vis;k++){
    await ev(`const b=document.querySelector('dialog.report-reader[open] [data-next]:not([disabled])')||document.querySelector('dialog.report-reader[open] [data-prev]:not([disabled])');b&&b.click();return 1`);
    await sleep(450);
    vis=await ev(`return !!document.querySelector('dialog.report-reader[open] [data-field="${index}"]')`);
  }
  if(!vis)throw new Error('field not on page '+key+'#'+index);
  await ev(`const d=document.querySelector('dialog.report-reader[open]');const e=d.querySelector('[data-field="${index}"]');e.scrollIntoView({block:'center',inline:'center'});return 1`);
  await sleep(250);
  await rpc('click',{selector:`dialog.report-reader[open] [data-field="${index}"]`,timeout:4000});
  await rpc('key',{key:'Control+a'});await rpc('type',{text:String(text)});await rpc('key',{key:'Tab'});await sleep(90);
}
async function closeDialog(){await ev(`document.querySelector('dialog.report-reader[open] .original-close')?.click();return 1`);await sleep(250);}
const fmt=v=>typeof v==='number'?String(Number(v.toPrecision(4))):String(v);
const keyOf=new Map();
function saveKey(k,v){keyOf.set(k,v);}

sock.on('connect',async()=>{
  let done=0;
  try{
    // dismiss intro dialog if present
    await ev(`document.querySelector('dialog.controls-guide[open] .controls-guide-close')?.click();return 1`);await sleep(300);
    for(let i=0;i<maxSteps;i++){
      const g=await guide();const st=g.step;if(!st){log('no step');break;}
      const id=st.id||'';
      if(id==='done'){log('DONE: '+g.title);break;}
      if(st.browse||id.startsWith('browse:')){await ev('document.querySelector(".lab-guide [data-current]")?.click();return 1');await settle();await sleep(250);continue;}
      if(st.action==='task'){await rpc('click',{selector:'.lab-guide .guide-primary'});await sleep(600);
        await ev('document.querySelector("dialog.original-reader[open] .original-close")?.click();return 1');await sleep(400);done++;log('task: opened handout');continue;}
      if(st.action==='result'){log('RESULT: '+JSON.stringify(g.summary));break;}
      if(st.action==='submit'){log('submit: clicking primary');await rpc('click',{selector:'.lab-guide .guide-primary'});await settle();await sleep(900);
        const now=await ev(`const p=JSON.parse(localStorage.getItem('${PROG}'));return p.submitted`);
        log('SUBMITTED: '+JSON.stringify(now));break;}
      if(st.action==='report'){
        log('report step: '+id+' · '+g.title+' — '+g.summary);
        const cap=await ev(`const p=JSON.parse(localStorage.getItem('${PROG}'));return p.captures`);
        const vals=await ev(`return window.BenchGame.report.values`);
        if(id.startsWith('record:')&&/^record:\d+$/.test(id)){
          const row=Number(id.split(':')[1]);const sig=cap['signal:'+row];
          if(sig){for(let c=1;c<=6;c++){const f='0/'+row+'/'+c;if(!vals[f])await fillField(f,fmt(sig[c-1]));}await closeDialog();}
          await settle();continue;
        }
        if(id.startsWith('record:device:')){
          const m=id.match(/^record:device:(\d+):(\d+)/);const k='device:'+m[1]+':'+m[2];const v=cap[k]?.[0];
          if(v!==undefined&&!vals['1/'+m[1]+'/'+m[2]])await fillField('1/'+m[1]+'/'+m[2],fmt(v));
          await closeDialog();await settle();continue;
        }
        if(id==='diode-polarity'){
          const v1=cap['device:0:1']?.[0],v2=cap['device:0:2']?.[0];log('   diode readings',v1,v2);
          const fwdNum=(v)=>v!=='OL'&&Number.isFinite(Number(v));
          // readings: col1 red=A black=B ; col2 red=B black=A ; conduction when red on anode
          const text=fwdNum(v1)&&!fwdNum(v2)?'A 为正极（阳极），B 为负极（阴极）':'B 为正极（阳极），A 为负极（阴极）';
          await fillField('1/0/3',text);await closeDialog();await settle();continue;
        }
        if(id==='transistor-result'){
          const r=[cap['device:1:1']?.[0],cap['device:1:2']?.[0],cap['device:2:1']?.[0],cap['device:2:2']?.[0],cap['device:3:1']?.[0],cap['device:3:2']?.[0]];
          log('   transistor readings [1-2 fwd,1-2 rev,1-3 fwd,1-3 rev,2-3 fwd,2-3 rev]',r.join(', '));
          const num=(v)=>v==='OL'||v===undefined||!Number.isFinite(Number(v))?null:Number(v);
          const fwd=(v)=>{const x=num(v);return x!==null&&x>0.15&&x<1.2;};
          // pins are digits '1','2','3' (terminal names KIT.1 etc. label shown as 1/2/3)
          const P={'1,2':[r[0],r[1]],'1,3':[r[2],r[3]],'2,3':[r[4],r[5]]};
          const get=(a,b)=>{const k=[a,b].sort((x,y)=>x-y).join(',');const p=P[k];return a<b?p:[p[1],p[0]];}; // [red=a,black=b]
          let b=null,type='NPN';
          for(const cand of [1,2,3]){
            const others=[1,2,3].filter(x=>x!==cand);
            const drops=others.map(o=>{const [f,rv]=get(cand,o);return (fwd(f)&&!fwd(rv))?f:(fwd(rv)&&!fwd(f))?-1:null;});
            if(drops.every(d=>d!==null)){b=cand;type=drops.every(d=>d>0)?'NPN':'PNP';break;}
          }
          const others=[1,2,3].filter(x=>x!==b);
          const drop=(pin)=>{const [f,rv]=get(b,pin);return fwd(f)?f:(fwd(rv)?rv:null);};
          const dA=drop(others[0]),dB=drop(others[1]);
          // For a BJT in diode mode, B-E forward drop is a little larger than B-C.
          const emitter=dA>=dB?others[0]:others[1],collector=dA>=dB?others[1]:others[0];
          const vbe=dA>=dB?dA:dB;
          const material=vbe<0.5?'锗（Ge）':'硅（Si）';
          const mapping={};
          for(const pin of [1,2,3])mapping[pin]=pin===b?'基极（B）':pin===collector?'集电极（C）':'发射极（E）';
          log('   derived base=~'+b+' type='+type+' emitter=~'+emitter+' collector=~'+collector+' drops='+dA+'/'+dB+' material='+material);
          const want=[mapping[1],mapping[2],mapping[3],type,material];
          const cur=await ev(`const v=window.BenchGame.report.values;return [v['1/1/1'],v['1/1/2'],v['1/1/3'],v['1/1/4'],v['1/1/5']]`);
          for(let c=1;c<=5;c++){if(!cur[c-1])await fillField('1/1/'+c,want[c-1]);}
          await closeDialog();await settle();continue;
        }
        continue;
      }
      if(st.action==='capture'){
        const btn=await ev('const b=document.querySelector("[data-help-record]");return !!b&&!b.hidden');
        if(btn)await rpc('click',{selector:'[data-help-record]'});else await rpc('click',{selector:'.lab-guide .guide-primary'});
        await settle();await sleep(600);done++;
        const cap=await ev(`const p=JSON.parse(localStorage.getItem('${PROG}'));return {caps:p.captures,vals:window.BenchGame.report.values}`);
        const key=st.key||id;
        if(key.startsWith('signal:')){
          const row=key.split(':')[1];const sig=cap.caps[key]||[];
          for(let c=1;c<=6;c++){const f='0/'+row+'/'+c;if(!cap.vals[f]&&sig[c-1]!==undefined)await fillField(f,fmt(sig[c-1]));}
        } else if(key==='device:0:1'||key==='device:0:2'){
          const p=key.split(':');const v=cap.caps[key]?.[0];const f='1/0/'+p[2];if(!cap.vals[f]&&v!==undefined)await fillField(f,fmt(v));
        }
        await closeDialog();
        log('capture: '+id+' · '+g.title+' -> '+JSON.stringify(cap.caps[st.key]));continue;
      }      // wiring steps
      if(id.startsWith('wire:')){
        const [,leadId,portId]=id.split(':');
        if(st.aim){await clickPort(portId);await settle();await sleep(350);}
        else await doLead(leadId,portId);
        done++;continue;
      }
      if(id==='bridge'){
        const gen=await ev('return window.BenchGame.state.leads.genTip');
        await doPatch(gen,st.anchor.id);log('bridge patch',gen,st.anchor.id);done++;continue;
      }
      if(id==='sine'){ // cycle waveform to sine
        for(let k=0;k<4;k++){const w=await ev('return window.BenchGame.state.waveform');if(w==='sine')break;await clickControl('waveform','gen');await sleep(350);}
        log('waveform -> sine');done++;continue;}
      if(id.startsWith('freq:')){
        const row=Number(id.split(':')[1]);const hz=[1000,100,10000,50000][row];
        await keypad('genFreq',String(hz),'genUnit');
        const now=await ev('return window.BenchGame.state.frequency');log('keypad freq',now,'want',hz);
        if(Math.abs(now-hz)>hz*.002){log('STOP freq mismatch');break;}
        done++;continue;}
      if(id.startsWith('vpp:')){
        const row=Number(id.split(':')[1]);
        if(row<2){const txt=row===0?'0.800':'0.200';await keypad('vpp',txt,'genKiloRms');}
        else {const txt=row===2?'1.000':'3.000';await keypad('vpp',txt,'genUnit');}
        const now=await ev('return window.BenchGame.state.vpp');const want=[2.263,0.566,1,3][row];log('keypad vpp',now,'want≈',want);
        if(Math.abs(now-want)>.008){log('STOP vpp mismatch');break;}
        done++;continue;}
      if(['output'].includes(id)){const on=await ev('return window.BenchGame.state.genOn');if(!on){await clickControl('genOn','gen');await sleep(450);}log('genOn ->',await ev('return window.BenchGame.state.genOn'));done++;continue;}
      if(id==='channel'){const on=await ev('return window.BenchGame.state.ch1On');if(!on){await clickControl('ch1','scope');await sleep(450);}log('ch1 ->',await ev('return window.BenchGame.state.ch1On'));done++;continue;}
      if(id==='run'){const r=await ev('return window.BenchGame.state.scopeRunning');if(!r){await clickControl('run','scope');await sleep(450);}log('run ->',await ev('return window.BenchGame.state.scopeRunning'));done++;continue;}
      if(id==='autoset'){await clickControl('auto','scope');log('autoset clicked');done++;continue;}
      if(id==='range'){
        let ok=false;
        for(let k=0;k<10;k++){
          const s=await ev('const g=window.BenchGame;const r=g.result||{};return {idx:g.state.meterRange,meter:r.meter}');
          const ranges=[.001,.003,.01,.03,.1,.3,1,3,10];const rng=ranges[s.idx];
          if(Number.isFinite(s.meter)&&s.meter<=rng&&s.meter/rng>=.19){ok=true;log('meter range ok',rng,'reading',s.meter);break;}
          await clickControl('meterRange','millivolt');await sleep(350);
        }
        if(!ok){log('STOP meter range');break;}
        done++;continue;}
      if(['settle','meter-wait','device-wait'].includes(id)){await sleep(600);continue;}
      if(id==='output-off'){if(await ev('return window.BenchGame.state.genOn')){await clickControl('genOn','gen');await sleep(450);}log('genOn ->',await ev('return window.BenchGame.state.genOn'));done++;continue;}
      if(id==='diode-mode'){let m='';for(let k=0;k<40;k++){m=await ev('return window.BenchGame.state.dmmMode');if(m==='DIODE')break;await clickControl('dmmMode','dmm');await sleep(220);}log('dmmMode ->',m,'idx',await ev('return window.BenchGame.state.dmmIndex'));if(m!=='DIODE'){log('STOP diode mode');break;}done++;continue;}
      if(id==='dmm-live'){if(await ev('return window.BenchGame.state.dmmHold')){await clickControl('dmmHold','dmm');await sleep(300);}if(await ev('return window.BenchGame.state.dmmRelativeOn')){await clickControl('dmmRel','dmm');await sleep(300);}log('dmm hold/rel cleared');done++;continue;}
      if(id==='device-fault'){log('STOP device-fault: '+g.summary);break;}
      if(id.startsWith('record:')){continue;}
      // device rows / wiring inside device measurement use same wire: ids handled above
      log('STOP unhandled step: '+id+' · '+g.title+' — '+g.summary);break;
    }
  }catch(e){log('ERROR: '+String(e&&e.message||e));}
  try{log('--- guide now: '+JSON.stringify((await guide()).title));}catch{}
  sock.end();setTimeout(()=>process.exit(0),60);
});