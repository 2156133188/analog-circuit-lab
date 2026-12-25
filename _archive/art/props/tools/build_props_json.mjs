/**
 * Lane 6 props.json builder.
 * Reads old validated sources (geometry.json / panel.json / kits/*.json /
 * legacy instrument GLB extras) and emits public/assets/props/props.json.
 *
 * Deterministic: re-run after any source change. Port/node IDs are copied
 * verbatim; this script does not invent IDs.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');
const OLD = path.join(REPO, 'apps/lab3d/game/assets');
const OUT = path.join(REPO, 'apps/lab-next/public/assets/props');

function readJson(p) { return JSON.parse(fs.readFileSync(p, 'utf8')); }

/** Parse glTF JSON chunk out of a GLB. */
function glbJson(p) {
  const buf = fs.readFileSync(p);
  const jsonLen = buf.readUInt32LE(12);
  return JSON.parse(buf.slice(20, 20 + jsonLen).toString('utf8'));
}

function nodeRecords(glb) {
  return (glb.nodes || []).map((n, i) => ({ i, name: n.name, extras: n.extras || {}, t: n.translation || null, mesh: n.mesh }));
}

const geo = readJson(path.join(OLD, 'analog-v2/geometry.json'));
const panel = readJson(path.join(OLD, 'real-case/panel.json'));

// ---------- trainer: analog-v2 ----------
const trainer = {
  model: geo.model,
  glb: 'trainer.glb',
  source: 'apps/lab3d/game/assets/analog-v2/geometry.json',
  frame: 'metres, Y-up',
  ports: {},
  controls: {},
  sockets: geo.sockets.map(s => ({ kind: s.kind, u: s.u, v: s.v, pos: [s.x, s.y, s.z] })),
  indicators: geo.indicators.map(i => ({ node: i.node, u: i.u, v: i.v })),
};
for (const p of geo.ports) {
  trainer.ports[p.id] = {
    pos: [p.x, p.y, p.z], normal: [0, 1, 0], label: p.id, zone: p.zone, style: p.style,
  };
}
for (const c of geo.controls) {
  trainer.controls[c.id] = { pos: [c.x, c.y, c.z], label: c.label, kind: c.kind, node: c.node };
}

// ---------- case: real-case case.glb + panel.json ----------
const casePanel = {
  source: 'apps/lab3d/game/assets/real-case/panel.json',
  glb: 'case.glb',
  frame: 'metres, Y-up',
  ports: {},
  controls: {},
  indicators: {},
};
for (const p of panel.ports) {
  casePanel.ports[p.id] = {
    pos: [p.x, p.y, p.z], normal: [0, 1, 0], label: p.label || p.id, net: p.net, zone: p.zone, style: p.style,
  };
}
for (const c of panel.controls) {
  casePanel.controls[c.id] = { pos: [c.x, c.y, c.z], label: c.label, kind: c.kind, node: c.node };
}
for (const i of panel.indicators) {
  casePanel.indicators[i.id] = {
    pos: [i.x, i.y, i.z], kind: i.kind, label: i.label, node: i.node,
    segments: i.segments ? Object.keys(i.segments) : [],
  };
}

// ---------- seats: panel.json DIP sockets ----------
const seats = {};
for (const s of panel.sockets) {
  seats[s.id] = {
    device: 'trainer',
    package: `DIP-${s.pins}`,
    pinCount: s.pins,
    pin1Mark: s.pin1,
    pos: [s.x, s.y, s.z],
    pitch: s.pitch,
    bodyWidth: s.bodyWidth,
    source: 'panel.json',
  };
}

