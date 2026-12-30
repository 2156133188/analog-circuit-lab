import assert from 'node:assert/strict';
import {mkdir} from 'node:fs/promises';
import {join} from 'node:path';
import {chromium} from '../e2e-driver/node_modules/playwright-core/index.mjs';

const base=process.env.LAB_URL??'http://127.0.0.1:8765/apps/lab3d/';
const shots=process.env.LAB_SHOTS;
if(shots)await mkdir(shots,{recursive:true});
const browser=await chromium.launch({executablePath:process.env.LAB_BROWSER??'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  headless:true,args:['--use-angle=d3d11','--ignore-gpu-blocklist']});
try{
  const page=await browser.newPage({viewport:{width:1440,height:900}});
  const errors=[];
  page.on('pageerror',error=>errors.push(error.message));
  await page.addInitScript(()=>{
    window.paintEvents=[];
    window.addEventListener('benchpainted',event=>{
      window.paintEvents.push({lab:event.detail,covered:!document.querySelector('#boot').hidden,
        inert:document.querySelector('#view').inert,calls:window.BenchGame.renderInfo.calls});
    });
  });
  const boot=page.locator('#boot');
  const select=()=>page.locator('.start-link').click();
  const card=id=>page.locator('.course-card[data-lab="'+id+'"]');
  async function bench(id){
    await page.waitForFunction(lab=>window.BenchGame?.ready&&window.BenchGame.course.id===lab&&
      document.querySelector('#boot').hidden&&document.querySelector('#nav-course-badge').textContent==='LAB '+lab,id);
    const paint=await page.evaluate(()=>window.paintEvents.at(-1));
    assert.equal(paint.lab,id);
    assert.ok(paint.covered&&paint.inert&&paint.calls>0);
  }
  await page.goto(base);
  await boot.waitFor({state:'hidden'});
  if(shots)await page.screenshot({path:join(shots,'transition-cover.png')});
  await select();
  await page.locator('.selection-back').click();
  await select();
  let unblock;
  const hold=new Promise(resolve=>{unblock=resolve;});
  await page.route('**/kits/01.json',async route=>{await hold;await route.continue();},{times:1});
  await card('01').click();
  await boot.waitFor();
  await page.getByRole('button',{name:'返回选课',exact:true}).waitFor();
  await page.evaluate(()=>window.dispatchEvent(new CustomEvent('benchpainted',{detail:'08'})));
  assert.equal(await page.evaluate(()=>document.elementFromPoint(20,100).closest('#boot')?.id),'boot');
  await page.mouse.click(20,100);
  assert.ok(await boot.isVisible());
  if(shots)await page.screenshot({path:join(shots,'transition-loading.png')});
  unblock();
  await bench('01');
  await page.locator('.nav-back').click();
  await card('08').click();
  await bench('08');
  await page.goBack();
  await card('09').waitFor();
  await boot.waitFor({state:'hidden'});
  await page.goForward();
  await bench('08');
  await page.locator('.nav-back').click();
  await page.route('**/kits/09.json',route=>route.fulfill({status:404,body:'test failure'}),{times:1});
  await card('09').click();
  await page.getByRole('button',{name:'重新尝试',exact:true}).click();
  await bench('09');
  await page.locator('.nav-back').click();
  await card('09').waitFor();
  await page.emulateMedia({reducedMotion:'reduce'});
  await card('09').click();
  await bench('09');
  const reduced=await page.locator('.boot-mark').evaluate(el=>getComputedStyle(el).animationName);
  assert.equal(reduced,'none');
  await page.locator('.nav-back').click();
  let resume, started;
  const gate=new Promise(resolve=>{resume=resolve;});
  const requested=new Promise(resolve=>{started=resolve;});
  await page.route('**/kits/05.json',async route=>{
    started();await gate;
    await route.continue().catch(()=>{});
  },{times:1});
  await card('05').click();
  await requested;
  await page.getByRole('button',{name:'返回选课',exact:true}).click();
  await boot.waitFor({state:'hidden'});
  await card('08').click();
  await bench('08');
  resume();
  assert.equal(await page.locator('#nav-course-badge').textContent(),'LAB 08');
  await page.evaluate(()=>{
    window.contextTest=new Promise(resolve=>{
      const canvas=document.querySelector('#view canvas');
      const extension=canvas.getContext('webgl2').getExtension('WEBGL_lose_context');
      if(!extension){resolve('unavailable');return;}
      window.addEventListener('benchpainted',()=>extension.loseContext(),{once:true});
      canvas.addEventListener('webglcontextlost',()=>setTimeout(()=>extension.restoreContext(),450),{once:true});
      canvas.addEventListener('webglcontextrestored',()=>resolve('restored'),{once:true});
    });
  });
  await page.locator('.nav-back').click();
  await card('08').click();
  await page.waitForFunction(()=>document.querySelector('#boot-message').textContent.includes('图形设备连接正在恢复'));
  assert.ok(await boot.isVisible());
  assert.equal(await page.evaluate(()=>window.contextTest),'restored');
  await bench('08');
  console.log('WebGL loss during navigation recovered before first-frame reveal');
  const sessionMetrics=()=>page.evaluate(()=>({dom:document.querySelectorAll('*').length,...BenchGame.gpuMemory}));
  const initial=await sessionMetrics();
  for(let i=0;i<20;i++){
    await page.locator('.nav-back').click();
    await card('08').click();
    await bench('08');
  }
  const final=await sessionMetrics();
  assert.ok(final.dom<=initial.dom+10,JSON.stringify({initial,final}));
  assert.ok(final.geometries<=initial.geometries+20,JSON.stringify({initial,final}));
  if(shots)await page.screenshot({path:join(shots,'transition-bench.png')});
  console.log('20 same-course cycles',JSON.stringify({initial,final}));
  await page.locator('.nav-back').click();
  let releaseTimeout;
  const timeoutGate=new Promise(resolve=>{releaseTimeout=resolve;});
  await page.route('**/kits/02.json',async route=>{await timeoutGate;await route.continue().catch(()=>{});},{times:1});
  await card('02').click();
  await page.getByRole('button',{name:'重新尝试',exact:true}).waitFor({timeout:34000});
  assert.match(await page.locator('#boot-message').textContent(),/加载超时/);
  releaseTimeout();
  await page.getByRole('button',{name:'重新尝试',exact:true}).click();
  await bench('02');
  console.log('30-second foreground timeout and retry passed');
  assert.deepEqual(errors,[]);
  console.log('Edge transition passed',await page.evaluate(()=>({adapter:BenchGame.adapter,paintEvents:paintEvents.slice(0,8),count:paintEvents.length})));
}finally{await browser.close();}
