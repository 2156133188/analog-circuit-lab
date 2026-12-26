import { icon } from './ui/icons.js';

const sections = [
  {
    symbol: 'eye', title: '快捷开关提示', keys: ['右键'],
    body: '在实验台画布上点鼠标右键，可快速隐藏或恢复详细引导提示。关闭后只显示简短的步骤清单，适合独立练习。'
  },
  {
    symbol: 'compass', title: '转动视角', keys: ['左键'],
    body: '在空白处按住左键拖动，环视整个工作台。点击 Home 或按 Esc 回到桌前总览。'
  },
  {
    symbol: 'mouse', title: '滚轮缩放', keys: ['滚轮'],
    body: '向上或向下滚动，拉近查看插孔、旋钮刻度和仪表读数，或拉远查看整台仪器。'
  },
  {
    symbol: 'gauge', title: '靠近并操作', keys: ['左键'],
    body: '点击仪器或模块进入近景。按钮点一下即可操作，旋钮可点击或按住拖动。'
  },
  {
    symbol: 'cable', title: '两步接跳线', keys: ['起点', '目标'], sequence: true,
    body: '点击起点插孔取线，再点击目标插孔完成接线。点击悬空插头取消，按住已连接的线头可拔出。'
  },
  {
    symbol: 'cpu', title: '夹取并安装芯片', keys: ['实验 08'],
    body: '点击芯片夹，再取下芯片。将芯片移至 8P 插座，缺口对齐且亮起后点击装入。'
  },
  {
    symbol: 'file-text', title: '讲义与记录表', keys: ['T', 'J'],
    body: '按 T 打开讲义，按 J 打开记录表。点击记录表上的读数栏即可填写。'
  },
  {
    symbol: 'keyboard', title: '移动与微调', keys: ['W', 'A', 'S', 'D', '↑↓←→'],
    body: '用 WASD 在工作台附近移动。鼠标悬停在可调旋钮上时，使用方向键微调量程或刻度。'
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
    <div class="controls-guide-grid">${sections.map(({symbol,title,keys,sequence,body})=>`
      <article class="controls-guide-card">
        <span class="controls-guide-icon">${icon(symbol,{size:21})}</span>
        <div class="controls-guide-copy">
          <div class="controls-guide-card-head">
            <h2>${title}</h2>
            <span class="controls-guide-keys">${keys.map(key=>`<kbd class="lab-kbd">${key}</kbd>`).join(sequence?icon('arrow-right',{size:12}):'')}</span>
          </div>
          <p>${body}</p>
        </div>
      </article>`).join('')}
    </div>
    <footer class="controls-guide-footer">
      <span class="controls-guide-hint"><kbd class="lab-kbd">?</kbd> 在实验台随时打开指南</span>
      <button class="controls-guide-restart lab-btn lab-btn--secondary lab-btn--md" type="button"${onRestart?'':' hidden'}>${icon('rotate-ccw')} 重新体验新手互动教程</button>
    </footer>`;
  document.body.append(dialog);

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

  return {open,setIntro:intro=>{dialog.querySelector('.controls-guide-restart').hidden=intro||!onRestart;},dispose:()=>dialog.remove()};
}

const tutorialKey = 'lab3d.tutorial.done';
const steps = [
  { type:'move', symbol:'keyboard', title:'移动视角', body:'按下任意移动键，在实验台前走几步。', keys:['W','A','S','D'] },
  { type:'camera', symbol:'compass', title:'环视与缩放', body:'在空白处按住左键拖动，或滚动滚轮缩放。', keys:['左键','滚轮'] },
  { type:'hints', symbol:'eye', title:'快捷开关提示', body:'点一下鼠标右键隐藏详细提示，再点右键恢复。', keys:['右键'] },
  { type:'focus', symbol:'gauge', title:'靠近操作仪器', body:'点击一台仪器查看特写，按 Esc 可返回总览。', keys:['左键','Esc'] },
  { type:'control', symbol:'sliders', title:'调节旋钮与开关', body:'点击开关，或拖动实验箱或仪器上的旋钮。', keys:['左键','↑↓←→'] },
  { type:'document', symbol:'book-open', title:'查阅讲义与记录表', body:'按 T 打开实验讲义，或按 J 打开记录表。', keys:['T','J'] }
];

export function createLabTutorial() {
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
