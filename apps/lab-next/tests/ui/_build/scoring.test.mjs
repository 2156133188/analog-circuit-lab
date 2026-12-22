// apps/lab-next/tests/ui/scoring.test.ts
import { test } from "node:test";
import assert from "node:assert/strict";

// apps/lab-next/src/course/_helpers.ts
function emptyLabSnapshot() {
  return {
    psu: { posOn: false, negOn: false, posVoltage: null, negVoltage: null },
    afg: { on: false, outputOn: false, freqHz: null, vpp: null, offset: null },
    leads: { ch1Tip: null, ch1Gnd: null, ch2Tip: null, ch2Gnd: null, dmmRed: null, dmmBlack: null, all: [] },
    trainer: { switches: {} },
    chip: { phase: "tray", state: null, seatId: "UQ", chipId: null, rotationDeg: 0 },
    sim: null
  };
}
function docUrls(id) {
  return {
    indexUrl: `assets/docs/${id}/index.json`,
    handoutUrl: `assets/docs/${id}/handout-digital.html`,
    reportPrintUrl: `assets/docs/${id}/report-print.html`,
    reportPages: [`assets/docs/${id}/report-1.svg`, `assets/docs/${id}/report-2.svg`]
  };
}
function num(key, ref, rel, unit, note, extra) {
  return { input: "number", key, unit, ref, tolerance: { ref, rel, ...extra ?? {} }, note };
}
function band(key, min, max, unit, note) {
  return { input: "number", key, unit, ref: (min + max) / 2, tolerance: { ref: (min + max) / 2, rel: 0, min, max }, note };
}
function gateVbe(key, pair, role, unit, note) {
  return { input: "number", key, unit, ref: 0, tolerance: { ref: 0, rel: 0, gate: "vbe", pair, role }, note };
}
function gateRail(key, unit, note) {
  return { input: "number", key, unit, ref: 0, tolerance: { ref: 0, rel: 0, gate: "rail" }, note };
}
function text(key) {
  return { input: "text", key, tolerance: null };
}
function fixed(label) {
  return { fixed: label };
}
function getState(ctx, path) {
  return path.split(".").reduce((acc, part) => {
    if (acc && typeof acc === "object") return acc[part];
    return void 0;
  }, ctx.state);
}
function reportFilled(ctx, key) {
  const v = ctx.report[key];
  if (v === null || v === void 0) return false;
  if (typeof v === "number") return Number.isFinite(v);
  return String(v).trim().length > 0;
}
function withinTolerance(value, ref, rel) {
  if (!Number.isFinite(value) || !Number.isFinite(ref)) return false;
  const abs = Math.abs(value - ref);
  return abs <= Math.max(1e-3, rel * Math.abs(ref));
}
function labSnapshot(ctx) {
  return ctx.lab ?? emptyLabSnapshot();
}
function railOn(ctx, rail) {
  const lab = labSnapshot(ctx);
  return rail === "pos" ? lab.psu.posOn === true : lab.psu.negOn === true;
}
function afgOff(ctx) {
  const lab = labSnapshot(ctx);
  return lab.afg.outputOn !== true && lab.afg.on !== true;
}
function afgOn(ctx) {
  return !afgOff(ctx);
}
function switchOn(ctx, key) {
  const v = labSnapshot(ctx).trainer.switches[key];
  return v === true || v === "on" || v === "1";
}
function chipSeated(ctx) {
  const chip = labSnapshot(ctx).chip;
  return chip.phase === "seated" && chip.state === "seated";
}

// apps/lab-next/src/course/01.ts
var FREQ_ROWS = [
  { f: 100, periodUs: 1e4, vpp: 0.566, vrms: 0.2, vrmsRel: 0.15 },
  { f: 1e3, periodUs: 1e3, vpp: 2.263, vrms: 0.8, vrmsRel: 0.015 },
  // Lane 2 黄金 0.800 Vrms ±0.015
  { f: 1e4, periodUs: 100, vpp: 1, vrms: 0.354, vrmsRel: 0.15 },
  { f: 5e4, periodUs: 20, vpp: 3, vrms: 1.061, vrmsRel: 0.15 }
];
var DEVICE_ROWS = [
  { id: "ab", label: "A / B", isDiode: true },
  { id: "12", label: "1 / 2", isDiode: false },
  { id: "13", label: "1 / 3", isDiode: false },
  { id: "23", label: "2 / 3", isDiode: false }
];
var guide = [
  {
    id: "01:handout",
    title: "\u9605\u8BFB\u5B9E\u9A8C\u8BB2\u4E49",
    instruction: "\u6253\u5F00\u5B9E\u9A8C\u8BB2\u4E49\uFF0C\u786E\u8BA4\u672C\u8BFE\u56DB\u4E2A\u9891\u70B9\u3001\u4FE1\u53F7\u5E45\u503C\u53E3\u5F84\uFF08Vpp/Vrms\uFF09\u4E0E\u5668\u4EF6\u6D4B\u91CF\u5BF9\u8C61\u3002",
    why: "\u5148\u5F04\u6E05\u5404\u4EEA\u8868\u6D4B\u70B9\u3001\u516C\u5171\u5730\u4E0E\u91CF\u7A0B\u9009\u62E9\uFF0C\u907F\u514D\u4E0A\u7535\u540E\u53CD\u590D\u62C6\u7EBF\u3001\u63A5\u9519\u6863\u4F4D\u3002",
    observe: "\u5728\u8BB2\u4E49\u4E0E\u62A5\u544A\u4E2D\u627E\u5230\u8868 1 \u56DB\u884C\u4E0E\u8868 2 \u56DB\u884C\u7EC4\u5408\u3002",
    target: { kind: "document", id: "handout" },
    // TODO(Lane 3): handoutOpened 状态字段落地后接入
    done: (ctx) => ctx.state?.handoutOpened === true
  },
  {
    id: "01:parallel-wire",
    title: "\u4FE1\u53F7\u6E90\u3001\u793A\u6CE2\u5668\u3001\u6BEB\u4F0F\u8868\u5E76\u8054\u5230\u540C\u4E00\u4FE1\u53F7\u4E0E\u516C\u5171\u5730",
    instruction: "\u4FE1\u53F7\u6E90\u63A2\u5934\u63A5 SIG\u3001\u5730\u5939\u63A5 GND.1\uFF1BCH1 \u63A2\u5934\u63A5\u5E76\u8054\u5C0F\u5B54\u3001\u5730\u5939\u63A5 GND.2\uFF1B\u6BEB\u4F0F\u8868\u6D4B\u91CF\u5939\u63A5\u5E76\u8054\u5C0F\u5B54\u3001\u5730\u5939\u63A5 GND.3\u3002\u4E09\u8868\u4FE1\u53F7\u7AEF\u540C\u4E3A in\uFF0C\u5730\u5939\u540C\u4E3A gnd\u3002",
    why: "\u540C\u4E00\u4FE1\u53F7\u591A\u70B9\u6D4B\u91CF\u5FC5\u987B\u5171\u5730\uFF0C\u5426\u5219\u6CE2\u5F62\u57FA\u51C6\u4E0D\u4E00\u81F4\uFF0C\u8BFB\u6570\u5931\u53BB\u53EF\u6BD4\u6027\uFF1B\u4E0D\u5F97\u628A\u4E24\u4E2A\u88AB\u6D4B\u70B9\u77ED\u63A5\u3002",
    observe: "\u4E09\u6839\u4FE1\u53F7\u7EBF\u4FE1\u53F7\u7AEF\u5E76\u63A5\u5728\u540C\u4E00\u63A5\u70B9\uFF0C\u4E09\u6839\u5730\u7EBF\u5E76\u63A5\u5728\u516C\u5171\u5730\uFF1B\u4EFB\u4E00\u4EEA\u8868\u5730\u5939\u63A5\u5230\u975E gnd \u8282\u70B9\u5E94\u89E6\u53D1\u6545\u969C\u3002",
    target: { kind: "port", device: "afg", id: "KIT.SIG", label: "SIG \u4FE1\u53F7\u7AEF" },
    // T5-SOP-04：读 ctx.lab 快照判定接线（ch1Tip/dmmRed 已连）；gen/meter 表笔端点快照未暴露，回退旧 state 键。
    // TODO(Lane 6)：props 端子 ID 对齐后，按端点 device/terminal 判定对端目标器件。
    done: (ctx) => {
      const lab = labSnapshot(ctx);
      const genTip = getState(ctx, "leads.genTip");
      const meterTip = getState(ctx, "leads.meterTip");
      return Boolean(lab.leads.ch1Tip && (lab.leads.dmmRed || meterTip) && genTip);
    }
  },
  {
    id: "01:set-signal",
    title: "\u8BBE\u7F6E\u6B63\u5F26\u6CE2\u5E76\u9010\u9891\u70B9\u590D\u6838\u6CE2\u5F62",
    instruction: "FUNC \u9009\u6B63\u5F26\uFF0COFST \u7F6E 0\uFF1B\u6309\u8868\u9010\u884C\u8BBE\u7F6E\u9891\u7387\u4E0E\u5E45\u503C\uFF08\u89C1\u8868 1 \u5404\u884C\uFF09\uFF0C\u6253\u5F00 MAIN \u8F93\u51FA\uFF1B\u793A\u6CE2\u5668 AUTO \u540E\u5FAE\u8C03\uFF0C\u4FDD\u8BC1 1~8 \u4E2A\u5468\u671F\u3001\u5CF0\u5CF0\u5360 1.8~7.6 \u683C\u3001\u4E0D\u51FA\u5C4F\u3002",
    why: "\u5148\u5B9A\u6CE2\u5F62/\u9891\u7387/\u5E45\u503C\u518D\u52A0\u5230\u88AB\u6D4B\u677F\uFF1B\u504F\u79FB\u4E3A 0 \u4FDD\u8BC1\u4FE1\u53F7\u5BF9\u79F0\u3002",
    observe: "\u9891\u7387\u4E0E\u8BBE\u5B9A\u504F\u5DEE \u22640.2%\uFF081 kHz \u6863 \u22642 Hz\uFF09\uFF1B\u6CE2\u5F62\u5B8C\u6574\u53EF\u8BFB\u3001\u4E0A\u4E0B\u9650\u5728 \xB14 \u683C\u5185\u3002",
    target: { kind: "device", device: "scope", id: "scope" },
    done: (ctx) => FREQ_ROWS.every((r) => reportFilled(ctx, `f_${r.f}`) && reportFilled(ctx, `vpp_${r.f}`))
  },
  {
    id: "01:read-scope",
    title: "\u8BFB\u793A\u6CE2\u5668\u9891\u7387\u3001\u5468\u671F\u3001Vpp\u3001Vrms \u8BB0\u5165\u8868 1",
    instruction: "\u4ECE CH1 \u8BFB\u53D6\u5B9E\u6D4B\u9891\u7387\u3001\u5468\u671F\uFF08\u03BCs = 1e6/f\uFF09\u3001\u5CF0\u5CF0\u503C Vpp \u4E0E\u6709\u6548\u503C Vrms\uFF0C\u8BB0\u5165\u8868 1 \u5BF9\u5E94\u884C\u3002",
    why: "\u5EFA\u7ACB\u5CF0\u5CF0\u503C\u4E0E\u6709\u6548\u503C\u7684\u6362\u7B97\u4E0E\u5B9E\u6D4B\u5BF9\u7167\uFF1A\u6B63\u5F26 Vrms \u2248 0.3536\xB7Vpp\u3002",
    observe: "Vrms \u4E0E Vpp \u6EE1\u8DB3\u6B63\u5F26\u6362\u7B97\u5173\u7CFB\uFF1Bvpp>0\u3001\u65E0 fault\u3002",
    target: { kind: "reportField", id: "t1-signal" },
    hint: "\u5468\u671F\u5355\u4F4D \u03BCs\uFF1B\u5E45\u503C\u5355\u4F4D Vpp\uFF0C\u6709\u6548\u503C\u5355\u4F4D V\u3002",
    done: (ctx) => FREQ_ROWS.every((r) => ["f", "period", "vpp", "vrms"].every((k) => reportFilled(ctx, `${k}_${r.f}`)))
  },
  {
    id: "01:meter-read",
    title: "\u9009\u6BEB\u4F0F\u8868\u91CF\u7A0B\u5E76\u8BFB\u6709\u6548\u503C",
    instruction: "\u4ECE\u5927\u91CF\u7A0B\u5F80\u4E0B\u9009\uFF0C\u4F7F\u6307\u9488\u843D\u5728\u6EE1\u5EA6 1/3~2/3\uFF1B\u8BB0\u5F55\u6240\u9009\u91CF\u7A0B\u4E0E\u8BFB\u6570\uFF0C\u4E0E CH1 Vrms \u5BF9\u7167\u3002",
    why: "\u91CF\u7A0B\u8FC7\u5927\u8BFB\u6570\u504F\u949D\u3001\u8FC7\u5C0F\u6253\u8868\uFF1B\u6307\u9488\u5728\u4E2D\u6BB5\u7CBE\u5EA6\u6700\u9AD8\u3002",
    observe: "\u8BFB\u6570\u6709\u9650\u4E14 >0\uFF0C\u843D\u5728 (0.19\xB7\u91CF\u7A0B, \u91CF\u7A0B) \u5185\uFF1B\u4E0E CH1 Vrms \u540C\u91CF\u7EA7\u3002",
    target: { kind: "device", device: "millivolt", id: "millivolt" },
    done: (ctx) => FREQ_ROWS.every((r) => reportFilled(ctx, `mrange_${r.f}`) && reportFilled(ctx, `mreading_${r.f}`))
  },
  {
    id: "01:diode-check",
    title: "\u5173\u95ED\u4FE1\u53F7\u6E90\uFF0C\u4E07\u7528\u8868\u4E8C\u6781\u7BA1\u6863\u6D4B\u91CF\u5668\u4EF6\u6B63\u53CD\u5411",
    instruction: "\u5148\u6309 OUTPUT \u5173\u95ED MAIN \u8F93\u51FA\uFF1B\u4E07\u7528\u8868\u5207 DIODE\u3001\u5173\u95ED HOLD/REL\u3002\u4F9D\u6B21\u6D4B A/B \u4E0E 1/2\u30011/3\u30012/3 \u7EC4\u5408\uFF1A\u7EA2\u8868\u7B14\u63A5\u4E00\u7AEF\u3001\u9ED1\u8868\u7B14\u63A5\u53E6\u4E00\u7AEF\u8BFB\u6570\uFF0C\u518D\u4EA4\u6362\u8868\u7B14\u8BFB\u6570\u3002",
    why: "\u4E8C\u6781\u7BA1\u6863\u4EE5\u5C0F\u6052\u6D41\u6B63\u5411\u6D4B PN \u7ED3\u538B\u964D\uFF1B\u5668\u4EF6\u6D4B\u91CF\u5FC5\u987B\u5728\u65E0\u5916\u52A0\u4EA4\u6D41\u4E0B\u8FDB\u884C\uFF0C\u5E26\u7535\u6D4B\u91CF\u4F1A\u88AB\u62E6\u622A\u3002",
    observe: "\u4E8C\u6781\u7BA1\u6B63\u5411\u5BFC\u901A\u8BFB\u6570\u7EA6 0.4~0.9 V\uFF08Lane 2 \u9EC4\u91D1\uFF1A1N4007 \u6B63\u5411 0.652 V\uFF09\uFF0C\u53CD\u5411\u622A\u6B62\u663E\u793A OL\uFF1B\u4E24\u6B21\u90FD OL \u6216\u90FD\u5BFC\u901A\u9700\u590D\u67E5\u63A5\u89E6\u3002\u4E09\u6781\u7BA1 VT1 \u4E3A\u6D6E\u7F6E\u6837\u7BA1\u3001\u65E0\u57FA\u6781\u504F\u7F6E\u7F51\u7EDC\uFF0C\u4E8C\u6781\u7BA1\u6863\u8BFB\u6570\u4EC5\u4F5C\u7BA1\u811A\u6781\u6027\u6F14\u793A\uFF0C\u4E0D\u636E\u4EE5\u63A8\u589E\u76CA/\u03B2\uFF1Bsim \u53C2\u8003 2 \u811A\u4E3A\u57FA\u6781\uFF1A2\u21921 0.678 V\u30012\u21923 0.668 V\uFF0C\u53CD\u5411 OL\u3002",
    target: { kind: "device", device: "dmm", id: "dmm" },
    hint: "\u636E NPN \u89C4\u5F8B\u5B9A\u4F4D B/E/C\uFF1A\u57FA\u6781\u5BF9\u53E6\u5916\u4E24\u811A\u5747\u5448\u6B63\u5411 PN \u7ED3\uFF1B\u6837\u7BA1\u653E\u5927\u7279\u6027\u672A\u5EFA\u6A21\u3002",
    // T5-SOP-04：器件测量前必须关闭信号源 MAIN（ctx.lab.afg.outputOn !== true）；缺字段按未满足。
    done: (ctx) => afgOff(ctx) && DEVICE_ROWS.every((r) => reportFilled(ctx, `fwd_${r.id}`) && reportFilled(ctx, `rev_${r.id}`))
  },
  {
    id: "01:report",
    title: "\u586B\u5199\u5B9E\u9A8C\u8BB0\u5F55\u8868",
    instruction: "\u628A\u9891\u7387\u3001\u5468\u671F\u3001Vpp\u3001Vrms\u3001\u6BEB\u4F0F\u8868\u91CF\u7A0B\u4E0E\u8BFB\u6570\u3001\u5668\u4EF6\u6B63\u53CD\u5411\u8BFB\u6570\u53CA\u5224\u5B9A\u7ED3\u8BBA\u5199\u5165\u8BB0\u5F55\u8868\uFF0C\u5B8C\u6210\u9884\u4E60\u4E0E\u8BFE\u540E\u9898\u3002",
    why: "\u5B8C\u6574\u8BB0\u5F55\u662F\u8BFE\u540E\u5206\u6790\u4E0E\u590D\u6838\u7684\u4F9D\u636E\uFF1B\u6570\u636E\u8981\u6765\u81EA\u771F\u5B9E\u4EFF\u771F\u8BFB\u6570\u3002",
    observe: "\u8868 1\u3001\u8868 2 \u65E0\u7A7A\u7F3A\uFF0C\u5355\u4F4D\u4E0E\u91CF\u7A0B\u6807\u6CE8\u6E05\u695A\u3002",
    target: { kind: "reportField", id: "report" },
    done: (ctx) => FREQ_ROWS.every((r) => ["f", "period", "vpp", "vrms", "mrange", "mreading"].every((k) => reportFilled(ctx, `${k}_${r.f}`))) && DEVICE_ROWS.every((r) => ["fwd", "rev"].every((k) => reportFilled(ctx, `${k}_${r.id}`)))
  }
];
var spec = {
  meta: {
    id: "01",
    title: "\u5E38\u7528\u7535\u5B50\u4EEA\u5668\u7684\u4F7F\u7528",
    titleShort: "\u4EEA\u5668\u4F7F\u7528",
    subtitle: "\u4FE1\u53F7\u6E90\u3001\u793A\u6CE2\u5668\u3001\u6BEB\u4F0F\u8868\u4E0E\u4E07\u7528\u8868\u7684\u6807\u51C6\u63A5\u7EBF\u3001\u91CF\u7A0B\u9009\u62E9\u4E0E\u8BFB\u6570\u65B9\u6CD5",
    objectives: [
      "\u638C\u63E1\u51FD\u6570\u4FE1\u53F7\u6E90\u3001\u53CC\u901A\u9053\u793A\u6CE2\u5668\u3001\u4EA4\u6D41\u6BEB\u4F0F\u8868\u3001\u4E07\u7528\u8868\u7684\u9762\u677F\u4E0E\u63A5\u7EBF",
      "\u5B66\u4F1A\u7528\u793A\u6CE2\u5668\u6D4B\u91CF\u5468\u671F\u3001\u5CF0\u5CF0\u503C\uFF0C\u7528\u6BEB\u4F0F\u8868\u8BFB\u6709\u6548\u503C\u5E76\u4E92\u76F8\u6362\u7B97",
      "\u80FD\u7528\u4E8C\u6781\u7BA1\u6863\u5224\u522B\u4E8C\u6781\u7BA1\u6B63\u53CD\u5411\u4E0E\u4E09\u6781\u7BA1\u5F15\u811A\u7EC4\u5408"
    ],
    instruments: ["AFG-2005 \u51FD\u6570\u53D1\u751F\u5668", "GDS-1102A-U \u53CC\u901A\u9053\u793A\u6CE2\u5668", "\u4EA4\u6D41\u6BEB\u4F0F\u8868", "UT61E+ \u6570\u5B57\u4E07\u7528\u8868"],
    durationMin: 45,
    accent: "#3d8b8b"
  },
  tasks: [
    { id: "01:t1", text: "\u4FE1\u53F7\u6E90\u63A2\u5934\u63A5 SIG\uFF0C\u5730\u5939\u63A5 COM\uFF1B\u793A\u6CE2\u5668\u548C\u6BEB\u4F0F\u8868\u5E76\u8054\u5230\u540C\u4E00\u4FE1\u53F7\u548C\u516C\u5171\u5730\u3002", measure: "\u4E09\u673A\u5171\u5730\u3001\u4FE1\u53F7\u7AEF\u5E76\u63A5" },
    { id: "01:t2", text: "\u6309\u8868 1 \u56DB\u4E2A\u9891\u70B9\u53CA\u5BF9\u5E94\u5E45\u503C\uFF0C\u8BB0\u5F55\u9891\u7387\u3001\u5468\u671F\u3001\u5CF0\u5CF0\u503C\u3001\u6709\u6548\u503C\u4E0E\u6BEB\u4F0F\u8868\u91CF\u7A0B\u8BFB\u6570\u3002", measure: "\u8868 1 \u56DB\u884C\u6570\u636E\u9F50\u5168" },
    { id: "01:t3", text: "\u5173\u95ED\u4FE1\u53F7\u6E90\u540E\u5207\u4E8C\u6781\u7BA1\u6863\uFF0C\u6BD4\u8F83 A/B \u4E0E 1/2/3 \u5404\u7EC4\u5408\u7684\u6B63\u53CD\u5411\u8BFB\u6570\u5E76\u5224\u5B9A\u5F15\u811A\u3002", measure: "\u8868 2 \u56DB\u884C\u6570\u636E\u9F50\u5168" }
  ],
  report: {
    tables: [
      {
        id: "t1-signal",
        title: "\u4FE1\u53F7\u6D4B\u91CF",
        columns: ["\u8BBE\u5B9A\u9891\u7387 Hz", "\u5B9E\u6D4B\u9891\u7387 Hz", "\u5468\u671F \u03BCs", "CH1 Vpp", "CH1 Vrms", "\u6BEB\u4F0F\u8868\u91CF\u7A0B V", "\u6BEB\u4F0F\u8868\u8BFB\u6570 V"],
        rows: FREQ_ROWS.map((r) => ({
          id: `row-${r.f}`,
          label: `${r.f} Hz`,
          cells: [
            fixed(String(r.f)),
            num(`f_${r.f}`, r.f, 2e-3, "Hz", "\u9891\u7387\u4E0E\u8BBE\u5B9A\u504F\u5DEE \u22640.2%\uFF081k \u6863 \u22642 Hz\uFF09"),
            num(`period_${r.f}`, r.periodUs, 0.1, "\u03BCs", "\u5468\u671F = 1/\u9891\u7387\uFF0C\u6309 \u03BCs \u8BB0\u5F55"),
            num(`vpp_${r.f}`, r.vpp, 0.15, "Vpp", "\u793A\u6CE2\u5668\u5CF0\u5CF0\u503C"),
            num(`vrms_${r.f}`, r.vrms, r.vrmsRel, "V", "\u6B63\u5F26\u6709\u6548\u503C \u22480.3536\xB7Vpp\uFF1B1000 Hz \u884C\u4E3A Lane 2 \u9EC4\u91D1 0.800 Vrms"),
            text(`mrange_${r.f}`),
            text(`mreading_${r.f}`)
          ]
        }))
      },
      {
        id: "t2-device",
        title: "\u5668\u4EF6\u6D4B\u91CF",
        columns: ["\u7EA2 / \u9ED1\u8868\u7B14", "\u6309\u987A\u5E8F V / OL", "\u4EA4\u6362\u8868\u7B14 V / OL"],
        rows: DEVICE_ROWS.map((r) => ({
          id: `row-${r.id}`,
          label: r.label,
          cells: [
            fixed(r.label),
            r.isDiode ? band(`fwd_${r.id}`, 0.4, 0.9, "V", "\u4E8C\u6781\u7BA1\u6B63\u5411\u5BFC\u901A\u533A\u95F4 0.4\u20130.9 V\uFF08\u9EC4\u91D1 0.652 V\uFF09") : text(`fwd_${r.id}`),
            text(`rev_${r.id}`)
          ]
        }))
      }
    ],
    // 01 特殊映射（report-2.svg 页下标 1）：
    //  - `g/r/c` 键：表 g、行 r、列 c，沿用旧 original-documents.js 字段下标；
    //  - `cell:<语义键>` 键：旧指南行/列布局与新模型不一致，按语义键直映字段下标。
    guideFields: {
      "0/0/1": 4,
      "0/0/2": 3,
      "0/0/3": 5,
      "0/0/4": 6,
      "0/0/5": 1,
      "0/0/6": 2,
      "0/1/1": 11,
      "0/1/2": 10,
      "0/1/3": 12,
      "0/1/4": 13,
      "0/1/5": 8,
      "0/1/6": 9,
      "0/2/1": 18,
      "0/2/2": 17,
      "0/2/3": 19,
      "0/2/4": 20,
      "0/2/5": 15,
      "0/2/6": 16,
      "0/3/1": 25,
      "0/3/2": 24,
      "0/3/3": 26,
      "0/3/4": 27,
      "0/3/5": 22,
      "0/3/6": 23,
      "cell:fwd_ab": 28,
      "cell:rev_ab": 30,
      "cell:fwd_12": 31,
      "cell:rev_12": 32,
      "cell:fwd_13": 29,
      "cell:rev_13": 33,
      "cell:fwd_23": 34,
      "cell:rev_23": 35
    }
  },
  guide,
  autoDemo: [
    {
      id: "01:demo-1",
      title: "\u6253\u5F00\u8BB2\u4E49",
      narration: "\u5148\u9605\u8BFB\u5B9E\u9A8C\u8BB2\u4E49\uFF0C\u8BA4\u8BC6\u5404\u4EEA\u5668\u6D4B\u70B9\u3001\u91CF\u7A0B\u4E0E\u8BB0\u5F55\u8868\u3002",
      apply: (draft) => {
        draft.handoutOpened = true;
      }
    },
    {
      id: "01:demo-2",
      title: "\u5E76\u8054\u63A5\u7EBF\u5E76\u8BBE\u7F6E\u4FE1\u53F7",
      narration: "\u4FE1\u53F7\u6E90\u3001CH1\u3001\u6BEB\u4F0F\u8868\u5E76\u63A5\u5230\u540C\u4E00 SIG \u4E0E\u516C\u5171\u5730\uFF1B\u6B63\u5F26\u6CE2\u3001OFST 0\uFF0C\u5148\u4EE5 1000 Hz\u30012.263 Vpp \u8D77\u8C03\u3002",
      apply: (draft) => {
        draft.afg = { wave: "sine", freqHz: 1e3, ampVpp: 2.263, offsetV: 0, output: true };
        draft.scope = { ch1: { enabled: true }, ch2: { enabled: false }, running: true };
      }
    },
    {
      id: "01:demo-3",
      title: "\u9010\u9891\u70B9\u8BB0\u5F55",
      narration: "\u4F9D\u6B21\u6539\u53D8\u9891\u7387\u5230 100\u30011000\u300110000\u300150000 Hz\uFF0C\u6309 AUTO \u7A33\u5B9A\u6CE2\u5F62\uFF0C\u8BB0\u5F55\u5468\u671F\u3001Vpp\u3001Vrms \u4E0E\u6BEB\u4F0F\u8868\u8BFB\u6570\u3002",
      apply: (draft) => {
        draft.afg = { ...draft.afg, freqHz: 100 };
      },
      waitMs: 800
    },
    {
      id: "01:demo-4",
      title: "\u5668\u4EF6\u6B63\u53CD\u5411\u5224\u522B",
      narration: "\u5173\u95ED MAIN \u8F93\u51FA\uFF0C\u4E07\u7528\u8868\u5207\u4E8C\u6781\u7BA1\u6863\uFF0C\u4F9D\u6B21\u6D4B\u91CF A/B \u4E0E 1/2\u30011/3\u30012/3 \u7EC4\u5408\u5E76\u8BB0\u5F55\u3002",
      apply: (draft) => {
        draft.afg = { ...draft.afg, output: false };
        draft.dmm = { mode: "diode" };
      }
    }
  ],
  documents: docUrls("01")
};
var __default = spec;

