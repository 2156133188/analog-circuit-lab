/**
 * 应用 3D 主控：渲染器 / 场景 / 机位 / 交互装配 / 仿真回写。
 * 资源缺失时全部走占位几何与 Mock 读数，保证壳层可打开、可操作。
 */
import * as THREE from 'three';
import { GLTFLoader, type GLTF } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import type { CourseId, DeviceId, Endpoint, Lead, Patch } from '../types';
import type { Manifest } from '../core/manifest';
import { bus, type EventMap } from '../core/bus';
import { logger } from '../core/logger';
import { loadAnchors, resolveSeat, resolveSlot, convertAnchorPos, type AnchorMap } from './anchors';
import { CameraRig } from './cameraRig';
import { buildPlaceholderLab, type PlaceholderLab } from './placeholderLab';
import type { ChipSpec } from '../types';
import { Picking } from '../interaction/picking';
import { LeadManager } from '../interaction/leads';
import { ControlsController } from '../interaction/controls';
import { ChipController } from '../interaction/chip';
import { CameraInput } from '../interaction/cameraControl';
import { InstrumentScreens } from './instrumentScreens';
import { batchStaticMeshes, type BatchStats } from './batchStatic';
import { createSimClient, type SimClient, type SimOutput } from '../core/simClient';
import { getBench, getLeads, getChipStates, getSave } from '../state/save';
import { loadPropsData, propsUrl, EMPTY_PROPS, type PropsData, type PropInstrument } from './propsStage';
import type { Shell } from '../shell/shell';

/** __lab.hudReadings 快照形状（与 SimOutput 同源，见 CONTRACT v0.5）。 */
interface HudReadingsSnapshot {
  nodeVoltages: Record<string, number>;
  dmm: SimOutput['dmm'] | null;
  meter: SimOutput['meter'] | null;
  powered: boolean;
  negativePowered: boolean;
  fault: SimOutput['fault'];
  oscillating: boolean;
  chipStatus: SimOutput['chipStatus'];
  oscFreqHz: number | null;
}

const CHIP_FAULT_MESSAGE: Record<string, string> = {
  chip_reversed: '芯片反插：缺口 / 1 脚方向与芯座标记不一致，请取出旋转 180° 重新对准。',
  chip_misaligned: '插偏：引脚未全部入孔，电路未正确导通，请抬起重新对齐两排引脚。',
  chip_loose: '未压紧：芯片翘起、接触不良，请向下轻压使其贴平座面。',
  chip_missing: '芯片未入座：器件不接入电路，请从托盘取芯片入座。',
};

export class SceneApp {
  private container: HTMLElement;
  private shell: Shell;
  private manifest: Manifest;
  private renderer: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private rig: CameraRig;
  private anchors: AnchorMap = {};
  private lab: PlaceholderLab;
  private picking: Picking;
  private leads: LeadManager;
  private controls: ControlsController;
  private cameraInput: CameraInput | null = null;
  private trainerModel: THREE.Object3D | null = null;
  private screens = new InstrumentScreens();
  private solveRevision = 0;
  private chips: ChipController | null = null;
  private sim: SimClient | null = null;
  private simTimer: ReturnType<typeof setTimeout> | null = null;
  private courseId: CourseId | null = null;
  private clock = new THREE.Clock();
  private hudReadings: HTMLElement;
  private props: PropsData = EMPTY_PROPS;
  private propsGroup = new THREE.Group();
  private discreteGroups = new Map<string, THREE.Group>();
  private gltfLoader = new GLTFLoader();
  private failedAssets: string[] = [];
  private batchStats: BatchStats | null = null;
  private ready = false;
  /** 自适应分辨率：dpr 上限 1.5，帧时间过高时逐级降采样到 0.75，保流畅不砍画质。 */
  private maxDpr = Math.min(window.devicePixelRatio || 1, 1.5);
  private currentDpr = Math.min(window.devicePixelRatio || 1, 1.5);
  private perfAccum = 0;
  private perfFrames = 0;
  private fps = 0;
  private lastPerfAdjust = 0;
  /** lab.glb 场景是否已 settled（成功加载或降级占位）；ready 必须等它为 true。 */
  private labLoaded = false;
  /** 最近一次仿真输出（__lab.simOutput / hudReadings 同源）。 */
  private lastSimOutput: SimOutput | null = null;
  /** bus 订阅卸载函数列表（dispose 时统一退订，避免监听器泄漏 / 重复触发）。 */
  private busUnsubs: Array<() => void> = [];
  private disposed = false;

