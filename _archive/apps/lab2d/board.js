const points=[
  ['vcc',563,78,'+12 V'],['gnd',620,303,'0 V'],['s',62,195,'S'],
  ['ui',170,195,'Ui'],['b',296,195,'B'],['c',420,110,'C'],
  ['e',420,232,'E'],['out',562,194,'Uo'],
];
const resistor=(x,y,value,vertical=false)=>`<g transform="translate(${x} ${y}) rotate(${vertical?90:0})"><path d="M-37 0h74" stroke="#c0bea1" stroke-width="4"/><rect x="-23" y="-8" width="46" height="16" rx="6" fill="url(#ceramic)" stroke="#423426"/><path d="M-14 -7v14m8-14v14m12-14v14m11-14v14" stroke="#593b2d" stroke-width="3"/></g><text x="${x+(vertical?15:0)}" y="${y+(vertical?5:-15)}" text-anchor="${vertical?'start':'middle'}">${value}</text>`;
const can=(x,y,value)=>`<g transform="translate(${x} ${y})"><circle r="13" cy="2" fill="#102920"/><circle r="13" fill="url(#can)" stroke="#283530"/><path d="M-7 0H7M0 -7V7" stroke="#777d72"/><text x="17" y="-10" fill="#f0dfac" font-size="12">+</text><text text-anchor="middle" y="29">${value}</text></g>`;

export function mountBoard(root,drawing){
  root.innerHTML=`<svg viewBox="0 0 680 365" role="img" aria-label="共射放大实训板，平面俯视">
    <defs>
      <linearGradient id="mask" x2="1" y2="1"><stop stop-color="#345f4c"/><stop offset="1" stop-color="#1c4236"/></linearGradient>
      <linearGradient id="ceramic" x2="0" y2="1"><stop stop-color="#dfc298"/><stop offset="1" stop-color="#ac865b"/></linearGradient>
      <radialGradient id="can"><stop stop-color="#e1dbbe"/><stop offset=".86" stop-color="#a3a795"/><stop offset="1" stop-color="#637162"/></radialGradient>
      <pattern id="pcb-fill" width="4" height="4" patternUnits="userSpaceOnUse"><path d="M0 0h1m2 2h1" stroke="#e1ebd0" opacity=".14"/></pattern>
    </defs>
    <rect x="7" y="8" width="666" height="350" rx="19" fill="#152b22"/>
    <rect x="7" y="4" width="666" height="348" rx="18" fill="url(#mask)" stroke="#152f25" stroke-width="2"/>
    <rect x="8" y="5" width="664" height="346" rx="17" fill="url(#pcb-fill)"/>
    ${[[27,24],[653,24],[27,332],[653,332]].map(([x,y])=>`<g transform="translate(${x} ${y})"><circle r="8" fill="#102a22"/><circle r="6.7" fill="url(#can)"/><path d="M-3 0h6M0-3v6" stroke="#525e51"/></g>`).join('')}
    <g fill="none" stroke="#b3c7aa" opacity=".49" stroke-width="1"><rect x="43" y="53" width="206" height="230" rx="6"/><rect x="260" y="53" width="247" height="230" rx="6"/><rect x="518" y="53" width="119" height="230" rx="6"/><path d="M47 320h530"/></g>
    <g fill="#dce1c3" font-family="Consolas,Microsoft YaHei,sans-serif" font-size="12"><text x="51" y="34" font-size="16" font-weight="700">单级共射放大电路</text><text x="628" y="34" text-anchor="end">CE · EXP 02</text>
    <text x="55" y="74">输入</text><text x="273" y="74">偏置与放大</text><text x="530" y="74">供电 / 输出</text>
    ${resistor(112,144,'Rs 10k')}${can(218,194,'C1 10µF')}
    ${resistor(332,126,'R1 20k')}${resistor(288,246,'RB2 20k')}
    <text x="467" y="66">RC1 插位</text>
    ${resistor(460,248,'RF1 100Ω')}${resistor(459,270,'RE1 1k')}
    ${can(360,251,'CE1 100µF')}${can(550,135,'C2 10µF')}
    <path d="M378 181v14m8-14v14m8-14v14" stroke="#bfbdaa" stroke-width="3"/>
    <path d="M371 179v-11a15 15 0 0 1 30 0v11z" fill="#1b211d" stroke="#859184"/>
    <text x="386" y="212" text-anchor="middle">V1 · NPN</text>
    <text x="107" y="244" text-anchor="middle">Rs 取样</text><text x="333" y="103" text-anchor="middle">RP1 100k</text>
    <text x="584" y="260" text-anchor="middle">RL 插位</text>
    ${points.map(([,x,y,label])=>`<text x="${x}" y="${y+28}" text-anchor="middle" font-weight="700" font-size="16">${label}</text>`).join('')}
    <text x="48" y="338" opacity=".9">S—Ui 可用导线短接</text></g>
  </svg>`;
  for(const [id,x,y,label] of points){
    const button=document.createElement('button');
    button.type='button';button.className='port';button.dataset.port=id;
    button.style.left=x/6.8+'%';button.style.top=y/3.65+'%';
    button.setAttribute('aria-label','实验板 '+label);button.title=label;root.append(button);
  }
  root.insertAdjacentHTML('beforeend','<button id="bias" class="bias" aria-label="RP1 偏置电位器" title="RP1：拖动或滚轮调节" style="left:49%;top:47%"><i></i></button><button id="rc" class="load" aria-label="切换集电极电阻 RC1" style="left:69%;top:25%"></button><button id="load" class="load" aria-label="切换负载 RL" style="left:86%;top:64%"></button>');
  drawSchematic(drawing);
}

