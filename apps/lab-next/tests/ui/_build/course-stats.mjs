// apps/lab-next/src/course/_helpers.ts
function docUrls(id) {
  return {
    indexUrl: `assets/docs/${id}/index.json`,
    handoutUrl: `assets/docs/${id}/handout-reflow.html`,
    reportPrintUrl: `assets/docs/${id}/report-print.html`,
    reportPages: [`assets/docs/${id}/report-1.svg`, `assets/docs/${id}/report-2.svg`]
  };
}
function num(key, ref, rel, unit, note) {
  return { input: "number", key, unit, ref, tolerance: { ref, rel }, note };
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

// apps/lab-next/src/course/01.ts
var PERIOD_US = { 100: 1e4, 1e3: 1e3, 1e4: 100, 5e4: 20 };
var FREQ_ROWS = [100, 1e3, 1e4, 5e4];
var DEVICE_ROWS = [
  { id: "ab", label: "A / B" },
  { id: "12", label: "1 / 2" },
  { id: "13", label: "1 / 3" },
  { id: "23", label: "2 / 3" }
];
var guide = [
  {
    id: "01:handout",
    title: "\u9605\u8BFB\u5B9E\u9A8C\u8BB2\u4E49",
    instruction: "\u6253\u5F00\u5B9E\u9A8C\u8BB2\u4E49\uFF0C\u5BF9\u7167\u539F\u7406\u56FE\u8BA4\u8BC6\u4FE1\u53F7\u6E90\u3001\u793A\u6CE2\u5668\u3001\u6BEB\u4F0F\u8868\u3001\u4E07\u7528\u8868\u5728\u5206\u7ACB\u5668\u4EF6\u533A\u7684\u63A5\u7EBF\u4F4D\u7F6E\u3002",
    why: "\u8BFE\u524D\u5148\u5F04\u6E05\u5404\u4EEA\u5668\u6D4B\u70B9\u4E0E\u516C\u5171\u5730\uFF0C\u907F\u514D\u4E0A\u7535\u540E\u53CD\u590D\u62C6\u7EBF\u3001\u63A5\u9519\u91CF\u7A0B\u3002",
    observe: "\u5728\u8BB2\u4E49\u4E0E\u62A5\u544A\u4E2D\u627E\u5230\u672C\u5B9E\u9A8C\u7684\u5206\u533A\u548C\u8BB0\u5F55\u8868\u683C\u3002",
    target: { kind: "document", id: "handout" },
    // TODO(Lane 3): 状态字段 handoutOpened 落地后改为 getState(ctx,'handoutOpened')===true
    done: (ctx) => ctx.state?.handoutOpened === true
  },
  {
    id: "01:parallel-wire",
    title: "\u4FE1\u53F7\u6E90\u4E0E\u793A\u6CE2\u5668\u3001\u6BEB\u4F0F\u8868\u5E76\u8054\u63A5\u7EBF",
    instruction: "\u4FE1\u53F7\u6E90\u63A2\u5934\u63A5 SIG\u3001\u5730\u5939\u63A5 COM\uFF1B\u793A\u6CE2\u5668 CH1 \u63A2\u5934\u63A5 SIG\u3001\u5730\u5939\u63A5 COM\uFF1B\u6BEB\u4F0F\u8868\u6D4B\u91CF\u5939\u63A5 SIG\u3001\u5730\u5939\u63A5 COM\u3002\u4E09\u53F0\u4EEA\u5668\u5E76\u8054\u5230\u540C\u4E00\u4FE1\u53F7\u548C\u516C\u5171\u5730\u3002",
    why: "\u540C\u4E00\u4FE1\u53F7\u591A\u70B9\u6D4B\u91CF\u5FC5\u987B\u5171\u5730\uFF0C\u5426\u5219\u6CE2\u5F62\u57FA\u51C6\u4E0D\u4E00\u81F4\uFF0C\u8BFB\u6570\u5931\u53BB\u53EF\u6BD4\u6027\u3002",
    observe: "\u4E09\u6839\u4FE1\u53F7\u7EBF\u7684\u4FE1\u53F7\u7AEF\u5E76\u63A5\u5728\u540C\u4E00\u63A5\u70B9\uFF0C\u4E09\u6839\u5730\u7EBF\u5E76\u63A5\u5728 COM \u516C\u5171\u5730\u3002",
    target: { kind: "port", device: "afg", id: "port.SIG", label: "SIG \u4FE1\u53F7\u7AEF" },
    // TODO(Lane 3/2): 导线/表笔状态结构对齐后，按 leads 逐项判定
    done: (ctx) => Boolean(getState(ctx, "leads.genTip") && getState(ctx, "leads.ch1Tip") && getState(ctx, "leads.meterTip"))
  },
  {
    id: "01:scan-record",
    title: "\u8BBE\u7F6E\u6B63\u5F26\u6CE2\u5E76\u9010\u9891\u70B9\u8BB0\u5F55\u5468\u671F\u4E0E\u5E45\u5EA6",
    instruction: "\u4FE1\u53F7\u6E90\u9009\u6B63\u5F26\u6CE2\uFF0C\u5E45\u5EA6\u7EA6 2.263 Vpp\uFF1B\u6309\u8BB2\u4E49\u9891\u70B9\u4F9D\u6B21\u6539\u53D8\u9891\u7387\u5E76\u6309\u793A\u6CE2\u5668 AUTO\uFF0C\u8BB0\u5F55\u5B9E\u6D4B\u9891\u7387\u3001\u5468\u671F\u3001\u5CF0\u5CF0\u503C\u4E0E\u6709\u6548\u503C\u3002",
    why: "\u793A\u6CE2\u5668\u6D4B\u6CE2\u5F62\u5468\u671F\u4E0E\u5CF0\u5CF0\u503C\uFF0C\u6BEB\u4F0F\u8868/\u4E07\u7528\u8868\u8BFB\u6709\u6548\u503C\uFF0C\u4E8C\u8005\u5BF9\u7167\u624D\u80FD\u7406\u89E3 Vpp \u4E0E\u6709\u6548\u503C\u7684\u6362\u7B97\u3002",
    observe: "\u9891\u7387\u5347\u9AD8\u65F6\u5468\u671F\u6210\u53CD\u6BD4\u7F29\u77ED\uFF1B\u540C\u4E00\u6B63\u5F26\u6CE2 Vpp \u56FA\u5B9A\uFF0C\u6709\u6548\u503C\u7EA6\u4E3A Vpp/2.828\u3002",
    target: { kind: "device", device: "scope", id: "scope" },
    hint: "\u8868 1 \u56DB\u4E2A\u9891\u70B9\u90FD\u8981\u586B\u5199\uFF1B\u5468\u671F\u5355\u4F4D \u03BCs\uFF0C\u5E45\u5EA6\u5355\u4F4D V\u3002",
    done: (ctx) => FREQ_ROWS.every((f) => reportFilled(ctx, `f_${f}`) && reportFilled(ctx, `period_${f}`) && reportFilled(ctx, `vpp_${f}`) && reportFilled(ctx, `vrms_${f}`))
  },
  {
    id: "01:meter-read",
    title: "\u6BEB\u4F0F\u8868\u91CF\u7A0B\u4E0E\u6307\u9488\u8BFB\u6570",
    instruction: "\u6BEB\u4F0F\u8868\u5206\u522B\u8BD5\u91CF\u7A0B\uFF0C\u8BFB\u51FA\u6307\u9488\u6307\u793A\u503C\uFF0C\u4E0E\u793A\u6CE2\u5668\u6709\u6548\u503C\u5BF9\u7167\u3002",
    why: "\u91CF\u7A0B\u9009\u62E9\u51B3\u5B9A\u6307\u9488\u504F\u8F6C\u89D2\u5EA6\uFF0C\u8FC7\u5C0F\u4F1A\u8FC7\u8F7D\u3001\u8FC7\u5927\u5219\u8BFB\u6570\u4E0D\u7075\u654F\u3002",
    observe: "\u6307\u9488\u5728\u8868\u76D8\u4E2D\u6BB5\u9644\u8FD1\u504F\u8F6C\u6700\u51C6\u786E\uFF1B\u4E0D\u540C\u91CF\u7A0B\u5BF9\u5E94\u4E0D\u540C\u8BFB\u6570\u523B\u5EA6\u3002",
    target: { kind: "device", device: "millivolt", id: "millivolt" },
    done: (ctx) => FREQ_ROWS.every((f) => reportFilled(ctx, `vrms_${f}`))
  },
  {
    id: "01:diode-check",
    title: "\u4E07\u7528\u8868\u4E8C\u6781\u7BA1\u6863\u6BD4\u8F83\u5668\u4EF6\u6B63\u53CD\u5411",
    instruction: "\u4E07\u7528\u8868\u5207\u5230\u4E8C\u6781\u7BA1\u6863\uFF0C\u6BD4\u8F83 A/B \u4EE5\u53CA 1/2\u30011/3\u30012/3 \u5404\u7EC4\u5408\u7684\u6B63\u5411\u3001\u53CD\u5411\u8BFB\u6570\u3002",
    why: "\u4E8C\u6781\u7BA1\u6B63\u5411\u6709\u4E00\u5B9A\u5BFC\u901A\u538B\u964D\u3001\u53CD\u5411\u8FD1\u4F3C\u5F00\u8DEF\uFF1B\u4E09\u6781\u7BA1\u4E0D\u540C\u5F15\u811A\u7EC4\u5408\u53EF\u636E\u6B64\u533A\u5206 E/B/C\u3002",
    observe: "\u6B63\u5411\u5BFC\u901A\u8BFB\u6570\u7EA6 0.4\u20130.9 V\uFF0C\u53CD\u5411\u8BFB\u6570\u63A5\u8FD1\u5F00\u8DEF\uFF08\u6EA2\u51FA\u6216\u9AD8\u4F4D\uFF09\u3002",
    target: { kind: "device", device: "dmm", id: "dmm" },
    done: (ctx) => DEVICE_ROWS.every((r) => reportFilled(ctx, `fwd_${r.id}`) && reportFilled(ctx, `rev_${r.id}`))
  },
  {
    id: "01:report",
    title: "\u586B\u5199\u5B9E\u9A8C\u8BB0\u5F55\u8868",
    instruction: "\u628A\u5404\u7EC4\u5B9E\u6D4B\u9891\u7387\u3001\u5468\u671F\u3001\u5E45\u5EA6\u3001\u6709\u6548\u503C\u53CA\u5668\u4EF6\u6B63\u53CD\u5411\u8BFB\u6570\u5199\u5165\u8BB0\u5F55\u8868\uFF0C\u5B8C\u6210\u9884\u4E60\u4E0E\u8BFE\u540E\u9898\u3002",
    why: "\u5B8C\u6574\u8BB0\u5F55\u662F\u8BFE\u540E\u5206\u6790\u4E0E\u590D\u6838\u7684\u4F9D\u636E\uFF1B\u6570\u636E\u8981\u6765\u81EA\u771F\u5B9E\u4EFF\u771F\u8BFB\u6570\u3002",
    observe: "\u8868 1\u3001\u8868 2 \u65E0\u7A7A\u7F3A\uFF0C\u5355\u4F4D\u4E0E\u91CF\u7A0B\u6807\u6CE8\u6E05\u695A\u3002",
    target: { kind: "reportField", id: "report" },
    done: (ctx) => FREQ_ROWS.every((f) => ["f", "period", "vpp", "vrms"].every((k) => reportFilled(ctx, `${k}_${f}`))) && DEVICE_ROWS.every((r) => ["fwd", "rev"].every((k) => reportFilled(ctx, `${k}_${r.id}`)))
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
    instruments: ["\u51FD\u6570\u4FE1\u53F7\u6E90", "\u53CC\u901A\u9053\u793A\u6CE2\u5668", "\u4EA4\u6D41\u6BEB\u4F0F\u8868", "\u6570\u5B57\u4E07\u7528\u8868"],
    durationMin: 45,
    accent: "#3d8b8b"
  },
  tasks: [
    { id: "01:t1", text: "\u4FE1\u53F7\u6E90\u63A2\u5934\u63A5 SIG\uFF08\u6216 HI\uFF09\uFF0C\u5730\u5939\u63A5 COM\uFF08\u6216 LO\uFF09\uFF1B\u793A\u6CE2\u5668\u548C\u6BEB\u4F0F\u8868\u5E76\u8054\u5230\u540C\u4E00\u4FE1\u53F7\u4E0E\u516C\u5171\u5730\u3002", measure: "\u4E09\u673A\u5171\u5730\u3001\u4FE1\u53F7\u7AEF\u5E76\u63A5" },
    { id: "01:t2", text: "\u6309\u6559\u6750\u8BBE\u7F6E\u56DB\u4E2A\u9891\u70B9\u53CA\u5BF9\u5E94\u5E45\u5EA6\uFF0C\u8BB0\u5F55\u9891\u7387\u3001\u5468\u671F\u3001\u5CF0\u5CF0\u503C\u548C\u6709\u6548\u503C\u3002", measure: "\u8868 1 \u56DB\u884C\u6570\u636E\u9F50\u5168" },
    { id: "01:t3", text: "\u4E07\u7528\u8868\u5207\u5230\u4E8C\u6781\u7BA1\u6863\uFF0C\u6BD4\u8F83 A/B \u4E0E 1/2/3 \u5404\u7EC4\u5408\u7684\u6B63\u53CD\u5411\u8BFB\u6570\u3002", measure: "\u8868 2 \u56DB\u884C\u6570\u636E\u9F50\u5168" }
  ],
  report: {
    tables: [
      {
        id: "t1-signal",
        title: "\u4FE1\u53F7\u6D4B\u91CF",
        columns: ["\u8BBE\u5B9A\u9891\u7387 Hz", "\u5B9E\u6D4B\u9891\u7387 Hz", "\u5468\u671F \u03BCs", "Vpp V", "\u6709\u6548\u503C V"],
        rows: FREQ_ROWS.map((f) => ({
          id: `row-${f}`,
          label: `${f} Hz`,
          cells: [
            fixed(String(f)),
            num(`f_${f}`, f, 0.05, "Hz", "\u5B9E\u6D4B\u9891\u7387\u5E94\u4E0E\u8BBE\u5B9A\u9891\u70B9\u4E00\u81F4"),
            num(`period_${f}`, PERIOD_US[f], 0.1, "\u03BCs", "\u5468\u671F = 1/\u9891\u7387\uFF0C\u6309 \u03BCs \u8BB0\u5F55"),
            num(`vpp_${f}`, 2.263, 0.15, "Vpp", "\u4FE1\u53F7\u6E90\u8BBE\u5B9A\u5E45\u5EA6\u7EA6 2.263 Vpp"),
            num(`vrms_${f}`, 0.8, 0.15, "V", "\u6B63\u5F26\u6CE2\u6709\u6548\u503C\u53C2\u8003 \u2248 0.8 Vrms\uFF08\u65E7\u7528\u4F8B gold\uFF09")
          ]
        }))
      },
      {
        id: "t2-device",
        title: "\u5668\u4EF6\u6D4B\u91CF",
        columns: ["\u7EA2 / \u9ED1\u8868\u7B14", "\u6B63\u5411 V", "\u53CD\u5411 V"],
        rows: DEVICE_ROWS.map((r) => ({
          id: `row-${r.id}`,
          label: r.label,
          cells: [fixed(r.label), text(`fwd_${r.id}`), text(`rev_${r.id}`)]
        }))
      }
    ],
    // 旧 guideFields：page/row/col → report-*.svg 字段下标；01 为特殊映射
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
      "1/0/1": 28,
      "1/0/2": 30,
      "1/0/3": 29,
      "1/1/1": 31,
      "1/1/2": 32,
      "1/1/3": 33,
      "1/1/4": 34,
      "1/1/5": 35
    }
  },
  guide,
  autoDemo: [
    {
      id: "01:demo-1",
      title: "\u6253\u5F00\u8BB2\u4E49",
      narration: "\u5148\u9605\u8BFB\u5B9E\u9A8C\u8BB2\u4E49\uFF0C\u8BA4\u8BC6\u5404\u4EEA\u5668\u6D4B\u70B9\u548C\u8BB0\u5F55\u8868\u3002",
      apply: (draft) => {
        draft.handoutOpened = true;
      }
    },
    {
      id: "01:demo-2",
      title: "\u5E76\u8054\u63A5\u7EBF\u5E76\u8BBE\u7F6E\u4FE1\u53F7",
      narration: "\u4FE1\u53F7\u6E90\u3001\u793A\u6CE2\u5668 CH1\u3001\u6BEB\u4F0F\u8868\u5E76\u63A5\u5230\u540C\u4E00 SIG \u4E0E\u516C\u5171\u5730\uFF1B\u4FE1\u53F7\u6E90\u9009\u6B63\u5F26\u6CE2\uFF0C\u5E45\u5EA6\u7EA6 2.263 Vpp\uFF0C\u9891\u7387 1000 Hz\u3002",
      apply: (draft) => {
        draft.afg = { wave: "sine", freqHz: 1e3, ampVpp: 2.263, offsetV: 0, output: true };
        draft.scope = { ch1: { enabled: true }, ch2: { enabled: false }, running: true };
      }
    },
    {
      id: "01:demo-3",
      title: "\u9010\u9891\u70B9\u8BB0\u5F55",
      narration: "\u4F9D\u6B21\u6539\u53D8\u9891\u7387\u5230 100\u30011000\u300110000\u300150000 Hz\uFF0C\u6309 AUTO \u7A33\u5B9A\u6CE2\u5F62\uFF0C\u8BB0\u5F55\u5468\u671F\u3001\u5CF0\u5CF0\u503C\u4E0E\u6709\u6548\u503C\u3002",
      apply: (draft) => {
        draft.afg = { ...draft.afg, freqHz: 100 };
      },
      waitMs: 800
    },
    {
      id: "01:demo-4",
      title: "\u5668\u4EF6\u6B63\u53CD\u5411\u5224\u522B",
      narration: "\u4E07\u7528\u8868\u5207\u4E8C\u6781\u7BA1\u6863\uFF0C\u4F9D\u6B21\u6D4B\u91CF A/B \u4E0E 1/2\u30011/3\u30012/3 \u7EC4\u5408\uFF0C\u8BB0\u5F55\u6B63\u53CD\u5411\u8BFB\u6570\u3002",
      apply: (draft) => {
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
  { id: "2.4/2.4", label: "2.4 / 2.4" },
  { id: "2.4/5.1", label: "2.4 / 5.1" },
  { id: "1.2/5.1", label: "1.2 / 5.1" },
  { id: "1.2/2.4", label: "1.2 / 2.4" }
];
var RES_ROWS = [
  { id: "rin", label: "\u8F93\u5165\u7535\u963B" },
  { id: "rout", label: "\u8F93\u51FA\u7535\u963B" }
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
    done: (ctx) => getState(ctx, "psu.pos.enabled") === true
  },
  {
    id: "02:q-point",
    title: "\u4E07\u7528\u8868\u6D4B\u91CF\u9759\u6001\u5DE5\u4F5C\u70B9\u5E76\u8C03 RP\u2081",
    instruction: "\u4E07\u7528\u8868\u9ED1\u8868\u7B14\u63A5 GND\uFF0C\u7EA2\u8868\u7B14\u4F9D\u6B21\u6D4B B\u3001C\u3001E \u5BF9\u5730\u7535\u538B\uFF1B\u8C03\u8282\u677F\u4E0A RP\u2081 \u4F7F\u5DE5\u4F5C\u70B9\u5408\u9002\uFF08C\u2014E \u538B\u964D\u7EA6 6 V\uFF09\u3002",
    why: "\u9759\u6001\u5DE5\u4F5C\u70B9\u51B3\u5B9A\u8F93\u51FA\u662F\u5426\u5931\u771F\uFF1BB \u7EA6 0.7 V\u3001E \u7EA6 0 V\u3001C \u7EA6\u534A\u7535\u6E90\u7535\u538B\u662F\u7845\u7BA1\u5171\u5C04\u7684\u6B63\u5E38\u504F\u7F6E\u3002",
    observe: "B \u6709\u7EA6 0.7 V \u6B63\u5411\u504F\u7F6E\uFF0CC \u7535\u538B\u660E\u663E\u9AD8\u4E8E B\uFF0CE \u63A5\u8FD1 0 V\uFF1B\u82E5 C \u63A5\u8FD1 0 V \u6216 12 V \u8BF4\u660E\u5DE5\u4F5C\u70B9\u9971\u548C/\u622A\u6B62\u3002",
    target: { kind: "port", device: "dmm", id: "tp.B", label: "B \u6D4B\u70B9" },
    hint: "\u6676\u4F53\u7BA1\u5DF2\u88C5\u5728\u677F\u4E0A\uFF0C\u6D4B\u91CF\u65F6\u6838\u5BF9 B/C/E \u5F15\u811A\u5BF9\u5E94\uFF0C\u4E0D\u8981\u77ED\u63A5\u76F8\u90BB\u6D4B\u70B9\u3002",
    done: (ctx) => ["q_B", "q_C", "q_E"].every((k) => reportFilled(ctx, k))
  },
  {
    id: "02:ac-wire",
    title: "\u63A5\u5165\u4FE1\u53F7\u6E90\u4E0E\u53CC\u901A\u9053\u793A\u6CE2\u5668",
    instruction: "\u4FE1\u53F7\u6E90\u63A5 S \u548C GND\uFF1B\u793A\u6CE2\u5668 CH1 \u6D4B Ui\u3001CH2 \u6D4B Uo\uFF0C\u4E24\u8DEF\u5730\u5939\u5747\u63A5 0 V\u3002",
    why: "\u53CC\u901A\u9053\u5BF9\u7167\u8F93\u5165\u4E0E\u8F93\u51FA\uFF0C\u624D\u80FD\u89C2\u5BDF\u53CD\u76F8\u5173\u7CFB\u5E76\u8BA1\u7B97\u7535\u538B\u589E\u76CA\u3002",
    observe: "CH1 \u4E3A\u8F93\u5165\u6B63\u5F26\u6CE2\uFF0CCH2 \u4E3A\u653E\u5927\u540E\u7684\u8F93\u51FA\u6CE2\u5F62\uFF0C\u4E24\u8005\u76F8\u4F4D\u76F8\u53CD\u3002",
    target: { kind: "device", device: "scope", id: "scope" },
    done: (ctx) => Boolean(getState(ctx, "leads.ch1Tip") && getState(ctx, "leads.ch2Tip"))
  },
  {
    id: "02:gain-sweep",
    title: "\u6539\u53D8\u8F93\u5165\u5E45\u5EA6\u8BB0\u5F55\u589E\u76CA",
    instruction: "\u4F9D\u6B21\u53D6 30\u300150\u300170 mVpp \u8F93\u5165\uFF0C\u8BB0\u5F55\u5B9E\u6D4B\u8F93\u5165\u3001\u8F93\u51FA Vpp \u4E0E\u589E\u76CA\uFF08Uo/Ui\uFF09\u3002",
    why: "\u5728\u4E0D\u5931\u771F\u8303\u56F4\u5185\u9A8C\u8BC1\u7535\u538B\u589E\u76CA\u8FD1\u4F3C\u6052\u5B9A\uFF1B\u8F93\u5165\u8FC7\u5927\u65F6\u8F93\u51FA\u4F1A\u524A\u9876\u3002",
    observe: "\u8F93\u51FA\u5E45\u5EA6\u968F\u8F93\u5165\u6210\u6BD4\u4F8B\u589E\u5927\uFF1B\u589E\u76CA \u2248 Uo/Ui\uFF0C\u8F93\u5165\u4E0E\u8F93\u51FA\u53CD\u76F8\u3002",
    target: { kind: "reportField", id: "t2-input-output" },
    done: (ctx) => AMP_ROWS.every((v) => [`in_${v}`, `uin_${v}`, `uout_${v}`, `gain_${v}`].every((k) => reportFilled(ctx, k)))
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
    done: (ctx) => ["q_B", "q_C", "q_E"].every((k) => reportFilled(ctx, k)) && AMP_ROWS.every((v) => [`in_${v}`, `uin_${v}`, `uout_${v}`, `gain_${v}`].every((k) => reportFilled(ctx, k))) && RC_ROWS.every((r) => [`rc_in_${r.id}`, `rc_out_${r.id}`, `rc_gain_${r.id}`].every((k) => reportFilled(ctx, k))) && RES_ROWS.every((r) => [`ref_${r.id}`, `cmp_${r.id}`, `res_${r.id}`].every((k) => reportFilled(ctx, k)))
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
          { id: "row-B", label: "B", cells: [fixed("B"), num("q_B", 0.7, 0.25, "V", "\u7845\u7BA1\u57FA\u6781\u6B63\u5411\u504F\u7F6E\u7EA6 0.7 V")] },
          { id: "row-C", label: "C", cells: [fixed("C"), num("q_C", 6, 0.25, "V", "\u96C6\u7535\u6781\u7535\u538B\u53C2\u8003\u7EA6\u534A\u7535\u6E90\uFF0CC\u2014E \u7EA6 6 V")] },
          { id: "row-E", label: "E", cells: [fixed("E"), num("q_E", 0, 0.5, "V", "\u53D1\u5C04\u6781\u63A5\u8FD1\u5730\u7535\u4F4D")] }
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
            num(`uout_${v}`, v * 0.035, 0.25, "Vpp", "\u589E\u76CA\u53C2\u8003\u7EA6 30\u201350 \u500D\uFF0C\u4EE5\u4EFF\u771F\u9EC4\u91D1\u7528\u4F8B\u56DE\u586B\u4E3A\u51C6"),
            num(`gain_${v}`, 35, 0.3, "", "\u589E\u76CA = Uo/Ui")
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
          cells: [fixed(r.label), text(`rc_in_${r.id}`), text(`rc_out_${r.id}`), text(`rc_gain_${r.id}`)]
        }))
      },
      {
        id: "t4-resistance",
        title: "\u8F93\u5165\u4E0E\u8F93\u51FA\u7535\u963B",
        columns: ["\u9879\u76EE", "\u53C2\u8003\u5E45\u5EA6 Vpp", "\u6BD4\u8F83\u5E45\u5EA6 Vpp", "\u7535\u963B k\u03A9"],
        rows: RES_ROWS.map((r) => ({
          id: `row-${r.id}`,
          label: r.label,
          cells: [fixed(r.label), text(`ref_${r.id}`), text(`cmp_${r.id}`), text(`res_${r.id}`)]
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
      }
    },
    {
      id: "02:demo-3",
      title: "\u6D4B\u91CF\u9759\u6001\u5DE5\u4F5C\u70B9",
      narration: "\u4E07\u7528\u8868\u9ED1\u8868\u7B14\u63A5\u5730\uFF0C\u7EA2\u8868\u7B14\u4F9D\u6B21\u6D4B B\u3001C\u3001E\uFF1B\u8C03\u8282 RP\u2081 \u4F7F C\u2014E \u538B\u964D\u7EA6 6 V\u3002",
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
  { id: "res-diff", label: "\u5C3E\u7535\u963B / \u5DEE\u6A21" },
  { id: "res-common", label: "\u5C3E\u7535\u963B / \u5171\u6A21" },
  { id: "cur-diff", label: "\u6052\u6D41\u6E90 / \u5DEE\u6A21" },
  { id: "cur-common", label: "\u6052\u6D41\u6E90 / \u5171\u6A21" }
];
var CMRR_ROWS = [
  { id: "res", label: "\u5C3E\u7535\u963B" },
  { id: "cur", label: "\u6052\u6D41\u6E90" }
];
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
    done: (ctx) => getState(ctx, "psu.pos.enabled") === true && getState(ctx, "psu.neg.enabled") === true
  },
  {
    id: "05:balance-q",
    title: "A/B \u63A5\u5730\u540E\u8C03\u96F6\u5E76\u6D4B\u9759\u6001\u5DE5\u4F5C\u70B9",
    instruction: "\u628A A\u3001B \u4E24\u7AEF\u63A5\u5730\uFF0C\u7528 RP \u8C03\u96F6\uFF1B\u4E07\u7528\u8868\u4F9D\u6B21\u6D4B B1\u3001B2\u3001C1\u3001C2\u3001E1\u3001E2 \u4E0E\u5C3E\u7535\u963B\u4E24\u7AEF\u5BF9\u5730\u7535\u538B\u3002",
    why: "\u5BF9\u79F0\u7535\u8DEF\u9759\u6001\u65F6\u4E24\u8F93\u51FA\u5E94\u63A5\u8FD1\u76F8\u7B49\uFF1B\u8C03\u96F6\u6D88\u9664\u7BA1\u5B50\u4E0D\u5BF9\u79F0\u5E26\u6765\u7684\u8F93\u51FA\u504F\u79FB\u3002",
    observe: "\u4E24\u7BA1\u57FA\u6781\u7EA6 0.7 V \u504F\u7F6E\uFF0C\u96C6\u7535\u6781\u7535\u538B\u5BF9\u79F0\uFF1B\u5C3E\u7535\u963B\u9700\u6D4B\u4E24\u7AEF\u538B\u5DEE\u800C\u975E\u5BF9\u5730\u5355\u70B9\u3002",
    target: { kind: "port", device: "dmm", id: "tp.B1", label: "B\u2081 \u6D4B\u70B9" },
    hint: "\u6676\u4F53\u7BA1\u5DF2\u88C5\u5728\u677F\u4E0A\uFF0C\u6D4B\u91CF\u6838\u5BF9\u5F15\u811A\u5BF9\u5E94\uFF0C\u907F\u514D\u77ED\u63A5\u76F8\u90BB\u6D4B\u70B9\u3002",
    done: (ctx) => Q_ROWS.every((r) => reportFilled(ctx, `q_${r.id}`))
  },
  {
    id: "05:diff-mode",
    title: "\u5DEE\u6A21\u4FE1\u53F7\u6D4B\u91CF",
    instruction: "\u4FE1\u53F7\u6E90\u63A2\u5934\u63A5 A\u3001\u5730\u5939\u63A5 0 V\uFF0CB \u7AEF\u63A5\u5730\uFF1B\u793A\u6CE2\u5668\u6D4B Uo1\u3001Uo2\uFF0C\u8BB0\u5F55\u8F93\u5165\u4E0E\u4E24\u8DEF\u8F93\u51FA\uFF0C\u6309\u76F8\u4F4D\u53D6\u5DEE\u5206\u8F93\u51FA\u3002",
    why: "\u5DEE\u6A21\u662F\u9700\u8981\u653E\u5927\u7684\u4FE1\u53F7\uFF1B\u53CC\u7AEF\u8F93\u51FA\u5DEE\u5206\u589E\u76CA\u4E3A\u5355\u7AEF\u7684\u4E24\u500D\u3002",
    observe: "Uo1 \u4E0E Uo2 \u5E45\u5EA6\u76F8\u8FD1\u3001\u76F8\u4F4D\u76F8\u53CD\uFF1B\u5DEE\u5206\u8F93\u51FA = Uo1 \u2212 Uo2\u3002",
    target: { kind: "device", device: "scope", id: "scope" },
    done: (ctx) => ["res-diff", "cur-diff"].every((r) => [`d_in_${r}`, `d_o1_${r}`, `d_o2_${r}`, `d_gain_${r}`].every((k) => reportFilled(ctx, k)))
  },
  {
    id: "05:common-mode",
    title: "\u5171\u6A21\u4FE1\u53F7\u6D4B\u91CF",
    instruction: "\u7528\u8DF3\u7EBF\u5E76\u63A5 A\u3001B\uFF0C\u540C\u4E00\u4FE1\u53F7\u540C\u65F6\u52A0\u5230\u4E24\u4E2A\u8F93\u5165\u7AEF\uFF1B\u793A\u6CE2\u5668\u6D4B Uo1\u3001Uo2\uFF0C\u8BB0\u5F55\u5171\u6A21\u8F93\u51FA\u3002",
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
    observe: "CMRR = 20lg(|Ad/Ac|)\uFF0C\u6052\u6D41\u6E90\u652F\u8DEF\u6570\u503C\u660E\u663E\u66F4\u9AD8\u3002",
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
    done: (ctx) => Q_ROWS.every((r) => reportFilled(ctx, `q_${r.id}`)) && DIFF_ROWS.every((r) => [`d_in_${r.id}`, `d_o1_${r.id}`, `d_o2_${r.id}`, `d_gain_${r.id}`].every((k) => reportFilled(ctx, k))) && CMRR_ROWS.every((r) => [`cmrr_ad_${r.id}`, `cmrr_ac_${r.id}`, `cmrr_db_${r.id}`].every((k) => reportFilled(ctx, k)))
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
        columns: ["\u6D4B\u70B9", "\u5C3E\u7535\u963B V", "\u6052\u6D41\u6E90 V"],
        rows: Q_ROWS.map((r) => ({
          id: `row-${r.id}`,
          label: r.label,
          cells: [fixed(r.label), text(`q_${r.id}`), text(`q_${r.id}_cur`)]
        }))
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
            text(`d_o1_${r.id}`),
            text(`d_o2_${r.id}`),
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
          cells: [fixed(r.label), text(`cmrr_ad_${r.id}`), text(`cmrr_ac_${r.id}`), text(`cmrr_db_${r.id}`)]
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
      }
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
  { id: "inverting", label: "\u53CD\u76F8", refGain: -2, note: "\u53CD\u76F8\u6BD4\u4F8B\uFF1AAu = \u2212Rf/R1" },
  { id: "noninverting", label: "\u540C\u76F8", refGain: 2.2, note: "\u540C\u76F8\u6BD4\u4F8B\uFF1AAu = 1 + Rf/R1" },
  { id: "sum", label: "\u52A0\u6CD5", refGain: -3, note: "\u53CD\u76F8\u52A0\u6CD5\uFF1A\u8F93\u51FA\u6309\u4E24\u8DEF\u8F93\u5165\u7535\u963B\u6BD4\u4F8B\u6C42\u548C" },
  { id: "difference", label: "\u51CF\u6CD5", refGain: -1, note: "\u5DEE\u5206\u51CF\u6CD5\uFF1AAu = Rf/R1\uFF08\u5BF9\u79F0\u5339\u914D\uFF09" },
  { id: "integral", label: "\u79EF\u5206", refGain: 0, note: "\u79EF\u5206\u7535\u8DEF\uFF1A\u8F93\u51FA\u4E3A\u8F93\u5165\u5BF9\u65F6\u95F4\u7684\u79EF\u5206\uFF0C\u65B9\u6CE2\u8F93\u5165\u5F97\u659C\u5761" }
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
    // TODO(Lane 3/6): 芯片状态 chip.phase === 'inspecting' 落地后接入
    done: (ctx) => getState(ctx, "chip.phase") === "inspecting" || getState(ctx, "chip.inspected") === true,
    hint: "\u53EF\u65CB\u8F6C/\u7F29\u653E\u67E5\u770B\uFF1B\u518D\u70B9\u201C\u653E\u56DE\u684C\u9762\u201D\u6216\u6309 Esc \u56DE\u5230\u6258\u76D8\u3002"
  },
  {
    id: "08:chip-clamp",
    title: "\u7528\u82AF\u7247\u5939\u5939\u6301\u82AF\u7247",
    instruction: "\u7528 IC \u5939\uFF08\u53D6\u653E\u5939\uFF09\u5939\u4F4F\u82AF\u7247\u4E24\u4FA7\uFF0C\u4FDD\u6301\u7F3A\u53E3\u65B9\u5411\u4E0D\u53D8\uFF1B\u5939\u4F4F\u540E\u53EF\u6574\u4F53\u79FB\u52A8\u5230\u82AF\u5EA7\u4E0A\u65B9\u3002",
    why: "\u76F4\u63A5\u7528\u624B\u634F\u5F15\u811A\u5BB9\u6613\u53D8\u5F62\u6216\u7559\u4E0B\u6C57\u6DB2\u6C61\u67D3\uFF1B\u7528\u5939\u53D6\u5DE5\u5177\u4FDD\u6301\u82AF\u7247\u5E73\u6574\u3002",
    observe: "\u82AF\u7247\u88AB\u5939\u5B50\u5E73\u7A33\u5939\u4F4F\uFF0C\u4E24\u6392\u5F15\u811A\u5E73\u884C\u4E0B\u5782\uFF0C\u6CA1\u6709\u6B6A\u659C\u3002",
    target: { kind: "chip", id: "uA741" },
    done: (ctx) => getState(ctx, "chip.phase") === "clamped"
  },
  {
    id: "08:chip-align",
    title: "\u5BF9\u51C6 DIP-8 \u82AF\u5EA7\u65B9\u5411",
    instruction: "\u628A\u82AF\u7247\u79FB\u5230\u7B2C\u4E8C\u7EC4 8P \u82AF\u5EA7\u4E0A\u65B9\uFF0C\u7F3A\u53E3\u4E0E\u82AF\u5EA7\u6807\u8BB0\uFF081 \u811A\u4F4D\u7F6E\uFF09\u5BF9\u9F50\uFF1B\u4E24\u6392\u5F15\u811A\u5206\u522B\u5BF9\u51C6\u4E24\u4FA7\u63D2\u5B54\uFF0C\u4E0D\u8981\u504F\u5230\u5B54\u5916\u3002",
    why: "\u65B9\u5411\u4E0E\u5BF9\u4F4D\u662F\u5165\u5EA7\u524D\u63D0\uFF1B\u7F3A\u53E3\u5BF9\u9519\u5373\u4E3A\u63D2\u53CD\uFF0C\u5F15\u811A\u504F\u51FA\u5B54\u5916\u5373\u4E3A\u63D2\u504F\uFF0C\u90FD\u4E0D\u4F1A\u6B63\u786E\u5BFC\u901A\u3002",
    observe: "8 \u6839\u5F15\u811A\u4E00\u4E00\u843D\u5728\u63D2\u5B54\u6B63\u4E2D\uFF0C\u82AF\u7247\u7F3A\u53E3\u671D\u5411\u4E0E\u82AF\u5EA7\u6807\u8BB0\u4E00\u81F4\u3002",
    target: { kind: "seat", id: "seat.8p", label: "DIP-8 \u82AF\u5EA7" },
    done: (ctx) => getState(ctx, "chip.phase") === "inserting" || getState(ctx, "chip.aligned") === true,
    hint: "\u82E5\u65B9\u5411\u4E0D\u5BF9\uFF0C\u677E\u5F00\u5939\u5B50\u8F6C\u56DE\u82AF\u7247\u91CD\u65B0\u5BF9\u9F50\uFF1B\u63D2\u504F\u4F1A\u88AB\u7CFB\u7EDF\u5224\u5B9A\u4E3A\u672A\u5165\u5EA7\u5E76\u63D0\u793A\u539F\u56E0\u3002"
  },
  {
    id: "08:chip-seat",
    title: "\u5165\u5EA7\u5E76\u538B\u7D27",
    instruction: "\u5BF9\u51C6\u540E\u5411\u4E0B\u628A\u82AF\u7247\u538B\u5165\u82AF\u5EA7\uFF0C\u8F7B\u8F7B\u538B\u7D27\uFF0C\u4F7F\u5168\u90E8\u5F15\u811A\u6CA1\u5165\u5B54\u5185\u3001\u82AF\u7247\u8D34\u5E73\u5EA7\u9762\u3002",
    why: "\u672A\u538B\u7D27\u4F1A\u63A5\u89E6\u4E0D\u826F\uFF0C\u8868\u73B0\u4E3A\u8BFB\u6570\u5F02\u5E38\u3001\u8F93\u51FA\u9971\u548C\u6216\u4EC5\u6709\u566A\u58F0\uFF1B\u538B\u7D27\u540E\u7535\u6C14\u8FDE\u63A5\u624D\u6709\u6548\u3002",
    observe: "\u82AF\u7247\u8D34\u5E73\u5EA7\u9762\uFF0C\u4E24\u4FA7\u5F15\u811A\u65E0\u7FD8\u8D77\uFF1B\u7CFB\u7EDF\u5224\u5B9A\u4E3A\u5DF2\u538B\u7D27\uFF08seated\uFF09\uFF0C\u4E0D\u662F loose/misaligned/reversed\u3002",
    target: { kind: "seat", id: "seat.8p" },
    // TODO(Lane 2): reversed/misaligned/loose 的仿真异常表现对齐后补充判定
    done: (ctx) => getState(ctx, "chip.phase") === "seated",
    hint: "\u62D4\u51FA/\u6362\u82AF\u7247\uFF1A\u677E\u5F00\u5939\u5B50\u540E\u5782\u76F4\u53D6\u51FA\uFF0C\u653E\u56DE\u6258\u76D8\uFF1B\u53EF\u6362\u5176\u5B83\u82AF\u7247\u6216\u7559\u7A7A\u5EA7\u3002"
  },
  {
    id: "08:dual-power",
    title: "\u63A5\u597D \xB112 V \u4F9B\u7535",
    instruction: "\u6B63\u7535\u6E90\u7EA2\u7EBF\u63A5 +V\u3001\u9ED1\u7EBF\u63A5 0 V\uFF1B\u8D1F\u7535\u6E90\u84DD\u7EBF\u63A5 \u2212V\u3001\u7070\u7EBF\u63A5 0 V\uFF1B\u4E24\u8DEF\u72EC\u7ACB\u5F00\u542F\uFF0C\u786E\u8BA4\u6B63\u8D1F\u8F68\u6709\u6548\u3002",
    why: "\u8FD0\u653E\u7EBF\u6027\u5DE5\u4F5C\u9700\u8981\u6B63\u8D1F\u5BF9\u79F0\u7535\u6E90\u63D0\u4F9B\u8F93\u51FA\u6446\u5E45\uFF1B\u5171\u5730\u662F\u6D4B\u91CF\u57FA\u51C6\u3002",
    observe: "\u6B63\u8D1F\u7535\u6E90\u8F68\u5747\u4E0A\u7535\uFF0C\u82AF\u7247 V+\u3001V\u2212 \u811A\u4F9B\u7535\u6B63\u5E38\u3002",
    target: { kind: "device", device: "psu", id: "psu" },
    done: (ctx) => getState(ctx, "psu.pos.enabled") === true && getState(ctx, "psu.neg.enabled") === true
  },
  {
    id: "08:inverting",
    title: "\u53CD\u76F8\u6BD4\u4F8B\u6D4B\u91CF",
    instruction: "\u6309\u53CD\u76F8\u6BD4\u4F8B\u63A5\u7EBF\uFF0C\u7528\u4E24\u8DEF\u76F4\u6D41\u53EF\u8C03\u6E90\uFF08\u6216\u4EA4\u6D41\u4FE1\u53F7\uFF09\u8BBE\u7F6E\u8F93\u5165\uFF0C\u6D4B\u8F93\u51FA\u7535\u538B/\u6CE2\u5F62\uFF0C\u8BB0\u5F55\u589E\u76CA\u3002",
    why: "\u53CD\u76F8\u6BD4\u4F8B\u662F\u6700\u57FA\u7840\u7684\u8FD0\u653E\u7EC4\u6001\uFF0C\u589E\u76CA\u7531\u53CD\u9988\u7535\u963B\u4E0E\u8F93\u5165\u7535\u963B\u4E4B\u6BD4\u51B3\u5B9A\uFF0C\u8F93\u51FA\u4E0E\u8F93\u5165\u53CD\u76F8\u3002",
    observe: "\u8F93\u51FA\u4E0E\u8F93\u5165\u53CD\u76F8\uFF0C\u5E45\u503C\u6BD4 \u2248 Rf/R1\uFF08\u65E7\u7528\u4F8B\u76F4\u6D41\u53C2\u8003\u7EA6 \u22122\uFF09\u3002",
    target: { kind: "switch", id: "trainer.FB_INV" },
    done: (ctx) => ["inverting"].every((c) => [`fb_in_${c}`, `fb_out_${c}`, `fb_gain_${c}`].every((k) => reportFilled(ctx, k)))
  },
  {
    id: "08:noninverting",
    title: "\u540C\u76F8\u6BD4\u4F8B\u6D4B\u91CF",
    instruction: "\u5207\u6362\u4E3A\u540C\u76F8\u6BD4\u4F8B\u7EC4\u6001\uFF0C\u6D4B\u91CF\u8F93\u5165\u8F93\u51FA\u5E76\u8BB0\u5F55\u589E\u76CA\u3002",
    why: "\u540C\u76F8\u6BD4\u4F8B\u8F93\u5165\u963B\u6297\u9AD8\uFF0C\u589E\u76CA\u4E3A 1 + Rf/R1\uFF0C\u8F93\u51FA\u4E0E\u8F93\u5165\u540C\u76F8\u3002",
    observe: "\u8F93\u51FA\u4E0E\u8F93\u5165\u540C\u76F8\uFF0C\u5E45\u503C\u6BD4 \u2248 1 + Rf/R1\uFF08\u65E7\u7528\u4F8B\u76F4\u6D41\u53C2\u8003\u7EA6 2.2\uFF09\u3002",
    target: { kind: "switch", id: "trainer.FB_NON" },
    done: (ctx) => ["noninverting"].every((c) => [`fb_in_${c}`, `fb_out_${c}`, `fb_gain_${c}`].every((k) => reportFilled(ctx, k)))
  },
  {
    id: "08:sum",
    title: "\u53CD\u76F8\u52A0\u6CD5\u6D4B\u91CF",
    instruction: "\u5207\u5230\u52A0\u6CD5\u7EC4\u6001\uFF0C\u4E24\u8DEF\u8F93\u5165\u5355\u72EC\u6FC0\u52B1\u518D\u53E0\u52A0\uFF0C\u6D4B\u8F93\u51FA\u5E76\u6309\u7535\u963B\u6BD4\u4F8B\u6838\u7B97\u6C42\u548C\u7CFB\u6570\u3002",
    why: "\u52A0\u6CD5\u7535\u8DEF\u8F93\u51FA\u4E3A\u5404\u8DEF\u8F93\u5165\u7684\u52A0\u6743\u548C\uFF0C\u6743\u91CD\u7531\u5404\u8F93\u5165\u652F\u8DEF\u7535\u963B\u51B3\u5B9A\u3002",
    observe: "\u8F93\u51FA\u968F\u4E24\u8DEF\u8F93\u5165\u4EE3\u6570\u548C\u53D8\u5316\uFF08\u65E7\u7528\u4F8B\u76F4\u6D41\u53C2\u8003\u7EA6 \u22123\uFF09\u3002",
    target: { kind: "switch", id: "trainer.FB_SUM" },
    done: (ctx) => ["sum"].every((c) => [`fb_in_${c}`, `fb_out_${c}`, `fb_gain_${c}`].every((k) => reportFilled(ctx, k)))
  },
  {
    id: "08:difference",
    title: "\u51CF\u6CD5\uFF08\u5DEE\u5206\uFF09\u6D4B\u91CF",
    instruction: "\u5207\u5230\u51CF\u6CD5\u7EC4\u6001\uFF0C\u4E24\u8DEF\u5206\u522B\u52A0\u4FE1\u53F7\uFF0C\u6D4B\u8F93\u51FA\u5E76\u6838\u7B97\u5DEE\u5206\u589E\u76CA\u3002",
    why: "\u51CF\u6CD5\u7535\u8DEF\u653E\u5927\u4E24\u8F93\u5165\u4E4B\u5DEE\uFF0C\u8981\u6C42\u4E24\u4FA7\u7535\u963B\u5BF9\u79F0\u5339\u914D\u3002",
    observe: "\u8F93\u51FA\u4E0E\u4E24\u8F93\u5165\u4E4B\u5DEE\u6210\u6B63\u6BD4\uFF08\u65E7\u7528\u4F8B\u76F4\u6D41\u53C2\u8003\u7EA6 \u22121\uFF09\u3002",
    target: { kind: "switch", id: "trainer.FB_DIFF" },
    done: (ctx) => ["difference"].every((c) => [`fb_in_${c}`, `fb_out_${c}`, `fb_gain_${c}`].every((k) => reportFilled(ctx, k)))
  },
  {
    id: "08:integral",
    title: "\u79EF\u5206\u6CE2\u5F62\u89C2\u5BDF",
    instruction: "\u5207\u5230\u79EF\u5206\u7EC4\u6001\uFF0C\u8F93\u5165\u4F4E\u9891\u65B9\u6CE2\uFF08\u7EA6 20 Hz\u30012 Vpp\uFF09\uFF0C\u793A\u6CE2\u5668\u770B\u8F93\u51FA\u659C\u5761\uFF1B\u7528\u677F\u4E0A\u5F00\u5173\u590D\u4F4D\u79EF\u5206\u7535\u5BB9\u3002",
    why: "\u79EF\u5206\u7535\u8DEF\u8F93\u51FA\u4E0E\u8F93\u5165\u5BF9\u65F6\u95F4\u7684\u79EF\u5206\u6210\u6B63\u6BD4\uFF0C\u65B9\u6CE2\u8F93\u5165\u5BF9\u5E94\u7EBF\u6027\u659C\u5761\u3002",
    observe: "\u65B9\u6CE2\u9AD8\u7535\u5E73\u65F6\u8F93\u51FA\u5355\u5411\u659C\u5761\uFF0C\u4F4E\u7535\u5E73\u65F6\u53CD\u5411\u659C\u5761\uFF1B\u590D\u4F4D\u540E\u79EF\u5206\u7535\u5BB9\u6E05\u96F6\u3002",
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
      "\u638C\u63E1 DIP-8 \u8FD0\u653E\u82AF\u7247\u7684\u6807\u51C6\u67E5\u770B\u3001\u5939\u6301\u3001\u5BF9\u51C6\u3001\u5165\u5EA7\u4E0E\u538B\u7D27\u6D41\u7A0B",
      "\u7406\u89E3\u53CD\u76F8\u3001\u540C\u76F8\u3001\u52A0\u6CD5\u3001\u51CF\u6CD5\u7EC4\u6001\u7684\u589E\u76CA\u5173\u7CFB\u4E0E\u76F8\u4F4D",
      "\u89C2\u5BDF\u79EF\u5206\u7535\u8DEF\u5BF9\u8F93\u5165\u6CE2\u5F62\u7684\u53D8\u6362\uFF0C\u4F1A\u7528\u793A\u6CE2\u5668\u8BB0\u5F55\u659C\u5761\u6CE2\u5F62"
    ],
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
            c.refGain === 0 ? text(`fb_out_${c.id}`) : num(`fb_out_${c.id}`, c.refGain, 0.25, "V", c.note),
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
        draft.chip = { chipId: "uA741", phase: "inspecting" };
      },
      waitMs: 700
    },
    {
      id: "08:demo-3",
      title: "\u5939\u6301\u5BF9\u51C6\u5165\u5EA7",
      narration: "\u7528 IC \u5939\u5939\u4F4F\u82AF\u7247\uFF0C\u79FB\u5230 DIP-8 \u82AF\u5EA7\u4E0A\u65B9\uFF0C\u7F3A\u53E3\u5BF9\u51C6\u82AF\u5EA7\u6807\u8BB0\uFF0C\u5411\u4E0B\u5165\u5EA7\u5E76\u538B\u7D27\u3002",
      apply: (draft) => {
        draft.chip = { chipId: "uA741", phase: "seated", seatId: "seat.8p" };
      },
      waitMs: 700
    },
    {
      id: "08:demo-4",
      title: "\u63A5 \xB112 V",
      narration: "\u6B63\u7535\u6E90\u63A5 +V/0 V\uFF0C\u8D1F\u7535\u6E90\u63A5 \u2212V/0 V\uFF0C\u4E24\u8DEF\u72EC\u7ACB\u5F00\u542F\u3002",
      apply: (draft) => {
        draft.psu = { pos: { voltage: 12, enabled: true }, neg: { voltage: -12, enabled: true } };
      }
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
var TUNE_ROWS = [800, 900, 1e3, 1100, 1200, 1300];
var LOOP_ROWS = [
  { id: "orig", label: "\u539F\u59CB\u963B\u5BB9" },
  { id: "r-change", label: "\u66F4\u6362\u7535\u963B" },
  { id: "c-change", label: "\u66F4\u6362\u7535\u5BB9" }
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
    title: "\u65AD\u5F00 LOOP \u626B\u63CF\u9009\u9891\u7F51\u7EDC",
    instruction: "\u65AD\u5F00\u677F\u8F7D\u53CD\u9988\uFF0C\u51FD\u6570\u53D1\u751F\u5668\u63A5 NET IN\uFF0C\u793A\u6CE2\u5668\u4F9D\u6B21\u6D4B NET IN\u3001NET OUT\uFF1B\u5728 800\u20131300 Hz \u95F4\u626B\u63CF\uFF0C\u8BB0\u5F55\u5404\u9891\u70B9\u8F93\u5165\u3001\u8F93\u51FA\u4E0E\u5E45\u5EA6\u6BD4\uFF0C\u627E\u5230\u8F93\u51FA\u6700\u5927\u4E14\u8FD1\u4F3C\u540C\u76F8\u7684\u9891\u7387\u3002",
    why: "RC \u4E32\u5E76\u8054\u9009\u9891\u7F51\u7EDC\u5728\u8C10\u632F\u9891\u7387\u4E0A\u53CD\u9988\u7CFB\u6570\u6700\u5927\u3001\u76F8\u79FB\u4E3A\u96F6\uFF0C\u8FD9\u662F\u632F\u8361\u7684\u76F8\u4F4D\u6761\u4EF6\u3002",
    observe: "\u5728\u4E2D\u5FC3\u9891\u7387\u9644\u8FD1\u8F93\u51FA\u5E45\u5EA6\u6BD4\u6700\u5927\u3001\u6CE2\u5F62\u540C\u76F8\uFF1B\u504F\u79BB\u8BE5\u9891\u7387\u5E45\u5EA6\u4E0B\u964D\u3002",
    target: { kind: "device", device: "scope", id: "scope" },
    hint: "\u672C\u53F0\u6309\u901A\u7528 RC \u53CD\u9988\u6A21\u578B\u7EC3\u4E60\uFF1B\u8BB0\u5F55\u8F93\u5165\u6709\u6548\u503C\u4E0E\u8F93\u51FA\u5E45\u503C\u3002",
    done: (ctx) => TUNE_ROWS.every((f) => [`tn_in_${f}`, `tn_out_${f}`, `tn_ratio_${f}`].every((k) => reportFilled(ctx, k)))
  },
  {
    id: "09:q-point",
    title: "\u6D4B\u91CF\u4E24\u53EA\u6676\u4F53\u7BA1\u9759\u6001\u5DE5\u4F5C\u70B9",
    instruction: "\u65AD\u5F00\u51FD\u6570\u53D1\u751F\u5668\u548C\u793A\u6CE2\u5668\uFF0C\u63A5\u5165 +12 V\uFF1B\u4E07\u7528\u8868\u9ED1\u8868\u7B14\u63A5 0 V\uFF0C\u7EA2\u8868\u7B14\u4F9D\u6B21\u6D4B V\u2081\u3001V\u2082 \u7684\u57FA\u6781\u3001\u96C6\u7535\u6781\u3001\u53D1\u5C04\u6781\u7535\u538B\u3002",
    why: "\u5148\u786E\u8BA4\u653E\u5927\u7EA7\u9759\u6001\u504F\u7F6E\u6B63\u5E38\uFF0C\u95ED\u73AF\u8D77\u632F\u540E\u624D\u6709\u7A33\u5B9A\u653E\u5927\u3002",
    observe: "\u4E24\u7BA1\u57FA\u6781\u6709\u7EA6 0.7 V \u504F\u7F6E\uFF0C\u96C6\u7535\u6781\u7535\u538B\u5BF9\u79F0\uFF1B\u65E0\u622A\u6B62/\u9971\u548C\u8FF9\u8C61\u3002",
    target: { kind: "port", device: "dmm", id: "tp.B1", label: "V\u2081 \u57FA\u6781" },
    hint: "\u6676\u4F53\u7BA1\u5DF2\u88C5\u5728\u677F\u4E0A\uFF0C\u6D4B\u91CF\u6838\u5BF9 B/C/E \u5F15\u811A\u5BF9\u5E94\uFF0C\u907F\u514D\u77ED\u63A5\u76F8\u90BB\u6D4B\u70B9\u3002",
    done: (ctx) => ["B1", "C1", "E1", "B2", "C2", "E2"].every((p) => reportFilled(ctx, `q_${p}`))
  },
  {
    id: "09:oscillate",
    title: "\u95ED\u5408 LOOP \u8D77\u632F\u5E76\u8C03 RP \u7A33\u5E45",
    instruction: "\u65AD\u7535\u65F6\u8FDE\u63A5 A\u3001B \u95ED\u5408\u53CD\u9988\uFF0C\u518D\u63A5 +12 V\uFF1BCH1 \u6D4B C/Uo\uFF0C\u89C2\u5BDF\u8D77\u632F\u8FC7\u7A0B\uFF0C\u8C03\u8282 10 k\u03A9 RP \u76F4\u5230\u6CE2\u5F62\u7A33\u5B9A\u4E14\u63A5\u8FD1\u6B63\u5F26\uFF1B\u8BB0\u5F55\u7A33\u6001\u9891\u7387\u3001\u5E45\u503C\uFF08Vpp/2\uFF09\u4E0E\u5B9E\u9645\u6CE2\u5F62\u3002",
    why: "\u6B63\u53CD\u9988\u6EE1\u8DB3\u5E45\u503C\u4E0E\u76F8\u4F4D\u6761\u4EF6\u540E\u81EA\u6FC0\u632F\u8361\uFF1B\u8C03\u8282\u53CD\u9988\u6DF1\u5EA6\u4F7F\u6CE2\u5F62\u4E0D\u5931\u771F\u3001\u7A33\u5B9A\u8F93\u51FA\u3002",
    observe: "\u6CE2\u5F62\u4ECE\u8D77\u632F\u5230\u7A33\u5E45\uFF1B\u7A33\u6001\u9891\u7387\u63A5\u8FD1\u9009\u9891\u7F51\u7EDC\u4E2D\u5FC3\u9891\u7387\uFF0C\u5E45\u503C\u7A33\u5B9A\u3001\u65E0\u660E\u663E\u524A\u9876\u3002",
    target: { kind: "switch", id: "trainer.LOOP" },
    done: (ctx) => LOOP_ROWS.slice(0, 1).every((r) => [`lp_time_${r.id}`, `lp_freq_${r.id}`, `lp_vpp_${r.id}`].every((k) => reportFilled(ctx, k)))
  },
  {
    id: "09:rc-change",
    title: "\u5E76\u5165\u7535\u963B/\u7535\u5BB9\u91CD\u590D\u6D4B\u91CF",
    instruction: "\u65AD\u7535\u540E\u4E00\u6B21\u53EA\u5E76\u5165\u4E00\u53EA\u5143\u4EF6\uFF1AR\u2081\u3001R\u2082 \u5404\u5E76\u8054 100 k\u03A9\uFF0CC\u2081\u3001C\u2082 \u5404\u5E76\u8054 0.01 \xB5F\uFF1B\u6BCF\u7EC4\u63A5\u901A\u540E\u8C03 RP \u4F7F\u632F\u8361\u7A33\u5B9A\uFF0C\u8BB0\u5F55\u5E45\u503C\u4E0E\u9891\u7387\uFF0C\u7136\u540E\u65AD\u7535\u62C6\u9664\u672C\u7EC4\u63A5\u7EBF\u3002",
    why: "\u6539\u53D8\u9009\u9891\u7F51\u7EDC R\u3001C \u4F1A\u6539\u53D8\u8C10\u632F\u9891\u7387\uFF1B\u5355\u6B21\u53EA\u6362\u4E00\u53EA\u4FBF\u4E8E\u89C2\u5BDF\u9891\u7387\u53D8\u5316\u65B9\u5411\u3002",
    observe: "\u5E76\u5165\u7535\u963B\u6216\u7535\u5BB9\u540E\u632F\u8361\u9891\u7387\u76F8\u5BF9\u539F\u503C\u53D1\u751F\u53EF\u6D4B\u504F\u79FB\uFF0C\u6CE2\u5F62\u4ECD\u4FDD\u6301\u6B63\u5F26\u3002",
    target: { kind: "switch", id: "trainer.RC_MODULE" },
    done: (ctx) => LOOP_ROWS.slice(1).every((r) => [`lp_time_${r.id}`, `lp_freq_${r.id}`, `lp_vpp_${r.id}`].every((k) => reportFilled(ctx, k)))
  },
  {
    id: "09:feedback-measure",
    title: "\u8D1F\u53CD\u9988\u7CFB\u6570\u6D4B\u91CF",
    instruction: "\u6062\u590D\u539F\u963B\u5BB9\u5E76\u91CD\u65B0\u8BB0\u5F55\u95ED\u73AF\u53C2\u8003\u5E45\u503C\uFF1B\u65AD\u7535\u540E\u62C6\u5F00 A\u3001B\uFF0C\u6309\u53C2\u8003\u9891\u7387\u4ECE B \u8F93\u5165\u6B63\u5F26\u6CE2\uFF0CCH1 \u6D4B Ui\u3001CH2 \u6D4B Uo \u5E76\u8C03\u81F3\u53C2\u8003\u5E45\u503C\uFF0C\u518D\u628A CH2 \u79FB\u5230 E\u2081 \u6D4B Uf\uFF1B\u65AD\u7535\u540E\u6D4B R_F+R_P\uFF0C\u6309\u62A5\u544A\u516C\u5F0F\u8BA1\u7B97\u53CD\u9988\u7CFB\u6570 F \u4E0E\u95ED\u73AF\u589E\u76CA\u3002",
    why: "\u7531\u53CD\u9988\u7535\u538B\u4E0E\u8F93\u51FA\u7535\u538B\u4E4B\u6BD4\u53EF\u7B97\u53CD\u9988\u7CFB\u6570\uFF0C\u8FDB\u800C\u6838\u5BF9\u8D77\u632F\u6240\u9700\u7684\u653E\u5927\u500D\u6570\u6761\u4EF6\u3002",
    observe: "Uf \u4E3A\u53CD\u9988\u7F51\u7EDC\u4E0A\u7684\u5206\u538B\u4FE1\u53F7\uFF1BF = Uf/Uo\uFF0C\u95ED\u73AF\u589E\u76CA AuF = Uo/Ui\u3002",
    target: { kind: "reportField", id: "t2-loop" },
    done: (ctx) => ["fb_ui", "fb_uo", "fb_uf", "fb_rfp", "fb_auf", "fb_f"].every((k) => reportFilled(ctx, k))
  },
  {
    id: "09:report",
    title: "\u586B\u5199\u5B9E\u9A8C\u8BB0\u5F55\u8868",
    instruction: "\u628A\u9009\u9891\u7F51\u7EDC\u6570\u636E\u3001\u95ED\u73AF\u8D77\u632F\u8BB0\u5F55\u3001\u963B\u5BB9\u53D8\u5316\u7ED3\u679C\u4E0E\u53CD\u9988\u7CFB\u6570\u8BA1\u7B97\u5199\u5165\u8BB0\u5F55\u8868\uFF0C\u5E76\u753B\u5B9E\u9645\u6CE2\u5F62\u3002",
    why: "\u5B8C\u6574\u8BB0\u5F55\u4F9B\u8BFE\u540E\u6838\u5BF9\u632F\u8361\u6761\u4EF6\u4E0E\u9891\u7387\u4F30\u7B97\u3002",
    observe: "\u4E24\u5F20\u8868\u65E0\u7A7A\u7F3A\uFF0C\u6CE2\u5F62\u56FE\u6807\u6CE8\u7A33\u6001\u9891\u7387\u4E0E\u5E45\u503C\u3002",
    target: { kind: "reportField", id: "report" },
    done: (ctx) => TUNE_ROWS.every((f) => [`tn_in_${f}`, `tn_out_${f}`, `tn_ratio_${f}`].every((k) => reportFilled(ctx, k))) && LOOP_ROWS.every((r) => [`lp_time_${r.id}`, `lp_freq_${r.id}`, `lp_vpp_${r.id}`].every((k) => reportFilled(ctx, k))) && ["fb_ui", "fb_uo", "fb_uf", "fb_rfp", "fb_auf", "fb_f"].every((k) => reportFilled(ctx, k))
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
    instruments: ["\u76F4\u6D41\u7535\u6E90", "\u51FD\u6570\u4FE1\u53F7\u6E90", "\u53CC\u901A\u9053\u793A\u6CE2\u5668", "\u6570\u5B57\u4E07\u7528\u8868"],
    durationMin: 60,
    accent: "#b8745b"
  },
  tasks: [
    { id: "09:t1", text: "\u5E45\u9891\u7279\u6027\uFF1A\u65AD\u5F00 A\u3001B\uFF0C\u4E0D\u63A5 +12 V\uFF1B\u51FD\u6570\u53D1\u751F\u5668\u63A5 C\u3001D\uFF0C\u793A\u6CE2\u5668 CH1 \u6D4B C/D\u3001CH2 \u6D4B A/0 V\uFF0C\u626B\u63CF 200\u20132000 Hz \u627E\u8F93\u51FA\u6700\u5927\u4E14\u540C\u76F8\u7684\u9891\u7387\u3002", measure: "\u9009\u9891\u7F51\u7EDC\u516D\u9891\u70B9\u8BB0\u5F55" },
    { id: "09:t2", text: "\u9759\u6001\u5DE5\u4F5C\u70B9\uFF1A\u65AD\u5F00\u4FE1\u53F7\u6E90\u548C\u793A\u6CE2\u5668\uFF0C\u63A5\u5165 +12 V\uFF0C\u4E07\u7528\u8868\u6D4B V\u2081\u3001V\u2082 \u7684 B/C/E \u7535\u538B\u3002", measure: "\u9759\u6001\u516D\u70B9\u8BB0\u5F55" },
    { id: "09:t3", text: "\u95ED\u73AF\u632F\u8361\uFF1A\u65AD\u7535\u8FDE\u63A5 A\u3001B \u518D\u901A\u7535\uFF0CCH1 \u6D4B C/Uo\uFF0C\u8C03 RP \u81F3\u6CE2\u5F62\u7A33\u5B9A\u63A5\u8FD1\u6B63\u5F26\uFF0C\u8BB0\u5F55\u5E45\u503C\u4E0E\u9891\u7387\u5E76\u753B\u6CE2\u5F62\u3002", measure: "\u95ED\u73AF\u4E09\u7EC4\u8BB0\u5F55" },
    { id: "09:t4", text: "\u963B\u5BB9\u53D8\u5316\uFF1A\u65AD\u7535\u4E00\u6B21\u53EA\u5E76\u5165\u4E00\u53EA\u5143\u4EF6\uFF0CR\u2081/R\u2082 \u5E76 100 k\u03A9\u3001C\u2081/C\u2082 \u5E76 0.01 \xB5F\uFF0C\u6BCF\u7EC4\u8C03 RP \u7A33\u5E45\u540E\u8BB0\u5F55\u3002", measure: "\u963B\u5BB9\u53D8\u5316\u4E24\u7EC4\u8BB0\u5F55" },
    { id: "09:t5", text: "\u8D1F\u53CD\u9988\u6D4B\u91CF\uFF1A\u6062\u590D\u539F\u963B\u5BB9\uFF0C\u65AD\u5F00 A\u3001B \u4ECE B \u8F93\u5165\uFF0C\u6D4B Ui/Uo/Uf\uFF0C\u65AD\u7535\u6D4B R_F+R_P\uFF0C\u8BA1\u7B97 F \u4E0E AuF\u3002", measure: "\u53CD\u9988\u7CFB\u6570\u8BA1\u7B97" }
  ],
  report: {
    tables: [
      {
        id: "t1-tune",
        title: "\u9009\u9891\u7F51\u7EDC",
        columns: ["\u9891\u7387 Hz", "\u8F93\u5165 Vpp", "\u8F93\u51FA Vpp", "\u5E45\u5EA6\u6BD4"],
        rows: TUNE_ROWS.map((f) => ({
          id: `row-${f}`,
          label: `${f} Hz`,
          cells: [
            fixed(String(f)),
            text(`tn_in_${f}`),
            text(`tn_out_${f}`),
            num(`tn_ratio_${f}`, 1 / 3, 0.3, "", "\u8C10\u632F\u70B9\u53CD\u9988\u7CFB\u6570\u53C2\u8003 \u2248 1/3\uFF08RC \u4E32\u5E76\u8054\u7F51\u7EDC\uFF09")
          ]
        }))
      },
      {
        id: "t2-loop",
        title: "\u95ED\u73AF\u8D77\u632F",
        columns: ["\u914D\u7F6E", "\u8D77\u632F\u65F6\u95F4 s", "\u7A33\u6001\u9891\u7387 Hz", "\u7A33\u6001 Vpp"],
        rows: LOOP_ROWS.map((r) => ({
          id: `row-${r.id}`,
          label: r.label,
          cells: [fixed(r.label), text(`lp_time_${r.id}`), text(`lp_freq_${r.id}`), text(`lp_vpp_${r.id}`)]
        }))
      }
    ],
    guideFields: {}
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
      narration: "\u65AD\u5F00 LOOP\uFF0C\u4FE1\u53F7\u6E90\u63A5 NET IN\uFF0C\u793A\u6CE2\u5668\u6D4B NET IN/OUT\uFF0C800\u20131300 Hz \u626B\u63CF\u627E\u6700\u5927\u540C\u76F8\u70B9\u3002",
      apply: (draft) => {
        draft.afg = { wave: "sine", freqHz: 1e3, ampVpp: 3, offsetV: 0, output: true };
        draft.scope = { ch1: { enabled: true }, ch2: { enabled: true }, running: true };
      }
    },
    {
      id: "09:demo-3",
      title: "\u6D4B\u9759\u6001\u5DE5\u4F5C\u70B9",
      narration: "\u65AD\u5F00\u4FE1\u53F7\u6E90\uFF0C\u63A5\u5165 +12 V\uFF0C\u4E07\u7528\u8868\u6D4B\u4E24\u7BA1 B/C/E \u7535\u538B\u3002",
      apply: (draft) => {
        draft.psu = { pos: { voltage: 12, enabled: true }, neg: { voltage: 0, enabled: false } };
        draft.dmm = { mode: "dcV" };
      },
      waitMs: 600
    },
    {
      id: "09:demo-4",
      title: "\u95ED\u5408\u53CD\u9988\u8D77\u632F",
      narration: "\u65AD\u7535\u8FDE\u63A5 A\u3001B \u518D\u901A\u7535\uFF0CCH1 \u6D4B Uo\uFF0C\u8C03 RP \u4F7F\u6CE2\u5F62\u7A33\u5B9A\u63A5\u8FD1\u6B63\u5F26\uFF0C\u8BB0\u5F55\u9891\u7387\u4E0E\u5E45\u503C\u3002",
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
function listCourses() {
  return [__default, __default2, __default3, __default4, __default5];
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
function judgeCell(cell, raw) {
  if (raw === null || raw === void 0 || String(raw).trim() === "") {
    return { ok: false, detail: "\u672A\u586B\u5199" };
  }
  if (cell.input === "text") {
    return { ok: true };
  }
  const value = typeof raw === "number" ? raw : Number(String(raw).trim());
  if (!Number.isFinite(value)) return { ok: false, detail: "\u4E0D\u662F\u6709\u6548\u6570\u503C" };
  if (!cell.tolerance) return { ok: true };
  if (withinTolerance(value, cell.tolerance.ref, cell.tolerance.rel)) {
    return { ok: true, detail: `\u53C2\u8003 ${cell.tolerance.ref}\uFF0C\u5BB9\u5DEE \xB1${Math.round(cell.tolerance.rel * 100)}%` };
  }
  return {
    ok: false,
    detail: `\u6570\u503C ${value} \u8D85\u51FA\u53C2\u8003 ${cell.tolerance.ref} \u7684\u5BB9\u5DEE\u8303\u56F4`
  };
}
var PASS_THRESHOLD = 0.7;
function scoreSubmission(courseId, progress) {
  const spec6 = getCourse(courseId);
  const cells = collectInputCells(spec6);
  const items = cells.map((scored) => {
    const raw = progress.reportValues?.[scored.key];
    const { ok, detail } = judgeCell(scored.cell, raw);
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
export {
  PASS_THRESHOLD,
  collectInputCells,
  getCourse,
  listCourses,
  scoreSubmission
};
