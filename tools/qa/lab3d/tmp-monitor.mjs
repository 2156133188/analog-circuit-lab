import net from 'node:net';
const port=Number(process.env.LAB_PORT||8794);
const lab=process.argv[2]||'02',seconds=Number(process.argv[3]||80);
const sock=net.connect(port,'127.0.0.1');let buf='',n=1;const wait=new Map();
sock.on('data',c=>{buf+=c;let i;while((i=buf.indexOf('\n'))>=0){const m=JSON.parse(buf.slice(0,i));buf=buf.slice(i+1);const w=wait.get(m._id);wait.delete(m._id);w&&(m.error?w.rej(new Error(m.error)):w.res(m.result));}});
const rpc=(cmd,a={})=>new Promise((res,rej)=>{const _id=n++;wait.set(_id,{res,rej});sock.write(JSON.stringify({...a,cmd,_id})+'\n');});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const ev=code=>rpc('eval',{code});
await rpc('open',{url:`http://127.0.0.1:8765/index.html?lab=${lab}&mode=case&guide=1&rsi=mon-${Date.now()}`,fresh:true});
for(let i=0;i<100;i++){if(await ev('const g=window.BenchGame;return !!(g&&g.ready&&g.guide);'))break;await sleep(500);}
await sleep(700);
const probe=()=>ev(`const g=window.BenchGame;const q=s=>document.querySelector(s);const layer=q('.demo-cursor-layer');const tools=q('.guide-timeline-controls');const statusEl=[...document.querySelectorAll('.lab-guide *')].find(el=>el.children.length===0&&/^正在演示|^演示停|^已演示/.test(el.textContent||''));const rings=[...document.querySelectorAll('.demo-cursor-ring')].map(r=>r.style.visibility==='visible'?Math.round(parseFloat((r.style.transform.match(/translate3d\\(([-\\d.]+)px/)||[])[1]||0)):null);return {step:q('.lab-guide h2')?.textContent??'',focused:g.focused,cam:g.camera.position.toArray().map(x=>+x.toFixed(0)),cursor:!!layer?.classList.contains('on'),rings,status:statusEl?.textContent??'',btn:q('[data-demo-toggle]')?.textContent??'',demoTools:tools?.innerText?.slice(-80)??''}`);
await ev(`document.querySelector('[data-demo-toggle]')?.click();return 1`);
let lastKey='',shots=0;const t0=Date.now();
while(Date.now()-t0<seconds*1000){
  await sleep(1000);
  const s=await probe();
  const key=s.focused+'|'+s.step+'|'+s.status;
  if(key!==lastKey){
    lastKey=key;
    console.log(((Date.now()-t0)/1000).toFixed(0)+'s',JSON.stringify(s));
    if(s.focused&&['dmm','scope','gen','psv','record'].includes(s.focused)||s.step.includes('表 2-')||s.step.includes('填写')){
      const nm=s.focused||'x';
      await rpc('shot',{name:`rsi14-mon-${lab}-${String(shots++).padStart(2,'0')}-${nm}`});
    }
  }
  if(s.step==='实验报告已提交'||s.status.includes('演示结束')){console.log('ENDED',JSON.stringify(s));break;}
}
const before=await probe();
await ev(`document.querySelector('[data-demo-stop]')?.click();return 1`);
await sleep(900);
const after=await probe();
console.log('BEFORE-STOP',JSON.stringify(before));
console.log('AFTER-STOP',JSON.stringify(after));
await rpc('shot',{name:`rsi14-mon-${lab}-stopped`});
sock.end();process.exit(0);