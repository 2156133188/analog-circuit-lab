import { icon } from '../ui/icons.js?v=ui-28';
import { FIELD_STATES, REVIEW_METHOD, getCompareSchema, isEditable } from './schema.js?v=ui-28';
import {
  createCompareStore, diagnoseRound, digitsFor, escapeHtml as html, evaluateRound, formatDb, formatReading, formatSigned,
  getRoundProgress, isFlagged, makeBaseline, readingText, readingValueText, referenceValue, renderPrintHtml, renderSweepSvg, reportForActiveRound,
  REVIEW_LABELS, ruleSummary, SOURCE_LABELS, summarizeResults,
} from './store.js?v=ui-28';

const button = (action, label, glyph, options = {}) => `<button type="button" class="lab-btn lab-btn--sm ${options.primary ? 'lab-btn--primary' : 'lab-btn--neutral'}" data-action="${action}"${options.attributes ?? ''}>${glyph ? icon(glyph) : ''}${label}</button>`;
const abnormalLabel = status => status === 'ol' ? 'OL' : status === 'cannot-measure' ? '无法测出' : FIELD_STATES[status];
const abnormalChoices = item => (item.abnormalOptions ?? ['ol', 'cannot-measure']).map(status => {
  const label = status === 'ol' ? (item.diode ? 'OL（开路/反向截止）' : '超量程 (OL)') : abnormalLabel(status);
  return `<button type="button" role="menuitem" data-abnormal-choice="${status}">${html(label)}</button>`;
}).join('');
const filters = { all: '全部', flagged: '仅异常', pending: '待测' };
const notePhrases = ['已核对公共地', '重新调节 RP1 偏置', '复测输出波形无削波', '检查选频 RC 元件与探头衰减'];
const badge = level => `<span class="cmp-badge" data-level="${level}">${REVIEW_LABELS[level]}</span>`;

