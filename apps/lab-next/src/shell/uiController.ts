/**
 * 壳层 UI 控制器（Lane 3 装配层，对接 Lane 4 课程 / UI 组件）。
 * - 封面：listCourses + mountCourseCards；
 * - 实验中：引导时间线（guide.done 驱动高亮/推进）、芯片提示条、讲义/报告阅读器、提交复核；
 * - autoDemo：单步 / 自动播放，逐步 apply(draft) 写回 BenchState 并触发仿真；
 * - 课程/UI 模块经静态 import 接入；加载失败时回退壳层占位卡片，不阻塞 3D 工位。
 */
import { bus } from '../core/bus';
import { logger } from '../core/logger';
import type { CourseId, CourseReportValues, BenchState, Lead, Endpoint, UiMode } from '../types';
import {
  getBench,
  getLeads,
  getReportValues,
  getChipState,
  setLeads,
  setReportValue,
  updateBench,
} from '../state/save';
import {
  getCourse,
  listCourses,
  scoreSubmission,
} from '../course/index';
import type { LabSnapshot } from '../course/types';
import {
  mountCourseCards,
  mountHandoutReader,
  mountReportReader,
  mountReportReview,
  mountGuideTimeline,
  mountChipHint,
} from '../ui/index';

// ---- 结构等价类型（Lane 4 主权类型在 src/course、src/ui；此处仅做装配映射） ----

interface GuideTargetLike {
  kind: string;
  device?: string;
  id?: string;
  label?: string;
}

interface GuideStepLike {
  id: string;
  title: string;
  instruction: string;
  why: string;
  observe?: string;
  target?: GuideTargetLike;
  done: (ctx: GuideCtxLike) => boolean;
  hint?: string;
}

interface AutoDemoStepLike {
  id: string;
  title: string;
  narration: string;
  apply: (draft: Record<string, unknown>) => void;
  leads?: Lead[];
  waitMs?: number;
}

export interface CourseSpecLike {
  meta: {
    id: CourseId;
    title: string;
    titleShort: string;
    subtitle: string;
    objectives: string[];
    instruments: string[];
    accent?: string;
  };
  tasks: { id: string; text: string; measure?: string }[];
  report: { tables: unknown[] };
  guide: GuideStepLike[];
  autoDemo: AutoDemoStepLike[];
  documents: { indexUrl: string; handoutUrl: string; reportPrintUrl: string; reportPages: string[] };
}

interface ScoreItemLike {
  id: string;
  label: string;
  ok: boolean;
  score: number;
  detail?: string;
}
interface ScoreResultLike {
  total: number;
  max: number;
  passed: boolean;
  items: ScoreItemLike[];
}

interface GuideCtxLike {
  state: Record<string, unknown>;
  sim: Record<string, unknown> | null;
  report: Record<string, unknown>;
  lab: LabSnapshot;
}

interface MountHandle {
  dispose: () => void;
}

const PLACEHOLDER_COURSES: { id: CourseId; title: string; subtitle: string }[] = [
  { id: '01', title: '常用电子仪器的使用', subtitle: '信号源 / 示波器 / 毫伏表 / 万用表' },
  { id: '02', title: '单级共射放大电路', subtitle: '静态工作点、放大倍数、输入输出电阻' },
  { id: '05', title: '差分放大电路', subtitle: '差模 / 共模、尾电阻与恒流源、CMRR' },
  { id: '08', title: '运算放大电路的线性应用', subtitle: '反相 / 同相 / 加法 / 减法 / 积分' },
  { id: '09', title: 'RC 正弦波振荡电路', subtitle: '选频网络、闭环起振、阻容变化' },
];

const CHIP_SEAT = 'UQ';

export class UiController {
  private mounts: Record<'cover' | 'hud' | 'timeline' | 'hint' | 'doc', HTMLElement>;
  private courseId: CourseId | null = null;
  private spec: CourseSpecLike | null = null;

  private timelineHandle: (MountHandle & { update: (p: { activeStepId?: string; doneIds?: string[] }) => void }) | null = null;
  private hintHandle: (MountHandle & { update: (phase: string) => void }) | null = null;
  private docHandle: MountHandle | null = null;

  private doneIds = new Set<string>();
  private activeStepId: string | undefined;
  private lastSim: Record<string, unknown> | null = null;
  /** 芯片内存阶段（chip:phase 实时广播）；缺省回退持久化状态。 */
  private livePhase: string | undefined;