function drawSchematic(root){
  const h=(x1,x2,y,label)=>`<path d="M${x1} ${y}h${x2-x1}"/><rect x="${(x1+x2)/2-17}" y="${y-6}" width="34" height="12" fill="#faf9f2"/><text x="${(x1+x2)/2}" y="${y-12}" text-anchor="middle">${label}</text>`;
  const v=(x,y1,y2,label,side=1)=>`<path d="M${x} ${y1}v${y2-y1}"/><rect x="${x-6}" y="${(y1+y2)/2-17}" width="12" height="34" fill="#faf9f2"/><text x="${x+side*11}" y="${(y1+y2)/2+4}" text-anchor="${side>0?'start':'end'}">${label}</text>`;
  const dot=(x,y)=>`<circle cx="${x}" cy="${y}" r="3" fill="currentColor"/>`;
  const contact=(x,y,label)=>`<circle cx="${x}" cy="${y}" r="3" fill="#faf9f2"/><text x="${x}" y="${y-9}" text-anchor="middle">${label}</text>`;
  root.innerHTML=`<svg viewBox="0 0 695 380" role="img" aria-label="教材图 2-1 重绘。带分压偏置的 NPN 共射级，发射极分段旁路。">
    <style>text{fill:#19362c;stroke:none;font:13px 'Microsoft YaHei',sans-serif}</style>
    <g fill="none" stroke="#19362c" stroke-width="1.6">
    <path d="M230 34H585M52 345H585M230 34v67h27m-7-4 7 4-7 4M270 34V82M270 125v19M270 191v7H377M270 198v20m0 63v64M413 34v23m0 57v40l-36 32m0-10v40m0-14 36 27v5m0 52v59m0-59h108v17m0 10v32M580 140h59m-54 0v25m0 46v134M413 140h80m10 0h77M493 133v14m10-14v14M156 198h41m10 0h63m-73-7v14m10-14v14M514 303h14m-14 10h14"/>
    ${h(52,156,198,'Rs 10 kΩ')}${v(270,82,125,'RP1 100 kΩ')}${v(270,144,191,'R1 20 kΩ',-1)}
    ${v(270,218,281,'RB2 20 kΩ',-1)}${v(413,57,114,'RC1 2.4 kΩ')}
    ${v(413,234,286,'RF1 100 Ω')}
    ${v(413,286,345,'RE1 1 kΩ',-1)}${v(585,165,211,'RL 2.4 kΩ')}
    <path d="M397 213l6 10-11-1z" fill="#19362c" stroke="none"/>
    <text x="166" y="178">C1 10 µF</text><text x="211" y="192">+</text>
    <text x="472" y="119">C2 10 µF</text><text x="480" y="134">+</text>
    <text x="531" y="313">CE1 100 µF</text><text x="531" y="301">+</text>
    <text x="379" y="161">V1</text><text x="423" y="157">C</text><text x="421" y="221">E</text>
    ${[[270,34],[413,34],[270,198],[270,345],[413,140],[413,286],[413,345],[521,345],[585,140]].map(p=>dot(...p)).join('')}
    ${contact(585,34,'+12 V')}${contact(52,345,'0 V')}${contact(52,198,'S')}${contact(156,198,'Ui')}${contact(314,198,'B')}${contact(639,140,'Uo')}
    </g></svg>`;
}