export function createCompareWorkspace({ container, courseId, courseTitle, getSimSnapshot, onJumpToField, onClose, storage }) {
  const schema = getCompareSchema(courseId);
  if (!schema) throw new Error('此实验暂未开放对照。');
  const title = courseTitle || schema.title;
  const root = container.ownerDocument.createElement('section');
  const win = container.ownerDocument.defaultView;
  root.className = 'cmp-workspace';
  root.setAttribute('aria-label', '仿真与实测对照');
  container.append(root);
  const store = createCompareStore(courseId, {storage});
  const listeners = new AbortController();
  let snapshot = {};
  let tableId = schema.tables[0].id;
  let selection = schema.tables[0].rows[0].id;
  let filter = 'all';
  let hovered = null;
  let pendingPaste = '';
  let announced = '';
  let returnFocus = null;
  const table = () => schema.tables.find(item => item.id === tableId);
  const findItem = id => schema.tables.flatMap(item => item.rows).find(item => item.id === id);
  const node = selector => root.querySelector(selector);
  const rowNode = id => [...root.querySelectorAll('tr[data-reading]')].find(row => row.dataset.reading === id);

  function context(draft) {
    const state = store.getState();
    const round = state.rounds[state.activeRound];
    if (draft) round.fields[draft.id] = draft.field;
    const results = evaluateRound(schema, round, round.baseline ?? makeBaseline(schema, snapshot), reportForActiveRound(state, snapshot));
    const cards = diagnoseRound(schema, results);
    return { state, round, results, cards, summary: summarizeResults(results, cards) };
  }

  const counts = (summary, blind) => `<div>${icon('list-checks')}<span>现场已录</span><strong>${summary.recorded}<small> / ${summary.total}</small></strong></div>
    <div>${icon('layers')}<span>可比较</span><strong>${blind ? '—' : summary.comparable}<small> / ${summary.total}</small></strong></div>
    <div>${icon('alert-circle')}<span>重点复核</span><strong>${blind ? '—' : summary.reviewGroups}<small> 组</small></strong></div>`;

  function rowValues(item, blind) {
    const digits = digitsFor(item);
    const withDb = value => {
      const reading = readingValueText(value, digits);
      const db = item.dbOf ? formatDb(value) : '';
      return db ? `${reading} · ${db}` : reading;
    };
    const reported = item.reported;
    const calculation = item.computed?.status === 'ok' ? readingValueText(item.computed.value, digits) : '';
    const reportedText = reported?.source === 'report' ? '原表 ' + readingText(reported, item.unit) : '';
    return {
      sim: blind ? '<span class="cmp-masked">已遮盖</span>' : `<strong>${item.reference?.value === 'OL' ? 'OL' : withDb(item.reference?.value)}</strong>${item.reference ?
        `<small class="cmp-source">${SOURCE_LABELS[item.reference.source]}</small>` : '<small class="cmp-muted">缺参照</small>'}`,
      field: item.field.status === 'ok' ? (item.lowerBound ? '≥ ' : '') + withDb(item.field.value) : item.field.status === 'ol' ? 'OL' : '—',
      calculation: html([reportedText, calculation ? '复算 ' + calculation : ''].filter(Boolean).join(' · ')),
      delta: blind || item.delta === null ? '—' : formatSigned(item.delta, digits),
      percent: blind || item.percent === null ? '—' : `${formatSigned(item.percent, 1)}%`,
      level: badge(blind && item.field.status === 'ok' ? 'blind' : item.level),
    };
  }

  function measurement(item, blind) {
    const values = rowValues(item, blind);
    const detail = item.formula || item.setting || (item.frequency ? '' : item.unit === 'Hz' ? '频率测量' : item.unit === 'μs' || item.unit === 'ms' ? '周期测量' : item.unit === 'V/V' ? '电压增益' : item.unit === 'kΩ' || item.unit === 'Ω' ? '电阻测量' : '对地 / 端电压');
    const editable = isEditable(item);
    const showInput = item.field.status === 'ok' || item.field.status === 'pending';
    const inputValue = item.field.status === 'ok' && (!item.formula || item.reported?.source === 'field') &&
      item.reported?.source !== 'report' ? formatReading(item.field.value, digitsFor(item)) : '';
    return `<tr data-reading="${item.id}"${!editable ? ' class="cmp-derived"' : ''}>
      <th scope="row"><strong>${html(item.label)}</strong>${detail ? `<small>${html(detail)}</small>` : ''}<small>${html(ruleSummary(item))}</small></th>
      <td class="cmp-sim" data-label="仿真参照" data-value="sim">${values.sim}</td>
      <td class="cmp-field" data-label="现场实测">${!editable ?
        `<div class="cmp-readonly"><strong data-value="field">${values.field}</strong><small>${item.unit} · 只读</small></div>` :
        `<div class="cmp-entry">${showInput ? `<label class="cmp-entry-box"><span class="sr-only">${html(item.label)}实测值（${item.unit}）</span>
          <input class="lab-input" type="text" inputmode="decimal" autocomplete="off" spellcheck="false" data-input="${item.id}" value="${inputValue}" placeholder="—"><span aria-hidden="true">${item.unit}</span></label>
          <div class="cmp-abnormal-wrap"><button type="button" class="cmp-abnormal-trigger" data-abnormal-toggle="${item.id}" title="无法测出、超量程或异常现象时点此标记" aria-label="${html(item.label)}异常标记" aria-expanded="false">异常</button>
            <div class="cmp-abnormal-menu" data-abnormal-menu="${item.id}" role="menu" hidden>${abnormalChoices(item)}</div></div>` : `<span class="cmp-state-badge" data-state="${item.field.status}" data-status="${item.id}">${html(abnormalLabel(item.field.status))}<button type="button" data-clear-status="${item.id}" aria-label="清除${html(abnormalLabel(item.field.status))}并恢复数字输入">×</button></span>`}</div>${item.acceptReported ? `<small class="cmp-source" data-value="calculation">${values.calculation}</small>` : ''}`}</td>
      <td data-label="差值 Δ" data-value="delta">${values.delta}</td><td data-label="相对偏差" data-value="percent">${values.percent}</td>
      <td data-label="复核状态" data-value="level">${values.level}</td></tr>`;
  }

  const chart = (results, blind) => `<div class="cmp-chart-head"><h3>幅频特性</h3><div class="cmp-legend">
    ${blind ? '' : '<span><i></i>仿真参照</span>'}<span><i></i>现场实测</span></div></div>
    ${renderSweepSvg(results, { blind, interactive: true })}<p class="cmp-muted cmp-chart-note">缺测或异常点留空 · 选择频点可定位到实测行</p>`;

  function diagnosis(cards, blind, rows) {
    if (blind) return `<p class="cmp-diagnostic-empty">${icon('eye')} 揭示仿真后查看偏差和复核建议。</p>`;
    const local = cards.filter(card => card.table === tableId);
    if (!local.length) return `<p class="cmp-diagnostic-empty">${icon(rows.some(row => row.delta !== null) ? 'check' : 'crosshair')}
      ${rows.some(row => row.delta !== null) ? '本表已比较的读数无需重点复核。' : '录入实测并选定参照后查看复核建议。'}</p>`;
    return local.map(card => `<div class="cmp-diagnostic" data-level="${card.level}">
      <span class="cmp-diagnostic-tag">${icon('alert-circle')} ${card.level === 'fail' ? '优先复核' : '建议复核'}</span>
      <h3>${html(card.title)}</h3>${card.evidence ? `<p class="cmp-evidence">${html(card.evidence)}</p>` : ''}
      <p>${html(card.advice)}</p>${button(`locate:${card.ids[0]}`, '定位相关读数', 'crosshair')}
    </div>`).join('');
  }

  function history(state, round) {
    const revisions = round.revisions.filter(entry => table().rows.some(item => item.id === entry.id)).slice().reverse();
    return `<div class="cmp-rounds">${getRoundProgress(schema, state.rounds, tableId).map(item => {
      const current = item.index === state.activeRound;
      const field = item.featured.field;
      return `<button type="button" class="cmp-round" data-action="round:${item.index}" aria-pressed="${current}">
        <span class="cmp-round-dot"></span><span><strong>第 ${item.index + 1} 轮${current ? ' · 当前' : ''}</strong>
        <small>${item.progression ? `${html(item.featured.label.split(' ')[0])} ${html(item.progression)}` : field.status === 'ok' ?
          `${html(item.featured.label.split(' ')[0])} ${readingText(field, item.featured.unit, digitsFor(item.featured))}` : `已录 ${item.count} 项`}</small></span>${icon('chevron-right')}</button>`;
    }).join('')}</div>${revisions.length ? `<details class="cmp-revisions"><summary>本表录入修订（${revisions.length}）</summary><ul>${revisions.map(entry => {
      const item = findItem(entry.id);
      return `<li>${html(item.label)} ${html(readingText(entry.from, item.unit))} → ${html(readingText(entry.to, item.unit))}</li>`;
    }).join('')}</ul></details>` : ''}`;
  }

  function syncSelection() {
    root.querySelectorAll('tr[data-reading]').forEach(row => {
      row.classList.toggle('cmp-selected', row.dataset.reading === selection);
      row.classList.toggle('cmp-hovered', row.dataset.reading === hovered);
    });
    const item = findItem(selection);
    const locator = node('[data-jump-label]');
    if (locator && item) locator.textContent = item.label;
  }

  function applyFilter(results, blind) {
    results.forEach(item => {
      const row = rowNode(item.id);
      if (!row) return;
      row.hidden = filter === 'pending' ? item.field.status !== 'pending' : filter === 'flagged' &&
        !(isFlagged(item) && (!blind || item.field.status !== 'ok'));
    });
    node('.cmp-no-rows').hidden = Boolean(node('tr[data-reading]:not([hidden])'));
  }

  function showMessage(message) {
    announced = message;
    const feedback = node('.cmp-feedback');
    if (feedback) feedback.textContent = message;
  }

  function render() {
    const { state, round, results, cards, summary } = context();
    const local = results.filter(item => table().rows.some(row => row.id === item.id));
    const hasReport = results.some(item => item.key && !item.reference && referenceValue(snapshot.reportValues?.[item.key], item.unit) !== null);
    root.innerHTML = `<header class="cmp-header">
      <div class="cmp-heading"><div class="cmp-overline">实验 ${schema.id} <span></span> ${html(title)}</div>
      <h1>仿真与实测对照</h1></div>
      <div class="cmp-actions">
        ${button('blind', state.blind ? '揭示仿真' : '盲测遮盖仿真值', state.blind ? 'eye-off' : 'eye', { attributes: ` aria-pressed="${state.blind}"` })}
        ${button('paste', '粘贴数据', 'list-checks')}${button('print', '导出对照附页', 'file-text', { primary: true })}
        ${onClose ? button('close', '<span class="sr-only">关闭对照</span>', 'x') : ''}
      </div></header>
      <div class="cmp-summary" aria-label="本轮汇总">${counts(summary, state.blind)}</div>
      <div class="cmp-layout">
        <nav class="cmp-nav cmp-glass" aria-label="对照表">
          <h2>实验表格</h2><div class="cmp-table-links">${schema.tables.map(tab => `<button type="button" data-action="table:${tab.id}" class="cmp-table-link" aria-pressed="${tab.id === tableId}">
            <span>${html(tab.code)}</span><strong>${html(tab.title)}</strong></button>`).join('')}</div>
          <div class="cmp-baseline"><h3>${icon('layers')} 仿真基准</h3><p>${round.baseline ? '已锁定本轮参照' : '仅读取当前采集'}${hasReport ? ' · 有原表读数待确认' : ''}</p>
            ${button('baseline', round.baseline ? '刷新基准' : '锁定基准', 'rotate-ccw')}</div>
          <div class="cmp-save" data-save>${storageLabel()}</div>
        </nav>
        <main class="cmp-data" aria-label="双栏对照数据">
          <div class="cmp-data-head"><div><div class="cmp-overline">${html(table().code)}</div><h2>${html(table().title)}</h2><p>${html(table().condition)}</p></div>
            <div class="cmp-filters" role="group" aria-label="筛选读数">${Object.entries(filters).map(([key, label]) =>
              `<button type="button" data-action="filter:${key}" aria-pressed="${filter === key}">${label}</button>`).join('')}</div></div>
          <div class="cmp-table-scroll"><table class="cmp-table"><thead><tr><th scope="col">${tableId === 'sweep' ? '频率' : '测量量'}</th>
          <th scope="col">仿真参照</th><th scope="col">现场实测</th><th scope="col">Δ</th><th scope="col">相对偏差</th><th scope="col">状态</th></tr></thead>
          <tbody>${local.map(item => measurement(item, state.blind)).join('')}</tbody></table>
          <p class="cmp-no-rows" hidden>此筛选下没有读数。</p></div>
          ${tableId === 'sweep' ? `<figure class="cmp-chart">${chart(results, state.blind)}</figure>` : ''}
          <footer class="cmp-data-foot"><span>${icon('keyboard')} Enter 下一格 · Shift + Enter 上一格</span>
            <span>${REVIEW_METHOD}</span></footer>
        </main>
        <aside class="cmp-review cmp-glass" aria-label="复核与诊断"><div class="cmp-review-title">${icon('activity')}<h2>复核与诊断</h2></div>
          <div class="cmp-diagnoses">${diagnosis(cards, state.blind, local)}</div>
          <section class="cmp-review-section"><div class="cmp-section-top"><h3>复测记录</h3>${button('new', '新增复测')}</div>
            <div class="cmp-history">${history(state, round)}</div></section>
          <section class="cmp-review-section cmp-notes"><h3>排查记录</h3>
            <p class="cmp-note-condition"><strong>本轮工况</strong> ${html(round.condition || '按各表标注')}</p>
            <p class="cmp-note-summary">${html(round.note || '尚未记录检查过程和复测结果。')}</p>
            ${button('edit-note', '编辑排查记录', 'pencil')}</section>
          ${onJumpToField ? `<div class="cmp-jump"><span data-jump-label></span>${button('jump', '回原表定位', 'external-link')}</div>` : ''}
        </aside>
      </div>
      <div class="cmp-bottom"><p class="cmp-feedback" role="status">${html(announced)}</p><div>
        ${button('undo', '撤销本次粘贴', 'rotate-ccw', { attributes: store.canUndoPaste() ? '' : ' hidden' })}
        ${button('backup', '备份与导入', 'file-text')}</div></div>
      <dialog class="cmp-modal cmp-glass" aria-label="对照操作"></dialog>`;
    syncSelection();
    applyFilter(results, state.blind);
  }

  function storageLabel() {
    const state = store.getStorageStatus();
    return state === 'saved' ? '✓ 已存本机' : state === 'ready' ? '本机独立存储' : '! 本机存储不可用';
  }

  function updateValues(draft) {
    const { state, round, results, cards, summary } = context(draft);
    const local = results.filter(item => rowNode(item.id));
    for (const item of local) {
      const values = rowValues(item, state.blind);
      const row = rowNode(item.id);
      row.querySelectorAll('[data-value]').forEach(cell => { cell.innerHTML = values[cell.dataset.value]; });
    }
    if (!draft) applyFilter(local, state.blind);
    node('.cmp-summary').innerHTML = counts(summary, state.blind);
    node('.cmp-diagnoses').innerHTML = diagnosis(cards, state.blind, local);
    const graph = node('.cmp-chart');
    if (graph) graph.innerHTML = chart(results, state.blind);
    if (!draft) {
      node('.cmp-history').innerHTML = history(state, round);
      node('[data-save]').textContent = storageLabel();
      node('[data-action="undo"]').hidden = !store.canUndoPaste();
      const baseline = node('.cmp-baseline p');
      if (round.baseline && baseline.textContent.startsWith('仅读取当前采集')) {
        baseline.textContent = baseline.textContent.replace('仅读取当前采集', '已锁定本轮参照');
        node('[data-action="baseline"]').innerHTML = `${icon('rotate-ccw')} 刷新基准`;
      }
    }
  }

  function focusId(id) {
    selection = id;
    const row = rowNode(id);
    if (!row || row.hidden) return false;
    const input = row.querySelector('[data-input]');
    if (input) input.focus({ preventScroll: true });
    else {
      row.tabIndex = -1;
      row.focus({ preventScroll: true });
    }
    row.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    syncSelection();
    return true;
  }

  function disclose(id) {
    if (!rowNode(id) || rowNode(id).hidden) {
      const target = schema.tables.find(item => item.rows.some(row => row.id === id));
      if (!target) return false;
      tableId = target.id;
      filter = 'all';
      render();
    }
    return focusId(id);
  }

  function modal(body, focus = 'button') {
    const dialog = node('.cmp-modal');
    if (!dialog.open) returnFocus = root.ownerDocument.activeElement;
    dialog.classList.toggle('cmp-note-modal', body.includes('data-note-draft'));
    dialog.innerHTML = body;
    if (!dialog.open) dialog.showModal();
    dialog.querySelector(focus)?.focus();
  }

  const closeModal = () => {
    node('.cmp-modal').close();
    returnFocus?.focus();
  };
  const cancel = () => button('cancel', '取消');

  function noteModal() {
    const {round, state} = context();
    modal(`<h2>编辑排查记录</h2><p>第 ${state.activeRound + 1} 轮复测</p>
      <label>本轮工况<input class="lab-input" data-condition-draft autocomplete="off" placeholder="探头倍率、偏置位置、负载等" value="${html(round.condition)}"></label>
      <label>排查过程与复测结果<textarea class="lab-input" data-note-draft rows="8" placeholder="记录检查了什么、如何调整、复测有什么变化">${html(round.note)}</textarea></label>
      <div class="cmp-note-phrases" aria-label="快捷排查短语">${notePhrases.map((phrase, index) => button(`note-phrase:${index}`, phrase)).join('')}</div>
      <div class="cmp-modal-actions">${cancel()}${button('save-note', '保存记录', null, {primary: true})}</div>`, '[data-condition-draft]');
  }

  function pasteModal() {
    modal(`<h2>粘贴现场读数</h2><p>${tableId === 'sweep' ? '按频率（Hz）对齐，输出用有效值。例如 1000,0.985 或 1100,,未稳定。' :
      '每行输入字段名或原表键、数值，以及可选读数状态。例如 UB,2.56。'} 支持 TSV / CSV。</p>
      <textarea class="lab-input" data-paste rows="5" aria-label="粘贴现场数据">${html(pendingPaste)}</textarea>
      <div class="cmp-paste-preview" aria-live="polite"></div><div class="cmp-modal-actions">${cancel()}${button('preview-paste', '预览变更')}
      ${button('apply-paste', '确认写入', null, { primary: true, attributes: ' disabled' })}</div>`, 'textarea');
  }

  function showPastePreview() {
    pendingPaste = node('[data-paste]').value;
    const { changes, errors } = store.previewPaste(tableId, pendingPaste);
    node('.cmp-paste-preview').innerHTML = `<p>${changes.length} 项变更</p>${errors.length ?
      `<ul>${errors.map(error => `<li>${html(error)}</li>`).join('')}</ul>` : ''}${changes.length ? `<ul>${changes.map(({ id, from, to }) => {
      const item = findItem(id);
      return `<li>${html(item.label)}　${html(readingText(from, item.unit))} → ${html(readingText(to, item.unit))}</li>`;
    }).join('')}</ul>` : ''}`;
    node('[data-action="apply-paste"]').disabled = Boolean(errors.length || !changes.length);
  }

  function baselineModal() {
    const direct = schema.tables.flatMap(item => item.rows).filter(item => !item.formula);
    const fromCapture = makeBaseline(schema, snapshot).rows;
    const withReport = makeBaseline(schema, snapshot, { allowReport: true }).rows;
    const captures = direct.filter(item => fromCapture[item.id]).length;
    const reports = direct.filter(item => withReport[item.id]?.source === 'report').length;
    modal(`<h2>锁定 / 刷新本轮基准</h2><p>当前有 ${captures} 项仿真采集，另有 ${reports} 项可从原表确认补充。</p>
      <label class="cmp-confirm"><input type="checkbox" data-allow-report ${reports ? '' : 'disabled'}> 同意用原表读数补齐缺失项</label>
      <p class="cmp-muted">请核对仿真与实测工况。刷新仅影响当前轮次。</p>
      <div class="cmp-modal-actions">${cancel()}${button('apply-baseline', '确认基准', null, { primary: true })}</div>`);
  }

  function backupModal() {
    modal(`<h2>备份与导入</h2><p>JSON 和 CSV 都包含完整对照轮次、基准及复测记录。导入会替换本实验的对照数据。</p>
      <label><span>选择本实验的备份文件</span><input class="lab-input" type="file" data-backup accept=".json,.csv"></label>
      <p class="cmp-modal-feedback" role="status"></p><div class="cmp-modal-actions">${cancel()}
      ${button('json', '下载 JSON')}${button('csv', '下载 CSV')}${button('import', '确认导入', null, { primary: true })}</div>`);
  }

  function download(text, extension, mime) {
    const url = win.URL.createObjectURL(new Blob([text], { type: mime }));
    const anchor = root.ownerDocument.createElement('a');
    anchor.href = url;
    anchor.download = `lab-${schema.id}-compare.${extension}`;
    anchor.click();
    win.setTimeout(() => win.URL.revokeObjectURL(url), 1000);
  }

  async function act(action) {
    const [type, ...args] = action.split(':');
    const key = args.join(':');
    switch (type) {
      case 'table': tableId = key; selection = table().rows[0].id; hovered = null; render(); node('[data-action="table:' + key + '"]').focus(); break;
      case 'filter': filter = key; applyFilter(context().results, store.getState().blind);
        root.querySelectorAll('[data-action^="filter:"]').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.action === action))); break;
      case 'round': store.selectRound(Number(key)); render(); node('[data-action="round:' + key + '"]').focus(); break;
      case 'new': store.addRound(); showMessage('已开启新一轮，工况沿用，实测栏待录。'); render(); disclose(table().rows[0].id); break;
      case 'blind': store.setBlind(!store.getState().blind); render(); node('[data-action="blind"]').focus(); break;
      case 'locate': disclose(key); break;
      case 'edit-note': noteModal(); break;
      case 'note-phrase': {
        const note = node('[data-note-draft]');
        if (note.value && !note.value.endsWith('\n')) note.value += '\n';
        note.value += notePhrases[Number(key)];
        note.focus(); note.setSelectionRange(note.value.length, note.value.length); break;
      }
      case 'save-note': {
        store.updateRound({condition: node('[data-condition-draft]').value, note: node('[data-note-draft]').value});
        closeModal(); showMessage('本轮排查记录已保存。'); render(); node('[data-action="edit-note"]').focus(); break;
      }
      case 'baseline': baselineModal(); break;
      case 'apply-baseline': store.lockBaseline(snapshot, { allowReport: node('[data-allow-report]').checked }); closeModal();
        showMessage('本轮仿真基准已锁定。'); render(); node('[data-action="baseline"]').focus(); break;
      case 'paste': pendingPaste = ''; pasteModal(); break;
      case 'preview-paste': showPastePreview(); break;
      case 'apply-paste': {
        const count = store.applyPaste(snapshot);
        closeModal(); showMessage(`已写入 ${count} 项。可以撤销本次粘贴。`); render(); node('[data-action="undo"]').focus(); break;
      }
      case 'undo': store.undoPaste(); showMessage('已撤销本次粘贴。'); render(); node('[data-action="paste"]').focus(); break;
      case 'backup': backupModal(); break;
      case 'json': download(store.exportJSON(), 'json', 'application/json'); break;
      case 'csv': download('\uFEFF' + store.exportCSV(), 'csv', 'text/csv;charset=utf-8'); break;
      case 'import': {
        const file = node('[data-backup]').files[0];
        if (!file) throw new Error('请先选择 JSON 或 CSV 备份。');
        const text = await file.text();
        if (!node('.cmp-modal')?.open) return;
        store.importBackup(text); closeModal(); showMessage('已导入本实验的独立对照备份。'); render(); node('[data-action="backup"]').focus(); break;
      }
      case 'print': {
        if (store.getState().blind) throw new Error('请先揭示仿真参照，再导出打印附页。');
        const popup = win.open('', '_blank');
        if (!popup) throw new Error('请允许打开新窗口以打印附页。');
        popup.opener = null;
        const state = store.getState();
        const round = state.rounds[state.activeRound];
        round.reportValues = reportForActiveRound(state, snapshot);
        round.baseline ??= makeBaseline(schema, snapshot);
        popup.document.open(); popup.document.write(renderPrintHtml(schema, state, title)); popup.document.close(); break;
      }
      case 'jump': {
        const item = findItem(selection);
        const physicalKey = item?.key ?? item?.jumpKey;
        if (!physicalKey) break;
        const [page, field] = physicalKey.split(':').map(Number);
        onJumpToField?.({ page, field, label: item.label }); break;
      }
      case 'cancel': closeModal(); break;
      case 'close': onClose?.(); break;
    }
  }

  function commitInput(input) {
    if (input.value === input.defaultValue) {
      input.removeAttribute('aria-invalid');
      updateValues();
      return true;
    }
    const item = findItem(input.dataset.input);
    const text = input.value.trim();
    const value = referenceValue(text, item.unit);
    if (text && (value === null || (value === 'OL' && !item.diode))) {
      input.setAttribute('aria-invalid', 'true');
      showMessage('请输入有限数值，或用状态菜单标记异常。');
      updateValues();
      return false;
    }
    input.removeAttribute('aria-invalid');
    const status = value === 'OL' ? 'ol' : value === null ? 'pending' : 'ok';
    store.setReading(item.id, value, status, snapshot);
    if (status === 'ol') {
      render();
      rowNode(item.id)?.querySelector('[data-clear-status]')?.focus();
      return false;
    }
    input.defaultValue = input.value = status === 'ok' ? formatReading(value, digitsFor(item)) : '';
    updateValues();
    return true;
  }

  const listen = (event, callback) => root.addEventListener(event, callback, { signal: listeners.signal });
  listen('click', event => {
    if (!event.target.closest('.cmp-abnormal-wrap')) {
      root.querySelectorAll('[data-abnormal-menu]:not([hidden])').forEach(menu => { menu.hidden = true; });
      root.querySelectorAll('[data-abnormal-toggle][aria-expanded="true"]').forEach(toggle => toggle.setAttribute('aria-expanded', 'false'));
    }
    const toggle = event.target.closest('[data-abnormal-toggle]');
    if (toggle) {
      const menu = rowNode(toggle.dataset.abnormalToggle)?.querySelector('[data-abnormal-menu]');
      if (menu) {
        menu.hidden = !menu.hidden;
        toggle.setAttribute('aria-expanded', String(!menu.hidden));
      }
      return;
    }
    const choice = event.target.closest('[data-abnormal-choice]');
    if (choice) {
      const id = choice.closest('tr').dataset.reading;
      store.setReading(id, null, choice.dataset.abnormalChoice, snapshot);
      render();
      rowNode(id)?.querySelector('[data-clear-status]')?.focus();
      return;
    }
    const clear = event.target.closest('[data-clear-status]');
    if (clear) {
      const id = clear.dataset.clearStatus;
      store.setReading(id, '', 'pending', snapshot);
      render();
      rowNode(id)?.querySelector('[data-input]')?.focus();
      return;
    }
    const action = event.target.closest('[data-action]');
    if (action) act(action.dataset.action).catch(error => {
      const feedback = node('.cmp-modal-feedback') ?? node('.cmp-paste-preview');
      if (feedback && node('.cmp-modal').open) feedback.textContent = error.message;
      else showMessage(error.message);
    });
    const hit = event.target.closest('[data-point]');
    if (hit) disclose(hit.dataset.point);
    const row = event.target.closest('tr[data-reading]');
    if (row) { selection = row.dataset.reading; syncSelection(); }
  });
  listen('focusin', event => {
    const row = event.target.closest('tr[data-reading]');
    if (row) { selection = row.dataset.reading; syncSelection(); }
  });
  listen('pointerover', event => {
    const hit = event.target.closest('[data-point]');
    if (hit) { hovered = hit.dataset.point; syncSelection(); }
  });
  listen('pointerout', event => {
    if (event.target.closest('[data-point]')) { hovered = null; syncSelection(); }
  });
  listen('input', event => {
    const input = event.target;
    if (input.matches('[data-paste]')) {
      node('[data-action="apply-paste"]').disabled = true;
      node('.cmp-paste-preview').textContent = '';
    }
    if (input.matches('[data-input]')) {
      const item = findItem(input.dataset.input);
      const value = referenceValue(input.value, item.unit);
      input.removeAttribute('aria-invalid');
      if (Number.isFinite(value) || !input.value.trim()) {
        updateValues({ id: item.id, field: { value, status: value === null ? 'pending' : 'ok' } });
      } else if (value === 'OL' && item.diode) {
        updateValues({ id: item.id, field: { value: null, status: 'ol' } });
      }
    }
  });
  listen('change', event => {
    const input = event.target;
    if (input.matches('[data-input]')) commitInput(input);
  });
  listen('keydown', event => {
    event.stopPropagation();
    if (event.isComposing) return;
    const input = event.target;
    if (event.key === 'Escape' && root.querySelector('[data-abnormal-menu]:not([hidden])')) {
      root.querySelectorAll('[data-abnormal-menu]').forEach(menu => { menu.hidden = true; });
      root.querySelectorAll('[data-abnormal-toggle]').forEach(toggle => toggle.setAttribute('aria-expanded', 'false'));
      return;
    }
    if (event.key === 'Escape' && node('.cmp-modal').open) { event.preventDefault(); event.stopPropagation(); closeModal(); return; }
    if (input.matches('[data-point]') && ['Enter', ' '].includes(event.key)) { event.preventDefault(); disclose(input.dataset.point); return; }
    if (event.key !== 'Enter' || !input.matches('[data-input]')) return;
    event.preventDefault();
    const eligible = [...root.querySelectorAll('tr:not([hidden]) [data-input]')];
    if (commitInput(input)) eligible[eligible.indexOf(input) + (event.shiftKey ? -1 : 1)]?.focus();
  });
  listen('keyup', event => event.stopPropagation());

  function refresh() {
    snapshot = getSimSnapshot?.() ?? {};
    render();
  }

  refresh();
  return {
    refresh,
    focusField(page, field) {
      const item = schema.tables.flatMap(tab => tab.rows).find(item => item.key === `${page}:${field}`);
      return item ? disclose(item.id) : false;
    },
    getSummary() {
      const { state, summary } = context();
      return state.blind ? { ...summary, comparable: null, reviewGroups: null, blind: true } : { ...summary, blind: false };
    },
    dispose() { listeners.abort(); root.remove(); },
  };
}
