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
  const errors=[],requests=[];
  page.on('pageerror',error=>errors.push(error.message));
  page.on('request',request=>{if(request.url().includes('/schematic/diagrams/'))requests.push(request.url());});
  await page.goto(base+'?lab=08&mode=case&guide=1&tutorial=0');
  await page.waitForFunction(()=>window.BenchGame?.ready&&document.querySelector('#boot').hidden);
  assert.deepEqual(requests,[]);
  await page.keyboard.press('f');
  const panel=page.locator('#schematic-panel');
  const paper=panel.locator('.schematic-paper');
  const drawing=paper.locator('svg');
  await drawing.waitFor();
  assert.equal(requests.length,1);
  await panel.locator('select').selectOption('measure:0');
  const route=panel.locator('[data-connection="patch.KIT.Ui1--INR1.A"]');
  const visible=path=>path.evaluate(el=>!el.hasAttribute('hidden')&&getComputedStyle(el).display!=='none');
  const display=(id,state)=>page.waitForFunction(({id,state})=>{
    const el=[...document.querySelectorAll('[data-connection]')].find(node=>node.dataset.connection===id);
    return el?.dataset.state===state&&(getComputedStyle(el).display==='none')===(state==='hidden');
  },{id,state});
  const inputId='patch.KIT.Ui1--INR1.A', invId='patch.INR1.B--KIT.INV';
  await display(inputId,'reference');
  await page.evaluate(()=>window.fullDrawing=document.querySelector('.schematic-paper svg'));
  await panel.getByRole('button',{name:'查缺补漏'}).click();
  await display(inputId,'hidden');
  assert.equal(await drawing.evaluate(svg=>svg===window.fullDrawing),true);
  assert.equal(await paper.evaluate(el=>getComputedStyle(el).backgroundColor),'rgb(255, 255, 255)');
  const box=()=>panel.boundingBox();
  async function layout(width,height){
    await page.setViewportSize({width,height});
    await page.waitForFunction(()=>{
      const panel=document.querySelector('#schematic-panel').getBoundingClientRect();
      const guide=document.querySelector('.guide-card').getBoundingClientRect();
      const nav=document.querySelector('#course-nav').getBoundingClientRect();
      const rem=parseFloat(getComputedStyle(document.documentElement).fontSize);
      const wide=Math.min(Math.max(24*rem,innerWidth*.32),38*rem,innerWidth*.42);
      const compact=innerWidth-wide-rem*.875*3<30*rem;
      const expected=compact?innerWidth-rem*1.75:wide;
      return Math.abs(panel.width-expected)<1&&panel.left>=0&&panel.right<=innerWidth&&panel.bottom<=innerHeight&&
        panel.top>=nav.bottom&&panel.bottom<=guide.top;
    });
    await page.waitForFunction(()=>{
      const panel=document.querySelector('#schematic-panel').getBoundingClientRect();
      return [...document.querySelectorAll('.guide-cue,.guide-bubble,.guide-secondary')].every(el=>{
        const rect=el.getBoundingClientRect();
        return !rect.width||!rect.height||rect.right<=panel.left||rect.left>=panel.right||rect.bottom<=panel.top||rect.top>=panel.bottom;
      });
    });
    if(shots&&[1440,1920,390].includes(width))await page.screenshot({path:join(shots,'schematic-'+width+'.png')});
    return [width,height,await box()];
  }
  const viewports=[];
  for(const size of [[1440,900],[1920,1080],[2560,1440],[3840,2160],[1366,768],[1024,768],[390,844],[1440,900]])viewports.push(await layout(...size));
  await panel.getByRole('button',{name:'停靠左侧'}).click();
  await page.waitForFunction(()=>document.querySelector('#schematic-panel').dataset.side==='left');
  const header=await panel.locator('h2').boundingBox();
  await page.mouse.move(header.x+10,header.y+6);
  await page.mouse.down();await page.mouse.move(1200,header.y+6,{steps:8});await page.mouse.up();
  await page.waitForFunction(()=>document.querySelector('#schematic-panel').dataset.side==='right');
  await panel.getByRole('button',{name:'放大'}).click();
  assert.match(await drawing.evaluate(svg=>svg.style.transform),/scale\(1\.2\)/);
  const rect=await paper.boundingBox();
  const cx=rect.x+rect.width/2,cy=rect.y+rect.height/2;
  await page.mouse.move(cx,cy);await page.mouse.down();await page.mouse.move(cx+30,cy+20,{steps:5});await page.mouse.up();
  assert.match(await drawing.evaluate(svg=>svg.style.transform),/translate\(30px, 20px\)/);
  await panel.getByRole('button',{name:'适配纸面'}).click();
  await page.evaluate(()=>BenchGame.focus('board'));
  await page.waitForFunction(()=>BenchGame.settled);
  await page.mouse.move(490,400);
  await page.mouse.wheel(0,-170);
  await page.waitForFunction(()=>BenchGame.settled);
  async function target(alias){
    return page.evaluate(alias=>{
      const {hardware,camera}=BenchGame;
      const id=hardware.terminal(alias),port=hardware.targets.find(target=>target.id===id);
      const stack=hardware.jumpPlugs.flatMap(jump=>[[jump.a,jump.aWorld],[jump.b,jump.bWorld]])
        .filter(([end])=>end===id).sort((a,b)=>b[1][2]-a[1][2]);
      const location=port.pos.clone();
      if(stack.length)location.fromArray(stack[0][1]);
      const pos=location.project(camera);
      const rect=document.querySelector('#view canvas').getBoundingClientRect();
      return {id,x:rect.left+(pos.x+1)*rect.width/2,y:rect.top+(1-pos.y)*rect.height/2};
    },alias);
  }
  async function clickEnd(alias){
    const point=await target(alias);
    const hit=await page.evaluate(({x,y})=>document.elementFromPoint(x,y)?.tagName,point);
    assert.equal(hit,'CANVAS',JSON.stringify({alias,point}));
    await page.mouse.move(point.x,point.y,{steps:4});
    await page.waitForTimeout(150);
    await page.mouse.down();await page.waitForTimeout(35);await page.mouse.up();
    return point.id;
  }
  async function wire(a,b){
    const id=await clickEnd(a);
    await page.waitForFunction(id=>BenchGame.hardware.patchOrigin===id,id,{timeout:2500}).catch(async error=>{
      const actual=await page.evaluate(()=>({origin:BenchGame.hardware.patchOrigin,focused:BenchGame.focused,
        tip:document.querySelector('#pointer-tip').textContent,pick:BenchGame.hardware.pickPatch(BenchGame.raycaster.ray)?.port?.id}));
      throw new Error(JSON.stringify({a,b,id,actual}),{cause:error});
    });
    await clickEnd(b);
    await page.waitForFunction(()=>!BenchGame.hardware.patchHeld,null,{timeout:4000});
  }
  async function has(a,b,expected){
    await page.waitForFunction(({a,b,expected})=>BenchGame.hardware.hasPatch(a,b)===expected,{a,b,expected},{timeout:4000});
  }
  const starting=await clickEnd('KIT.Ui1');
  await page.waitForFunction(id=>BenchGame.hardware.patchOrigin===id,starting);
  await page.keyboard.press('f');
  await panel.waitFor({state:'hidden'});
  await page.keyboard.press('f');
  await panel.waitFor();
  assert.equal(await page.evaluate(()=>BenchGame.hardware.patchOrigin),starting);
  await clickEnd('INR1.A');
  await has('KIT.Ui1','INR1.A',true);
  await display(inputId,'matched');
  if(shots)await page.screenshot({path:join(shots,'schematic-08-matched.png')});
  assert.equal(await route.getAttribute('data-state'),'matched');
  await wire('KIT.Ui1','INR1.A');
  await has('KIT.Ui1','INR1.A',false);
  await display(inputId,'hidden');
  await wire('KIT.Ui1','INR1.B');
  await has('KIT.Ui1','INR1.B',true);
  assert.equal(await visible(route),false);
  await page.keyboard.press('Control+z');
  await has('KIT.Ui1','INR1.B',false);
  await wire('INR1.B','KIT.INV');
  await display(invId,'matched');
  await wire('KIT.INV','KIT.Uo');
  await has('KIT.INV','KIT.Uo',true);
  await display(invId,'hidden');
  const held=await clickEnd('KIT.Ui1');
  await page.waitForFunction(id=>BenchGame.hardware.patchOrigin===id,held);
  await page.keyboard.press('Escape');
  assert.equal(await page.evaluate(()=>BenchGame.hardware.patchHeld),false);
  assert.ok(await panel.isVisible());
  await page.keyboard.press('Escape');
  await panel.waitFor({state:'hidden'});
  await page.keyboard.press('f');
  await panel.waitFor();
  assert.equal(await panel.getByRole('button',{name:'查缺补漏'}).getAttribute('aria-pressed'),'true');
  assert.equal(requests.length,1);
  await page.locator('#nav-handout').click();
  await panel.waitFor({state:'hidden'});
  await page.keyboard.press('Escape');
  await panel.waitFor();
  await page.locator('#course-nav button[aria-label="设置"]').click();
  await page.locator('[data-settings-page="shortcuts"]').click();
  await page.locator('[data-shortcut="schematic"]').click();
  await page.keyboard.press('k');
  assert.equal(await page.locator('#nav-schematic').getAttribute('aria-keyshortcuts'),'K');
  await page.locator('.lab-settings-done').click();
  await panel.waitFor();
  await page.keyboard.press('k');
  await panel.waitFor({state:'hidden'});
  await page.locator('.nav-back').click();
  await page.locator('.course-card[data-lab="09"]').click();
  await page.waitForFunction(()=>BenchGame.ready&&BenchGame.course.id==='09'&&document.querySelector('#boot').hidden);
  await page.keyboard.press('k');
  await drawing.waitFor();
  await panel.getByRole('button',{name:'查缺补漏'}).click();
  const resistorWires=[['KIT.Rb2','KIT.C'],['KIT.Ra2','KIT.SER'],['KIT.Rb','KIT.A'],['KIT.Ra','KIT.GND']];
  const capacitorWires=[['KIT.Cb2','C3.A'],['KIT.Ca2','C3.B'],['KIT.Cb','C4.A'],['KIT.Ca','C4.B']];
  async function setWires(pairs,connected){
    await page.evaluate(({pairs,connected})=>{
      for(const [a,b] of pairs)BenchGame.hardware.setPatch(a,b,connected);
    },{pairs,connected});
  }
  async function expectBanks(stage,resistors,capacitors){
    await panel.locator('select').selectOption(stage);
    await page.waitForFunction(({stage,resistors,capacitors})=>{
      const panel=document.querySelector('#schematic-panel');
      return panel.querySelector('svg[aria-label]')?.getAttribute('aria-label')===panel.querySelector('select').selectedOptions[0]?.textContent.split(' · ').at(-1)&&
        panel.querySelectorAll('[data-connection^="res."][data-state="matched"]').length===resistors&&
        panel.querySelectorAll('[data-connection^="cap."][data-state="matched"]').length===capacitors;
    },{stage,resistors,capacitors});
  }
  await setWires(resistorWires,true);
  await expectBanks('rr',4,0);
  await setWires(capacitorWires,true);
  await expectBanks('rrc',4,4);
  await setWires(resistorWires,false);
  await expectBanks('cc',0,4);
  await setWires(capacitorWires,false);
  await expectBanks('restore',0,0);
  console.log('Lab 09 live hardware snapshots passed rr, rrc, cc and restore with exchanged and reversed components');
  assert.deepEqual(errors,[]);
  console.log('Edge schematic passed',JSON.stringify({viewports,requests}));
}finally{await browser.close();}
