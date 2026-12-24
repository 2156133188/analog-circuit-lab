// Fill the lab 08 written report as a student (real clicks + typing + sketch strokes), then submit.
import net from 'node:net';
const port=Number(process.env.LAB_PORT||8794);
const sock=net.connect(port,'127.0.0.1');let buf='',n=1;const wait=new Map();
sock.on('data',c=>{buf+=c;let i;while((i=buf.indexOf('\n'))>=0){const m=JSON.parse(buf.slice(0,i));buf=buf.slice(i+1);const w=wait.get(m._id);wait.delete(m._id);w&&(m.error?w.rej(new Error(m.error)):w.res(m.result));}});
const rpc=(cmd,a={})=>new Promise((res,rej)=>{const _id=n++;wait.set(_id,{res,rej});sock.write(JSON.stringify({...a,cmd,_id})+'\n');});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const ev=code=>rpc('eval',{code});
const log=(...a)=>console.log(...a);
async function settle(){await rpc('settle');await sleep(120);}
async function getStep(){return await ev(`const g=window.BenchGame;const s=g.guide?.step;if(!s)return null;return {id:s.id,title:s.title,action:s.action,text:s.text};`);}
async function gotoPage(p){
  for(let k=0;k<4;k++){
    const cur=await ev(`const d=document.querySelector('dialog.report-reader[open]');return d?d.querySelector('output[data-page]')?.textContent:'closed'`);
    if(!cur||cur==='closed')throw new Error('report dialog not open');
    const now=Number(cur.split('/')[0].trim())-1;
    if(now===p)return;
    const sel=now<p?'dialog.report-reader[open] [data-next]':'dialog.report-reader[open] [data-prev]';
    await rpc('click',{selector:sel});await sleep(450);
  }
  throw new Error('could not go to page '+p);
}
async function fill(key,text){
  const [page,field]=key.split(':');
  await gotoPage(Number(page));
  const sel=`dialog.report-reader[open] [data-field="${field}"]`;
  const ok=await ev(`const d=document.querySelector('dialog.report-reader[open]');const e=d?.querySelector('[data-field="${field}"]');if(!e)return null;e.scrollIntoView({block:'center',inline:'center'});return {tag:e.tagName,val:e.value}`);
  if(!ok)throw new Error('field missing '+key);
  await sleep(220);
  await rpc('click',{selector:sel,timeout:4000});
  await rpc('key',{key:'Control+a'});
  await rpc('type',{text:String(text)});
  await rpc('key',{key:'Tab'});
  await sleep(90);
  const got=await ev(`const d=document.querySelector('dialog.report-reader[open]');return d?.querySelector('[data-field="${field}"]')?.value`);
  if(String(got).trim()!==String(text).trim())log('  ! mismatch',key,JSON.stringify(got));
}
const linePts=(a,b,step=7)=>{const n=Math.max(1,Math.round(Math.hypot(b[0]-a[0],b[1]-a[1])/step));return Array.from({length:n+1},(_,i)=>[+(a[0]+(b[0]-a[0])*i/n).toFixed(1),+(a[1]+(b[1]-a[1])*i/n).toFixed(1)]);};
const rectPts=(x1,y1,x2,y2)=>[linePts([x1,y1],[x2,y1]),linePts([x2,y1],[x2,y2]),linePts([x2,y2],[x1,y2]),linePts([x1,y2],[x1,y1])];
function ampSketch(){
  // Inverting / summing / integrating op-amp schematics, viewBox 508x398.
  const s=[];
  // op-amp triangle
  s.push(linePts([235,115],[370,170]),linePts([370,170],[235,225]),linePts([235,225],[235,115]));
  // inverting input resistor & summing node
  s.push(linePts([55,145],[120,145]),...rectPts(120,135,170,155),linePts([170,145],[235,145]));
  // feedback resistor from summing node to output
  s.push(linePts([205,145],[205,65]),linePts([205,65],[285,65]),...rectPts(285,55,340,75),linePts([340,65],[400,65]),linePts([400,65],[400,170]),linePts([400,170],[410,170]));
  // second input (adder)
  s.push(linePts([55,185],[135,185]),...rectPts(135,175,185,195),linePts([185,185],[205,185]));
  // non-inverting input to ground
  s.push(linePts([205,205],[235,205]),linePts([205,205],[205,255]),linePts([182,255],[228,255]),linePts([190,263],[220,263]),linePts([198,271],[212,271]));
  // output
  s.push(linePts([370,170],[465,170]),linePts([456,164],[468,170]),linePts([456,176],[468,170]));
  // + / - marks
  s.push(linePts([250,136],[262,136]),linePts([256,130],[256,142]),linePts([250,196],[262,196]));
  // integrator: R + C in feedback
  s.push(linePts([55,315],[120,315]),...rectPts(120,305,170,325),linePts([170,315],[235,315]));
  s.push(linePts([235,290],[350,340]),linePts([350,340],[235,365]));
  s.push(linePts([205,315],[205,270]),linePts([205,270],[285,270]),linePts([285,270],[285,290]),linePts([285,290],[315,290]),linePts([315,270],[315,310]),linePts([315,290],[345,290]),linePts([345,290],[400,290]),linePts([400,290],[400,340]),linePts([400,340],[410,340]));
  s.push(linePts([205,345],[235,345]),linePts([205,345],[205,380]),linePts([188,380],[222,380]),linePts([196,386],[214,386]));
  s.push(linePts([350,340],[465,340]));
  return s;
}
function waveSketch(vb){
  const [x0,y0,w,h]=vb;const strokes=[];
  const H=h*0.25,base=y0+h*0.24,amp=h*0.16;
  const sq=[];let x=x0+w*0.08;const period=w*0.26;
  for(let k=0;k<3;k++){
    sq.push([x,base],[x,base-amp],[x+period/2,base-amp],[x+period/2,base],[x+period,base]);
    x+=period;
  }
  strokes.push(sq);
  // triangle output: integrate the square wave
  const tri=[];x=x0+w*0.08;const cy=y0+h*0.72,tamp=h*0.20;
  tri.push([x,cy]);
  for(let k=0;k<3;k++){
    tri.push([x+period/2,cy-tamp],[x+period,cy]);
    x+=period;
  }
  strokes.push(tri);
  // input / output reference axes
  strokes.push([[x0+w*0.06,base],[x0+w*0.94,base]]);
  strokes.push([[x0+w*0.06,cy],[x0+w*0.94,cy]]);
  strokes.push([[x0+w*0.06,y0+h*0.08],[x0+w*0.06,y0+h*0.92]]);
  return strokes;
}
async function drawStrokes(field,strokes){
  await gotoPage(1);
  await ev(`const d=document.querySelector('dialog.report-reader[open]');const s=d.querySelector('[data-field="${field}"]');s.scrollIntoView({block:'center'});return 1`);
  await sleep(350);
  const info=await ev(`const d=document.querySelector('dialog.report-reader[open]');const s=d.querySelector('[data-field="${field}"]');const r=s.getBoundingClientRect();return {r:[r.x,r.y,r.width,r.height],vb:(s.getAttribute('viewBox')||'0 0 190 225').split(' ').map(Number)}`);
  const [rx,ry,rw,rh]=info.r,[vx,vy,vw,vh]=info.vb;
  const toPx=([x,y])=>[rx+(x-vx)/vw*rw,ry+(y-vy)/vh*rh];
  for(const stroke of strokes){
    const pts=stroke.map(toPx);
    await rpc('mouse',{x:pts[0][0],y:pts[0][1],action:'move',steps:1});await sleep(25);
    await rpc('mouse',{x:pts[0][0],y:pts[0][1],action:'down',steps:1});await sleep(25);
    for(let i=1;i<pts.length;i++){await rpc('mouse',{x:pts[i][0],y:pts[i][1],action:'move',steps:2});await sleep(8);}
    await rpc('mouse',{x:pts[pts.length-1][0],y:pts[pts.length-1][1],action:'up',steps:1});await sleep(45);
  }
  await settle();await sleep(300);
}
async function drawField0(field,strokes){
  await gotoPage(0);
  await ev(`const d=document.querySelector('dialog.report-reader[open]');const s=d.querySelector('[data-field="${field}"]');s.scrollIntoView({block:'center'});return 1`);
  await sleep(350);
  const info=await ev(`const d=document.querySelector('dialog.report-reader[open]');const s=d.querySelector('[data-field="${field}"]');const r=s.getBoundingClientRect();return {r:[r.x,r.y,r.width,r.height],vb:(s.getAttribute('viewBox')||'0 0 508 398').split(' ').map(Number)}`);
  const [rx,ry,rw,rh]=info.r,[vx,vy,vw,vh]=info.vb;
  const toPx=([x,y])=>[rx+(x-vx)/vw*rw,ry+(y-vy)/vh*rh];
  for(const stroke of strokes){
    const pts=stroke.map(toPx);
    await rpc('mouse',{x:pts[0][0],y:pts[0][1],action:'move',steps:1});await sleep(25);
    await rpc('mouse',{x:pts[0][0],y:pts[0][1],action:'down',steps:1});await sleep(25);
    for(let i=1;i<pts.length;i++){await rpc('mouse',{x:pts[i][0],y:pts[i][1],action:'move',steps:2});await sleep(8);}
    await rpc('mouse',{x:pts[pts.length-1][0],y:pts[pts.length-1][1],action:'up',steps:1});await sleep(45);
  }
  await settle();await sleep(300);
}
const page0={
  '0:0':'验收学生','0:1':'20240008',
  '0:3':'反相比例：Uo = −(R_f/R_1) Ui；同相比例：Uo = (1 + R_f/R_1) Ui；反相加法：Uo = −(R_f/R_1)(Ui1 + Ui2)；减法：Uo = (R_f/R_1)(Ui2 − Ui1)；积分：Uo = −(1/RC)∫Ui dt；微分：Uo = −RC dUi/dt。',
  '0:4':'开环电压增益 Aud → ∞（无穷大）','0:5':'输入电阻 Ri → ∞（无穷大）','0:6':'输出电阻 Ro → 0','0:7':'通频带 f_BW → ∞（无穷大）',
  '0:8':'虚短','0:9':'虚断'
};
const theory={
  '1:0':'0','1:1':'0','1:2':'2.0','1:6':'0','1:7':'0','1:8':'-5.0',
  '1:12':'-0.2','1:13':'-0.2','1:14':'-2.2','1:18':'0.5','1:19':'0.5','1:20':'5.5',
  '1:24':'0','1:25':'0','1:26':'-5.0','1:30':'0','1:31':'0','1:32':'1.0',
  '1:36':String(Number((0.5*100/110).toPrecision(4))),'1:37':String(Number((0.5*100/110).toPrecision(4))),'1:38':'-5.0',
  '1:42':String(Number((-0.2*100/110).toPrecision(4))),'1:43':String(Number((-0.2*100/110).toPrecision(4))),'1:44':'-4.0'
};
const essay='运算放大电路在比例、加法、积分和微分运算中依靠深度负反馈和虚短、虚断近似工作；实际运放存在失调电压、输入偏置电流、有限开环增益和带宽等非理想因素，会带来输出误差，积分电路还会因失调和偏置电流不断积分而产生漂移，因此需选择低失调运放并加调零电路减小误差。';
sock.on('connect',async()=>{
  try{
    const open=await ev(`return !!document.querySelector('dialog.report-reader[open]')`);
    if(!open){await rpc('click',{selector:'.lab-guide .guide-primary',timeout:3000});await sleep(800);}
    // Page 1: name, id, formulas, ideal parameters, linear-region properties, schematic.
    for(const [k,v] of Object.entries(page0))await fill(k,v);
    await drawField0('2',ampSketch());log('sketch 0:2 drawn',ampSketch().length,'strokes');
    // Page 2: theoretical table values, integral waveform, essay.
    for(const [k,v] of Object.entries(theory))await fill(k,v);
    const vb=await ev(`const d=document.querySelector('dialog.report-reader[open]');const s=d.querySelector('[data-field="48"]');return (s?.getAttribute('viewBox')||'0 0 190 225').split(' ').map(Number)`);
    await drawStrokes('48',waveSketch(vb));log('sketch 1:48 drawn');
    await fill('1:49',essay);
    const vals=await ev('return window.BenchGame.report.values');
    log('filled values count',Object.keys(vals).length);
    // Close report and check readiness.
    await ev(`document.querySelector('dialog.report-reader[open] .original-close')?.click();return 1`);await sleep(600);await settle();
    const st=await getStep();log('guide now:',JSON.stringify(st));
    await rpc('shot',{name:'rsi9-lab08-before-submit'});
    if(st?.action==='submit'){
      await rpc('click',{selector:'.lab-guide .guide-primary',timeout:3000});await sleep(900);await settle();
      const res=await ev(`const d=document.querySelector('dialog.guide-result[open]');return d?{p:d.querySelector('p')?.textContent,items:[...d.querySelectorAll('li')].map(l=>l.textContent)}:null;`);
      log('RESULT:',JSON.stringify(res));
      await rpc('shot',{name:'rsi9-lab08-submitted'});
    }else log('not at submit; step=',JSON.stringify(st));
  }catch(e){log('ERROR:',String(e&&e.message||e));}
  sock.end();setTimeout(()=>process.exit(0),60);
});