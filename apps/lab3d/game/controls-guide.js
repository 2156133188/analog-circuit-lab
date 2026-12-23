const sections = [
  {
    icon: '<svg viewBox="0 0 80 72" aria-hidden="true"><rect x="15" y="12" width="50" height="39" rx="7"/><path d="M24 39c8-16 22-20 34-9M24 39l1-10m-1 10 11-1M56 19l3 11m-3-11-10 2"/><path d="M30 60h20M40 51v9"/></svg>',
    title: '转动视角',
    tag: '观察',
    keys: '<span class="guide-mouse" aria-hidden="true"><i></i><b>左键</b></span>',
    body: '在空白处按住左键拖动，可以环视整个工作台；点「Home」或按 Esc 回到桌前总览。'
  },
  {
    icon: '<svg viewBox="0 0 80 72" aria-hidden="true"><rect x="27" y="6" width="26" height="59" rx="13"/><path d="M40 7v22m-13-9h26M15 23h8m-4-4-4 4 4 4m41-4h8m-4-4 4 4-4 4M40 36V56m-7-8 7 8 7-8"/></svg>',
    title: '滚轮缩放',
    tag: '视角',
    keys: '<span class="guide-wheel" aria-hidden="true"><i>↕</i><b>滚轮</b></span>',
    body: '向上/向下滚动滚轮拉近或拉远镜头，方便看清插孔、旋钮刻度和仪表读数。'
  },
  {
    icon: '<svg viewBox="0 0 80 72" aria-hidden="true"><rect x="10" y="14" width="60" height="43" rx="5"/><path d="M17 45c7-18 14 15 22-4s13 5 23-11"/><circle cx="60" cy="48" r="2"/><path d="M40 6v8m0 43v8M5 35h5m60 0h5"/></svg>',
    title: '靠近并操作',
    tag: '仪表',
    keys: '<span class="guide-keycap">左键</span>',
    body: '点击仪器或模块，镜头会靠近并把目标移到画面中心。按钮点一下即可操作，旋钮可点击或按住拖动。'
  },
  {
    icon: '<svg viewBox="0 0 80 72" aria-hidden="true"><path d="M14 19c13 8 15 28 27 32s16-10 25-15"/><circle cx="14" cy="19" r="6"/><circle cx="66" cy="36" r="6"/><path d="m45 14 10 2-2 10"/></svg>',
    title: '两步接跳线',
    tag: '接线',
    keys: '<span class="guide-keycap">点孔</span><span class="guide-arrow">→</span><span class="guide-keycap">点孔</span>',
    body: '先点一个插孔拿起线头，再移动鼠标到目标插孔点一下完成接线。点悬空插头可取消；再接错时点住线头即可拔出。'
  },
  {
    icon: '<svg viewBox="0 0 80 72" aria-hidden="true"><rect x="20" y="17" width="40" height="38" rx="5"/><path d="M26 12v10m9-10v10m9-10v10m9-10v10M26 50v10m9-10v10m9-10v10m9-10v10"/><circle cx="48" cy="31" r="3"/><path d="M8 62h64"/></svg>',
    title: '夹取并安装芯片',
    tag: '实验 08',
    keys: '<span class="guide-keycap guide-keycap-wide">芯片夹</span>',
    body: '点击芯片夹，再点夹上的芯片；移到 8P 插座上方，缺口对齐并亮起后点一下装入。'
  },
  {
    icon: '<svg viewBox="0 0 80 72" aria-hidden="true"><rect x="5" y="6" width="70" height="60" rx="5"/><path d="M27 6v60M5 27h70"/><path d="M9 18h10m-10 5h10M34 18h34m-34 5h26M34 39h34m-34 5h25M9 39h10m-10 5h10"/></svg>',
    title: '讲义与报告',
    tag: '记录',
    keys: '<span class="guide-keycap">T</span><span class="guide-keycap">J</span>',
    body: '按 T 打开实验讲义，按 J 打开实验报告。报告里的读数栏可直接点击填写，右上角时间线可以跳到任意步骤。'
  },
  {
    icon: '<svg viewBox="0 0 80 72" aria-hidden="true"><path d="M17 15h20v20H17zM43 15h20v20H43zM17 41h20v20H17zM43 41h20v20H43z"/><path d="M22 25h10m-5-5v10m16-5h10M22 51h10m-5-5v10m16-5h10"/></svg>',
    title: '移动与微调',
    tag: '操作',
    keys: '<span class="guide-keycap">W</span><span class="guide-keycap">A</span><span class="guide-keycap">S</span><span class="guide-keycap">D</span><span class="guide-keycap">↑↓←→</span>',
    body: 'WASD 在工作台附近移动位置；鼠标悬停在可调旋钮上时，用 ↑↓←→ 方向键微调，适合细调量程与刻度。'
  }
];

export function createControlsGuide() {
  const dialog = document.createElement('dialog');
  dialog.className = 'controls-guide';
  dialog.setAttribute('aria-labelledby', 'controls-guide-title');
  dialog.innerHTML = `
    <header class="controls-guide-header">
      <div class="controls-guide-mark" aria-hidden="true">
        <svg viewBox="0 0 48 48"><rect x="7" y="8" width="34" height="24" rx="4"/><path d="M12 25c6-11 14-13 22-6M17 41h14M24 32v9"/><circle cx="35" cy="34" r="2.5"/></svg>
      </div>
      <div class="controls-guide-heading">
        <p class="controls-guide-eyebrow"><span class="guide-pill">操作入门</span><span>7 个动作，1 分钟上手</span></p>
        <h1 id="controls-guide-title">先熟悉工作台，再开始实验</h1>
        <p class="controls-guide-lead">左手鼠标观察与操作，右手记录数据；随时可以跳过本页，需要时点右上角「操作指南 ?」重看。</p>
      </div>
      <button class="controls-guide-close" type="button" aria-label="关闭操作指南">×</button>
    </header>
    <div class="controls-guide-grid">${sections.map(({icon,title,tag,keys,body},index)=>`
      <article class="controls-guide-card">
        <span class="controls-guide-index">${String(index + 1).padStart(2, '0')}</span>
        <div class="controls-guide-icon">${icon}</div>
        <div class="controls-guide-copy">
          <div class="controls-guide-card-head">
            <h2>${title}<span class="controls-guide-tag">${tag}</span></h2>
            <span class="controls-guide-keys">${keys}</span>
          </div>
          <p>${body}</p>
        </div>
      </article>`).join('')}
    </div>
    <footer class="controls-guide-footer">
      <span class="controls-guide-hint"><kbd>Esc</kbd> 随时回到工作台总览 <i></i> 右上角时间线可直达/跳过步骤</span>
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