// ---------- instruments ----------
function instrumentFromGlb(rel, station, overrides = {}) {
  const glb = glbJson(path.join(OLD, rel));
  const nodes = nodeRecords(glb);
  const controls = {};
  const terminals = {};
  let display = null;
  for (const n of nodes) {
    const ex = n.extras;
    if (ex.gameKey) controls[ex.gameKey] = { pos: n.t, label: ex.gameKey, node: n.name, source: 'glb-extras' };
    if (ex.socketKey) terminals[ex.socketKey] = { pos: n.t, label: ex.socketKey, node: n.name, source: 'glb-extras' };
    if (ex.lcd) display = { node: n.name, pos: n.t, widthCm: ex.widthCm, heightCm: ex.heightCm };
  }
  return { glb: overrides.glb || null, station, controls, terminals, display, ...overrides.extra };
}

const scope = instrumentFromGlb('instruments/GDS-1102A-U.glb', 'scope', { glb: 'instruments/scope.glb' });
const afg = instrumentFromGlb('instruments/AFG-2005.glb', 'afg', { glb: 'instruments/afg.glb' });

// PSU: terminals come from anchor extras matched to bore meshes.
const psuGlb = glbJson(path.join(OLD, 'classroom/INS_PSU.glb'));
const psuNodes = nodeRecords(psuGlb);
const meshByName = new Map(psuNodes.filter(n => n.mesh != null).map(n => [n.name, n]));
const psuTerminals = {};
for (const n of psuNodes) {
  const ex = n.extras;
  if (ex.source_mesh && ex.panel_label) {
    const bore = meshByName.get(ex.source_mesh);
    psuTerminals[ex.panel_label] = {
      pos: bore ? bore.t : n.t,
      label: ex.panel_label,
      node: n.name,
      outwardAxis: ex.outward_axis || '+Z',
      source: 'glb-extras',
    };
  }
}
// PSU controls: positions taken from GLB local meshes where present; the
// negative-output tactile key has no mesh in the source blend (missingMesh).
const psuByName = new Map(psuNodes.map(n => [n.name, n]));
const psuControls = {
  voltage: {
    pos: psuByName.get('Ribbed adjustment knob.009')?.t || null,
    label: '正电源电压', kind: 'dial', node: 'Ribbed adjustment knob.009', source: 'glb-extras',
  },
  psuOn: {
    pos: psuByName.get('Tactile key.042')?.t || null,
    label: '正电源输出', kind: 'button', node: 'Tactile key.042', source: 'glb-extras',
  },
  negativeVoltage: {
    pos: psuByName.get('Ribbed adjustment knob.008')?.t || null,
    label: '负电源电压', kind: 'dial', node: 'Ribbed adjustment knob.008', source: 'glb-inferred',
  },
  negOn: {
    pos: null, label: '负电源输出', kind: 'button', node: null,
    source: 'devices.js', missingMesh: true,
  },
};
const psuDisplayNode = psuByName.get('Tinted display window');
const psu = {
  glb: 'instruments/psu.glb', station: 'psu', controls: psuControls, terminals: psuTerminals,
  display: psuDisplayNode ? { node: psuDisplayNode.name, pos: psuDisplayNode.t } : null,
};

// DMM: knob gameKey from exported GLB; HOLD/REL from legacy devices.js.
const dmmGlb = glbJson(path.join(OUT, 'instruments/dmm.glb'));
const dmmNodes = nodeRecords(dmmGlb);
const dmmControls = {};
for (const n of dmmNodes) {
  if (n.extras.gameKey) dmmControls[n.extras.gameKey] = { pos: n.t, label: n.extras.gameKey, node: n.name, source: 'glb-extras' };
}
// DMM buttons: HOLD/RANGE/REL/Hz legend on Function button meshes.
const dmmBtn = name => dmmNodes.find(n => n.name === name);
Object.assign(dmmControls, {
  dmmHold: { pos: dmmBtn('Function button')?.t || null, label: '保持读数', kind: 'button', node: 'Function button', source: 'glb-extras' },
  dmmRange: { pos: dmmBtn('Function button.001')?.t || null, label: '量程切换', kind: 'button', node: 'Function button.001', source: 'glb-extras' },
  dmmRel: { pos: dmmBtn('Function button.002')?.t || null, label: '相对归零', kind: 'button', node: 'Function button.002', source: 'glb-extras' },
  dmmHz: { pos: dmmBtn('Function button.003')?.t || null, label: '频率档', kind: 'button', node: 'Function button.003', source: 'glb-extras' },
});
// DMM terminals: .002 = COM (black), .003 = VΩHz (red).
const cavity = name => dmmNodes.find(n => n.name === name);
const dmmTerminals = {
  red: { pos: cavity('Lead cavity.003')?.t || null, label: 'VΩHz', node: 'Lead cavity.003', source: 'glb-extras' },
  black: { pos: cavity('Lead cavity.002')?.t || null, label: 'COM', node: 'Lead cavity.002', source: 'glb-extras' },
};
const dmm = { glb: 'instruments/dmm.glb', station: 'dmm', controls: dmmControls, terminals: dmmTerminals, display: { node: 'LCD glass' } };

