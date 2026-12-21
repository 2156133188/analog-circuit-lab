import * as THREE from 'three';

export function createReport({scene,course,redraw,onSave}) {
  const key='bench-course-report-v1-'+course.id+(course.mode==='case'?'-case':'')+(course.guided?'-guided':'');
  let values={};
  try { values=JSON.parse(localStorage.getItem(key)) || {}; } catch {}
  let page=0,marking=null;
  const paper=document.createElement('canvas');
  paper.width=1500; paper.height=1024;
  const ctx=paper.getContext('2d');
  const map=new THREE.CanvasTexture(paper);
  map.colorSpace=THREE.SRGBColorSpace;
  map.anisotropy=8;
  const surface=new THREE.Mesh(new THREE.PlaneGeometry(29,19.8),new THREE.MeshBasicMaterial({map,toneMapped:false}));
  surface.name='实验数据记录表';
  surface.position.set(course.mode==='case'||course.id==='02'?-48:-24,-36,1.34);
  surface.rotation.z=.05;
  scene.add(surface);
  const backing=new THREE.Mesh(new THREE.BoxGeometry(29.5,20.3,.12),new THREE.MeshStandardMaterial({color:0x706855,roughness:.8}));
  backing.position.copy(surface.position);backing.position.z-=.10;backing.rotation.copy(surface.rotation);
  scene.add(backing);

  const editor=document.createElement('dialog');
  editor.className='paper-editor';
  editor.innerHTML='<form><label for="cell-value"></label><input id="cell-value" inputmode="decimal" autocomplete="off" maxlength="24"><small></small><footer><button type="button" data-cancel>取消</button><button>保存</button></footer></form>';
  document.body.append(editor);
  const input=editor.querySelector('input');
  const warning=editor.querySelector('small');
  let cell=null;
  const geometry={left:70,top:245,width:1360,row:83};
  const {left,top,width,row}=geometry;
  const cellKey=(r,c)=>[page,r,c].join('/');
  function draw() {
    const [title,headers,rows]=course.tables[page];
    ctx.fillStyle='#f7f2df';ctx.fillRect(0,0,paper.width,paper.height);
    ctx.fillStyle='#193c39';ctx.font='bold 54px "Microsoft YaHei"';
    ctx.fillText('实验 '+course.id+'　数据记录表',left,92);
    ctx.font='37px "Microsoft YaHei"';ctx.fillText(title,left,183);
    const cw=width/headers.length;
    ctx.font=(headers.length>5?'24':'31')+'px "Microsoft YaHei"';
    for(let r=-1;r<rows.length;r++)for(let c=0;c<headers.length;c++) {
      const x=left+c*cw,y=top+(r+1)*row;
      ctx.fillStyle=r===-1?'#d4e2d7':c===0?'#eae8d6':'#fffaf0';
      ctx.fillRect(x,y,cw,row);
      if(marking?.page===page&&marking.row===r&&c>=1&&(!marking.col||marking.col===c)){
        ctx.fillStyle='#ffedb3';ctx.fillRect(x,y,cw,row);
      }
      ctx.strokeStyle='#899f93';ctx.lineWidth=2;ctx.strokeRect(x,y,cw,row);
      ctx.fillStyle=c===0||r===-1?'#193c39':'#234e87';
      const value=r<0?headers[c]:c===0?rows[r]:(values[cellKey(r,c)]??'');
      ctx.fillText(String(value),x+14,y+52,cw-28);
    }
    ctx.fillStyle='#193c39';ctx.font='31px "Microsoft YaHei"';
    ctx.fillText('‹ 上一页',left,953);
    ctx.fillText((page+1)+' / '+course.tables.length,420,953);
    ctx.fillText('下一页 ›',660,953);
    ctx.fillText('导出 CSV',1195,953);
    map.needsUpdate=true;redraw();
  }
  function edit(r,c) {
    cell=[r,c];
    const [,headers,rows]=course.tables[page];
    editor.querySelector('label').textContent=rows[r]+' · '+headers[c];
    input.inputMode=course.guided&&page===1?'text':'decimal';
    input.value=values[cellKey(r,c)]??'';
    warning.textContent='';
    if(!editor.open)editor.showModal();
    input.focus();input.select();
  }
  function save() {
    const raw=input.value.trim();
    const over=course.guided&&page===1&&/^ol$/i.test(raw);
    const value=over?'OL':raw;
    if(value && !over && !/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?$/.test(value)){
      warning.textContent='请输入数字，可用负号、小数或科学计数法。';return false;
    }
    if(value&&!over&&!Number.isFinite(Number(value))){warning.textContent='数值超出范围。';return false;}
    const id=cellKey(...cell), updated={...values};
    if(value)updated[id]=value;else delete updated[id];
    try { localStorage.setItem(key,JSON.stringify(updated)); }
    catch { warning.textContent='本地存储不可用，请重试。';return false; }
    values=updated;draw();onSave?.();return true;
  }
  editor.querySelector('form').onsubmit=e=>{e.preventDefault();if(save())editor.close();};
  editor.querySelector('[data-cancel]').onclick=()=>editor.close();
  input.onkeydown=e=>{
    if(e.key!=='Tab')return;
    e.preventDefault();
    if(!save())return;
    const [,headers,rows]=course.tables[page], cellsPerRow=headers.length-1;
    const step=e.shiftKey?-1:1;
    const i=(cell[0]*cellsPerRow+cell[1]-1+step+rows.length*cellsPerRow)%(rows.length*cellsPerRow);
    edit(Math.floor(i/cellsPerRow),i%cellsPerRow+1);
  };
  function exportCsv() {
    const rows=[];
    course.tables.forEach(([title,headers,labels],t)=>{
      rows.push([title],headers);
      labels.forEach((label,r)=>rows.push([label,...headers.slice(1).map((_,c)=>values[[t,r,c+1].join('/')]??'')]));
      rows.push([]);
    });
    const quote=value=>'"'+String(value).replaceAll('"','""')+'"';
    const blob=new Blob(['\uFEFF'+rows.map(line=>line.map(quote).join(',')).join('\r\n')],{type:'text/csv;charset=utf-8'});
    const link=document.createElement('a');link.href=URL.createObjectURL(blob);
    link.download='实验'+course.id+(course.mode==='case'?'－实验箱':'')+'-数据记录.csv';link.click();
    setTimeout(()=>URL.revokeObjectURL(link.href),1000);
  }
  function press(uv) {
    const x=uv.x*paper.width,y=(1-uv.y)*paper.height;
    if(y>880) {
      if(x<270)page=Math.max(0,page-1);
      else if(x>=620&&x<880)page=Math.min(course.tables.length-1,page+1);
      else if(x>=1130)exportCsv();
      draw();return;
    }
    const [,headers,rows]=course.tables[page];
    const r=Math.floor((y-top)/row)-1,c=Math.floor((x-left)/width*headers.length);
    if(r>=0&&r<rows.length&&c>=1&&c<headers.length)edit(r,c);
  }
  draw();
  function mark(targetPage,row,col,showPage=false){
    const next=targetPage===null?null:{page:targetPage,row,col};
    const changed=next?.page!==marking?.page||next?.row!==marking?.row||next?.col!==marking?.col;
    const pageChanged=showPage&&next&&page!==next.page;
    if(!changed&&!pageChanged)return;
    marking=next;
    if(pageChanged)page=next.page;
    draw();
  }
  function anchor(targetPage,row,col){
    if(targetPage!==page||row===undefined)return surface.position.clone();
    const cw=width/course.tables[page][1].length;
    const x=left+((col??1)+.5)*cw,y=top+(row+1.5)*geometry.row;
    return surface.localToWorld(surface.position.clone().set((x/paper.width-.5)*29,(.5-y/paper.height)*19.8,.06));
  }
  return {surface,press,mark,anchor,get values(){return values;},dispose:()=>editor.remove()};
}

export function createTask(course) {
  const panel=document.createElement('dialog');
  panel.className='paper-editor task-sheet';
  const title=document.createElement('h2');title.textContent='实验 '+course.id+' · '+course.title;
  const list=document.createElement('ol');
  for(const item of course.task) {
    const line=document.createElement('li');line.textContent=item;list.append(line);
  }
  const close=document.createElement('button');close.textContent='合上任务书';close.onclick=()=>panel.close();
  panel.append(title,list,close);document.body.append(panel);
  return Object.assign(()=>panel.showModal(),{onClose:handler=>panel.addEventListener('close',handler),dispose:()=>panel.remove()});
}