// apps/lab-next/src/course/02.ts
var AMP_ROWS = [30, 50, 70];
var RC_ROWS = [
  { id: "2.4/2.4", label: "2.4 / 2.4", ui: 21.4, uo: 0.2197, gain: 10.25 },
  { id: "2.4/5.1", label: "2.4 / 5.1", ui: 21.4, uo: 0.298, gain: 13.93 },
  { id: "1.2/5.1", label: "1.2 / 5.1", ui: 21.6, uo: 0.1791, gain: 8.31 },
  { id: "1.2/2.4", label: "1.2 / 2.4", ui: 21.6, uo: 0.1477, gain: 6.84 }
];
var RES_ROWS = [
  { id: "rin", label: "\u8F93\u5165\u7535\u963B", resRef: 7.48 },
  { id: "rout", label: "\u8F93\u51FA\u7535\u963B", resRef: 2.37 }
];
var guide2 = [
  {
    id: "02:handout",
    title: "\u9605\u8BFB\u5B9E\u9A8C\u8BB2\u4E49",
    instruction: "\u6253\u5F00\u8BB2\u4E49\uFF0C\u5BF9\u7167\u5355\u7EA7\u5171\u5C04\u653E\u5927\u7535\u8DEF\u539F\u7406\u56FE\uFF0C\u8BA4\u8BC6\u5355\u7BA1\u533A VCC\u3001\u5730\u3001\u4FE1\u53F7\u8F93\u5165\u3001Ui\u3001B/C/E\u3001Uo \u5404\u6D4B\u70B9\u3002",
    why: "\u5148\u5F04\u6E05\u504F\u7F6E\u56DE\u8DEF\u4E0E\u4FE1\u53F7\u901A\u8DEF\uFF0C\u518D\u4E0A\u7535\u6D4B\u91CF\uFF0C\u907F\u514D\u628A\u8868\u7B14\u63A5\u5230\u7535\u6E90\u7AEF\u3002",
    observe: "\u5728\u677F\u4E0A\u627E\u5230 V\u2081 \u7684\u57FA\u6781 B\u3001\u96C6\u7535\u6781 C\u3001\u53D1\u5C04\u6781 E \u4E0E\u8F93\u51FA Uo\u3002",
    target: { kind: "document", id: "handout" },
    // TODO(Lane 3): handoutOpened 状态字段落地后接入
    done: (ctx) => ctx.state?.handoutOpened === true
  },
  {
    id: "02:dc-power",
    title: "\u63A5\u597D\u76F4\u6D41\u4F9B\u7535",
    instruction: "\u7535\u6E90\u6B63\u7AEF\u63A5 +12 V\uFF08VCC\uFF09\uFF0C\u56DE\u8DEF\u7AEF\u63A5 0 V\uFF08GND\uFF09\uFF1B\u786E\u8BA4\u63A5\u7EBF\u540E\u518D\u5408\u4E0A\u7535\u6E90\u3002",
    why: "\u5171\u5C04\u653E\u5927\u5148\u5EFA\u7ACB\u9759\u6001\u5DE5\u4F5C\u70B9\uFF0C\u4FE1\u53F7\u56DE\u8DEF\u624D\u80FD\u6B63\u5E38\u653E\u5927\u3002",
    observe: "\u6B63\u7535\u6E90\u8F68\u6709\u6548\u4E0A\u7535\uFF0C\u8D1F\u7535\u6E90\u8F68\u672C\u5B9E\u9A8C\u4E0D\u7528\u63A5\u3002",
    target: { kind: "device", device: "psu", id: "psu" },
    // T5-SOP-04：正轨使能（ctx.lab.psu.posOn）；02 为单正电源，负轨不参与。字段缺失按未满足。
    done: (ctx) => railOn(ctx, "pos")
  },
  {
    id: "02:q-point",
    title: "\u5173\u95ED\u4FE1\u53F7\u6E90\u8F93\u51FA\uFF0C\u4E07\u7528\u8868\u6D4B\u9759\u6001\u5DE5\u4F5C\u70B9\u5E76\u8C03 RP\u2081",
    instruction: "\u5148\u6309 OUTPUT \u5173\u95ED MAIN\uFF1B\u4E07\u7528\u8868\u9ED1\u8868\u7B14\u63A5 GND\uFF0C\u7EA2\u8868\u7B14\u4F9D\u6B21\u6D4B B\u3001C\u3001E \u5BF9\u5730\u7535\u538B\u3002\u8C03\u8282\u677F\u4E0A RP\u2081 \u4F7F **UCE = Vc \u2212 Ve \u2248 6.0 V\uFF08\u5408\u683C\u533A\u95F4 5.5~6.5 V\uFF09**\uFF0C**VBE = Vb \u2212 Ve \u2248 0.6~0.7 V**\u3002\u5BF9\u5730\u53C2\u8003\uFF1AVc\u22488.0\u20138.3 V\u3001Vb\u22482.4\u20132.5 V\u3001Ve\u22481.8\u20131.9 V\uFF1B\u9ED8\u8BA4\u53F0\u9762 bias=0.5 \u5DF2\u5408\u683C\uFF08Vc\u22488.1 V\u3001VCE\u22486.29 V\uFF09\u3002VCE \u504F\u5C0F\uFF08\u504F\u7F6E\u8FC7\u6DF1\u3001Q \u70B9\u504F\u9AD8\uFF09\u2192 \u9971\u548C\u5931\u771F\uFF0C\u8F93\u51FA\u8D1F\u534A\u5468/\u5E95\u90E8\u524A\u5E73\uFF1BVCE \u504F\u5927\uFF08\u504F\u7F6E\u8FC7\u6D45\u3001Q \u70B9\u504F\u4F4E\uFF09\u2192 \u622A\u6B62\u5931\u771F\uFF0C\u8F93\u51FA\u6B63\u534A\u5468/\u9876\u90E8\u524A\u5E73\u3002",
    why: "\u9759\u6001\u5DE5\u4F5C\u70B9\u7531\u7BA1\u538B\u964D UCE \u4E0E\u53D1\u5C04\u7ED3\u538B\u964D VBE \u5224\u65AD\uFF0C\u4E0D\u80FD\u7528 Vc \u5BF9\u5730\u76F4\u63A5\u5BF9\u6807 6 V\uFF1B\u6D4B\u9759\u6001\u5FC5\u987B\u5728\u65E0\u5916\u52A0\u4EA4\u6D41\u4E0B\u8FDB\u884C\uFF0C\u5426\u5219\u76F4\u6D41\u8BFB\u6570\u88AB\u4EA4\u6D41\u53E0\u52A0\u8DF3\u52A8\u3002",
    observe: "\u7528 B/C/E \u5BF9\u5730\u7535\u538B\u76F8\u51CF\u5224\u65AD\uFF1AVCE=Vc\u2212Ve \u843D\u5728 5.5~6.5 V\uFF0CVBE=Vb\u2212Ve \u5728 0.55~0.75 V\u3002\u9ED8\u8BA4\u53F0\u9762 Vc\u22488.1 / Vb\u22482.46 / Ve\u22481.80\uFF08VCE\u22486.29\uFF09\u5DF2\u5408\u683C\uFF1BVCE\u22483.16 V\uFF08Vc\u22485.96 / Ve\u22482.79\uFF09\u5C5E\u4F4E\u7BA1\u538B\u964D\u3001\u9971\u548C\u65B9\u5411\uFF0C\u8F93\u51FA\u5E95\u90E8/\u8D1F\u534A\u5468\u524A\u5E73\u3001\u6446\u5E45\u5C0F\uFF1BVCE \u8FC7\u5927\u5219\u5C5E\u622A\u6B62\u65B9\u5411\uFF0C\u8F93\u51FA\u9876\u90E8/\u6B63\u534A\u5468\u524A\u5E73\u3002",
    target: { kind: "port", device: "dmm", id: "tp.B", label: "B \u6D4B\u70B9" },
    hint: "\u6676\u4F53\u7BA1\u5DF2\u88C5\u5728\u677F\u4E0A\uFF0C\u6D4B\u91CF\u65F6\u6838\u5BF9 B/C/E \u5F15\u811A\u5BF9\u5E94\uFF0C\u4E0D\u8981\u77ED\u63A5\u76F8\u90BB\u6D4B\u70B9\u3002",
    done: (ctx) => {
      if (!afgOff(ctx)) return false;
      const read = (k) => {
        const v = ctx.report[k];
        const n = typeof v === "number" ? v : Number(v);
        return Number.isFinite(n) ? n : null;
      };
      const vc = read("q_C");
      const vb = read("q_B");
      const ve = read("q_E");
      if (vc === null || vb === null || ve === null) return false;
      const uce = vc - ve;
      const vbe = vb - ve;
      return uce >= 5.5 && uce <= 6.5 && vbe >= 0.55 && vbe <= 0.75;
    }
  },
  {
    id: "02:ac-wire",
    title: "\u63A5\u5165\u4FE1\u53F7\u6E90\u4E0E\u53CC\u901A\u9053\u793A\u6CE2\u5668",
    instruction: "\u4FE1\u53F7\u6E90\u63A5 S \u548C GND\uFF1B\u793A\u6CE2\u5668 CH1 \u6D4B Ui\u3001CH2 \u6D4B Uo\uFF0C\u4E24\u8DEF\u5730\u5939\u5747\u63A5 0 V\u3002",
    why: "\u53CC\u901A\u9053\u5BF9\u7167\u8F93\u5165\u4E0E\u8F93\u51FA\uFF0C\u624D\u80FD\u89C2\u5BDF\u53CD\u76F8\u5173\u7CFB\u5E76\u8BA1\u7B97\u7535\u538B\u589E\u76CA\u3002",
    observe: "CH1 \u4E3A\u8F93\u5165\u6B63\u5F26\u6CE2\uFF0CCH2 \u4E3A\u653E\u5927\u540E\u7684\u8F93\u51FA\u6CE2\u5F62\uFF0C\u4E24\u8005\u76F8\u4F4D\u76F8\u53CD\u3002",
    target: { kind: "device", device: "scope", id: "scope" },
    // T5-SOP-04：CH1 测 Ui、CH2 测 Uo，两路探头已连（ctx.lab.leads.ch1Tip/ch2Tip 非空）。
    // TODO(Lane 6)：props 端子 ID 对齐后，按端点 device/terminal 判定对端 Ui/Uo 测点。
    done: (ctx) => {
      const lab = labSnapshot(ctx);
      return Boolean(lab.leads.ch1Tip && lab.leads.ch2Tip);
    }
  },
  {
    id: "02:gain-sweep",
    title: "\u6539\u53D8\u8F93\u5165\u5E45\u5EA6\u8BB0\u5F55\u589E\u76CA",
    instruction: "\u4F9D\u6B21\u53D6 30\u300150\u300170 mVpp \u8F93\u5165\uFF0C\u8BB0\u5F55\u5B9E\u6D4B\u8F93\u5165\u3001\u8F93\u51FA Vpp \u4E0E\u589E\u76CA\uFF08Uo/Ui\uFF09\u3002",
    why: "\u5728\u4E0D\u5931\u771F\u8303\u56F4\u5185\u9A8C\u8BC1\u7535\u538B\u589E\u76CA\u8FD1\u4F3C\u6052\u5B9A\uFF1B\u8F93\u5165\u8FC7\u5927\u65F6\u8F93\u51FA\u4F1A\u524A\u9876\u3002",
    observe: "\u8F93\u51FA\u5E45\u5EA6\u968F\u8F93\u5165\u6210\u6BD4\u4F8B\u589E\u5927\uFF1B\u589E\u76CA \u2248 Uo/Ui\uFF0C\u8F93\u5165\u4E0E\u8F93\u51FA\u53CD\u76F8\u3002",
    target: { kind: "reportField", id: "t2-input-output" },
    done: (ctx) => AMP_ROWS.every((v) => [`uin_${v}`, `uout_${v}`, `gain_${v}`].every((k) => reportFilled(ctx, k)))
  },
  {
    id: "02:distortion",
    title: "\u89C2\u5BDF\u524A\u9876\u5931\u771F\uFF08E1\uFF09",
    instruction: "\u5206\u522B\u628A\u504F\u7F6E\u8C03\u5411 VCE \u504F\u5C0F/\u504F\u5927\uFF08\u5FC5\u8981\u65F6\u518D\u52A0\u5927\u8F93\u5165\u5E45\u5EA6\uFF09\uFF0C\u76F4\u5230\u8F93\u51FA\u6CE2\u5F62\u521A\u51FA\u73B0\u524A\u9876\uFF1B\u89C2\u5BDF\u662F\u5E95\u90E8\uFF08\u4E0B\u534A\u5468/\u8D1F\u534A\u5468\uFF09\u524A\u5E73\uFF08\u9971\u548C\u5931\u771F\uFF0CQ \u70B9\u504F\u9AD8\u3001VCE \u8FC7\u5C0F\uFF09\u8FD8\u662F\u9876\u90E8\uFF08\u4E0A\u534A\u5468/\u6B63\u534A\u5468\uFF09\u524A\u5E73\uFF08\u622A\u6B62\u5931\u771F\uFF0CQ \u70B9\u504F\u4F4E\u3001VCE \u8FC7\u5927\uFF09\uFF0C\u8BB0\u5F55\u5931\u771F\u5F62\u6001\u3002",
    why: "\u5931\u771F\u7C7B\u578B\u76F4\u63A5\u6307\u793A\u5DE5\u4F5C\u70B9\u5F80\u54EA\u4E2A\u65B9\u5411\u8C03\u6574\uFF1B\u622A\u6B62\u5931\u771F\u4E0E\u9971\u548C\u5931\u771F\u5BF9\u5E94\u76F8\u53CD\u7684\u504F\u7F6E\u504F\u5DEE\u3002",
    observe: "\u5E95\u90E8\uFF08\u4E0B\u534A\u5468/\u8D1F\u534A\u5468\uFF09\u88AB\u524A\u5E73 \u2192 \u9971\u548C\u5931\u771F\u3001Q \u70B9\u504F\u9AD8\uFF08VCE \u8FC7\u5C0F\uFF09\uFF1B\u9876\u90E8\uFF08\u4E0A\u534A\u5468/\u6B63\u534A\u5468\uFF09\u88AB\u524A\u5E73 \u2192 \u622A\u6B62\u5931\u771F\u3001Q \u70B9\u504F\u4F4E\uFF08VCE \u8FC7\u5927\uFF09\uFF1B\u6CE2\u5F62\u51FA\u5C4F\u6216\u5224\u4E0D\u6E05\u65F6\u5148\u56DE\u8C03\u6FC0\u52B1\u5E45\u5EA6\u3002",
    target: { kind: "device", device: "scope", id: "scope" },
    hint: "\u5E45\u5EA6\u518D\u964D\u56DE\u4E0D\u5931\u771F\u533A\u95F4\u540E\u7EE7\u7EED\u8BB0\u5F55\u589E\u76CA\u8868\u3002",
    done: (ctx) => reportFilled(ctx, "distortion_type") || Boolean(getState(ctx, "scope.ch2.vpp"))
  },
  {
    id: "02:rc-rl",
    title: "\u66F4\u6362 RC \u4E0E RL \u8BB0\u5F55\u8F93\u51FA",
    instruction: "\u6309\u8868\u5207\u6362\u96C6\u7535\u6781\u7535\u963B RC \u4E0E\u8D1F\u8F7D RL\uFF082.4 k\u03A9 / 5.1 k\u03A9 / 1.2 k\u03A9\uFF0C\u53EF\u62D4\u4E0B\u8D1F\u8F7D\u505A\u7A7A\u8F7D\uFF09\uFF0C\u8BB0\u5F55\u5404\u7EC4\u8F93\u5165\u3001\u8F93\u51FA\u4E0E\u589E\u76CA\u3002",
    why: "RC \u4E0E RL \u5171\u540C\u51B3\u5B9A\u4EA4\u6D41\u8D1F\u8F7D\u7EBF\uFF0C\u5F71\u54CD\u589E\u76CA\u4E0E\u6700\u5927\u4E0D\u5931\u771F\u8F93\u51FA\u5E45\u5EA6\u3002",
    observe: "\u8D1F\u8F7D\u8D8A\u8F7B\uFF08RL \u8D8A\u5927\uFF09\u3001RC \u8D8A\u5927\uFF0C\u589E\u76CA\u8D8A\u9AD8\uFF1BRc=1.2 k\u03A9 \u65F6\u9700\u901A\u8FC7\u8DF3\u7EBF\u5E76\u5165\u8865\u5145\u7535\u963B\u3002",
    target: { kind: "switch", id: "trainer.RC_RL" },
    done: (ctx) => RC_ROWS.every((r) => [`rc_in_${r.id}`, `rc_out_${r.id}`, `rc_gain_${r.id}`].every((k) => reportFilled(ctx, k)))
  },
  {
    id: "02:r-out-in",
    title: "\u4F30\u7B97\u8F93\u5165\u7535\u963B\u4E0E\u8F93\u51FA\u7535\u963B",
    instruction: "\u7528\u8F93\u5165\u4FA7\u5E45\u503C\u6BD4\u4F30\u7B97\u8F93\u5165\u7535\u963B\uFF08\u4E32\u5165\u5DF2\u77E5\u7535\u963B\uFF0C\u6BD4\u8F83 Us \u4E0E Ui\uFF09\uFF1B\u7528\u6709\u8F7D\u4E0E\u7A7A\u8F7D\u8F93\u51FA\u5E45\u5EA6\u4F30\u7B97\u8F93\u51FA\u7535\u963B\uFF08RL \xD7\uFF08Uo/UoL \u2212 1\uFF09\uFF09\u3002",
    why: "\u8F93\u5165\u7535\u963B\u5F71\u54CD\u4FE1\u53F7\u6E90\u8870\u51CF\uFF0C\u8F93\u51FA\u7535\u963B\u5E26\u8D1F\u8F7D\u80FD\u529B\uFF1B\u8FD9\u4E24\u9879\u662F\u653E\u5927\u7535\u8DEF\u7684\u91CD\u8981\u6307\u6807\u3002",
    observe: "\u4E32\u5165\u7535\u963B\u540E Ui \u6BD4 Us \u4F4E\uFF1B\u63A5\u4E0A\u8D1F\u8F7D\u540E Uo \u6BD4\u7A7A\u8F7D\u4F4E\uFF0C\u4E0B\u964D\u8D8A\u5C11\u8F93\u51FA\u7535\u963B\u8D8A\u5C0F\u3002",
    target: { kind: "reportField", id: "t4-resistance" },
    done: (ctx) => RES_ROWS.every((r) => [`ref_${r.id}`, `cmp_${r.id}`, `res_${r.id}`].every((k) => reportFilled(ctx, k)))
  },
  {
    id: "02:report",
    title: "\u586B\u5199\u5B9E\u9A8C\u8BB0\u5F55\u8868",
    instruction: "\u628A\u9759\u6001\u5DE5\u4F5C\u70B9\u3001\u5404\u7EC4\u8F93\u5165\u8F93\u51FA\u3001\u589E\u76CA\u4E0E\u7535\u963B\u4F30\u7B97\u5199\u5165\u8BB0\u5F55\u8868\uFF0C\u5E76\u753B\u51FA\u8F93\u5165\u8F93\u51FA\u6CE2\u5F62\u3002",
    why: "\u5B8C\u6574\u8BB0\u5F55\u4F9B\u8BFE\u540E\u5206\u6790\u5931\u771F\u539F\u56E0\u4E0E\u590D\u6838\u3002",
    observe: "\u56DB\u5F20\u8868\u65E0\u7A7A\u7F3A\uFF0C\u6CE2\u5F62\u56FE\u6807\u6CE8 CH1/CH2 \u4E0E\u5E45\u5EA6\u76F8\u4F4D\u5173\u7CFB\u3002",
    target: { kind: "reportField", id: "report" },
    done: (ctx) => ["q_B", "q_C", "q_E"].every((k) => reportFilled(ctx, k)) && AMP_ROWS.every((v) => [`uin_${v}`, `uout_${v}`, `gain_${v}`].every((k) => reportFilled(ctx, k))) && RC_ROWS.every((r) => [`rc_in_${r.id}`, `rc_out_${r.id}`, `rc_gain_${r.id}`].every((k) => reportFilled(ctx, k))) && RES_ROWS.every((r) => [`ref_${r.id}`, `cmp_${r.id}`, `res_${r.id}`].every((k) => reportFilled(ctx, k)))
  }
];
var spec2 = {
  meta: {
    id: "02",
    title: "\u5355\u7EA7\u5171\u5C04\u653E\u5927\u7535\u8DEF",
    titleShort: "\u5171\u5C04\u653E\u5927",
    subtitle: "\u9759\u6001\u5DE5\u4F5C\u70B9\u6D4B\u91CF\u3001\u7535\u538B\u589E\u76CA\u3001RC/RL \u5BF9\u8F93\u51FA\u7684\u5F71\u54CD\u4E0E\u8F93\u5165\u8F93\u51FA\u7535\u963B\u4F30\u7B97",
    objectives: [
      "\u5B66\u4F1A\u8C03\u6574\u5E76\u6D4B\u91CF\u6676\u4F53\u7BA1\u5171\u5C04\u7535\u8DEF\u7684\u9759\u6001\u5DE5\u4F5C\u70B9",
      "\u638C\u63E1\u7535\u538B\u589E\u76CA\u7684\u6D4B\u91CF\u65B9\u6CD5\uFF0C\u7406\u89E3\u53CD\u76F8\u653E\u5927\u4E0E\u524A\u9876\u5931\u771F",
      "\u4E86\u89E3\u96C6\u7535\u6781\u7535\u963B\u3001\u8D1F\u8F7D\u5BF9\u589E\u76CA\u4E0E\u52A8\u6001\u8303\u56F4\u7684\u5F71\u54CD"
    ],
    instruments: ["\u76F4\u6D41\u7535\u6E90", "\u51FD\u6570\u4FE1\u53F7\u6E90", "\u53CC\u901A\u9053\u793A\u6CE2\u5668", "\u6570\u5B57\u4E07\u7528\u8868"],
    durationMin: 60,
    accent: "#5b7fb8"
  },
  tasks: [
    { id: "02:t1", text: "\u7535\u6E90\u6B63\u7AEF\u63A5 +12 V\uFF0C\u56DE\u8DEF\u63A5 0 V\uFF1B\u4E07\u7528\u8868\u6D4B B\u3001C\u3001E\uFF0C\u8C03\u8282 RP\u2081 \u8BBE\u7F6E\u5DE5\u4F5C\u70B9\u3002", measure: "\u9759\u6001\u5DE5\u4F5C\u70B9\u4E09\u70B9\u8BB0\u5F55" },
    { id: "02:t2", text: "\u4FE1\u53F7\u6E90\u63A5 S\uFF0C\u793A\u6CE2\u5668 CH1 \u6D4B Ui\u3001CH2 \u6D4B Uo\uFF0C\u5916\u63A5\u4EEA\u5668\u53C2\u8003\u5730\u63A5 0 V\u3002", measure: "\u53CC\u901A\u9053\u6CE2\u5F62\u5BF9\u7167" },
    { id: "02:t3", text: "\u70B9\u51FB RL \u63D2\u4F4D\u53EF\u6362 2.4 k\u03A9\u30015.1 k\u03A9 \u6216\u62D4\u4E0B\u8D1F\u8F7D\uFF0C\u6BD4\u8F83\u6709\u8F7D\u548C\u7A7A\u8F7D\u8F93\u51FA\u3002", measure: "RC/RL \u56DB\u7EC4\u8BB0\u5F55" }
  ],
  report: {
    tables: [
      {
        id: "t1-qpoint",
        title: "\u9759\u6001\u5DE5\u4F5C\u70B9",
        columns: ["\u6D4B\u70B9", "\u7535\u538B V"],
        rows: [
          { id: "row-B", label: "B", cells: [fixed("B"), num("q_B", 2.46, 0.1, "V", "\u5BF9\u5730\u53C2\u8003 Vb\u22482.4\u20132.5 V\uFF1B\u5408\u683C\u5224\u5B9A\u770B VBE=Vb\u2212Ve\u22480.6~0.7 V")] },
          { id: "row-C", label: "C", cells: [fixed("C"), num("q_C", 8.15, 0.08, "V", "\u5BF9\u5730\u53C2\u8003 Vc\u22488.0\u20138.3 V\uFF1B\u5408\u683C\u5224\u5B9A\u770B UCE=Vc\u2212Ve\u2208[5.5,6.5]\uFF0C\u4E0D\u4EE5 Vc \u5BF9\u5730\u5BF9\u6807 6 V")] },
          { id: "row-E", label: "E", cells: [fixed("E"), num("q_E", 1.8, 0.12, "V", "\u5BF9\u5730\u53C2\u8003 Ve\u22481.8\u20131.9 V\uFF1BVBE=Vb\u2212Ve\u3001UCE=Vc\u2212Ve \u7531 B/C/E \u5BF9\u5730\u7535\u538B\u76F8\u51CF\u5F97\u5230")] }
        ]
      },
      {
        id: "t2-input-output",
        title: "\u8F93\u5165\u4E0E\u8F93\u51FA",
        columns: ["\u8F93\u5165\u8BBE\u5B9A mVpp", "\u5B9E\u6D4B\u8F93\u5165 mVpp", "\u8F93\u51FA Vpp", "\u589E\u76CA"],
        rows: AMP_ROWS.map((v) => ({
          id: `row-${v}`,
          label: `${v} mVpp`,
          cells: [
            fixed(String(v)),
            num(`uin_${v}`, v, 0.15, "mVpp", "\u5B9E\u6D4B\u8F93\u5165\u5E94\u4E0E\u8BBE\u5B9A\u63A5\u8FD1"),
            num(`uout_${v}`, v * 20.45 / 1e3, 0.25, "Vpp", "Lane 2 \u9EC4\u91D1\uFF1AUi 0.0213 Vpp\u2192Uo 0.4361 Vpp\uFF1B|Av|\u224820.45"),
            num(`gain_${v}`, 20.45, 0.15, "", "|Av|=Uo,pp/Ui,pp\uFF1B\u53CD\u76F8\u7531\u53CC\u901A\u9053\u76F8\u4F4D\u5224\u5B9A\uFF1BLane 2 \u9EC4\u91D1 \u224820.45\uFF08rel 0.15\uFF09")
          ]
        }))
      },
      {
        id: "t3-rc-rl",
        title: "\u96C6\u7535\u6781\u7535\u963B\u4E0E\u8D1F\u8F7D",
        columns: ["RC / RL (k\u03A9)", "\u8F93\u5165 mVpp", "\u8F93\u51FA Vpp", "\u589E\u76CA"],
        rows: RC_ROWS.map((r) => ({
          id: `row-${r.id}`,
          label: r.label,
          cells: [
            fixed(r.label),
            text(`rc_in_${r.id}`),
            text(`rc_out_${r.id}`),
            num(`rc_gain_${r.id}`, r.gain, 0.15, "", `|Av|=Uo/Ui\uFF1B\u6A21\u578B\u53C2\u8003 \u2248${r.gain}\uFF08rel 0.15\uFF09\uFF1BUi\u2248${r.ui} mVpp\u3001Uo\u2248${r.uo} Vpp \u4EC5\u62AB\u9732\uFF0C\u4E0D\u8BBE\u7EDD\u5BF9\u9EC4\u91D1`)
          ]
        }))
      },
      {
        id: "t4-resistance",
        title: "\u8F93\u5165\u4E0E\u8F93\u51FA\u7535\u963B",
        columns: ["\u9879\u76EE", "\u53C2\u8003\u5E45\u5EA6 Vpp", "\u6BD4\u8F83\u5E45\u5EA6 Vpp", "\u7535\u963B k\u03A9"],
        rows: RES_ROWS.map((r) => ({
          id: `row-${r.id}`,
          label: r.label,
          cells: [
            fixed(r.label),
            text(`ref_${r.id}`),
            text(`cmp_${r.id}`),
            num(`res_${r.id}`, r.resRef, 0.2, "k\u03A9", r.id === "rin" ? "Ri=RS\xB7Ui/(Us\u2212Ui)\uFF0CRS=10 k\u03A9\uFF1B\u6A21\u578B\u53C2\u8003 \u22487.48 k\u03A9" : "Ro=RL\xB7(Uo/UoL\u22121)\uFF1B\u6A21\u578B\u53C2\u8003 \u22482.37 k\u03A9")
          ]
        }))
      }
    ],
    guideFields: {}
  },
  guide: guide2,
  autoDemo: [
    {
      id: "02:demo-1",
      title: "\u6253\u5F00\u8BB2\u4E49",
      narration: "\u9605\u8BFB\u8BB2\u4E49\uFF0C\u5728\u5355\u7BA1\u533A\u627E\u5230 VCC\u3001\u5730\u3001\u8F93\u5165\u3001B/C/E \u4E0E\u8F93\u51FA\u6D4B\u70B9\u3002",
      apply: (draft) => {
        draft.handoutOpened = true;
      }
    },
    {
      id: "02:demo-2",
      title: "\u63A5\u76F4\u6D41\u4F9B\u7535",
      narration: "\u7535\u6E90\u6B63\u7AEF\u63A5 +12 V\uFF0C\u56DE\u8DEF\u63A5 0 V\uFF0C\u786E\u8BA4\u540E\u5408\u4E0A\u7535\u6E90\u3002",
      apply: (draft) => {
        draft.psu = { pos: { voltage: 12, enabled: true }, neg: { voltage: 0, enabled: false } };
      },
      leads: [
        { id: "02:auto-psu-plus", color: "red", kind: "banana-red", a: { device: "psu", terminal: "+" }, b: { device: "trainer", terminal: "J266.48" } },
        { id: "02:auto-psu-gnd", color: "black", kind: "banana-black", a: { device: "psu", terminal: "GND" }, b: { device: "trainer", terminal: "J103.232" } }
      ]
    },
    {
      id: "02:demo-3",
      title: "\u6D4B\u91CF\u9759\u6001\u5DE5\u4F5C\u70B9",
      narration: "\u4E07\u7528\u8868\u9ED1\u8868\u7B14\u63A5\u5730\uFF0C\u7EA2\u8868\u7B14\u4F9D\u6B21\u6D4B B\u3001C\u3001E \u5BF9\u5730\u7535\u538B\uFF1B\u8C03\u8282 RP\u2081 \u4F7F UCE=Vc\u2212Ve\u22486 V\uFF08\u9ED8\u8BA4\u53F0\u9762 Vc\u22488.1 / Ve\u22481.8\uFF0CVCE\u22486.29\uFF0C\u5DF2\u5408\u683C\uFF09\u3002",
      apply: (draft) => {
        draft.dmm = { mode: "dcV" };
      },
      waitMs: 600
    },
    {
      id: "02:demo-4",
      title: "\u63A5\u4FE1\u53F7\u4E0E\u53CC\u901A\u9053\u793A\u6CE2\u5668",
      narration: "\u4FE1\u53F7\u6E90\u63A5 S\uFF0CCH1 \u6D4B Ui\u3001CH2 \u6D4B Uo\uFF0C\u5730\u5939\u5171\u63A5 0 V\uFF1B\u8F93\u5165\u53D6 30 mVpp \u6B63\u5F26\u6CE2\u3002",
      apply: (draft) => {
        draft.afg = { wave: "sine", freqHz: 1e3, ampVpp: 0.03, offsetV: 0, output: true };
        draft.scope = { ch1: { enabled: true }, ch2: { enabled: true }, running: true };
      }
    },
    {
      id: "02:demo-5",
      title: "\u626B\u5E45\u5EA6\u4E0E\u6362\u8D1F\u8F7D",
      narration: "\u4F9D\u6B21\u6539\u53D8\u8F93\u5165\u5E45\u5EA6\uFF0C\u518D\u5207\u6362 RC/RL \u7EC4\u5408\uFF0C\u8BB0\u5F55\u5404\u7EC4\u8F93\u51FA\u4E0E\u589E\u76CA\u3002",
      apply: () => void 0,
      waitMs: 600
    }
  ],
  documents: docUrls("02")
};
var __default2 = spec2;

