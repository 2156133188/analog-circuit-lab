/**
 * kit-data.ts — 五实验套件 / 面板接点 / 阻容网络数据（只读复制自旧版）。
 *
 * 来源：apps/lab3d/game/analog-case-data.js 与 apps/lab3d/game/assets/real-case/kits/*.json。
 * 端口 ID 保持旧几何坐标命名（J/E/T + x.y），Lane 6 的 props.json 对齐后由 app 层做映射。
 */

import type { CourseId } from './types';

const pin = (x: number | string, y: number | string, style = 'J') => `${style}${x}.${y}`;

/** 箱内电源轨物理端口。 */
export const RAILS = {
  plus: pin(613, 758),
  minus: pin(489, 758),
  plus5: pin(304, 758),
  minus5: pin(427, 758),
  dc1: pin(134, 758),
  dc2: pin(242, 758),
} as const;

export const GROUNDS = [
  pin(188, 758), pin(188, 795), pin(366, 758),
  pin(366, 795), pin(551, 758), pin(551, 795),
];

/** 旧版 groundAliases：与公共地等电位的额外接点。probe() 类接点为 T 前缀（对齐 props.json）。 */
export const GROUND_ALIASES = [
  ...GROUNDS,
  pin(103, 232), pin(157, 232, 'T'), pin(487, 232, 'T'), pin(522, 232), pin(865, 212),
  pin(740, 252, 'T'), pin(103, 484), pin(316, 484), pin(221, 484, 'T'), pin(412, 420),
];

/** 逻辑接点 ID → 物理端口 ID（每课覆盖；未命中时按字面量使用）。 */
export const CIRCUITS: Record<CourseId, Record<string, string>> = {
  '01': {
    'KIT.SIG': pin(710, 431), 'SIGNAL.CH1': 'E693.445', 'SIGNAL.METER': 'E710.451',
    'KIT.COM': GROUNDS[2], 'KIT.A': pin(1125, 417), 'KIT.B': pin(1179, 417),
    'KIT.1': pin(1014, 722), 'KIT.2': pin(1005, 685), 'KIT.3': pin(1061, 685),
  },
  '02': {
    'KIT.VCC': pin(266, 48), 'KIT.GND': pin(103, 232), 'KIT.S': pin(103, 147),
    'KIT.Ui': 'T181.147', 'KIT.B': 'T221.147', 'KIT.C': 'T266.122', 'KIT.E': 'E283.171',
    'KIT.Uo': pin(329, 147), 'KIT.RC2': pin(1125, 496), 'RC.EXTRA.B': pin(1179, 496),
    'RL.A': pin(102, 644), 'RL.B': pin(148, 644), 'RL24.A': pin(352, 608), 'RL24.B': pin(399, 608),
    'RS.S': 'T128.147', 'RC.P': 'E252.77', 'RC.C': 'E252.100',
  },
  '05': {
    'KIT.VCC': pin(497, 281), 'KIT.VEE': pin(497, 502), 'KIT.GND': pin(412, 420),
    'KIT.A': pin(349, 371), 'KIT.B': pin(349, 471), 'KIT.Uo1': pin(455, 334), 'KIT.Uo2': pin(536, 334),
    'KIT.B1': 'L441.371', 'KIT.B2': 'L550.371', 'KIT.E1': 'L455.382', 'KIT.E2': 'L536.382', 'KIT.RE': 'L466.475',
  },
  '08': {
    'KIT.VCC': pin(478, 571), 'KIT.VEE': pin(552, 648), 'KIT.GND': GROUNDS[2],
    'KIT.Ui1': RAILS.dc1, 'KIT.Ui2': RAILS.dc2, 'KIT.AC': pin(738, 416),
    'KIT.INV': pin(478, 648), 'KIT.NON': pin(515, 648), 'KIT.Uo': pin(515, 571),
    'NULL.1': pin(441, 648), 'NULL.5': pin(552, 571),
    'INR1.A': pin(352, 534), 'INR1.B': pin(399, 534), 'INR2.A': pin(595, 534), 'INR2.B': pin(641, 534),
    'FB.A': pin(352, 571), 'FB.B': pin(399, 571),
    'IN100.A': pin(102, 571), 'IN100.B': pin(148, 571), 'MATCH2.A': pin(102, 571), 'MATCH2.B': pin(148, 571),
    'MATCH91.A': pin(102, 681), 'MATCH91.B': pin(148, 681), 'MATCH62.A': pin(352, 681), 'MATCH62.B': pin(399, 681),
    'INTEGRAL.GA': pin(352, 571), 'INTEGRAL.GB': pin(399, 571),
    'INT.A': pin(511, 681), 'INT.B': pin(557, 681), 'INTC.A': pin(867, 608), 'INTC.B': pin(914, 608),
    'DIFFC.A': pin(1125, 459), 'DIFFC.B': pin(1179, 459), 'RESET.A': pin(1127, 811), 'RESET.B': pin(1172, 811),
    'NULL.A': pin(885, 758), 'NULL.W': pin(922, 758), 'NULL.B': pin(959, 758),
  },
  '09': {
    'KIT.VCC': pin(832, 66), 'KIT.GND': pin(865, 212), 'KIT.C': pin(865, 154),
    'KIT.A': pin(594, 154), 'KIT.B': pin(654, 154), 'KIT.SER': 'E579.85',
    'KIT.F': 'E627.194', 'KIT.Ra': pin(352, 571), 'KIT.Rb': pin(399, 571),
    'KIT.Ca': pin(595, 718), 'KIT.Cb': pin(641, 718),
    'KIT.B1': 'E687.133', 'KIT.C1': 'L716.145', 'KIT.E1': 'T716.194',
    'KIT.B2': 'E752.110', 'KIT.C2': 'T811.124', 'KIT.E2': 'L800.157',
    'C3.A': 'E579.111', 'C3.B': 'E579.128', 'C4.A': 'E589.197', 'C4.B': 'E589.213',
  },
};