  private demoTimer: ReturnType<typeof setTimeout> | null = null;
  private demoIndex = 0;
  private demoAuto = false;
  /** 顶栏三模式入口：guide=引导+时间线；free=收起时间线；auto=逐步 apply autoDemo。 */
  private mode: UiMode = 'guide';
  private demoLastTitle: string | undefined;
  private demoLastNarration: string | undefined;
  private demoFinished = false;

  constructor(mounts: UiController['mounts']) {
    this.mounts = mounts;
    this.bindBus();
    this.renderCover();
  }

  // ---- 封面 ----

  private renderCover(): void {
    const cover = this.mounts.cover;
    cover.replaceChildren();
    try {
      const courses = listCourses() as unknown as CourseSpecLike[];
      mountCourseCards(cover, {
        courses: courses as never,
        onEnter: (id: CourseId) => bus.emit('course:enter', { courseId: id }),
      });
    } catch (err) {
      logger.warn('Lane 4 课程卡片加载失败，回退占位封面', err);
      this.renderPlaceholderCover();
    }
  }

  private renderPlaceholderCover(): void {
    const cover = this.mounts.cover;
    cover.replaceChildren();
    const wrap = document.createElement('div');
    wrap.style.cssText =
      'position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:24px;padding:32px;overflow:auto;background:radial-gradient(1200px 700px at 50% 20%,#1b2330 0%,#0e1116 60%);';
    const title = document.createElement('h1');
    title.textContent = '模拟电子技术实验室';
    title.style.cssText = 'font-size:30px;font-weight:600;letter-spacing:2px;color:#e8edf2;';
    const sub = document.createElement('p');
    sub.textContent = '课前云端预习模拟 · 五个标准实验';
    sub.style.cssText = 'color:#9aa7b2;font-size:15px;';
    const grid = document.createElement('div');
    grid.style.cssText = 'display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,260px));gap:16px;max-width:1100px;';
    for (const meta of PLACEHOLDER_COURSES) {
      const card = document.createElement('button');
      card.type = 'button';
      card.style.cssText =
        'text-align:left;border:1px solid rgba(255,255,255,0.12);background:rgba(20,25,32,0.86);border-radius:16px;padding:18px;cursor:pointer;color:#e8edf2;';
      card.innerHTML = `
        <div style="font-size:12px;color:#3aa0ff;letter-spacing:1px;">实验 ${meta.id}</div>
        <div style="font-size:17px;font-weight:600;margin:8px 0 6px;">${meta.title}</div>
        <div style="font-size:13px;color:#9aa7b2;line-height:1.5;">${meta.subtitle}</div>
        <div style="margin-top:12px;font-size:13px;color:#9aa7b2;">进入实验 →</div>`;
      card.addEventListener('click', () => bus.emit('course:enter', { courseId: meta.id }));
      grid.appendChild(card);
    }
    wrap.append(title, sub, grid);
    cover.appendChild(wrap);
  }

  // ---- 事件总线 ----

  private bindBus(): void {
    bus.on('course:enter', ({ courseId }) => this.enterCourse(courseId));
    bus.on('course:exit', () => this.exitCourse());
    bus.on('doc:open', ({ kind, courseId }) => this.openDoc(kind, courseId));
    bus.on('report:submit', ({ courseId, values }) => this.submitReport(courseId, values));
    bus.on('sim:updated', ({ output }) => {
      this.lastSim = (output as Record<string, unknown>) ?? null;
      this.refreshGuide();
    });
    bus.on('state:changed', () => this.refreshGuide());
    bus.on('chip:phase', ({ phase }) => {
      this.livePhase = phase;
      this.refreshHint();
    });
    // 芯片提示刷新：芯片阶段 / 反馈事件都触发重算
    for (const evt of ['chip:inspect', 'chip:clamp', 'chip:align', 'chip:seat', 'chip:press', 'chip:eject', 'chip:return', 'chip:swap', 'chip:cancel', 'chip:feedback']) {
      bus.on(evt as never, () => this.refreshHint());
    }
  }

  private enterCourse(courseId: CourseId): void {
    this.courseId = courseId;
    this.doneIds = new Set();
    this.activeStepId = undefined;
    this.teardownDoc();
    try {
      this.spec = getCourse(courseId) as unknown as CourseSpecLike;
    } catch (err) {
      logger.warn(`课程 ${courseId} 规格加载失败，仅进入 3D 工位`, err);
      this.spec = null;
    }
    this.mountTimeline();
    this.mountHint();
    this.mode = 'guide';
    this.demoAuto = false;
    if (this.demoTimer) { clearTimeout(this.demoTimer); this.demoTimer = null; }
    this.demoIndex = 0;
    this.demoFinished = false;
    this.demoLastTitle = undefined;
    this.demoLastNarration = undefined;
    this.mounts.timeline.classList.remove('hidden');
    this.refreshGuide();
    this.publishModeState();
  }

