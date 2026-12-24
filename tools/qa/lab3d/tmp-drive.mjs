// QA driver for cursor/camera demo + helper: node tmp-drive.mjs helper 02 | demo 02 | plan
import net from 'node:net';
const port=Number(process.env.LAB_PORT||8794);
const mode=process.argv[2]||'helper',lab=process.argv[3]||'02';
const sock=net.connect(port,'127.0.0.1');let buf='',n=1;const wait=new Map();
sock.on('data',c=>{buf+=c;let i;while((i=buf.indexOf('\n'))>=0){const m=JSON.parse(buf.slice(0,i));buf=buf.slice(i+1);const w=wait.get(m._id);wait.delete(m._id);w&&(m.error?w.rej(new Error(m.error)):w.res(m.result));}});
const rpc=(cmd,a={})=>new Promise((res,rej)=>{const _id=n++;wait.set(_id,{res,rej});sock.write(JSON.stringify({...a,cmd,_id})+'\n');});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const ev=async code=>(await rpc('eval',{code})).result??(await rpc('eval',{code}));
async function evalCode(code){return await rpc('eval',{code});}
async function shot(name){await rpc('shot',{name});}
async function ready(){for(let i=0;i<120;i++){const r=await evalCode(`const g=window.BenchGame;return !!(g&&g.ready&&g.guide);`);if(r)return true;await sleep(500);}throw new Error('not ready');}
await rpc('open',{url:`http://127.0.0.1:8765/index.html?lab=${lab}&mode=case&guide=1&rsi=view21-${mode}-${Date.now()}`,fresh:true});
await ready();await sleep(800);
if(mode==='helper'){
  // start clicking 帮我做这一步 every 300ms
  const start=await evalCode(`const b=document.querySelector('[data-help-auto]');const d=document.querySelector('dialog.guide-result');window.__clicks=0;window.__timer=setInterval(()=>{const dlg=document.querySelector('dialog.guide-result[open]');if(dlg)return;const btn=document.querySelector('[data-help-auto]');if(btn&&!btn.disabled&&btn.offsetParent!==null){btn.click();window.__clicks++;}},300);return {btn:!!b,hidden:b?.hidden,status:window.BenchGame.guide?.status??''};`);
  console.log('start',JSON.stringify(start));
  const t0=Date.now();let done=false;
  while(Date.now()-t0<260000){
    await sleep(1500);
    const r=await evalCode(`const dlg=document.querySelector('dialog.guide-result[open]');const g=window.BenchGame.guide;return {open:!!dlg,clicks:window.__clicks,status:g?.status??'',step:document.querySelector('.lab-guide h2')?.textContent??''}`);
    if(r.open){done=true;console.log('RESULT',JSON.stringify(r));break;}
    if(r.clicks%40<3)console.log('progress',JSON.stringify(r));
  }
  await evalCode(`clearInterval(window.__timer);return 1`);
  if(!done){console.log('TIMEOUT');await shot(`rsi14-${mode}-${lab}-timeout`);}
  else{
    const txt=await evalCode(`return document.querySelector('dialog.guide-result[open]')?.innerText??''`);
    console.log('DIALOG:',txt.replace(/\n+/g,' | ').slice(0,300));
    await shot(`rsi14-${mode}-${lab}-result`);
  }
}else if(mode==='demo'){
  // start automatic demo, take screenshots at key times
  const r=await evalCode(`const btn=document.querySelector('[data-demo-toggle]');btn?.click();return {clicked:!!btn,text:btn?.textContent};`);
  console.log('demo start',JSON.stringify(r));
  const marks=[2500,5000,8000,11000,15000];
  let last=0;
  for(const ms of marks){
    await sleep(ms-last);last=ms;
    const st=await evalCode(`const g=window.BenchGame.guide;const c=g?.status??'';const cur=document.querySelector('.lab-guide h2')?.textContent??'';const arrow=document.querySelector('.demo-cursor-arrow');const layer=document.querySelector('.demo-cursor-layer');const rings=[...document.querySelectorAll('.demo-cursor-ring')].map(r=>r.style.visibility+':'+r.style.opacity);return {status:c,step:cur,layerOn:layer?.classList.contains('on'),arrow:arrow?.style.transform?.slice(0,60),down:arrow?.dataset.down,rings,demo:g?.demo??''}`);
    console.log('T+'+ms,JSON.stringify(st));
    await shot(`rsi14-demo-${lab}-t${ms}`);
  }
  // pause/stop test
  await evalCode(`document.querySelector('[data-demo-stop]')?.click();return 1`);
  await sleep(700);
  const after=await evalCode(`const g=window.BenchGame.guide;const layer=document.querySelector('.demo-cursor-layer');return {focused:window.BenchGame.focused,status:g?.status??'',layerOn:layer?.classList.contains('on')}`);
  console.log('after stop',JSON.stringify(after));
  await shot(`rsi14-demo-${lab}-stopped`);
}
sock.end();process.exit(0);