/** 跨课通用端子别名（电源/地）。 */
export const SHARED: Record<string, string> = {
  'SUP.+12': RAILS.plus, 'SUP.-12': RAILS.minus,
  'GND.1': GROUNDS[2], 'GND.2': GROUNDS[0], 'GND.3': GROUNDS[3], 'GND.4': GROUNDS[4],
};

export interface KitComponent {
  ref: string;
  type: 'res' | 'film' | 'can' | 'npn' | 'sample' | 'diode' | 'toggle' | 'knob' | 'removable_resistor' | 'slide';
  value: string;
  terminals: string;
}

/** 套件端口 → 内部网络名（来自旧 kits/*.json 的 ports.net）。 */
export const KIT_PORTS: Record<CourseId, Record<string, string>> = {
  '01': {
    'KIT.SIG': 'in', 'KIT.COM': 'gnd', 'KIT.A': 'A', 'KIT.B': 'B',
    'KIT.1': '1', 'KIT.2': '2', 'KIT.3': '3',
  },
  '02': {
    'KIT.VCC': 'vcc', 'KIT.GND': 'gnd', 'KIT.W': 'W', 'KIT.S': 'in', 'KIT.Ui': 'ui',
    'KIT.Uo': 'out', 'KIT.B': 'b', 'KIT.C': 'c', 'KIT.E': 'e', 'KIT.RC2': 'RC_EXTRA',
  },
  '05': {
    'KIT.VCC': 'vcc', 'KIT.GND': 'gnd', 'KIT.VEE': 'vee', 'KIT.A': 'in1', 'KIT.B': 'in2',
    'KIT.Uo1': 'C1', 'KIT.Uo2': 'C2', 'KIT.RE': 'RE.TOP', 'KIT.B1': 'B1', 'KIT.B2': 'B2',
    'KIT.E1': 'E1', 'KIT.E2': 'E2', 'KIT.TAIL': 'TAIL',
  },
  '08': {
    'KIT.VCC': 'vcc', 'KIT.GND': 'gnd', 'KIT.VEE': 'vee', 'KIT.Ui1': 'in1', 'KIT.Ui2': 'in2',
    'KIT.Uo': 'out', 'KIT.INV': 'inv', 'KIT.NON': 'non',
    // 板载固定元件的物理引脚标签（旧 kits/08.json ports）。这些元件不进仿真器件表：
    // 电阻/电容值已由 PANEL_PASSIVES 银行阻容覆盖，K1/K2 为板上 SPST 选档开关。
    // 对应网络保持孤立，仿真求解器不从这些引脚取电位；此处查表项仅为对齐 props 节点集合。
    'KIT.R1a': 'R1a', 'KIT.R1b': 'R1b', 'KIT.R2a': 'R2a', 'KIT.R2b': 'R2b',
    'KIT.R3a': 'R3a', 'KIT.R3b': 'R3b', 'KIT.R4a': 'R4a', 'KIT.R4b': 'R4b',
    'KIT.R5a': 'R5a', 'KIT.R5b': 'R5b', 'KIT.R6a': 'R6a', 'KIT.R6b': 'R6b',
    'KIT.R7a': 'R7a', 'KIT.R7b': 'R7b', 'KIT.R8a': 'R8a', 'KIT.R8b': 'R8b',
    'KIT.C1a': 'C1a', 'KIT.C1b': 'C1b', 'KIT.C2a': 'C2a', 'KIT.C2b': 'C2b',
    'KIT.K1a': 'K1a', 'KIT.K1b': 'K1b', 'KIT.K2a': 'K2a', 'KIT.K2b': 'K2b',
  },
  '09': {
    'KIT.VCC': 'vcc', 'KIT.GND': 'gnd', 'KIT.C': 'out', 'KIT.A': 'netout', 'KIT.B': 'netin',
    'KIT.SER': 'SER', 'KIT.F': 'F', 'KIT.Ra': 'Ra', 'KIT.Rb': 'Rb', 'KIT.Ca': 'Ca', 'KIT.Cb': 'Cb',
    'KIT.B1': 'B1', 'KIT.C1': 'C1', 'KIT.E1': 'E1', 'KIT.B2': 'B2', 'KIT.C2': 'C2', 'KIT.E2': 'E2',
  },
};

