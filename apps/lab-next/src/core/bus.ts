/**
 * 应用事件总线（CONTRACT §5 + §6.5）。
 * Lane 3 维护；新增事件必须先登记进 CONTRACT.md。
 */
import type {
  CourseId,
  CourseReportValues,
  ChipId,
  ChipInstanceState,
  ChipPhase,
  ChipSeatId,
  ChipState,
  UiMode,
} from '../types';

export interface DocOpenPayload {
  kind: 'handout' | 'report' | 'reportPrint';
  courseId?: CourseId;
}

export interface ChipFeedbackPayload {
  seatId: ChipSeatId;
  code: string;
  message: string;
  severity: 'info' | 'warn' | 'error';
}

export interface EventMap {
  /** 进入某课程实验（壳层 → scene / HUD / 引导） */
  'course:enter': { courseId: CourseId };
  /** 返回封面 */
  'course:exit': Record<string, never>;
  /** 状态变更（state / bench / chip 持久层广播） */
  'state:changed': { scope: 'bench' | 'report' | 'settings' | 'chip'; courseId?: CourseId };
  /** 仿真结果刷新（Lane 2 sim client 回写） */
  'sim:updated': { output: unknown };
  /** 引线集合变化（自动演示 / 交互接线 → 场景导线重绘） */
  'leads:changed': { courseId?: CourseId };
  /** 引导步骤推进（Lane 4 / 引导层） */
  'guide:step': { stepId?: string };
  /** 打开讲义 / 报告弹层 */
  'doc:open': DocOpenPayload;
  /** 提交报告 */
  'report:submit': { courseId: CourseId; values: CourseReportValues };
  /** 实验模式 / 自动演示状态（顶栏三模式入口 uiController → Shell 按钮高亮 + 演示步骤文案） */
  'ui:mode': {
    mode: UiMode;
    stepIndex: number;
    total: number;
    playing: boolean;
    stepTitle?: string;
    stepNarration?: string;
    finished?: boolean;
  };

  // ---- §6.5 芯片交互事件 ----
  /** 点击托盘/工位旁芯片，拿到眼前查看 */
  'chip:inspect': { chipId: ChipId; seatId?: ChipSeatId };
  /** 退出查看，芯片回到托盘/座位 */
  'chip:inspect-close': { seatId?: ChipSeatId };
  /** 芯片夹夹持芯片 */
  'chip:clamp': { chipId: ChipId; seatId: ChipSeatId };
  /** 对准芯座（方向 / 缺口识别） */
  'chip:align': { seatId: ChipSeatId; rotationDeg: number };
  /** 入座（seated / loose / misaligned / reversed） */
  'chip:seat': { seatId: ChipSeatId; chipId: ChipId | null; state: ChipState; rotationDeg: number };
  /** 压紧：loose → seated */
  'chip:press': { seatId: ChipSeatId; chipId: ChipId | null };
  /** 拔出芯片 */
  'chip:eject': { seatId: ChipSeatId };
  /** 松开夹子 / 拔出后回到托盘 */
  'chip:return': { seatId: ChipSeatId };
  /** 更换芯片：拔出当前芯片，从托盘换另一颗 */
  'chip:swap': { seatId: ChipSeatId };
  /** 交互反馈（插偏 / 反插 / 未压紧等） */
  'chip:feedback': ChipFeedbackPayload;
  /** Esc / 取消：未确认步骤回上一个稳定状态（tray 或 seated） */
  'chip:cancel': { seatId: ChipSeatId; fromPhase: ChipInstanceState['phase'] };
  /** 芯片阶段实时广播（tray/inspect/clamped/aligning/seated 及异常态 loose/misaligned/reversed）；Lane 4 chip-hint 据此同步内存阶段 */
  'chip:phase': {
    seatId: ChipSeatId;
    phase: ChipPhase | ChipState;
    chipId: ChipId | null;
    state?: ChipState;
    rotationDeg?: number;
  };
}

type Handler<P> = (payload: P) => void;

class Bus {
  private handlers = new Map<keyof EventMap, Set<Handler<never>>>();

  on<K extends keyof EventMap>(key: K, fn: Handler<EventMap[K]>): () => void {
    let set = this.handlers.get(key);
    if (!set) {
      set = new Set();
      this.handlers.set(key, set);
    }
    const h = fn as Handler<never>;
    set.add(h);
    return () => {
      set.delete(h);
    };
  }

  emit<K extends keyof EventMap>(key: K, payload: EventMap[K]): void {
    const set = this.handlers.get(key);
    if (!set) return;
    for (const h of set) {
      try {
        (h as Handler<EventMap[K]>)(payload);
      } catch (err) {
        console.error(`[bus] handler for "${String(key)}" failed`, err);
      }
    }
  }
}

export const bus = new Bus();
