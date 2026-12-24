/**
 * Lane 6 真实器材资产加载（props.json + GLB）。
 * - 读取 public/assets/props/props.json：trainer 端口/控件、仪器终端、套件节点、芯片、芯座、工具；
 * - 任何缺失项回退占位几何；本模块只做数据解析与 URL 拼接，场景装配在 SceneApp。
 */
import { logger } from '../core/logger';

export interface PropPort {
  pos: [number, number, number];
  normal?: [number, number, number];
  label: string;
  zone?: string;
  style?: string;
}

export interface PropControl {
  pos: [number, number, number];
  label: string;
  kind?: string;
  node?: string;
  ref?: string;
}

export interface PropTerminal {
  pos: [number, number, number];
  label: string;
  node?: string;
}

export interface PropInstrument {
  glb: string;
  station?: string;
  controls?: Record<string, PropControl>;
  terminals?: Record<string, PropTerminal>;
  display?: { node?: string; pos?: [number, number, number]; widthCm?: number; heightCm?: number };
}

export interface PropKit {
  title?: string;
  glb: string;
  nodes?: Record<string, { pos: [number, number, number]; label: string; net?: string }>;
  controls?: Record<string, PropControl>;
  chip?: { socket: string; label: string; pins?: string[] };
}

export interface PropChip {
  model?: string;
  glb: string;
  silkscreen: string;
  notch?: string;
  pin1Mark?: string;
  package: string;
  pinCount: number;
  pins?: string[];
  initialSlot?: string;
  seat?: string;
}

export interface PropSeat {
  device: string;
  package: string;
  pinCount: number;
  pin1Mark: string;
  pos: [number, number, number];
  pitch?: number;
  bodyWidth?: number;
}

export interface PropDiscrete {
  id: string;
  type: string;
  glb: string;
  meshes: number;
  bytes: number;
  visibleByDefault: boolean;
  placement: {
    anchorId: string;
    pos: [number, number, number];
    note?: string;
  };
  parts?: string[];
}

export interface PropsData {
  trainer: {
    glb: string;
    ports: Record<string, PropPort>;
    controls: Record<string, PropControl>;
    coursePortLabels?: Record<string, Record<string, string>>;
    sockets: { kind: string; pos: [number, number, number] }[];
  };
  instruments: Record<string, PropInstrument>;
  kits: Record<string, PropKit>;
  boards?: Record<string, { glb: string; anchors?: string[] }>;
  chips: Record<string, PropChip>;
  seats: Record<string, PropSeat>;
  tools: Record<string, { glb: string; kind: string }>;
  trays: Record<string, { glb: string }>;
  discrete: Record<string, PropDiscrete>;
  present: boolean;
}

const BASE = `${import.meta.env.BASE_URL}assets/props/`;

export const EMPTY_PROPS: PropsData = {
  trainer: { glb: 'trainer.glb', ports: {}, controls: {}, sockets: [] },
  instruments: {},
  kits: {},
  boards: {},
  chips: {},
  seats: {},
  tools: {},
  trays: {},
  discrete: {},
  present: false,
};

/** 加载 props.json；失败返回空结构，由场景层占位降级。 */
export async function loadPropsData(): Promise<PropsData> {
  try {
    const res = await fetch(`${BASE}props.json`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const raw = (await res.json()) as {
      trainer?: { glb?: string; ports?: Record<string, PropPort>; controls?: Record<string, PropControl>; coursePortLabels?: Record<string, Record<string, string>>; sockets?: { kind: string; pos: [number, number, number] }[] };
      instruments?: Record<string, PropInstrument>;
      kits?: Record<string, PropKit>;
      boards?: Record<string, { glb: string; anchors?: string[] }>;
      chips?: Record<string, PropChip>;
      seats?: Record<string, PropSeat>;
      tools?: Record<string, { glb: string; kind: string }>;
      trays?: Record<string, { glb: string }>;
      discrete?: Record<string, PropDiscrete>;
    };
    return {
      trainer: {
        glb: raw.trainer?.glb ?? 'trainer.glb',
        ports: raw.trainer?.ports ?? {},
        controls: raw.trainer?.controls ?? {},
        coursePortLabels: raw.trainer?.coursePortLabels,
        sockets: raw.trainer?.sockets ?? [],
      },
      instruments: raw.instruments ?? {},
      kits: raw.kits ?? {},
      boards: raw.boards ?? {},
      chips: raw.chips ?? {},
      seats: raw.seats ?? {},
      tools: raw.tools ?? {},
      trays: raw.trays ?? {},
      discrete: raw.discrete ?? {},
      present: true,
    };
  } catch (err) {
    logger.warn('props.json 加载失败，器材资产按占位降级', err);
    return EMPTY_PROPS;
  }
}

export function propsUrl(path: string): string {
  return `${BASE}${path}`;
}
