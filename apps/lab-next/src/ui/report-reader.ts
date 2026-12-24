import type { CourseSpec } from '../course/types';
import { fieldRefMap, collectInputCells } from '../course/index';
import { el, readDraft, writeDraft } from './dom';
import './styles.css';

/** 旧 index.json 字段结构（与 public/assets/docs/<id>/index.json 对齐） */
export interface ReportField {
  label?: string;
  box: [number, number, number, number];
  sketch?: boolean;
  multiline?: boolean;
}
export interface ReportPageMeta {
  file: string;
  width: number;
  height: number;
  fields: ReportField[];
}

export interface ReportReaderProps {
  course: CourseSpec;
  /** 外部草稿（可选）；不传则从 localStorage 读取 */
  initialValues?: Record<string, unknown>;
  onSave?: (values: Record<string, unknown>) => void;
  onClose: () => void;
}

export interface ReportReaderHandle {
  dispose: () => void;
  /** 读取某页某字段当前值 */
  getValue: (page: number, field: number) => unknown;
  /** 导出整份草稿（纯数据，可序列化） */
  exportDraft: () => Record<string, unknown>;
}

export function draftKey(courseId: string): string {
  return `lab-next:v1:report:${courseId}`;
}

/** 草稿序列化 / 反序列化（纯函数，便于 round-trip 测试） */
export function serializeDraft(values: Record<string, unknown>): string {
  return JSON.stringify(values);
}
export function parseDraft(raw: string): Record<string, unknown> {
  try {
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {};
  } catch {
    return {};
  }
}

