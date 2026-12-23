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
  for(const f of tries){
    await focusStation(f);const w=await worldOf('control',key);if(!w)continue;
    let ok=false;
    for(let a=0;a<5;a++){
      const p=await rpc('project',{world:w});
      if(p&&p.x>24&&p.x<1090&&p.y>70&&p.y<845){ok=true;break;}
      // nudge view by dragging canvas so the control is no longer under the guide panel
      const sx=560,sy=470,dx=(p&&p.x>=1090)?-130:40;
      await rpc('mouse',{x:sx,y:sy,action:'move',steps:2});await rpc('mouse',{x:sx,y:sy,action:'down',steps:1});
      await rpc('mouse',{x:sx+dx,y:sy,action:'move',steps:8});await rpc('mouse',{x:sx+dx,y:sy,action:'up',steps:1});
      await settle();await sleep(300);
    }
    const p=await clickWorld(w);if(ok&&p){await settle();return p;}
    if(p){await settle();return p;}
  }
  throw new Error('control not found '+key);
}
async function doPatch(a,b){
  await focusStation('board');await sleep(750);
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
  await focusStation('board');await sleep(750);
  const key=[a,b].sort().join('/');
  for(let attempt=0;attempt<10;attempt++){
    const info=await rpc('eval',{code:`const g=window.BenchGame;const j=g.hardware.jumpPlugs.find(j=>j.key===${JSON.stringify(key)});if(!j)return null;const l=Object.values(g.state.leads||{});return {a:j.aWorld,b:j.bWorld,occ:[l.includes(j.a),l.includes(j.b)],n:g.hardware.jumpPlugs.length}`});
    if(!info)return;
    // if a lead occupies one end, prefer the other; otherwise prefer the end with fewer stacked plugs (top-most is the last added)
    const stacks=await rpc('eval',{code:`const g=window.BenchGame;const st={};for(const j of g.hardware.jumpPlugs){for(const e of [j.a,j.b])st[e]=(st[e]||0)+1;}return st`});
    let ends=(info.occ[0]&&!info.occ[1])?['b','a']:['a','b'];
    const tries=[];
    for(const e of ends){
      const p=await rpc('project',{world:info[e]});
      if(p.x<25||p.x>1080||p.y<60||p.y>840)continue;
      let done=false;
      for(const [ox,oy] of [[0,0],[0,-4],[-3,-3],[0,-8],[3,-3],[0,-12],[0,4],[-4,4],[4,4],[0,-16]]){
        const x=p.x+ox,y=p.y+oy;
        await rpc('mouse',{x,y,action:'move',steps:3});await sleep(170);
        const tip=await rpc('eval',{code:'return document.getElementById("pointer-tip")?.textContent||""'});
        if(!tip.includes('点击拔线'))continue;
        await click(x,y);await settle();await sleep(320);
        const now=await rpc('eval',{code:`return {has:window.BenchGame.hardware.hasPatch(${JSON.stringify(a)},${JSON.stringify(b)}),keys:window.BenchGame.hardware.jumpPlugs.map(j=>j.key)}`});
        if(!now.has)return;
        if(now.keys.length<info.n){log('   (removed another plug at crowded node: '+tip.trim()+')');}
        done=true;break;
      }
      if(done)break;
    }
    await focusStation('board');await sleep(600);
    // new stack picture next round
  }
  throw new Error('unpatch failed '+key);
}
async function doLead(leadId,portId){
  // pick up the lead (overview first, use locate if offscreen)
  await home();
  let lw=await worldOf('lead',leadId),lp=null,held=null;
  for(let attempt=0;attempt<12;attempt++){
    await rpc('key',{key:'Home'});await settle();await sleep(650);
    lw=await worldOf('lead',leadId);lp=await rpc('project',{world:lw});
    if(!(lp&&lp.x>24&&lp.x<1090&&lp.y>70&&lp.y<845&&lp.ndcZ<=1)){
      await rpc('eval',{code:'document.querySelector(".lab-guide [data-locate]")?.click();return 1'});await sleep(250);await rpc('eval',{code:'document.querySelector(".lab-guide [data-locate]")?.click();return 1'});await settle();await sleep(450);
      lp=await rpc('project',{world:lw});
    }
    await rpc('mouse',{x:lp.x,y:lp.y,action:'move',steps:3});await sleep(120);
    await click(lp.x,lp.y);await sleep(280);
    held=await rpc('eval',{code:'return window.BenchGame.leads.held'});
    if(held===leadId)break;
    if(held){ // peel the wrongly picked lead off the pile so the wanted one becomes reachable
      const dx=210+((attempt*57)%400),dy=775+((attempt*31)%40);
      await rpc('mouse',{x:dx,y:dy,action:'move',steps:6});await sleep(180);await click(dx,dy);await sleep(320);
      log('   peeled '+held+' aside');
      held=null;
      const ev=await rpc('eval',{code:`const g=window.BenchGame;const w=g.leads.leadPosition(${JSON.stringify(leadId)});return w?[w.x,w.y,w.z]:null`});
      if(ev){const a=await rpc('project',{world:ev});if(a&&a.x>24&&a.x<1090&&a.y>70&&a.y<845&&a.ndcZ<=1){await rpc('mouse',{x:a.x,y:a.y,action:'move',steps:3});await sleep(120);await click(a.x,a.y);await sleep(280);held=await rpc('eval',{code:'return window.BenchGame.leads.held'});if(held===leadId)break;}}
    }
  }
  if(held!==leadId)throw new Error('could not pick lead '+leadId+' (held='+held+')');
  if(!portId){
    const idx=[...leadId].reduce((s,c)=>s+c.charCodeAt(0),0)%7;
    const dx=240+idx*52,dy=780;
    for(let k=0;k<3;k++){await rpc('mouse',{x:dx,y:dy,action:'move',steps:6});await sleep(140);await click(dx,dy);await sleep(220);const cur=await rpc('eval',{code:`return window.BenchGame.state.leads[${JSON.stringify(leadId)}]`});if(!cur)return;}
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
      if(st.browse||st.id.startsWith('browse:')){
        await rpc('eval',{code:'document.querySelector(".lab-guide [data-current]")?.click();return 1'});
        await settle();await sleep(300);log('exit browse -> '+(await guide()).title);continue;
      }
      if(st.action==='task'){await rpc('click',{selector:'.lab-guide .guide-primary'});await sleep(600);
        await rpc('click',{selector:'dialog.original-reader[open] button.original-close'}).catch(()=>{});await sleep(400);done++;log('task: opened handout');continue;}
      if(st.action==='advance'){await rpc('click',{selector:'.lab-guide .guide-primary'});await settle();await sleep(350);log('advance: '+g.title);done++;continue;}
      if(st.action==='report'){
        const hasRecord=await rpc('eval',{code:'const b=document.querySelector("[data-help-record]");return !!b&&!b.hidden'});
        if(hasRecord){await rpc('click',{selector:'[data-help-record]'});}
        else {await rpc('click',{selector:'.lab-guide .guide-primary'});await sleep(400);const r=await rpc('eval',{code:'const b=[...document.querySelectorAll("dialog.report-reader[open] button")].find(b=>b.textContent.includes("返回实验台")||b.textContent.includes("关闭"));return b?b.textContent:null'});if(r)await rpc('click',{selector:'dialog.report-reader[open] button.original-close'}).catch(()=>{});}
        await settle();await sleep(450);done++;const g2=await guide();log('report step: '+g.title+' -> '+g2.title+(hasRecord?' [record]':' [primary]'));continue;}
      if(['submit','result'].includes(st.action)){log('STOP at '+st.id+' · '+g.title+' — '+g.summary);break;}
      if(st.action==='capture'){
        const hasRecord=await rpc('eval',{code:'const b=document.querySelector("[data-help-record]");return !!b&&!b.hidden'});
        if(hasRecord)await rpc('click',{selector:'[data-help-record]'});else await rpc('click',{selector:'.lab-guide .guide-primary'});
        await settle();await sleep(450);done++;
        const g2=await guide();log('capture: '+(g2.step?.id?.startsWith('measure')?g2.step.id.split(':').slice(0,2).join(':')+' now '+g2.title:g2.title)+(hasRecord?' [record]':' [primary]'));
        continue;}
      const au=st.automation;
      if(!au){log('STOP (no automation): '+st.id+' · '+g.title+' — '+g.summary);break;}
      if(au.type==='patch'){ const pa=st.anchor.id,pb=st.secondary.id; if(au.connected===false||st.id.includes(':off:'))await doUnpatch(pa,pb);else await doPatch(pa,pb); await settle();await sleep(250);log('patch',au.connected?'on':'off',au.a,au.b,pa,pb);done++;continue;}
      if(au.type==='lead'){ await doLead(au.id,au.port); await settle(); await sleep(300); done++; continue;}
      if(au.type==='casePower'){ const p=await rpc('eval',{code:'return window.BenchGame.hardware.settings.power'}); if(p!==au.enabled){await clickControl('case:POWER');await sleep(500);} log('power ->',au.enabled);done++;continue;}
      if(au.type==='chip'){
        const cp=async()=>await rpc('eval',{code:'const c=window.BenchGame.hardware.chipHolder;return {phase:c.phase,installed:c.installed,p:{home:c.positions.home.toArray(),pocket:c.positions.pocket.toArray(),seat:c.positions.seat.toArray()}}'});
        let c=await cp();log('chip phase',c.phase);
        await focusStation('board');await sleep(300);
        const go=async(pt,wait=550)=>{const p=await rpc('project',{world:pt});await rpc('mouse',{x:p.x,y:p.y,action:'move',steps:8});await sleep(300);await click(p.x,p.y);await settle();await sleep(wait);};
        if(c.phase==='parked'){await go(c.p.home);c=await cp();}
        if(c.phase==='tool'){await go(c.p.pocket);c=await cp();}
        if(c.phase==='chip'){await go(c.p.seat,900);c=await cp();}
        if(c.phase==='return'){await go(c.p.home,500);c=await cp();}
        log('chip now phase='+c.phase+' installed='+c.installed);
        if(!c.installed){log('STOP chip install failed');break;}
        done++;continue;}
      if(au.type==='adjust'&&au.key==='case:POT2'){
        await focusStation('board');await sleep(750);
        let n=0,steady=false,info={};
        while(n<60){
          info=await rpc('eval',{code:'const g=window.BenchGame;const r=g.result||{};return {f:g.hardware.settings.feedback,osc:!!r.oscillating,set:!!r.settling,vpp:r.scope?.vpp1,d:r.distortion,dir:r.oscillating?1:-1}'});
          steady=info.osc&&info.set&&info.vpp>0&&(!Number.isFinite(info.d)||info.d<=.12);
          if(steady)break;
          const ctl=await worldOf('control',au.key);const p=await rpc('project',{world:ctl});
          let moved=false;
          for(const dd of [info.dir,-info.dir]){
            const dx=dd*26.4;const before=info.f;
            await rpc('mouse',{x:p.x,y:p.y,action:'move',steps:3});await sleep(120);
            await rpc('mouse',{x:p.x,y:p.y,action:'down',steps:1});await sleep(70);
            await rpc('mouse',{x:p.x+dx,y:p.y,action:'move',steps:8});await sleep(110);
            await rpc('mouse',{x:p.x+dx,y:p.y,action:'up',steps:1});await sleep(300);
            const now=await rpc('eval',{code:'return window.BenchGame.hardware.settings.feedback'});
            if(n<3)log('   pot drag dd='+dd+' at '+Math.round(p.x)+','+Math.round(p.y)+' f '+before+'->'+now);
            if(now!==before){moved=true;break;}
          }
          n++;
          if(!moved){log('   POT2 not moving (f='+info.f+')');break;}
          const gnow=await guide();if(gnow.step?.id!==st.id){steady=true;break;}
        }
        await settle();
        log('adjust POT2 -> feedback',info.f,'steady',steady,'drag',n,JSON.stringify(info));
        if(!steady){log('STOP adjust POT2 failed');break;}
        done++;continue;}
      if(au.type==='adjust'){
        const skey=au.key==='case:DC.1'?'dc1':au.key==='case:DC.2'?'dc2':au.key.replace('case:','');
        const readVal=async()=>await rpc('eval',{code:`return window.BenchGame.hardware.settings[${JSON.stringify(skey)}]??null`});
        const target=parseFloat(g.title.match(/调到\s*(-?[\d.]+)\s*V/)?.[1]??'NaN');
        let cur=await readVal();let last=cur,n=0;
        await focusStation('board');await sleep(750);
        while(Math.abs(cur-target)>=.025&&n<14){
          const ctl=await worldOf('control',au.key);if(!ctl){log('STOP no control '+au.key);break;}
          const p=await rpc('project',{world:ctl});
          let steps=Math.round((target-cur)/.1);if(steps===0)steps=Math.sign(target-cur);
          const cap=Math.max(-15,Math.min(15,steps));const dx=cap*13.2;
          await rpc('mouse',{x:p.x,y:p.y,action:'move',steps:3});await sleep(150);
          await rpc('mouse',{x:p.x,y:p.y,action:'down',steps:1});await sleep(80);
          await rpc('mouse',{x:p.x+dx,y:p.y,action:'move',steps:8});await sleep(120);
          await rpc('mouse',{x:p.x+dx,y:p.y,action:'up',steps:1});await sleep(250);
          cur=await readVal();n++;
          if(cur===last){break;}
          last=cur;
        }
        await settle();
        log('adjust',au.key,'target',target,'-> now',cur,'clicks',n);
        if(Math.abs(cur-target)>=.025){log('STOP adjust failed '+au.key+' cur='+cur+' target='+target);break;}
        done++;continue;}
      if(au.type==='setting'){
        const cur=await rpc('eval',{code:`return window.BenchGame.state[${JSON.stringify(au.key)}]`});
        if(cur===au.value){log('setting already '+au.key);done++;continue;}
        if(au.key==='vpp'||au.key==='frequency'){
          const ctl=au.key==='vpp'?'vpp':'genFreq';
          await clickControl(ctl,'gen');await sleep(350);
          const wantRaw=au.key==='vpp'?parseFloat(g.title.match(/设置\s*([\d.]+)/)?.[1]??au.value):au.value;
          const want=au.key==='vpp'?Math.round(wantRaw*100)/100:wantRaw;
          const digits=String(want);
          for(const ch of digits){
            const dc=ch==='.'?'digit.':('digit'+ch);
            await clickControl(dc,'gen');await sleep(150);
          }
          await clickControl('genUnit','gen');await sleep(400);
          const now=await rpc('eval',{code:`return window.BenchGame.state[${JSON.stringify(au.key)}]`});
          log('keypad',ctl,'=',now,'want',want);
          const okk=au.key==='vpp'?Math.abs(now-want)<.0011:Math.abs(now-au.value)<au.value*.005;
          if(!okk){log('   keypad mismatch',ctl,now,'want',want);break;}
          done++;continue;}
        const cmap={ch1On:'ch1',ch2On:'ch2',scopeRunning:'run',genOn:'genOn',waveform:'waveform',dmmMode:'dmmMode'};
        const key=cmap[au.key];
        if(!key){log('STOP setting: '+st.id+' · '+g.title+' — '+g.summary);break;}
        await clickControl(key,st.anchor.station);await sleep(450);
        let now=await rpc('eval',{code:`return window.BenchGame.state[${JSON.stringify(au.key)}]`});
        for(let tries=0;tries<8&&now!==au.value&&(key==='waveform'||key==='dmmMode');tries++){await clickControl(key,st.anchor.station);await sleep(400);now=await rpc('eval',{code:`return window.BenchGame.state[${JSON.stringify(au.key)}]`});}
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