  constructor(container: HTMLElement, manifest: Manifest, shell: Shell) {
    this.container = container;
    this.manifest = manifest;
    this.shell = shell;

    // 渲染器：高 DPI 封顶 1.5（4K/缩放屏不做 2x 超采样，避免像素填充爆炸）
    this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    this.renderer.setPixelRatio(this.currentDpr);
    this.renderer.setSize(container.clientWidth, container.clientHeight);
    // 真实场景已烘焙室内光感：关闭每帧阴影贴图重算（大场景阴影会重复提交全部几何体）
    this.renderer.shadowMap.enabled = false;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.06;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.gltfLoader.setMeshoptDecoder(MeshoptDecoder);
    container.appendChild(this.renderer.domElement);

    this.scene.background = new THREE.Color(0x1b232b);
    // 不加雾：真实教室模型有窗外与墙面细节，雾会压灰远处；距离本身在 12m 内

    // 环境反射（PBR 占位接口；后期画质档位在此切换）
    const pmrem = new THREE.PMREMGenerator(this.renderer);
    this.scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

    // 机位（anchors 缺失走兜底）
    const seat = resolveSeat({});
    this.rig = new CameraRig(container.clientWidth / container.clientHeight, seat);

    this.setupLights();

    // 占位实验台（真实模型到位后由 loadLab 替换）
    this.lab = buildPlaceholderLab();
    this.scene.add(this.lab.group);
    this.scene.add(this.propsGroup);

    // HUD 读数占位容器（右上角；与 chip 卡同宽对齐，宽度走 CSS 变量）
    this.hudReadings = document.createElement('div');
    this.hudReadings.id = 'hud-readouts';
    this.hudReadings.dataset.hudRegion = 'readouts';
    this.hudReadings.style.cssText =
      'position:absolute;right:16px;top:var(--hud-top);width:var(--hud-right-w);min-width:0;box-sizing:border-box;display:flex;flex-direction:column;gap:8px;padding:12px 14px;border:1px solid rgba(255,255,255,0.14);background:rgba(10,15,22,0.94);color:#e8eef2;border-radius:14px;font-size:13px;';
    shell.getMount('hud').appendChild(this.hudReadings);

    // 交互装配
    this.picking = new Picking(this.renderer.domElement, this.rig.camera, this.scene);
    this.leads = new LeadManager(
      this.scene, this.lab.terminals, '01', this.renderer.domElement, this.rig.camera,
    );
    this.controls = new ControlsController(
      '01', this.renderer.domElement,
    );
    // 自由视角输入（左键拖拽旋转 / 右键拖拽平移 / 滚轮缩放 / WASD 漫游 / R 复位）
    this.cameraInput = new CameraInput(
      this.renderer.domElement,
      this.rig,
      () => (this.chips?.isManipulating() ?? false) || this.controls.isDraggingControl(),
    );
    this.mountCameraHelp();
    // ChipController 在 loadProps 拿到真实 props（seats/tools）后装配。

    this.bindPicking();
    this.bindBus();
    this.loadLab();
    this.bindResize();

    this.renderer.setAnimationLoop(this.loop);
    // 初始探针：phase='loading'、ready=false，资源 settled 后由 publishProbe 刷新为 ready。
    this.publishProbe();
  }

  private setupLights(): void {
    const hemi = new THREE.HemisphereLight(0xe8f1fa, 0x4a433a, 1.05);
    this.scene.add(hemi);
    const ambient = new THREE.AmbientLight(0xffffff, 0.22);
    this.scene.add(ambient);
    const key = new THREE.DirectionalLight(0xfff2e0, 1.15);
    key.position.set(6.5, 6, 2);
    this.scene.add(key);
    const fill = new THREE.DirectionalLight(0xbfd8ff, 0.42);
    fill.position.set(2, 3, -8);
    this.scene.add(fill);
  }

  /** 视角操作提示（底部居中细条，不拦截鼠标）。 */
  private mountCameraHelp(): void {
    const el = document.createElement('div');
    el.id = 'camera-help';
    el.dataset.hudRegion = 'camera-help';
    el.style.cssText =
      'position:absolute;left:50%;bottom:42px;transform:translateX(-50%);padding:6px 14px;border-radius:999px;' +
      'background:rgba(8,12,18,0.72);border:1px solid rgba(255,255,255,0.14);color:#dbe6ee;font-size:12px;' +
      'line-height:1.4;white-space:nowrap;pointer-events:none;backdrop-filter:blur(6px);z-index:23;';
    el.textContent = '自由视角：左键拖拽旋转 · 右键拖拽平移 · 滚轮缩放 · WASD 移动 · Q/E 升降 · R 复位';
    this.shell.getMount('hud').appendChild(el);
  }

