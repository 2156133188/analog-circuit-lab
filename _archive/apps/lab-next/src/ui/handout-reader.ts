import type { CourseSpec } from '../course/types';
import { el } from './dom';
import './styles.css';

export interface HandoutReaderProps {
  course: CourseSpec;
  onClose: () => void;
}

export interface HandoutReaderHandle {
  dispose: () => void;
}

/** 电子讲义阅读器：分页 / 缩放 / 键盘翻页。 */
export function mountHandoutReader(container: HTMLElement, props: HandoutReaderProps): HandoutReaderHandle {
  const root = el('div', { className: 'reader-overlay' });
  let pages: HTMLElement[] = [];
  let pageIndex = 0;
  let zoom = 1;
  let closed = false;

  const status = el('div', { className: 'reader-status', text: '正在加载电子讲义…' });
  const paper = el('div', { className: 'reader-paper' });
  const scroll = el('div', { className: 'reader-scroll' }, [paper]);
  const pageLabel = el('output', { className: 'reader-page', text: '– / –' });

  const prevBtn = el('button', { className: 'lab-btn', text: '上一页', disabled: true });
  const nextBtn = el('button', { className: 'lab-btn', text: '下一页', disabled: true });
  const zoomOut = el('button', { className: 'lab-btn', text: '−', title: '缩小' });
  const zoomFit = el('button', { className: 'lab-btn', text: '100%', title: '恢复适合宽度' });
  const zoomIn = el('button', { className: 'lab-btn', text: '＋', title: '放大' });
  const closeBtn = el('button', { className: 'lab-btn', text: '返回实验台' });

  function updatePager() {
    pageLabel.textContent = pages.length ? `${pageIndex + 1} / ${pages.length}` : '– / –';
    prevBtn.disabled = pageIndex === 0;
    nextBtn.disabled = pageIndex === pages.length - 1;
  }

  function draw() {
    paper.replaceChildren();
    if (!pages.length) return;
    const clone = pages[pageIndex].cloneNode(true);
    paper.append(clone);
    paper.style.setProperty('--paper-scale', String(zoom));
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

  async function load() {
    try {
      const response = await fetch(props.course.documents.handoutUrl);
      if (!response.ok) throw new Error('讲义请求失败');
      const handout = new DOMParser().parseFromString(await response.text(), 'text/html');
      pages = [...handout.body.querySelectorAll(':scope > article')] as HTMLElement[];
      if (!pages.length) throw new Error('电子讲义没有可显示的页面');
      status.textContent = '';
      draw();
    } catch (error) {
      status.textContent = `电子讲义加载失败：${error instanceof Error ? error.message : String(error)}。关闭后重新打开可重试。`;
    }
  }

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

  root.append(
    el('header', { className: 'reader-toolbar' }, [
      el('h2', { text: `实验讲义 · ${props.course.meta.title}` }),
      prevBtn, pageLabel, nextBtn, zoomOut, zoomFit, zoomIn, closeBtn,
    ]),
    scroll,
    status,
  );
  root.addEventListener('keydown', onKeydown);
  container.append(root);
  void load();

  return { dispose: () => { closed = true; root.remove(); } };
}
