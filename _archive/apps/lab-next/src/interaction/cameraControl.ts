/**
 * 自由视角输入：
 * - 左键拖拽：绕注视点旋转（orbit）
 * - 右键 / Shift+左键拖拽：平移（pan）
 * - 滚轮：缩放（zoom）
 * - WASD / 方向键：水平漫游，Q/E 升降，Shift 加速，R 复位初始工位视角
 * 芯片查看/对准持握期间让出输入（此时拖拽用于旋转芯片）。
 */
import type { CameraRig } from '../scene/cameraRig';

type DragMode = 'orbit' | 'pan';

export class CameraInput {
  private dom: HTMLElement;
  private rig: CameraRig;
  private isBlocked: () => boolean;
  private drag: { mode: DragMode; pointerId: number; x: number; y: number } | null = null;
  private keys = new Set<string>();
  private disposers: Array<() => void> = [];

  constructor(dom: HTMLElement, rig: CameraRig, isBlocked: () => boolean = () => false) {
    this.dom = dom;
    this.rig = rig;
    this.isBlocked = isBlocked;
    dom.style.touchAction = 'none';
    dom.style.cursor = 'grab';
    this.on(dom, 'pointerdown', this.handleDown as EventListener);
    this.on(dom, 'pointermove', this.handleMove as EventListener);
    this.on(dom, 'pointerup', this.handleUp as EventListener);
    this.on(dom, 'pointercancel', this.handleUp as EventListener);
    this.on(dom, 'wheel', this.handleWheel as EventListener, { passive: false });
    this.on(dom, 'contextmenu', (ev: Event) => ev.preventDefault());
    this.on(window, 'keydown', this.handleKeyDown as EventListener);
    this.on(window, 'keyup', this.handleKeyUp as EventListener);
    this.on(window, 'blur', this.handleBlur as EventListener);
  }

  private on(target: EventTarget, type: string, fn: EventListener, opts?: AddEventListenerOptions): void {
    target.addEventListener(type, fn, opts);
    this.disposers.push(() => target.removeEventListener(type, fn, opts));
  }

  private handleDown = (ev: PointerEvent): void => {
    if (this.isBlocked()) return;
    if (ev.button !== 0 && ev.button !== 2) return;
    const mode: DragMode = ev.button === 2 || ev.shiftKey ? 'pan' : 'orbit';
    this.drag = { mode, pointerId: ev.pointerId, x: ev.clientX, y: ev.clientY };
    this.dom.style.cursor = mode === 'pan' ? 'move' : 'grabbing';
    try {
      this.dom.setPointerCapture(ev.pointerId);
    } catch {
      // 某些合成事件不支持 pointer capture，忽略
    }
  };

  private handleMove = (ev: PointerEvent): void => {
    if (!this.drag || ev.pointerId !== this.drag.pointerId) return;
    const dx = ev.clientX - this.drag.x;
    const dy = ev.clientY - this.drag.y;
    this.drag.x = ev.clientX;
    this.drag.y = ev.clientY;
    if (this.drag.mode === 'orbit') this.rig.orbit(dx, dy);
    else this.rig.pan(dx, dy);
  };

  private handleUp = (ev: PointerEvent): void => {
    if (!this.drag || ev.pointerId !== this.drag.pointerId) return;
    this.drag = null;
    this.dom.style.cursor = 'grab';
  };

  private handleWheel = (ev: WheelEvent): void => {
    if (this.isBlocked()) return;
    ev.preventDefault();
    this.rig.zoom(ev.deltaY);
  };

  private typingTarget(ev: KeyboardEvent): boolean {
    const el = ev.target as HTMLElement | null;
    if (!el) return false;
    const tag = el.tagName;
    return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || el.isContentEditable;
  }

  private handleKeyDown = (ev: KeyboardEvent): void => {
    if (this.typingTarget(ev) || ev.metaKey || ev.ctrlKey || ev.altKey) return;
    const key = ev.key.toLowerCase();
    if (['w', 'a', 's', 'd', 'q', 'e', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright', 'shift', 'r'].includes(key)) {
      if (key === 'r') {
        this.rig.resetView();
        return;
      }
      this.keys.add(key);
      if (key.startsWith('arrow')) ev.preventDefault();
    }
  };

  private handleKeyUp = (ev: KeyboardEvent): void => {
    this.keys.delete(ev.key.toLowerCase());
  };

  private handleBlur = (): void => {
    this.keys.clear();
    this.drag = null;
    this.dom.style.cursor = 'grab';
  };

  /** 每帧推进键盘漫游。 */
  tick(dt: number): void {
    if (this.isBlocked() || this.keys.size === 0) return;
    const has = (...ks: string[]) => ks.some((k) => this.keys.has(k));
    const forward = (has('w', 'arrowup') ? 1 : 0) - (has('s', 'arrowdown') ? 1 : 0);
    const right = (has('d', 'arrowright') ? 1 : 0) - (has('a', 'arrowleft') ? 1 : 0);
    const up = (has('e') ? 1 : 0) - (has('q') ? 1 : 0);
    this.rig.moveLocal(forward, right, up, dt, this.keys.has('shift'));
  }

  dispose(): void {
    for (const off of this.disposers) off();
    this.disposers = [];
    this.drag = null;
    this.keys.clear();
    this.dom.style.cursor = '';
  }
}