const sections = [
  {
    icon: '<svg viewBox="0 0 80 72" aria-hidden="true"><rect x="15" y="12" width="50" height="39" rx="7"/><path d="M24 39c8-16 22-20 34-9M24 39l1-10m-1 10 11-1M56 19l3 11m-3-11-10 2"/><path d="M30 60h20M40 51v9"/></svg>',
    title: '转动观察',
    keys: '<span class="guide-mouse" aria-hidden="true"><i></i><b>左键</b></span>',
    body: '按住左键拖动，转动视角查看工作台。'
  },
  {
    icon: '<svg viewBox="0 0 80 72" aria-hidden="true"><rect x="27" y="6" width="26" height="59" rx="13"/><path d="M40 7v22m-13-9h26M15 23h8m-4-4-4 4 4 4m41-4h8m-4-4 4 4-4 4M40 36V56m-7-8 7 8 7-8"/></svg>',
    title: '靠近或拉远',
    keys: '<span class="guide-wheel" aria-hidden="true"><i>↕</i><b>滚轮</b></span>',
    body: '滚轮改变镜头焦距，放大观察插孔、旋钮和仪表刻度。'
  },
  {
    icon: '<svg viewBox="0 0 80 72" aria-hidden="true"><rect x="10" y="14" width="60" height="43" rx="5"/><path d="M17 45c7-18 14 15 22-4s13 5 23-11"/><circle cx="60" cy="48" r="2"/><path d="M40 6v8m0 43v8M5 35h5m60 0h5"/></svg>',
    title: '对准并操作',
    keys: '<span class="guide-keycap">左键</span>',
    body: '点击器械，镜头会靠近并把它对准画面中心。点击旋钮、开关或表格执行操作。'
  },
  {
    icon: '<svg viewBox="0 0 80 72" aria-hidden="true"><path d="M14 19c13 8 15 28 27 32s16-10 25-15"/><circle cx="14" cy="19" r="6"/><circle cx="66" cy="36" r="6"/><path d="m45 14 10 2-2 10"/></svg>',
    title: '接跳线',
    keys: '<span class="guide-keycap">点孔</span>',
    body: '点击第一个插孔拿起线头，移动鼠标把插头带到目标孔，再点一下接入。点击悬空插头取消。'
  },
  {
    icon: '<svg viewBox="0 0 80 72" aria-hidden="true"><rect x="20" y="17" width="40" height="38" rx="5"/><path d="M26 12v10m9-10v10m9-10v10m9-10v10M26 50v10m9-10v10m9-10v10m9-10v10"/><circle cx="48" cy="31" r="3"/><path d="M8 62h64"/></svg>',
    title: '放置芯片',
    keys: '<span class="guide-keycap guide-keycap-wide">实验 08</span>',
    body: '点击芯片夹，点击夹上的 µA741，再把夹具移到第二组 8P 插座。缺口会自动对齐，亮起后点一下安装。'
  },
  {
    icon: '<svg viewBox="0 0 80 72" aria-hidden="true"><rect x="5" y="6" width="70" height="60" rx="5"/><path d="M27 6v60M5 27h70"/><path d="M9 18h10m-10 5h10M34 18h34m-34 5h26M34 39h34m-34 5h25M9 39h10m-10 5h10"/></svg>',
    title: '讲义与报告',
    keys: '<span class="guide-keycap">T</span><span class="guide-keycap">J</span>',
    body: 'T 打开实验讲义，J 打开实验报告。报告里的测量栏可以直接点击填写。'
  },
  {
    icon: '<svg viewBox="0 0 80 72" aria-hidden="true"><path d="M17 15h20v20H17zM43 15h20v20H43zM17 41h20v20H17zM43 41h20v20H43z"/><path d="M22 25h10m-5-5v10m16-5h10M22 51h10m-5-5v10m16-5h10"/></svg>',
    title: '移动与调节',
    keys: '<span class="guide-keycap">W</span><span class="guide-keycap">A</span><span class="guide-keycap">S</span><span class="guide-keycap">D</span><span class="guide-keycap">↑↓←→</span>',
    body: 'WASD 在工作台附近移动。鼠标悬停在可调旋钮上时，用方向键微调。'
  }
];

export function createControlsGuide() {
  const dialog = document.createElement('dialog');
  dialog.className = 'controls-guide';
  dialog.setAttribute('aria-labelledby', 'controls-guide-title');
  dialog.innerHTML = `
    <header class="controls-guide-header">
      <div class="controls-guide-mark" aria-hidden="true"><span>⌖</span></div>
      <div><p class="controls-guide-eyebrow">实验室快速入场</p><h1 id="controls-guide-title">先熟悉工作台，再开始实验</h1>
        <p class="controls-guide-lead">用鼠标观察和操作器材。需要时可以随时回来查看。</p></div>
      <button class="controls-guide-close" type="button" aria-label="关闭操作指南">×</button>
    </header>
    <div class="controls-guide-grid">${sections.map(({icon,title,keys,body})=>`
      <article class="controls-guide-card"><div class="controls-guide-icon">${icon}</div>
        <div class="controls-guide-copy"><div class="controls-guide-card-head"><h2>${title}</h2><span class="controls-guide-keys">${keys}</span></div>
          <p>${body}</p></div></article>`).join('')}
    </div>
    <footer class="controls-guide-footer"><span><kbd>Esc</kbd> 回到工作台总览</span>
      <button class="controls-guide-start" type="button">进入实验台 <span aria-hidden="true">→</span></button>
    </footer>`;
  document.body.append(dialog);

  const close = () => dialog.close();
  dialog.querySelector('.controls-guide-close').addEventListener('click', close);
  dialog.querySelector('.controls-guide-start').addEventListener('click', close);
  dialog.addEventListener('click', event => {
    if (event.target === dialog) close();
  });

  function showFirstVisit() {
    if (localStorage.getItem('analog-lab-controls-guide-seen') === '1') return;
    dialog.showModal();
    localStorage.setItem('analog-lab-controls-guide-seen', '1');
  }

  return { open: () => dialog.showModal(), showFirstVisit, dispose: () => dialog.remove() };
}
