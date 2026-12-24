// apps/lab-next/tests/sim/validate-props.ts
import { readFileSync } from "node:fs";
import path from "node:path";

// apps/lab-next/src/sim/kit-data.ts
var pin = (x, y, style = "J") => `${style}${x}.${y}`;
var RAILS = {
  plus: pin(613, 758),
  minus: pin(489, 758),
  plus5: pin(304, 758),
  minus5: pin(427, 758),
  dc1: pin(134, 758),
  dc2: pin(242, 758)
};
var GROUNDS = [
  pin(188, 758),
  pin(188, 795),
  pin(366, 758),
  pin(366, 795),
  pin(551, 758),
  pin(551, 795)
];
var GROUND_ALIASES = [
  ...GROUNDS,
  pin(103, 232),
  pin(157, 232, "T"),
  pin(487, 232, "T"),
  pin(522, 232),
  pin(865, 212),
  pin(740, 252, "T"),
  pin(103, 484),
  pin(316, 484),
  pin(221, 484, "T"),
  pin(412, 420)
];
var CIRCUITS = {
  "01": {
    "KIT.SIG": pin(710, 431),
    "SIGNAL.CH1": "E693.445",
    "SIGNAL.METER": "E710.451",
    "KIT.COM": GROUNDS[2],
    "KIT.A": pin(1125, 417),
    "KIT.B": pin(1179, 417),
    "KIT.1": pin(1014, 722),
    "KIT.2": pin(1005, 685),
    "KIT.3": pin(1061, 685)
  },
  "02": {
    "KIT.VCC": pin(266, 48),
    "KIT.GND": pin(103, 232),
    "KIT.S": pin(103, 147),
    "KIT.Ui": "T181.147",
    "KIT.B": "T221.147",
    "KIT.C": "T266.122",
    "KIT.E": "E283.171",
    "KIT.Uo": pin(329, 147),
    "KIT.RC2": pin(1125, 496),
    "RC.EXTRA.B": pin(1179, 496),
    "RL.A": pin(102, 644),
    "RL.B": pin(148, 644),
    "RL24.A": pin(352, 608),
    "RL24.B": pin(399, 608),
    "RS.S": "T128.147",
    "RC.P": "E252.77",
    "RC.C": "E252.100"
  },
  "05": {
    "KIT.VCC": pin(497, 281),
    "KIT.VEE": pin(497, 502),
    "KIT.GND": pin(412, 420),
    "KIT.A": pin(349, 371),
    "KIT.B": pin(349, 471),
    "KIT.Uo1": pin(455, 334),
    "KIT.Uo2": pin(536, 334),
    "KIT.B1": "L441.371",
    "KIT.B2": "L550.371",
    "KIT.E1": "L455.382",
    "KIT.E2": "L536.382",
    "KIT.RE": "L466.475"
  },
  "08": {
    "KIT.VCC": pin(478, 571),
    "KIT.VEE": pin(552, 648),
    "KIT.GND": GROUNDS[2],
    "KIT.Ui1": RAILS.dc1,
    "KIT.Ui2": RAILS.dc2,
    "KIT.AC": pin(738, 416),
    "KIT.INV": pin(478, 648),
    "KIT.NON": pin(515, 648),
    "KIT.Uo": pin(515, 571),
    "NULL.1": pin(441, 648),
    "NULL.5": pin(552, 571),
    "INR1.A": pin(352, 534),
    "INR1.B": pin(399, 534),
    "INR2.A": pin(595, 534),
    "INR2.B": pin(641, 534),
    "FB.A": pin(352, 571),
    "FB.B": pin(399, 571),
    "IN100.A": pin(102, 571),
    "IN100.B": pin(148, 571),
    "MATCH2.A": pin(102, 571),
    "MATCH2.B": pin(148, 571),
    "MATCH91.A": pin(102, 681),
    "MATCH91.B": pin(148, 681),
    "MATCH62.A": pin(352, 681),
    "MATCH62.B": pin(399, 681),
    "INTEGRAL.GA": pin(352, 571),
    "INTEGRAL.GB": pin(399, 571),
    "INT.A": pin(511, 681),
    "INT.B": pin(557, 681),
    "INTC.A": pin(867, 608),
    "INTC.B": pin(914, 608),
    "DIFFC.A": pin(1125, 459),
    "DIFFC.B": pin(1179, 459),
    "RESET.A": pin(1127, 811),
    "RESET.B": pin(1172, 811),
    "NULL.A": pin(885, 758),
    "NULL.W": pin(922, 758),
    "NULL.B": pin(959, 758)
  },
  "09": {
    "KIT.VCC": pin(832, 66),
    "KIT.GND": pin(865, 212),
    "KIT.C": pin(865, 154),
    "KIT.A": pin(594, 154),
    "KIT.B": pin(654, 154),
    "KIT.SER": "E579.85",
    "KIT.F": "E627.194",
    "KIT.Ra": pin(352, 571),
    "KIT.Rb": pin(399, 571),
    "KIT.Ca": pin(595, 718),
    "KIT.Cb": pin(641, 718),
    "KIT.B1": "E687.133",
    "KIT.C1": "L716.145",
    "KIT.E1": "T716.194",
    "KIT.B2": "E752.110",
    "KIT.C2": "T811.124",
    "KIT.E2": "L800.157",
    "C3.A": "E579.111",
    "C3.B": "E579.128",
    "C4.A": "E589.197",
    "C4.B": "E589.213"
  }
};
var SHARED = {
  "SUP.+12": RAILS.plus,
  "SUP.-12": RAILS.minus,
  "GND.1": GROUNDS[2],
  "GND.2": GROUNDS[0],
  "GND.3": GROUNDS[3],
  "GND.4": GROUNDS[4]
};
var KIT_PORTS = {
  "01": {
    "KIT.SIG": "in",
    "KIT.COM": "gnd",
    "KIT.A": "A",
    "KIT.B": "B",
    "KIT.1": "1",
    "KIT.2": "2",
    "KIT.3": "3"
  },
  "02": {
    "KIT.VCC": "vcc",
    "KIT.GND": "gnd",
    "KIT.W": "W",
    "KIT.S": "in",
    "KIT.Ui": "ui",
    "KIT.Uo": "out",
    "KIT.B": "b",
    "KIT.C": "c",
    "KIT.E": "e",
    "KIT.RC2": "RC_EXTRA"
  },
  "05": {
    "KIT.VCC": "vcc",
    "KIT.GND": "gnd",
    "KIT.VEE": "vee",
    "KIT.A": "in1",
    "KIT.B": "in2",
    "KIT.Uo1": "C1",
    "KIT.Uo2": "C2",
    "KIT.RE": "RE.TOP",
    "KIT.B1": "B1",
    "KIT.B2": "B2",
    "KIT.E1": "E1",
    "KIT.E2": "E2",
    "KIT.TAIL": "TAIL"
  },
  "08": {
    "KIT.VCC": "vcc",
    "KIT.GND": "gnd",
    "KIT.VEE": "vee",
    "KIT.Ui1": "in1",
    "KIT.Ui2": "in2",
    "KIT.Uo": "out",
    "KIT.INV": "inv",
    "KIT.NON": "non",
    // 板载固定元件的物理引脚标签（旧 kits/08.json ports）。这些元件不进仿真器件表：
    // 电阻/电容值已由 PANEL_PASSIVES 银行阻容覆盖，K1/K2 为板上 SPST 选档开关。
    // 对应网络保持孤立，仿真求解器不从这些引脚取电位；此处查表项仅为对齐 props 节点集合。
    "KIT.R1a": "R1a",
    "KIT.R1b": "R1b",
    "KIT.R2a": "R2a",
    "KIT.R2b": "R2b",
    "KIT.R3a": "R3a",
    "KIT.R3b": "R3b",
    "KIT.R4a": "R4a",
    "KIT.R4b": "R4b",
    "KIT.R5a": "R5a",
    "KIT.R5b": "R5b",
    "KIT.R6a": "R6a",
    "KIT.R6b": "R6b",
    "KIT.R7a": "R7a",
    "KIT.R7b": "R7b",
    "KIT.R8a": "R8a",
    "KIT.R8b": "R8b",
    "KIT.C1a": "C1a",
    "KIT.C1b": "C1b",
    "KIT.C2a": "C2a",
    "KIT.C2b": "C2b",
    "KIT.K1a": "K1a",
    "KIT.K1b": "K1b",
    "KIT.K2a": "K2a",
    "KIT.K2b": "K2b"
  },
  "09": {
    "KIT.VCC": "vcc",
    "KIT.GND": "gnd",
    "KIT.C": "out",
    "KIT.A": "netout",
    "KIT.B": "netin",
    "KIT.SER": "SER",
    "KIT.F": "F",
    "KIT.Ra": "Ra",
    "KIT.Rb": "Rb",
    "KIT.Ca": "Ca",
    "KIT.Cb": "Cb",
    "KIT.B1": "B1",
    "KIT.C1": "C1",
    "KIT.E1": "E1",
    "KIT.B2": "B2",
    "KIT.C2": "C2",
    "KIT.E2": "E2"
  }
};
var KIT_COMPONENTS = {
  "01": [
    { ref: "VD1", type: "diode", value: "1N4007", terminals: "A|B" },
    { ref: "VT1", type: "sample", value: "NPN", terminals: "1|2|3" }
  ],
  "02": [
    { ref: "R1", type: "res", value: "20000", terminals: "W|B" },
    { ref: "RB2", type: "res", value: "20000", terminals: "B|GND" },
    { ref: "RC1", type: "res", value: "2400", terminals: "VCC|C" },
    { ref: "V1", type: "npn", value: "NPN", terminals: "E|B|C" },
    { ref: "RF1", type: "res", value: "100", terminals: "E|EF" },
    { ref: "RE1", type: "res", value: "1000", terminals: "EF|GND" },
    { ref: "CE1", type: "can", value: "100\xB5F", terminals: "EF|GND" },
    { ref: "RS", type: "res", value: "10000", terminals: "S|Ui" },
    { ref: "C1", type: "can", value: "10\xB5F", terminals: "B|Ui" },
    { ref: "C2", type: "can", value: "10\xB5F", terminals: "C|Uo" },
    { ref: "RCparallel", type: "res", value: "2400", terminals: "RC_EXTRA|RC_EXTRA_B" }
  ],
  "05": [
    { ref: "V1", type: "npn", value: "NPN", terminals: "E1|B1|C1" },
    { ref: "RC1", type: "res", value: "10000", terminals: "VCC|C1" },
    { ref: "RB1", type: "res", value: "10000", terminals: "A|B1" },
    { ref: "V2", type: "npn", value: "NPN", terminals: "E2|B2|C2" },
    { ref: "RC2", type: "res", value: "10000", terminals: "VCC|C2" },
    { ref: "RB2", type: "res", value: "10000", terminals: "B|B2" },
    { ref: "R3", type: "res", value: "510", terminals: "A|GND" },
    { ref: "R4", type: "res", value: "510", terminals: "GND|B" },
    { ref: "RP", type: "knob", value: "100", terminals: "E1|TAIL|E2" },
    { ref: "K", type: "toggle", value: "SPDT", terminals: "RE.TOP|TAIL|C3" },
    { ref: "V3", type: "npn", value: "NPN", terminals: "E3|B3|C3" },
    { ref: "R1", type: "res", value: "68000", terminals: "VCC|B3" },
    { ref: "R2", type: "res", value: "36000", terminals: "B3|VEE" },
    { ref: "RE3", type: "res", value: "5100", terminals: "E3|VEE" },
    { ref: "RE", type: "res", value: "10000", terminals: "RE.TOP|VEE" }
  ],
  "08": [
    { ref: "Cdiff", type: "film", value: "0.22\xB5F", terminals: "CDIFF_A|CDIFF_B" }
  ],
  "09": [
    { ref: "RB1", type: "res", value: "1000000", terminals: "VCC|B1" },
    { ref: "RC1", type: "res", value: "3900", terminals: "VCC|C1" },
    { ref: "V1", type: "npn", value: "NPN", terminals: "E1|B1|C1" },
    { ref: "C3", type: "can", value: "10\xB5F", terminals: "B1|B" },
    { ref: "C4", type: "can", value: "10\xB5F", terminals: "B2|C1" },
    { ref: "RE1", type: "res", value: "1200", terminals: "E1|GND" },
    { ref: "RB21", type: "res", value: "100000", terminals: "VCC|B2" },
    { ref: "RB22", type: "res", value: "15000", terminals: "B2|GND" },
    { ref: "V2", type: "npn", value: "NPN", terminals: "E2|B2|C2" },
    { ref: "RC2", type: "res", value: "5100", terminals: "VCC|C2" },
    { ref: "C5", type: "can", value: "10\xB5F", terminals: "C2|C" },
    { ref: "RE21", type: "res", value: "82", terminals: "E2|EX" },
    { ref: "RE22", type: "res", value: "420", terminals: "EX|GND" },
    { ref: "C6", type: "can", value: "47\xB5F", terminals: "EX|GND" },
    { ref: "R1", type: "res", value: "16000", terminals: "C|SER" },
    { ref: "R2", type: "res", value: "16000", terminals: "A|GND" },
    { ref: "RF", type: "res", value: "1000", terminals: "F|E1" }
  ]
};
function bank(x, right, ys, values) {
  const out = [];
  ys.forEach((y, i) => {
    const value = values[i];
    out.push({ a: pin(x, y), b: pin(right, y), value, type: value < 1 ? "C" : "R", id: pin(x, y) });
  });
  return out;
}
var PANEL_PASSIVES = [
  ...bank(102, 148, [534, 571, 608, 644, 681, 718], [1e4, 1e5, 1e3, 5100, 9100, 22e-9]),
  ...bank(185, 231, [534], [2e3]),
  ...bank(266, 312, [534], [2e3]),
  ...bank(185, 232, [681], [1e-5]),
  ...bank(266, 313, [681], [1e-4]),
  ...bank(186, 249, [718], [240]),
  ...bank(249, 313, [718], [240]),
  ...bank(352, 399, [534, 571, 608, 644, 681, 718], [1e4, 1e5, 2400, 5100, 6200, 1e-8]),
  ...bank(595, 641, [534, 571, 608, 644, 681, 718], [1e4, 1e3, 51, 15e3, 2200, 1e-8]),
  ...bank(434, 480, [534, 681, 718], [2e4, 2700, 4700]),
  ...bank(511, 557, [534, 681, 718], [2e4, 1e6, 47e-9]),
  ...bank(690, 737, [681, 718], [1e-4, 1e-9]),
  ...bank(780, 827, [681, 718], [47e-7, 1e-9]),
  ...bank(867, 914, [534, 571, 608, 645, 679], [22e-5, 22e-5, 15e-8, 33e-6, 47e-5])
];