  private bindPicking(): void {
    this.picking.onLead = (id) => this.leads.removeLead(id);
    this.picking.onControlStart = (control, event) => this.controls.start(control, event);
    this.picking.onTerminal = (ep) => this.leads.handleTerminal(ep);
    this.picking.onDevice = (device, obj) => {
      const pos = obj.getWorldPosition(new THREE.Vector3());
      this.rig.focus(pos, 0.6, 38);
    };
    this.picking.onChip = (chipId) => this.chips?.onChip(chipId);
    this.picking.onControl = (control) => this.controls.handleControl(control);
  }

  private bindBus(): void {
    const subscribe = <K extends keyof EventMap>(key: K, fn: (payload: EventMap[K]) => void): void => {
      this.busUnsubs.push(bus.on(key, fn));
    };
    subscribe('course:enter', ({ courseId }) => this.enterCourse(courseId));
    subscribe('course:exit', () => {
      this.courseId = null;
      this.solveRevision += 1;
      this.chips?.setVisible(false);
      this.rig.returnSeat();
      this.publishProbe();
    });
    subscribe('state:changed', ({ scope, courseId }) => {
      if (courseId && courseId !== this.courseId) return;
      if (scope !== 'report') this.updateInstruments();
      if (scope === 'report') return;
      this.scheduleSolve();
    });
    subscribe('leads:changed', () => {
      this.leads.refresh();
      this.scheduleSolve();
    });
    // 芯片阶段 / 反馈事件回写 __lab.chip 快照（探针只读，事件驱动刷新）。
    const chipEvents = [
      'chip:phase', 'chip:inspect', 'chip:clamp', 'chip:align', 'chip:seat',
      'chip:press', 'chip:eject', 'chip:return', 'chip:swap', 'chip:cancel', 'chip:feedback',
    ] as const;
    for (const evt of chipEvents) subscribe(evt, () => {
      this.publishProbe();
      // 芯片命令/阶段变化会改写 ChipStates → 驱动仿真重算 chipStatus（seated/loose/reversed/misaligned/empty）。
      // 注意排除 chip:feedback：它由 solve() 的 applyChipStatus 回显产生，若再触发 scheduleSolve 会形成求解自激环。
      if (evt !== 'chip:feedback') this.scheduleSolve();
    });
  }

  private async loadLab(): Promise<void> {
    const anchors = await loadAnchors(this.manifest);
    this.anchors = anchors.anchors;
    const fallbackSeat = resolveSeat(this.anchors);
    this.rig.setSeat(fallbackSeat);
    this.rig.returnSeat();

    if (this.manifest.lab.glbPresent) {
      this.shell.setStatus('正在加载实验室场景模型（用户提供的实验室总装模型）…');
      try {
        const gltf = await this.gltfLoader.loadAsync(`${import.meta.env.BASE_URL}assets/${this.manifest.lab.glb}`);
        if (this.disposed) return;
        // 使用用户提供的真实实验室模型（ENV_Classroom 导出自 model-source 空间与家具总装）：
        // 1) 原模型学生侧朝 -Y（three +Z），旋转 180° 使工位朝向与本应用锚点一致；
        // 2) 平移使源模型主工位桌心 (-0.75,-0.91) 对齐 trainer.slot (6.20,4.52) 锚点。
        const labGroup = new THREE.Group();
        labGroup.name = 'user-lab-env';
        labGroup.userData = { nonInteractive: true };
        gltf.scene.traverse((obj) => {
          const mesh = obj as THREE.Mesh;
          if (!mesh.isMesh) return;
          mesh.castShadow = false;
          mesh.receiveShadow = false;
          mesh.frustumCulled = true;
        });
        labGroup.rotation.y = Math.PI;
        labGroup.position.set(5.45, 0, -3.61);
        labGroup.add(gltf.scene);
        // 静态合并：把 120+ 个共享材质网格压成几十个 draw call（这是流畅度的关键）
        this.batchStats = batchStaticMeshes(labGroup);
        this.scene.add(labGroup);
        logger.info(`lab.glb 已加载并合批：${JSON.stringify(this.batchStats)}`);
        // 按 trainer.slot 锚点摆放初始机位
        const refSlot = resolveSlot(this.anchors, 'trainer.slot');
        const ref = refSlot ? new THREE.Vector3(...refSlot.pos) : new THREE.Vector3(...fallbackSeat.target);
        this.rig.setOverview(ref);
      } catch (err) {
        // 核心场景资产失败：记入 failedAssets 便于探针/E2E 可见，同时保留占位场景不静默崩溃。
        this.failedAssets.push(this.manifest.lab.glb);
        logger.error('lab.glb 加载失败，保留占位场景', err);
      }
    } else {
      logger.warn('lab.glb 缺失，使用占位实验台');
    }
    // 场景模型已 settled（成功或降级占位）；ready 仍需等 props/仪器/引线 allSettled 与芯片装配完成。
    this.labLoaded = true;
    this.publishProbe();
    await this.loadProps();
  }

