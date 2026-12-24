// Lab 08 real-student walker: drives the guided timeline with real mouse clicks, typing and knobs.
// Usage: LAB_PORT=8794 node walk08.mjs [maxActions=120]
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
async function getStep(){return await ev(`const g=window.BenchGame;const s=g.guide?.step;if(!s)return null;return {id:s.id,title:s.title,text:s.text,action:s.action,phase:s.phase,anchor:s.anchor,secondary:s.secondary,automation:s.automation,aim:s.aim,expected:s.expected,portName:s.portName,complete:s.complete,waiting:s.waiting,reading:s.reading,key:s.key};`);}
async function worldOf(kind,id){return await rpc('worldOf',{kind,id});}
async function click(x,y){await rpc('mouse',{x,y,action:'click',steps:1,delay:30});}
async function moveClick(x,y){await rpc('mouse',{x,y,action:'move',steps:6});await sleep(220);await click(x,y);}
async function focusStation(s){if(s==='home'){await ev('window.BenchGame.home(true);return 1');await settle();await sleep(300);}else{await ev(`window.BenchGame.focus(${JSON.stringify(s)});return 1`);await settle();await sleep(950);}}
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
async function dragControl(key,focus,dxTotal){
  const tries=focus?[focus,'board']:['board'];
  for(const f of tries){
    await focusStation(f);const w=await worldOf('control',key);if(!w)continue;
    for(let a=0;a<6;a++){
      const p=await projectWorld(w);
      if(p&&p.x>24&&p.x<1085&&p.y>74&&p.y<845){
        await rpc('mouse',{x:p.x,y:p.y,action:'move',steps:4});await sleep(160);
        await rpc('mouse',{x:p.x,y:p.y,action:'down',steps:1});await sleep(30);
        await rpc('mouse',{x:p.x+dxTotal,y:p.y,action:'move',steps:8});await sleep(30);
        await rpc('mouse',{x:p.x+dxTotal,y:p.y,action:'up',steps:1});await settle();await sleep(180);return p;
      }
      const sx=560,sy=470,dx=(p&&p.x>=1085)?-140:50;
      await rpc('mouse',{x:sx,y:sy,action:'move',steps:2});await rpc('mouse',{x:sx,y:sy,action:'down',steps:1});
      await rpc('mouse',{x:sx+dx,y:sy,action:'move',steps:8});await rpc('mouse',{x:sx+dx,y:sy,action:'up',steps:1});
      await settle();await sleep(320);
    }
  }
  throw new Error('drag control not found '+key);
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
    await moveClick(330,795);await settle();await sleep(450);
    const now=await ev(`return window.BenchGame.state.leads[${JSON.stringify(leadId)}]`);
    log('   unplug',leadId,'->',now);
    if(now)throw new Error('unplug failed '+leadId);
    return;
  }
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
async function clickScreen(p){await rpc('mouse',{x:p.x,y:p.y,action:'move',steps:6});await sleep(220);await click(p.x,p.y);}
async function chipPoint(id){const w=await worldOf('chip',id);return w?await projectWorld(w):null;}
async function chipState(){return await ev('const h=window.BenchGame.hardware.chipHolder;return {phase:h.phase,installed:h.installed,chip:window.BenchGame.hardware.settings.chip};');}
async function doChip(){
  // The chip tray sits beside the box; overview shows tray, pocket and socket together.
  await ev('window.BenchGame.home(true);return 1');await settle();await sleep(350);
  let st=await chipState();
  for(let k=0;k<6&&st.phase==='parked';k++){
    let p=await chipPoint('home');
    if(!inSafe(p)){log('   chip home offscreen',JSON.stringify(p));await clickLocate();await sleep(500);p=await chipPoint('home');}
    if(!inSafe(p))throw new Error('chip holder offscreen '+JSON.stringify(p));
    await clickScreen(p);await settle();await sleep(400);st=await chipState();
  }
  if(st.phase!=='tool')throw new Error('chip clamp not picked '+JSON.stringify(st));
  for(let k=0;k<6&&st.phase==='tool';k++){
    let p=await chipPoint('pocket');
    if(!inSafe(p)){await clickLocate();await sleep(500);p=await chipPoint('pocket');}
    await clickScreen(p);await settle();await sleep(320);st=await chipState();
  }
  if(st.phase!=='chip')throw new Error('chip not clamped '+JSON.stringify(st));
  let seat=await chipPoint('seat');
  if(!inSafe(seat))throw new Error('chip socket offscreen '+JSON.stringify(seat));
  await rpc('mouse',{x:seat.x,y:seat.y,action:'move',steps:12});await sleep(650);
  const tip=await ev('return window.BenchGame.hardware.chipHolder.describe(window.BenchGame.raycaster.ray)');
  log('   chip over socket:',tip);
  await clickScreen(seat);await sleep(1300);await settle();st=await chipState();
  if(!st.installed)throw new Error('chip insert failed '+JSON.stringify(st));
  for(let k=0;k<6&&st.phase!=='parked';k++){
    let p=await chipPoint('home');
    if(!inSafe(p)){await clickLocate();await sleep(400);p=await chipPoint('home');}
    await clickScreen(p);await sleep(480);st=await chipState();
  }
  if(st.phase!=='parked')throw new Error('chip clamp not parked '+JSON.stringify(st));
  log('   chip inserted and clamp parked');
}
// ---- report helpers (real clicks + typing + sketch drags) ----
const pageFreqs=[800,900,950,1000,1050,1100,1200,1300];
const staticReport={
  '0:0':'验收学生','0:1':'20240009',
  '0:3':'RC 串并联选频网络振荡频率 f = 1/(2πRC)，起振条件 AF > 1，反馈系数 F = 1/3。',
  '0:4':'串联负反馈','0:5':'994.7','0:6':'3.000',
  '1:23':'C₆ 是发射极旁路电容，对交流信号可视为短路，减小了交流通路中的负反馈，使电压增益提高；移除 C₆ 后交流负反馈增强、增益下降，输出幅值明显减小甚至停振。'
};
const linePts=(a,b,step=6)=>{const n=Math.max(1,Math.round(Math.hypot(b[0]-a[0],b[1]-a[1])/step));return Array.from({length:n+1},(_,i)=>[+(a[0]+(b[0]-a[0])*i/n).toFixed(1),+(a[1]+(b[1]-a[1])*i/n).toFixed(1)]);};
const rectPts=(x1,y1,x2,y2)=>[linePts([x1,y1],[x2,y1]),linePts([x2,y1],[x2,y2]),linePts([x2,y2],[x1,y2]),linePts([x1,y2],[x1,y1])];
function oscSketch(){
  // RC series-parallel oscillator schematic, viewBox 508x280.
  const s=[];
  s.push(linePts([300,110],[380,140]),linePts([380,140],[300,170]),linePts([300,170],[300,110]));
  s.push(linePts([380,140],[464,140]),linePts([456,135],[468,140]),linePts([456,145],[468,140]));
  s.push(linePts([432,140],[432,68]),linePts([432,68],[254,68]));
  s.push(...rectPts(216,58,254,78),linePts([216,68],[184,68]));
  s.push(linePts([176,56],[176,80]),linePts([166,56],[166,80]));
  s.push(linePts([166,68],[140,68]),linePts([140,68],[140,152]),linePts([140,152],[300,152]));
  s.push(linePts([168,152],[168,194]),...rectPts(158,194,178,224),linePts([168,224],[168,244]));
  s.push(linePts([146,244],[190,244]),linePts([154,251],[182,251]),linePts([162,258],[174,258]));
  s.push(linePts([300,128],[256,128]),linePts([256,128],[256,232]),linePts([256,232],[366,232]));
  s.push(...rectPts(366,222,406,242),linePts([406,232],[444,232]),linePts([444,232],[444,140]));
  s.push(linePts([256,232],[256,250]),linePts([238,250],[274,250]),linePts([246,257],[266,257]));
  // plus / minus marks
  s.push(linePts([312,148],[324,148]),linePts([318,142],[318,154]));
  s.push(linePts([312,124],[324,124]));
  return s;
}
function waveSketch(vb){
  const [x0,y0,w,h]=vb;const strokes=[];const n=90;
  for(const [frac,amp] of [[0.35,0.26],[0.75,0.30]]){
    const cy=y0+h*frac;const pts=[];
    for(let i=0;i<=n;i++){const t=i/n;pts.push([+(x0+w*(0.08+0.84*t)).toFixed(1),+(cy-amp*h*Math.sin(t*Math.PI*4)).toFixed(1)]);}
    strokes.push(pts);
  }
  return strokes;
}
async function dialogOpen(){return await ev(`return !!document.querySelector('dialog.report-reader[open]')`);}
async function gotoPage(p){
  for(let k=0;k<5;k++){
    const cur=await ev(`const d=document.querySelector('dialog.report-reader[open]');return d?d.querySelector('output[data-page]')?.textContent:'closed'`);
    if(!cur||cur==='closed')throw new Error('report dialog not open');
    const now=Number(cur.split('/')[0].trim())-1;
    if(now===p)return;
    const sel=now<p?'dialog.report-reader[open] [data-next]':'dialog.report-reader[open] [data-prev]';
    await rpc('click',{selector:sel});await sleep(420);
  }
  throw new Error('could not go to page '+p);
}
async function drawStrokes(field,strokes){
  const info=await ev(`const d=document.querySelector('dialog.report-reader[open]');const s=d.querySelector('[data-field="${field}"]');s.scrollIntoView({block:'center'});const r=s.getBoundingClientRect();return {r:[r.x,r.y,r.width,r.height],vb:(s.getAttribute('viewBox')||'0 0 508 250').split(' ').map(Number)}`);
  await sleep(300);
  const info2=await ev(`const d=document.querySelector('dialog.report-reader[open]');const s=d.querySelector('[data-field="${field}"]');const r=s.getBoundingClientRect();return [r.x,r.y,r.width,r.height]`);
  const [rx,ry,rw,rh]=info2;const [vx,vy,vw,vh]=info.vb;
  const toPx=([x,y])=>[rx+(x-vx)/vw*rw,ry+(y-vy)/vh*rh];
  for(const stroke of strokes){
    const pts=stroke.map(toPx);
    await rpc('mouse',{x:pts[0][0],y:pts[0][1],action:'move',steps:1});await sleep(25);
    await rpc('mouse',{x:pts[0][0],y:pts[0][1],action:'down',steps:1});await sleep(25);
    for(let i=1;i<pts.length;i++){await rpc('mouse',{x:pts[i][0],y:pts[i][1],action:'move',steps:2});await sleep(8);}
    await rpc('mouse',{x:pts[pts.length-1][0],y:pts[pts.length-1][1],action:'up',steps:1});await sleep(45);
  }
}
async function fillText(field,text){
  const sel=`dialog.report-reader[open] [data-field="${field}"]`;
  const ok=await ev(`const d=document.querySelector('dialog.report-reader[open]');const e=d?.querySelector('[data-field="${field}"]');if(!e)return null;e.scrollIntoView({block:'center',inline:'center'});return {tag:e.tagName,val:e.value}`);
  if(!ok)throw new Error('field missing '+field);
  await sleep(220);
  await rpc('click',{selector:sel,timeout:4000});
  await rpc('key',{key:'Control+a'});
  await rpc('type',{text:String(text)});
  await rpc('key',{key:'Tab'});
  await sleep(160);
  const got=await ev(`const d=document.querySelector('dialog.report-reader[open]');return d?.querySelector('[data-field="${field}"]')?.value`);
  if(String(got).trim()!==String(text).trim())log('  ! field mismatch',field,JSON.stringify(got));
}
async function fillReportStep(st){
  if(!(await dialogOpen())){
    await rpc('click',{selector:'.lab-guide .guide-primary',timeout:3000});
    await sleep(650);
    if(!(await dialogOpen()))throw new Error('report dialog did not open for '+st.id);
  }
  const page=st.anchor?.page??0,field=String(st.anchor?.field);
  const key=page+':'+field;
  await gotoPage(page);
  if(field==='2'&&page===0){
    await drawStrokes('2',oscSketch());await sleep(450);
    log('report sketch 0:2 drawn',oscSketch().length,'strokes');
  }else if(field==='8'&&page===1){
    const vb=await ev(`const d=document.querySelector('dialog.report-reader[open]');const s=d.querySelector('[data-field="8"]');return (s?.getAttribute('viewBox')||'0 0 508 280').split(' ').map(Number)`);
    await drawStrokes('8',waveSketch(vb));await sleep(450);
    log('report sketch 1:8 drawn');
  }else{
    let text=staticReport[key];
    if(key==='0:15'){
      const vals=await ev('return window.BenchGame.report.values');
      let best=-1,bestF=pageFreqs[0];
      pageFreqs.forEach((f,i)=>{const v=Number(vals['0:'+(7+i)]);if(Number.isFinite(v)&&v>best){best=v;bestF=f;}});
      text=String(bestF);
      log('  0:15 peak from report',bestF,'(max',best,')');
    }else if(key==='1:21'){
      const vals=await ev('return window.BenchGame.report.values');
      const ui=Number(vals['1:17']),uo=Number(vals['1:18']);
      text=String(Number((uo/ui).toPrecision(4)));
      log('  1:21 AuF',text,'from',ui,uo);
    }else if(key==='1:22'){
      const vals=await ev('return window.BenchGame.report.values');
      const r=Number(vals['1:20']);
      text=String(Number((1200/(1200+r)).toPrecision(4)));
      log('  1:22 F',text,'from R',r);
    }
    if(text===undefined)throw new Error('unhandled report field '+key+' ('+st.title+')');
    await fillText(field,text);
    log('report',key,'=',JSON.stringify(text));
  }
  await settle();await sleep(450);
  const after=await getStep();
  if(after&&after.id===st.id)throw new Error('report field did not advance: '+st.id);
  if(!after||after.action!=='report'){
    if(await dialogOpen()){
      await rpc('click',{selector:'dialog.report-reader[open] .original-close',timeout:3000}).catch(()=>{});
      await sleep(450);
    }
  }
}
function fmt(v){return Number.isFinite(Number(v))?String(Number(Number(v).toPrecision(5))):String(v);}

