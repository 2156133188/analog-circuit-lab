// Generate polyline stroke sets for the report sketch pads (viewBox units).
import fs from 'node:fs';
const out = process.argv[2]; const kind = process.argv[3];
const line = (a, b, step = 6) => { const n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / step)); return Array.from({ length: n + 1 }, (_, i) => [+(a[0] + (b[0] - a[0]) * i / n).toFixed(1), +(a[1] + (b[1] - a[1]) * i / n).toFixed(1)]); };
const rect = (x1, y1, x2, y2) => [line([x1, y1], [x2, y1]), line([x2, y1], [x2, y2]), line([x2, y2], [x1, y2]), line([x1, y2], [x1, y1])];
const circle = (cx, cy, r) => { const pts = []; for (let i = 0; i <= 28; i++) { const a = i / 28 * Math.PI * 2; pts.push([+(cx + r * Math.cos(a)).toFixed(1), +(cy + r * Math.sin(a)).toFixed(1)]); } return pts; };
let strokes = [];
if (kind === 'amp') {
  // Common-emitter amplifier schematic.
  strokes.push(line([120, 28], [400, 28]));                         // +VCC rail
  strokes.push(...rect(246, 46, 266, 96));                          // RC1
  strokes.push(line([256, 28], [256, 46]), line([256, 96], [256, 142])); // RC leads
  strokes.push(circle(256, 164, 24));                               // transistor
  strokes.push(line([236, 150], [236, 178]));                       // base bar
  strokes.push(line([196, 164], [236, 164]));                       // base lead
  strokes.push(line([236, 172], [272, 188]), line([272, 188], [272, 198])); // emitter
  strokes.push(...rect(262, 198, 282, 228));                        // RE
  strokes.push(line([272, 228], [272, 244]));                       // RE to ground rail
  strokes.push(line([100, 244], [420, 244]));                       // ground rail
  strokes.push(line([54, 164], [98, 164]));                         // us wire
  strokes.push(line([98, 150], [98, 178]), line([108, 150], [108, 178])); // C1
  strokes.push(line([108, 164], [196, 164]));
  strokes.push(line([256, 142], [318, 142]));                       // collector to C2
  strokes.push(line([318, 128], [318, 156]), line([328, 128], [328, 156])); // C2
  strokes.push(line([328, 142], [404, 142]));
  strokes.push(line([404, 142], [404, 162]), line([392, 162], [416, 162]));
  strokes.push(...rect(392, 162, 416, 208));                        // RL
  strokes.push(line([404, 208], [404, 244]));
  strokes.push(line([404, 244], [404, 244]), line([396, 244], [412, 244]), line([400, 248], [408, 248]));
  // ground symbols
  strokes.push(line([122, 244], [142, 244]), line([128, 249], [136, 249]));
  strokes.push(line([266, 244], [278, 244]), line([269, 249], [275, 249]));
  // input/output arrows
  strokes.push(line([30, 164], [54, 164]), line([44, 158], [54, 164]), line([44, 170], [54, 164]));
  strokes.push(line([404, 142], [432, 142]), line([422, 136], [432, 142]), line([422, 148], [432, 142]));
} else if (kind === 'diff') {
  // Lab 05 differential amplifier schematic (viewBox 508x340): two BJTs, Rc1/Rc2, tail current source.
  strokes.push(line([96, 30], [424, 30]));                          // +VCC rail
  strokes.push(...rect(180, 48, 202, 98));                          // Rc1
  strokes.push(...rect(306, 48, 328, 98));                          // Rc2
  strokes.push(line([191, 30], [191, 48]), line([191, 98], [191, 146])); // Q1 collector leads
  strokes.push(line([317, 30], [317, 48]), line([317, 98], [317, 146])); // Q2 collector leads
  strokes.push(circle(191, 172, 24)); strokes.push(circle(317, 172, 24)); // Q1/Q2
  strokes.push(line([173, 157], [173, 187]), line([118, 172], [173, 172])); // Q1 base
  strokes.push(line([335, 157], [335, 187]), line([390, 172], [335, 172])); // Q2 base
  strokes.push(line([173, 181], [205, 195]), line([205, 195], [205, 220])); // Q1 emitter
  strokes.push(line([335, 181], [303, 195]), line([303, 195], [303, 220])); // Q2 emitter
  strokes.push(line([205, 220], [303, 220]), line([254, 220], [254, 234])); // emitter coupling
  strokes.push(circle(254, 251, 17));                               // tail current source
  strokes.push(line([254, 268], [254, 288]), line([218, 288], [290, 288])); // tail to ground
  strokes.push(line([236, 294], [272, 294]), line([246, 300], [262, 300])); // ground symbol
  strokes.push(line([191, 128], [124, 128]), line([92, 112], [100, 112]), line([92, 144], [100, 144])); // Uo1 tap
  strokes.push(line([317, 128], [366, 128]), line([382, 112], [390, 112]), line([382, 144], [390, 144])); // Uo2 tap
  strokes.push(line([80, 172], [118, 172]), circle(76, 172, 4));     // input A
  strokes.push(line([390, 172], [428, 172]), circle(432, 172, 4));   // input B
  strokes.push(line([36, 128], [68, 128]));                         // Uo1 terminal
  strokes.push(line([392, 128], [424, 128]));                       // Uo2 terminal
} else if (kind === 'wave') {
  // Fig 2-1 pad viewBox 232x169: ui axes origin (24,43.5), uo axes origin (24,131.5). ui small, uo larger and inverted.
  const sine = (x0, x1, y0, amp, sign, cycles, n = 90) => Array.from({ length: n + 1 }, (_, i) => { const t = i / n; return [+(x0 + (x1 - x0) * t).toFixed(1), +(y0 + sign * amp * Math.sin(t * cycles * Math.PI * 2)).toFixed(1)]; });
  strokes.push(sine(30, 205, 43.5, 13, -1, 1));   // ui: starts positive
  strokes.push(sine(30, 205, 131.5, 27, 1, 1));   // uo: inverted, larger
}
fs.writeFileSync(out, JSON.stringify(kind === 'amp' || kind === 'diff' ? { page: 0, field: '2', strokes } : { page: 1, field: '0', strokes }));
console.log('strokes', strokes.length);