  /** 取工位锚点（已做 Z-up → Y-up 换算）；缺失返回 null。 */
  private slotPose(anchorId: string): { pos: THREE.Vector3; rotY: number } | null {
    const slot = resolveSlot(this.anchors, anchorId);
    if (!slot) return null;
    return { pos: new THREE.Vector3(...slot.pos), rotY: slot.rot?.[1] ?? 0 };
  }

  /** 器材资产挂载：真实 trainer/仪器/套件 GLB + props.json 端口节点；缺失回退占位几何。
   *  各装配步骤相互独立（allSettled + 单项超时/重试），任一器材失败都不阻塞后续流程与芯片装配。 */
  private async loadProps(): Promise<void> {
    this.props = await loadPropsData();
    // 器材 GLB 解码期间暂停整帧渲染，避免软件渲染与解码争用（ready 后由 signalReady 恢复循环）。
    this.renderer.setAnimationLoop(null);
    await Promise.allSettled([
      this.mountTrainer(),
      this.mountInstruments(),
      this.mountLeads(),
      this.mountDiscrete(),
    ]);
    this.assembleChips();
    this.refreshTrainerLabels();
    this.updateInstruments();
    this.leads.refresh();
    this.signalReady();
  }

  /** 单个 GLB 加载：超时（默认 30s）后重试 1 次；仍失败记入 failedAssets，返回 null 由调用方降级。 */
  private async loadGltf(url: string, label: string, timeoutMs = 30000): Promise<GLTF | null> {
    for (let attempt = 0; attempt < 2; attempt += 1) {
      try {
        const gltf = await Promise.race([
          this.gltfLoader.loadAsync(url),
          new Promise<never>((_, reject) => {
            window.setTimeout(() => reject(new Error(`${label} 加载超时 ${timeoutMs}ms`)), timeoutMs);
          }),
        ]);
        return gltf;
      } catch (err) {
        logger.warn(`${label} 第 ${attempt + 1} 次加载失败`, err);
        if (attempt === 1) this.failedAssets.push(label);
      }
    }
    return null;
  }

  /** 引线装配：端子节点随 trainer/仪器注册进共享 map 后，按当前课程重建导线渲染。 */
  private async mountLeads(): Promise<void> {
    this.leads.refresh();
  }

  /**
   * 散件包（R/C/D/T）装配：GLB 加载后挂入 propsGroup，默认按 props.visibleByDefault 隐藏；
   * 单个散件失败记入 failedAssets，不阻塞其余器材与 ready。显示/隐藏由 showDiscrete/hideDiscrete 控制。
   */
  private async mountDiscrete(): Promise<void> {
    for (const [id, def] of Object.entries(this.props.discrete ?? {})) {
      const gltf = await this.loadGltf(propsUrl(def.glb), `discrete-${id}.glb`);
      if (this.disposed) return;
      if (!gltf) continue;
      const group = new THREE.Group();
      group.name = `discrete-${id}`;
      const [x, y, z] = convertAnchorPos(def.placement.pos);
      group.position.set(x, y, z);
      group.visible = def.visibleByDefault ?? false;
      group.add(gltf.scene);
      this.propsGroup.add(group);
      this.discreteGroups.set(id, group);
    }
  }

  /** 散件按需显示（QA / 未来课程调用）；未装配的散件静默忽略。 */
  public showDiscrete(id: string): void {
    const group = this.discreteGroups.get(id);
    if (group) group.visible = true;
    this.publishProbe();
  }