  private exitCourse(): void {
    this.stopDemo();
    this.mode = 'guide';
    this.demoFinished = false;
    this.demoLastTitle = undefined;
    this.demoLastNarration = undefined;
    this.mounts.timeline.classList.remove('hidden');
    this.courseId = null;
    this.spec = null;
    this.livePhase = undefined;
    this.timelineHandle?.dispose();
    this.hintHandle?.dispose();
    this.teardownDoc();
    this.timelineHandle = null;
    this.hintHandle = null;
    this.renderCover();
    this.publishModeState();
  }

  // ---- 引导时间线 ----

  private mountTimeline(): void {
    this.mounts.timeline.replaceChildren();
    this.timelineHandle?.dispose();
    if (!this.spec) return;
    const handle = mountGuideTimeline(this.mounts.timeline, {
      course: this.spec as never,
      activeStepId: this.activeStepId,
      doneIds: [...this.doneIds],
      onSelect: (step: GuideStepLike) => this.selectStep(step),
    });
    this.timelineHandle = handle as typeof this.timelineHandle;
  }

  private selectStep(step: GuideStepLike): void {
    this.activeStepId = step.id;
    this.timelineHandle?.update({ activeStepId: step.id, doneIds: [...this.doneIds] });
    bus.emit('guide:step', { stepId: step.id });
    const target = step.target;
    if (!target) return;
    if (target.kind === 'document') {
      bus.emit('doc:open', { kind: target.id === 'report' ? 'report' : 'handout', courseId: this.courseId ?? undefined });
    }
  }

  private buildCtx(): GuideCtxLike {
    const bench = this.courseId ? getBench(this.courseId) : null;
    const report = this.courseId ? getReportValues(this.courseId) : {};
    const lab = this.buildLabSnapshot(bench, this.lastSim);
    return {
      state: (bench ?? {}) as unknown as Record<string, unknown>,
      sim: this.lastSim,
      report: report as Record<string, unknown>,
      lab,
    };
  }

  /**
   * 组装课程 ctx 的只读快照（T5-SOP-04）：psu/afg/leads/trainer/chip + sim 透传。
   * 每帧由 refreshGuide 在 state:changed / sim:updated / 芯片事件后重建，
   * 动作发生后同帧或下一帧谓词即可读到新值；不修改持久化状态。
   */
  private buildLabSnapshot(bench: BenchState | null, sim: Record<string, unknown> | null): LabSnapshot {
    const leads: Lead[] = this.courseId ? getLeads(this.courseId) : [];
    const leadSnap: LabSnapshot['leads'] = {
      ch1Tip: null, ch1Gnd: null, ch2Tip: null, ch2Gnd: null,
      dmmRed: null, dmmBlack: null, all: [],
    };
    const matches = (ep: Endpoint, device: string, terminal: string): boolean =>
      ep.device === device && ep.terminal === terminal;
    const other = (lead: Lead, ep: Endpoint): Endpoint => (lead.a === ep ? lead.b : lead.a);
    for (const lead of leads) {
      leadSnap.all.push({ a: lead.a, b: lead.b });
      if (matches(lead.a, 'scope', 'ch1')) leadSnap.ch1Tip = other(lead, lead.a);
      else if (matches(lead.b, 'scope', 'ch1')) leadSnap.ch1Tip = other(lead, lead.b);
      if (matches(lead.a, 'scope', 'ch2')) leadSnap.ch2Tip = other(lead, lead.a);
      else if (matches(lead.b, 'scope', 'ch2')) leadSnap.ch2Tip = other(lead, lead.b);
      if (matches(lead.a, 'dmm', 'red')) leadSnap.dmmRed = other(lead, lead.a);
      else if (matches(lead.b, 'dmm', 'red')) leadSnap.dmmRed = other(lead, lead.b);
      if (matches(lead.a, 'dmm', 'black')) leadSnap.dmmBlack = other(lead, lead.a);
      else if (matches(lead.b, 'dmm', 'black')) leadSnap.dmmBlack = other(lead, lead.b);
    }

    const chip = getChipState(CHIP_SEAT);
    const chipSnap: LabSnapshot['chip'] = {
      phase: this.livePhase ?? chip?.phase ?? 'tray',
      state: chip?.state ?? null,
      seatId: CHIP_SEAT,
      chipId: chip?.chipId ?? null,
      rotationDeg: chip?.rotationDeg ?? 0,
    };

    return {
      psu: bench
        ? {
            posOn: bench.psu.pos.enabled,
            negOn: bench.psu.neg.enabled,
            posVoltage: bench.psu.pos.voltage,
            negVoltage: bench.psu.neg.voltage,
          }
        : { posOn: false, negOn: false, posVoltage: null, negVoltage: null },
      afg: bench
        ? {
            on: bench.afg.output,
            outputOn: bench.afg.output,
            freqHz: bench.afg.freqHz,
            vpp: bench.afg.ampVpp,
            offset: bench.afg.offsetV,
          }
        : { on: false, outputOn: false, freqHz: null, vpp: null, offset: null },
      leads: leadSnap,
      trainer: bench ? { switches: { ...bench.trainer.switches } } : { switches: {} },
      chip: chipSnap,
      sim,
    };
  }