sock.on('connect',async()=>{
  let actions=0;
  try{
    await ev(`document.querySelector('dialog.controls-guide[open] .controls-guide-close')?.click();return 1`);await sleep(300);
    for(let i=0;i<maxActions;i++){
      let st=await getStep();if(!st){log('no step');break;}
      if(st.id==='done'){log('DONE: '+st.title);break;}
      if(st.action==='result'){log('RESULT');break;}
      if(st.action==='submit'){log('STOP at submit: '+st.id+' · '+st.title);break;}
      if(st.action==='task'){
        await rpc('click',{selector:'.lab-guide .guide-primary',timeout:3000});await sleep(650);
        await ev(`document.querySelector('dialog.original-reader[open] .original-close')?.click();return 1`);await sleep(450);
        actions++;log('task: opened handout');continue;
      }
      if(st.waiting||(!st.action&&!st.automation&&String(st.id).endsWith(':capture'))){
        let waited=0,s2=st;
        for(;waited<100;waited++){
          await settle();await sleep(250);
          s2=await getStep();if(!s2||s2.id!==st.id)break;
          if(s2.action==='capture'||s2.automation||s2.alert)break;
        }
        log('wait reading',st.id,'->',JSON.stringify({id:s2?.id,action:s2?.action,waiting:s2?.waiting,text:s2?.text?.slice(0,80)}),'polls',waited);
        const ready=s2&&s2.id===st.id&&(s2.action==='capture'||s2.automation);
        if(!ready){
          if(s2&&s2.id!==st.id){actions++;continue;}
          log('STOP waiting reading: '+st.id+' · '+st.title+' — '+(s2?.text??st.text));break;
        }
        st=s2;
      }
      if(st.action==='report'&&st.id!=='report'){
        await fillReportStep(st);actions++;continue;
      }
      if(st.action==='report'||st.id==='report'||st.action==='openReport'){
        log('STOP at report step: '+st.id+' · '+st.title);break;
      }
      if(st.action==='capture'){
        const reading=st.reading??null;
        if(!Array.isArray(reading)||reading.some(v=>typeof v==='number'&&!Number.isFinite(v))){log('STOP capture not ready',st.id,JSON.stringify(reading),st.text);break;}
        await rpc('click',{selector:'.lab-guide .guide-primary',timeout:3000});await settle();await sleep(750);
        const st2=await getStep();
        log('capture',st.id,'·',st.title,'->',JSON.stringify(reading),'| next:',st2?.id);
        actions++;continue;
      }
      const au=st.automation;
      if(!au){log('STOP (no automation): '+st.id+' · '+st.title+' — '+st.text);break;}
      if(au.type==='chip'){await doChip();await settle();await sleep(300);log('chip done');actions++;continue;}
      if(au.type==='lead'){await doLead(au.id,au.port);await settle();await sleep(300);actions++;continue;}
      if(au.type==='patch'){
        const connected=au.connected!==false&&!st.id.includes(':off:');
        const a=st.anchor?.id??au.a,b=st.secondary?.id??au.b;
        await doPatch(a,b,connected);actions++;continue;
      }
      if(au.type==='adjust'){
        const last=st.id;let k=0;
        for(;k<130;k++){
          const s=await getStep();if(!s||s.id!==last)break;
          const dir=s.automation?.direction??au.direction??1;
          if(dir>=0)await clickControl(au.key,s.anchor?.station||'board');
          else await dragControl(au.key,s.anchor?.station||'board',-14);
          await settle();await sleep(320);
        }
        const s=await getStep();
        log('adjust',au.key,'->',s?.id,'moves',k);
        if(s?.id===last)throw new Error('adjust stuck '+last);
        actions++;continue;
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
        if(au.key==='auto'){
          let k=0;
          for(;k<4;k++){
            await clickControl('auto',st.anchor?.station||'scope');await sleep(750);
            const s=await getStep();if(!s||s.id!==st.id)break;
          }
          const s=await getStep();
          log('auto ->',s?.id,'clicks',k+1);
          if(s?.id===st.id)throw new Error('auto scope stuck '+st.id);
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
        const key=au.key;let target=au.value;
        let cur=await ev(`return window.BenchGame.state[${JSON.stringify(key)}]`);
        if(key==='dmmMode'){
          let k=0;while(cur!==target&&k<40){await clickControl('dmmMode','dmm');await sleep(230);cur=await ev('return window.BenchGame.state.dmmMode');k++;}
          const idx=await ev('return window.BenchGame.state.dmmIndex');
          log('dmmMode ->',cur,'idx',idx,'clicks',k);if(cur!==target)throw new Error('dmmMode mismatch');
        }else if(key==='waveform'){
          let k=0;while(cur!==target&&k<6){await clickControl('waveform','gen');await sleep(350);cur=await ev('return window.BenchGame.state.waveform');k++;}
          log('waveform ->',cur);if(cur!==target)throw new Error('waveform mismatch');
        }else if(key==='frequency'){
          let k=0;
          for(;k<3;k++){
            const s0=await getStep();if(!s0||s0.id!==st.id)break;
            target=s0.automation?.value??target;
            cur=await ev('return window.BenchGame.state.frequency');
            if(Math.abs(cur-target)<=Math.max(.1,target*.002))break;
            await keypad('genFreq',String(target),'genUnit','gen');
            cur=await ev('return window.BenchGame.state.frequency');
            if(Math.abs(cur-target)>target*.005){
              await keypad('genFreq',String(target),'genEnter','gen');await sleep(300);
              cur=await ev('return window.BenchGame.state.frequency');
            }
            await settle();await sleep(200);
            const s2=await getStep();if(!s2||s2.id!==st.id)break;
          }
          const s2=await getStep();
          log('frequency ->',cur,'want',target);
          if(s2?.id===st.id)throw new Error('frequency step not advancing '+st.id+' cur='+cur+' want='+target);
        }else if(key==='vpp'){
          let k=0;
          for(;k<5;k++){
            const s0=await getStep();if(!s0||s0.id!==st.id)break;
            target=s0.automation?.value??target;
            const txt=Number(target).toFixed(4);
            await keypad('vpp',txt,'genUnit','gen');
            cur=await ev('return window.BenchGame.state.vpp');
            if(Math.abs(cur-target)>.006){
              await keypad('vpp',txt,'genEnter','gen');await sleep(300);
              cur=await ev('return window.BenchGame.state.vpp');
            }
            await settle();await sleep(220);
            const s2=await getStep();if(!s2||s2.id!==st.id)break;
          }
          const s2=await getStep();
          log('vpp ->',cur,'want',target,'tries',k+1);
          if(s2?.id===st.id)throw new Error('vpp step not advancing '+st.id+' cur='+cur+' want='+target);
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