export function mountReportReader(container: HTMLElement, props: ReportReaderProps): ReportReaderHandle {
  const key = draftKey(props.course.meta.id);
  const draft: Record<string, unknown> = { ...readDraft(key), ...(props.initialValues ?? {}) };
  // `page:field` → 语义 cell.key；01 走 guideFields 反向映射，02–09 按报告页字段顺序位置对齐
  const fieldRefByKey = new Map<string, string>();
  const cellByKey = new Map(collectInputCells(props.course).map((c) => [c.key, c]));

  function rebuildFieldMap() {
    fieldRefByKey.clear();
    const refs = fieldRefMap(props.course);
    for (const [cellKey, ref] of refs) {
      fieldRefByKey.set(`${ref.page}:${ref.field}`, cellKey);
    }
    const hasGuideFields = Object.keys(props.course.report.guideFields ?? {}).length > 0;
    if (!hasGuideFields) {
      const cells = collectInputCells(props.course);
      let ci = 0;
      for (let p = 0; p < pages.length; p += 1) {
        for (let f = 0; f < pages[p].fields.length && ci < cells.length; f += 1) {
          const raw = `${p}:${f}`;
          if (!fieldRefByKey.has(raw)) {
            fieldRefByKey.set(raw, cells[ci].key);
            ci += 1;
          }
        }
      }
    }
  }
  let pages: ReportPageMeta[] = [];
  let pageIndex = 0;
  let zoom = 1;
  let closed = false;
  const svgCache = new Map<string, Promise<SVGSVGElement>>();

  const status = el('div', { className: 'reader-status', text: '正在加载实验记录表…' });
  const paper = el('div', { className: 'reader-paper' });
  const scroll = el('div', { className: 'reader-scroll' }, [paper]);
  const pageLabel = el('output', { className: 'reader-page', text: '– / –' });

  const prevBtn = el('button', { className: 'lab-btn', text: '上一页', disabled: true });
  const nextBtn = el('button', { className: 'lab-btn', text: '下一页', disabled: true });
  const zoomOut = el('button', { className: 'lab-btn', text: '−', title: '缩小' });
  const zoomFit = el('button', { className: 'lab-btn', text: '100%', title: '恢复适合宽度' });
  const zoomIn = el('button', { className: 'lab-btn', text: '＋', title: '放大' });
  const printLink = el('a', {
    className: 'lab-btn',
    text: '打开打印版',
    attrs: { href: props.course.documents.reportPrintUrl, target: '_blank', rel: 'noopener' },
  });
  const closeBtn = el('button', { className: 'lab-btn', text: '返回实验台' });

  function persist() {
    writeDraft(key, draft);
    props.onSave?.(draft);
  }

  function reportPage(page: ReportPageMeta): Promise<SVGSVGElement> {
    const url = props.course.documents.reportPages[pages.indexOf(page)];
    if (!svgCache.has(url)) {
      svgCache.set(
        url,
        fetch(url)
          .then((response) => {
            if (!response.ok) throw new Error('报告页请求失败');
            return response.text();
          })
          .then((text) => {
            const svg = new DOMParser().parseFromString(text, 'image/svg+xml').documentElement as unknown as SVGSVGElement;
            if (svg.localName !== 'svg') throw new Error('报告页格式错误');
            return svg;
          })
          .catch((error) => {
            svgCache.delete(url);
            throw error;
          }),
      );
    }
    return svgCache.get(url)!;
  }

  function addField(field: ReportField, index: number, page: ReportPageMeta, host: HTMLElement) {
    const [x, y, w, h] = field.box;
    const rawId = `${pageIndex}:${index}`;
    const id = fieldRefByKey.get(rawId) ?? rawId;
    const pct = (v: number, total: number) => `${(v / total) * 100}%`;

    if (field.sketch) {
      const SVG_NS = 'http://www.w3.org/2000/svg';
      const area = document.createElementNS(SVG_NS, 'svg') as SVGSVGElement;
      area.setAttribute('class', 'reader-sketch');
      area.setAttribute('viewBox', `0 0 ${w} ${h}`);
      area.setAttribute('tabindex', '0');
      area.setAttribute('aria-label', field.label ?? '绘图区');
      area.style.left = pct(x, page.width);
      area.style.top = pct(y, page.height);
      area.style.width = pct(w, page.width);
      area.style.height = pct(h, page.height);

      const strokes: string[][] = Array.isArray(draft[id])
        ? (draft[id] as string[][]).filter(Array.isArray)
        : [];

      const render = (points: string[]) => {
        const line = document.createElementNS(SVG_NS, 'polyline') as SVGPolylineElement;
        line.setAttribute('points', points.join(' '));
        area.append(line);
        return line;
      };
      strokes.forEach(render);

      let stroke: string[] | null = null;
      let line: SVGPolylineElement | null = null;
      const point = (ev: PointerEvent) => {
        const r = area.getBoundingClientRect();
        return [
          ((ev.clientX - r.left) * w) / r.width,
          ((ev.clientY - r.top) * h) / r.height,
        ].map((v) => v.toFixed(2)).join(',');
      };
      area.addEventListener('pointerdown', ((ev: PointerEvent) => {
        if (ev.button !== 0 || stroke) return;
        stroke = [point(ev)];
        line = render(stroke);
        area.setPointerCapture(ev.pointerId);
      }) as EventListener);
      area.addEventListener('pointermove', ((ev: PointerEvent) => {
        if (!stroke) return;
        stroke.push(point(ev));
        line?.setAttribute('points', stroke.join(' '));
      }) as EventListener);
      const saveStroke = () => {
        if (!stroke) return;
        if (stroke.length > 1) { strokes.push(stroke); draft[id] = strokes; persist(); }
        else line?.remove();
        stroke = null; line = null;
      };
      area.addEventListener('pointerup', saveStroke as EventListener);
      area.addEventListener('pointercancel', saveStroke as EventListener);

      const undo = el('button', { className: 'reader-undo', text: '撤销一笔' });
      undo.style.left = pct(x + w, page.width);
      undo.style.top = pct(y, page.height);
      undo.onclick = () => {
        if (!strokes.length) return;
        strokes.pop();
        area.lastElementChild?.remove();
        draft[id] = strokes.length ? strokes : null;
        persist();
      };
      host.append(area, undo);
      return;
    }

    const matched = cellByKey.get(id);
    const unit = matched?.cell.unit;
    const attrs: Record<string, string> = { type: 'text' };
    if (matched?.cell.input === 'number') attrs.inputmode = 'decimal';
    const input = el(field.multiline ? 'textarea' : 'input', {
      className: 'reader-field',
      attrs: field.multiline ? {} : attrs,
      dataset: { field: String(index) },
      title: field.label ?? `第 ${pageIndex + 1} 页填写区 ${index + 1}`,
    }) as HTMLInputElement | HTMLTextAreaElement;
    if (unit) input.placeholder = unit;
    input.value = typeof draft[id] === 'string' ? (draft[id] as string) : '';
    input.style.left = pct(x, page.width);
    input.style.top = pct(y, page.height);
    input.style.width = pct(w, page.width);
    input.style.height = pct(h, page.height);
    input.addEventListener('input', () => {
      const value = input.value;
      if (value) draft[id] = value; else delete draft[id];
      persist();
    });
    host.append(input);
  }

  function updatePager() {
    pageLabel.textContent = pages.length ? `${pageIndex + 1} / ${pages.length}` : '– / –';
    prevBtn.disabled = pageIndex === 0;
    nextBtn.disabled = pageIndex === pages.length - 1;
  }

  function draw() {
    const page = pages[pageIndex];
    if (!page) return;
    paper.replaceChildren();
    const host = el('div', { className: 'report-page' });
    host.style.aspectRatio = `${page.width} / ${page.height}`;
    paper.append(host);
    status.textContent = '';
    reportPage(page)
      .then((svg) => {
        if (!host.isConnected) return;
        host.append(document.importNode(svg, true));
        page.fields.forEach((field, index) => addField(field, index, page, host));
      })
      .catch(() => {
        if (!host.isConnected) return;
        host.textContent = '本页加载失败。';
        status.textContent = '请重新打开本页，或用上方“打开打印版”阅读。';
      });
    paper.style.transform = `scale(${zoom})`;
    scroll.scrollTo(0, 0);
    updatePager();
  }

  function resize(next: number) {
    zoom = Math.max(0.75, Math.min(3, next));
    zoomFit.textContent = `${Math.round(zoom * 100)}%`;
    draw();
  }

  prevBtn.onclick = () => { if (pageIndex > 0) { pageIndex -= 1; draw(); } };
  nextBtn.onclick = () => { if (pageIndex < pages.length - 1) { pageIndex += 1; draw(); } };
  zoomOut.onclick = () => resize(zoom - 0.25);
  zoomIn.onclick = () => resize(zoom + 0.25);
  zoomFit.onclick = () => resize(1);
  closeBtn.onclick = () => handleClose();

  function onKeydown(ev: KeyboardEvent) {
    if (ev.target instanceof HTMLElement && ev.target.matches('input,textarea')) return;
    if (ev.key === 'Escape') { ev.preventDefault(); handleClose(); return; }
    if (ev.key === 'PageDown') { ev.preventDefault(); nextBtn.click(); }
    if (ev.key === 'PageUp') { ev.preventDefault(); prevBtn.click(); }
  }

  function handleClose() {
    if (closed) return;
    closed = true;
    root.remove();
    props.onClose();
  }

  const root = el('div', { className: 'reader-overlay' });
  root.append(
    el('header', { className: 'reader-toolbar' }, [
      el('h2', { text: `实验记录表 · ${props.course.meta.title}` }),
      prevBtn, pageLabel, nextBtn, zoomOut, zoomFit, zoomIn, printLink, closeBtn,
    ]),
    scroll,
    status,
  );
  root.addEventListener('keydown', onKeydown);
  container.append(root);

  void fetch(props.course.documents.indexUrl)
    .then((response) => {
      if (!response.ok) throw new Error('记录表清单请求失败');
      return response.json() as Promise<{ report: ReportPageMeta[] }>;
    })
    .then((manifest) => {
      pages = manifest.report;
      rebuildFieldMap();
      draw();
    })
    .catch((error) => {
      status.textContent = `记录表加载失败：${error instanceof Error ? error.message : String(error)}`;
    });

  return {
    dispose: () => { closed = true; root.remove(); },
    getValue: (page, field) => {
      const cellKey = fieldRefByKey.get(`${page}:${field}`);
      return cellKey ? draft[cellKey] : draft[`${page}:${field}`];
    },
    exportDraft: () => ({ ...draft }),
  };
}