  /** 散件按需隐藏。 */
  public hideDiscrete(id: string): void {
    const group = this.discreteGroups.get(id);
    if (group) group.visible = false;
    this.publishProbe();
  }

  /**
   * 场景/器材/芯片装配完成：置 __lab.ready 标志并派发 `lab:ready`。
   * ready 语义：仅在 lab.glb 已 settled（成功或降级占位）、props/仪器/引线 allSettled 完成、
   * assembleChips() 已执行之后置 true；加载期间 __lab.phase 保持 'loading'。
   */
  private signalReady(): void {
    this.ready = true;
    if (!this.renderPaused) this.renderer.setAnimationLoop(this.loop);
    this.shell.setStatus('资源清单完整。');
    this.publishProbe();
    const detail = { chips: this.chips !== null, failed: [...this.failedAssets] };
    window.dispatchEvent(new CustomEvent('lab:ready', { detail }));
  }

  /** 探针快照形状：与 __lab 契约（CONTRACT v0.5）一一对应。 */
  private readingsSnapshot(output: SimOutput | null): HudReadingsSnapshot {
    if (!output) {
      return {
        nodeVoltages: {}, dmm: null, meter: null, powered: false, negativePowered: false,
        fault: null, oscillating: false, chipStatus: undefined, oscFreqHz: null,
      };
    }
    return {
      nodeVoltages: output.nodeVoltages ?? {},
      dmm: output.dmm,
      meter: output.meter,
      powered: output.powered,
      negativePowered: output.negativePowered,
      fault: output.fault,
      oscillating: output.oscillating,
      chipStatus: output.chipStatus,
      oscFreqHz: output.oscFreqHz ?? null,
    };
  }

  /** 把当前应用状态写入 window.__lab（QA 探针；只读快照，不含内部可写状态）。 */
  private publishProbe(): void {
    const handle = window as unknown as Record<string, unknown>;
    const chipSnap = this.chips ? this.chips.snapshot() : null;
    handle.__lab = {
      ready: this.ready,
      courseId: this.courseId,
      labLoaded: this.labLoaded,
      phase: this.ready ? 'ready' : 'loading',
      app: this,
      chips: this.chips ? [chipSnap] : null,
      failedAssets: [...this.failedAssets],
      hudReadings: this.readingsSnapshot(this.lastSimOutput),
      simOutput: this.lastSimOutput,
      chip: chipSnap,
      discrete: Object.fromEntries(
        [...this.discreteGroups.entries()].map(([id, g]) => [id, { visible: g.visible }]),
      ),
      camera: this.rig.getPose(),
      performance: {
        fps: Math.round(this.fps),
        dpr: this.currentDpr,
        drawCalls: this.renderer.info.render.calls,
        triangles: this.renderer.info.render.triangles,
        batch: this.batchStats,
      },
    };
  }

  /** 装配芯片控制器（真实芯座 / 工具 GLB 就位后）。 */
  private assembleChips(): void {
    const chipSpecs = this.manifest.props.chips
      ? Object.values(this.manifest.props.chips)
      : [];
    const seat = this.props.seats.UQ;
    const seatPosition = this.trainerModel && seat
      ? this.trainerModel.localToWorld(new THREE.Vector3(...seat.pos))
      : undefined;
    this.chips = new ChipController(this.scene, this.rig, this.shell.getMount('hud'), chipSpecs, this.props, this.anchors,
      seatPosition, () => this.courseId === '08' && (getBench('08').trainer.switches.power === true || this.lastSimOutput?.powered === true || this.lastSimOutput?.negativePowered === true));
    this.chips.setVisible(this.courseId === '08');
    this.chips.attachPointer(this.renderer.domElement);
    // 验收 / 截图调试：?chip=inspect | clamp
    const chipAction = new URLSearchParams(location.search).get('chip');
    if (chipAction === 'inspect' || chipAction === 'clamp') {
      void this.chips.debugAction(chipAction);
    }
  }

  /**
   * QA 钩子（仅测试用，非用户操作入口）：转交 ChipController 设置旋转角；
   * 仅 inspect/aligning 阶段生效。调用后立即刷新探针，使 __lab.chip.rotationDeg 立刻反映新值。
   */
  public setRotationDeg(deg: number): void {
    this.chips?.setRotationDeg(deg);
    this.publishProbe();
  }

  private removePlaceholder(device: DeviceId): void {
    const host = this.lab.devices.get(device);
    if (host) host.visible = false;
    for (const [endpoint, object] of this.lab.terminals) {
      if (endpoint.device !== device) continue;
      object.visible = false;
      this.lab.terminals.delete(endpoint);
    }
  }

