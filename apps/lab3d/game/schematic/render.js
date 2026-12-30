const svgNamespace='http://www.w3.org/2000/svg';
const shapes=new Set(['g','path','rect','circle','ellipse','line','polyline','polygon','text','tspan']);
const attributes=new Set(('x y x1 y1 x2 y2 dx dy cx cy r rx ry width height d points fill stroke stroke-width '+
  'stroke-linecap stroke-linejoin stroke-dasharray text-anchor font-size font-family font-weight transform opacity').split(' '));
const instruments={genTip:'发生器信号端',genGnd:'发生器地夹',ch1Tip:'CH1 探头',ch1Gnd:'CH1 地夹',
  ch2Tip:'CH2 探头',ch2Gnd:'CH2 地夹',meterTip:'毫伏表信号端',meterGnd:'毫伏表地夹',dmmRed:'万用表红表笔',dmmBlack:'万用表黑表笔'};
const svg=(tag,attrs={},label='')=>{
  const node=document.createElementNS(svgNamespace,tag);
  for(const [key,value] of Object.entries(attrs))node.setAttribute(key,value);
  if(label)node.textContent=label;
  return node;
};
function artwork(data,stage){
  const [tag,attrs,label,children]=data;
  if(!shapes.has(tag)||attrs['data-stage']&&!attrs['data-stage'].split(' ').includes(stage.id))return null;
  const node=svg(tag,Object.fromEntries(Object.entries(attrs).filter(([key,value])=>
    attributes.has(key)&&!String(value).includes('url('))),label);
  for(const child of children){const rendered=artwork(child,stage);if(rendered)node.append(rendered);}
  return node;
}
export function endpointLabel(key,portLabel){
  return instruments[key]??portLabel?.(key)??key.replace(/^KIT[.]/,'');
}
export function connectionDisplay(edge,mode,entry){
  if(edge.fixture||entry?.reason==='fixture')return 'fixture';
  if(entry)return 'matched';
  return mode==='missing'||edge.kind==='switch'||edge.local?'hidden':'reference';
}
export function renderSheet(stage,figure,portLabel){
  const [x,y,width,height]=figure.viewBox;
  const fallback=stage.connections.filter(edge=>!figure.routes[edge.id]);
  const label=key=>endpointLabel(key,portLabel);
  const fontSize=15, rowHeight=28, headerHeight=36, margin=24, wireWidth=84;
  // Reserve one em per character, including full-width Chinese labels.
  const labelWidth=Math.max(0,...fallback.flatMap(edge=>[edge.from??edge.lead,edge.to])
    .map(key=>[...label(key)].length*fontSize));
  const paperWidth=Math.max(width,620,2*(margin+labelWidth+12)+wireWidth);
  const paperHeight=height+(fallback.length?headerHeight+fallback.length*rowHeight+12:0);
  const root=svg('svg',{viewBox:[0,0,paperWidth,paperHeight].join(' '),role:'img','aria-label':stage.title});
  root.append(svg('title',{},stage.title),svg('desc',{},'教材电路和实验箱接点。未在主图定位的表笔与跳线单独绘在下方。'));
  const base=svg('g',{'data-layer':'components',transform:'translate('+((paperWidth-width)/2-x)+' '+(-y)+')'});
  const wires=svg('g',{'data-layer':'connections',transform:base.getAttribute('transform')});
  const extras=svg('g',{'data-layer':'fallback','font-family':'Segoe UI, Microsoft YaHei, sans-serif','font-size':fontSize});
  const items=new Map(), rows=new Map(), states=new Map();
  for(const item of figure.art){const node=artwork(item,stage);if(node)base.append(node);}
  root.append(base,wires,extras);
  if(fallback.length)extras.append(
    svg('path',{d:'M'+margin+' '+(height+2)+'H'+(paperWidth-margin),stroke:'#CBD5E1'}),
    svg('text',{x:paperWidth/2,y:height+25,'text-anchor':'middle','font-weight':600},'外部与箱体接线'));
  for(const [i,edge] of fallback.entries()){
    const cy=height+headerHeight+(i+.5)*rowHeight;
    const start=(paperWidth-wireWidth)/2,end=start+wireWidth;
    const row=svg('g',{'data-fallback-row':''});
    if(edge.local)row.setAttribute('data-local','');
    const path=svg('path',{d:'M'+(start+3)+' '+cy+'H'+(end-3),'data-connection':edge.id});
    row.append(path);
    const from=edge.from??edge.lead;
    for(const [key,cx,align] of [[from,start,'end'],[edge.to,end,'start']]){
      const suffix=align==='end'?-10:10;
      const text=label(key);
      const node=svg('g',{class:'schematic-terminal',tabindex:0,'aria-label':text});
      node.append(svg('title',{},text),svg('circle',{cx,cy,r:3,fill:'#FFFFFF',stroke:'currentColor'}),
        svg('text',{x:cx+suffix,y:cy+5,'text-anchor':align},text));
      row.append(node);
    }
    extras.append(row);
    items.set(edge.id,path);
    rows.set(edge.id,row);
  }
  for(const edge of stage.connections){
    const d=figure.routes[edge.id];
    if(d){
      const path=svg('path',{d,'data-connection':edge.id});
      wires.append(path);
      items.set(edge.id,path);
    }
  }
  return {root,aspect:paperWidth/paperHeight,update(mode,evidence){
    root.dataset.mode=mode;
    root.toggleAttribute('data-reset-closed',evidence.has('switch.reset'));
    for(const edge of stage.connections){
      const display=connectionDisplay(edge,mode,evidence.get(edge.id));
      if(states.get(edge.id)===display)continue;
      states.set(edge.id,display);
      const node=items.get(edge.id);
      node.dataset.state=display;
      node.toggleAttribute('hidden',display==='hidden');
      const row=rows.get(edge.id);
      if(row)row.dataset.rowState=display;
    }
  }};
}
