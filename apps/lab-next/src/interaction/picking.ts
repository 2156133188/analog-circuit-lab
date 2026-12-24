/**
 * 拾取骨架：射线拾取终端 / 设备 / 芯片，悬停高亮，点击派发。
 * 点击在 pointerup 且位移阈值内才触发，避免拖拽旋转/平移视角时误触点位。
 */
import * as THREE from 'three';
import type { DeviceId, Endpoint } from '../types';

export interface PickTarget {
  kind: 'terminal' | 'device' | 'chip' | 'control' | 'lead' | 'unknown';
  endpoint?: Endpoint;
  device?: DeviceId;
  chipId?: string;
  leadId?: string;
  control?: unknown;
  object: THREE.Object3D;
}

export class Picking {
  private raycaster = new THREE.Raycaster();
  private pointer = new THREE.Vector2();
  private dom: HTMLElement;
  private camera: THREE.PerspectiveCamera;
  private root: THREE.Object3D;
  private hovered: THREE.Object3D | null = null;
  private lastHoverAt = 0;
  private down: { x: number; y: number; button: number; pointerId: number } | null = null;

  onTerminal?: (ep: Endpoint, obj: THREE.Object3D) => void;
  onDevice?: (device: DeviceId, obj: THREE.Object3D) => void;
  onChip?: (chipId: string, obj: THREE.Object3D) => void;
  onLead?: (id: string) => void;
  onControlStart?: (control: unknown, event: PointerEvent) => boolean;
  onControl?: (control: unknown, obj: THREE.Object3D) => void;

  constructor(dom: HTMLElement, camera: THREE.PerspectiveCamera, root: THREE.Object3D) {
    this.dom = dom;
    this.camera = camera;
    this.root = root;
    dom.addEventListener('pointermove', this.handleMove);
    dom.addEventListener('pointerdown', this.handleDown);
    dom.addEventListener('pointerup', this.handleUp);
    dom.addEventListener('pointercancel', this.handleCancel);
  }

  private resolveTarget(obj: THREE.Object3D): PickTarget | null {
    let cur: THREE.Object3D | null = obj;
    while (cur) {
      const ud = cur.userData;
      if (ud?.kind === 'terminal') {
        return { kind: 'terminal', endpoint: ud.endpoint as Endpoint, object: cur };
      }
      if (ud?.kind === 'device') {
        return { kind: 'device', device: ud.device as DeviceId, object: cur };
      }
      if (ud?.kind === 'chip') {
        return { kind: 'chip', chipId: ud.chipId as string, object: cur };
      }
      if (ud?.kind === 'lead') return { kind: 'lead', leadId: ud.leadId as string, object: cur };
      if (ud?.kind === 'control') {
        return { kind: 'control', control: ud.control, object: cur };
      }
      cur = cur.parent;
    }
    return null;
  }

  private pick(ev: PointerEvent): PickTarget | null {
    const rect = this.dom.getBoundingClientRect();
    this.pointer.x = ((ev.clientX - rect.left) / rect.width) * 2 - 1;
    this.pointer.y = -((ev.clientY - rect.top) / rect.height) * 2 + 1;
    this.raycaster.setFromCamera(this.pointer, this.camera);
    // 仅对带 userData.kind 的交互节点做射线检测（端子小圆柱/控件旋钮/芯片），
    // 不把 2M+ 三角形的外壳与场景模型送进射线求交，避免 hover 卡顿。
    const targets: THREE.Object3D[] = [];
    for (const child of this.root.children) {
      if (child.userData?.nonInteractive || (child as THREE.Light).isLight) continue;
      child.traverseVisible((o) => {
        if (o.userData?.kind) targets.push(o);
      });
    }
    const hits = this.raycaster.intersectObjects(targets, false);
    const priority = (hit: THREE.Intersection) => {
      const kind = hit.object.userData.kind;
      return kind === 'device' ? 2 : kind === 'lead' ? 1 : 0;
    };
    hits.sort((a, b) => priority(a) - priority(b));
    for (const hit of hits) {
      const target = this.resolveTarget(hit.object);
      if (target) return target;
    }
    return null;
  }

  private setHighlight(obj: THREE.Object3D | null, on: boolean): void {
    const mesh = obj as THREE.Mesh;
    const mat = mesh?.material as THREE.MeshStandardMaterial | undefined;
    if (!mat?.emissive) return;
    if (on) mat.emissive.setHex(0x1a3a55);
    else mat.emissive.setHex(0x000000);
  }

  private handleMove = (ev: PointerEvent): void => {
    // 正在拖拽视角/芯片时不更新悬停，省去每帧射线开销
    if (ev.buttons !== 0) {
      if (this.hovered) {
        this.setHighlight(this.hovered, false);
        this.hovered = null;
      }
      return;
    }
    const now = performance.now();
    if (now - this.lastHoverAt < 90) return;
    this.lastHoverAt = now;
    const target = this.pick(ev);
    this.dom.title = String(target?.object.userData.label ?? (target?.kind === 'lead' ? '点击拔下导线' : ''));
    if (this.hovered !== target?.object) {
      if (this.hovered) this.setHighlight(this.hovered, false);
      this.hovered = target?.object ?? null;
      if (this.hovered) this.setHighlight(this.hovered, true);
    }
  };

  private handleDown = (ev: PointerEvent): void => {
    const hit = ev.button === 0 ? this.pick(ev) : null;
    if (hit?.kind === 'control' && this.onControlStart?.(hit.control, ev)) { this.down = null; return; }
    this.down = { x: ev.clientX, y: ev.clientY, button: ev.button, pointerId: ev.pointerId };
  };

  private handleUp = (ev: PointerEvent): void => {
    const down = this.down;
    this.down = null;
    if (!down || down.pointerId !== ev.pointerId || down.button !== 0) return;
    if (Math.hypot(ev.clientX - down.x, ev.clientY - down.y) > 6) return;
    const target = this.pick(ev);
    if (!target) return;
    switch (target.kind) {
      case 'terminal':
        this.onTerminal?.(target.endpoint!, target.object);
        break;
      case 'device':
        this.onDevice?.(target.device!, target.object);
        break;
      case 'chip':
        this.onChip?.(target.chipId!, target.object);
        break;
      case 'lead':
        this.onLead?.(target.leadId!);
        break;
      case 'control':
        this.onControl?.(target.control, target.object);
        break;
      default:
        break;
    }
  };

  private handleCancel = (): void => {
    this.down = null;
  };

  dispose(): void {
    this.dom.removeEventListener('pointermove', this.handleMove);
    this.dom.removeEventListener('pointerdown', this.handleDown);
    this.dom.removeEventListener('pointerup', this.handleUp);
    this.dom.removeEventListener('pointercancel', this.handleCancel);
  }
}