  private addTerminal(parent: THREE.Object3D, device: DeviceId, id: string, label: string, position: THREE.Vector3, radius: number): void {
    const hit = new THREE.Mesh(new THREE.SphereGeometry(radius, 8, 6), new THREE.MeshBasicMaterial({ visible: false }));
    const endpoint: Endpoint = { device, terminal: id };
    hit.position.copy(position);
    hit.userData = { kind: 'terminal', endpoint, label };
    parent.add(hit);
    this.lab.terminals.set(endpoint, hit);
  }

  private addFocus(group: THREE.Object3D, device: DeviceId): void {
    const bounds = new THREE.Box3().setFromObject(group, true);
    if (bounds.isEmpty()) return;
    const size = bounds.getSize(new THREE.Vector3());
    const hit = new THREE.Mesh(new THREE.BoxGeometry(size.x, size.y, size.z), new THREE.MeshBasicMaterial({ visible: false }));
    hit.position.copy(bounds.getCenter(new THREE.Vector3()));
    hit.userData = { kind: 'device', device };
    this.propsGroup.add(hit);
  }

  private async mountTrainer(): Promise<void> {
    if (!this.props.present) return;
    const gltf = await this.loadGltf(propsUrl(this.props.trainer.glb), 'trainer.glb');
    if (!gltf) return;
    const root = new THREE.Group();
    const slot = this.slotPose('trainer.slot');
    root.position.copy(slot?.pos ?? new THREE.Vector3(0, 0.81, 0.05));
    root.rotation.y = slot?.rotY ?? 0;
    this.propsGroup.add(root);
    const model = gltf.scene;
    root.add(model);
    this.trainerModel = model;
    this.removePlaceholder('trainer');
    for (const [id, port] of Object.entries(this.props.trainer.ports)) {
      this.addTerminal(model, 'trainer', id, port.label, new THREE.Vector3(...port.pos), port.style === 'jack' ? 0.0031 : 0.0019);
    }
    this.controls.mount('trainer', model, this.props.trainer.controls);
    this.addFocus(root, 'trainer');
    batchStaticMeshes(model);
  }

  private refreshTrainerLabels(): void {
    const names = this.props.trainer.coursePortLabels?.[this.courseId ?? '01'];
    for (const [ep, mesh] of this.lab.terminals) {
      if (ep.device === 'trainer' && names?.[ep.terminal]) mesh.userData.label = names[ep.terminal];
    }
  }

  private async mountInstruments(): Promise<void> {
    const tasks = Object.entries(this.props.instruments).map(async ([id, def]) => {
      const device = id as DeviceId;
      const gltf = await this.loadGltf(propsUrl(def.glb), `${device}.glb`);
      if (!gltf) return;
      const root = new THREE.Group();
      const model = gltf.scene;
      if (device === 'dmm') {
        // The meter was exported in centimetres and away from the origin.
        const bounds = new THREE.Box3().setFromObject(model);
        const center = bounds.getCenter(new THREE.Vector3());
        model.scale.setScalar(0.01);
        model.position.set(-center.x * 0.01, -bounds.min.y * 0.01, -center.z * 0.01);
      }
      root.add(model);
      const slot = this.slotPose(`${device}.slot`);
      root.position.copy(slot?.pos ?? this.lab.devices.get(device)?.position ?? new THREE.Vector3());
      root.rotation.y = slot?.rotY ?? 0;
      this.propsGroup.add(root);
      this.removePlaceholder(device);
      this.mountInstrumentTerminals(device, model, def);
      this.controls.mount(device, model, def.controls ?? {});
      this.screens.mount(device, root, model, def.display);
      this.addFocus(root, device);
      batchStaticMeshes(model);
    });
    await Promise.allSettled(tasks);
  }

  private mountInstrumentTerminals(device: DeviceId, parent: THREE.Object3D, def: PropInstrument): void {
    const bnc: Record<string, [string, string, string]> = {
      gen: ['OUT', 'GND', 'MAIN'], ch1: ['CH1', 'CH1GND', 'CH1'], ch2: ['CH2', 'CH2GND', 'CH2'],
      socket: ['red', 'black', 'INPUT'],
    };
    for (const [key, spec] of Object.entries(def.terminals ?? {})) {
      const pos = new THREE.Vector3(...spec.pos);
      const split = bnc[key];
      if (!split) {
        this.addTerminal(parent, device, key, spec.label, pos, device === 'dmm' ? 0.35 : 0.005);
        continue;
      }
      const [tip, ground, name] = split;
      this.addTerminal(parent, device, tip, `${name} 信号端（探头）`, pos.clone().add(new THREE.Vector3(-0.003, 0, 0.003)), 0.0032);
      this.addTerminal(parent, device, ground, `${name} 地夹`, pos.clone().add(new THREE.Vector3(0.006, 0, 0.002)), 0.0038);
    }
  }