export const KIT_COMPONENTS: Record<CourseId, KitComponent[]> = {
  '01': [
    { ref: 'VD1', type: 'diode', value: '1N4007', terminals: 'A|B' },
    { ref: 'VT1', type: 'sample', value: 'NPN', terminals: '1|2|3' },
  ],
  '02': [
    { ref: 'R1', type: 'res', value: '20000', terminals: 'W|B' },
    { ref: 'RB2', type: 'res', value: '20000', terminals: 'B|GND' },
    { ref: 'RC1', type: 'res', value: '2400', terminals: 'VCC|C' },
    { ref: 'V1', type: 'npn', value: 'NPN', terminals: 'E|B|C' },
    { ref: 'RF1', type: 'res', value: '100', terminals: 'E|EF' },
    { ref: 'RE1', type: 'res', value: '1000', terminals: 'EF|GND' },
    { ref: 'CE1', type: 'can', value: '100µF', terminals: 'EF|GND' },
    { ref: 'RS', type: 'res', value: '10000', terminals: 'S|Ui' },
    { ref: 'C1', type: 'can', value: '10µF', terminals: 'B|Ui' },
    { ref: 'C2', type: 'can', value: '10µF', terminals: 'C|Uo' },
    { ref: 'RCparallel', type: 'res', value: '2400', terminals: 'RC_EXTRA|RC_EXTRA_B' },
  ],
  '05': [
    { ref: 'V1', type: 'npn', value: 'NPN', terminals: 'E1|B1|C1' },
    { ref: 'RC1', type: 'res', value: '10000', terminals: 'VCC|C1' },
    { ref: 'RB1', type: 'res', value: '10000', terminals: 'A|B1' },
    { ref: 'V2', type: 'npn', value: 'NPN', terminals: 'E2|B2|C2' },
    { ref: 'RC2', type: 'res', value: '10000', terminals: 'VCC|C2' },
    { ref: 'RB2', type: 'res', value: '10000', terminals: 'B|B2' },
    { ref: 'R3', type: 'res', value: '510', terminals: 'A|GND' },
    { ref: 'R4', type: 'res', value: '510', terminals: 'GND|B' },
    { ref: 'RP', type: 'knob', value: '100', terminals: 'E1|TAIL|E2' },
    { ref: 'K', type: 'toggle', value: 'SPDT', terminals: 'RE.TOP|TAIL|C3' },
    { ref: 'V3', type: 'npn', value: 'NPN', terminals: 'E3|B3|C3' },
    { ref: 'R1', type: 'res', value: '68000', terminals: 'VCC|B3' },
    { ref: 'R2', type: 'res', value: '36000', terminals: 'B3|VEE' },
    { ref: 'RE3', type: 'res', value: '5100', terminals: 'E3|VEE' },
    { ref: 'RE', type: 'res', value: '10000', terminals: 'RE.TOP|VEE' },
  ],
  '08': [
    { ref: 'Cdiff', type: 'film', value: '0.22µF', terminals: 'CDIFF_A|CDIFF_B' },
  ],
  '09': [
    { ref: 'RB1', type: 'res', value: '1000000', terminals: 'VCC|B1' },
    { ref: 'RC1', type: 'res', value: '3900', terminals: 'VCC|C1' },
    { ref: 'V1', type: 'npn', value: 'NPN', terminals: 'E1|B1|C1' },
    { ref: 'C3', type: 'can', value: '10µF', terminals: 'B1|B' },
    { ref: 'C4', type: 'can', value: '10µF', terminals: 'B2|C1' },
    { ref: 'RE1', type: 'res', value: '1200', terminals: 'E1|GND' },
    { ref: 'RB21', type: 'res', value: '100000', terminals: 'VCC|B2' },
    { ref: 'RB22', type: 'res', value: '15000', terminals: 'B2|GND' },
    { ref: 'V2', type: 'npn', value: 'NPN', terminals: 'E2|B2|C2' },
    { ref: 'RC2', type: 'res', value: '5100', terminals: 'VCC|C2' },
    { ref: 'C5', type: 'can', value: '10µF', terminals: 'C2|C' },
    { ref: 'RE21', type: 'res', value: '82', terminals: 'E2|EX' },
    { ref: 'RE22', type: 'res', value: '420', terminals: 'EX|GND' },
    { ref: 'C6', type: 'can', value: '47µF', terminals: 'EX|GND' },
    { ref: 'R1', type: 'res', value: '16000', terminals: 'C|SER' },
    { ref: 'R2', type: 'res', value: '16000', terminals: 'A|GND' },
    { ref: 'RF', type: 'res', value: '1000', terminals: 'F|E1' },
  ],
};