// apps/lab-next/src/course/05.ts
var Q_ROWS = [
  { id: "B1", label: "B\u2081" },
  { id: "B2", label: "B\u2082" },
  { id: "C1", label: "C\u2081" },
  { id: "C2", label: "C\u2082" },
  { id: "E1", label: "E\u2081" },
  { id: "E2", label: "E\u2082" },
  { id: "TAIL", label: "\u5C3E\u7535\u963B" }
];
var DIFF_ROWS = [
  { id: "res-diff", label: "\u5C3E\u7535\u963B / \u5DEE\u6A21", o1: 1.2658, o2: 1.2435, rel: 0.15 },
  { id: "res-common", label: "\u5C3E\u7535\u963B / \u5171\u6A21", o1: 0.0205, o2: 0.0205, rel: 0.15 },
  { id: "cur-diff", label: "\u6052\u6D41\u6E90 / \u5DEE\u6A21", o1: 1.309, o2: 1.3088, rel: 0.15 },
  { id: "cur-common", label: "\u6052\u6D41\u6E90 / \u5171\u6A21", o1: 1e-4, o2: 1e-4, rel: 0.15 }
];
var CMRR_ROWS = [
  { id: "res", label: "\u5C3E\u7535\u963B", dbRef: 35.8, min: 30, max: 40 },
  { id: "cur", label: "\u6052\u6D41\u6E90", dbRef: 81.4, min: 75, max: 87 }
];
var Q_REFS = {
  B1: { tail: -0.044, cur: -0.056 },
  B2: { tail: -0.044, cur: -0.056 },
  C1: { tail: 6.395, cur: 4.878 },
  C2: { tail: 6.397, cur: 4.882 },
  E1: { tail: -0.677, cur: -0.696 },
  E2: { tail: -0.677, cur: -0.696 },
  TAIL: { tail: -0.705, cur: null }
};
var guide3 = [
  {
    id: "05:handout",
    title: "\u9605\u8BFB\u5B9E\u9A8C\u8BB2\u4E49",
    instruction: "\u6253\u5F00\u8BB2\u4E49\uFF0C\u5BF9\u7167\u5DEE\u5206\u653E\u5927\u7535\u8DEF\u539F\u7406\u56FE\uFF0C\u8BA4\u8BC6\u5DEE\u52A8\u533A +12 V\u3001\u221212 V\u30010 V\u3001\u8F93\u5165 A/B\u3001\u8F93\u51FA Uo1/Uo2 \u4E0E B1/B2/C1/C2/E1/E2\u3001\u5C3E\u7535\u963B\u6D4B\u70B9\u3002",
    why: "\u5DEE\u5206\u7535\u8DEF\u6709\u6B63\u8D1F\u53CC\u7535\u6E90\u4E0E\u5BF9\u79F0\u4E24\u652F\u8DEF\uFF0C\u5148\u8BA4\u6E05\u6D4B\u70B9\u907F\u514D\u63A5\u53CD\u7535\u6E90\u3002",
    observe: "\u5728\u677F\u4E0A\u627E\u5230 V\u2081\u3001V\u2082 \u7684\u5404\u5F15\u811A\u4E0E\u5C3E\u7535\u6D41\u652F\u8DEF\u63A5\u70B9\u3002",
    target: { kind: "document", id: "handout" },
    // TODO(Lane 3): handoutOpened 状态字段落地后接入
    done: (ctx) => ctx.state?.handoutOpened === true
  },
  {
    id: "05:dual-power",
    title: "\u63A5\u597D \xB112 V \u4E0E 0 V\uFF0C\u4E24\u8DEF\u72EC\u7ACB\u5F00\u542F",
    instruction: "\u6B63\u7535\u6E90\u7EA2\u7EBF\u63A5 +V\u3001\u9ED1\u7EBF\u63A5 0 V\uFF1B\u8D1F\u7535\u6E90\u84DD\u7EBF\u63A5 \u2212V\u3001\u7070\u7EBF\u63A5 0 V\u3002\u4E24\u8DEF\u7535\u6E90\u5206\u522B\u72EC\u7ACB\u5F00\u542F\uFF0C\u786E\u8BA4\u6B63\u8D1F\u8F68\u90FD\u6709\u6548\u4E0A\u7535\u3002",
    why: "\u5DEE\u5206\u5BF9\u9700\u8981\u6B63\u8D1F\u5BF9\u79F0\u7535\u6E90\u63D0\u4F9B\u9759\u6001\u504F\u7F6E\uFF1B\u5171\u5730\u662F\u4E24\u8DEF\u6CE2\u5F62\u6BD4\u8F83\u7684\u57FA\u51C6\u3002",
    observe: "\u6B63\u7535\u6E90\u8F68\u4E0E\u8D1F\u7535\u6E90\u8F68\u5747\u6709\u6548\uFF0C\u4E24\u652F\u8DEF\u4F9B\u7535\u5BF9\u79F0\u3002",
    target: { kind: "device", device: "psu", id: "psu" },
    // T5-SOP-04：±12 V 双路独立开启（ctx.lab.psu.posOn/negOn）；负轨不得悬空。字段缺失按未满足。
    done: (ctx) => railOn(ctx, "pos") && railOn(ctx, "neg")
  },
  {
    id: "05:balance-q",
    title: "\u5173\u95ED\u4FE1\u53F7\u6E90\uFF0CA/B \u63A5\u5730\u8C03\u96F6\u5E76\u6D4B\u9759\u6001\u5DE5\u4F5C\u70B9",
    instruction: "\u5148\u5173 MAIN\uFF1B\u628A A\u3001B \u4E24\u7AEF\u63A5\u5730\uFF0C\u7528 RP \u8C03\u96F6\uFF08Uo1\u2248Uo2\uFF09\u3002\u4E07\u7528\u8868\u4F9D\u6B21\u6D4B B1\u3001B2\u3001C1\u3001C2\u3001E1\u3001E2 \u5BF9\u5730\u7535\u538B\uFF1B\u5C3E\u7535\u963B\u652F\u8DEF\u8BB0\u4E0B\u4E24\u7AEF\u538B\u5DEE\uFF0C\u5207\u5230\u6052\u6D41\u6E90\u652F\u8DEF\u540E\u518D\u5206\u522B\u8BB0\u5F55\u53E6\u4E00\u5957\u9759\u6001\u3002",
    why: "\u5BF9\u79F0\u7535\u8DEF\u9759\u6001\u65F6\u4E24\u8F93\u51FA\u5E94\u63A5\u8FD1\u76F8\u7B49\uFF1B\u8C03\u96F6\u6D88\u9664\u7BA1\u5B50\u4E0D\u5BF9\u79F0\u5E26\u6765\u7684\u8F93\u51FA\u504F\u79FB\u3002\u6D4B\u9759\u6001\u5FC5\u987B\u5728\u65E0\u5916\u52A0\u4EA4\u6D41\u4E0B\u8FDB\u884C\uFF0C\u5426\u5219\u76F4\u6D41\u8BFB\u6570\u88AB\u4EA4\u6D41\u53E0\u52A0\u8DF3\u52A8\u3002",
    observe: "\u4E24\u7BA1 VBE\u22480.6~0.7 V\uFF0C\u96C6\u7535\u6781\u7535\u538B\u5BF9\u79F0\uFF1B\u5C3E\u7535\u963B\u4E24\u7AEF\u538B\u5DEE\u53EA\u5728\u5C3E\u7535\u963B\u63A5\u6CD5\u4E0B\u8BB0\u5F55\uFF0C\u6052\u6D41\u6E90\u63A5\u6CD5\u8BE5\u683C\u8BB0 \u2014\u3002",
    target: { kind: "port", device: "dmm", id: "tp.B1", label: "B\u2081 \u6D4B\u70B9" },
    hint: "\u6676\u4F53\u7BA1\u5DF2\u88C5\u5728\u677F\u4E0A\uFF0C\u6D4B\u91CF\u6838\u5BF9\u5F15\u811A\u5BF9\u5E94\uFF0C\u907F\u514D\u77ED\u63A5\u76F8\u90BB\u6D4B\u70B9\u3002",
    // T5-SOP-04：测静态前关闭信号源 MAIN（ctx.lab.afg.outputOn !== true）；A/B 接地由导线状态判定（TODO Lane 6）。
    done: (ctx) => afgOff(ctx) && Q_ROWS.every(
      (r) => reportFilled(ctx, `q_${r.id}`) && (r.id === "TAIL" || reportFilled(ctx, `q_${r.id}_cur`))
    )
  },
  {
    id: "05:diff-mode",
    title: "\u5DEE\u6A21\u4FE1\u53F7\u6D4B\u91CF",
    instruction: "\u4FE1\u53F7\u6E90\u63A2\u5934\u63A5 A\u3001\u5730\u5939\u63A5 0 V\uFF0CB \u7AEF\u63A5\u5730\uFF1B\u793A\u6CE2\u5668\u6D4B Uo1\u3001Uo2\uFF0C\u8BB0\u5F55\u8F93\u5165\u4E0E\u4E24\u8DEF\u8F93\u51FA\u3002\u5355\u7AEF Ad1=Uo1/Ui\uFF1B\u53CC\u7AEF Ad=(Uo1\u2212Uo2)/Ui\uFF0C\u6309\u76F8\u4F4D\u53D6\u5DEE\u5206\u3002",
    why: "\u5DEE\u6A21\u662F\u9700\u8981\u653E\u5927\u7684\u4FE1\u53F7\uFF1B\u53CC\u7AEF\u8F93\u51FA\u5DEE\u5206\u589E\u76CA\u4E3A\u5355\u7AEF\u7684\u4E24\u500D\u3002",
    observe: "Uo1 \u4E0E Uo2 \u5E45\u5EA6\u76F8\u8FD1\u3001\u76F8\u4F4D\u76F8\u53CD\uFF1B\u5DEE\u5206\u8F93\u51FA = Uo1 \u2212 Uo2\u3002",
    target: { kind: "device", device: "scope", id: "scope" },
    // T5-SOP-04：CH1 测 Uo1、CH2 测 Uo2，两路探头已连（ctx.lab.leads.ch1Tip/ch2Tip 非空）。
    done: (ctx) => {
      const lab = labSnapshot(ctx);
      return Boolean(lab.leads.ch1Tip && lab.leads.ch2Tip) && ["res-diff", "cur-diff"].every((r) => [`d_in_${r}`, `d_o1_${r}`, `d_o2_${r}`, `d_gain_${r}`].every((k) => reportFilled(ctx, k)));
    }
  },
  {
    id: "05:common-mode",
    title: "\u5171\u6A21\u4FE1\u53F7\u6D4B\u91CF",
    instruction: "\u7528\u8DF3\u7EBF\u5E76\u63A5 A\u3001B\uFF0C\u540C\u4E00\u4FE1\u53F7\u540C\u65F6\u52A0\u5230\u4E24\u4E2A\u8F93\u5165\u7AEF\uFF1B\u793A\u6CE2\u5668\u6D4B Uo1\u3001Uo2\uFF0C\u8BB0\u5F55\u5171\u6A21\u8F93\u51FA\u3002\u5171\u6A21\u589E\u76CA Ac=Uo/Ui\uFF08\u5355\u7AEF\u6216\u53CC\u7AEF\u53E3\u5F84\u4E0E\u5DEE\u6A21\u4E00\u81F4\uFF09\u3002",
    why: "\u5171\u6A21\u662F\u9700\u8981\u6291\u5236\u7684\u5E72\u6270\uFF1B\u7535\u8DEF\u5BF9\u79F0\u6027\u8D8A\u597D\uFF0C\u5171\u6A21\u8F93\u51FA\u8D8A\u5C0F\u3002",
    observe: "A\u3001B \u7B49\u7535\u4F4D\uFF0C\u4E24\u8DEF\u8F93\u51FA\u5E45\u5EA6\u90FD\u5F88\u5C0F\u4E14\u8FD1\u4F3C\u540C\u76F8\u3002",
    target: { kind: "switch", id: "trainer.DIFF_COMMON" },
    done: (ctx) => ["res-common", "cur-common"].every((r) => [`d_in_${r}`, `d_o1_${r}`, `d_o2_${r}`, `d_gain_${r}`].every((k) => reportFilled(ctx, k)))
  },
  {
    id: "05:tail-switch",
    title: "\u5207\u6362\u5C3E\u7535\u963B\u4E0E\u6052\u6D41\u6E90\u91CD\u590D\u6D4B\u91CF",
    instruction: "\u62E8\u52A8\u5DEE\u52A8\u533A K \u5F00\u5173\uFF0C\u5728\u5C3E\u7535\u963B\u652F\u8DEF\u4E0E\u6052\u6D41\u6E90\u652F\u8DEF\u4E4B\u95F4\u5207\u6362\uFF0C\u91CD\u590D\u5DEE\u6A21\u4E0E\u5171\u6A21\u6D4B\u91CF\u3002",
    why: "\u6052\u6D41\u6E90\u7B49\u6548\u5C3E\u7535\u963B\u6781\u5927\uFF0C\u80FD\u663E\u8457\u63D0\u9AD8\u5171\u6A21\u6291\u5236\u6BD4\u3002",
    observe: "\u6052\u6D41\u6E90\u65B9\u5F0F\u4E0B\u5171\u6A21\u589E\u76CA\u66F4\u4F4E\u3001CMRR \u66F4\u9AD8\u3002",
    target: { kind: "switch", id: "trainer.DIFF_TAIL" },
    done: (ctx) => DIFF_ROWS.every((r) => [`d_in_${r.id}`, `d_o1_${r.id}`, `d_o2_${r.id}`, `d_gain_${r.id}`].every((k) => reportFilled(ctx, k)))
  },
  {
    id: "05:cmrr",
    title: "\u8BA1\u7B97\u5DEE\u6A21/\u5171\u6A21\u589E\u76CA\u4E0E\u5171\u6A21\u6291\u5236\u6BD4",
    instruction: "\u6309\u8BB0\u5F55\u7B97\u51FA\u4E24\u79CD\u5C3E\u7535\u8DEF\u4E0B\u7684\u5DEE\u6A21\u589E\u76CA\u3001\u5171\u6A21\u589E\u76CA\u4E0E CMRR\uFF08dB\uFF09\u3002",
    why: "CMRR \u8861\u91CF\u7535\u8DEF\u6291\u5236\u5171\u6A21\u5E72\u6270\u7684\u80FD\u529B\uFF0C\u662F\u5DEE\u5206\u653E\u5927\u7684\u6838\u5FC3\u6307\u6807\u3002",
    observe: "CMRR=|Ad/Ac|\u3001dB=20lg|Ad/Ac|\uFF1B\u6052\u6D41\u6E90\u652F\u8DEF CMRR \u2265 \u5C3E\u7535\u963B\u652F\u8DEF\u3002",
    target: { kind: "reportField", id: "t3-cmrr" },
    done: (ctx) => CMRR_ROWS.every((r) => [`cmrr_ad_${r.id}`, `cmrr_ac_${r.id}`, `cmrr_db_${r.id}`].every((k) => reportFilled(ctx, k)))
  },
  {
    id: "05:report",
    title: "\u586B\u5199\u5B9E\u9A8C\u8BB0\u5F55\u8868",
    instruction: "\u628A\u9759\u6001\u5DE5\u4F5C\u70B9\u3001\u5DEE\u6A21/\u5171\u6A21\u6570\u636E\u3001\u589E\u76CA\u4E0E CMRR \u5199\u5165\u8BB0\u5F55\u8868\u3002",
    why: "\u5B8C\u6574\u8BB0\u5F55\u4F9B\u8BFE\u540E\u5206\u6790\u5BF9\u79F0\u6027\u4E0E\u5171\u6A21\u6291\u5236\u80FD\u529B\u3002",
    observe: "\u4E09\u5F20\u8868\u65E0\u7A7A\u7F3A\uFF0C\u5DEE\u5206\u8F93\u51FA\u4E0E CMRR \u8BA1\u7B97\u8FC7\u7A0B\u6E05\u695A\u3002",
    target: { kind: "reportField", id: "report" },
    done: (ctx) => Q_ROWS.every(
      (r) => reportFilled(ctx, `q_${r.id}`) && (r.id === "TAIL" || reportFilled(ctx, `q_${r.id}_cur`))
    ) && DIFF_ROWS.every((r) => [`d_in_${r.id}`, `d_o1_${r.id}`, `d_o2_${r.id}`, `d_gain_${r.id}`].every((k) => reportFilled(ctx, k))) && CMRR_ROWS.every((r) => [`cmrr_ad_${r.id}`, `cmrr_ac_${r.id}`, `cmrr_db_${r.id}`].every((k) => reportFilled(ctx, k)))
  }
];
var spec3 = {
  meta: {
    id: "05",
    title: "\u5DEE\u5206\u653E\u5927\u7535\u8DEF",
    titleShort: "\u5DEE\u5206\u653E\u5927",
    subtitle: "\u53CC\u7535\u6E90\u9759\u6001\u5DE5\u4F5C\u70B9\u3001\u5DEE\u6A21/\u5171\u6A21\u6D4B\u91CF\u3001\u5C3E\u7535\u963B\u4E0E\u6052\u6D41\u6E90\u5BF9\u6BD4\u53CA\u5171\u6A21\u6291\u5236\u6BD4",
    objectives: [
      "\u638C\u63E1\u5DEE\u5206\u653E\u5927\u7535\u8DEF\u7684\u53CC\u7535\u6E90\u4F9B\u7535\u4E0E\u9759\u6001\u8C03\u96F6\u65B9\u6CD5",
      "\u5B66\u4F1A\u6D4B\u91CF\u5DEE\u6A21\u4E0E\u5171\u6A21\u589E\u76CA\uFF0C\u7406\u89E3\u53CC\u7AEF\u8F93\u51FA\u7684\u653E\u5927\u4F5C\u7528",
      "\u6BD4\u8F83\u5C3E\u7535\u963B\u4E0E\u6052\u6D41\u6E90\u5BF9\u5171\u6A21\u6291\u5236\u6BD4\u7684\u5F71\u54CD"
    ],
    instruments: ["\u53CC\u8DEF\u76F4\u6D41\u7535\u6E90", "\u51FD\u6570\u4FE1\u53F7\u6E90", "\u53CC\u901A\u9053\u793A\u6CE2\u5668", "\u6570\u5B57\u4E07\u7528\u8868"],
    durationMin: 60,
    accent: "#8a6fb8"
  },
  tasks: [
    { id: "05:t1", text: "\u63A5\u597D +12 V\u3001\u221212 V \u4E0E 0 V\uFF0C\u4E24\u53F0\u7535\u6E90\u72EC\u7ACB\u5F00\u542F\u3002", measure: "\u6B63\u8D1F\u8F68\u5747\u4E0A\u7535" },
    { id: "05:t2", text: "\u5728 A\u3001B \u63A5\u5165\u4FE1\u53F7\uFF0C\u6D4B Uo1\u3001Uo2 \u76F8\u5BF9 0 V \u7684\u6CE2\u5F62\uFF1B\u5171\u6A21\u65F6\u8FD1\u770B\u677F\u9762\uFF0C\u70B9\u51FB A\u3001B \u4E24\u7AEF\u63A5\u4E0A\u8DF3\u7EBF\u3002", measure: "\u5DEE\u6A21/\u5171\u6A21\u56DB\u7EC4\u8BB0\u5F55" },
    { id: "05:t3", text: "\u62E8\u52A8 K \u6BD4\u8F83\u5C3E\u7535\u963B\u548C\u6052\u6D41\u652F\u8DEF\uFF0C\u7528 RP \u8C03\u96F6\u3002", measure: "CMRR \u4E24\u7EC4\u8BA1\u7B97" }
  ],
  report: {
    tables: [
      {
        id: "t1-qpoint",
        title: "\u9759\u6001\u5DE5\u4F5C\u70B9",
        columns: ["\u6D4B\u70B9", "\u5C3E\u7535\u963B\u63A5\u6CD5 V", "\u6052\u6D41\u6E90\u63A5\u6CD5 V"],
        rows: Q_ROWS.map((r) => {
          const ref = Q_REFS[r.id];
          return {
            id: `row-${r.id}`,
            label: r.label,
            cells: [
              fixed(r.label),
              num(`q_${r.id}`, ref.tail, 0.2, "V", "\u6A21\u578B\u53C2\u8003\u5BF9\u5730\u7535\u538B\uFF1B\u4E24\u7BA1 VBE\u22480.6~0.7 V\u3001\u96C6\u7535\u6781\u5BF9\u79F0\uFF0C\u5F85\u5B9E\u7269\u504F\u7F6E\u91CD\u5EFA\u540E\u590D\u6838"),
              ref.cur === null ? fixed("\u2014") : num(`q_${r.id}_cur`, ref.cur, 0.2, "V", "\u6052\u6D41\u6E90\u63A5\u6CD5\u6A21\u578B\u53C2\u8003\u5BF9\u5730\u7535\u538B")
            ]
          };
        })
      },
      {
        id: "t2-diff-common",
        title: "\u5DEE\u6A21\u4E0E\u5171\u6A21",
        columns: ["\u5C3E\u7535\u8DEF / \u8F93\u5165", "\u8F93\u5165 mVpp", "OUT1 Vpp", "OUT2 Vpp", "\u589E\u76CA"],
        rows: DIFF_ROWS.map((r) => ({
          id: `row-${r.id}`,
          label: r.label,
          cells: [
            fixed(r.label),
            text(`d_in_${r.id}`),
            num(`d_o1_${r.id}`, r.o1, r.rel, "Vpp", `SOP 05 \xA75.2 \u6A21\u578B\u53C2\u8003 Uo1=${r.o1} Vpp`),
            num(`d_o2_${r.id}`, r.o2, r.rel, "Vpp", `SOP 05 \xA75.2 \u6A21\u578B\u53C2\u8003 Uo2=${r.o2} Vpp`),
            text(`d_gain_${r.id}`)
          ]
        }))
      },
      {
        id: "t3-cmrr",
        title: "\u5171\u6A21\u6291\u5236\u6BD4",
        columns: ["\u5C3E\u7535\u8DEF", "\u5DEE\u6A21\u589E\u76CA", "\u5171\u6A21\u589E\u76CA", "CMRR dB"],
        rows: CMRR_ROWS.map((r) => ({
          id: `row-${r.id}`,
          label: r.label,
          cells: [
            fixed(r.label),
            text(`cmrr_ad_${r.id}`),
            text(`cmrr_ac_${r.id}`),
            band(`cmrr_db_${r.id}`, r.min, r.max, "dB", `CMRR=20lg|Ad/Ac|\uFF1B${r.label}\u6863\u5408\u683C\u533A\u95F4 ${r.min}\u2013${r.max} dB\uFF08\u6A21\u578B\u53C2\u8003 ${r.dbRef}\uFF09\uFF0C\u6052\u6D41\u6E90\u6863 \u2265 \u5C3E\u7535\u963B\u6863`)
          ]
        }))
      }
    ],
    guideFields: {}
  },
  guide: guide3,
  autoDemo: [
    {
      id: "05:demo-1",
      title: "\u6253\u5F00\u8BB2\u4E49",
      narration: "\u9605\u8BFB\u8BB2\u4E49\uFF0C\u8BA4\u8BC6\u5DEE\u52A8\u533A\u53CC\u7535\u6E90\u3001\u8F93\u5165 A/B\u3001\u8F93\u51FA Uo1/Uo2 \u4E0E\u5404\u6676\u4F53\u7BA1\u6D4B\u70B9\u3002",
      apply: (draft) => {
        draft.handoutOpened = true;
      }
    },
    {
      id: "05:demo-2",
      title: "\u63A5\u53CC\u7535\u6E90",
      narration: "\u6B63\u7535\u6E90\u63A5 +V/0 V\uFF0C\u8D1F\u7535\u6E90\u63A5 \u2212V/0 V\uFF0C\u4E24\u8DEF\u5206\u522B\u72EC\u7ACB\u5F00\u542F\u3002",
      apply: (draft) => {
        draft.psu = {
          pos: { voltage: 12, enabled: true },
          neg: { voltage: -12, enabled: true }
        };
      },
      leads: [
        { id: "05:auto-psu-plus", color: "red", kind: "banana-red", a: { device: "psu", terminal: "+" }, b: { device: "trainer", terminal: "J497.281" } },
        { id: "05:auto-psu-gnd", color: "black", kind: "banana-black", a: { device: "psu", terminal: "GND" }, b: { device: "trainer", terminal: "J412.420" } },
        { id: "05:auto-psu-neg", color: "blue", kind: "banana-blue", a: { device: "psu", terminal: "\u2212" }, b: { device: "trainer", terminal: "J497.502" } }
      ]
    },
    {
      id: "05:demo-3",
      title: "\u8C03\u96F6\u6D4B\u9759\u6001\u5DE5\u4F5C\u70B9",
      narration: "A\u3001B \u63A5\u5730\uFF0CRP \u8C03\u96F6\uFF0C\u4E07\u7528\u8868\u6D4B\u4E24\u7BA1 B/C/E \u4E0E\u5C3E\u7535\u963B\u538B\u5DEE\u3002",
      apply: (draft) => {
        draft.dmm = { mode: "dcV" };
      },
      waitMs: 600
    },
    {
      id: "05:demo-4",
      title: "\u5DEE\u6A21\u4E0E\u5171\u6A21\u6D4B\u91CF",
      narration: "A \u8F93\u5165\u3001B \u63A5\u5730\u6D4B\u5DEE\u6A21\uFF1B\u77ED\u63A5 A\u3001B \u6D4B\u5171\u6A21\uFF1B\u518D\u5207\u6052\u6D41\u6E90\u91CD\u590D\u4E00\u904D\u3002",
      apply: (draft) => {
        draft.afg = { wave: "sine", freqHz: 1e3, ampVpp: 0.1, offsetV: 0, output: true };
        draft.scope = { ch1: { enabled: true }, ch2: { enabled: true }, running: true };
      }
    }
  ],
  documents: docUrls("05")
};
var __default3 = spec3;

