/**
 * 仪器面板最小交互控件：旋钮 / 按键 / 开关（占位几何，绑到 BenchState）。
 * 真实面板模型由 Lane 6 接入；控件语义与状态路径在此固定。
 */
import * as THREE from 'three';
import type { BenchState, CourseId, DeviceId } from '../types';
import { updateBench } from '../state/save';

type ControlKind = 'knob' | 'button' | 'switch';

interface ControlDef {
  kind: ControlKind;
  device: DeviceId;
  label: string;
  apply: (bench: BenchState, delta: number | null) => void;
}

export class ControlsController {
  private scene: THREE.Scene;
  private devices: Map<DeviceId, THREE.Object3D>;
  private courseId: CourseId;
  private knobs = new Map<THREE.Object3D, ControlDef>();
  private drag: { def: ControlDef; obj: THREE.Object3D; lastY: number } | null = null;
  private dom: HTMLElement;

  constructor(
    scene: THREE.Scene,
    devices: Map<DeviceId, THREE.Object3D>,
    courseId: CourseId,
    dom: HTMLElement,
  ) {
    this.scene = scene;
    this.devices = devices;
    this.courseId = courseId;
    this.dom = dom;
    dom.addEventListener('pointermove', this.handleMove);
    dom.addEventListener('pointerup', this.handleUp);
    this.buildControls();
  }

  setCourse(courseId: CourseId): void {
    this.courseId = courseId;
  }

  private addControl(parent: THREE.Object3D, def: ControlDef, x: number, y: number, z: number): void {
    let mesh: THREE.Mesh;
    if (def.kind === 'knob') {
      mesh = new THREE.Mesh(
        new THREE.CylinderGeometry(0.03, 0.03, 0.02, 20),
        new THREE.MeshStandardMaterial({ color: 0x22262c, roughness: 0.5 }),
      );
    } else {
      mesh = new THREE.Mesh(
        new THREE.BoxGeometry(0.04, 0.02, 0.03),
        new THREE.MeshStandardMaterial({ color: 0x33383f, roughness: 0.5 }),
      );
    }
    mesh.position.set(x, y, z);
    mesh.userData = { kind: 'control', control: def };
    parent.add(mesh);
    this.knobs.set(mesh, def);
  }

  private buildControls(): void {
    const afg = this.devices.get('afg');
    if (afg) {
      this.addControl(afg, { kind: 'knob', device: 'afg', label: '频率', apply: (b, d) => { if (d) b.afg.freqHz = Math.max(1, Math.round(b.afg.freqHz + d * 100)); } }, -0.12, 0.18, 0);
      this.addControl(afg, { kind: 'knob', device: 'afg', label: '幅度', apply: (b, d) => { if (d) b.afg.ampVpp = Math.max(0, +(b.afg.ampVpp + d * 0.2).toFixed(3)); } }, 0, 0.18, 0);
      this.addControl(afg, { kind: 'button', device: 'afg', label: '输出', apply: (b) => { b.afg.output = !b.afg.output; } }, 0.12, 0.18, 0);
    }
    const psu = this.devices.get('psu');
    if (psu) {
      this.addControl(psu, { kind: 'switch', device: 'psu', label: '正电源', apply: (b) => { b.psu.pos.enabled = !b.psu.pos.enabled; } }, -0.12, 0.18, 0);
      this.addControl(psu, { kind: 'switch', device: 'psu', label: '负电源', apply: (b) => { b.psu.neg.enabled = !b.psu.neg.enabled; } }, 0.12, 0.18, 0);
    }
    const scope = this.devices.get('scope');
    if (scope) {
      this.addControl(scope, { kind: 'knob', device: 'scope', label: 'CH1 伏/格', apply: (b, d) => { if (d) b.scope.ch1.scaleVPerDiv = Math.max(0.1, +(b.scope.ch1.scaleVPerDiv + d * 0.2).toFixed(2)); } }, -0.12, 0.18, 0);
      this.addControl(scope, { kind: 'button', device: 'scope', label: '运行/停止', apply: (b) => { b.scope.running = !b.scope.running; } }, 0.12, 0.18, 0);
    }
  }

  /** 拾取派发：按键/开关点击；旋钮进入拖拽。 */
  handleControl(control: unknown, obj: THREE.Object3D): void {
    const def = control as ControlDef;
    if (def.kind === 'knob') {
      this.drag = { def, obj, lastY: 0 };
      return;
    }
    updateBench(this.courseId, (bench) => def.apply(bench, null));
  }

  /** 正在拖动旋钮/开关时，视角输入让位。 */
  isDraggingControl(): boolean {
    return this.drag !== null;
  }

  private handleMove = (ev: PointerEvent): void => {
    if (!this.drag) return;
    const dy = this.drag.lastY === 0 ? 0 : ev.clientY - this.drag.lastY;
    this.drag.lastY = ev.clientY;
    const delta = -dy * 0.02;
    updateBench(this.courseId, (bench) => this.drag!.def.apply(bench, delta));
  };

  private handleUp = (): void => {
    this.drag = null;
  };

  dispose(): void {
    this.dom.removeEventListener('pointermove', this.handleMove);
    this.dom.removeEventListener('pointerup', this.handleUp);
    this.drag = null;
  }
}