/**
 * 板载实物器件清单（不进仿真器件表）。
 *
 * 与 `KIT_COMPONENTS`（仿真实际盖章的器件）区分：以下器件是 08 板上固定焊接/插拔件，
 * 其电气参数已由面板银行阻容（PANEL_PASSIVES）与 08 电路配置映射覆盖；求解器不把它们
 * 作为独立元件建模。props.kits[08].components 应按此权威清单回填（供 Lane 6 对齐）。
 */
export const KIT_BOARD_PARTS: Record<CourseId, KitComponent[]> = {
  '01': [],
  '02': [],
  '05': [],
  '08': [
    { ref: 'R1', type: 'res', value: '10000', terminals: 'R1a|R1b' },
    { ref: 'R2', type: 'res', value: '10000', terminals: 'R2a|R2b' },
    { ref: 'R3', type: 'res', value: '9100', terminals: 'R3a|R3b' },
    { ref: 'R4', type: 'res', value: '6200', terminals: 'R4a|R4b' },
    { ref: 'R5', type: 'res', value: '100000', terminals: 'R5a|R5b' },
    { ref: 'R6', type: 'res', value: '100000', terminals: 'R6a|R6b' },
    { ref: 'R7', type: 'res', value: '100000', terminals: 'R7a|R7b' },
    { ref: 'R8', type: 'res', value: '1000000', terminals: 'R8a|R8b' },
    { ref: 'C1', type: 'film', value: '0.15µF', terminals: 'C1a|C1b' },
    { ref: 'C2', type: 'film', value: '0.22µF', terminals: 'C2a|C2b' },
    { ref: 'K1', type: 'slide', value: 'SPST', terminals: 'K1a|K1b' },
    { ref: 'K2', type: 'slide', value: 'SPST', terminals: 'K2a|K2b' },
  ],
  '09': [],
};

