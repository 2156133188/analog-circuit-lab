/**
 * 导线 / 跳线骨架：点击端子起线 → 拖拽预览 → 点击另一端子落线。
 * 导线持久化到存档（按课程）；仿真层由 sim client 归并为 Patch。
 * 渲染优先使用 Lane 6 `props.json.leads` 的 `leads/*.glb`；GLB 缺失/加载失败回退 TubeGeometry。
 */
import * as THREE from 'three';
import type { CourseId, Endpoint, Lead, LeadColor } from '../types';
import { getLeads, setLeads } from '../state/save';
import { bus } from '../core/bus';

const LEAD_COLORS: LeadColor[] = ['red', 'black', 'blue', 'gray', 'yellow', 'green'];
const COLOR_HEX: Record<LeadColor, number> = {
  red: 0xd23b3b, black: 0x1c1c1c, blue: 0x3b6fd2, gray: 0x8a8f96,
  yellow: 0xd2b93b, green: 0x3bd27a, 'probe-black': 0x111111,
  'probe-red': 0xd23b3b, 'clip-red': 0xd23b3b, 'clip-black': 0x1c1c1c,
  'clip-blue': 0x3b6fd2, 'clip-gray': 0x8a8f96,
};

const sameEp = (a: Endpoint, b: Endpoint) => a.device === b.device && a.terminal === b.terminal;

export class LeadManager {
  private scene: THREE.Scene;
  private terminals: Map<Endpoint, THREE.Object3D>;
  private courseId: CourseId;
  private tubes = new Map<string, THREE.Mesh<THREE.TubeGeometry, THREE.MeshStandardMaterial>>();
  private draft: { a: Endpoint; preview: THREE.Line } | null = null;
  private raycaster = new THREE.Raycaster();
  private dom: HTMLElement;
  private camera: THREE.PerspectiveCamera;

  constructor(
    scene: THREE.Scene,
    terminals: Map<Endpoint, THREE.Object3D>,
    courseId: CourseId,
    dom: HTMLElement,
    camera: THREE.PerspectiveCamera,
  ) {
    this.scene = scene;
    this.terminals = terminals;
    this.courseId = courseId;
    this.dom = dom;
    this.camera = camera;
    dom.addEventListener('pointermove', this.handleMove);
    window.addEventListener('keydown', this.handleKey);
    this.rebuild();
  }

  setCourse(courseId: CourseId): void {
    this.cancelDraft();
    this.courseId = courseId;
    this.clearTubes();
    this.rebuild();
  }

  /** 端子节点注册完成后由场景层调用，重建导线渲染。 */
  refresh(): void {
    this.clearTubes();
    this.rebuild();
  }

  private clearTubes(): void {
    for (const [id, obj] of this.tubes) {
      this.scene.remove(obj);
      obj.geometry.dispose();
      obj.material.dispose();
      this.tubes.delete(id);
    }
  }

  private terminalPos(ep: Endpoint): THREE.Vector3 | null {
    for (const [terminal, object] of this.terminals) {
      if (sameEp(terminal, ep)) return object.getWorldPosition(new THREE.Vector3());
    }
    return null;
  }

  private makeTube(points: THREE.Vector3[], colorHex: number) {
    const curve = new THREE.CatmullRomCurve3(points);
    const geo = new THREE.TubeGeometry(curve, 24, 0.0016, 8, false);
    const mat = new THREE.MeshStandardMaterial({ color: colorHex, roughness: 0.5 });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.castShadow = true;
    return mesh;
  }

  private leadPoints(a: THREE.Vector3, b: THREE.Vector3): THREE.Vector3[] {
    const distance = a.distanceTo(b);
    const lift = THREE.MathUtils.clamp(distance * 0.12, 0.012, 0.065);
    const endA = a.clone().add(new THREE.Vector3(0, lift, 0));
    const endB = b.clone().add(new THREE.Vector3(0, lift, 0));
    const mid = endA.clone().lerp(endB, 0.5);
    mid.y = Math.min(endA.y, endB.y) - lift * 0.35;
    return [a, endA, mid, endB, b];
  }

