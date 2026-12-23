// Semi-automatic walker for the lab3d course guide: performs patch / lead / power / capture steps with real mouse clicks.
// Usage: node walk.mjs [maxSteps=60]
import net from 'node:net';
const port=Number(process.env.LAB_PORT||8790);
const maxSteps=Number(process.argv[2]||60);
const sock=net.connect(port,'127.0.0.1');let buf='',n=1;const wait=new Map();
sock.on('data',c=>{buf+=c;let i;while((i=buf.indexOf('\n'))>=0){const m=JSON.parse(buf.slice(0,i));buf=buf.slice(i+1);const w=wait.get(m._id);wait.delete(m._id);w&&(m.error?w.rej(new Error(m.error)):w.res(m.result));}});
const rpc=(cmd,a={})=>new Promise((res,rej)=>{const _id=n++;wait.set(_id,{res,rej});sock.write(JSON.stringify({...a,cmd,_id})+'\n');});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const log=(...a)=>console.log(...a);
async function settle(){await rpc('settle');await sleep(120);}
async function guide(){return await rpc('guide',{});}
async function worldOf(kind,id,extra={}){return await rpc('worldOf',{kind,id,...extra});}
async function click(x,y,{steps=1,delay=30}={}){await rpc('mouse',{x,y,action:'click',steps,delay});}
async function focusStation(s){await rpc('eval',{code:`window.BenchGame.focus(${JSON.stringify(s)});return 1`});await settle();await sleep(140);}
async function home(){await focusStation('home');await sleep(180);}
async function clickWorld(w,{focus}={}){if(focus){await focusStation(focus);}const p=await rpc('project',{world:w});if(!p||p.x<10||p.x>1430)return null;await rpc('mouse',{x:p.x,y:p.y,action:'move',steps:2});await sleep(40);await click(p.x,p.y);return p;}
async function clickControl(key,focus){
  const tries=focus?[focus,'board']:['board'];
  for(const f of tries){await focusStation(f);const w=await worldOf('control',key);if(!w)continue;const p=await clickWorld(w);if(p){await settle();return p;}}
  throw new Error('control not found '+key);
}
async function doPatch(a,b){
  await focusStation('board');
  const w1=await worldOf('port',a),w2=await worldOf('port',b);
  let p1=await rpc('project',{world:w1});
  if(p1.x<20||p1.x>1080){const l=await rpc('eval',{code:'document.querySelector(".lab-guide [data-locate]")?.click();return 1'});await sleep(250);await rpc('eval',{code:'document.querySelector(".lab-guide [data-locate]")?.click();return 1'});await settle();await sleep(300);p1=await rpc('project',{world:w1});}
  await click(p1.x,p1.y);await sleep(120);
  const held=await rpc('eval',{code:'return window.BenchGame.hardware.patchHeld'});
  if(!held){throw new Error('patch not held '+a);}
  let p2=await rpc('project',{world:w2});
  await rpc('mouse',{x:p2.x,y:p2.y,action:'move',steps:8});await sleep(220);
  await click(p2.x,p2.y);await settle();await sleep(220);
  const has=await rpc('eval',{code:`return window.BenchGame.hardware.hasPatch(${JSON.stringify(a)},${JSON.stringify(b)})`});
  if(!has)throw new Error('patch failed '+a+' '+b);
}
async function doUnpatch(a,b){
  await focusStation('board');await sleep(250);
  const key=[a,b].sort().join('/');
  const info=await rpc('eval',{code:`const g=window.BenchGame;const j=g.hardware.jumpPlugs.find(j=>j.key===${JSON.stringify(key)});if(!j)return null;const l=Object.values(g.state.leads||{});return {a:j.aWorld,b:j.bWorld,occ:[l.includes(j.a),l.includes(j.b)]}`});
  if(!info)throw new Error('no patch '+key);
  let ends=(info.occ[0]&&!info.occ[1])?['b','a']:['a','b'];
  for(const e of ends){
    const p=await rpc('project',{world:info[e]});
    if(p.x<25||p.x>1080||p.y<60||p.y>840)continue;
    await rpc('mouse',{x:p.x,y:p.y,action:'move',steps:4});await sleep(160);await click(p.x,p.y);await settle();await sleep(250);
    const has=await rpc('eval',{code:`return window.BenchGame.hardware.hasPatch(${JSON.stringify(a)},${JSON.stringify(b)})`});
    if(!has)return;
    // maybe we picked a different patch / a lead: cancel and try the other end
    await rpc('key',{key:'Escape'});await sleep(250);await focusStation('board');await sleep(200);
  }
  throw new Error('unpatch failed '+key);
}
async function doLead(leadId,portId){
  // pick up the lead (overview first, use locate if offscreen)
  await home();
  let lw=await worldOf('lead',leadId);let lp=await rpc('project',{world:lw});
  if(lp.x<30||lp.x>1080){await rpc('eval',{code:'document.querySelector(".lab-guide [data-locate]")?.click();return 1'});await sleep(250);await rpc('eval',{code:'document.querySelector(".lab-guide [data-locate]")?.click();return 1'});await settle();await sleep(300);lw=await worldOf('lead',leadId);lp=await rpc('project',{world:lw});}
  await rpc('mouse',{x:lp.x,y:lp.y,action:'move',steps:3});await sleep(80);await click(lp.x,lp.y);await sleep(250);
  let held=await rpc('eval',{code:'return window.BenchGame.leads.held'});
  if(held!==leadId){await home();lw=await worldOf('lead',leadId);lp=await rpc('project',{world:lw});await click(lp.x,lp.y);await sleep(250);held=await rpc('eval',{code:'return window.BenchGame.leads.held'});}
  if(held!==leadId)throw new Error('could not pick lead '+leadId+' (held='+held+')');
  if(!portId){
    for(let k=0;k<3;k++){await rpc('mouse',{x:330,y:742,action:'move',steps:6});await sleep(120);await click(330,742);await sleep(180);const cur=await rpc('eval',{code:`return window.BenchGame.state.leads[${JSON.stringify(leadId)}]`});if(!cur)return;}
    throw new Error('unplug lead failed '+leadId);
  }
  const pos=await rpc('eval',{code:`const g=window.BenchGame;const t=g.hardware.targets.find(t=>t.id===${JSON.stringify(portId)}||t.slot===${JSON.stringify(portId)});return t?[t.pos.x,t.pos.y,t.pos.z]:null`});
  if(!pos)throw new Error('target not found '+portId);
  let tp=await rpc('project',{world:pos});
  if(tp.x<15||tp.x>1085||tp.y<40||tp.y>840){await rpc('eval',{code:'document.querySelector(".lab-guide [data-locate]")?.click();return 1'});await sleep(250);await rpc('eval',{code:'document.querySelector(".lab-guide [data-locate]")?.click();return 1'});await settle();await sleep(300);tp=await rpc('project',{world:pos});}
  await rpc('mouse',{x:tp.x,y:tp.y,action:'move',steps:8});await sleep(250);
  let cand=await rpc('eval',{code:'const l=window.BenchGame.leads;return l.candidate'});
  if(cand!==portId&&cand!==null){ // try portPos if base is off
  }
  await click(tp.x,tp.y);await settle();await sleep(500);
  const after=await rpc('eval',{code:`return window.BenchGame.state.leads[${JSON.stringify(leadId)}]`});
  if(!after){ // retry once at portPos
    const pp=await worldOf('port',portId);const p2=await rpc('project',{world:pp});await rpc('mouse',{x:p2.x,y:p2.y,action:'move',steps:6});await sleep(200);await click(p2.x,p2.y);await settle();await sleep(450);
    const a2=await rpc('eval',{code:`return window.BenchGame.state.leads[${JSON.stringify(leadId)}]`});if(!a2)throw new Error('lead '+leadId+' failed to attach '+portId+' (cand='+cand+')');
  }
  log('   lead',leadId,'->',portId,'cand='+cand);
}
sock.on('connect',async()=>{
  let done=0;
  try{
    for(let i=0;i<maxSteps;i++){
      const g=await guide();const st=g.step;if(!st){log('no step');break;}
      if(st.id==='done'){log('DONE: '+g.title);break;}
      if(st.action==='task'){await rpc('click',{selector:'.lab-guide .guide-primary'});await sleep(600);
        await rpc('click',{selector:'dialog.original-reader[open] button.original-close'}).catch(()=>{});await sleep(400);done++;log('task: opened handout');continue;}
      if(['report','submit','result'].includes(st.action)){log('STOP at '+st.id+' · '+g.title+' — '+g.summary);break;}
      if(st.action==='capture'){
        const hasRecord=await rpc('eval',{code:'const b=document.querySelector("[data-help-record]");return !!b&&!b.hidden'});
        if(hasRecord)await rpc('click',{selector:'[data-help-record]'});else await rpc('click',{selector:'.lab-guide .guide-primary'});
        await settle();await sleep(450);done++;
        const g2=await guide();log('capture: '+(g2.step?.id?.startsWith('measure')?g2.step.id.split(':').slice(0,2).join(':')+' now '+g2.title:g2.title)+(hasRecord?' [record]':' [primary]'));
        continue;}
      const au=st.automation;
      if(!au){log('STOP (no automation): '+st.id+' · '+g.title+' — '+g.summary);break;}
      if(au.type==='patch'){ const pa=st.anchor.id,pb=st.secondary.id; if(st.id.includes(':off:'))await doUnpatch(pa,pb);else await doPatch(pa,pb); await settle();await sleep(250);log('patch',au.connected?'on':'off',au.a,au.b,pa,pb);done++;continue;}
      if(au.type==='lead'){ await doLead(au.id,au.port); await settle(); await sleep(300); done++; continue;}
      if(au.type==='casePower'){ const p=await rpc('eval',{code:'return window.BenchGame.hardware.settings.power'}); if(p!==au.enabled){await clickControl('case:POWER');await sleep(500);} log('power ->',au.enabled);done++;continue;}
      if(au.type==='setting'){
        const cur=await rpc('eval',{code:`return window.BenchGame.state[${JSON.stringify(au.key)}]`});
        const tol=st.id==='amplitude'||st.id==='freq'?null:null;
        if(cur===au.value){log('setting already '+au.key);done++;continue;}
        const cmap={ch1On:'ch1',ch2On:'ch2',scopeRunning:'run',genOn:'genOn',waveform:'waveform',dmmMode:'dmm'};
        const key=cmap[au.key];
        if(!key){log('STOP setting: '+st.id+' · '+g.title+' — '+g.summary);break;}
        await clickControl(key,st.anchor.station);await sleep(450);
        const now=await rpc('eval',{code:`return window.BenchGame.state[${JSON.stringify(au.key)}]`});
        log('control',key,'->',au.key,'=',JSON.stringify(now),now===au.value?'OK':'MISMATCH want '+au.value);
        if(now!==au.value){break;}
        done++;continue;}
      if(au.type==='device'){ const cid=st.anchor.id; await clickControl(cid,st.anchor.station); await sleep(500); const g2=await guide(); log('device',cid,'->',g2.step?.id); done++; continue;}
      log('STOP automation '+au.type+': '+st.id+' · '+g.title+' — '+g.summary);break;
    }
  }catch(e){log('ERROR: '+String(e.message||e));}
  log('--- guide now: '+JSON.stringify((await guide()).title));
  sock.end();setTimeout(()=>process.exit(0),60);
});