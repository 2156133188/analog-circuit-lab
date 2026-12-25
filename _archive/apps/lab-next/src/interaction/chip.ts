/**
 * §6.5 芯片交互（CONTRACT v0.3 规范词表）：
 * 点击托盘芯片抬起放大 → 旋转查看丝印/缺口/1 脚 → 芯片夹夹持 → 对准 DIP-8 芯座（UQ）→
 * 入座压紧 / 拔出 / 换芯片 / 空座；插反 / 插偏 / 未压紧由仿真 chipStatus 回读反馈；Esc 取消。
 * 真实 GLB（chips/*.glb、tools/chip-clip.glb）就位后替换占位体；缺失时回退占位几何。
 */
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import type {
  ChipId,
  ChipPhase,
  ChipSpec,
  ChipState,
  ChipSeatId,
} from '../types';
import { bus, type EventMap } from '../core/bus';
import { logger } from '../core/logger';
import { getChipState, upsertChipState } from '../state/save';
import type { CameraRig } from '../scene/cameraRig';
import { propsUrl, type PropsData } from '../scene/propsStage';
import { resolveSlot, type AnchorMap } from '../scene/anchors';

const SOCKET_SEAT: ChipSeatId = 'UQ';
const INSPECT_POS = new THREE.Vector3(0, 1.3, 1.55);
const TRAY_POS = new THREE.Vector3(-0.95, 0.85, 0.3);

/** 入座异常态 → Lane 2 规范故障码（与 SceneApp.applyChipStatus 双口径一致）。 */
const FAULT_CODE_BY_STATE: Record<ChipState, string> = {
  reversed: 'chip_reversed',
  misaligned: 'chip_misaligned',
  loose: 'chip_loose',
  seated: 'seated',
  empty: 'seated',
};

export const PLACEHOLDER_CHIPS: ChipSpec[] = [
  { id: 'uA741', label: 'µA741CN', package: 'DIP-8', pins: 8, pinMark: 'both', description: '通用双极型运放' },
  { id: 'NE5532', label: 'NE5532', package: 'DIP-8', pins: 8, pinMark: 'dot', description: '低噪声双运放' },
  { id: '3DG6', label: '3DG6', package: 'TO-92', pins: 3, pinMark: 'dot', description: 'NPN 小功率三极管' },
];

interface TrayChip {
  spec: ChipSpec;
  group: THREE.Group;
  home: THREE.Vector3;
}

/** QA 探针快照形状（__lab.chip 同源；Lane 7 E2E 只读）。 */
export interface ChipProbe {
  seatId: string;
  chipId: ChipId | null;
  phase: ChipPhase | ChipState;
  state: ChipState | null;
  rotationDeg: number;
  held: boolean;
  /** 控制器已装配（runner 据此判断芯片交互钩子可用）。 */
  hasController: boolean;
}

function makeChipBody(spec: ChipSpec): THREE.Group {
  const g = new THREE.Group();
  const bodyMat = new THREE.MeshStandardMaterial({ color: 0x1b1e22, roughness: 0.55 });
  if (spec.package === 'TO-92') {
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.014, 0.02, 16), bodyMat);
    body.position.y = 0.01;
    g.add(body);
    for (let i = 0; i < spec.pins; i += 1) {
      const pin = new THREE.Mesh(
        new THREE.CylinderGeometry(0.0015, 0.0015, 0.014, 6),
        new THREE.MeshStandardMaterial({ color: 0xcccccc, roughness: 0.3, metalness: 0.6 }),
      );
      pin.position.set((i - 1) * 0.006, -0.008, 0);
      g.add(pin);
    }
  } else {
    const w = 0.045;
    const d = 0.022;
    const body = new THREE.Mesh(new THREE.BoxGeometry(w, 0.009, d), bodyMat);
    g.add(body);
    const pinGeo = new THREE.CylinderGeometry(0.0012, 0.0012, 0.008, 6);
    for (let i = 0; i < spec.pins / 2; i += 1) {
      for (const side of [-1, 1]) {
        const pin = new THREE.Mesh(
          pinGeo,
          new THREE.MeshStandardMaterial({ color: 0xcccccc, roughness: 0.3, metalness: 0.6 }),
        );
        pin.rotation.z = Math.PI / 2;
        pin.position.set(-w / 2 + (i + 0.5) * (w / (spec.pins / 2)), -0.002, side * (d / 2 + 0.004));
        g.add(pin);
      }
    }
    if (spec.pinMark === 'notch' || spec.pinMark === 'both') {
      const notch = new THREE.Mesh(
        new THREE.CylinderGeometry(0.004, 0.004, 0.009, 12, 1, false, 0, Math.PI),
        new THREE.MeshStandardMaterial({ color: 0x000000, roughness: 0.8 }),
      );
      notch.position.set(0, 0.004, -d / 2);
      g.add(notch);
    }
    if (spec.pinMark === 'dot' || spec.pinMark === 'both') {
      const dot = new THREE.Mesh(
        new THREE.SphereGeometry(0.002, 8, 8),
        new THREE.MeshStandardMaterial({ color: 0xeeeeee, roughness: 0.4 }),
      );
      dot.position.set(-w / 2 + 0.005, 0.005, -d / 2 + 0.004);
      g.add(dot);
    }
  }
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 64;
  const ctx = canvas.getContext('2d')!;
  ctx.font = '26px sans-serif';
  ctx.fillStyle = '#e8edf2';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(spec.label, 128, 32);
  const tex = new THREE.CanvasTexture(canvas);
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, depthTest: false }));
  sprite.scale.set(0.05, 0.013, 1);
  sprite.position.y = 0.012;
  g.add(sprite);
  return g;
}

