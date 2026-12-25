/**
 * 资源清单运行时加载（CONTRACT §1 / §6.5）。
 * - 读取 public/assets/manifest.json；缺失/解析失败时回退内置默认清单。
 * - 逐项探测资源是否存在；缺失项标记 present=false 并记录到 missing，
 *   场景层据此降级为占位几何，不得白屏。
 */
import type {
  ChipSeatSpec,
  ChipSpec,
  CourseId,
  ToolSpec,
} from '../types';
import { logger } from './logger';

export interface ManifestDocEntry {
  indexUrl: string;
  present: boolean;
}

export interface PropsManifest {
  trainer: string;
  index: string;
  instruments: Record<string, { glb: string; station?: string; controls?: Record<string, unknown> }>;
  kits: Record<string, { glb: string; nodes?: Record<string, unknown> }>;
  chips: Record<string, ChipSpec>;
  seats: Record<string, ChipSeatSpec>;
  tools: Record<string, ToolSpec>;
  trays: Record<string, unknown>;
  discrete: Record<string, unknown>;
  present: boolean;
}

export interface Manifest {
  version: number;
  lab: {
    glb: string;
    texturesDir: string;
    anchors: string;
    glbPresent: boolean;
    anchorsPresent: boolean;
  };
  props: PropsManifest;
  docs: Record<CourseId, ManifestDocEntry>;
  missing: string[];
}

const BASE = import.meta.env.BASE_URL;
const DOC_IDS: CourseId[] = ['01', '02', '05', '08', '09'];

function defaultManifest(): Manifest {
  return {
    version: 1,
    lab: {
      glb: 'lab/lab.glb',
      texturesDir: 'lab/textures/',
      anchors: 'lab/anchors.json',
      glbPresent: false,
      anchorsPresent: false,
    },
    props: {
      trainer: 'props/trainer.glb',
      index: 'props/props.json',
      instruments: {},
      kits: {},
      chips: {},
      seats: {},
      tools: {},
      trays: {},
      discrete: {},
      present: false,
    },
    docs: {
      '01': { indexUrl: 'docs/01/index.json', present: false },
      '02': { indexUrl: 'docs/02/index.json', present: false },
      '05': { indexUrl: 'docs/05/index.json', present: false },
      '08': { indexUrl: 'docs/08/index.json', present: false },
      '09': { indexUrl: 'docs/09/index.json', present: false },
    },
    missing: [],
  };
}

function resolveUrl(path: string): string {
  return `${BASE}assets/${path}`;
}

async function probe(url: string): Promise<boolean> {
  try {
    const res = await fetch(url, { method: 'GET', headers: { Range: 'bytes=0-0' } });
    if (!res.ok && res.status !== 206) return false;
    // dev/SPA 兜底会把缺失资源回退成 index.html（text/html），按内容类型排除误判。
    const ct = res.headers.get('content-type') ?? '';
    return !ct.includes('text/html');
  } catch {
    return false;
  }
}

async function probeJson(url: string): Promise<{ ok: boolean; data: unknown }> {
  try {
    const res = await fetch(url);
    if (!res.ok) return { ok: false, data: null };
    return { ok: true, data: await res.json() };
  } catch {
    return { ok: false, data: null };
  }
}

interface PropsJson {
  instruments?: Record<string, { glb: string; station?: string; controls?: Record<string, unknown> }>;
  kits?: Record<string, { glb: string; nodes?: Record<string, unknown> }>;
  chips?: Record<string, {
    model?: string; glb: string; silkscreen: string; notch?: string; pin1Mark?: string;
    package: string; pinCount: number; pins?: string[]; initialSlot?: string; seat?: string;
  }>;
  seats?: Record<string, ChipSeatSpec>;
  tools?: Record<string, ToolSpec>;
  trays?: Record<string, unknown>;
  discrete?: Record<string, unknown>;
}

function mapChips(raw: PropsJson['chips']): Record<string, ChipSpec> {
  const out: Record<string, ChipSpec> = {};
  for (const [id, c] of Object.entries(raw ?? {})) {
    out[id] = {
      id,
      label: c.silkscreen,
      package: c.package as ChipSpec['package'],
      pins: c.pinCount,
      pinMark: (c.pin1Mark ?? c.notch ?? 'dot') as ChipSpec['pinMark'],
      glb: c.glb,
      pinNames: c.pins,
      initialSlot: c.initialSlot,
      seat: c.seat,
    };
  }
  return out;
}

/** 加载清单；任何异常都不抛出，保证壳层可继续启动。探测请求并行发起，避免串行往返拖慢首帧。 */
export async function loadManifest(): Promise<Manifest> {
  const manifest = defaultManifest();
  manifest.missing = [];

  const [idx, glbPresent, anchorsPresent, trainerPresent, docsPresent] = await Promise.all([
    probeJson(resolveUrl('manifest.json')),
    probe(resolveUrl(manifest.lab.glb)),
    probe(resolveUrl(manifest.lab.anchors)),
    probe(resolveUrl(manifest.props.trainer)),
    Promise.all(
      DOC_IDS.map(async (id) => ({ id, present: await probe(resolveUrl(manifest.docs[id].indexUrl)) })),
    ),
  ]);

  if (idx.ok && idx.data && typeof idx.data === 'object') {
    const raw = idx.data as Partial<Manifest>;
    manifest.version = typeof raw.version === 'number' ? raw.version : 1;
    if (raw.lab) Object.assign(manifest.lab, raw.lab);
    if (raw.props) Object.assign(manifest.props, raw.props);
    // manifest.json 中 docs 为 Record<id, indexUrl 字符串>；归一化为 { indexUrl, present } 条目。
    if (raw.docs) {
      for (const id of DOC_IDS) {
        const d = raw.docs[id];
        if (typeof d === 'string') manifest.docs[id] = { indexUrl: d, present: false };
        else if (d && typeof d === 'object') manifest.docs[id] = { ...manifest.docs[id], ...d };
      }
    }
  } else {
    logger.warn('manifest.json 不可用，使用内置默认清单（资源将按占位降级）');
  }

  // 探测场景资源
  manifest.lab.glbPresent = glbPresent;
  manifest.lab.anchorsPresent = anchorsPresent;
  if (!glbPresent) manifest.missing.push(manifest.lab.glb);
  if (!anchorsPresent) manifest.missing.push(manifest.lab.anchors);

  // 探测器材清单（props.json 全量解析：仪器 / 套件 / 芯片 / 芯座 / 工具）
  const propsIdx = await probeJson(resolveUrl(manifest.props.index));
  const propsJson = (propsIdx.ok ? propsIdx.data : null) as PropsJson | null;
  manifest.props.instruments = propsJson?.instruments ?? {};
  manifest.props.kits = propsJson?.kits ?? {};
  manifest.props.chips = mapChips(propsJson?.chips);
  manifest.props.seats = propsJson?.seats ?? {};
  manifest.props.tools = propsJson?.tools ?? {};
  manifest.props.trays = propsJson?.trays ?? {};
  manifest.props.discrete = propsJson?.discrete ?? {};

  manifest.props.present = propsIdx.ok || trainerPresent;
  if (!trainerPresent) manifest.missing.push(manifest.props.trainer);

  // 探测课程文档索引
  for (const d of docsPresent) {
    const entry = manifest.docs[d.id];
    entry.present = d.present;
    if (!d.present) manifest.missing.push(entry.indexUrl);
  }

  if (manifest.missing.length > 0) {
    logger.warn(`以下资源缺失，已降级为占位：${manifest.missing.join('、')}`);
  }
  return manifest;
}