  private enterCourse(courseId: CourseId): void {
    this.courseId = courseId;
    this.lastSimOutput = null;
    this.hudReadings.replaceChildren();
    this.leads.setCourse(courseId);
    this.controls.setCourse(courseId);
    this.chips?.setVisible(courseId === '08');
    this.refreshTrainerLabels();
    this.updateInstruments();
    this.publishProbe();
    this.scheduleSolve();
  }

  private buildInput() {
    if (!this.courseId) return null;
    const bench = getBench(this.courseId);
    const leads = getLeads(this.courseId);
    const patches: Patch[] = leads.filter((lead) => lead.a.device === 'trainer' && lead.b.device === 'trainer').map((l, i) => ({
      id: `patch-${i}`,
      from: l.a,
      to: l.b,
      kind: 'lead' as const,
    }));
    const chips = Object.values(getChipStates());
    return {
      courseId: this.courseId,
      state: bench,
      caseSettings: { courseId: this.courseId, power: bench.psu.pos.enabled || bench.trainer.switches.power === true },
      patches,
      leads,
      kit: { courseId: this.courseId, installed: {} },
      chips,
    };
  }

  private scheduleSolve(): void {
    if (this.simTimer) clearTimeout(this.simTimer);
    const revision = ++this.solveRevision;
    this.simTimer = setTimeout(() => void this.solve(revision), 220);
  }

  private async solve(revision: number): Promise<void> {
    if (!this.sim) this.sim = await createSimClient();
    if (revision !== this.solveRevision || this.disposed) return;
    const input = this.buildInput();
    if (!input) return;
    try {
      const output = await this.sim.solve(input);
      if (revision !== this.solveRevision || this.disposed) return;
      this.lastSimOutput = output;
      this.updateInstruments();
      bus.emit('sim:updated', { output });
      this.applyChipStatus(output);
      this.renderReadings(output);
      this.publishProbe();
    } catch (err) {
      logger.error('仿真求解失败', err);
    }
  }

  /** 仿真芯片状态回显：异常码转 chip:feedback（插反/插偏/未压紧/缺片）。 */
  private applyChipStatus(output: SimOutput): void {
    const status = output.chipStatus;
    if (!status) return;
    for (const [seatId, entry] of Object.entries(status)) {
      if (entry.ok || !entry.code) continue;
      const code = entry.code;
      const severity: 'info' | 'warn' | 'error' =
        code === 'chip_reversed' || code === 'chip_missing' ? 'error' : 'warn';
      const message = CHIP_FAULT_MESSAGE[code] ?? `芯片状态异常（${code}）`;
      bus.emit('chip:feedback', { seatId, code, message, severity });
    }
  }

  private updateInstruments(): void {
    const course = this.courseId;
    if (course) this.screens.update(getBench(course), this.lastSimOutput, this.controls.getEntry());
  }

  private renderReadings(output: SimOutput): void {
    const fmt = (m: { display: string; unit: string }) => `${m.display} ${m.unit}`;
    this.hudReadings.innerHTML = '';
    const rows: [string, string][] = [
      ['万用表', fmt(output.dmm)],
      ['毫伏表', fmt(output.meter)],
      ['正电源', output.powered ? '已上电' : '未上电'],
      ['负电源', output.negativePowered ? '已上电' : '未上电'],
      ['起振', output.oscillating ? '是' : '否'],
    ];
    if (this.courseId === '09' && output.oscillating && typeof output.oscDetectedHz === 'number') {
      rows.push(['实测振荡频率', `${output.oscDetectedHz.toFixed(1)} Hz`]);
    }
    for (const [k, v] of rows) {
      const row = document.createElement('div');
      row.style.cssText = 'display:flex;justify-content:space-between;gap:16px;font-size:13px;';
      row.innerHTML = `<span style="color:#9aa7b2;">${k}</span><span>${v}</span>`;
      this.hudReadings.appendChild(row);
    }
    if (output.fault) {
      const f = document.createElement('div');
      f.style.cssText = 'font-size:12px;color:#ff9f9f;';
      f.textContent = output.fault.message;
      this.hudReadings.appendChild(f);
    }
  }

