// Fill the lab 02 written report as a student (real clicks + typing).
import net from 'node:net';
const port=Number(process.env.LAB_PORT||8794);
const sock=net.connect(port,'127.0.0.1');let buf='',n=1;const wait=new Map();
sock.on('data',c=>{buf+=c;let i;while((i=buf.indexOf('\n'))>=0){const m=JSON.parse(buf.slice(0,i));buf=buf.slice(i+1);const w=wait.get(m._id);wait.delete(m._id);w&&(m.error?w.rej(new Error(m.error)):w.res(m.result));}});
const rpc=(cmd,a={})=>new Promise((res,rej)=>{const _id=n++;wait.set(_id,{res,rej});sock.write(JSON.stringify({...a,cmd,_id})+'\n');});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const ev=code=>rpc('eval',{code});
const log=(...a)=>console.log(...a);
async function gotoPage(p){ // p: 0 or 1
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
  await sleep(70);
  const got=await ev(`const d=document.querySelector('dialog.report-reader[open]');return d?.querySelector('[data-field="${field}"]')?.value`);
  if(String(got).trim()!==String(text).trim())log('  ! mismatch',key,JSON.stringify(got));
}
const page0={
  '0:0':'验收学生','0:1':'20240001',
  '0:3':'Au = -β(Rc∥RL)/rbe，Ri = Rb∥rbe，Ro ≈ Rc，其中 rbe = rbb\' + (1+β)26mV/IEQ。',
  '0:4':'正偏','0:5':'反偏','0:6':'正偏','0:7':'正偏','0:8':'<','0:9':'0','0:10':'0',
  '0:11':'VCC（12 V）','0:12':'反偏','0:13':'反偏','0:14':'饱和','0:15':'截止',
  '0:19':'0.6577','0:20':'6.280','0:21':'1.631','0:22':'1.642','0:23':'11.87','0:24':'137.4'
};
const page1={
  '1:3':'20','1:11':'10.2','1:15':'13.8','1:19':'8.2','1:23':'6.8','1:27':'7.5','1:31':'2.4',
  '1:32':'Rc 或 RL 减小时，集电极等效负载电阻减小，电压放大倍数 |Au| 减小；输入电阻 Ri 由偏置电阻与 rbe 并联决定，基本不变；输出电阻 Ro 约为 Rc，基本不变。',
  '1:33':'调试时静态工作点偏移会使输出出现饱和或截止失真；读数误差主要来自万用表量程选择、示波器波形估读、信号源幅值偏差以及导线接触电阻和干扰。'
};
sock.on('connect',async()=>{
  try{
    for(const [k,v] of Object.entries(page0))if(k!=='0:0'&&k!=='0:1'&&k!=='0:3')await fill(k,v);
    await fill('0:0',page0['0:0']);await fill('0:1',page0['0:1']);await fill('0:3',page0['0:3']);
    for(const [k,v] of Object.entries(page1))await fill(k,v);
    const vals=await ev('return window.BenchGame.report.values');
    log('filled values count',Object.keys(vals).length);
    for(const k of ['0:0','0:1','0:3','0:4','0:15','0:19','0:20','0:21','0:22','0:23','0:24','1:3','1:11','1:15','1:19','1:23','1:27','1:31','1:32','1:33'])log(' ',k,'=',JSON.stringify(vals[k]));
  }catch(e){log('ERROR:',String(e&&e.message||e));}
  sock.end();setTimeout(()=>process.exit(0),60);
});