import net from 'node:net';
const port=Number(process.env.LAB_PORT||8794);
const sock=net.connect(port,'127.0.0.1');let buf='',n=1;const wait=new Map();
sock.on('data',c=>{buf+=c;let i;while((i=buf.indexOf('\n'))>=0){const m=JSON.parse(buf.slice(0,i));buf=buf.slice(i+1);const w=wait.get(m._id);wait.delete(m._id);w&&(m.error?w.rej(new Error(m.error)):w.res(m.result));}});
const rpc=(cmd,a={})=>new Promise((res,rej)=>{const _id=n++;wait.set(_id,{res,rej});sock.write(JSON.stringify({...a,cmd,_id})+'\n');});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const ev=code=>rpc('eval',{code});
await rpc('open',{url:`http://127.0.0.1:8765/index.html?lab=05&mode=case&guide=1&rsi=quick-${Date.now()}`,fresh:true});
for(let i=0;i<100;i++){if(await ev('const g=window.BenchGame;return !!(g&&g.ready&&g.guide);'))break;await sleep(500);}
await sleep(700);
const probe=()=>ev(`const g=window.BenchGame;const q=s=>document.querySelector(s);return {step:q('.lab-guide h2')?.textContent??'',focused:g.focused,cursor:!!q('.demo-cursor-layer')?.classList.contains('on'),toggle:q('[data-demo-toggle]')?.textContent??'',stopHidden:q('[data-demo-stop]')?.hidden};`);
console.log('init',JSON.stringify(await probe()));
// one single click on 帮我做这一步 => one step only
await ev(`document.querySelector('[data-help-auto]')?.click();return 1`);
await sleep(5200);
console.log('after 1 click',JSON.stringify(await probe()));
// demo start, pause, resume, stop
await ev(`document.querySelector('[data-demo-toggle]')?.click();return 1`);
await sleep(7000);
console.log('demo 7s',JSON.stringify(await probe()));
await ev(`document.querySelector('[data-demo-toggle]')?.click();return 1`);
await sleep(1200);
const paused=await probe();
console.log('paused',JSON.stringify(paused));
await rpc('shot',{name:'rsi14-quick-05-paused'});
await ev(`document.querySelector('[data-demo-toggle]')?.click();return 1`);
await sleep(5000);
console.log('resumed 5s',JSON.stringify(await probe()));
await rpc('shot',{name:'rsi14-quick-05-resumed'});
await ev(`document.querySelector('[data-demo-stop]')?.click();return 1`);
await sleep(1000);
console.log('stopped',JSON.stringify(await probe()));
sock.end();process.exit(0);