  /** 左 / 右 HUD 栏实际宽度（读挂载元素，缺省回落媒体查询值）。 */
  private hudLeftWidth(): number {
    const el = document.getElementById('shell-timeline');
    return el && el.offsetWidth > 0 ? el.offsetWidth : 310;
  }

  private hudRightWidth(): number {
    const el = document.getElementById('shell-hint');
    return el && el.offsetWidth > 0 ? el.offsetWidth : 290;
  }

  private onResize = (): void => {
    const w = this.container.clientWidth;
    const h = this.container.clientHeight;
    this.renderer.setSize(w, h);
    // 可见区：扣除左右 HUD 栏与顶部/底部预留；相机 setViewOffset 使工位居中于该子矩形。
    const leftW = this.hudLeftWidth();
    const rightW = this.hudRightWidth();
    const x0 = leftW + 16;
    const x1 = Math.max(x0 + 80, w - rightW - 16);
    const y0 = 56;
    const y1 = Math.max(y0 + 80, h - 40);
    this.rig.resize(w / h, { x: x0, y: y0, w: x1 - x0, h: y1 - y0, fullW: w, fullH: h });
  };

  private bindResize(): void {
    window.addEventListener('resize', this.onResize);
  }

  private renderPaused = false;

  /** QA/低功耗：暂停或恢复整帧渲染循环（暂停时保留最后一帧，可手动 renderOnce）。 */
  setRenderPaused(paused: boolean): void {
    this.renderPaused = paused;
    if (paused) this.renderer.setAnimationLoop(null);
    else this.renderer.setAnimationLoop(this.loop);
  }

  /** 暂停状态下手动渲染一帧（供截图/缩放后重绘；不影响状态机）。
   *  用 `rig.snap()` 直接落到当前目标机位（update(0) 的 lerp 系数为 0，暂停下相机会永远留在原地）。 */
  renderOnce(): void {
    this.rig.snap();
    this.renderer.render(this.scene, this.rig.camera);
  }

  private loop = (): void => {
    const rawDt = this.clock.getDelta();
    const dt = Math.min(rawDt, 0.05);
    this.cameraInput?.tick(dt);
    this.rig.update(dt);
    this.renderer.render(this.scene, this.rig.camera);
    this.adaptQuality(rawDt);
  };

  /** 帧时间自适应：低帧率时逐级降低渲染分辨率（不砍模型/贴图细节）。 */
  private adaptQuality(rawDt: number): void {
    if (rawDt <= 0 || rawDt > 0.5) return;
    this.perfAccum += rawDt;
    this.perfFrames += 1;
    if (this.perfAccum < 1.25) return;
    this.fps = this.perfFrames / this.perfAccum;
    const now = performance.now();
    let changed = false;
    if (this.fps < 38 && this.currentDpr > 0.75) {
      this.currentDpr = Math.max(0.75, +(this.currentDpr - 0.25).toFixed(2));
      changed = true;
    } else if (this.fps > 56 && this.currentDpr < this.maxDpr && now - this.lastPerfAdjust > 8000) {
      this.currentDpr = Math.min(this.maxDpr, +(this.currentDpr + 0.25).toFixed(2));
      changed = true;
    }
    if (changed) {
      this.lastPerfAdjust = now;
      this.renderer.setPixelRatio(this.currentDpr);
      this.renderer.setSize(this.container.clientWidth, this.container.clientHeight);
      logger.info(`画质自适应：${Math.round(this.fps)} fps → DPR ${this.currentDpr}`);
    }
    this.perfAccum = 0;
    this.perfFrames = 0;
  }

  dispose(): void {
    this.disposed = true;
    this.renderer.setAnimationLoop(null);
    if (this.simTimer) {
      clearTimeout(this.simTimer);
      this.simTimer = null;
    }
    this.busUnsubs.forEach((off) => off());
    this.busUnsubs = [];
    window.removeEventListener('resize', this.onResize);
    this.cameraInput?.dispose();
    document.getElementById('camera-help')?.remove();
    this.picking.dispose();
    this.leads.dispose();
    this.controls.dispose();
    this.screens.dispose();
    this.chips?.dispose();
    this.sim?.dispose();
    this.renderer.dispose();
  }
}