  private refreshGuide(): void {
    if (!this.spec || !this.courseId) return;
    const ctx = this.buildCtx();
    const done = new Set<string>();
    for (const step of this.spec.guide) {
      try {
        if (step.done(ctx)) done.add(step.id);
      } catch (err) {
        logger.warn(`引导步骤 ${step.id} 判定失败`, err);
      }
    }
    this.doneIds = done;
    const next = this.spec.guide.find((s) => !done.has(s.id));
    this.activeStepId = next?.id ?? this.spec.guide[this.spec.guide.length - 1]?.id;
    this.timelineHandle?.update({ activeStepId: this.activeStepId, doneIds: [...done] });
  }

  // ---- 芯片提示条 ----

  private mountHint(): void {
    this.mounts.hint.replaceChildren();
    this.hintHandle?.dispose();
    const handle = mountChipHint(this.mounts.hint, {
      phase: this.hintPhase() as never,
      chipLabel: 'µA741CN',
      onAction: (action: string) => this.handleChipAction(action),
    });
    this.hintHandle = handle as typeof this.hintHandle;
  }

  private hintPhase(): string {
    const normalize = (p: string): string =>
      p === 'inspecting' ? 'inspect' : p === 'inserting' ? 'aligning' : p;
    if (this.livePhase) return normalize(this.livePhase);
    const state = getChipState(CHIP_SEAT);
    if (!state) return 'tray';
    if (state.state !== 'seated' && state.state !== 'empty') return state.state;
    if (state.state === 'seated') return 'seated';
    return normalize(state.phase);
  }

  private refreshHint(): void {
    this.hintHandle?.update(this.hintPhase());
  }

  private handleChipAction(action: string): void {
    switch (action) {
      case 'inspect': bus.emit('chip:inspect', { chipId: 'uA741' }); break;
      case 'clamp': bus.emit('chip:clamp', { chipId: 'uA741', seatId: CHIP_SEAT }); break;
      case 'align': bus.emit('chip:align', { seatId: CHIP_SEAT, rotationDeg: 0 }); break;
      case 'seat': bus.emit('chip:seat', { seatId: CHIP_SEAT, chipId: 'uA741', state: 'seated', rotationDeg: 0 }); break;
      case 'press': bus.emit('chip:press', { seatId: CHIP_SEAT, chipId: 'uA741' }); break;
      case 'extract': bus.emit('chip:eject', { seatId: CHIP_SEAT }); break;
      case 'return': bus.emit('chip:return', { seatId: CHIP_SEAT }); break;
      case 'swap': bus.emit('chip:swap', { seatId: CHIP_SEAT }); break;
      case 'cancel': bus.emit('chip:cancel', { seatId: CHIP_SEAT, fromPhase: this.hintPhase() as never }); break;
      default: break;
    }
  }

  // ---- 文档 / 报告阅读器 ----

  private openDoc(kind: 'handout' | 'report' | 'reportPrint', courseId?: CourseId): void {
    const id = courseId ?? this.courseId;
    if (!id || !this.spec) return;
    this.teardownDoc();
    if (kind === 'reportPrint') {
      window.open(this.spec.documents.reportPrintUrl, '_blank', 'noopener');
      return;
    }
    if (kind === 'handout') {
      this.docHandle = mountHandoutReader(this.mounts.doc, {
        course: this.spec as never,
        onClose: () => this.teardownDoc(),
      });
      return;
    }
    const values = getReportValues(id);
    this.docHandle = mountReportReader(this.mounts.doc, {
      course: this.spec as never,
      initialValues: { ...values },
      onSave: (draft: Record<string, unknown>) => {
        for (const [k, v] of Object.entries(draft)) {
          setReportValue(id, k, (v as string | number | null) ?? null);
        }
      },
      onClose: () => this.teardownDoc(),
    });
  }

