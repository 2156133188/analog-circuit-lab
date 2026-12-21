/**
 * 应用壳（CONTRACT §5）：视图切换 + Lane 4 挂载点 + 事件总线对接。
 * Lane 3 提供容器与挂载点；封面卡片 / 引导时间线 / 阅读器 / 提示条由 UiController
 * 装配 Lane 4 组件（src/course、src/ui）。
 */
import type { CourseId, UiMode } from '../types';
import { bus } from '../core/bus';
import { logger } from '../core/logger';
import { UiController } from './uiController';

export type MountName = 'cover' | 'hud' | 'timeline' | 'hint' | 'doc';

const COURSE_TITLES: Record<CourseId, string> = {
  '01': '常用电子仪器的使用',
  '02': '单级共射放大电路',
  '05': '差分放大电路',
  '08': '运算放大电路的线性应用',
  '09': 'RC 正弦波振荡电路',
};

export class Shell {
  private mounts: Record<MountName, HTMLElement>;
  private topbar: HTMLElement;
  private courseLabel: HTMLElement;
  private statusEl: HTMLElement;
  private backBtn: HTMLButtonElement;
  private modeBtns: Record<UiMode, HTMLButtonElement>;
  private demoLabel: HTMLElement;
  private ui: UiController;

  constructor() {
    const $ = (id: string) => document.getElementById(id);
    this.mounts = {
      cover: $('shell-cover')!,
      hud: $('shell-hud')!,
      timeline: $('shell-timeline')!,
      hint: $('shell-hint')!,
      doc: $('shell-doc')!,
    };
    this.topbar = $('shell-topbar')!;
    this.courseLabel = $('shell-course-label')!;
    this.statusEl = $('shell-status')!;
    this.backBtn = $('btn-back') as HTMLButtonElement;
    this.modeBtns = {
      guide: $('btn-mode-guide') as HTMLButtonElement,
      free: $('btn-mode-free') as HTMLButtonElement,
      auto: $('btn-mode-auto') as HTMLButtonElement,
    };
    this.demoLabel = $('shell-demo-label')!;

    this.ui = new UiController(this.mounts);
    this.bindEvents();
    this.bindModeEvents();
    // QA 探针（只读 + 模式切换）：E2E 主要通过 #btn-mode-* 点击，亦可直接读状态。
    (window as unknown as Record<string, unknown>).__labShell = {
      setMode: (m: UiMode) => this.ui.setMode(m),
      getMode: () => this.ui.getMode(),
      isDemoPlaying: () => this.ui.isDemoPlaying(),
    };
  }

  /** Lane 4 / 场景层获取挂载容器（可反复取同一引用）。 */
  getMount(name: MountName): HTMLElement {
    return this.mounts[name];
  }

  private bindEvents(): void {
    this.backBtn.addEventListener('click', () => bus.emit('course:exit', {}));
    bus.on('course:enter', ({ courseId }) => this.showLab(courseId));
    bus.on('course:exit', () => this.showCover());
  }

  /** 顶栏三模式入口（引导 / 自由 / 自动演示）：按钮高亮 + 自动演示当前步骤文案。 */
  private bindModeEvents(): void {
    this.modeBtns.guide.addEventListener('click', () => this.ui.setMode('guide'));
    this.modeBtns.free.addEventListener('click', () => this.ui.setMode('free'));
    this.modeBtns.auto.addEventListener('click', () => {
      // 自动演示进行中再点一次 = 停止并回到引导模式；否则从第 1 步开始播放。
      if (this.ui.getMode() === 'auto' && this.ui.isDemoPlaying()) this.ui.setMode('guide');
      else this.ui.setMode('auto');
    });
    bus.on('ui:mode', (st) => this.renderMode(st));
  }

  private renderMode(st: {
    mode: UiMode;
    stepIndex: number;
    total: number;
    playing: boolean;
    stepTitle?: string;
    stepNarration?: string;
    finished?: boolean;
  }): void {
    for (const m of ['guide', 'free', 'auto'] as UiMode[]) {
      const on = st.mode === m;
      const btn = this.modeBtns[m];
      btn.classList.toggle('is-active', on);
      btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    }
    if (st.mode === 'auto') {
      if (st.finished) this.demoLabel.textContent = `自动演示完成（共 ${st.total} 步）`;
      else if (st.playing) this.demoLabel.textContent = `自动演示 ${st.stepIndex}/${st.total} · ${st.stepTitle ?? ''}`;
      else this.demoLabel.textContent = '自动演示已停止';
    } else if (st.mode === 'free') {
      this.demoLabel.textContent = '自由模式：引导已收起';
    } else {
      this.demoLabel.textContent = '';
    }
  }

  private showCover(): void {
    this.topbar.classList.add('hidden');
    this.mounts.hud.classList.add('hidden');
    this.mounts.timeline.classList.add('hidden');
    this.mounts.hint.classList.add('hidden');
    this.mounts.cover.classList.remove('hidden');
  }

  private showLab(courseId: CourseId): void {
    const title = COURSE_TITLES[courseId] ?? courseId;
    this.mounts.cover.classList.add('hidden');
    this.mounts.hud.classList.remove('hidden');
    this.mounts.timeline.classList.remove('hidden');
    this.mounts.hint.classList.remove('hidden');
    this.topbar.classList.remove('hidden');
    this.courseLabel.textContent = `实验 ${courseId} · ${title}`;
    logger.info(`进入实验 ${courseId}`);
  }

  setStatus(message: string): void {
    this.statusEl.textContent = message;
  }
}