export class ChipController {
  private scene: THREE.Scene;
  private rig: CameraRig;
  private hud: HTMLElement;
  private props: PropsData;
  private tray: TrayChip[] = [];
  private held: { spec: ChipSpec; group: THREE.Group; phase: ChipPhase } | null = null;
  private rotationDeg = 0;
  private zoom = 1;
  private drag: { mode: 'rotate' | null; lastX: number; lastY: number } = { mode: null, lastX: 0, lastY: 0 };
  private socketMesh: THREE.Group;
  private clipGroup: THREE.Group | null = null;
  private clipLoaded = false;
  private loader = new GLTFLoader();
  private disposed = false;
  private pointerDom: HTMLElement | null = null;
  /**
   * 重入守卫。跨 lane 集成：Lane 4 chip-hint 按钮经 bus 发命令，本控制器订阅同一批命令事件；
   * 控制器内部阶段切换时又会对外 emit 同名事件。bus.emit 同步遍历订阅者，若不加守卫，
   * 内部 emit 会立刻回环触发自身处理器，形成自触发递归（同步栈溢出 / async 无限递归）。
   * 经 emitOwn 广播时置位，bindBus 各处理器开头据此 return，finally 复位。
   */
  private emittingOwn = false;
  /** 异步流程（夹持）重入锁，防止连点并发重复挂夹 / 重复阶段切换。 */
  private busy = false;
  /** bus 订阅卸载函数列表（dispose 时统一退订，避免监听器泄漏 / 重复触发）。 */
  private busUnsubs: Array<() => void> = [];

  constructor(
    scene: THREE.Scene,
    rig: CameraRig,
    hud: HTMLElement,
    specs: ChipSpec[] = [],
    props: PropsData,
    anchors: AnchorMap = {},
    actualSeat?: THREE.Vector3,
    private isPowered: () => boolean = () => false,
  ) {
    this.loader.setMeshoptDecoder(MeshoptDecoder);
    this.scene = scene;
    this.rig = rig;
    this.hud = hud;
    this.props = props;

    // 芯座（props seats.UQ；缺省回退占位位置）
    const seat = props.seats[SOCKET_SEAT];
    const seatAnchor = resolveSlot(anchors, 'trainer.slot');
    const socketPos = seat
      ? new THREE.Vector3(seat.pos[0], 0.8 + seat.pos[1], 0.05 + seat.pos[2])
      : new THREE.Vector3(0, 1.02, 0.05);
    if (actualSeat) socketPos.copy(actualSeat);
    else if (seatAnchor) socketPos.copy(new THREE.Vector3(...seatAnchor.pos));
    this.socketMesh = new THREE.Group();
    const socket = new THREE.Mesh(
      new THREE.BoxGeometry(0.022, 0.008, 0.016),
      new THREE.MeshStandardMaterial({ color: 0x22262c, roughness: 0.6, visible: !actualSeat }),
    );
    this.socketMesh.add(socket);
    this.socketMesh.position.copy(socketPos);
    socket.userData = this.socketMesh.userData = { kind: 'chip', chipId: SOCKET_SEAT, label: '第二组 8P 芯座' };
    scene.add(this.socketMesh);

    // 托盘锚点（chip.tray）；缺失回退占位托盘位
    const trayAnchor = resolveSlot(anchors, 'chip.tray');
    const trayHome = trayAnchor
      ? new THREE.Vector3(...trayAnchor.pos)
      : TRAY_POS.clone();

    const list = specs.length > 0 ? specs : PLACEHOLDER_CHIPS;
    list.forEach((spec, i) => {
      const group = makeChipBody(spec);
      const home = trayHome.clone().add(new THREE.Vector3(i * 0.09, 0, 0));
      group.position.copy(home);
      group.userData = { kind: 'chip', chipId: spec.id };
      scene.add(group);
      this.tray.push({ spec, group, home });
      void this.attachChipGlb(spec, group);
    });

    this.bindBus();
    this.bindDom();
    this.restoreSeated();
  }