// apps/lab-next/src/course/08.ts
var CONFIG_ROWS = [
  { id: "inverting", label: "\u53CD\u76F8", refGain: -1.988, note: "\u53CD\u76F8\u6BD4\u4F8B\uFF1AAu = \u2212Rf/R1\uFF1BLane 2 \u9EC4\u91D1 \u22121.988 V\uFF08\u7406\u8BBA \u22122.000\uFF09" },
  { id: "noninverting", label: "\u540C\u76F8", refGain: 2.21, note: "\u540C\u76F8\u6BD4\u4F8B\uFF1AAu = 1 + Rf/R1\uFF1BLane 2 \u9EC4\u91D1 2.210 V\uFF08\u7406\u8BBA 2.200\uFF09" },
  { id: "sum", label: "\u52A0\u6CD5", refGain: -2.976, note: "\u53CD\u76F8\u52A0\u6CD5\uFF1A\u6309\u4E24\u8DEF\u8F93\u5165\u7535\u963B\u6BD4\u4F8B\u6C42\u548C\uFF1BLane 2 \u9EC4\u91D1 \u22122.976 V\uFF08\u7406\u8BBA \u22123.000\uFF09" },
  { id: "difference", label: "\u51CF\u6CD5", refGain: -0.988, note: "\u5DEE\u5206\u51CF\u6CD5\uFF1AAu = Rf/R1\uFF08\u5BF9\u79F0\u5339\u914D\uFF09\uFF1BLane 2 \u9EC4\u91D1 \u22120.988 V\uFF08\u7406\u8BBA \u22121.000\uFF09" },
  { id: "integral", label: "\u79EF\u5206", refGain: 0, note: "\u79EF\u5206\u7535\u8DEF\uFF1A\u65B9\u6CE2\u8F93\u5165\u5F97\u659C\u5761\uFF1B\u8F93\u51FA\u7EDD\u5BF9\u503C\u968F\u677F\u4E0A RC \u6807\u5B9A\u53D8\u5316\uFF0C\u5F53\u524D\u5224\u636E\u53EA\u5224\u65B9\u5411\u4E0E\u91CF\u7EA7\uFF08>0.0005 Vpp\uFF09\uFF0C\u4E0D\u56DE\u586B\u7EDD\u5BF9\u53C2\u8003\uFF1B\u5FAE\u5206\u7535\u8DEF\u4E3A\u9009\u5B66\uFF0C\u4E0D\u8FDB\u5FC5\u505A\u8868" }
];
var guide4 = [
  {
    id: "08:handout",
    title: "\u9605\u8BFB\u5B9E\u9A8C\u8BB2\u4E49",
    instruction: "\u6253\u5F00\u8BB2\u4E49\uFF0C\u5BF9\u7167\u8FD0\u653E\u7EBF\u6027\u5E94\u7528\u539F\u7406\u56FE\uFF0C\u8BA4\u8BC6\u7B2C\u4E8C\u7EC4 8P \u82AF\u5EA7\u3001IN1/IN2\u3001TP1/TP2\u3001\u8F93\u51FA Uo \u4E0E\u53CD\u9988\u7F51\u7EDC\u63A5\u70B9\u3002",
    why: "\u8FD0\u653E\u7535\u8DEF\u63A5\u6CD5\u591A\uFF0C\u5148\u770B\u6E05\u53CD\u76F8\u7AEF\u3001\u540C\u76F8\u7AEF\u3001\u53CD\u9988\u652F\u8DEF\u4E0E\u4F9B\u7535\u811A\uFF0C\u518D\u88C5\u82AF\u7247\u63A5\u7EBF\u3002",
    observe: "\u5728\u677F\u4E0A\u627E\u5230 \xB5A741 \u82AF\u5EA7\uFF08DIP-8\uFF09\u4E0E\u4E24\u8DEF\u76F4\u6D41\u53EF\u8C03\u6E90\u3001\u4EA4\u6D41\u4FE1\u53F7\u63A5\u70B9\u3002",
    target: { kind: "document", id: "handout" },
    // TODO(Lane 3): handoutOpened 状态字段落地后接入
    done: (ctx) => ctx.state?.handoutOpened === true
  },
  {
    id: "08:chip-inspect",
    title: "\u62FF\u8D77\u82AF\u7247\u653E\u5927\u67E5\u770B\u4E1D\u5370\u4E0E\u7F3A\u53E3",
    instruction: "\u70B9\u51FB\u5DE5\u4F4D\u65C1\u6258\u76D8\u4E0A\u7684 \xB5A741\uFF0C\u628A\u82AF\u7247\u62FF\u5230\u773C\u524D\u653E\u5927\uFF1B\u62D6\u62FD\u65CB\u8F6C\u67E5\u770B\u5C01\u88C5\u4E1D\u5370\uFF0C\u786E\u8BA4\u578B\u53F7\uFF08\u5982 \xB5A741CN\uFF09\u3001\u7F3A\u53E3\u65B9\u5411\u4E0E 1 \u811A\u5706\u70B9\u6807\u8BB0\u3002",
    why: "\u88C5\u7247\u524D\u5FC5\u987B\u6838\u5BF9\u578B\u53F7\u4E0E\u65B9\u5411\uFF1B\u7F3A\u53E3\u548C 1 \u811A\u6807\u8BB0\u51B3\u5B9A\u5F15\u811A\u6392\u5217\uFF0C\u65B9\u5411\u9519\u4F1A\u4E0D\u5BFC\u901A\u751A\u81F3\u53D1\u70ED\u3002",
    observe: "\u4E1D\u5370\u578B\u53F7\u6E05\u695A\u53EF\u8BFB\uFF1B\u4E00\u7AEF\u6709\u534A\u5706\u7F3A\u53E3\uFF08\u6216\u5706\u70B9\uFF09\uFF0C\u7F3A\u53E3\u65C1\u5373\u4E3A 1 \u811A\u3002",
    target: { kind: "chip", id: "uA741", label: "\xB5A741 \u82AF\u7247" },
    // T5-SOP-04：芯片已拿起查看（ctx.lab.chip.phase === 'inspect'，旧别名 inspecting）；回退旧 state 键兼容。
    done: (ctx) => {
      const phase = labSnapshot(ctx).chip.phase;
      return phase === "inspect" || phase === "inspecting" || getState(ctx, "chip.phase") === "inspect" || getState(ctx, "chip.inspected") === true;
    },
    hint: "\u53EF\u65CB\u8F6C/\u7F29\u653E\u67E5\u770B\uFF1B\u518D\u70B9\u201C\u653E\u56DE\u684C\u9762\u201D\u6216\u6309 Esc \u56DE\u5230\u6258\u76D8\u3002"
  },
  {
    id: "08:chip-clamp",
    title: "\u7528\u82AF\u7247\u5939\u5939\u6301\u82AF\u7247",
    instruction: "\u7528 IC \u5939\uFF08\u53D6\u653E\u5939\uFF09\u5939\u4F4F\u82AF\u7247\u4E24\u4FA7\uFF0C\u4FDD\u6301\u7F3A\u53E3\u65B9\u5411\u4E0D\u53D8\uFF1B\u5939\u4F4F\u540E\u53EF\u6574\u4F53\u79FB\u52A8\u5230\u82AF\u5EA7\u4E0A\u65B9\u3002",
    why: "\u76F4\u63A5\u7528\u624B\u634F\u5F15\u811A\u5BB9\u6613\u53D8\u5F62\u6216\u7559\u4E0B\u6C57\u6DB2\u6C61\u67D3\uFF1B\u7528\u5939\u53D6\u5DE5\u5177\u4FDD\u6301\u82AF\u7247\u5E73\u6574\u3002",
    observe: "\u82AF\u7247\u88AB\u5939\u5B50\u5E73\u7A33\u5939\u4F4F\uFF0C\u4E24\u6392\u5F15\u811A\u5E73\u884C\u4E0B\u5782\uFF0C\u6CA1\u6709\u6B6A\u659C\u3002",
    target: { kind: "chip", id: "uA741" },
    // T5-SOP-04：芯片已被夹具夹住（ctx.lab.chip.phase === 'clamped'）；回退旧 state 键兼容。
    done: (ctx) => labSnapshot(ctx).chip.phase === "clamped" || getState(ctx, "chip.phase") === "clamped"
  },
  {
    id: "08:chip-align",
    title: "\u5BF9\u51C6 DIP-8 \u82AF\u5EA7\u65B9\u5411",
    instruction: "\u628A\u82AF\u7247\u79FB\u5230\u7B2C\u4E8C\u7EC4 8P \u82AF\u5EA7\u4E0A\u65B9\uFF0C\u7F3A\u53E3\u4E0E\u82AF\u5EA7\u6807\u8BB0\uFF081 \u811A\u4F4D\u7F6E\uFF09\u5BF9\u9F50\uFF1B\u4E24\u6392\u5F15\u811A\u5206\u522B\u5BF9\u51C6\u4E24\u4FA7\u63D2\u5B54\uFF0C\u4E0D\u8981\u504F\u5230\u5B54\u5916\u3002",
    why: "\u65B9\u5411\u4E0E\u5BF9\u4F4D\u662F\u5165\u5EA7\u524D\u63D0\uFF1B\u7F3A\u53E3\u5BF9\u9519\u5373\u4E3A\u63D2\u53CD\uFF0C\u5F15\u811A\u504F\u51FA\u5B54\u5916\u5373\u4E3A\u63D2\u504F\uFF0C\u90FD\u4E0D\u4F1A\u6B63\u786E\u5BFC\u901A\u3002",
    observe: "8 \u6839\u5F15\u811A\u4E00\u4E00\u843D\u5728\u63D2\u5B54\u6B63\u4E2D\uFF0C\u82AF\u7247\u7F3A\u53E3\u671D\u5411\u4E0E\u82AF\u5EA7\u6807\u8BB0\u4E00\u81F4\u3002",
    target: { kind: "seat", id: "UQ", label: "DIP-8 \u82AF\u5EA7" },
    // T5-SOP-04：芯片已对准芯座（ctx.lab.chip.phase === 'aligning'，旧别名 inserting）；回退旧 state 键兼容。
    done: (ctx) => {
      const phase = labSnapshot(ctx).chip.phase;
      return phase === "aligning" || phase === "inserting" || getState(ctx, "chip.phase") === "aligning" || getState(ctx, "chip.aligned") === true;
    },
    hint: "\u82E5\u65B9\u5411\u4E0D\u5BF9\uFF0C\u677E\u5F00\u5939\u5B50\u8F6C\u56DE\u82AF\u7247\u91CD\u65B0\u5BF9\u9F50\uFF1B\u63D2\u504F\u4F1A\u88AB\u7CFB\u7EDF\u5224\u5B9A\u4E3A\u672A\u5165\u5EA7\u5E76\u63D0\u793A\u539F\u56E0\u3002"
  },
  {
    id: "08:chip-seat",
    title: "\u5165\u5EA7\u5E76\u538B\u7D27",
    instruction: "\u5BF9\u51C6\u540E\u5411\u4E0B\u628A\u82AF\u7247\u538B\u5165\u82AF\u5EA7\uFF0C\u8F7B\u8F7B\u538B\u7D27\uFF0C\u4F7F\u5168\u90E8\u5F15\u811A\u6CA1\u5165\u5B54\u5185\u3001\u82AF\u7247\u8D34\u5E73\u5EA7\u9762\u3002",
    why: "\u672A\u538B\u7D27\u4F1A\u63A5\u89E6\u4E0D\u826F\uFF0C\u8868\u73B0\u4E3A\u8BFB\u6570\u5F02\u5E38\u3001\u8F93\u51FA\u9971\u548C\u6216\u4EC5\u6709\u566A\u58F0\uFF1B\u538B\u7D27\u540E\u7535\u6C14\u8FDE\u63A5\u624D\u6709\u6548\u3002",
    observe: "\u82AF\u7247\u8D34\u5E73\u5EA7\u9762\uFF0C\u4E24\u4FA7\u5F15\u811A\u65E0\u7FD8\u8D77\uFF1B\u7CFB\u7EDF\u5224\u5B9A\u4E3A\u5DF2\u538B\u7D27\uFF08seated\uFF09\uFF0C\u4E0D\u662F loose/misaligned/reversed\u3002",
    target: { kind: "seat", id: "UQ" },
    // T5-SOP-04：芯片已入座压紧（phase/state 均 seated；loose/misaligned/reversed 不算）。回退旧 state 键兼容。
    done: (ctx) => chipSeated(ctx) || getState(ctx, "chip.phase") === "seated",
    hint: "\u62D4\u51FA/\u6362\u82AF\u7247\uFF1A\u677E\u5F00\u5939\u5B50\u540E\u5782\u76F4\u53D6\u51FA\uFF0C\u653E\u56DE\u6258\u76D8\uFF1B\u53EF\u6362\u5176\u5B83\u82AF\u7247\u6216\u7559\u7A7A\u5EA7\u3002"
  },
  {
    id: "08:dual-power",
    title: "\u63A5\u597D \xB112 V \u4F9B\u7535",
    instruction: "\u6B63\u7535\u6E90\u7EA2\u7EBF\u63A5 +V\u3001\u9ED1\u7EBF\u63A5 0 V\uFF1B\u8D1F\u7535\u6E90\u84DD\u7EBF\u63A5 \u2212V\u3001\u7070\u7EBF\u63A5 0 V\uFF1B\u4E24\u8DEF\u72EC\u7ACB\u5F00\u542F\uFF0C\u786E\u8BA4\u6B63\u8D1F\u8F68\u6709\u6548\u3002",
    why: "\u8FD0\u653E\u7EBF\u6027\u5DE5\u4F5C\u9700\u8981\u6B63\u8D1F\u5BF9\u79F0\u7535\u6E90\u63D0\u4F9B\u8F93\u51FA\u6446\u5E45\uFF1B\u5171\u5730\u662F\u6D4B\u91CF\u57FA\u51C6\u3002",
    observe: "\u6B63\u8D1F\u7535\u6E90\u8F68\u5747\u4E0A\u7535\uFF0C\u82AF\u7247 V+\u3001V\u2212 \u811A\u4F9B\u7535\u6B63\u5E38\u3002",
    target: { kind: "device", device: "psu", id: "psu" },
    // T5-SOP-04：±12 V 双路独立开启（ctx.lab.psu.posOn/negOn）；负轨不得悬空。字段缺失按未满足。
    done: (ctx) => railOn(ctx, "pos") && railOn(ctx, "neg")
  },
  {
    id: "08:nulling",
    title: "\u901A\u7535\u8C03\u96F6\uFF1A\u8F93\u5165\u77ED\u8DEF\uFF0C\u8C03\u96F6\u7535\u4F4D\u5668\u4F7F 6 \u811A\u8F93\u51FA\u76F4\u6D41 \u22480",
    instruction: "\u8FD0\u653E\u8F93\u5165\u7AEF\u77ED\u8DEF\uFF08\u540C\u76F8\u7AEF\u63A5\u5730\uFF09\uFF0C\u4E07\u7528\u8868\u76F4\u6D41\u6863\u6D4B 6 \u811A\u8F93\u51FA\u76F4\u6D41\uFF1B\u8C03\u8282 1/5 \u811A\u4E4B\u95F4\u7684\u8C03\u96F6\u7535\u4F4D\u5668\uFF0C\u4F7F\u8F93\u51FA\u76F4\u6D41\u63A5\u8FD1 0\uFF08\u5224\u636E <0.05 V\uFF09\u3002",
    why: "\u8FD0\u653E\u8F93\u5165\u5931\u8C03\u7535\u538B\u4F1A\u88AB\u653E\u5927\u4E3A\u8F93\u51FA\u76F4\u6D41\u504F\u7F6E\uFF1B\u8C03\u96F6\u628A\u8F93\u51FA\u9759\u6001\u5DE5\u4F5C\u70B9\u62C9\u5230\u96F6\u70B9\uFF0C\u4EA4\u6D41\u6D4B\u91CF\u624D\u4E0D\u88AB\u504F\u7F6E\u6DF9\u6CA1\u3002",
    observe: "\u6A21\u578B\u53C2\u8003\u8C03\u96F6\u8F93\u51FA\u76F4\u6D41 \u22480.0111 V\uFF08\u4EC5 note \u53C2\u8003\uFF1B\u5224\u636E <0.05 V\uFF09\uFF1B\u82E5\u8F93\u51FA\u9876\u5230\u7535\u6E90\u8F68\u6216\u504F\u79FB\u5F88\u5927\uFF0C\u5148\u590D\u67E5\u4F9B\u7535\u3001\u8F93\u5165\u77ED\u8DEF\u4E0E\u82AF\u7247\u662F\u5426\u5165\u5EA7\u538B\u7D27\u3002",
    target: { kind: "port", device: "dmm", id: "tp.OUT", label: "6 \u811A\u8F93\u51FA" },
    hint: "\u8C03\u96F6\u7F51\u7EDC\u63A5\u7EBF\uFF1A1/5 \u2192 NULL.A/B\uFF0CVEE \u2192 NULL.W\u3002",
    done: (ctx) => reportFilled(ctx, "nulling_vout") || Math.abs(Number(getState(ctx, "scope.ch1.dcV") ?? 0)) < 0.05
  },
  {
    id: "08:inverting",
    title: "\u53CD\u76F8\u6BD4\u4F8B\u6D4B\u91CF",
    instruction: "\u6309\u53CD\u76F8\u6BD4\u4F8B\u63A5\u7EBF\uFF0C\u7528\u4E24\u8DEF\u76F4\u6D41\u53EF\u8C03\u6E90\uFF08\u6216\u4EA4\u6D41\u4FE1\u53F7\uFF09\u8BBE\u7F6E\u8F93\u5165\uFF0C\u6D4B\u8F93\u51FA\u7535\u538B/\u6CE2\u5F62\uFF0C\u8BB0\u5F55\u589E\u76CA\u3002",
    why: "\u53CD\u76F8\u6BD4\u4F8B\u662F\u6700\u57FA\u7840\u7684\u8FD0\u653E\u7EC4\u6001\uFF0C\u589E\u76CA\u7531\u53CD\u9988\u7535\u963B\u4E0E\u8F93\u5165\u7535\u963B\u4E4B\u6BD4\u51B3\u5B9A\uFF0C\u8F93\u51FA\u4E0E\u8F93\u5165\u53CD\u76F8\u3002",
    observe: "\u8F93\u51FA\u4E0E\u8F93\u5165\u53CD\u76F8\uFF0C\u5E45\u503C\u6BD4 \u2248 Rf/R1\uFF1B\u6A21\u578B\u53C2\u8003\u8F93\u51FA \u2248 \u22121.988 V\uFF08\u7406\u8BBA \u22122.000\uFF09\u3002",
    target: { kind: "switch", id: "trainer.FB_INV" },
    done: (ctx) => ["inverting"].every((c) => [`fb_in_${c}`, `fb_out_${c}`, `fb_gain_${c}`].every((k) => reportFilled(ctx, k)))
  },
  {
    id: "08:noninverting",
    title: "\u540C\u76F8\u6BD4\u4F8B\u6D4B\u91CF",
    instruction: "\u5207\u6362\u4E3A\u540C\u76F8\u6BD4\u4F8B\u7EC4\u6001\uFF0C\u6D4B\u91CF\u8F93\u5165\u8F93\u51FA\u5E76\u8BB0\u5F55\u589E\u76CA\u3002",
    why: "\u540C\u76F8\u6BD4\u4F8B\u8F93\u5165\u963B\u6297\u9AD8\uFF0C\u589E\u76CA\u4E3A 1 + Rf/R1\uFF0C\u8F93\u51FA\u4E0E\u8F93\u5165\u540C\u76F8\u3002",
    observe: "\u8F93\u51FA\u4E0E\u8F93\u5165\u540C\u76F8\uFF0C\u5E45\u503C\u6BD4 \u2248 1 + Rf/R1\uFF1B\u6A21\u578B\u53C2\u8003\u8F93\u51FA \u2248 2.210 V\uFF08\u7406\u8BBA 2.200\uFF09\u3002",
    target: { kind: "switch", id: "trainer.FB_NON" },
    done: (ctx) => ["noninverting"].every((c) => [`fb_in_${c}`, `fb_out_${c}`, `fb_gain_${c}`].every((k) => reportFilled(ctx, k)))
  },
  {
    id: "08:sum",
    title: "\u53CD\u76F8\u52A0\u6CD5\u6D4B\u91CF",
    instruction: "\u5207\u5230\u52A0\u6CD5\u7EC4\u6001\uFF0C\u4E24\u8DEF\u8F93\u5165\u5355\u72EC\u6FC0\u52B1\u518D\u53E0\u52A0\uFF0C\u6D4B\u8F93\u51FA\u5E76\u6309\u7535\u963B\u6BD4\u4F8B\u6838\u7B97\u6C42\u548C\u7CFB\u6570\u3002",
    why: "\u52A0\u6CD5\u7535\u8DEF\u8F93\u51FA\u4E3A\u5404\u8DEF\u8F93\u5165\u7684\u52A0\u6743\u548C\uFF0C\u6743\u91CD\u7531\u5404\u8F93\u5165\u652F\u8DEF\u7535\u963B\u51B3\u5B9A\u3002",
    observe: "\u8F93\u51FA\u968F\u4E24\u8DEF\u8F93\u5165\u52A0\u6743\u4EE3\u6570\u548C\u53D8\u5316\uFF1B\u6A21\u578B\u53C2\u8003\u8F93\u51FA \u2248 \u22122.976 V\uFF08\u7406\u8BBA \u22123.000\uFF09\u3002",
    target: { kind: "switch", id: "trainer.FB_SUM" },
    done: (ctx) => ["sum"].every((c) => [`fb_in_${c}`, `fb_out_${c}`, `fb_gain_${c}`].every((k) => reportFilled(ctx, k)))
  },
  {
    id: "08:difference",
    title: "\u51CF\u6CD5\uFF08\u5DEE\u5206\uFF09\u6D4B\u91CF",
    instruction: "\u5207\u5230\u51CF\u6CD5\u7EC4\u6001\uFF0C\u4E24\u8DEF\u5206\u522B\u52A0\u4FE1\u53F7\uFF0C\u6D4B\u8F93\u51FA\u5E76\u6838\u7B97\u5DEE\u5206\u589E\u76CA\u3002",
    why: "\u51CF\u6CD5\u7535\u8DEF\u653E\u5927\u4E24\u8F93\u5165\u4E4B\u5DEE\uFF0C\u8981\u6C42\u4E24\u4FA7\u7535\u963B\u5BF9\u79F0\u5339\u914D\u3002",
    observe: "\u8F93\u51FA\u4E0E\u4E24\u8F93\u5165\u4E4B\u5DEE\u6210\u6B63\u6BD4\uFF0CAu = Rf/R1\uFF08\u5BF9\u79F0\u5339\u914D\uFF09\uFF1B\u6A21\u578B\u53C2\u8003\u8F93\u51FA \u2248 \u22120.988 V\uFF08\u7406\u8BBA \u22121.000\uFF09\u3002",
    target: { kind: "switch", id: "trainer.FB_DIFF" },
    done: (ctx) => ["difference"].every((c) => [`fb_in_${c}`, `fb_out_${c}`, `fb_gain_${c}`].every((k) => reportFilled(ctx, k)))
  },
  {
    id: "08:integral",
    title: "\u79EF\u5206\u6CE2\u5F62\u89C2\u5BDF",
    instruction: "\u5207\u5230\u79EF\u5206\u7EC4\u6001\uFF0C\u8F93\u5165\u4F4E\u9891\u65B9\u6CE2\uFF08\u7EA6 20 Hz\u30012 Vpp\uFF09\uFF0C\u793A\u6CE2\u5668\u770B\u8F93\u51FA\u659C\u5761\uFF1B\u7528\u677F\u4E0A\u5F00\u5173\u590D\u4F4D\u79EF\u5206\u7535\u5BB9\u3002",
    why: "\u79EF\u5206\u7535\u8DEF\u8F93\u51FA\u4E0E\u8F93\u5165\u5BF9\u65F6\u95F4\u7684\u79EF\u5206\u6210\u6B63\u6BD4\uFF0C\u65B9\u6CE2\u8F93\u5165\u5BF9\u5E94\u7EBF\u6027\u659C\u5761\u3002",
    observe: "\u65B9\u6CE2\u9AD8\u7535\u5E73\u65F6\u8F93\u51FA\u5355\u5411\u659C\u5761\uFF0C\u4F4E\u7535\u5E73\u65F6\u53CD\u5411\u659C\u5761\uFF1B\u8F93\u51FA\u5E45\u503C >0.0005 Vpp \u5373\u5224\u65B9\u5411\u6709\u6548\uFF1B\u590D\u4F4D\u540E\u79EF\u5206\u7535\u5BB9\u6E05\u96F6\u3002",
    target: { kind: "device", device: "scope", id: "scope" },
    done: (ctx) => ["integral"].every((c) => [`fb_in_${c}`, `fb_out_${c}`, `fb_gain_${c}`].every((k) => reportFilled(ctx, k)))
  },
  {
    id: "08:report",
    title: "\u586B\u5199\u5B9E\u9A8C\u8BB0\u5F55\u8868",
    instruction: "\u628A\u4E94\u79CD\u7EC4\u6001\u7684\u8F93\u5165\u3001\u8F93\u51FA\u3001\u9891\u7387\u4E0E\u589E\u76CA/\u76F8\u4F4D\u5199\u5165\u8BB0\u5F55\u8868\uFF0C\u5E76\u753B\u79EF\u5206\u6CE2\u5F62\u3002",
    why: "\u5BF9\u7167\u963B\u5BB9\u6BD4\u9A8C\u8BC1\u9884\u671F\u7ED3\u679C\uFF0C\u662F\u5224\u65AD\u63A5\u7EBF\u4E0E\u8BA1\u7B97\u662F\u5426\u6B63\u786E\u7684\u4F9D\u636E\u3002",
    observe: "\u4E94\u79CD\u7EC4\u6001\u8BB0\u5F55\u9F50\u5168\uFF0C\u79EF\u5206\u6CE2\u5F62\u56FE\u6807\u6CE8\u659C\u5761\u65B9\u5411\u4E0E\u590D\u4F4D\u70B9\u3002",
    target: { kind: "reportField", id: "report" },
    done: (ctx) => CONFIG_ROWS.every((c) => [`fb_in_${c.id}`, `fb_out_${c.id}`, `fb_gain_${c.id}`].every((k) => reportFilled(ctx, k)))
  }
];
var spec4 = {
  meta: {
    id: "08",
    title: "\u8FD0\u7B97\u653E\u5927\u7535\u8DEF\u7684\u7EBF\u6027\u5E94\u7528",
    titleShort: "\u8FD0\u653E\u5E94\u7528",
    subtitle: "\xB5A741 \u5B89\u88C5\u3001\u53CD\u76F8/\u540C\u76F8/\u52A0\u6CD5/\u51CF\u6CD5/\u79EF\u5206\u7EC4\u6001\u7684\u589E\u76CA\u4E0E\u6CE2\u5F62\u6D4B\u91CF",
    objectives: [
      "\u638C\u63E1 DIP-8 \u8FD0\u653E\u82AF\u7247\u7684\u6807\u51C6\u67E5\u770B\u3001\u5939\u6301\u3001\u5BF9\u51C6\u3001\u5165\u5EA7\u3001\u538B\u7D27\u4E0E\u901A\u7535\u8C03\u96F6\u6D41\u7A0B",
      "\u7406\u89E3\u53CD\u76F8\u3001\u540C\u76F8\u3001\u52A0\u6CD5\u3001\u51CF\u6CD5\u7EC4\u6001\u7684\u589E\u76CA\u5173\u7CFB\u4E0E\u76F8\u4F4D",
      "\u89C2\u5BDF\u79EF\u5206\u7535\u8DEF\u5BF9\u8F93\u5165\u6CE2\u5F62\u7684\u53D8\u6362\uFF0C\u4F1A\u7528\u793A\u6CE2\u5668\u8BB0\u5F55\u659C\u5761\u6CE2\u5F62"
    ],
    optionalConfigs: ["\u5FAE\u5206\u7535\u8DEF\uFF08\u9009\u5B66\uFF0C\u4E0D\u8FDB\u5FC5\u505A\u4E3B\u7EBF\uFF1B\u81EA\u7531\u6A21\u5F0F\u53EF\u4F5C\u4E3A\u53EF\u9009\u5165\u53E3\uFF09"],
    instruments: ["\u53CC\u8DEF\u76F4\u6D41\u7535\u6E90", "\u51FD\u6570\u4FE1\u53F7\u6E90", "\u53CC\u901A\u9053\u793A\u6CE2\u5668", "\u6570\u5B57\u4E07\u7528\u8868", "IC \u53D6\u653E\u5939"],
    durationMin: 60,
    accent: "#3d9b7a"
  },
  tasks: [
    { id: "08:t1", text: "\u65AD\u7535\u5B8C\u6210\u82AF\u7247\u548C\u53CD\u9988\u7F51\u7EDC\u63A5\u7EBF\uFF0C\u6838\u5BF9\u82AF\u7247\u65B9\u5411\u3001\u4F9B\u7535\u4E0E\u516C\u5171\u5730\u3002", measure: "\xB5A741 \u6B63\u786E\u5165\u5EA7\u538B\u7D27" },
    { id: "08:t2", text: "\u6BD4\u8F83\u53CD\u76F8\u3001\u540C\u76F8\u3001\u6C42\u548C\u3001\u5DEE\u5206\u548C\u79EF\u5206\u914D\u7F6E\uFF1B\u6BCF\u6B21\u6539\u53D8\u53CD\u9988\u63A5\u7EBF\u540E\u518D\u901A\u7535\u6D4B\u91CF\u3002", measure: "\u4E94\u79CD\u7EC4\u6001\u8BB0\u5F55" },
    { id: "08:t3", text: "\u6D4B\u91CF\u8F93\u5165\u8F93\u51FA\u6CE2\u5F62\u3001\u589E\u76CA\u548C\u76F8\u4F4D\uFF0C\u6BD4\u8F83\u4E0E\u963B\u5BB9\u6BD4\u6240\u51B3\u5B9A\u7684\u9884\u671F\u7ED3\u679C\u3002", measure: "\u589E\u76CA/\u76F8\u4F4D\u5BF9\u7167" }
  ],
  report: {
    tables: [
      {
        id: "t1-closed-loop",
        title: "\u95ED\u73AF\u54CD\u5E94",
        columns: ["\u914D\u7F6E", "\u8F93\u5165 Vpp", "\u8F93\u51FA Vpp", "\u9891\u7387 Hz", "\u589E\u76CA\u6216\u76F8\u4F4D"],
        rows: CONFIG_ROWS.map((c) => ({
          id: `row-${c.id}`,
          label: c.label,
          cells: [
            fixed(c.label),
            text(`fb_in_${c.id}`),
            c.id === "integral" ? text(`fb_out_${c.id}`) : num(`fb_out_${c.id}`, c.refGain, 0.08, "", c.note),
            text(`fb_freq_${c.id}`),
            text(`fb_gain_${c.id}`)
          ]
        }))
      }
    ],
    guideFields: {}
  },
  guide: guide4,
  autoDemo: [
    {
      id: "08:demo-1",
      title: "\u6253\u5F00\u8BB2\u4E49",
      narration: "\u9605\u8BFB\u8BB2\u4E49\uFF0C\u627E\u5230 \xB5A741 \u82AF\u5EA7\u3001\u53CD\u76F8/\u540C\u76F8\u7AEF\u3001\u53CD\u9988\u652F\u8DEF\u4E0E\u4F9B\u7535\u811A\u3002",
      apply: (draft) => {
        draft.handoutOpened = true;
      }
    },
    {
      id: "08:demo-2",
      title: "\u67E5\u770B\u82AF\u7247",
      narration: "\u70B9\u51FB\u6258\u76D8\u4E0A\u7684 \xB5A741 \u62FF\u5230\u773C\u524D\u653E\u5927\uFF0C\u65CB\u8F6C\u6838\u5BF9\u4E1D\u5370\u578B\u53F7\u3001\u7F3A\u53E3\u4E0E 1 \u811A\u5706\u70B9\u3002",
      apply: (draft) => {
        draft.chip = { chipId: "uA741", phase: "inspect" };
      },
      waitMs: 700
    },
    {
      id: "08:demo-3",
      title: "\u5939\u6301\u5BF9\u51C6\u5165\u5EA7",
      narration: "\u7528 IC \u5939\u5939\u4F4F\u82AF\u7247\uFF0C\u79FB\u5230 DIP-8 \u82AF\u5EA7\u4E0A\u65B9\uFF0C\u7F3A\u53E3\u5BF9\u51C6\u82AF\u5EA7\u6807\u8BB0\uFF0C\u5411\u4E0B\u5165\u5EA7\u5E76\u538B\u7D27\u3002",
      apply: (draft) => {
        draft.chip = { chipId: "uA741", phase: "seated", seatId: "UQ" };
      },
      waitMs: 700
    },
    {
      id: "08:demo-4",
      title: "\u63A5 \xB112 V",
      narration: "\u6B63\u7535\u6E90\u63A5 +V/0 V\uFF0C\u8D1F\u7535\u6E90\u63A5 \u2212V/0 V\uFF0C\u4E24\u8DEF\u72EC\u7ACB\u5F00\u542F\u3002",
      apply: (draft) => {
        draft.psu = { pos: { voltage: 12, enabled: true }, neg: { voltage: -12, enabled: true } };
      },
      leads: [
        { id: "08:auto-psu-plus", color: "red", kind: "banana-red", a: { device: "psu", terminal: "+" }, b: { device: "trainer", terminal: "J478.571" } },
        { id: "08:auto-psu-gnd", color: "black", kind: "banana-black", a: { device: "psu", terminal: "GND" }, b: { device: "trainer", terminal: "J366.758" } },
        { id: "08:auto-psu-neg", color: "blue", kind: "banana-blue", a: { device: "psu", terminal: "\u2212" }, b: { device: "trainer", terminal: "J552.648" } }
      ]
    },
    {
      id: "08:demo-5",
      title: "\u9010\u7EC4\u6001\u6D4B\u91CF",
      narration: "\u4F9D\u6B21\u5207\u5230\u53CD\u76F8\u3001\u540C\u76F8\u3001\u52A0\u6CD5\u3001\u51CF\u6CD5\u7EC4\u6001\u6D4B\u589E\u76CA\uFF1B\u79EF\u5206\u7EC4\u6001\u8F93\u5165 20 Hz \u65B9\u6CE2\u89C2\u5BDF\u659C\u5761\u3002",
      apply: (draft) => {
        draft.afg = { wave: "sine", freqHz: 1e3, ampVpp: 0.2, offsetV: 0, output: true };
        draft.scope = { ch1: { enabled: true }, ch2: { enabled: true }, running: true };
      }
    }
  ],
  documents: docUrls("08")
};
var __default4 = spec4;