  private teardownDoc(): void {
    this.docHandle?.dispose();
    this.docHandle = null;
    this.mounts.doc.replaceChildren();
  }

  private submitReport(courseId: CourseId, values: CourseReportValues): void {
    if (!this.spec) return;
    const result = scoreSubmission(courseId, { reportValues: values }) as unknown as ScoreResultLike;
    this.teardownDoc();
    this.docHandle = mountReportReview(this.mounts.doc, {
      course: this.spec as never,
      result,
      values: values as Record<string, unknown>,
      onRedo: () => this.openDoc('report', courseId),
      onSubmit: () => bus.emit('state:changed', { scope: 'report', courseId }),
    });
  }

  // ---- 三模式入口（引导 / 自由 / 自动演示） ----

  getMode(): UiMode {
    return this.mode;
  }

  isDemoPlaying(): boolean {
    return this.demoAuto;
  }

  /** 切换实验模式：guide=显示引导时间线；free=收起时间线；auto=从第 1 步开始自动演示（再切其他模式即停止）。 */
  setMode(mode: UiMode): void {
    if (!this.courseId || !this.spec) {
      this.mode = mode;
      this.publishModeState();
      return;
    }
    // 先停旧演示（不发布中间态），再进入新模式。
    this.demoAuto = false;
    if (this.demoTimer) { clearTimeout(this.demoTimer); this.demoTimer = null; }
    this.demoIndex = 0;
    this.demoFinished = false;
    this.mode = mode;
    if (mode === 'free') {
      this.mounts.timeline.classList.add('hidden');
      this.demoLastTitle = undefined;
      this.demoLastNarration = undefined;
      this.publishModeState();
    } else if (mode === 'guide') {
      this.mounts.timeline.classList.remove('hidden');
      this.demoLastTitle = undefined;
      this.demoLastNarration = undefined;
      this.publishModeState();
    } else {
      // auto：时间线保持可见（与引导同样显示当前推进），从第 1 步开始播放。
      this.mounts.timeline.classList.remove('hidden');
      this.demoLastTitle = undefined;
      this.demoLastNarration = undefined;
      this.demoPlay();
    }
  }

  private publishModeState(): void {
    const total = this.spec?.autoDemo.length ?? 0;
    const stepIndex = Math.min(this.demoIndex, total);
    document.documentElement.dataset.uiMode = this.mode;
    document.documentElement.dataset.demoStep = this.demoLastTitle ?? '';
    bus.emit('ui:mode', {
      mode: this.mode,
      stepIndex,
      total,
      playing: this.demoAuto,
      stepTitle: this.demoLastTitle,
      stepNarration: this.demoLastNarration,
      finished: this.demoFinished,
    });
  }

  // ---- autoDemo 单步 / 自动播放 ----

  /** 由 SceneApp 或顶栏按钮调用：单步演示。 */
  demoStep(): void {
    if (!this.spec || !this.courseId) return;
    const steps = this.spec.autoDemo;
    if (this.demoIndex >= steps.length) return;
    const step = steps[this.demoIndex];
    updateBench(this.courseId, (bench) => step.apply(bench as unknown as Record<string, unknown>));
    if (step.leads) {
      setLeads(this.courseId, step.leads);
      bus.emit('leads:changed', { courseId: this.courseId });
    }
    bus.emit('state:changed', { scope: 'bench', courseId: this.courseId });
    this.demoLastTitle = step.title;
    this.demoLastNarration = step.narration;
    this.demoIndex += 1;
    this.publishModeState();
  }

  demoPlay(): void {
    if (!this.spec || !this.courseId) return;
    if (this.demoAuto) return;
    this.demoAuto = true;
    this.demoFinished = false;
    this.mode = 'auto';
    this.mounts.timeline.classList.remove('hidden');
    this.publishModeState();
    const tick = () => {
      if (!this.demoAuto) return;
      if (!this.spec || this.demoIndex >= this.spec.autoDemo.length) {
        this.demoAuto = false;
        this.demoTimer = null;
        this.demoFinished = true;
        this.publishModeState();
        return;
      }
      this.demoStep();
      const wait = this.spec.autoDemo[this.demoIndex - 1]?.waitMs ?? 1200;
      this.demoTimer = setTimeout(tick, wait);
    };
    tick();
  }

  stopDemo(): void {
    this.demoAuto = false;
    if (this.demoTimer) clearTimeout(this.demoTimer);
    this.demoTimer = null;
    this.demoIndex = 0;
  }
}
