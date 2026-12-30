import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync, readFileSync} from 'node:fs';
import {getStages} from './catalog.js';
import {box} from './test-fixtures.mjs';

const courses=['00','01','02','05','08','09'];
const read=name=>readFileSync(new URL(name,import.meta.url),'utf8');
const sheets=courses.flatMap(course=>{
  const {figures}=JSON.parse(read('./diagrams/'+course+'.json'));
  const snapshot=box(course);
  const labels=Object.fromEntries(getStages(course).flatMap(stage=>stage.connections)
    .flatMap(edge=>[edge.from??edge.lead,edge.to])
    .map(id=>[id,snapshot.ports.get(snapshot.fixed.resolve(id))?.label??null]));
  return getStages(course).map(stage=>({stage,figure:figures[stage.drawing],labels}));
});

test('all schematic stages keep their labels within the paper and separate their connections',async t=>{
  const driver=new URL('../../../../tools/qa/e2e-driver/node_modules/playwright-core/index.mjs',import.meta.url);
  if(!existsSync(driver))return t.skip('Install tools/qa/e2e-driver dependencies to run SVG geometry checks');
  const executablePath=process.env.LAB_BROWSER??[
    'C:/Program Files/Google/Chrome/Application/chrome.exe',
    'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
    '/usr/bin/google-chrome','/usr/bin/chromium','/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
  ].find(path=>existsSync(path));
  if(!executablePath)return t.skip('Set LAB_BROWSER to a Chromium executable to run SVG geometry checks');
  const {chromium}=await import(driver);
  const browser=await chromium.launch({executablePath,headless:true});
  t.after(()=>browser.close());
  const page=await browser.newPage();
  const renderer='data:text/javascript;base64,'+Buffer.from(read('./render.js')).toString('base64');
  await page.addStyleTag({content:read('./panel.css')});
  const problems=await page.evaluate(async ({renderer,sheets})=>{
    const {renderSheet}=await import(renderer);
    const context=document.createElement('canvas').getContext('2d');
    const overlap=(a,b)=>a.left<b.right&&a.right>b.left&&a.top<b.bottom&&a.bottom>b.top;
    const errors=new Set();
    const panel=document.createElement('div');
    panel.id='schematic-panel';
    const paper=document.createElement('div');
    paper.className='schematic-paper';
    panel.append(paper);
    document.body.append(panel);
    for(const {stage,figure,labels:portLabels} of sheets){
      const {root,update}=renderSheet(stage,figure,id=>portLabels[id]);
      paper.replaceChildren(root);
      // Inspect every connection as a visible stroke, including alternate paths
      // and closed switch contacts. Fixed artwork keeps its stage filtering.
      update('full',new Map(stage.connections.map(edge=>[edge.id,{reason:'test'}])));
      const prefix=stage.course+'/'+stage.drawing;
      const report=message=>errors.add(prefix+' '+message);
      const {width,height}=root.viewBox.baseVal;
      const inverse=root.getCTM().inverse();
      const transform=node=>inverse.multiply(node.getCTM());
      const labels=[...root.querySelectorAll('text')].map(node=>{
        const style=getComputedStyle(node);
        context.font=style.fontWeight+' '+style.fontSize+' '+style.fontFamily;
        const metrics=context.measureText(node.textContent);
        const x=node.x.baseVal.getItem(0).value;
        const y=node.y.baseVal.getItem(0).value;
        const offset={middle:metrics.width/2,end:metrics.width}[style.textAnchor]??0;
        const matrix=transform(node);
        const topLeft=new DOMPoint(x-offset-metrics.actualBoundingBoxLeft,y-metrics.actualBoundingBoxAscent).matrixTransform(matrix);
        const bottomRight=new DOMPoint(x-offset+metrics.actualBoundingBoxRight,y+metrics.actualBoundingBoxDescent).matrixTransform(matrix);
        return {text:node.textContent,left:topLeft.x,top:topLeft.y,right:bottomRight.x,bottom:bottomRight.y};
      });
      const strokes=[...root.querySelectorAll('path,rect,circle,ellipse,line,polyline,polygon')].map(node=>{
        const matrix=transform(node), length=node.getTotalLength(), steps=Math.ceil(length);
        const points=[];
        for(let i=0;i<=steps;i++)points.push(node.getPointAtLength(i*length/steps).matrixTransform(matrix));
        return {node,matrix,points};
      });
      const routes=strokes.filter(({node})=>node.hasAttribute('data-connection')).map(({node,points})=>{
        const cells=new Set();
        for(const [i,a] of points.slice(0,-1).entries()){
          const b=points[i+1], dx=Math.abs(a.x-b.x),dy=Math.abs(a.y-b.y);
          if(dx+dy>1.01||dx+dy<.01)continue;
          const x=Math.round((a.x+b.x)/2),y=Math.round((a.y+b.y)/2);
          if(dx<.01||dy<.01)cells.add((dx<.01?'v':'h')+x+','+y);
        }
        return {id:node.dataset.connection,cells};
      });
      for(const [i,route] of routes.entries())for(const other of routes.slice(i+1)){
        const shared=[...route.cells].filter(cell=>other.cells.has(cell)).length;
        if(shared>4)report('routes overlap: '+route.id+' / '+other.id);
      }
      for(const [i,label] of labels.entries()){
        if(label.left<0||label.top<0||label.right>width||label.bottom>height)report('out of bounds: '+label.text);
        for(const other of labels.slice(i+1))if(overlap(label,other))report('labels overlap: '+label.text+' / '+other.text);
        for(const {node,matrix,points} of strokes){
          const hit=points.some(({x,y})=>x>label.left-1&&x<label.right+1&&y>label.top-1&&y<label.bottom+1);
          const center=new DOMPoint((label.left+label.right)/2,(label.top+label.bottom)/2).matrixTransform(matrix.inverse());
          const fill=getComputedStyle(node).fill;
          const filled=fill!=='none'&&fill!=='rgb(255, 255, 255)'&&node.isPointInFill(center);
          if(hit||filled)report('label over geometry: '+label.text+' / '+(node.dataset.connection??node.outerHTML));
        }
      }
    }
    return [...errors];
  },{renderer,sheets});
  assert.equal(problems.join('\n'),'');
});