// apps/lab-next/src/course/09.ts
var TUNE_ROWS = [800, 900, 950, 1e3, 1050, 1100, 1200, 1300];
var LOOP_ROWS = [
  { id: "orig", label: "\u539F\u59CB\u963B\u5BB9", freq: 994.7, freqRel: 0.035, vppRef: 8.66, vppRel: 0.15, trend: "\u6807\u79F0 R=16k\u03A9\u3001C=10nF\uFF1Bf0=1/(2\u03C0RC)\u2248994.7 Hz\uFF08\xB135 Hz\uFF09\uFF1B\u6A21\u578B\u53C2\u8003\u95ED\u73AF Uo\u22488.660 Vpp" },
  { id: "r1", label: "R\u2081 \u5E76\u5165 100k\u03A9", freq: 1071.3, freqRel: 0.05, vppRef: null, trend: "\u5E76 R \u2192 \u7B49\u6548 R\u2193 \u2192 \u632F\u8361\u9891\u7387\u5347\u9AD8\uFF08\u89E3\u6790 \u22481071.3 Hz\uFF09" },
  { id: "r2", label: "R\u2082 \u5E76\u5165 100k\u03A9", freq: 1071.3, freqRel: 0.05, vppRef: null, trend: "\u5E76 R \u2192 \u7B49\u6548 R\u2193 \u2192 \u632F\u8361\u9891\u7387\u5347\u9AD8\uFF08\u89E3\u6790 \u22481071.3 Hz\uFF09" },
  { id: "c1", label: "C\u2081 \u5E76\u5165 0.01\xB5F", freq: 703.4, freqRel: 0.05, vppRef: null, trend: "\u5E76 C \u2192 \u7B49\u6548 C\u2191 \u2192 \u632F\u8361\u9891\u7387\u964D\u4F4E\uFF08\u89E3\u6790 \u2248703.4 Hz\uFF09" },
  { id: "c2", label: "C\u2082 \u5E76\u5165 0.01\xB5F", freq: 703.4, freqRel: 0.05, vppRef: null, trend: "\u5E76 C \u2192 \u7B49\u6548 C\u2191 \u2192 \u632F\u8361\u9891\u7387\u964D\u4F4E\uFF08\u89E3\u6790 \u2248703.4 Hz\uFF09" }
];
var guide5 = [
  {
    id: "09:handout",
    title: "\u9605\u8BFB\u5B9E\u9A8C\u8BB2\u4E49",
    instruction: "\u6253\u5F00\u8BB2\u4E49\uFF0C\u5BF9\u7167 RC \u6865\u5F0F\u632F\u8361\u7535\u8DEF\u539F\u7406\u56FE\uFF0C\u8BA4\u8BC6\u632F\u8361\u533A +UCC\u3001D\uFF08\u5730\uFF09\u3001A/B\u3001C\uFF08Uo\uFF09\u3001\u53CD\u9988\u63A5\u70B9\u4E0E V\u2081/V\u2082 \u5404\u5F15\u811A\u3002",
    why: "\u632F\u8361\u7535\u8DEF\u7531\u9009\u9891\u7F51\u7EDC\u3001\u653E\u5927\u4E0E\u6B63\u53CD\u9988\u6784\u6210\uFF0C\u5148\u770B\u6E05\u65AD\u5F00/\u95ED\u5408\u53CD\u9988\u7684\u63A5\u70B9\uFF0C\u518D\u5206\u6B65\u6D4B\u91CF\u3002",
    observe: "\u5728\u677F\u4E0A\u627E\u5230 LOOP \u53CD\u9988\u5F00\u5173\u3001NET IN/NET OUT\u3001R\u2081/R\u2082\u3001C\u2081/C\u2082 \u63D2\u63A5\u4F4D\u3002",
    target: { kind: "document", id: "handout" },
    // TODO(Lane 3): handoutOpened 状态字段落地后接入
    done: (ctx) => ctx.state?.handoutOpened === true
  },
  {
    id: "09:tune-network",
    title: "\u65AD\u5F00 A\u2013B\uFF0C\u626B\u9891\u6D4B\u91CF RC \u9009\u9891\u7F51\u7EDC\u5E45\u9891/\u76F8\u9891\u7279\u6027",
    instruction: "\u65AD\u7535\u786E\u8BA4 A\u2013B \u65AD\u5F00\uFF08A/0V \u4E0E KIT.B \u4E4B\u95F4\u65E0\u8DF3\u7EBF\uFF09\uFF1B\u4FE1\u53F7\u6E90\u63A2\u5934\u63A5 NET IN\u3001\u5730\u5939\u63A5 GND\uFF0CCH1 \u63A5 C \u70B9\u3001CH2 \u63A5 A \u70B9\uFF0C\u4E24\u5730\u5939\u63A5 GND\u3002\u6309\u8868 9-1 \u9891\u70B9\u9010\u70B9\u7ED9\u6B63\u5F26\u6FC0\u52B1\uFF08\u22483 Vrms\uFF0C\u22488.49 Vpp\uFF09\uFF0C\u8BFB CH2 \u8F93\u51FA\u5E45\u503C\u4E0E\u53CC\u901A\u9053\u76F8\u4F4D\uFF0C\u627E\u5230\u8F93\u51FA\u6700\u5927\u3001\u8FD1\u540C\u76F8\u7684\u9891\u7387\u3002",
    why: "RC \u4E32\u5E76\u8054\u9009\u9891\u7F51\u7EDC\u5728\u8C10\u632F\u9891\u7387\u4E0A\u53CD\u9988\u7CFB\u6570\u6700\u5927\u3001\u76F8\u79FB\u4E3A\u96F6\uFF0C\u8FD9\u662F\u632F\u8361\u7684\u76F8\u4F4D\u6761\u4EF6\u3002\u5F00\u73AF\u624D\u80FD\u6D4B\u7F51\u7EDC\u672C\u8EAB\u7684\u4F20\u8F93\u7279\u6027\u3002",
    observe: "\u8C10\u632F\u70B9\u9644\u8FD1\u8F93\u51FA\u5E45\u503C\u6700\u5927\u3001\u76F8\u4F4D\u8FD1 0\xB0\uFF08\u540C\u76F8\uFF09\uFF1B\u504F\u79BB\u8C10\u632F\u70B9\u5E45\u503C\u4E0B\u964D\u3001\u76F8\u4F4D\u8D85\u524D\u6216\u6EDE\u540E\u3002\u6709\u6548\u8BFB\u6570\uFF1Aafg.output=true\u3001\u53CC\u901A\u9053 vpp>0\u3001\u9891\u7387\u5339\u914D\u3001\u65E0 fault\u3002",
    target: { kind: "device", device: "scope", id: "scope" },
    hint: "\u8BB2\u4E49\u53E6\u5217 200/500/2000 Hz \u53C2\u8003\u70B9\uFF1B\u62A5\u544A\u4E3B\u8868\u6309 800~1300 Hz \u516B\u70B9\u8BB0\u5F55\u3002",
    // T5-SOP-04：开环扫频信号源已开（ctx.lab.afg.outputOn===true）；CH1 接 C 点、CH2 接 A 点，两路探头已连。
    // TODO(Lane 6)：props 端子 ID 对齐后，按端点 device/terminal 判定对端 NET IN/A 点。
    done: (ctx) => {
      const lab = labSnapshot(ctx);
      return afgOn(ctx) && Boolean(lab.leads.ch1Tip && lab.leads.ch2Tip) && TUNE_ROWS.every((f) => [`tn_in_${f}`, `tn_out_${f}`, `tn_phase_${f}`].every((k) => reportFilled(ctx, k)));
    }
  },
  {
    id: "09:q-point",
    title: "\u5173\u95ED\u4FE1\u53F7\u6E90\uFF0C\u6D4B\u91CF\u4E24\u53EA\u6676\u4F53\u7BA1\u9759\u6001\u5DE5\u4F5C\u70B9",
    instruction: "\u5148\u6309 OUTPUT \u5173\u95ED MAIN\uFF1B\u63A5\u5165 +12 V \u5355\u6B63\u7535\u6E90\u3002\u4E07\u7528\u8868 dcV\uFF0C\u9ED1\u8868\u7B14\u63A5 GND\uFF0C\u7EA2\u8868\u7B14\u4F9D\u6B21\u6D4B V\u2081\u3001V\u2082 \u7684 B1/C1/E1/B2/C2/E2 \u5BF9\u5730\u7535\u538B\uFF0C\u8BA1\u7B97 VBEQ1=VB1\u2212VE1\u3001VBEQ2=VB2\u2212VE2\u3002",
    why: "\u5148\u786E\u8BA4\u653E\u5927\u7EA7\u9759\u6001\u504F\u7F6E\u6B63\u5E38\uFF0C\u95ED\u73AF\u8D77\u632F\u540E\u624D\u6709\u7A33\u5B9A\u653E\u5927\u3002\u4FE1\u53F7\u6E90\u672A\u5173\u4F1A\u8BA9\u76F4\u6D41\u8BFB\u6570\u88AB\u4EA4\u6D41\u53E0\u52A0\u8DF3\u52A8\u3002",
    observe: "\u7845\u7BA1 VBE\u22480.6~0.7 V\uFF1B\u5404\u6781\u7535\u4F4D\u4E0D\u9876\u5230\u7535\u6E90\u8F68/\u5730\u8F68\uFF1B\u8BFB\u6570\u6709\u9650\u3001\u65E0 fault\u3002",
    target: { kind: "port", device: "dmm", id: "tp.B1", label: "V\u2081 \u57FA\u6781" },
    hint: "\u6676\u4F53\u7BA1\u5DF2\u88C5\u5728\u677F\u4E0A\uFF0C\u6D4B\u91CF\u6838\u5BF9 B/C/E \u5F15\u811A\u5BF9\u5E94\uFF0C\u907F\u514D\u77ED\u63A5\u76F8\u90BB\u6D4B\u70B9\u3002",
    // T5-SOP-04：静态测量前关闭信号源 MAIN、+12 V 单正电源已通（ctx.lab.psu.posOn）；六格有限 + VBE/不顶轨门见报告格判据。
    done: (ctx) => afgOff(ctx) && railOn(ctx, "pos") && ["B1", "C1", "E1", "B2", "C2", "E2"].every((p) => reportFilled(ctx, `q_${p}`))
  },
  {
    id: "09:oscillate",
    title: "\u65AD\u7535\u63A5\u901A A\u2013B\uFF0C\u901A\u7535\u8D77\u632F\u5E76\u8C03 RP \u7A33\u5E45",
    instruction: "\u65AD\u7535\uFF1B\u8DF3\u7EBF A/0V \u2192 KIT.B \u63A5\u901A\u53CD\u9988\u73AF\uFF1B\u4FE1\u53F7\u6E90\u4E0D\u63A5\u653E\u5927\u8F93\u5165\uFF0C\u901A\u7535\u3002CH1 \u6D4B KIT.Uo\uFF0C\u89C2\u5BDF\u662F\u5426\u8D77\u632F\uFF1B\u8C03\u7A33\u5E45\u7535\u4F4D\u5668 RP \u4F7F\u8F93\u51FA\u7A33\u5B9A\u3001\u4E0D\u524A\u9876\uFF0C\u8BB0\u5F55\u8F93\u51FA\u5E45\u503C\uFF08Vpp \u4E0E\u5CF0\u503C Vpp/2\uFF09\u3001\u632F\u8361\u9891\u7387\u4E0E\u6CE2\u5F62\u72B6\u6001\u3002",
    why: "\u95ED\u73AF\u540E\u9009\u9891\u7F51\u7EDC\u9009\u9891\u3001\u653E\u5927\u7EA7\u63D0\u4F9B\u589E\u76CA\uFF0C\u6EE1\u8DB3\u5E45\u503C/\u76F8\u4F4D\u6761\u4EF6\u5373\u81EA\u6FC0\uFF1BRP \u6539\u53D8\u589E\u76CA\uFF0C\u8FC7\u6DF1\u524A\u6CE2\u3001\u8FC7\u6D45\u505C\u632F\u3002",
    observe: "\u51FA\u73B0\u7A33\u5B9A\u6B63\u5F26\u6CE2\u3001oscillating=true\uFF1B\u6807\u79F0\u53C2\u6570\u4E0B\u9891\u7387 \u2248994.7 Hz\uFF08\xB135 Hz\uFF09\uFF1B\u6CE2\u5F62\u6B63\u5F26\u3001\u65E0\u660E\u663E\u524A\u9876\u3002\u65E7\u5185\u6838 733.2 \u7B49\u9891\u7387\u4E3A\u68C0\u6D4B\u53E3\u5F84\u7F3A\u9677\u503C\uFF0C\u5DF2\u4F5C\u5E9F\uFF0C\u4E0D\u4F5C\u5408\u683C\u5224\u636E\u3002\u6A21\u578B\u5C40\u9650\uFF08L7-025\uFF09\uFF1A\u7B80\u5316 BJT \u6A21\u578B\u5168\u95ED\u73AF\u6781\u9650\u73AF\u6536\u655B\u5728 \u2248648 Hz\uFF0C\u5BF9\u5916\u62A5\u503C\u4EE5 Wien \u6807\u79F0 994.7 Hz \u4E3A\u51C6\uFF1B\u6781\u9650\u73AF\u73B0\u8C61\u4EC5\u4F5C\u5DF2\u77E5\u5C40\u9650\u62AB\u9732\uFF0C\u5F85 rbe/\u5BC6\u52D2/\u7EA7\u95F4\u76F8\u79FB\u6A21\u578B\u8FED\u4EE3\u590D\u6D4B\u3002",
    target: { kind: "switch", id: "trainer.LOOP" },
    // T5-SOP-04：闭环 A–B 跳线已接通（ctx.lab.trainer.switches.LOOP 为通态）；回退旧 state 键兼容。
    done: (ctx) => {
      const loopOn = switchOn(ctx, "LOOP") || getState(ctx, "trainer.switches.LOOP") === true;
      return loopOn && LOOP_ROWS.slice(0, 1).every((r) => [`lp_freq_${r.id}`, `lp_vpp_${r.id}`].every((k) => reportFilled(ctx, k)));
    }
  },
  {
    id: "09:rc-change",
    title: "\u65AD\u7535\u9010\u53EA\u5E76\u5165\u7535\u963B/\u7535\u5BB9\u91CD\u590D\u6D4B\u91CF",
    instruction: "\u6BCF\u6B21\u53EA\u5E76\u5165\u4E00\u53EA\uFF0C\u65AD\u7535\u64CD\u4F5C\uFF1AR\u2081 \u5E76\u5165 100k\u03A9\uFF08KIT.Ra\uFF09\u3001R\u2082 \u5E76\u5165 100k\u03A9\uFF08KIT.Rb\uFF09\u3001C\u2081 \u5E76\u5165 0.01\xB5F\uFF08KIT.C\uFF09\u3001C\u2082 \u5E76\u5165 0.01\xB5F\uFF08KIT.SER\uFF09\u3002\u6BCF\u7EC4\u5E76\u5165\u540E\u901A\u7535\u8C03 RP \u7A33\u5E45\uFF0C\u8BB0\u5F55\u8F93\u51FA\u5E45\u503C\u4E0E\u9891\u7387\uFF1B\u5B8C\u6210\u540E\u65AD\u7535\u62C6\u9664\u5168\u90E8\u5E76\u5165\u4EF6\u3002",
    why: "\u9694\u79BB\u5355\u53EA\u53C2\u6570\u5BF9\u8C10\u632F\u9891\u7387\u7684\u5F71\u54CD\uFF0C\u4FBF\u4E8E\u5F52\u56E0\uFF1B\u5E26\u7535\u5E76\u5165\u4F1A\u88AB\u62E6\u622A\uFF0C\u540C\u65F6\u5E76\u5165\u591A\u53EA\u65E0\u6CD5\u5F52\u56E0\u3002",
    observe: "\u5E76\u5165\u7535\u963B \u2192 \u7B49\u6548 R \u51CF\u5C0F \u2192 \u9891\u7387\u5347\u9AD8\uFF1B\u5E76\u5165\u7535\u5BB9 \u2192 \u7B49\u6548 C \u589E\u5927 \u2192 \u9891\u7387\u964D\u4F4E\u3002\u56DB\u7EC4\u9891\u7387/\u5E45\u503C\u6709\u6548\uFF0C\u8D8B\u52BF\u4E0E\u7406\u8BBA\u4E00\u81F4\u3002",
    target: { kind: "switch", id: "trainer.RC_MODULE" },
    done: (ctx) => LOOP_ROWS.slice(1).every((r) => [`lp_freq_${r.id}`, `lp_vpp_${r.id}`].every((k) => reportFilled(ctx, k)))
  },
  {
    id: "09:feedback-measure",
    title: "\u8D1F\u53CD\u9988\u6D4B\u91CF\uFF1AUi/Uo/Uf/RF+RP\uFF0C\u8BA1\u7B97 AuF \u4E0E F",
    instruction: "\u62C6\u9664\u5E76\u5165\u4EF6\uFF0C\u4FDD\u6301\u95ED\u73AF A\u2013B \u63A5\u901A\uFF0C\u8BB0\u5F55\u53C2\u8003\u632F\u8361\u5E45\u503C\u4E0E\u9891\u7387\u3002\u65AD\u7535\u65AD\u5F00 A\u2013B\uFF0C\u4FE1\u53F7\u6E90\u63A5 KIT.B\uFF08\u653E\u5927\u8F93\u5165\uFF09\uFF0C\u901A\u7535\u6309\u53C2\u8003\u632F\u8361\u9891\u7387\u7ED9\u6B63\u5F26\u6FC0\u52B1\uFF1BCH1 \u6D4B Ui\uFF08B \u70B9\uFF09\u3001CH2 \u6D4B Uo\uFF0C\u8C03\u6FC0\u52B1\u4F7F Uo \u4E0E\u53C2\u8003\u5E45\u503C\u76F8\u5F53\uFF1B\u518D\u628A CH2 \u79FB\u5230 E1\uFF08KIT.RE1\uFF09\u6D4B Uf\u3002\u65AD\u7535\u7528 ohm \u6863\u6D4B KIT.RF \u5230 KIT.RE1 \u53CD\u9988\u652F\u8DEF\u603B\u963B RF+RP\uFF1B\u8BA1\u7B97 AuF=Uo/Ui\u3001F=Uf/Uo\uFF08\u7406\u8BBA F=RE1/(RE1+RF+RP)\uFF09\u3002",
    why: "\u632F\u8361\u5E45\u503C\u6761\u4EF6 AuF\xB7F\u22481\uFF1B\u7528\u5B9E\u6D4B\u53CD\u9988\u7CFB\u6570\u6838\u5BF9\u653E\u5927\u500D\u6570\u662F\u5426\u6EE1\u8DB3\u8D77\u632F\u8981\u6C42\u3002\u5E26\u7535\u6D4B\u7535\u963B\u3001\u7535\u963B\u6863\u672A\u65AD\u5F00\u56DE\u8DEF\u4F1A\u4F7F\u8BFB\u6570\u542B\u5E76\u8054\u652F\u8DEF\uFF0C\u4EA7\u751F\u504F\u5DEE\u3002",
    observe: "Ui\u3001Uo\u3001Uf \u6709\u6548\u3001\u540C\u9891\uFF1BRF+RP \u6709\u9650\u3001\u4E0E\u6807\u79F0\u540C\u91CF\u7EA7\uFF1BAuF\xB7F \u4E0E 1 \u540C\u91CF\u7EA7\uFF08\u7A33\u5E45\u95ED\u73AF\u6761\u4EF6\uFF09\u3002",
    target: { kind: "reportField", id: "t3-feedback" },
    done: (ctx) => ["fb_ui", "fb_uo", "fb_uf", "fb_rfp", "fb_auf", "fb_f"].every((k) => reportFilled(ctx, k))
  },
  {
    id: "09:report",
    title: "\u586B\u5199\u5B9E\u9A8C\u8BB0\u5F55\u8868",
    instruction: "\u628A\u9009\u9891\u7F51\u7EDC\u6570\u636E\u3001\u95ED\u73AF\u8D77\u632F\u8BB0\u5F55\u3001\u963B\u5BB9\u53D8\u5316\u7ED3\u679C\u4E0E\u53CD\u9988\u7CFB\u6570\u8BA1\u7B97\u5199\u5165\u8BB0\u5F55\u8868\uFF0C\u5E76\u753B\u5B9E\u9645\u6CE2\u5F62\u3002",
    why: "\u5B8C\u6574\u8BB0\u5F55\u4F9B\u8BFE\u540E\u6838\u5BF9\u632F\u8361\u6761\u4EF6\u4E0E\u9891\u7387\u4F30\u7B97\u3002",
    observe: "\u4E09\u5F20\u8868\u65E0\u7A7A\u7F3A\uFF0C\u6CE2\u5F62\u56FE\u6807\u6CE8\u7A33\u6001\u9891\u7387\u4E0E\u5E45\u503C\u3002",
    target: { kind: "reportField", id: "report" },
    done: (ctx) => TUNE_ROWS.every((f) => [`tn_in_${f}`, `tn_out_${f}`, `tn_phase_${f}`].every((k) => reportFilled(ctx, k))) && LOOP_ROWS.every((r) => [`lp_freq_${r.id}`, `lp_vpp_${r.id}`].every((k) => reportFilled(ctx, k))) && ["fb_ui", "fb_uo", "fb_uf", "fb_rfp", "fb_auf", "fb_f"].every((k) => reportFilled(ctx, k))
  }
];
var spec5 = {
  meta: {
    id: "09",
    title: "RC \u6B63\u5F26\u6CE2\u632F\u8361\u7535\u8DEF",
    titleShort: "RC \u632F\u8361",
    subtitle: "\u9009\u9891\u7F51\u7EDC\u626B\u63CF\u3001\u95ED\u73AF\u8D77\u632F\u4E0E\u7A33\u5E45\u3001\u963B\u5BB9\u53D8\u5316\u5BF9\u9891\u7387\u7684\u5F71\u54CD\u53CA\u53CD\u9988\u7CFB\u6570\u6D4B\u91CF",
    objectives: [
      "\u7406\u89E3 RC \u6865\u5F0F\u632F\u8361\u7684\u76F8\u4F4D\u4E0E\u5E45\u503C\u6761\u4EF6",
      "\u5B66\u4F1A\u89C2\u5BDF\u8D77\u632F\u5230\u7A33\u5E45\u8FC7\u7A0B\uFF0C\u8C03\u8282 RP \u5F97\u5230\u7A33\u5B9A\u6B63\u5F26\u6CE2",
      "\u638C\u63E1\u9009\u9891\u7F51\u7EDC R/C \u53D8\u5316\u5BF9\u632F\u8361\u9891\u7387\u7684\u5F71\u54CD\u4E0E\u53CD\u9988\u7CFB\u6570\u8BA1\u7B97"
    ],
    instruments: ["\u76F4\u6D41\u7535\u6E90\uFF08+12V \u5355\u6B63\uFF09", "\u51FD\u6570\u4FE1\u53F7\u6E90", "\u53CC\u901A\u9053\u793A\u6CE2\u5668", "\u6570\u5B57\u4E07\u7528\u8868"],
    durationMin: 60,
    accent: "#b8745b"
  },
  tasks: [
    { id: "09:t1", text: "\u5E45\u9891\u7279\u6027\uFF1A\u65AD\u5F00 A\u3001B\uFF1B\u51FD\u6570\u53D1\u751F\u5668\u63A5 NET IN\uFF0CCH1 \u6D4B C\u3001CH2 \u6D4B A\uFF0C\u6309\u8868 9-1 \u516B\u70B9\u626B\u9891\u627E\u8F93\u51FA\u6700\u5927\u4E14\u540C\u76F8\u7684\u9891\u7387\uFF08200/500/2000 \u4E3A\u8BB2\u4E49\u53C2\u8003\u70B9\uFF09\u3002", measure: "\u9009\u9891\u7F51\u7EDC\u516B\u70B9\u8BB0\u5F55" },
    { id: "09:t2", text: "\u9759\u6001\u5DE5\u4F5C\u70B9\uFF1A\u5173\u95ED\u4FE1\u53F7\u6E90\uFF0C\u63A5\u5165 +12 V\uFF0C\u4E07\u7528\u8868\u6D4B V\u2081\u3001V\u2082 \u7684 B/C/E \u7535\u538B\u4E0E VBEQ\u3002", measure: "\u9759\u6001\u516D\u70B9\u8BB0\u5F55" },
    { id: "09:t3", text: "\u95ED\u73AF\u632F\u8361\uFF1A\u65AD\u7535\u8FDE\u63A5 A\u3001B \u518D\u901A\u7535\uFF0CCH1 \u6D4B Uo\uFF0C\u8C03 RP \u81F3\u6CE2\u5F62\u7A33\u5B9A\u63A5\u8FD1\u6B63\u5F26\uFF0C\u8BB0\u5F55\u5E45\u503C\u4E0E\u9891\u7387\u5E76\u753B\u6CE2\u5F62\u3002", measure: "\u95ED\u73AF\u539F\u59CB\u963B\u5BB9\u8BB0\u5F55" },
    { id: "09:t4", text: "\u963B\u5BB9\u53D8\u5316\uFF1A\u65AD\u7535\u4E00\u6B21\u53EA\u5E76\u5165\u4E00\u53EA\u5143\u4EF6\uFF0CR\u2081/R\u2082 \u5E76 100 k\u03A9\u3001C\u2081/C\u2082 \u5E76 0.01 \xB5F\uFF0C\u6BCF\u7EC4\u8C03 RP \u7A33\u5E45\u540E\u8BB0\u5F55\u8D8B\u52BF\u3002", measure: "\u963B\u5BB9\u5E76\u5165\u56DB\u7EC4\u8BB0\u5F55" },
    { id: "09:t5", text: "\u8D1F\u53CD\u9988\u6D4B\u91CF\uFF1A\u6062\u590D\u539F\u963B\u5BB9\uFF0C\u65AD\u5F00 A\u3001B \u4ECE B \u8F93\u5165\uFF0C\u6D4B Ui/Uo/Uf\uFF0C\u65AD\u7535\u6D4B R_F+R_P\uFF0C\u8BA1\u7B97 F \u4E0E AuF\u3002", measure: "\u53CD\u9988\u7CFB\u6570\u8BA1\u7B97" }
  ],
  report: {
    tables: [
      {
        id: "t1-tune",
        title: "\u8868 9-1 \u5E45\u9891\u54CD\u5E94\uFF08\u5F00\u73AF\uFF09",
        columns: ["\u9891\u7387 Hz", "\u8F93\u5165 Vpp", "\u7F51\u7EDC\u8F93\u51FA Vpp", "\u76F8\u4F4D\uFF08\u540C\u76F8/\u8D85\u524D/\u6EDE\u540E\uFF09"],
        rows: TUNE_ROWS.map((f) => ({
          id: `row-${f}`,
          label: `${f} Hz`,
          cells: [
            fixed(String(f)),
            text(`tn_in_${f}`),
            text(`tn_out_${f}`),
            text(`tn_phase_${f}`)
          ]
        }))
      },
      {
        id: "t2-qpoint",
        title: "\u8868 9-2 \u9759\u6001\u5DE5\u4F5C\u70B9",
        columns: ["\u6D4B\u70B9", "\u5BF9\u5730\u7535\u538B V"],
        rows: [
          { id: "row-B1", label: "V\u2081 \u57FA\u6781 B1", cells: [fixed("B1"), gateVbe("q_B1", "q_E1", "b", "V", "VBEQ1=VB1\u2212VE1 \u2208 [0.55,0.75]\uFF1B\u6A21\u578B\u62AB\u9732 B1\u22482.135 V\uFF08\u5F85 B2 \u5B9E\u7269\u6807\u5B9A\uFF0C\u4E0D\u8BBE\u7EDD\u5BF9\u9EC4\u91D1\uFF09")] },
          { id: "row-C1", label: "V\u2081 \u96C6\u7535\u6781 C1", cells: [fixed("C1"), gateRail("q_C1", "V", "\u4E0D\u9876\u8F68\uFF080.05\u201311.5 V\uFF09\uFF1B\u6A21\u578B\u62AB\u9732 C1\u22487.224 V\uFF08\u5F85 B2 \u5B9E\u7269\u6807\u5B9A\uFF0C\u4E0D\u8BBE\u7EDD\u5BF9\u9EC4\u91D1\uFF09")] },
          { id: "row-E1", label: "V\u2081 \u53D1\u5C04\u6781 E1", cells: [fixed("E1"), gateVbe("q_E1", "q_B1", "e", "V", "VBEQ1=VB1\u2212VE1 \u2208 [0.55,0.75]\uFF1B\u6A21\u578B\u62AB\u9732 E1\u22481.481 V\uFF08\u5F85 B2 \u5B9E\u7269\u6807\u5B9A\uFF0C\u4E0D\u8BBE\u7EDD\u5BF9\u9EC4\u91D1\uFF09")] },
          { id: "row-B2", label: "V\u2082 \u57FA\u6781 B2", cells: [fixed("B2"), gateVbe("q_B2", "q_E2", "b", "V", "VBEQ2=VB2\u2212VE2 \u2208 [0.55,0.75]\uFF1B\u6A21\u578B\u62AB\u9732 B2\u22481.410 V\uFF0CB2 \u8282\u70B9\u5B9E\u7269\u5BF9\u5E94\u5F85\u6838\u5BF9")] },
          { id: "row-C2", label: "V\u2082 \u96C6\u7535\u6781 C2", cells: [fixed("C2"), gateRail("q_C2", "V", "\u4E0D\u9876\u8F68\uFF080.05\u201311.5 V\uFF09\uFF1B\u6A21\u578B\u62AB\u9732 C2\u22484.437 V\uFF08\u5F85 B2 \u5B9E\u7269\u6807\u5B9A\uFF0C\u4E0D\u8BBE\u7EDD\u5BF9\u9EC4\u91D1\uFF09")] },
          { id: "row-E2", label: "V\u2082 \u53D1\u5C04\u6781 E2", cells: [fixed("E2"), gateVbe("q_E2", "q_B2", "e", "V", "VBEQ2=VB2\u2212VE2 \u2208 [0.55,0.75]\uFF1B\u6A21\u578B\u62AB\u9732 E2\u22480.750 V\uFF08\u5F85 B2 \u5B9E\u7269\u6807\u5B9A\uFF0C\u4E0D\u8BBE\u7EDD\u5BF9\u9EC4\u91D1\uFF09")] }
        ]
      },
      {
        id: "t3-loop",
        title: "\u8868 9-3 / 9-4 \u95ED\u73AF\u632F\u8361\u4E0E\u963B\u5BB9\u5E76\u5165",
        columns: ["\u914D\u7F6E", "\u7A33\u6001\u9891\u7387 Hz", "\u7A33\u6001 Vpp", "\u8D8B\u52BF\u8BF4\u660E"],
        rows: LOOP_ROWS.map((r) => ({
          id: `row-${r.id}`,
          label: r.label,
          cells: [
            fixed(r.label),
            num(`lp_freq_${r.id}`, r.freq, r.freqRel, "Hz", r.trend),
            r.vppRef === null ? text(`lp_vpp_${r.id}`) : num(`lp_vpp_${r.id}`, r.vppRef, r.vppRel, "Vpp", r.trend),
            fixed(r.trend)
          ]
        }))
      },
      {
        id: "t3-feedback",
        title: "\u8868 9-5 \u8D1F\u53CD\u9988\u6D4B\u91CF",
        columns: ["Ui", "Uo", "Uf", "RF+RP \u03A9", "AuF=Uo/Ui", "F=Uf/Uo"],
        rows: [
          {
            id: "row-feedback",
            label: "\u95ED\u73AF\u53CD\u9988",
            cells: [
              num("fb_ui", 0.5, 0.15, "Vpp", "SOP 09 \xA75.1 \u6A21\u578B\u53C2\u8003 Ui=0.500 Vpp\uFF1B\u53CD\u9988\u652F\u8DEF\u8282\u70B9\u4E0E\u5E45\u503C\u5F85 Lane 2 \u5B9E\u7269\u590D\u6838"),
              num("fb_uo", 2.745, 0.15, "Vpp", "SOP 09 \xA75.1 \u6A21\u578B\u53C2\u8003 Uo=2.745 Vpp"),
              num("fb_uf", 0.499, 0.15, "Vpp", "SOP 09 \xA75.1 \u6A21\u578B\u53C2\u8003 Uf=0.499 Vpp"),
              num("fb_rfp", 6e3, 0.15, "\u03A9", "\u6A21\u578B\u53E3\u5F84 RF+RP\u22486 k\u03A9\uFF08RF=1 k\u03A9\u3001RP=5 k\u03A9\uFF09"),
              num("fb_auf", 5.49, 0.15, "", "\u6A21\u578B\u53C2\u8003 AuF=Uo/Ui\u22485.49\uFF1BAuF\xB7F\u22480.92\uFF0C\u4E0E 1 \u540C\u91CF\u7EA7"),
              num("fb_f", 0.167, 0, "", "\u6A21\u578B\u53C2\u8003 F=Uf/Uo\u22480.167\uFF08\u7406\u8BBA RE1/(RE1+RF+RP)\uFF09\uFF1B\u7EDD\u5BF9\u8BEF\u5DEE <0.001", { abs: 1e-3 })
            ]
          }
        ]
      }
    ],
    // 显式格位覆盖（对齐 report-2 SVG 字段 0 基下标）：静态六格 0–5；反馈六格 17–22。
    // 选频网络八点 / 闭环与阻容并入各行仍按位置兜底映射，逐格框位对位待云端 E2E 截图走查（T5-UI-11）。
    guideFields: {
      "cell:q_B1": 0,
      "cell:q_C1": 1,
      "cell:q_E1": 2,
      "cell:q_B2": 3,
      "cell:q_C2": 4,
      "cell:q_E2": 5,
      "cell:fb_ui": 17,
      "cell:fb_uo": 18,
      "cell:fb_uf": 19,
      "cell:fb_rfp": 20,
      "cell:fb_auf": 21,
      "cell:fb_f": 22
    }
  },
  guide: guide5,
  autoDemo: [
    {
      id: "09:demo-1",
      title: "\u6253\u5F00\u8BB2\u4E49",
      narration: "\u9605\u8BFB\u8BB2\u4E49\uFF0C\u8BA4\u8BC6 LOOP \u5F00\u5173\u3001\u9009\u9891\u7F51\u7EDC\u3001\u53CD\u9988\u63A5\u70B9\u4E0E\u4E24\u7BA1\u5F15\u811A\u3002",
      apply: (draft) => {
        draft.handoutOpened = true;
      }
    },
    {
      id: "09:demo-2",
      title: "\u626B\u63CF\u9009\u9891\u7F51\u7EDC",
      narration: "\u65AD\u5F00 LOOP\uFF0C\u4FE1\u53F7\u6E90\u63A5 NET IN\uFF0C\u793A\u6CE2\u5668\u6D4B NET IN/OUT\uFF0C\u6309 800~1300 Hz \u516B\u70B9\u626B\u63CF\u627E\u6700\u5927\u540C\u76F8\u70B9\uFF08\u6FC0\u52B1 \u22483 Vrms\uFF09\u3002",
      apply: (draft) => {
        draft.afg = { wave: "sine", freqHz: 1e3, ampVpp: 8.49, offsetV: 0, output: true };
        draft.scope = { ch1: { enabled: true }, ch2: { enabled: true }, running: true };
      }
    },
    {
      id: "09:demo-3",
      title: "\u6D4B\u9759\u6001\u5DE5\u4F5C\u70B9",
      narration: "\u5173\u95ED\u4FE1\u53F7\u6E90\uFF0C\u63A5\u5165 +12 V\uFF0C\u4E07\u7528\u8868\u6D4B\u4E24\u7BA1 B/C/E \u7535\u538B\u3002",
      apply: (draft) => {
        draft.psu = { pos: { voltage: 12, enabled: true }, neg: { voltage: 0, enabled: false } };
        draft.dmm = { mode: "dcV" };
      },
      leads: [
        { id: "09:auto-psu-plus", color: "red", kind: "banana-red", a: { device: "psu", terminal: "+" }, b: { device: "trainer", terminal: "J832.66" } },
        { id: "09:auto-psu-gnd", color: "black", kind: "banana-black", a: { device: "psu", terminal: "GND" }, b: { device: "trainer", terminal: "J865.212" } }
      ],
      waitMs: 600
    },
    {
      id: "09:demo-4",
      title: "\u95ED\u5408\u53CD\u9988\u8D77\u632F",
      narration: "\u65AD\u7535\u8FDE\u63A5 A\u3001B \u518D\u901A\u7535\uFF0CCH1 \u6D4B Uo\uFF0C\u8C03 RP \u4F7F\u6CE2\u5F62\u7A33\u5B9A\u63A5\u8FD1\u6B63\u5F26\uFF0C\u8BB0\u5F55\u9891\u7387\u4E0E\u5E45\u503C\uFF1B\u518D\u9010\u53EA\u5E76\u5165\u963B\u5BB9\u89C2\u5BDF\u9891\u7387\u8D8B\u52BF\u3002",
      apply: (draft) => {
        draft.trainer = { switches: { LOOP: true } };
      },
      waitMs: 800
    }
  ],
  documents: docUrls("09")
};
var __default5 = spec5;

