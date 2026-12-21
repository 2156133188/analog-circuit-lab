/**
 * 拾取骨架：射线拾取终端 / 设备 / 芯片，悬停高亮，点击派发。
 */
import * as THREE from 'three';
import type { DeviceId, Endpoint } from '../types';

export interface PickTarget {
  kind: 'terminal' | 'device' | 'chip' | 'control' | 'unknown';
  endpoint?: Endpoint;
  device?: DeviceId;
  chipId?: string;
  control?: unknown;
  object: THREE.Object3D;
}

interface Highlightable {
  material: THREE.MeshStandardMaterial;
  baseEmissive: THREE.Color;
}

export class Picking {
  private raycaster = new THREE.Raycaster();
  private pointer = new THREE.Vector2();
  private dom: HTMLElement;
  private camera: THREE.PerspectiveCamera;
  private hovered: THREE.Object3D | null = null;

  onTerminal?: (ep: Endpoint, obj: THREE.Object3D) => void;
  onDevice?: (device: DeviceId, obj: THREE.Object3D) => void;
  onChip?: (chipId: string, obj: THREE.Object3D) => void;
  onControl?: (control: unknown, obj: THREE.Object3D) => void;

  constructor(dom: HTMLElement, camera: THREE.PerspectiveCamera) {
    this.dom = dom;
    this.camera = camera;
    dom.addEventListener('pointermove', this.handleMove);
    dom.addEventListener('pointerdown', this.handleDown);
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
    const children = Array.from(this.dom.parentElement?.children ?? []) as unknown as THREE.Object3D[];
    const hits = this.raycaster.intersectObjects(children, true);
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
    const target = this.pick(ev);
    if (this.hovered !== target?.object) {
      if (this.hovered) this.setHighlight(this.hovered, false);
      this.hovered = target?.object ?? null;
      if (this.hovered) this.setHighlight(this.hovered, true);
    }
  };

  private handleDown = (ev: PointerEvent): void => {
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
      case 'control':
        this.onControl?.(target.control, target.object);
        break;
      default:
        break;
    }
  };

  dispose(): void {
    this.dom.removeEventListener('pointermove', this.handleMove);
    this.dom.removeEventListener('pointerdown', this.handleDown);
  }
}