// apps/lab-next/tests/sim/validate-props.ts
var repoRoot = process.cwd();
var propsPath = path.join(repoRoot, "apps/lab-next/public/assets/props/props.json");
var props = JSON.parse(readFileSync(propsPath, "utf8"));
var propPortIds = props.trainer?.ports ?? {};
var propPortSet = new Set(Object.keys(propPortIds));
var courses = ["01", "02", "05", "08", "09"];
var diffs = [];
for (const c of courses) {
  const propNodes = props.kits?.[c]?.nodes ?? {};
  const simPorts = KIT_PORTS[c];
  for (const [simKey, simNet] of Object.entries(simPorts)) {
    const propNode = propNodes[simKey];
    if (!propNode) {
      diffs.push({ area: "kit-node", course: c, kind: "missing-in-props", detail: `${simKey}\uFF08sim \u7F51\u7EDC ${simNet}\uFF09props \u65E0\u5BF9\u5E94\u8282\u70B9` });
    } else if (propNode.net !== simNet) {
      diffs.push({ area: "kit-node", course: c, kind: "net-mismatch", detail: `${simKey}: sim=${simNet}, props=${propNode.net}` });
    }
  }
  for (const propKey of Object.keys(propNodes)) {
    if (!(propKey in simPorts)) {
      diffs.push({ area: "kit-node", course: c, kind: "extra-in-sim", detail: `props \u8282\u70B9 ${propKey}\uFF08net=${propNodes[propKey].net}\uFF09sim \u67E5\u8868\u672A\u8986\u76D6` });
    }
  }
}
var simPhysicalRefs = /* @__PURE__ */ new Map();
var pushRef = (ref, from) => {
  if (!ref) return;
  const list = simPhysicalRefs.get(ref) ?? [];
  list.push(from);
  simPhysicalRefs.set(ref, list);
};
for (const [c, map] of Object.entries(CIRCUITS)) {
  for (const [logical, physical] of Object.entries(map)) pushRef(physical, `${c}:${logical}`);
}
for (const [k, v] of Object.entries(RAILS)) pushRef(v, `RAILS.${k}`);
for (const g of GROUNDS) pushRef(g, "GROUNDS");
for (const g of GROUND_ALIASES) pushRef(g, "GROUND_ALIASES");
for (const [k, v] of Object.entries(SHARED)) pushRef(v, `SHARED.${k}`);
for (const p of PANEL_PASSIVES) {
  pushRef(p.a, "PANEL.a");
  pushRef(p.b, "PANEL.b");
}
var TRAINER_PORT_RE = /^[JET]\d+\.\d+$/;
var missingPhysical = [];
var moduleLabels = [];
for (const [ref, sources] of simPhysicalRefs) {
  if (!TRAINER_PORT_RE.test(ref)) {
    moduleLabels.push({ ref, sources });
    continue;
  }
  if (!propPortSet.has(ref)) missingPhysical.push({ ref, sources });
}
var propSeats = new Set(Object.keys(props.seats ?? {}));
var simSeatRefs = /* @__PURE__ */ new Set();
for (const [c, map] of Object.entries(CIRCUITS)) {
  for (const v of Object.values(map)) {
    if (/^U[A-Z0-9]$/.test(v)) simSeatRefs.add(v);
  }
}
simSeatRefs.add("UQ");
for (const seat of simSeatRefs) {
  if (!propSeats.has(seat)) diffs.push({ area: "seat", kind: "missing-in-props", detail: `sim \u4F4D\u53F7 ${seat} \u4E0D\u5728 props.seats\uFF08${[...propSeats].join(",")}\uFF09` });
}
var chipEntries = Object.entries(props.chips ?? {});
for (const [chipId, spec] of chipEntries) {
  const seat = spec.seat;
  if (seat && !propSeats.has(seat)) diffs.push({ area: "chip", kind: "missing-in-props", detail: `${chipId} \u2192 seat ${seat} \u4E0D\u5B58\u5728\u4E8E props.seats` });
}
for (const c of courses) {
  const propComps = props.kits?.[c]?.components;
  if (!Array.isArray(propComps)) {
    diffs.push({ area: "component", course: c, kind: "gap", detail: `props.kits[${c}].components \u7F3A\u5931\uFF1Bsim \u5185\u7F6E ${KIT_COMPONENTS[c].length} \u4E2A\u5668\u4EF6\uFF08${KIT_COMPONENTS[c].map((x) => x.ref).join(", ")}\uFF09` });
  }
}
console.log("=== props ID \u6821\u9A8C\u62A5\u544A ===");
console.log(`props.trainer.ports = ${propPortSet.size}\uFF1Bsim \u5F15\u7528\u7269\u7406\u7AEF\u53E3 = ${simPhysicalRefs.size}\uFF1B\u7F3A\u5931 = ${missingPhysical.length}\uFF1B\u5957\u4EF6\u6A21\u5757\u5185\u90E8\u6807\u7B7E = ${moduleLabels.length}`);
console.log(`props.seats = ${[...propSeats].join(",")}\uFF1Bprops.chips = ${chipEntries.map(([id, s]) => `${id}\u2192${s.seat}`).join(",")}`);
if (missingPhysical.length) {
  console.log("\n-- \u7F3A\u5931\u53F0\u67B6\u7AEF\u53E3\uFF08sim \u5F15\u7528\u4F46 props \u65E0\uFF0C\u9700 Lane 6/3 \u8865\u4F4D\u53F7\uFF09--");
  for (const { ref, sources } of missingPhysical.sort((a, b) => a.ref.localeCompare(b.ref))) {
    console.log(`  ${ref}  \u2190 ${sources.slice(0, 3).join(", ")}${sources.length > 3 ? ` (+${sources.length - 3})` : ""}`);
  }
}
if (moduleLabels.length) {
  console.log("\n-- \u5957\u4EF6\u6A21\u5757\u5185\u90E8\u6807\u7B7E\uFF08\u975E\u53F0\u67B6\u7AEF\u53E3\uFF0C\u7531 props.kits[course].nodes \u6743\u5A01\u63CF\u8FF0\uFF09--");
  for (const { ref, sources } of moduleLabels.sort((a, b) => a.ref.localeCompare(b.ref))) {
    console.log(`  ${ref}  \u2190 ${sources.slice(0, 3).join(", ")}`);
  }
}
if (diffs.length) {
  console.log("\n-- \u5176\u4F59\u5DEE\u5F02 --");
  for (const d of diffs) console.log(`  [${d.area}${d.course ? "/" + d.course : ""}] ${d.kind}: ${d.detail}`);
} else {
  console.log("\n\u5957\u4EF6\u8282\u70B9 / \u82AF\u5EA7 / \u82AF\u7247 ID \u5168\u90E8\u5BF9\u9F50\u3002");
}
var validationSummary = {
  propPortCount: propPortSet.size,
  simRefCount: simPhysicalRefs.size,
  missingPhysical,
  moduleLabels,
  diffs
};
export {
  validationSummary
};
