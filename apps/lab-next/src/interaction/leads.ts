/**
 * 导线 / 跳线骨架：点击端子起线 → 拖拽预览 → 点击另一端子落线。
 * 导线持久化到存档（按课程）；仿真层由 sim client 归并为 Patch。
 * 渲染优先使用 Lane 6 `props.json.leads` 的 `leads/*.glb`；GLB 缺失/加载失败回退 TubeGeometry。
 */
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import type { CourseId, Endpoint, Lead, LeadColor } from '../types';
import { getLeads, setLeads } from '../state/save';
import { bus } from '../core/bus';

const LEAD_COLORS: LeadColor[] = [
  'red', 'black', 'blue', 'gray', 'yellow', 'green',
];
const COLOR_HEX: Record<LeadColor, number> = {
  red: 0xd23b3b, black: 0x1c1c1c, blue: 0x3b6fd2, gray: 0x8a8f96,
  yellow: 0xd2b93b, green: 0x3bd27a, 'probe-black': 0x111111,
  'probe-red': 0xd23b3b, 'clip-red': 0xd23b3b, 'clip-black': 0x1c1c1c,
  'clip-blue': 0x3b6fd2, 'clip-gray': 0x8a8f96,
};

/** 导线颜色 → props.json.leads 键（未精确匹配时退到同类香蕉线/夹子线）。 */
const LEAD_KIND_BY_COLOR: Record<LeadColor, string> = {
  red: 'banana-red',
  black: 'banana-black',
  blue: 'clip-black',
  gray: 'clip-black',
  yellow: 'banana-black',
  green: 'banana-black',
  'probe-red': 'probe-ch1',
  'probe-black': 'probe-ch2',
  'clip-red': 'clip-red',
  'clip-black': 'clip-black',
  'clip-blue': 'clip-black',
  'clip-gray': 'clip-black',
};

/** leads 键 → GLB 路径（与 Lane 6 props.json 一致；缺省回退 tube）。 */
const LEAD_GLB: Record<string, string> = {
  'banana-red': 'leads/LEAD_BANANA_RED.glb',
  'banana-black': 'leads/LEAD_BANANA_BLACK.glb',
  'clip-red': 'leads/LEAD_CLIP_RED.glb',
  'clip-black': 'leads/LEAD_CLIP_BLACK.glb',
  'probe-ch1': 'leads/LEAD_SCOPE_CH1.glb',
  'probe-ch2': 'leads/LEAD_SCOPE_CH2.glb',
  'probe-dmm-red': 'leads/LEAD_DMM_RED.glb',
  'probe-dmm-black': 'leads/LEAD_DMM_BLACK.glb',
};

/** GLB 模型标称长度（m），用于按两端点距离缩放；与 props.lengthHintMm 量级一致。 */
const LEAD_NOMINAL_LENGTH = 0.24;

const epKey = (ep: Endpoint) => `${ep.device}:${ep.terminal}`;
const sameEp = (a: Endpoint, b: Endpoint) => a.device === b.device && a.terminal === b.terminal;

