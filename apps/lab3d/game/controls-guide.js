import { icon } from './ui/icons.js';

import {allowedKey, loadShortcuts, movementKeys} from './shortcuts.js?v=ui-35';

const bindings=loadShortcuts();
window.addEventListener('lab:shortcuts-changed',({detail})=>{
  for(const action of Object.keys(bindings)){
    if(allowedKey(action,detail?.[action]))bindings[action]=detail[action];
  }
});
const sections = k => [
  {
    symbol: 'eye', title: '快捷开关提示', keys: ['右键'],
    body: '在实验台画布上点鼠标右键，可快速隐藏或恢复详细引导提示。关闭后只显示简短的步骤清单，适合独立练习。'
  },
  {
    symbol: 'compass', title: '转动视角', keys: ['左键', k.overview],
    body: `从桌面或仪器外壳按住左键拖动。按 ${k.overview} 或点击「回总览」回到桌前。Esc 取消当前操作。`
  },
  {
    symbol: 'mouse', title: '滚轮缩放', keys: ['滚轮'],
    body: '向上或向下滚动，拉近查看插孔、旋钮刻度和仪表读数，或拉远查看整台仪器。'
  },
  {
    symbol: 'gauge', title: '靠近并操作', keys: ['左键'],
    body: '点击外壳可重新定位或切换仪器。按钮松手生效，旋钮可点击或拖动。面板支持课程常用功能，未启用的按键（如 USB 导出、MATH）随外壳定位。'
  },
  {
    symbol: 'cable', title: '接线与撤销', keys: [k.undo],
    body: `依次点两个插孔接线，点线身拔线，Esc 取消取线。误拔跳线或接错探头时，按 ${k.undo} 或点顶部「撤销」可逐步恢复。`
  },
  {
    symbol:'git-branch', title:'查看实时电路图', keys:[k.schematic],
    body:'按 '+k.schematic+' 打开电路图。选择「查缺补漏」查看已经接正确的线路。'
  },
  {
    symbol: 'cpu', title: '夹取并安装芯片', keys: ['实验 08'],
    body: '点击芯片夹，再取下芯片。将芯片移至 8P 插座，缺口对齐且亮起后点击装入。'
  },
  {
    symbol: 'file-text', title: '讲义与记录表', keys: [k.handout, k.report],
    body: `按 ${k.handout} 打开讲义，按 ${k.report} 打开记录表。点击记录表上的读数栏即可填写。`
  },
  {
    symbol: 'keyboard', title: '移动与升降', keys: [k.forward,k.left,k.back,k.right,k.up,k.down],
    body: `${movementKeys(k)} 分别前进、左移、后退、右移。按 ${k.up} 上升，按 ${k.down} 下降。按住 Shift 加速。指向旋钮时，方向键可微调。`
  },
  {
    symbol: 'settings', title: '设置与声音', keys: [k.mute],
    body: `按 ${k.mute} 切换静音。想改键时，打开顶栏「设置」里的「快捷键」，点击要修改的操作后按新键。`
  },
  {
    symbol: 'sliders', title: '示波器读数', keys: ['Measure','F1–F5'],
    body: '按 Measure 回到五项读数。按屏幕旁的对应键选中一行，转动 VARIABLE 更换项目，按 F5 返回上一级。'
  }
];

export function createControlsGuide({onRestart} = {}) {
  const dialog = document.createElement('dialog');
  dialog.className = 'controls-guide';
  dialog.setAttribute('aria-labelledby', 'controls-guide-title');
  dialog.innerHTML = `
    <header class="controls-guide-header">
      <span class="controls-guide-icon">${icon('help-circle',{size:22})}</span>
      <h1 id="controls-guide-title">操作指南</h1>
      <button class="controls-guide-close lab-btn lab-btn--ghost lab-btn--icon lab-btn--md" type="button" aria-label="关闭操作指南">${icon('x',{size:19})}</button>
    </header>
    <div class="controls-guide-grid"></div>
    <footer class="controls-guide-footer">
      <span class="controls-guide-hint"><kbd class="lab-kbd"></kbd> 在实验台随时打开指南</span>
      <button class="controls-guide-restart lab-btn lab-btn--secondary lab-btn--md" type="button"${onRestart?'':' hidden'}>${icon('rotate-ccw')} 重新体验新手互动教程</button>
    </footer>`;
  document.body.append(dialog);

  const render = () => {
    dialog.querySelector('.controls-guide-hint kbd').textContent=bindings.help;
    dialog.querySelector('.controls-guide-grid').innerHTML=sections(bindings).map(({symbol,title,keys,sequence,body})=>`
      <article class="controls-guide-card">
        <span class="controls-guide-icon">${icon(symbol,{size:21})}</span>
        <div class="controls-guide-copy">
          <div class="controls-guide-card-head">
            <h2>${title}</h2>
            <span class="controls-guide-keys">${keys.map(key=>`<kbd class="lab-kbd">${key}</kbd>`).join(sequence?icon('arrow-right',{size:12}):'')}</span>
          </div>
          <p>${body}</p>
        </div>
      </article>`).join('');
  };
  render();
  window.addEventListener('lab:shortcuts-changed',render);
  const open = () => { if (!dialog.open) dialog.showModal(); };
  const close = () => dialog.close();
  dialog.querySelector('.controls-guide-close').addEventListener('click', close);
  dialog.querySelector('.controls-guide-restart').addEventListener('click', () => {
    close();
    onRestart?.();
  });
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const rect = dialog.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) close();
  });

  return {open,setIntro:intro=>{dialog.querySelector('.controls-guide-restart').hidden=intro||!onRestart;},dispose:()=>{window.removeEventListener('lab:shortcuts-changed',render);dialog.remove();}};
}