// apps/lab-next/src/course/index.ts
var COURSES = {
  "01": __default,
  "02": __default2,
  "05": __default3,
  "08": __default4,
  "09": __default5
};
function getCourse(id) {
  const spec6 = COURSES[id];
  if (!spec6) throw new Error(`\u672A\u77E5\u8BFE\u7A0B ID\uFF1A${String(id)}`);
  return spec6;
}
function collectInputCells(spec6) {
  const cells = [];
  for (const table of spec6.report.tables) {
    for (const row of table.rows) {
      row.cells.forEach((cell, colIndex) => {
        if ("input" in cell) {
          const column = table.columns[colIndex] ?? `\u5217 ${colIndex + 1}`;
          cells.push({
            key: cell.key,
            label: `${table.title} \xB7 ${row.label} \xB7 ${column}`,
            cell
          });
        }
      });
    }
  }
  return cells;
}
function fieldRefMap(spec6) {
  const map = /* @__PURE__ */ new Map();
  const guideFields = spec6.report.guideFields ?? {};
  let field = 0;
  for (const table of spec6.report.tables) {
    for (const row of table.rows) {
      for (const cell of row.cells) {
        if ("input" in cell) {
          map.set(cell.key, { page: 0, field });
          field += 1;
        }
      }
    }
  }
  for (const [key, fieldIndex] of Object.entries(guideFields)) {
    if (key.startsWith("cell:")) {
      map.set(key.slice(5), { page: 1, field: fieldIndex });
      continue;
    }
    const parts = key.split("/").map(Number);
    if (parts.length !== 3 || parts.some((n) => !Number.isInteger(n))) continue;
    const [g, r, c] = parts;
    const cell = spec6.report.tables[g]?.rows[r]?.cells[c];
    if (cell && "input" in cell && typeof cell.key === "string") {
      map.set(cell.key, { page: 1, field: fieldIndex });
    }
  }
  return map;
}
function parseNumeric(raw) {
  if (raw === null || raw === void 0) return null;
  if (typeof raw === "number") return Number.isFinite(raw) ? raw : null;
  let s = String(raw).trim();
  if (!s) return null;
  s = s.replace(/[０-９]/g, (ch) => String.fromCharCode(ch.charCodeAt(0) - 65248)).replace(/．/g, ".").replace(/－/g, "-");
  const m = s.match(/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?/);
  if (!m) return null;
  const n = Number(m[0]);
  return Number.isFinite(n) ? n : null;
}
function judgeCell(cell, raw, reportValues) {
  if (raw === null || raw === void 0 || String(raw).trim() === "") {
    return { ok: false, detail: "\u672A\u586B\u5199" };
  }
  if (cell.input === "text") {
    return { ok: true };
  }
  const value = parseNumeric(raw);
  if (value === null) return { ok: false, detail: "\u4E0D\u662F\u6709\u6548\u6570\u503C" };
  const t = cell.tolerance;
  if (!t) return { ok: true };
  if (t.gate === "rail") {
    if (value > 0.05 && value < 11.5) {
      return { ok: true, detail: "\u4E0D\u9876\u8F68\uFF080.05\u201311.5 V\uFF09" };
    }
    return { ok: false, detail: `\u6570\u503C ${value} \u9876\u8F68\u6216\u8FD1\u96F6\uFF0C\u5E94\u5728 0.05\u201311.5 V \u4E4B\u95F4` };
  }
  if (t.gate === "vbe") {
    const pairRaw = t.pair ? reportValues?.[t.pair] : void 0;
    const pairVal = parseNumeric(pairRaw);
    if (pairVal === null) return { ok: false, detail: "\u914D\u5BF9\u6D4B\u70B9\u672A\u586B\u5199\uFF0C\u65E0\u6CD5\u8BA1\u7B97 VBE" };
    const vbe = t.role === "b" ? value - pairVal : pairVal - value;
    if (vbe >= 0.55 && vbe <= 0.75) {
      return { ok: true, detail: `VBE\u2248${vbe.toFixed(3)} V\uFF080.55\u20130.75\uFF09` };
    }
    return { ok: false, detail: `VBE\u2248${vbe.toFixed(3)} V\uFF0C\u4E0D\u5728 0.55\u20130.75 V \u533A\u95F4` };
  }
  if (t.min !== void 0 || t.max !== void 0) {
    const low = t.min ?? -Infinity;
    const high = t.max ?? Infinity;
    if (value >= low && value <= high) {
      return { ok: true, detail: `\u5408\u683C\u533A\u95F4 ${low}\u2013${high}` };
    }
    return { ok: false, detail: `\u6570\u503C ${value} \u4E0D\u5728\u5408\u683C\u533A\u95F4 ${low}\u2013${high}` };
  }
  if (t.abs !== void 0) {
    if (Math.abs(value - t.ref) <= t.abs) {
      return { ok: true, detail: `\u53C2\u8003 ${t.ref}\uFF0C\u7EDD\u5BF9\u8BEF\u5DEE \xB1${t.abs}` };
    }
    return { ok: false, detail: `\u6570\u503C ${value} \u8D85\u51FA\u53C2\u8003 ${t.ref} \u7684\u7EDD\u5BF9\u8BEF\u5DEE \xB1${t.abs}` };
  }
  if (withinTolerance(value, t.ref, t.rel)) {
    return { ok: true, detail: `\u53C2\u8003 ${t.ref}\uFF0C\u5BB9\u5DEE \xB1${Math.round(t.rel * 100)}%` };
  }
  return {
    ok: false,
    detail: `\u6570\u503C ${value} \u8D85\u51FA\u53C2\u8003 ${t.ref} \u7684\u5BB9\u5DEE\u8303\u56F4`
  };
}
var PASS_THRESHOLD = 0.7;
function lookupValue(reportValues, scored, refs) {
  if (!reportValues) return void 0;
  const direct = reportValues[scored.key];
  if (direct !== void 0) return direct;
  const ref = refs.get(scored.key);
  if (ref) return reportValues[`${ref.page}:${ref.field}`];
  return void 0;
}
function scoreSubmission(courseId, progress) {
  const spec6 = getCourse(courseId);
  const cells = collectInputCells(spec6);
  const refs = fieldRefMap(spec6);
  const items = cells.map((scored) => {
    const raw = lookupValue(progress.reportValues, scored, refs);
    const { ok, detail } = judgeCell(scored.cell, raw, progress.reportValues);
    return {
      id: scored.key,
      label: scored.label,
      ok,
      score: ok ? 1 : 0,
      detail
    };
  });
  const max = items.length;
  const total = items.filter((i) => i.ok).length;
  const passed = max > 0 && total / max >= PASS_THRESHOLD;
  return { total, max, passed, items };
}

