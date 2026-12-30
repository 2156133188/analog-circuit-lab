import {actionNames, allowedKey, defaults, movement, saveShortcuts, shortcutKey} from './shortcuts.js';

export function bindShortcutSettings(dialog, keys, onChange, resetView) {
  const view = dialog.querySelector('#settings-view');
  const shortcuts = dialog.querySelector('#settings-shortcuts');
  const tabs = dialog.querySelectorAll('[data-settings-page]');
  const reset = dialog.querySelector('.lab-settings-reset');
  const hint = '点击要修改的操作，再按新键。按 Esc 取消改键。';
  const group = (heading, actions) => `<section class="lab-key-group lab-dialog__group">
    <h3>${heading}</h3>
    ${actions.map(action => `<button type="button" class="lab-key-row" data-shortcut="${action}" aria-describedby="lab-key-status">
      <span>${actionNames[action]}</span><kbd class="lab-kbd"></kbd>
    </button>`).join('')}
  </section>`;
  shortcuts.innerHTML = `
    <p id="lab-key-status" role="status" aria-atomic="true"></p>
    <div class="lab-key-grid">
      ${group('镜头移动', movement)}
      ${group('实验操作', Object.keys(defaults).filter(key => !movement.includes(key)))}
    </div>
    <p class="lab-key-note">按住 Shift 加速移动。方向键可平移，指向旋钮时可微调。</p>`;
  const rows = shortcuts.querySelectorAll('[data-shortcut]');
  const status = shortcuts.querySelector('#lab-key-status');
  let editing = null, conflict = null, confirming = false;

  function render(message = hint, warning = false) {
    status.textContent = message;
    status.classList.toggle('is-warning', warning);
    for (const row of rows) {
      const action = row.dataset.shortcut;
      row.setAttribute('aria-pressed', String(editing === action));
      row.classList.toggle('is-conflict', conflict === action);
      row.querySelector('kbd').textContent = editing === action ? '请按键' : keys[action];
    }
  }
  function cancel() {
    editing = conflict = null;
    confirming = false;
    render();
  }
  function apply(message) {
    editing = conflict = null;
    confirming = false;
    const saved = saveShortcuts(keys);
    render(saved ? message : '已应用。浏览器未允许保存，刷新后会恢复原设置。', !saved);
    onChange();
  }
  for (const tab of tabs) tab.addEventListener('click', () => {
    cancel();
    for (const item of tabs) item.setAttribute('aria-pressed', String(item === tab));
    view.hidden = tab.dataset.settingsPage !== 'view';
    shortcuts.hidden = !view.hidden;
  });
  for (const row of rows) {
    row.addEventListener('click', () => {
      if (editing === row.dataset.shortcut) return cancel();
      editing = row.dataset.shortcut;
      conflict = null;
      confirming = false;
      render(`为「${actionNames[editing]}」按下新键，按 Esc 取消。`);
    });
    row.addEventListener('blur', () => { if (editing) cancel(); });
  }
  dialog.addEventListener('keydown', event => {
    if (!editing && !confirming) return;
    if (event.key === 'Tab') return cancel();
    if (event.key === 'Escape') {
      event.preventDefault();
      cancel();
      return;
    }
    if (!editing || event.isComposing) return;
    event.preventDefault();
    if (event.repeat || ['Control','Meta','Alt','Shift'].includes(event.key)) return;
    const key = shortcutKey(event);
    if (!allowedKey(editing, key)) {
      conflict = null;
      render('请用字母、数字、Home、End、PageUp 或 PageDown。', true);
      return;
    }
    if (key === keys[editing]) return cancel();
    const other = Object.keys(keys).find(action => keys[action] === key);
    if (other && !allowedKey(other, keys[editing])) {
      conflict = null;
      render(`${key} 已用于「${actionNames[other]}」，请选择其他键。`, true);
      return;
    }
    if (other && conflict !== other) {
      conflict = other;
      render(`${key} 已用于「${actionNames[other]}」。再按一次 ${key} 交换，Esc 取消。`, true);
      return;
    }
    if (other) keys[other] = keys[editing];
    keys[editing] = key;
    apply(`${actionNames[editing]}已改为 ${key}` + (other ? `，${actionNames[other]}已改为 ${keys[other]}。` : '。'));
  });
  reset.addEventListener('click', () => {
    if (shortcuts.hidden) return resetView();
    if (!confirming && Object.keys(defaults).some(key => keys[key] !== defaults[key])) {
      confirming = true;
      render('再次点击「恢复默认」重置全部快捷键，按 Esc 取消。', true);
      return;
    }
    Object.assign(keys, defaults);
    apply('已恢复默认快捷键。');
  });
  reset.addEventListener('blur', () => { if (confirming) cancel(); });
  dialog.addEventListener('close', cancel);
  render();
}