  /** 真实芯片 GLB 就位后挂到芯片组；失败保留占位体。 */
  private async attachChipGlb(spec: ChipSpec, group: THREE.Group): Promise<void> {
    if (!spec.glb) return;
    try {
      const gltf = await this.loader.loadAsync(propsUrl(spec.glb));
      if (this.disposed) return;
      group.clear();
      group.add(gltf.scene);
    } catch (err) {
      logger.warn(`芯片 ${spec.id} GLB 加载失败，使用占位体`, err);
    }
  }

  setVisible(visible: boolean): void {
    this.socketMesh.visible = visible;
    for (const chip of this.tray) chip.group.visible = visible;
    if (this.clipGroup) this.clipGroup.visible = visible;
  }

  private allowSeatChange(): boolean {
    if (!this.socketMesh.visible) return false;
    if (!this.isPowered()) return true;
    bus.emit('chip:feedback', { seatId: SOCKET_SEAT, code: 'power_on', message: '先关闭蓝箱总电源，再插拔芯片。', severity: 'warn' });
    return false;
  }

  private async ensureClip(): Promise<THREE.Group | null> {
    if (this.clipGroup) return this.clipGroup;
    const clip = this.props.tools.chipClip;
    if (!clip) return null;
    try {
      // 超时兜底：夹体 GLB 加载挂起/失败都不阻塞进入对准阶段（降级无夹体渲染）。
      const gltf = await Promise.race([
        this.loader.loadAsync(propsUrl(clip.glb)),
        new Promise<never>((_, reject) => {
          window.setTimeout(() => reject(new Error('chip-clip.glb 加载超时 6000ms')), 6000);
        }),
      ]);
      this.clipGroup = new THREE.Group();
      this.clipGroup.add(gltf.scene);
      this.clipLoaded = true;
      return this.clipGroup;
    } catch (err) {
      logger.warn('芯片夹 GLB 加载失败，继续进入对准阶段', err);
      return null;
    }
  }

  private bindBus(): void {
    // 每个处理器开头先查 emittingOwn：控制器内部经 emitOwn 广播的命令事件一律跳过，
    // 阻断「内部 emit → 自身订阅处理器 → 再 emit」的同步/异步自触发回环。
    const subscribe = <K extends keyof EventMap>(key: K, fn: (payload: EventMap[K]) => void): void => {
      this.busUnsubs.push(bus.on(key, fn));
    };
    subscribe('chip:inspect', ({ chipId }) => { if (this.emittingOwn) return; this.onChip(chipId); });
    subscribe('chip:clamp', () => { if (this.emittingOwn) return; void this.clamp(); });
    subscribe('chip:align', ({ rotationDeg }) => { if (this.emittingOwn) return; this.rotationDeg = rotationDeg; });
    subscribe('chip:seat', () => { if (this.emittingOwn) return; this.seat(); });
    subscribe('chip:press', () => { if (this.emittingOwn) return; this.pressDown(); });
    subscribe('chip:eject', () => { if (this.emittingOwn) return; this.eject(); });
    subscribe('chip:return', () => { if (this.emittingOwn) return; this.returnToTray(); });
    subscribe('chip:swap', () => { if (this.emittingOwn) return; this.swap(); });
    subscribe('chip:cancel', () => { if (this.emittingOwn) return; this.cancel(); });
  }

  /**
   * 控制器内部对外广播命令事件：置位 emittingOwn 后同步 bus.emit，finally 复位。
   * 仅用于与 bindBus 订阅同名的命令事件；无订阅回环的 chip:phase / chip:feedback /
   * chip:inspect-close 仍直接走 bus.emit。
   */
  private emitOwn<K extends keyof EventMap>(key: K, payload: EventMap[K]): void {
    this.emittingOwn = true;
    try {
      bus.emit(key, payload);
    } finally {
      this.emittingOwn = false;
    }
  }