// apps/lab-next/tests/ui/scoring.test.ts
var COURSE_IDS = ["01", "02", "05", "08", "09"];
function fullMarks(id) {
  const spec6 = getCourse(id);
  const reportValues = {};
  for (const cell of collectInputCells(spec6)) {
    const t = cell.cell.tolerance;
    if (cell.cell.input === "number" && t) {
      if (t.gate === "rail") {
        reportValues[cell.key] = 6;
      } else if (t.gate === "vbe") {
        reportValues[cell.key] = t.role === "b" ? 2.1 : 1.45;
      } else {
        reportValues[cell.key] = t.ref;
      }
    } else {
      reportValues[cell.key] = "\u5DF2\u586B";
    }
  }
  return { reportValues };
}
test("\u7A7A\u63D0\u4EA4\uFF1A\u5168\u90E8\u9879\u4E0D\u901A\u8FC7\uFF0Cpassed=false", () => {
  for (const id of COURSE_IDS) {
    const result = scoreSubmission(id, { reportValues: {} });
    assert.equal(result.total, 0);
    assert.equal(result.passed, false);
    assert.equal(result.items.length, collectInputCells(getCourse(id)).length);
    assert.ok(result.items.every((i) => !i.ok));
  }
});
test("\u5168\u5BF9\u63D0\u4EA4\uFF1A\u901A\u8FC7\uFF0Ctotal=max", () => {
  for (const id of COURSE_IDS) {
    const result = scoreSubmission(id, fullMarks(id));
    assert.equal(result.total, result.max);
    assert.equal(result.passed, true);
    assert.ok(result.items.every((i) => i.ok));
  }
});
test("01 \u8349\u7A3F\u6309 page:field \u952E\u5B58\u50A8\u4E5F\u53EF\u6B63\u786E\u8BC4\u5206\uFF08guideFields \u53CD\u5411\u6620\u5C04\uFF09", () => {
  const spec6 = getCourse("01");
  const refs = fieldRefMap(spec6);
  const reportValues = {};
  for (const cell of collectInputCells(spec6)) {
    const ref = refs.get(cell.key);
    assert.ok(ref, `\u7F3A\u5C11\u5B57\u6BB5\u5F15\u7528\uFF1A${cell.key}`);
    reportValues[`${ref.page}:${ref.field}`] = cell.cell.input === "number" && cell.cell.tolerance ? cell.cell.tolerance.ref : "\u5DF2\u586B";
  }
  const result = scoreSubmission("01", { reportValues });
  assert.equal(result.total, result.max);
  assert.equal(result.passed, true);
  assert.ok(result.items.every((i) => i.ok));
});
test("\u90E8\u5206\u5BF9\u9519\uFF1A\u6309 70% \u9608\u503C\u5224\u5B9A\uFF0C\u9519\u9879\u7ED9\u51FA\u539F\u56E0", () => {
  for (const id of COURSE_IDS) {
    const spec6 = getCourse(id);
    const cells = collectInputCells(spec6);
    const progress = fullMarks(id);
    const numericCells = cells.filter(
      (c) => c.cell.input === "number" && c.cell.tolerance && !c.cell.tolerance.gate
    );
    const wrongKeys = new Set(numericCells.slice(0, Math.ceil(numericCells.length / 2)).map((c) => c.key));
    for (const key of wrongKeys) progress.reportValues[key] = 99999;
    const result = scoreSubmission(id, progress);
    const expectedOk = cells.length - wrongKeys.size;
    assert.equal(result.total, expectedOk);
    const ratio = expectedOk / cells.length;
    assert.equal(result.passed, ratio >= PASS_THRESHOLD);
    for (const item of result.items) {
      if (wrongKeys.has(item.id)) {
        assert.ok(!item.ok);
        assert.ok(item.detail && item.detail.includes("\u8D85\u51FA\u53C2\u8003"));
      } else {
        assert.ok(item.ok);
      }
    }
  }
});
test("\u6570\u503C\u683C\u65E0\u6CD5\u89E3\u6790 / \u6587\u672C\u683C\u7559\u7A7A\u5224\u4E3A\u4E0D\u901A\u8FC7", () => {
  const spec6 = getCourse("02");
  const cells = collectInputCells(spec6);
  const numberCell = cells.find((c) => c.cell.input === "number");
  const textCell = cells.find((c) => c.cell.input === "text");
  assert.ok(numberCell && textCell);
  const garbage = scoreSubmission("02", {
    reportValues: { [numberCell.key]: "abc", [textCell.key]: "" }
  });
  const byKey = new Map(garbage.items.map((i) => [i.id, i]));
  assert.equal(byKey.get(numberCell.key)?.ok, false);
  assert.match(byKey.get(numberCell.key)?.detail ?? "", /有效数值/);
  assert.equal(byKey.get(textCell.key)?.ok, false);
  assert.match(byKey.get(textCell.key)?.detail ?? "", /未填写/);
  assert.equal(garbage.passed, false);
});
test("\u6570\u503C\u683C\u5BBD\u677E\u89E3\u6790\uFF1A\u5168\u89D2\u6570\u5B57/\u5C3E\u968F\u5355\u4F4D/\u7A7A\u683C/\u79D1\u5B66\u8BA1\u6570\u53EF\u5224\u5206\uFF0C\u975E\u6CD5\u503C\u4ECD\u4E0D\u901A\u8FC7", () => {
  const spec6 = getCourse("05");
  const cells = collectInputCells(spec6);
  const cell = cells.find((c) => c.key === "q_C1");
  const ref = 6.395;
  const okValues = [
    ` ${ref} `,
    `${ref} V`,
    ref.toExponential(2),
    "\uFF16\uFF0E\uFF14"
    // 全角数字 + 全角小数点
  ];
  for (const v of okValues) {
    const result = scoreSubmission("05", { reportValues: { [cell.key]: v } });
    const item = result.items.find((i) => i.id === cell.key);
    assert.ok(item.ok, `\u5E94\u901A\u8FC7\uFF1A${v}`);
  }
  const bad = scoreSubmission("05", { reportValues: { [cell.key]: "abc" } });
  assert.equal(bad.items.find((i) => i.id === cell.key).ok, false);
});
test("02 RC/RL \u56DB\u6863\uFF1A\u589E\u76CA rel 0.15 \u5224\u5206\uFF0CUi/Uo \u4EC5\u62AB\u9732\u6587\u672C\u683C", () => {
  const spec6 = getCourse("02");
  const cells = collectInputCells(spec6);
  const gainIds = ["2.4/2.4", "2.4/5.1", "1.2/5.1", "1.2/2.4"];
  for (const id of gainIds) {
    const gainCell = cells.find((c) => c.key === `rc_gain_${id}`);
    const inCell = cells.find((c) => c.key === `rc_in_${id}`);
    const outCell = cells.find((c) => c.key === `rc_out_${id}`);
    assert.ok(gainCell && inCell && outCell, `\u7F3A\u5C11\u56DB\u6863\u683C\uFF1A${id}`);
    assert.equal(gainCell.cell.input, "number");
    assert.equal(inCell.cell.input, "text");
    assert.equal(outCell.cell.input, "text");
    const ref = gainCell.cell.tolerance.ref;
    const ok = scoreSubmission("02", { reportValues: { [gainCell.key]: ref * 0.95 } });
    assert.ok(ok.items.find((i) => i.id === gainCell.key).ok, `\u5BB9\u5DEE\u5185\u5E94\u901A\u8FC7\uFF1A${id}`);
    const bad = scoreSubmission("02", { reportValues: { [gainCell.key]: ref * 0.7 } });
    assert.ok(!bad.items.find((i) => i.id === gainCell.key).ok, `\u8D85\u5DEE\u5E94\u5931\u8D25\uFF1A${id}`);
    const empty = scoreSubmission("02", { reportValues: { [gainCell.key]: "" } });
    assert.ok(!empty.items.find((i) => i.id === gainCell.key).ok, `\u7A7A\u503C\u5E94\u5931\u8D25\uFF1A${id}`);
  }
});
test("09 \u9759\u6001\u516D\u683C\uFF1AVBE\u2208[0.55,0.75] + \u4E0D\u9876\u8F68\u95E8\uFF0C\u914D\u5BF9\u7F3A\u5931/\u9876\u8F68/VBE \u8D8A\u754C\u5931\u8D25\uFF0C\u4E0D\u5224\u5BF9\u5730\u7EDD\u5BF9\u503C", () => {
  const spec6 = getCourse("09");
  const cells = collectInputCells(spec6);
  const byKey = (k) => cells.find((c) => c.key === k);
  const good = {
    q_B1: 2.135,
    q_C1: 7.224,
    q_E1: 1.481,
    q_B2: 1.41,
    q_C2: 4.437,
    q_E2: 0.75
  };
  let res = scoreSubmission("09", { reportValues: good });
  for (const k of Object.keys(good)) {
    assert.ok(res.items.find((i) => i.id === k).ok, `\u5E94\u901A\u8FC7\uFF1A${k}`);
  }
  const railBad = scoreSubmission("09", { reportValues: { ...good, q_C1: 0.02, q_C2: 12 } });
  assert.ok(!railBad.items.find((i) => i.id === "q_C1").ok, "C1 \u8FD1\u96F6\u5E94\u5931\u8D25");
  assert.ok(!railBad.items.find((i) => i.id === "q_C2").ok, "C2 \u9876\u8F68\u5E94\u5931\u8D25");
  const vbeBad = scoreSubmission("09", { reportValues: { ...good, q_B1: 3 } });
  assert.ok(!vbeBad.items.find((i) => i.id === "q_B1").ok, "VBE \u8D8A\u754C\u5E94\u5931\u8D25");
  const { q_E1: _e1, ...missingPair } = good;
  const pairMiss = scoreSubmission("09", { reportValues: missingPair });
  assert.ok(!pairMiss.items.find((i) => i.id === "q_B1").ok, "\u914D\u5BF9\u7F3A\u5931\u5E94\u5931\u8D25");
  assert.match(pairMiss.items.find((i) => i.id === "q_B1").detail ?? "", /配对/);
});
test("09 \u53CD\u9988\u516D\u683C\u6A21\u578B\u53C2\u8003\u503C\u53EF\u5224\u5206\u901A\u8FC7\uFF08Ui/Uo/Uf/RF+RP/AuF/F\uFF09", () => {
  const spec6 = getCourse("09");
  const cells = collectInputCells(spec6);
  const expect = {
    fb_ui: 0.5,
    fb_uo: 2.7454,
    fb_uf: 0.499,
    fb_rfp: 6e3,
    fb_auf: 5.49,
    fb_f: 0.1667
  };
  for (const [k, model] of Object.entries(expect)) {
    const cell = cells.find((c) => c.key === k);
    assert.ok(cell, `\u7F3A\u5C11\u53CD\u9988\u683C\uFF1A${k}`);
    const res = scoreSubmission("09", { reportValues: { [k]: model } });
    assert.ok(res.items.find((i) => i.id === k).ok, `\u6A21\u578B\u503C\u5E94\u901A\u8FC7\uFF1A${k}`);
  }
});
test("\u672A\u77E5\u8BFE\u7A0B ID \u629B\u9519\uFF0C\u4E0D\u9759\u9ED8\u56DE\u9000", () => {
  assert.throws(() => scoreSubmission("99", { reportValues: {} }));
});