export class LeadManager {
  private scene: THREE.Scene;
  private terminals: Map<Endpoint, THREE.Object3D>;
  private courseId: CourseId;
  private tubes = new Map<string, THREE.Object3D>();
  private draft: { a: Endpoint; preview: THREE.Line } | null = null;
  private raycaster = new THREE.Raycaster();
  private dom: HTMLElement;
  private camera: THREE.PerspectiveCamera;
  private loader = new GLTFLoader();
  private glbCache = new Map<string, Promise<THREE.Group | null>>();
  private disposed = false;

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
    this.loader.setMeshoptDecoder(MeshoptDecoder);
    dom.addEventListener('pointermove', this.handleMove);
    this.rebuild();
  }

  setCourse(courseId: CourseId): void {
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
      this.tubes.delete(id);
    }
  }

  private terminalPos(ep: Endpoint): THREE.Vector3 | null {
    const obj = this.terminals.get(ep);
    return obj ? obj.getWorldPosition(new THREE.Vector3()) : null;
  }

  private makeTube(points: THREE.Vector3[], colorHex: number): THREE.Mesh {
    const curve = new THREE.CatmullRomCurve3(points);
    const geo = new THREE.TubeGeometry(curve, 24, 0.006, 8, false);
    const mat = new THREE.MeshStandardMaterial({ color: colorHex, roughness: 0.5 });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.castShadow = true;
    return mesh;
  }

  private leadPoints(a: THREE.Vector3, b: THREE.Vector3): THREE.Vector3[] {
    const mid = a.clone().add(b).multiplyScalar(0.5);
    mid.y += 0.16;
    return [a, a.clone().lerp(mid, 0.5).setY(a.y + 0.08), mid, b.clone().lerp(mid, 0.5).setY(b.y + 0.08), b];
  }

  /** 取（并缓存）某类导线 GLB；失败返回 null，由调用方回退 tube。 */
  private loadLeadGlb(kind: string): Promise<THREE.Group | null> {
    const glb = LEAD_GLB[kind];
    if (!glb) return Promise.resolve(null);
    let cached = this.glbCache.get(kind);
    if (!cached) {
      cached = this.loader.loadAsync(glb).then((gltf) => gltf.scene as THREE.Group).catch(() => null);
      this.glbCache.set(kind, cached);
    }
    return cached;
  }

  /** 按两端点把 GLB 导线摆到工位上；模型轴向沿 a→b，长度按距离缩放。 */
  private placeLeadGlb(glb: THREE.Group, a: THREE.Vector3, b: THREE.Vector3, lead: Lead): THREE.Group {
    const group = new THREE.Group();
    const len = a.distanceTo(b);
    const scale = Math.max(0.2, len / LEAD_NOMINAL_LENGTH);
    group.position.copy(a).add(b).multiplyScalar(0.5);
    group.lookAt(b);
    group.scale.setScalar(scale);
    group.add(glb);
    group.userData = { kind: 'lead', leadId: lead.id };
    return group;
  }

  private rebuild(): void {
    this.clearTubes();
    const leads = getLeads(this.courseId);
    for (const lead of leads) {
      const pa = this.terminalPos(lead.a);
      const pb = this.terminalPos(lead.b);
      if (!pa || !pb) continue;

      // 先用 tube 兜底，GLB 异步就绪后替换；GLB 缺失则保持 tube。
      const tube = this.makeTube(this.leadPoints(pa, pb), COLOR_HEX[lead.color]);
      tube.userData = { kind: 'lead', leadId: lead.id };
      this.scene.add(tube);
      this.tubes.set(lead.id, tube);

      const kind = lead.kind ?? LEAD_KIND_BY_COLOR[lead.color];
      void this.loadLeadGlb(kind).then((glb) => {
        if (this.disposed || !glb) return;
        const current = this.tubes.get(lead.id);
        if (current) this.scene.remove(current);
        this.tubes.set(lead.id, this.placeLeadGlb(glb, pa, pb, lead));
        this.scene.add(this.tubes.get(lead.id)!);
      });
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
    const dup = existing.some(
      (l) => (sameEp(l.a, this.draft!.a) && sameEp(l.b, ep)) || (sameEp(l.b, this.draft!.a) && sameEp(l.a, ep)),
    );
    if (dup) {
      this.cancelDraft();
      return;
    }
    const color = LEAD_COLORS[existing.length % LEAD_COLORS.length];
    const kind = LEAD_KIND_BY_COLOR[color];
    const lead: Lead = {
      id: `lead-${Date.now()}-${existing.length}`,
      color,
      kind,
      a: this.draft.a,
      b: ep,
    };
    setLeads(this.courseId, [...existing, lead]);
    this.cancelDraft();
    this.rebuild();
    bus.emit('leads:changed', { courseId: this.courseId });
    bus.emit('state:changed', { scope: 'bench', courseId: this.courseId });
  }

  private cancelDraft(): void {
    if (this.draft) {
      this.scene.remove(this.draft.preview);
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
    this.raycaster.ray.intersectPlane(plane, hit);
    const points = [origin, hit ?? origin];
    this.draft.preview.geometry.setFromPoints(points);
  };

  dispose(): void {
    this.disposed = true;
    this.dom.removeEventListener('pointermove', this.handleMove);
    this.cancelDraft();
    this.clearTubes();
  }
}
