import {getCompareSchema} from './compare/schema.js';
import {createCompareStore,escapeHtml,hasFieldRecords,makeBaseline,renderPrintAppendix} from './compare/store.js';
import {icon} from './ui/icons.js';

export const svgNS='http://www.w3.org/2000/svg';

export function boxStyle([left,top,width,height],page){
  return {left:left/page.width*100+'%',top:top/page.height*100+'%',
    width:width/page.width*100+'%',height:height/page.height*100+'%'};
}

export function fieldFont(field,value,page){
  const [, ,width,height]=field.box;
  let size=Math.min(12,height*.72,Math.max(4,width*.22));
  if(!field.multiline&&value){
    const units=[...value].reduce((sum,char)=>sum+(char.charCodeAt(0)>255?1:.58),.35);
    size=Math.min(size,Math.max(3,(width-1.2)/units));
  }
  return size/page.width*100+'cqw';
}

export function sketchPoints(stroke,width,height){
  if(!Array.isArray(stroke))return '';
  return stroke.map(point=>Array.isArray(point)?`${point[0]*width},${point[1]*height}`:point).join(' ');
}

export function hasLegacySketchAxes(strokes){
  return strokes[0]?.[0]?.[0]===.02&&strokes[0]?.[1]?.[0]===.98&&
    strokes[1]?.[0]?.[1]===.02&&strokes[1]?.[1]?.[1]===.98;
}

export function sketchInk(stroke,index,strokes){
  if(!Array.isArray(stroke?.[0]))return 'pen';
  if(!hasLegacySketchAxes(strokes))return 'pen';
  return index<2?'axis':index===3?'ch2':'pen';
}

export function appendStroke(area,stroke,width,height,ink='pen'){
  const line=document.createElementNS(svgNS,'polyline');
  line.setAttribute('points',sketchPoints(stroke,width,height));
  line.dataset.ink=ink;
  area.append(line);
  return line;
}