/** 面板阻容排（旧 analog-case-data.js 的 bank 列表），value 为 Ω 或 F。 */
export interface PanelPassive { a: string; b: string; value: number; type: 'R' | 'C'; id: string }

function bank(x: number, right: number, ys: number[], values: number[]): PanelPassive[] {
  const out: PanelPassive[] = [];
  ys.forEach((y, i) => {
    const value = values[i];
    out.push({ a: pin(x, y), b: pin(right, y), value, type: value < 1 ? 'C' : 'R', id: pin(x, y) });
  });
  return out;
}

export const PANEL_PASSIVES: PanelPassive[] = [
  ...bank(102, 148, [534, 571, 608, 644, 681, 718], [10000, 100000, 1000, 5100, 9100, 22e-9]),
  ...bank(185, 231, [534], [2000]),
  ...bank(266, 312, [534], [2000]),
  ...bank(185, 232, [681], [10e-6]),
  ...bank(266, 313, [681], [100e-6]),
  ...bank(186, 249, [718], [240]),
  ...bank(249, 313, [718], [240]),
  ...bank(352, 399, [534, 571, 608, 644, 681, 718], [10000, 100000, 2400, 5100, 6200, 10e-9]),
  ...bank(595, 641, [534, 571, 608, 644, 681, 718], [10000, 1000, 51, 15000, 2200, 10e-9]),
  ...bank(434, 480, [534, 681, 718], [20000, 2700, 4700]),
  ...bank(511, 557, [534, 681, 718], [20000, 1e6, 47e-9]),
  ...bank(690, 737, [681, 718], [100e-6, 1e-9]),
  ...bank(780, 827, [681, 718], [4.7e-6, 1e-9]),
  ...bank(867, 914, [534, 571, 608, 645, 679], [220e-6, 220e-6, .15e-6, 33e-6, 470e-6]),
];

/** 09 套件内部固定跳线（旧 kits/09.json internalPatches）。 */
export const KIT09_INTERNAL_PATCHES: [string, string][] = [
  ['KIT.SER', 'C3.A'], ['KIT.A', 'C3.B'], ['KIT.A', 'C4.A'], ['KIT.GND', 'C4.B'],
  ['KIT.C', 'POT2.A'], ['KIT.C', 'POT2.W'], ['KIT.F', 'POT2.B'], ['KIT.GND', 'GND.1'],
];

/** 面板接点 → 套件内部网络的绑定（旧 analog-case-data.js bindings）。 */
export const BINDINGS: Record<CourseId, [string, string][]> = {
  '01': [['SIGNAL.CH1', 'in'], ['SIGNAL.METER', 'in']],
  '02': [['RS.S', 'in'], ['RC.P', 'vcc'], ['RC.C', 'c'], ['RC.EXTRA.B', 'RC_EXTRA_B']],
  '05': [],
  '08': [['DIFFC.A', 'CDIFF_A'], ['DIFFC.B', 'CDIFF_B']],
  '09': [
    ['C3.A', 'SER'], ['C3.B', 'netout'], ['C4.A', 'netout'], ['C4.B', 'gnd'],
    ['E579.62', 'out'], ['E627.217', 'gnd'], ['T851.124', 'out'],
  ],
};