  private rebuild(): void {
    this.clearTubes();
    for (const lead of getLeads(this.courseId)) {
      const a = this.terminalPos(lead.a);
      const b = this.terminalPos(lead.b);
      if (!a || !b) continue;
      const tube = this.makeTube(this.leadPoints(a, b), COLOR_HEX[lead.color]);
      tube.userData = { kind: 'lead', leadId: lead.id };
      this.scene.add(tube);
      this.tubes.set(lead.id, tube);
    }
  }

  /** 拾取终端回调：起线 / 落线 / 取消。 */
  handleTerminal(ep: Endpoint): void {
    if (!this.draft) {
      const previewGeo = new THREE.BufferGeometry().setFromPoints([
        this.terminalPos(ep) ?? new THREE.Vector3(),
        this.terminalPos(ep) ?? new THREE.Vector3(),
      ]);
      const preview = new THREE.Line(
        previewGeo,
        new THREE.LineBasicMaterial({ color: 0x3aa0ff, transparent: true, opacity: 0.7 }),
      );
      this.scene.add(preview);
      this.draft = { a: ep, preview };
      return;
    }
    if (sameEp(this.draft.a, ep)) {
      this.cancelDraft();
      return;
    }
    const existing = getLeads(this.courseId);
    const first = this.draft.a;
    this.cancelDraft();
    if (first.device !== 'trainer' && ep.device !== 'trainer') return;
    const duplicate = existing.find(
      (l) => (sameEp(l.a, first) && sameEp(l.b, ep)) || (sameEp(l.b, first) && sameEp(l.a, ep)),
    );
    if (duplicate) {
      this.removeLead(duplicate.id);
      return;
    }
    const instrument = first.device === 'trainer' ? ep : first;
    const isProbe = instrument.device !== 'trainer';
    const color = isProbe
      ? (/gnd|ground|black|com/i.test(instrument.terminal) ? 'black' : 'red')
      : LEAD_COLORS[existing.length % LEAD_COLORS.length];
    const remaining = isProbe
      ? existing.filter((l) => !sameEp(l.a, instrument) && !sameEp(l.b, instrument))
      : existing;
    const lead: Lead = { id: crypto.randomUUID?.() ?? `lead-${Date.now()}-${existing.length}`, color, a: first, b: ep };
    this.save([...remaining, lead]);
  }

  removeLead(id: string): void {
    this.save(getLeads(this.courseId).filter((lead) => lead.id !== id));
  }

  private save(leads: Lead[]): void {
    setLeads(this.courseId, leads);
    bus.emit('leads:changed', { courseId: this.courseId });
  }

  private handleKey = (event: KeyboardEvent): void => {
    if (event.key === 'Escape') this.cancelDraft();
  };

  private cancelDraft(): void {
    if (this.draft) {
      this.scene.remove(this.draft.preview);
      this.draft.preview.geometry.dispose();
      const material = this.draft.preview.material;
      if (Array.isArray(material)) material.forEach((item) => item.dispose()); else material.dispose();
      this.draft = null;
    }
  }

  private handleMove = (ev: PointerEvent): void => {
    if (!this.draft) return;
    const rect = this.dom.getBoundingClientRect();
    const ndc = new THREE.Vector2(
      ((ev.clientX - rect.left) / rect.width) * 2 - 1,
      -((ev.clientY - rect.top) / rect.height) * 2 + 1,
    );
    this.raycaster.setFromCamera(ndc, this.camera);
    const origin = this.terminalPos(this.draft.a) ?? new THREE.Vector3();
    // 与过 origin、面向相机的平面求交
    const plane = new THREE.Plane().setFromNormalAndCoplanarPoint(
      this.camera.getWorldDirection(new THREE.Vector3()).negate(),
      origin,
    );
    const hit = new THREE.Vector3();
    if (!this.raycaster.ray.intersectPlane(plane, hit)) return;
    const points = [origin, hit];
    this.draft.preview.geometry.setFromPoints(points);
  };

  dispose(): void {
    window.removeEventListener('keydown', this.handleKey);
    this.dom.removeEventListener('pointermove', this.handleMove);
    this.cancelDraft();
    this.clearTubes();
  }
}