  private bindDom(): void {
    window.addEventListener('keydown', this.handleKey);
  }

  private handleKey = (ev: KeyboardEvent): void => {
    if (ev.key === 'Escape') this.cancel();
  };

  /** 拾取：点击托盘芯片 → 抬起查看。 */
  onChip(chipId: ChipId): void {
    const chip = this.tray.find((t) => t.spec.id === chipId);
    if (!chip) return;
    if (this.held) {
      // 已有芯片在操作中：仅 inspect 再点为收起；clamped/aligning/入座等阶段忽略，
      // 避免中途换片导致旧模型孤儿化、状态与仿真脱节。
      if (this.held.phase === 'inspect') this.closeInspect();
      return;
    }
    this.inspect(chip);
  }

  private inspect(chip: TrayChip): void {
    this.held = { spec: chip.spec, group: chip.group, phase: 'inspect' };
    this.rotationDeg = 0;
    this.zoom = 1;
    chip.group.position.copy(INSPECT_POS);
    chip.group.rotation.set(0, 0, 0);
    chip.group.scale.setScalar(1.6);
    this.rig.focus(INSPECT_POS, 0.55, 40);
    this.emitOwn('chip:inspect', { chipId: chip.spec.id });
    this.broadcast('inspect');
  }

  private closeInspect(): void {
    if (!this.held) return;
    const chip = this.tray.find((t) => t.spec.id === this.held!.spec.id);
    if (chip) {
      chip.group.position.copy(chip.home);
      chip.group.rotation.set(0, 0, 0);
      chip.group.scale.setScalar(1);
    }
    bus.emit('chip:inspect-close', {});
    this.held = null;
    this.rig.returnSeat();
    this.broadcast('tray');
  }

  /** 芯片夹夹持 → 对准芯座。 */
  private async clamp(): Promise<void> {
    if (!this.held || this.busy) return;
    this.busy = true;
    try {
      const clip = await this.ensureClip();
      if (this.disposed) return;
      if (clip) this.held.group.add(clip);
      this.held.phase = 'clamped';
      this.held.group.position.copy(this.socketPos().add(new THREE.Vector3(0, 0.08, 0)));
      this.emitOwn('chip:clamp', { chipId: this.held.spec.id, seatId: SOCKET_SEAT });
      this.held.phase = 'aligning';
      this.emitOwn('chip:align', { seatId: SOCKET_SEAT, rotationDeg: this.rotationDeg });
      this.rig.focus(this.socketPos(), 0.45, 38);
      this.broadcast('aligning', { rotationDeg: this.rotationDeg });
    } finally {
      this.busy = false;
    }
  }

  /** 评估入座方向 / 对齐。 */
  private seat(): void {
    if (!this.allowSeatChange()) return;
    if (!this.held) return;
    const deg = ((this.rotationDeg % 360) + 360) % 360;
    let state: ChipState;
    let message: string;
    let severity: 'info' | 'warn' | 'error';
    if (Math.abs(deg - 180) <= 25) {
      state = 'reversed';
      message = '芯片反插：缺口 / 1 脚圆点方向与芯座不一致，请旋转 180° 重新对准。';
      severity = 'error';
    } else if (Math.min(deg, 360 - deg) > 25) {
      state = 'misaligned';
      message = '引脚未对准插孔：芯片偏斜，请对齐缺口与引脚后再放下。';
      severity = 'warn';
    } else {
      state = 'loose';
      message = '芯片已放下，但尚未压紧；听到锁紧声前请继续下压。';
      severity = 'info';
    }
    upsertChipState(SOCKET_SEAT, {
      phase: 'aligning',
      state,
      chipId: this.held.spec.id,
      rotationDeg: this.rotationDeg,
      lastFeedback: message,
    });
    this.emitOwn('chip:seat', { seatId: SOCKET_SEAT, chipId: this.held.spec.id, state, rotationDeg: this.rotationDeg });
    bus.emit('chip:feedback', { seatId: SOCKET_SEAT, code: FAULT_CODE_BY_STATE[state], message, severity });
    this.broadcast(state, { rotationDeg: this.rotationDeg });
    if (state === 'loose') {
      this.held.group.position.copy(this.socketPos().add(new THREE.Vector3(0, 0.006, 0)));
    }
  }

