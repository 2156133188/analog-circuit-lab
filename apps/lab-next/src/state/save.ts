/**
 * 版本化持久化存档（CONTRACT §5 / §6.5）。
 * - localStorage 键前缀 `lab-next:v1:`；存档键 `lab-next:v1:save`。
 * - 结构变更需升 version 并在 load 中做兼容迁移；损坏数据回退默认档。
 * - 所有变更经事件总线广播 `state:changed`。
 */
import type {
  AppSettings,
  BenchState,
  ChipInstanceState,
  ChipSeatId,
  CourseId,
  CourseReportValues,
  Lead,
  SaveData,
} from '../types';
import { bus } from '../core/bus';
import { logger } from '../core/logger';
import { COURSE_IDS, defaultBench } from './bench';

const PREFIX = 'lab-next:v1:';
const KEY_SAVE = `${PREFIX}save`;
export const SAVE_VERSION = 1;

function defaultSettings(): AppSettings {
  return { sound: true, language: 'zh', qualityTier: 'auto' };
}

function defaultChipStates(): Record<ChipSeatId, ChipInstanceState> {
  return {
    // UQ = 实训板 DIP-8 运放座（对齐 props.json seats；02/05/08/09 共用）；占位阶段为空座。
    UQ: {
      seatId: 'UQ',
      phase: 'tray',
      state: 'empty',
      chipId: null,
      rotationDeg: 0,
    },
  };
}

function defaultSave(): SaveData {
  const benches = {} as SaveData['benches'];
  const leads = {} as SaveData['leads'];
  const reportValues = {} as SaveData['reportValues'];
  for (const id of COURSE_IDS) {
    benches[id] = defaultBench(id);
    leads[id] = [];
    reportValues[id] = {};
  }
  return {
    version: SAVE_VERSION,
    currentCourse: null,
    benches,
    leads,
    reportValues,
    settings: defaultSettings(),
    chipStates: defaultChipStates(),
  };
}

function migrate(raw: Partial<SaveData>): SaveData {
  const base = defaultSave();
  // 浅合并：缺字段补默认；benches 按课程补齐
  const merged: SaveData = {
    ...base,
    ...raw,
    settings: { ...base.settings, ...(raw.settings ?? {}) },
    benches: { ...base.benches, ...(raw.benches ?? {}) },
    leads: { ...base.leads, ...(raw.leads ?? {}) },
    reportValues: { ...base.reportValues, ...(raw.reportValues ?? {}) },
    chipStates: { ...base.chipStates, ...(raw.chipStates ?? {}) },
  };
  for (const id of COURSE_IDS) {
    if (!merged.benches[id]) merged.benches[id] = defaultBench(id);
    if (!merged.leads[id]) merged.leads[id] = [];
    if (!merged.reportValues[id]) merged.reportValues[id] = {};
  }
  merged.version = SAVE_VERSION;
  return merged;
}

let cache: SaveData | null = null;

function read(): SaveData {
  if (cache) return cache;
  try {
    const raw = localStorage.getItem(KEY_SAVE);
    if (!raw) {
      cache = defaultSave();
      return cache;
    }
    const parsed = JSON.parse(raw) as Partial<SaveData>;
    if (typeof parsed !== 'object' || parsed === null) throw new Error('bad save shape');
    cache = migrate(parsed);
  } catch (err) {
    logger.error('存档读取失败，已回退默认档', err);
    cache = defaultSave();
  }
  return cache;
}

function persist(scope: 'bench' | 'report' | 'settings' | 'chip', courseId?: CourseId): void {
  try {
    localStorage.setItem(KEY_SAVE, JSON.stringify(cache));
  } catch (err) {
    logger.error('存档写入失败', err);
  }
  bus.emit('state:changed', { scope, courseId });
}

/** 只读访问当前存档。 */
export function getSave(): SaveData {
  return read();
}

export function getBench(courseId: CourseId): BenchState {
  return read().benches[courseId];
}

/** 原地修改某课 BenchState 并持久化。 */
export function updateBench(courseId: CourseId, mutator: (bench: BenchState) => void): void {
  const save = read();
  mutator(save.benches[courseId]);
  persist('bench', courseId);
}

export function getLeads(courseId: CourseId): Lead[] {
  return read().leads[courseId];
}

export function setLeads(courseId: CourseId, leads: Lead[]): void {
  const save = read();
  save.leads[courseId] = leads;
  persist('bench', courseId);
}

export function getReportValues(courseId: CourseId): CourseReportValues {
  return read().reportValues[courseId];
}

export function setReportValue(courseId: CourseId, key: string, value: string | number | null): void {
  const save = read();
  save.reportValues[courseId][key] = value;
  persist('report', courseId);
}

export function getChipState(seatId: ChipSeatId): ChipInstanceState | undefined {
  return read().chipStates[seatId];
}

/** 全部芯片入座状态（仿真输入 / 引导判定用）。 */
export function getChipStates(): Record<ChipSeatId, ChipInstanceState> {
  return read().chipStates;
}

/** 合并芯片状态并持久化；返回合并后的状态。 */
export function upsertChipState(
  seatId: ChipSeatId,
  patch: Partial<ChipInstanceState>,
): ChipInstanceState {
  const save = read();
  const prev = save.chipStates[seatId] ?? {
    seatId,
    phase: 'tray' as const,
    state: 'empty' as const,
    chipId: null,
    rotationDeg: 0,
  };
  const next: ChipInstanceState = { ...prev, ...patch, seatId };
  save.chipStates[seatId] = next;
  persist('chip');
  return next;
}

export function setCurrentCourse(courseId: CourseId | null): void {
  const save = read();
  save.currentCourse = courseId;
  persist('settings');
}

export function updateSettings(mutator: (settings: AppSettings) => void): void {
  const save = read();
  mutator(save.settings);
  persist('settings');
}

/** 导出存档为 JSON 字符串。 */
export function exportSave(): string {
  return JSON.stringify(read(), null, 2);
}

/** 导入存档；失败返回 false 且不覆盖现有数据。 */
export function importSave(json: string): boolean {
  try {
    const parsed = JSON.parse(json) as Partial<SaveData>;
    if (typeof parsed !== 'object' || parsed === null) return false;
    cache = migrate(parsed);
    persist('settings');
    return true;
  } catch (err) {
    logger.error('存档导入失败', err);
    return false;
  }
}

/** 重置全部存档（含芯片状态、报告值、设置）。 */
export function resetSave(): void {
  cache = defaultSave();
  try {
    localStorage.removeItem(KEY_SAVE);
  } catch {
    /* ignore */
  }
  persist('settings');
}
