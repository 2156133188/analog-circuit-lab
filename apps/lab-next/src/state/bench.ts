/** 默认 BenchState 工厂（CONTRACT §2；默认值供占位阶段使用，Lane 2/4 可调整）。 */
import type {
  AfgSettings,
  BenchState,
  CourseId,
  DmmSettings,
  MillivoltSettings,
  PsuSettings,
  ScopeSettings,
  TrainerSettings,
} from '../types';

export const COURSE_IDS: CourseId[] = ['01', '02', '05', '08', '09'];

function defaultScope(): ScopeSettings {
  return {
    ch1: { scaleVPerDiv: 1, coupling: 'DC', probeX: 1, enabled: true, positionDiv: 0 },
    ch2: { scaleVPerDiv: 1, coupling: 'DC', probeX: 1, enabled: true, positionDiv: 0 },
    timebaseUsPerDiv: 100,
    triggerMode: 'AUTO',
    triggerSource: 'CH1',
    triggerLevelV: 0,
    running: true,
  };
}

function defaultAfg(): AfgSettings {
  return {
    wave: 'sine',
    freqHz: 1000,
    ampVpp: 2.263,
    offsetV: 0,
    output: false,
    amplitudeUnit: 'Vpp',
  };
}

function defaultPsu(): PsuSettings {
  return {
    pos: { voltage: 12, enabled: false },
    neg: { voltage: -12, enabled: false },
  };
}

function defaultDmm(): DmmSettings {
  return { mode: 'off', range: '', red: null, black: null };
}

function defaultMillivolt(): MillivoltSettings {
  return { rangeV: 1, red: null, black: null };
}

function defaultTrainer(courseId: CourseId): TrainerSettings {
  return {
    courseId,
    switches: {},
    rp1: 0.5,
    installedModules: {},
    feedbackCard: '',
    chip: '',
  };
}

export function defaultBench(courseId: CourseId): BenchState {
  return {
    courseId,
    psu: defaultPsu(),
    afg: defaultAfg(),
    scope: defaultScope(),
    dmm: defaultDmm(),
    millivolt: defaultMillivolt(),
    trainer: defaultTrainer(courseId),
  };
}
