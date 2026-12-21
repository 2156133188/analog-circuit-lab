import type { ChipPhase, ChipState } from '../course/types';
import { el } from './dom';
import './styles.css';

/**
 * §6.5 芯片交互提示条（CONTRACT v0.3 状态机）。
 *
 * 阶段来源：优先由总线 `chip:*` 事件实时驱动（Lane 3 传入真实 bus），
 * 无总线时由壳层 `update(phase)` 同步；不再只读持久态 `getChipState(UQ)`。
 * 覆盖：tray / inspect / clamped / aligning / seated / misaligned / reversed / loose
 * （另兼容 returning / empty 占位态；别名 inspecting≡inspect、inserting≡aligning 归一）。
 */

/** 提示阶段：交互阶段 ChipPhase 与入座异常态 ChipState 共用一套反馈文案 */
export type HintPhase =
  | 'tray'
  | 'inspect'
  | 'clamped'
  | 'aligning'
  | 'seated'
  | 'returning'
  | 'empty'
  | 'misaligned'
  | 'reversed'
  | 'loose';

export type ChipAction =
  | 'inspect'
  | 'clamp'
  | 'align'
  | 'seat'
  | 'press'
  | 'extract'
  | 'swap'
  | 'return'
  | 'cancel';

/** 总线结构（与 src/core/bus.ts EventMap 芯片段对齐；Lane 3 注入真实 bus） */
export interface ChipBusEventMap {
  'chip:inspect': { chipId: string; seatId?: string };
  'chip:inspect-close': { seatId?: string };
  'chip:clamp': { chipId: string; seatId: string };
  'chip:align': { seatId: string; rotationDeg: number };
  'chip:seat': { seatId: string; chipId: string | null; state: ChipState; rotationDeg: number };
  'chip:press': { seatId: string; chipId: string | null };
  'chip:eject': { seatId: string };
  'chip:return': { seatId: string };
  'chip:swap': { seatId: string };
  'chip:cancel': { seatId: string; fromPhase: ChipPhase };
  'chip:phase': { seatId: string; phase: ChipPhase | ChipState; chipId: string | null; state?: ChipState; rotationDeg?: number };
  'chip:feedback': { seatId: string; code: string; message: string; severity: 'info' | 'warn' | 'error' };
}

export interface ChipBus {
  on<K extends keyof ChipBusEventMap>(key: K, fn: (payload: ChipBusEventMap[K]) => void): () => void;
}

interface FeedbackInfo {
  text: string;
  tone: 'ok' | 'error' | 'info';
  recovery?: string;
}

const PHASE_FEEDBACK: Record<HintPhase, FeedbackInfo> = {
  tray: { text: '芯片在工位旁托盘上，点击拿起查看丝印型号、缺口方向与 1 脚圆点。', tone: 'info' },
  inspect: {
    text: '已拿到眼前放大：旋转查看丝印型号（如 µA741CN）、缺口方向与 1 脚圆点。',
    tone: 'info',
  },
  clamped: { text: '已被 IC 夹平稳夹住，两排引脚平行，可整体移动到芯座上方。', tone: 'info' },
  aligning: { text: '正在对准芯座：缺口与芯座标记一致，8 根引脚分别落入两侧插孔。', tone: 'info' },
  seated: { text: '已正确入座并压紧：芯片贴平座面，引脚全部没入孔内，电气连接有效。', tone: 'ok' },
  returning: { text: '正在松开/拔出，回到托盘稳定状态。', tone: 'info' },
  empty: { text: '芯座为空座，可从托盘取芯片入座。', tone: 'info' },
  misaligned: {
    text: '插偏：引脚未全部入孔（或偏到孔外），电路未正确导通。',
    tone: 'error',
    recovery: '恢复操作：松开夹子，把芯片抬起，重新对齐两排引脚与插孔后再入座。',
  },
  reversed: {
    text: '插反：缺口与芯座标记方向不一致，可能不导通甚至发热。',
    tone: 'error',
    recovery: '恢复操作：垂直取出芯片，旋转 180° 使缺口对准芯座 1 脚标记，再重新入座。',
  },
  loose: {
    text: '未压紧：芯片翘起、接触不良，读数会异常或只有噪声。',
    tone: 'error',
    recovery: '恢复操作：向下轻压芯片，使其贴平座面、引脚没入孔内，确认不再翘起。',
  },
};

