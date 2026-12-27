import {getCompareSchema} from './compare/schema.js';
import {createCompareStore,escapeHtml,hasFieldRecords,makeBaseline,renderPrintAppendix,reportForActiveRound} from './compare/store.js?v=ui-26';
import {icon} from './ui/icons.js';
import {getPrincipleReference,isPrincipleHelperValue,loadPrincipleFigures,renderMath} from './report-answers.js';

export const svgNS='http://www.w3.org/2000/svg';

export function boxStyle([left,top,width,height],page){
  return {left:left/page.width*100+'%',top:top/page.height*100+'%',
    width:width/page.width*100+'%',height:height/page.height*100+'%'};
}

export function fieldFont(field,value,page){
  const [, ,width,height]=field.box;
  const singleLine=!field.multiline;
  const heightLimit=height*(singleLine ? .75 : .72);
  let size=Math.min(12,heightLimit,Math.max(singleLine ? 8.5 : 4,width*.22));
  if(singleLine&&value){
    const units=[...value].reduce((sum,char)=>sum+(char.charCodeAt(0)>255?1:.58),.25);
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

export function exportFilledReport({course,pages,values,getSimSnapshot,handoutUrl}){
  const title=course.title+' · 已完成实验报告';
  const reference=handoutUrl&&getPrincipleReference(course.id);
  const firstPageValues=[2,3].map(index=>{
    const value=values[`0:${index}`];
    return reference&&isPrincipleHelperValue(course.id,index,value)?null:value;
  });
  const hasSketch=Array.isArray(firstPageValues[0])&&firstPageValues[0].length>0;
  const hasFormulas=typeof firstPageValues[1]==='string'&&firstPageValues[1].trim().length>0;
  const formulas=reference?.formulas.map(formula=>`<p>${renderMath(formula)}</p>`).join('');
  const renderSheets=(includeReference,diagrams)=>pages.map((page,index)=>{
    const fields=page.fields.map((field,fieldIndex)=>{
      if(field.hidden)return '';
      const value=values[`${index}:${fieldIndex}`];
      const style=Object.entries(boxStyle(field.box,page)).map(([property,size])=>`${property}:${size}`).join(';');
      if(reference&&index===0){
        if(fieldIndex===2&&!hasSketch)return includeReference?`<div class="overlay principle-diagrams" style="${style}">${diagrams}</div>`:'';
        if(fieldIndex===3&&!hasFormulas)return includeReference?`<div class="overlay principle-formulas" style="${style}">${formulas}</div>`:'';
      }
      if(!value||Array.isArray(value)&&!value.length)return '';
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
    const a4Fit=Math.min(100,page.width/page.height*297/210*100);
    return `<section class="sheet-page" aria-label="报告第 ${index+1} 页">
      <div class="sheet-frame" style="aspect-ratio:${page.width} / ${page.height};width:100%;max-width:${a4Fit}%;position:relative">
        <img src="${url}" alt="广药原版报告第 ${index+1} 页">${fields}
      </div></section>`;
  }).join('');
  const schema=getCompareSchema(course.id);
  const state=schema?createCompareStore(course.id).getState():null;
  const snapshot=state?getSimSnapshot?.():null;
  const baseline=state?makeBaseline(schema,snapshot,{allowReport:true}):null;
  const appendix=state&&hasFieldRecords(state)?`<section class="appendix">${renderPrintAppendix(schema,{
    ...state,rounds:state.rounds.map((round,index)=>({...round,baseline:round.baseline??baseline,
      reportValues:state.activeRound===index?reportForActiveRound(state,snapshot):round.reportValues}))
  },course.title)}</section>`:'';
  const dialog=document.createElement('dialog');
  dialog.className='report-print-dialog';
  dialog.setAttribute('aria-labelledby','report-print-title');
  dialog.innerHTML=`<header><div><h2 id="report-print-title"></h2><p>A4 · ${appendix?'含现场实测对照附页':'广药原版纸面'}</p></div>
    ${reference?'<label class="report-print-reference"><input type="checkbox" checked>包含实验原理参考图与公式</label>':''}
    <button id="print" type="button" class="lab-btn lab-btn--primary" disabled>${icon('file-text')}打印 / 另存为 PDF</button>
    <button id="close" type="button" class="lab-btn lab-btn--neutral">关闭</button></header><iframe title="已完成实验报告 A4 预览"></iframe>`;
  dialog.querySelector('h2').textContent=title;
  const frame=dialog.querySelector('iframe'),print=dialog.querySelector('#print');
  const toggle=dialog.querySelector('.report-print-reference input');
  let revision=0,figures;
  frame.addEventListener('load',async()=>{
    const preview=frame.contentDocument,current=revision;
    if(preview.body?.dataset.revision!==String(current))return;
    preview.addEventListener('keydown',event=>{if(event.key==='Escape')dialog.close();});
    await Promise.allSettled([...preview.images].map(image=>image.decode()));
    if(current===revision)print.disabled=false;
  });
  async function render(){
    const current=++revision,includeReference=toggle?.checked;
    print.disabled=true;
    let diagrams='';
    if(includeReference&&!hasSketch&&pages[0]?.fields[2]){
      figures??=loadPrincipleFigures(handoutUrl,reference.figures).then(items=>items.map(figure=>figure.outerHTML).join(''))
        .catch(()=>{figures=undefined;return '原理图加载失败，请打开实验讲义查看。';});
      diagrams=await figures;
      if(current!==revision||!dialog.open)return;
    }
    frame.srcdoc=`<!doctype html><html lang="zh-CN"><meta charset="utf-8"><title>${escapeHtml(title)}</title><style>
    @page{size:A4;margin:0}*{box-sizing:border-box}body{margin:0;background:#e8eef4;color:#182632;font:14px/1.45 system-ui,sans-serif}
    .pages{display:flex;justify-content:center;flex-wrap:wrap;align-items:flex-start;gap:16px;padding:16px}
    .sheet-page,.appendix{background:white;width:min(210mm,calc(100vw - 32px));box-shadow:0 7px 26px #26394c25}
    .sheet-page{aspect-ratio:210/297;display:flex;align-items:center;justify-content:center}
    .sheet-frame{container-type:inline-size;overflow:hidden}.sheet-frame>img{position:absolute;inset:0;width:100%;height:100%;display:block}
    .overlay{position:absolute}.text{color:#0e1722;line-height:1.13;overflow:hidden}.single{display:grid;place-items:center;text-align:center;white-space:nowrap}
    .multi{white-space:pre-wrap;overflow-wrap:anywhere;padding:.18cqw .45cqw}.sketch polyline{fill:none;stroke:#182b43;stroke-width:1.05;stroke-linejoin:round;stroke-linecap:round}
    polyline[data-ink=axis]{stroke:#8394a3;stroke-width:.55}polyline[data-ink=ch2]{stroke:#175271}
    .principle-diagrams{display:flex;justify-content:center;align-items:stretch;gap:1%;padding:1% 3%;color:#182632}
    .principle-diagrams figure{flex:1;min-width:0;margin:0;display:grid;grid-template-rows:minmax(0,1fr) auto;justify-items:center;align-items:center}
    .principle-diagrams svg{width:100%;height:100%}.principle-diagrams figcaption{font-size:1.55cqw;text-align:center}
    .principle-formulas{display:grid;align-content:center;gap:.3em;padding-inline:2.4%;font-size:1.6cqw;line-height:1.3}
    .principle-formulas p{margin:0}
    .math{display:inline-block;font-family:"Cambria Math",serif}.math sub,.math sup{font-size:.72em;line-height:0}
    .math-frac{display:inline-grid;vertical-align:middle;text-align:center;line-height:1.05;padding-inline:.12em}
    .math-num,.math-den{padding:.06em .14em}.math-den{border-top:.07em solid currentColor}
    .appendix{min-height:297mm;padding:9mm 12mm;font-size:9pt}.appendix h1{font-size:15pt;margin:.2em 0}.appendix h2{font-size:11pt;margin:.35em 0}.appendix h3{font-size:9pt;margin:.35em 0}
    .appendix p,.appendix ul{margin:.24em 0 .5em}.appendix table{width:100%;border-collapse:collapse;font-size:8pt}.appendix th,.appendix td{border:1px solid #d2d9df;padding:.8mm;text-align:left}.appendix thead{background:#edf3f7;display:table-header-group}
    .appendix figure{margin:1mm 0;break-inside:avoid}.appendix figure svg{width:100%;max-height:48mm}.appendix tr{break-inside:avoid}.appendix h2,.appendix h3{break-after:avoid}.note{white-space:pre-wrap;overflow-wrap:anywhere}
    @media screen and (min-width:1600px){.pages{flex-wrap:nowrap}.sheet-page,.appendix{width:min(210mm,calc((100vw - 64px)/${pages.length+Number(!!appendix)}));min-width:0}}
    @media print{body{background:white;print-color-adjust:exact}.pages{display:block;padding:0}.sheet-page,.appendix{width:210mm;box-shadow:none}.sheet-page{height:297mm;break-inside:avoid}.pages>section+section,.appendix article+article{break-before:page}}
    </style><body data-revision="${current}"><main class="pages">${renderSheets(includeReference,diagrams)}${appendix}</main></body></html>`;
  }
  print.onclick=()=>frame.contentWindow.print();
  dialog.querySelector('#close').onclick=()=>dialog.close();
  dialog.addEventListener('close',()=>{revision++;dialog.remove();},{once:true});
  toggle?.addEventListener('change',render);
  document.body.append(dialog);
  dialog.showModal();
  render();
}