  /** 压紧：loose → seated。 */
  private pressDown(): void {
    if (!this.allowSeatChange()) return;
    const cur = getChipState(SOCKET_SEAT);
    if (!cur || cur.state !== 'loose') return;
    upsertChipState(SOCKET_SEAT, {
      phase: 'seated',
      state: 'seated',
      lastFeedback: '压紧完成，芯片已入座。',
    });
    this.emitOwn('chip:press', { seatId: SOCKET_SEAT, chipId: cur.chipId });
    bus.emit('chip:feedback', { seatId: SOCKET_SEAT, code: 'seated', message: '压紧完成，芯片已入座。', severity: 'info' });
    // 保留持片引用（phase=seated），否则 eject/returnToTray/swap/cancel 的 `if (!this.held) return` 全部空转，状态卡死 seated。
    // 不调用 returnSeat：镜头保持 socket 特写便于确认已贴平座面；拔出/放回时再回入座视角。
    if (this.held) this.held.phase = 'seated';
    this.broadcast('seated');
  }

  /** 把芯片组复位到托盘原位（位置 / 姿态 / 缩放还原）。 */
  private resetChipHome(chip: TrayChip): void {
    chip.group.position.copy(chip.home);
    chip.group.rotation.set(0, 0, 0);
    chip.group.scale.setScalar(1);
  }

  /** 拔出：芯片回托盘，芯座置空。 */
  private eject(): void {
    if (!this.allowSeatChange()) return;
    if (!this.held) return;
    const chip = this.tray.find((t) => t.spec.id === this.held!.spec.id);
    if (chip) this.resetChipHome(chip);
    upsertChipState(SOCKET_SEAT, {
      phase: 'tray',
      state: 'empty',
      chipId: null,
      rotationDeg: 0,
      lastFeedback: '芯片已拔出，芯座为空。',
    });
    this.emitOwn('chip:eject', { seatId: SOCKET_SEAT });
    this.held = null;
    this.rig.returnSeat();
    this.broadcast('tray');
  }

  /** 松开夹子 / 拔出后回到托盘。 */
  private returnToTray(): void {
    if (!this.allowSeatChange()) return;
    const chip = this.held ? this.tray.find((t) => t.spec.id === this.held!.spec.id) : undefined;
    if (chip) this.resetChipHome(chip);
    upsertChipState(SOCKET_SEAT, {
      phase: 'tray',
      state: 'empty',
      chipId: null,
      rotationDeg: 0,
    });
    this.emitOwn('chip:return', { seatId: SOCKET_SEAT });
    this.held = null;
    this.rig.returnSeat();
    this.broadcast('tray');
  }

  /** 更换芯片：拔出当前芯片，回到托盘准备换另一颗。 */
  private swap(): void {
    if (!this.allowSeatChange()) return;
    this.returnToTray();
    this.emitOwn('chip:swap', { seatId: SOCKET_SEAT });
  }

  /** Esc / 取消：inspect 收起；clamped/aligning/异常态取消回托盘并清空芯座。 */
  private cancel(): void {
    if (!this.allowSeatChange() || !this.held) return;
    const from = this.held.phase;
    if (from === 'inspect') {
      this.closeInspect();
      return;
    }
    const chip = this.tray.find((t) => t.spec.id === this.held!.spec.id);
    if (chip) this.resetChipHome(chip);
    upsertChipState(SOCKET_SEAT, {
      phase: 'tray',
      state: 'empty',
      chipId: null,
      rotationDeg: 0,
    });
    this.emitOwn('chip:cancel', { seatId: SOCKET_SEAT, fromPhase: from });
    this.held = null;
    this.rig.returnSeat();
    this.broadcast('tray');
  }

  private socketPos(): THREE.Vector3 {
    return this.socketMesh.position.clone();
  }

  /** 阶段变化实时广播给壳层 / Lane 4 chip-hint（含 inspect/clamped/aligning 与异常态）。 */
  private broadcast(phase: ChipPhase | ChipState, extra: { state?: ChipState; rotationDeg?: number } = {}): void {
    bus.emit('chip:phase', {
      seatId: SOCKET_SEAT,
      phase,
      chipId: this.held?.spec.id ?? null,
      ...extra,
    });
  }

  /** QA 探针：当前芯片快照（__lab.chip 同源；Lane 7 E2E 只读，不改变状态）。 */
  public snapshot(): ChipProbe {
    const saved = getChipState(SOCKET_SEAT);
    return {
      seatId: SOCKET_SEAT,
      chipId: this.held?.spec.id ?? saved?.chipId ?? null,
      phase: this.held?.phase ?? saved?.phase ?? 'tray',
      state: saved?.state ?? null,
      rotationDeg: this.rotationDeg,
      held: this.held !== null,
      hasController: true,
    };
  }

