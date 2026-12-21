/**
 * 应用壳（CONTRACT §5）：视图切换 + Lane 4 挂载点 + 事件总线对接。
 * Lane 3 提供容器与挂载点；封面卡片 / 引导时间线 / 阅读器 / 提示条由 UiController
 * 装配 Lane 4 组件（src/course、src/ui）。
 */
import type { CourseId } from '../types';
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

    this.ui = new UiController(this.mounts);
    this.bindEvents();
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
