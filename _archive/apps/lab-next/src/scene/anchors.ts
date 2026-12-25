/**
 * 场景锚点加载（CONTRACT §1 / §5）。
 * 读取 lab/anchors.json；缺失时用旧 lab3d 场景参考值换算兜底。
 *
 * 坐标系换算（Lane 5 Blender Z-up 米制 → Three.js Y-up）：
 * - 位置：posThree = [x, z, -y]
 * - 旋转：Blender 绕 Z 轴角度 → three 绕 Y 轴同角度（slot rot=[0,0,π] → rotateY(π)）；
 *   其余轴角度当前锚点未使用，预留 0。
 * anchors.json 顶层若带 coordinateSystem / threeConversion 字段，以其声明为准。
 */
import type { Manifest } from '../core/manifest';
import { logger } from '../core/logger';

export interface AnchorPose {
  pos: [number, number, number];
  rot?: [number, number, number];
  scale?: number;
}

export type AnchorMap = Record<string, AnchorPose>;

export interface SeatPose {
  /** 相机（眼睛）位置 */
  pos: [number, number, number];
  /** 注视目标 */
  target: [number, number, number];
}

/** 旧版兜底：lab3d homePos(2,-112,51) / homeTarget(-3,-1,7) 为旧 Z-up 坐标；
 *  新场景为 Y-up 米制，这里给一套入座视角兜底值。 */
export const FALLBACK_SEAT: SeatPose = {
  pos: [0, 1.55, 2.3],
  target: [0, 1.1, 0],
};

function baseUrl(): string {
  return `${import.meta.env.BASE_URL}assets/`;
}

/** Blender Z-up → three Y-up 位置换算。 */
export function convertAnchorPos(p: [number, number, number]): [number, number, number] {
  return [p[0], p[2], -p[1]];
}

/** Blender 欧拉角 → three 欧拉角（当前锚点仅绕 Z 旋转，映射到 three Y 轴）。 */
export function convertAnchorRot(rot: number[]): [number, number, number] {
  return [0, rot[2] ?? 0, 0];
}

function convertPose(raw: {
  pos: [number, number, number];
  rot?: number[];
  scale?: number;
}): AnchorPose {
  return {
    pos: convertAnchorPos(raw.pos),
    rot: raw.rot ? convertAnchorRot(raw.rot) : undefined,
    scale: raw.scale,
  };
}

/** 加载锚点清单；任何失败都返回空 map，由调用方走兜底。 */
export async function loadAnchors(manifest: Manifest): Promise<{ anchors: AnchorMap; present: boolean }> {
  if (!manifest.lab.anchorsPresent) {
    logger.warn('anchors.json 缺失，入座/机位使用兜底值');
    return { anchors: {}, present: false };
  }
  try {
    const res = await fetch(`${baseUrl()}${manifest.lab.anchors}`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = (await res.json()) as {
      anchors?: Record<string, { pos: [number, number, number]; rot?: number[]; scale?: number }>;
      coordinateSystem?: string;
      threeConversion?: unknown;
    };
    const out: AnchorMap = {};
    for (const [id, raw] of Object.entries(data.anchors ?? {})) {
      out[id] = convertPose(raw);
    }
    return { anchors: out, present: true };
  } catch (err) {
    logger.error('anchors.json 解析失败，使用兜底机位', err);
    return { anchors: {}, present: false };
  }
}

/** 取入座机位：以实训板（trainer.slot）台面中心为注视点，相机置于斜前上方，
 *  俯角约 28°、距离约 2.2m，保证首帧看到完整工位（台面 + 后排仪器）。 */
export function resolveSeat(anchors: AnchorMap): SeatPose {
  const trainer = anchors['trainer.slot'];
  if (trainer) {
    const [cx, cy, cz] = trainer.pos;
    // 学生入座视角：位于工位学生侧（three -Z），眼高约 1.24m，略偏工位中心
    const target: [number, number, number] = [cx + 0.02, cy + 0.08, cz];
    const pos: [number, number, number] = [cx + 0.05, cy + 0.45, cz - 1.75];
    return { pos, target };
  }
  return FALLBACK_SEAT;
}

/** 取某工位锚点（trainer/psu/afg/scope/millivolt 等 slot）；缺失返回 null。 */
export function resolveSlot(anchors: AnchorMap, id: string): AnchorPose | null {
  return anchors[id] ?? null;
}