export function exportFilledReport({course,pages,values,getSimSnapshot}){
  const title=course.title+' · 已完成实验报告';
  const sheets=pages.map((page,index)=>{
    const fields=page.fields.map((field,fieldIndex)=>{
      const value=values[`${index}:${fieldIndex}`];
      if(!value||Array.isArray(value)&&!value.length)return '';
      const style=Object.entries(boxStyle(field.box,page)).map(([property,size])=>`${property}:${size}`).join(';');
      if(field.sketch&&Array.isArray(value)){
        const [, ,width,height]=field.box;
        return `<svg class="overlay sketch" style="${style}" viewBox="0 0 ${width} ${height}" aria-label="${escapeHtml(field.label??'绘图区')}">${value.map((stroke,strokeIndex)=>
          `<polyline data-ink="${sketchInk(stroke,strokeIndex,value)}" points="${escapeHtml(sketchPoints(stroke,width,height))}"/>`).join('')}</svg>`;
      }
      if(typeof value!=='string'||field.sketch)return '';
      const font=fieldFont(field,value,page);
      return `<div class="overlay text ${field.multiline?'multi':'single'}" style="${style};font-size:${font}">${escapeHtml(value)}</div>`;
    }).join('');
    const url=escapeHtml(new URL(page.url,document.baseURI).href);
    return `<section class="sheet" aria-label="报告第 ${index+1} 页"><img src="${url}" alt="广药原版报告第 ${index+1} 页">${fields}</section>`;
  }).join('');
  const schema=getCompareSchema(course.id);
  const state=schema?createCompareStore(course.id).getState():null;
  const baseline=state?makeBaseline(schema,getSimSnapshot?.(),{allowReport:true}):null;
  const appendix=state&&hasFieldRecords(state)?`<section class="appendix">${renderPrintAppendix(schema,{
    ...state,rounds:state.rounds.map(round=>({...round,baseline:round.baseline??baseline}))
  },course.title)}</section>`:'';
  const dialog=document.createElement('dialog');
  dialog.className='report-print-dialog';
  dialog.setAttribute('aria-labelledby','report-print-title');
  dialog.innerHTML=`<header><div><h2 id="report-print-title"></h2><p>A4 · ${appendix?'含现场实测对照附页':'广药原版纸面'}</p></div>
    <button id="print" type="button" class="lab-btn lab-btn--primary" disabled>${icon('file-text')}打印 / 另存为 PDF</button>
    <button id="close" type="button" class="lab-btn lab-btn--neutral">关闭</button></header><iframe title="已完成实验报告 A4 预览"></iframe>`;
  dialog.querySelector('h2').textContent=title;
  const frame=dialog.querySelector('iframe'),print=dialog.querySelector('#print');
  frame.addEventListener('load',async()=>{
    await Promise.allSettled([...frame.contentDocument.images].map(image=>image.decode()));
    print.disabled=false;
  },{once:true});
  frame.srcdoc=`<!doctype html><html lang="zh-CN"><meta charset="utf-8"><title>${escapeHtml(title)}</title><style>
    @page{size:A4;margin:0}*{box-sizing:border-box}body{margin:0;background:#e8eef4;color:#182632;font:14px/1.45 system-ui,sans-serif}
    .pages{display:flex;justify-content:center;flex-wrap:wrap;align-items:flex-start;gap:16px;padding:16px}
    .sheet,.appendix{background:white;width:min(210mm,calc(100vw - 32px));box-shadow:0 7px 26px #26394c25}
    .sheet{position:relative;aspect-ratio:210/297;container-type:inline-size;overflow:hidden}.sheet img{width:100%;height:100%;display:block}
    .overlay{position:absolute}.text{color:#0e1722;line-height:1.13;overflow:hidden}.single{display:grid;place-items:center;text-align:center;white-space:nowrap}
    .multi{white-space:pre-wrap;overflow-wrap:anywhere;padding:.18cqw .45cqw}.sketch polyline{fill:none;stroke:#182b43;stroke-width:1.05;stroke-linejoin:round;stroke-linecap:round}
    polyline[data-ink=axis]{stroke:#8394a3;stroke-width:.55}polyline[data-ink=ch2]{stroke:#175271}
    .appendix{min-height:297mm;padding:9mm 12mm;font-size:9pt}.appendix h1{font-size:15pt;margin:.2em 0}.appendix h2{font-size:11pt;margin:.35em 0}.appendix h3{font-size:9pt;margin:.35em 0}
    .appendix p,.appendix ul{margin:.24em 0 .5em}.appendix table{width:100%;border-collapse:collapse;font-size:8pt}.appendix th,.appendix td{border:1px solid #d2d9df;padding:.8mm;text-align:left}.appendix thead{background:#edf3f7;display:table-header-group}
    .appendix figure{margin:1mm 0;break-inside:avoid}.appendix figure svg{width:100%;max-height:48mm}.appendix tr{break-inside:avoid}.appendix h2,.appendix h3{break-after:avoid}.note{white-space:pre-wrap;overflow-wrap:anywhere}
    @media screen and (min-width:1600px){.pages{flex-wrap:nowrap}.sheet,.appendix{width:min(210mm,calc((100vw - 64px)/${appendix?3:2}));min-width:0}}
    @media print{body{background:white;print-color-adjust:exact}.pages{display:block;padding:0}.sheet,.appendix{width:210mm;box-shadow:none}.sheet{height:297mm;break-after:page}.sheet:last-child{break-after:auto}.appendix article+article{break-before:page}}
    </style><body><main class="pages">${sheets}${appendix}</main></body></html>`;
  print.onclick=()=>frame.contentWindow.print();
  dialog.querySelector('#close').onclick=()=>dialog.close();
  dialog.addEventListener('close',()=>dialog.remove(),{once:true});
  frame.addEventListener('load',()=>{
    frame.contentDocument.addEventListener('keydown',event=>{if(event.key==='Escape')dialog.close();});
  },{once:true});
  document.body.append(dialog);
  dialog.showModal();
}