/** 步骤高亮顺序（CONTRACT §6.5.1） */
const CHIP_STEPS: { phase: HintPhase; label: string }[] = [
  { phase: 'inspect', label: '① 查看丝印/缺口' },
  { phase: 'clamped', label: '② IC 夹夹持' },
  { phase: 'aligning', label: '③ 对准 DIP-8 芯座' },
  { phase: 'seated', label: '④ 入座并压紧' },
];

/** 各阶段可用操作入口（按钮回调经 onAction 上交壳层/控制器发总线事件） */
const PHASE_ACTIONS: Record<HintPhase, { action: ChipAction; label: string; primary?: boolean }[]> = {
  tray: [{ action: 'inspect', label: '查看芯片', primary: true }],
  inspect: [
    { action: 'clamp', label: 'IC 夹夹持', primary: true },
    { action: 'cancel', label: '取消' },
  ],
  clamped: [
    { action: 'align', label: '对准芯座', primary: true },
    { action: 'cancel', label: '取消' },
  ],
  aligning: [
    { action: 'seat', label: '入座', primary: true },
    { action: 'cancel', label: '取消' },
  ],
  seated: [
    { action: 'press', label: '压紧' },
    { action: 'extract', label: '拔出芯片' },
    { action: 'swap', label: '更换芯片' },
    { action: 'return', label: '放回托盘' },
  ],
  loose: [
    { action: 'press', label: '重新压紧', primary: true },
    { action: 'extract', label: '拔出芯片' },
  ],
  misaligned: [
    { action: 'align', label: '重新对准', primary: true },
    { action: 'extract', label: '拔出芯片' },
  ],
  reversed: [
    { action: 'align', label: '旋转 180° 重对齐', primary: true },
    { action: 'extract', label: '拔出芯片' },
  ],
  returning: [{ action: 'return', label: '放回托盘' }],
  empty: [{ action: 'inspect', label: '从托盘取芯片' }],
};

const ERROR_STATES: ReadonlySet<HintPhase> = new Set(['misaligned', 'reversed', 'loose']);

/** 兼容别名归一：inspecting≡inspect、inserting≡aligning；未知态回 tray。 */
function normalizePhase(phase: string | undefined | null): HintPhase {
  switch (phase) {
    case 'inspect':
    case 'inspecting':
      return 'inspect';
    case 'clamped':
      return 'clamped';
    case 'aligning':
    case 'inserting':
      return 'aligning';
    case 'seated':
      return 'seated';
    case 'returning':
      return 'returning';
    case 'empty':
      return 'empty';
    case 'misaligned':
      return 'misaligned';
    case 'reversed':
      return 'reversed';
    case 'loose':
      return 'loose';
    default:
      return 'tray';
  }
}

export interface ChipHintProps {
  /** 当前阶段（总线未注入时由壳层 update 同步） */
  phase: HintPhase;
  chipLabel?: string;
  /** 操作回调：查看/夹持/对准/入座/压紧/拔出/换片/放回/取消 */
  onAction?: (action: ChipAction) => void;
  /** 可选总线：注入后芯片事件实时刷新阶段；缺省仅靠 update(phase) */
  bus?: ChipBus;
}

export interface ChipHintHandle {
  dispose: () => void;
  update: (phase: HintPhase) => void;
}