  /**
   * QA 测试钩子（仅测试用，非用户操作入口）：在 inspect/aligning 阶段确定性设置旋转角，
   * 同步模型姿态并经 chip:align / chip:phase 广播，使 E2E 不必依赖像素级拖拽即可判定
   * 反插 180°→reversed、偏 45°~90°→misaligned、0°→loose。非 inspect/aligning 阶段不生效。
   */
  public setRotationDeg(deg: number): void {
    if (!this.held) return;
    if (this.held.phase !== 'inspect' && this.held.phase !== 'aligning') return;
    this.rotationDeg = deg;
    this.held.group.rotation.y = THREE.MathUtils.degToRad(deg);
    this.emitOwn('chip:align', { seatId: SOCKET_SEAT, rotationDeg: deg });
    this.broadcast(this.held.phase === 'inspect' ? 'inspect' : 'aligning', { rotationDeg: deg });
  }

  /** 恢复上次入座状态（刷新 / 重进实验）。 */
  private restoreSeated(): void {
    const state = getChipState(SOCKET_SEAT);
    if (!state || !state.chipId) return;
    const spec = this.tray.find((c) => c.spec.id === state.chipId)?.spec ?? PLACEHOLDER_CHIPS.find((c) => c.id === state.chipId);
    if (!spec) return;
    const group = makeChipBody(spec);
    group.position.copy(this.socketPos().add(new THREE.Vector3(0, 0.006, 0)));
    group.rotation.y = THREE.MathUtils.degToRad(state.rotationDeg);
    this.scene.add(group);
    void this.attachChipGlb(spec, group);
  }

  /** 芯片查看/夹持/对准持握期间，视角拖拽与滚轮让给芯片旋转/缩放。 */
  isManipulating(): boolean {
    return this.held !== null;
  }

  /** 拖拽旋转 / 滚轮缩放（查看 / 对准阶段）。 */
  attachPointer(dom: HTMLElement): void {
    this.pointerDom = dom;
    dom.addEventListener('pointerdown', this.handlePointerDown);
    dom.addEventListener('pointermove', this.handlePointerMove);
    dom.addEventListener('wheel', this.handleWheel, { passive: true });
  }

  private handlePointerDown = (ev: PointerEvent): void => {
    if (!this.held) return;
    this.drag = { mode: 'rotate', lastX: ev.clientX, lastY: ev.clientY };
  };

  private handlePointerMove = (ev: PointerEvent): void => {
    if (!this.held || this.drag.mode !== 'rotate') return;
    const dx = ev.clientX - this.drag.lastX;
    this.drag.lastX = ev.clientX;
    this.drag.lastY = ev.clientY;
    if (this.held.phase === 'inspect' || this.held.phase === 'aligning') {
      this.rotationDeg += dx * 0.6;
      this.held.group.rotation.y = THREE.MathUtils.degToRad(this.rotationDeg);
      if (this.held.phase === 'aligning') {
        this.emitOwn('chip:align', { seatId: SOCKET_SEAT, rotationDeg: this.rotationDeg });
      }
    }
  };

  private handleWheel = (ev: WheelEvent): void => {
    if (!this.held || this.held.phase !== 'inspect') return;
    this.zoom = THREE.MathUtils.clamp(this.zoom + (ev.deltaY > 0 ? -0.1 : 0.1), 0.8, 2.2);
    this.held.group.scale.setScalar(1.6 * this.zoom);
  };

  /** 验收 / 截图调试钩子：直接进入指定阶段（inspect / clamp）。 */
  async debugAction(action: 'inspect' | 'clamp'): Promise<void> {
    const first = this.tray[0];
    if (!first) return;
    this.inspect(first);
    if (action === 'clamp') await this.clamp();
  }

  dispose(): void {
    this.disposed = true;
    this.busUnsubs.forEach((off) => off());
    this.busUnsubs = [];
    window.removeEventListener('keydown', this.handleKey);
    if (this.pointerDom) {
      this.pointerDom.removeEventListener('pointerdown', this.handlePointerDown);
      this.pointerDom.removeEventListener('pointermove', this.handlePointerMove);
      this.pointerDom.removeEventListener('wheel', this.handleWheel);
      this.pointerDom = null;
    }
  }
}