// Millivolt: legacy classroom GLB extras (analog needle + range knob + screen).
const mvGlb = glbJson(path.join(OLD, 'classroom/INS_AC_MILLIVOLT.glb'));
const mvNodes = nodeRecords(mvGlb);
const mvControls = {};
let mvDisplay = null;
const mvTerminals = {};
for (const n of mvNodes) {
  if (n.name.includes('knob.range')) mvControls.range = { pos: n.t, label: '量程旋钮', kind: 'dial', node: n.name, source: 'glb-extras' };
  if (n.name.includes('screen.main')) mvDisplay = { node: n.name, pos: n.t };
  if (n.name.includes('anchor.socket')) mvTerminals.socket = { pos: n.t, label: 'INPUT', node: n.name, source: 'glb-extras' };
  if (n.name.includes('control.needle')) mvControls.needle = { pos: n.t, label: '指针', kind: 'needle', node: n.name, source: 'glb-extras' };
}
const millivolt = { glb: 'instruments/millivolt.glb', station: 'millivolt', controls: mvControls, terminals: mvTerminals, display: mvDisplay };

// ---------- kits ----------
const kitsDir = path.join(OLD, 'real-case/kits');
const kitComps = readJson(path.join(REPO, 'art/props/tools/kit-components.json'));
const kits = {};
for (const f of fs.readdirSync(kitsDir).filter(f => f.endsWith('.json'))) {
  const j = readJson(path.join(kitsDir, f));
  const id = j.course;
  const nodes = {};
  for (const p of j.ports) {
    nodes[p.id] = { pos: [p.x, p.y, p.z], label: p.label, net: p.net };
  }
  const controls = {};
  for (const c of (j.controls || [])) {
    controls[c.id] = { pos: [c.x, c.y, c.z], label: c.label, kind: c.kind, node: c.node, ref: c.ref };
  }
  kits[id] = {
    title: j.title,
    glb: `kits/${f.replace('.json', '.glb')}`,
    nodes,
    controls,
    components: kitComps.components[id] || [],
    boardParts: kitComps.boardParts[id] || [],
    chip: j.chip ? { socket: j.chip.socket, label: j.chip.label, pins: j.chip.pins } : null,
  };
}

// ---------- chips (§6.5) ----------
const uA741 = kits['08']?.chip || {};
const chips = {
  uA741: {
    model: 'uA741',
    glb: 'chips/uA741.glb',
    silkscreen: 'µA741CN',
    notch: 'left',
    pin1Mark: 'left',
    package: 'DIP-8',
    pinCount: 8,
    pins: uA741.pins || [],
    initialSlot: 'tray',
    pos: [0, 0, 0],
    seat: uA741.socket || 'UQ',
  },
};

// ---------- leads (Wave 2: probes / banana leads / clips / BNC) ----------
const leadsMan = readJson(path.join(REPO, 'art/props/tools/leads-manifest.json'));
const leads = {};
for (const m of leadsMan) {
  leads[m.id] = {
    type: m.type,
    color: m.color,
    channel: m.channel || null,
    glb: m.glb,
    lengthHintMm: m.lengthHintMm,
    anchors: m.anchors,
  };
}