/** 芯片交互提示条：步骤高亮、错误反馈与恢复操作、全流程操作入口（CONTRACT §6.5）。 */
export function mountChipHint(container: HTMLElement, props: ChipHintProps): ChipHintHandle {
  const root = el('div', { className: 'lab-ui-root chip-hint', dataset: { hudRegion: 'chip' } });
  const stepsBox = el('div', { className: 'chip-hint__steps' });
  const feedback = el('div', { className: 'chip-hint__feedback' });
  const actions = el('div', { className: 'chip-hint__actions' });

  let phase: HintPhase = normalizePhase(props.phase);
  let feedbackNote: string | undefined;
  const unsubs: Array<() => void> = [];

  function button(action: ChipAction, label: string, primary = false) {
    // L4-W6-1B：长标签（去空格 ≥8 字符或含 °）在两列网格里跨满整行，避免窄屏横向溢出；不换行。
    const stripped = label.replace(/\s/g, '');
    const wide = stripped.length >= 8 || label.includes('°');
    return el('button', {
      className: `lab-btn ${primary ? 'lab-btn--primary' : ''} ${wide ? 'chip-hint__action--wide' : ''}`,
      text: label,
      onClick: () => props.onAction?.(action),
    });
  }

  function render() {
    stepsBox.replaceChildren();
    actions.replaceChildren();
    const info = PHASE_FEEDBACK[phase] ?? PHASE_FEEDBACK.tray;
    feedback.className = `chip-hint__feedback chip-hint__feedback--${info.tone}`;
    feedback.replaceChildren(
      el('div', { className: 'chip-hint__feedback-text', text: feedbackNote ? `${info.text}（${feedbackNote}）` : info.text }),
    );
    if (info.recovery) {
      feedback.append(el('div', { className: 'chip-hint__feedback-recovery', text: info.recovery }));
    }

    const errorState = ERROR_STATES.has(phase);
    const phaseIndex = CHIP_STEPS.findIndex((s) => s.phase === phase);
    for (let i = 0; i < CHIP_STEPS.length; i += 1) {
      const step = CHIP_STEPS[i];
      const cls = errorState
        ? 'chip-hint__step--error'
        : i < phaseIndex
          ? 'chip-hint__step--done'
          : i === phaseIndex
            ? 'chip-hint__step--active'
            : '';
      stepsBox.append(el('span', { className: `chip-hint__step ${cls}`, text: step.label }));
    }

    const entries = PHASE_ACTIONS[phase] ?? PHASE_ACTIONS.tray;
    for (const entry of entries) actions.append(button(entry.action, entry.label, entry.primary));
  }

  function setState(next: HintPhase, note?: string) {
    phase = normalizePhase(next);
    feedbackNote = note;
    render();
  }

  if (props.bus) {
    // 主驱动：控制器实时广播的芯片阶段/状态
    unsubs.push(
      props.bus.on('chip:phase', ({ phase, state }) => setState(normalizePhase(state ?? phase))),
    );
    unsubs.push(props.bus.on('chip:inspect', () => setState('inspect')));
    unsubs.push(props.bus.on('chip:inspect-close', () => setState('tray')));
    unsubs.push(props.bus.on('chip:clamp', () => setState('clamped')));
    unsubs.push(props.bus.on('chip:align', () => setState('aligning')));
    unsubs.push(
      props.bus.on('chip:seat', ({ state }) => setState(normalizePhase(state))),
    );
    unsubs.push(props.bus.on('chip:press', () => setState('seated')));
    unsubs.push(props.bus.on('chip:eject', () => setState('tray')));
    unsubs.push(props.bus.on('chip:return', () => setState('returning')));
    unsubs.push(props.bus.on('chip:swap', () => setState('tray')));
    unsubs.push(props.bus.on('chip:cancel', () => setState('tray')));
    unsubs.push(
      props.bus.on('chip:feedback', ({ code, message }) => {
        // 兼容两种反馈码：Lane 3 直接 emit 状态值（misaligned/reversed/loose/seated），
        // 旧/规范码带 chip_ 前缀；统一归一到 HintPhase。
        const map: Record<string, HintPhase> = {
          misaligned: 'misaligned',
          chip_misaligned: 'misaligned',
          reversed: 'reversed',
          chip_reversed: 'reversed',
          loose: 'loose',
          chip_loose: 'loose',
          seated: 'seated',
        };
        const next = map[code];
        if (next) setState(next, message);
      }),
    );
  }

  root.append(
    el('div', { className: 'course-card__badge', text: props.chipLabel ?? '芯片安装' }),
    stepsBox,
    feedback,
    actions,
  );
  container.append(root);
  render();

  return {
    dispose: () => {
      unsubs.forEach((unsub) => unsub());
      root.remove();
    },
    update: (next: HintPhase) => setState(next),
  };
}