const tutorialKey = 'lab3d.tutorial.done';
const tutorialSteps = k => [
  { type:'move', symbol:'keyboard', title:'移动视角', body:'按下任意移动键，在实验台前走几步。', keys:[k.forward,k.left,k.back,k.right] },
  { type:'up', symbol:'keyboard', title:'升高镜头', body:`按 ${k.up} 让镜头上升，观察实验箱上方。`, keys:[k.up] },
  { type:'down', symbol:'keyboard', title:'降低镜头', body:`按 ${k.down} 让镜头下降，回到合适的观察高度。`, keys:[k.down] },
  { type:'camera', symbol:'compass', title:'环视与缩放', body:'在桌面或仪器外壳按住左键拖动，或滚动滚轮缩放。', keys:['左键','滚轮'] },
  { type:'hints', symbol:'eye', title:'快捷开关提示', body:'点一下鼠标右键隐藏详细提示，再点右键恢复。', keys:['右键'] },
  { type:'focus', symbol:'gauge', title:'靠近操作仪器', body:`点击仪器外壳查看近景，按 ${k.overview} 或点「回总览」返回。`, keys:['左键',k.overview] },
  { type:'control', symbol:'sliders', title:'调节旋钮与开关', body:'点击开关，或拖动实验箱或仪器上的旋钮。', keys:['左键','↑↓←→'] },
  { type:'document', symbol:'book-open', title:'查阅讲义与记录表', body:`按 ${k.handout} 打开实验讲义，或按 ${k.report} 打开记录表。`, keys:[k.handout,k.report] }
];

export function createLabTutorial() {
  let steps=tutorialSteps(bindings);
  const toast = document.createElement('aside');
  toast.id = 'lab-tutorial-toast';
  toast.className = 'lab-glass-thick';
  toast.setAttribute('aria-labelledby', 'lab-tutorial-title');
  toast.hidden = true;
  toast.innerHTML = `
    <header class="lab-tutorial-header">
      <h2 id="lab-tutorial-title">新手入门 · 认识实验室</h2>
      <span class="lab-tutorial-count" aria-label="教程进度"></span>
      <button class="lab-tutorial-skip lab-btn lab-btn--ghost lab-btn--sm" type="button">跳过</button>
    </header>
    <div class="lab-tutorial-step" role="status" aria-atomic="true"></div>
    <div class="lab-tutorial-progress" aria-hidden="true">${'<span></span>'.repeat(steps.length)}</div>`;
  document.body.append(toast);

  const content = toast.querySelector('.lab-tutorial-step');
  const count = toast.querySelector('.lab-tutorial-count');
  const skip = toast.querySelector('.lab-tutorial-skip');
  const segments = [...toast.querySelectorAll('.lab-tutorial-progress span')];
  let step = 0;
  let timer;
  let dismissed = false;

  window.addEventListener('lab:shortcuts-changed',()=>{
    steps=tutorialSteps(bindings);
    if(!toast.hidden&&toast.dataset.state==='active')render();
  });
  function render() {
    const done = step === steps.length;
    const current = steps[step];
    const symbol = done ? 'check' : current.symbol;
    const title = done ? '实验室基础操作已掌握！' : current.title;
    const body = done ? '现在开始实验吧' : current.body;
    const keys = done ? '' : current.keys.map(key=>`<kbd class="lab-kbd">${key}</kbd>`).join('');
    toast.dataset.state = done ? 'complete' : 'active';
    count.textContent = `${Math.min(step+1, steps.length)} / ${steps.length}`;
    skip.hidden = done;
    content.innerHTML = `
      <span class="lab-tutorial-icon">${icon(symbol,{size:26})}</span>
      <div><h3>${title}</h3><p>${body}</p>${keys ? `<div class="lab-tutorial-keys">${keys}</div>` : ''}</div>`;
    segments.forEach((segment,index)=>{
      segment.dataset.state = index < step ? 'done' : index === step ? 'current' : 'pending';
    });
  }

  function hide({animate=false} = {}) {
    clearTimeout(timer);
    window.removeEventListener('lab:tutorial-event', onAction);
    if(animate){
      toast.dataset.state = 'leaving';
      timer = setTimeout(()=>{toast.hidden = true;}, 240);
    }else toast.hidden = true;
  }

  function start() {
    hide();
    dismissed = false;
    step = 0;
    render();
    toast.hidden = false;
    window.addEventListener('lab:tutorial-event', onAction);
  }

  function onAction(event) {
    if(toast.dataset.state !== 'active' || event.detail?.type !== steps[step]?.type)return;
    toast.dataset.state = 'passed';
    content.querySelector('.lab-tutorial-icon').innerHTML = icon('check',{size:26});
    segments[step].dataset.state = 'done';
    timer = setTimeout(()=>{
      step++;
      render();
      if(step === steps.length){
        try{localStorage.setItem(tutorialKey, '1');}catch{}
        timer = setTimeout(()=>hide({animate:true}), 2500);
      }
    }, 320);
  }

  skip.addEventListener('click', ()=>{
    dismissed = true;
    if(document.activeElement === skip)document.getElementById('controls-help')?.focus();
    hide({animate:true});
  });

  function enter(option) {
    if(option === '1'){start();return;}
    if(option === '0'){hide();return;}
    if(dismissed){hide();return;}
    try{if(localStorage.getItem(tutorialKey) === '1'){hide();return;}}catch{}
    start();
  }

  return { enter, start, hide };
}