// ---------- boards (Wave 2: R2 standalone training boards) ----------
const boardsMan = readJson(path.join(REPO, 'art/props/tools/r2-manifest.json'));
const boards = {};
for (const m of boardsMan) {
  boards[m.id] = {
    glb: m.glb,
    sourceBlend: m.sourceBlend,
    anchors: m.anchors,
    objects: m.objects,
  };
}

// ---------- discrete (Wave 6: R/C/D/T 散件包，默认隐藏，按需 show) ----------
// 锚点取 chip.tray 左前方台面空位（Blender Z-up 米制）：避开 handout.slot [5.55,4.52]、
// psu.slot [5.88,4.26]、chip.clip [6.20,4.42]；坐标依据 anchors.json 台面布局平移。
const DISCRETE_PLACEMENT = {
  resistor:    { anchorId: 'chip.tray', pos: [5.34, 4.34, 0.7875] },
  capacitor:   { anchorId: 'chip.tray', pos: [5.46, 4.34, 0.7875] },
  diode:       { anchorId: 'chip.tray', pos: [5.34, 4.42, 0.7875] },
  transistor:  { anchorId: 'chip.tray', pos: [5.46, 4.42, 0.7875] },
};
const discreteMan = readJson(path.join(REPO, 'art/props/tools/discrete-manifest.json'));
const discrete = {};
for (const m of discreteMan) {
  const glbPath = path.join(OUT, m.glb);
  const glb = glbJson(glbPath);
  const stat = fs.statSync(glbPath);
  const placement = DISCRETE_PLACEMENT[m.type] ?? { anchorId: 'chip.tray', pos: [5.4, 4.38, 0.7875] };
  discrete[m.type] = {
    id: m.id,
    type: m.type,
    glb: m.glb,
    meshes: (glb.meshes || []).length,
    bytes: stat.size,
    visibleByDefault: false,
    placement: {
      anchorId: placement.anchorId,
      // Blender Z-up 米制绝对位置；加载器按 convertAnchorPos 换算 three Y-up。
      pos: placement.pos,
      note: '散件空位：芯片托盘左前方台面；默认隐藏，由模块 API showDiscrete(id) 按需显示。',
    },
    parts: glb.nodes.map(n => n.name),
  };
}

const props = {
  version: 1,
  units: 'm',
  trainer,
  case: casePanel,
  instruments: { scope, afg, psu, dmm, millivolt },
  kits,
  chips,
  seats,
  tools: { chipClip: { glb: 'tools/chip-clip.glb', kind: 'esd_ic_tweezer' } },
  trays: {
    sample: { glb: 'trays/sample-tray.glb' },
    rcSubstitution: { glb: 'trays/rc-substitution.glb' },
  },
  leads,
  boards,
  discrete,
};

fs.mkdirSync(OUT, { recursive: true });
fs.writeFileSync(path.join(OUT, 'props.json'), JSON.stringify(props, null, 2));
console.log('props.json written');
console.log(JSON.stringify({
  trainerPorts: Object.keys(trainer.ports).length,
  trainerControls: Object.keys(trainer.controls).length,
  casePorts: Object.keys(casePanel.ports).length,
  caseControls: Object.keys(casePanel.controls).length,
  caseIndicators: Object.keys(casePanel.indicators).length,
  seats: Object.keys(seats).length,
  kits: Object.keys(kits).map(k => [k, Object.keys(kits[k].nodes).length, Object.keys(kits[k].controls).length]),
  chips: Object.keys(chips).length,
  leads: Object.keys(leads).length,
  boards: Object.keys(boards).map(b => [b, boards[b].anchors.length]),
  discrete: Object.keys(discrete).map(d => [d, discrete[d].meshes, discrete[d].bytes]),
}, null, 2));
