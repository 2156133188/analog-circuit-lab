// Attach a lead to the base position of a port target (works with stacked plugs).
// node lead2.mjs <portId> [leadId]
import net from 'node:net';
const port=Number(process.env.LAB_PORT||8790);
const id=process.argv[2], key=process.argv[3];
const sock=net.connect(port,'127.0.0.1');let buf='',n=1;const wait=new Map();
sock.on('data',c=>{buf+=c;let i;while((i=buf.indexOf('\n'))>=0){const m=JSON.parse(buf.slice(0,i));buf=buf.slice(i+1);const w=wait.get(m._id);wait.delete(m._id);m.error?w.rej(new Error(m.error)):w.res(m.result);}});
const rpc=(cmd,a={})=>new Promise((res,rej)=>{const _id=n++;wait.set(_id,{res,rej});sock.write(JSON.stringify({...a,cmd,_id})+'\n');});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
sock.on('connect',async()=>{
  try{
    const g=await rpc('guide',{});
    const au=g.step?.automation;
    const leadId=key||au?.id;
    const portId=id||au?.port;
    await rpc('eval',{code:`window.BenchGame.focus('home');return 1`});await rpc('settle');await sleep(350);
    let lw=await rpc('worldOf',{kind:'lead',id:leadId});
    if(!lw) throw new Error('lead not found '+leadId);
    let lp=await rpc('project',{world:lw});
    if(lp.x<30||lp.x>1040){
      await rpc('click',{selector:'.lab-guide [data-locate]'});await sleep(250);
      await rpc('click',{selector:'.lab-guide [data-locate]'});await rpc('settle');await sleep(300);
      lw=await rpc('worldOf',{kind:'lead',id:leadId});lp=await rpc('project',{world:lw});
    }
    await rpc('mouse',{x:lp.x,y:lp.y,action:'click',steps:1,delay:30});await sleep(250);
    let held=await rpc('eval',{code:'return window.BenchGame.leads.held'});
    if(!held){
      // fall back to overview
      await rpc('eval',{code:`window.BenchGame.focus('home');return 1`});await rpc('settle');await sleep(300);
      lw=await rpc('worldOf',{kind:'lead',id:leadId});lp=await rpc('project',{world:lw});
      await rpc('mouse',{x:lp.x,y:lp.y,action:'click',steps:1,delay:30});await sleep(250);
      held=await rpc('eval',{code:'return window.BenchGame.leads.held'});
    }
    if(!held) throw new Error('could not pick up '+leadId);
    const pos=await rpc('eval',{code:`const t=window.BenchGame.hardware.targets.find(t=>t.id===${JSON.stringify(portId)});return t?[t.pos.x,t.pos.y,t.pos.z]:null`});
    if(!pos) throw new Error('target not found '+portId);
    const tp=await rpc('project',{world:pos});
    await rpc('mouse',{x:tp.x,y:tp.y,action:'move',steps:8});await sleep(250);
    const cand=await rpc('eval',{code:`const l=window.BenchGame.leads;return {cand:l.candidate,label:l.candidateLabel}`});
    await rpc('mouse',{x:tp.x,y:tp.y,action:'click',steps:1,delay:30});await rpc('settle');await sleep(500);
    const after=await rpc('eval',{code:`return window.BenchGame.state.leads[${JSON.stringify(leadId)}]`});
    console.log(JSON.stringify({leadId,portId,lp:[Math.round(lp.x),Math.round(lp.y)],tp:[Math.round(tp.x),Math.round(tp.y)],cand,after}));
  }catch(e){console.log(JSON.stringify({ERROR:String(e.message||e)}));}
  sock.end();setTimeout(()=>process.exit(0),60);
});