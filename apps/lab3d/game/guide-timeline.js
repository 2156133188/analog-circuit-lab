import { lab01Specs } from "./guide-lab01.js";
import { icon } from "./ui/icons.js";
const wires = [
  ["genTip", "信号源探头"],
  ["genGnd", "信号源地夹"],
  ["ch1Tip", "CH1 探头"],
  ["ch1Gnd", "CH1 地夹"],
  ["meterTip", "毫伏表测量夹"],
  ["meterGnd", "毫伏表地夹"],
];
const steps = [
  ["task", "领取实验任务", "确认测量条件和报告要求。", "task"],
  ...wires.map(([id, n]) => [
    "lead:" + id,
    "连接" + n,
    "按提示连接信号点或公共地。",
    "board",
  ]),
  ...lab01Specs.flatMap(({ setting }, r) => [
    [
      "freq:" + r,
      "频率 · " + setting.split(" · ")[0],
      "确认发生器频率。",
      "gen",
    ],
    [
      "vpp:" + r,
      "幅度 · " + setting.split(" · ")[1],
      "确认信号幅度与单位。",
      "gen",
    ],
    ...(r === 0
      ? [["output:0", "开启主输出", "确认示波器正在采集。", "gen"]]
      : []),
    ["scope:" + r, "调清 CH1 波形", "检查时基和垂直档位。", "scope"],
    ["range:" + r, "核对毫伏表量程", "量程覆盖信号有效值。", "millivolt"],
    ["read:" + r, "读取 " + setting, "对照 CH1 与交流毫伏表。", "scope"],
    ["record:" + r, "记录 " + setting, "按读数填写这一行。", "record"],
  ]),
  ["prepare-diode", "准备器件测量", "关闭输出并将万用表调至 DIODE。", "dmm"],
  ...["A / B", "1 / 2", "1 / 3", "2 / 3"].flatMap((pair, r) =>
    [1, 2].map((c) => [
      "sample:" + r + ":" + c,
      (c === 1 ? "测量 " : "换向测量 ") + pair,
      "记录压降或 OL。",
      "board",
    ]),
  ),
  ["submit", "核对与提交报告", "核对测量数据和器件判定。", "record"],
];
const index = new Map(steps.map(([id], i) => [id, i]));
export const timelineEntries = steps;
export function timelineIndex(step) {
  if (step.timelineIndex !== undefined) return step.timelineIndex;
  const p = step.id.split(":");
  if (step.id === "done") return steps.length - 1;
  if (step.phase === 1 || step.phase === 5) return index.get(p[0]);
  if (step.phase === 2 && p[0] === "wire")
    return index.get("lead:" + p[1]) ?? 1;
  if (step.phase === 4)
    return step.sample
      ? index.get("sample:" + step.sample.join(":"))
      : index.get("prepare-diode");
  const g = {
      sine: "freq",
      freq: "freq",
      vpp: "vpp",
      output: "output",
      channel: "scope",
      run: "scope",
      settle: "scope",
      autoset: "scope",
      range: "range",
      "meter-wait": "range",
      measure: "read",
      record: "record",
    },
    n = g[p[0]] ?? "freq";
  return index.get(n + ":" + (n === "output" ? 0 : (step.signalRow ?? 0)));
}
// Shared by the node boxes, their connection points and fit-to-view.
const nodeWidth = 192, nodeHeight = 108;
const toRem = length => length / 16 + 'rem';
const layoutScale = () => parseFloat(getComputedStyle(document.documentElement).fontSize) / 16;
const rowPitch = nodeHeight + 28;
const displayText = text => text.replace(/(\d) +(?=(?:[kMGmµμ]?(?:Hz|V|A|Ω|F|s)|Vpp|Vrms)\b)/g, "$1\u00a0");

export function buildQuestNodes(entries, phases) {
  const nodes = [],
    lab01 = entries === steps,
    intro = entries[0]?.[0] === "intro:view",
    add = (title, phaseLabel, glyph, indices, branch = null) => {
      if (!indices.length) return;
      const i = nodes.length;
      nodes.push({
        id: "N-" + String(i + 1).padStart(2, "0"),
        title,
        phaseLabel,
        glyph,
        indices,
        startIndex: indices[0],
        endIndex: indices.at(-1),
        totalCount: indices.length,
        branch,
      x: 40 + (i % 4) * (nodeWidth + 16),
        y: 40 + Math.floor(i / 4) * rowPitch,
        edges: i
          ? [[nodes[i - 1].id, "N-" + String(i + 1).padStart(2, "0")]]
          : [],
      });
    };
  if (lab01) {
    add("领取实验任务", "实验任务", "book-open", [0]);
    add(
      "仪表并联接线",
      "探头与公共地",
      "cable",
      entries.flatMap((e, i) => (e[0].startsWith("lead:") ? [i] : [])),
    );
    lab01Specs.forEach((spec, r) =>
      add(
        "测点 · " + spec.setting.split(" · ")[0],
        "信号测量",
        "activity",
        entries.flatMap((e, i) =>
          /^(freq|vpp|output|scope|range|read|record):/.test(e[0]) &&
          e[0].endsWith(":" + r)
            ? [i]
            : [],
        ),
        r,
      ),
    );
    add(
      "二 / 三极管器件测试",
      "器件测试",
      "cpu",
      entries.flatMap((e, i) =>
        /^(prepare-diode|sample:)/.test(e[0]) ? [i] : [],
      ),
    );
    add("核对与提交报告", "报告提交", "award", [entries.length - 1]);
  } else if (intro) {
    phases.forEach((phase, phaseIndex) => {
      const indices = entries.flatMap((entry, index) =>
        Number(entry[5]) === phaseIndex + 1 ? [index] : [],
      );
      add(
        phase,
        phase,
        phaseIndex === 0 ? 'eye' : phaseIndex === 1 ? 'cable' : 'activity',
        indices,
      );
    });
  } else {
    const groups = [];
    phases.forEach((phase, p) => {
      const ids = entries.flatMap((e, i) =>
        (Number(e[5]) || 1) === p + 1 ? [i] : [],
      );
      if (!ids.length) return;
      const parts =
          ids.length > 45
            ? Math.min(3, Math.max(2, Math.ceil(ids.length / 55)))
            : 1,
        size = Math.ceil(ids.length / parts);
      for (let k = 0; k < parts; k++) {
        const chunk = ids.slice(k * size, (k + 1) * size);
        if (chunk.length)
          groups.push({
            phase,
            indices: chunk,
            part: parts > 1 ? k + 1 : 0,
            total: parts,
          });
      }
    });
    while (groups.length > 18) {
      let at = 0,
        min = Infinity;
      for (let i = 0; i < groups.length - 1; i++) {
        const n = groups[i].indices.length + groups[i + 1].indices.length;
        if (n < min) {
          at = i;
          min = n;
        }
      }
      groups.splice(at, 2, {
        phase: groups[at].phase + " · " + groups[at + 1].phase,
        indices: [...groups[at].indices, ...groups[at + 1].indices],
      });
    }
    groups.forEach((g) => {
      const ids = g.indices.map((i) => entries[i][0]),
        initial = ids.includes("task"),
        final = ids.some((id) => /^(submit|report)$/.test(id)),
        title = initial
          ? "领取实验任务"
          : final
            ? "核对与提交报告"
            : g.part
              ? g.phase + " · " + g.part + "/" + g.total
              : g.phase;
      const glyph = initial
        ? "book-open"
        : final
          ? "award"
          : /接线|并联|导线|跳线/.test(g.phase)
            ? "cable"
            : /测|读数|记录|波形|频率/.test(g.phase)
              ? "activity"
              : /器件|调零|芯片/.test(g.phase)
                ? "cpu"
                : "gauge";
      add(title, g.phase, glyph, g.indices);
    });
  }
  const branch = lab01 ? nodes.filter((n) => n.branch !== null) : [];
  if (branch.length === 4) {
    const pitch = nodeWidth + 24;
    const middle = 22 + 1.5 * rowPitch;
    nodes[0].x = 32;
    nodes[0].y = middle;
    nodes[1].x = 32 + pitch;
    nodes[1].y = middle;
    branch.forEach((n, i) => {
      n.x = 32 + 2 * pitch;
      n.y = 22 + i * rowPitch;
      n.edges = [["N-02", n.id]];
    });
    const device = nodes.at(-2),
      report = nodes.at(-1);
    device.x = 32 + 3 * pitch;
    device.y = middle;
    device.edges = branch.map((n) => [n.id, device.id]);
    report.x = 32 + 4 * pitch;
    report.y = middle;
    report.edges = [[device.id, report.id]];
  }
  return nodes;
}
export function createTimeline(
  panel,
  entries = steps,
  { onJump = () => {}, onReset = () => {}, onCurrent = () => {}, phases = [], allowFuture = true } = {},
) {
  const list = panel.querySelector(".guide-timeline"),
    search = panel.querySelector(".guide-search input"),
    results = panel.querySelector(".guide-search-results"),
    more = panel.querySelector("[data-search-more]"),
    back = panel.querySelector("[data-current]"),
    prev = panel.querySelector("[data-step-back]"),
    next = panel.querySelector("[data-step-forward]"),
    view = panel.querySelector(".quest-canvas-viewport"),
    layer = panel.querySelector(".quest-node-layer"),
    head = panel.querySelector(".quest-inspector-head"),
    progress = panel.querySelector(".quest-canvas-progress"),
    nodes = buildQuestNodes(entries, phases),
    svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  layer.style.setProperty("--node-width", toRem(nodeWidth));
  layer.style.setProperty("--node-height", toRem(nodeHeight));
  svg.classList.add("quest-edges");
  svg.setAttribute("aria-hidden", "true");
  svg.setAttribute("viewBox", "0 0 1500 850");
  let cursor = 0,
    done = false,
    locked = false,
    opened = false,
    selected = nodes[0],
    query = "",
    matches = [],
    rendered = 0,
    rows = [],
    scale = 1,
    x = 18,
    y = 18,
    drag;
  const buttons = [],
    searchText = (e) =>
      (
        e[1] +
        " " +
        (e[2] ?? "") +
        " " +
        (phases[(Number(e[5]) || 1) - 1] ?? "")
      )
        .normalize("NFKC")
        .toLowerCase(),
    zoomLabel = panel.querySelector("[data-zoom-reset]"),
    clearBtn = panel.querySelector("[data-search-clear]"),
    transform = () => {
      layer.style.transform =
        "translate(" + x + "px," + y + "px) scale(" + scale + ")";
      if (zoomLabel) zoomLabel.textContent = Math.round(scale * 100) + "%";
    },
    clampScale = (value) => Math.min(2.2, Math.max(0.45, value)),
    fitView = () => {
      if (!nodes.length || !view.clientWidth || !view.clientHeight) return;
      const unit = layoutScale();
      const minX = Math.min(...nodes.map((n) => n.x)),
        maxX = Math.max(...nodes.map((n) => n.x + nodeWidth)),
        minY = Math.min(...nodes.map((n) => n.y)),
        maxY = Math.max(...nodes.map((n) => n.y + nodeHeight)),
        gw = Math.max(nodeWidth, maxX - minX),
        gh = Math.max(nodeHeight, maxY - minY),
        vw = view.clientWidth / unit,
        vh = Math.max(180, view.clientHeight / unit - 54);
      scale = clampScale(Math.min((vw - 48) / gw, (vh - 44) / gh));
      x = ((vw - gw * scale) / 2 - minX * scale) * unit;
      y = ((vh - gh * scale) / 2 - minY * scale + 6) * unit;
      transform();
    },
    center = () => {
      if (selected && view.clientWidth && view.clientHeight) {
        const unit = layoutScale();
        const comfy = Math.min(1.65, Math.max(1.15, Math.min(view.clientWidth / (820 * unit), view.clientHeight / (540 * unit))));
        scale = clampScale(comfy);
        x = view.clientWidth / 2 - (selected.x + nodeWidth / 2) * scale * unit;
        y = view.clientHeight / 2 - (selected.y + nodeHeight / 2) * scale * unit;
        transform();
      }
    },
    current = () =>
      nodes.find((n) => cursor >= n.startIndex && cursor <= n.endIndex) ||
      nodes[0];
  function paint() {
    updateCurrentButton();
    nodes.forEach((n, i) => {
      const count = n.indices.filter((k) => done || k < cursor).length,
        state =
          count === n.totalCount
            ? "done"
            : cursor >= n.startIndex && cursor <= n.endIndex && !done
              ? "now"
              : "todo",
        b = buttons[i];
      b.dataset.state = state;
      b.classList.toggle("is-selected", n === selected);
      b.setAttribute("aria-pressed", String(n === selected));
      b.querySelector(".quest-node-status").textContent =
        state === "done" ? "已完成" : state === "now" ? "进行中" : "待进行";
      b.querySelector(".quest-node-count").textContent =
        count + "/" + n.totalCount;
      b.querySelector(".quest-node-meter i").style.width =
        (count / n.totalCount) * 100 + "%";
    });
    svg.replaceChildren();
    for (const n of nodes)
      for (const [a, b] of n.edges) {
        const f = nodes.find((v) => v.id === a),
          t = nodes.find((v) => v.id === b);
        if (!f || !t) continue;
        const path = document.createElementNS(svg.namespaceURI, "path"),
          sx = f.x + nodeWidth,
          sy = f.y + nodeHeight / 2,
          tx = t.x,
          ty = t.y + nodeHeight / 2;
        let d;
        if (tx >= sx + 8) {
          const m = (sx + tx) / 2;
          d = "M " + sx + " " + sy + " H " + m + " V " + ty + " H " + tx;
        } else {
          const midY = (sy + ty) / 2;
          d =
            "M " +
            sx +
            " " +
            sy +
            " H " +
            (sx + 18) +
            " V " +
            midY +
            " H " +
            (tx - 18) +
            " V " +
            ty +
            " H " +
            tx;
        }
        path.setAttribute("d", d);
        path.setAttribute(
          "class",
          f.endIndex < cursor || done
            ? "is-done"
            : f.endIndex <= cursor && t.startIndex > cursor
              ? "is-active"
              : "is-todo",
        );
        svg.append(path);
        const dot = document.createElementNS(svg.namespaceURI, "circle");
        dot.setAttribute("cx", sx);
        dot.setAttribute("cy", sy);
        dot.setAttribute("r", "3");
        dot.setAttribute("class", path.getAttribute("class"));
        svg.append(dot);
      }
    progress.textContent =
      String(cursor + 1).padStart(2, "0") + "/" + entries.length;
    if (selected) {
      const count = selected.indices.filter((i) => done || i < cursor).length;
      head.querySelector(".quest-inspector-code").textContent = selected.id;
      head.querySelector(".quest-inspector-title").textContent = displayText(selected.title);
      head.querySelector(".quest-inspector-phase").textContent =
        selected.phaseLabel;
      head.querySelector(".quest-inspector-count").textContent =
        "已完成 " + count + " / " + selected.totalCount + " 步";
      const jump = head.querySelector("[data-node-jump]");
      const future = !done && cursor < selected.startIndex;
      jump.hidden = future && !allowFuture;
      jump.disabled = locked;
      jump.classList.toggle('lab-btn--accent-soft', future);
      jump.classList.toggle('lab-btn--toolbar', !future);
      jump.classList.toggle('lab-btn--warning-hover', !future);
      jump.textContent = future ? '跳到此节点' : '重练此节点';
      jump.onclick = () => future
        ? onJump(selected.startIndex, entries[selected.startIndex])
        : onReset(selected.startIndex);
    }
  }
  function paintRow(r) {
    const st =
      done || r.index < cursor ? "done" : r.index === cursor ? "now" : "todo";
    r.item.dataset.state = st;
    r.button.disabled = locked || (!allowFuture && st === 'todo');
    r.button.setAttribute('aria-current', st === 'now' ? 'step' : 'false');
    r.retry.hidden = st === 'todo';
    r.retry.style.display = r.retry.hidden ? 'none' : 'inline-flex';
    r.retry.disabled = locked;
    r.state.textContent =
      st === "done" ? "已完成" : st === "now" ? "当前步骤" : "待完成";
  }
  function append(limit) {
    const frag = document.createDocumentFragment();
    for (const i of matches.slice(rendered, rendered + limit)) {
      const e = entries[i],
        li = document.createElement("li"),
        b = document.createElement("button");
      b.type = "button";
      b.className = "quest-step-row";
      b.innerHTML =
        '<span class="guide-step-number"></span><strong class="guide-step-name"></strong><span class="guide-step-description"></span><small class="guide-step-state"></small>';
      const [num, title, desc, state] = b.children;
      num.textContent = String(i + 1).padStart(2, "0");
      title.textContent = displayText(e[1]);
      desc.textContent = displayText(e[2] ?? "");
      b.onclick = () => onJump(i, e);
      const retry = document.createElement('button');
      retry.type = 'button';
      retry.className = 'lab-btn lab-btn--toolbar lab-btn--warning-hover lab-btn--sm quest-step-retry';
      retry.innerHTML = `${icon('rotate-ccw',{size:12})} 重练此步`;
      retry.setAttribute('aria-label', '重练此步 · '+e[1]);
      retry.onclick = () => onReset(i);
      const r = { index: i, item: li, button: b, state, retry };
      rows.push(r);
      paintRow(r);
      li.append(b,retry);
      frag.append(li);
    }
    rendered = rows.length;
    list.append(frag);
    more.hidden = !query || rendered >= matches.length;
  }
  function updateCurrentButton() {
    const browsing = selected !== current() || Boolean(query);
    back.classList.toggle('lab-btn--accent-soft', browsing);
    back.classList.toggle('lab-btn--toolbar', !browsing);
  }
  function render() {
    if (!opened) return;
    updateCurrentButton();
    if (query) {
      const terms = query.split(/\s+/);
      matches = entries.map(searchText).flatMap((v, i) =>
        terms.every((t) => v.includes(t)) ? [i] : [],
      );
      results.hidden = false;
      results.textContent = matches.length
        ? "找到 " + matches.length + " 个步骤"
        : "没有匹配的步骤";
    } else {
      matches = selected.indices;
      results.hidden = true;
    }
    rendered = 0;
    rows = [];
    list.replaceChildren();
    append(query ? 80 : matches.length);
    list.scrollTop = 0;
  }
  nodes.forEach((n) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "quest-node";
    b.style.left = toRem(n.x);
    b.style.top = toRem(n.y);
    b.innerHTML =
      '<span class="quest-node-code"></span><span class="quest-node-status"></span><span class="quest-node-icon"></span><strong class="quest-node-title"></strong><span class="quest-node-meter"><i></i></span><span class="quest-node-count"></span>';
    b.querySelector(".quest-node-code").textContent = n.id;
    b.querySelector(".quest-node-icon").innerHTML = icon(n.glyph);
    b.querySelector(".quest-node-title").textContent = displayText(n.title);
    b.onclick = () => {
      selected = n;
      search.value = "";
      query = "";
      if (clearBtn) clearBtn.hidden = true;
      render();
      paint();
    };
    buttons.push(b);
    layer.append(b);
  });
  layer.prepend(svg);
  view.addEventListener("pointerdown", (e) => {
    if (e.target.closest(".quest-node")) return;
    drag = { x: e.clientX - x, y: e.clientY - y, id: e.pointerId };
    view.setPointerCapture(e.pointerId);
    view.classList.add("is-panning");
  });
  view.addEventListener("pointermove", (e) => {
    if (drag?.id !== e.pointerId) return;
    x = e.clientX - drag.x;
    y = e.clientY - drag.y;
    transform();
  });
  const stop = () => {
    drag = null;
    view.classList.remove("is-panning");
  };
  view.addEventListener("pointerup", stop);
  view.addEventListener("pointercancel", stop);
  view.addEventListener(
    "wheel",
    (e) => {
      e.preventDefault();
      const rect = view.getBoundingClientRect();
      zoomAt(scale * Math.exp(-e.deltaY * 0.001), e.clientX-rect.left, e.clientY-rect.top);
    },
    { passive: false },
  );
  function zoomAt(value, anchorX=view.clientWidth/2, anchorY=view.clientHeight/2) {
    const nextScale=clampScale(value), ratio=nextScale/scale;
    x=anchorX+(x-anchorX)*ratio;
    y=anchorY+(y-anchorY)*ratio;
    scale=nextScale;
    transform();
  }
  panel.querySelector("[data-zoom-in]").onclick = () => zoomAt(scale+0.1);
  panel.querySelector("[data-zoom-out]").onclick = () => zoomAt(scale-0.1);
  panel.querySelector("[data-zoom-reset]").onclick = fitView;
  function centerCurrent() {
    if (!opened) return;
    selected = current();
    search.value = "";
    query = "";
    if (clearBtn) clearBtn.hidden = true;
    render();
    paint();
    center();
  }
  panel.querySelector("[data-center-current]").onclick = centerCurrent;
  search.oninput = () => {
    query = search.value.trim().normalize("NFKC").toLowerCase();
    if (clearBtn) clearBtn.hidden = !search.value.length;
    render();
  };
  if (clearBtn) {
    clearBtn.hidden = true;
    clearBtn.onclick = () => {
      search.value = "";
      query = "";
      clearBtn.hidden = true;
      render();
      search.focus();
    };
  }
  more.onclick = () => append(80);
  back.onclick = () => {
    onCurrent();
    centerCurrent();
  };
  prev.onclick = () => {
    if (cursor > 0) onJump(cursor - 1, entries[cursor - 1]);
  };
  next.onclick = () => {
    if (allowFuture && cursor < entries.length - 1) onJump(cursor + 1, entries[cursor + 1]);
  };
  next.hidden = !allowFuture;
  function update(step, at, { locked: isLocked = false } = {}) {
    at = at ?? timelineIndex(step);
    if (!Number.isInteger(at) || at < 0 || at >= entries.length) return;
    if (at === cursor && done === (step.id === "done") && locked === isLocked)
      return;
    cursor = at;
    done = step.id === "done";
    locked = isLocked;
    prev.disabled = locked || cursor <= 0;
    next.disabled = locked || cursor >= entries.length - 1;
    back.disabled = locked;
    if (opened) {
      paint();
      if (query || !rows.length) render();
      else rows.forEach(paintRow);
    }
  }
  update.setView = (_, open) => {
    const entering = open && !opened;
    opened = open;
    if (!open) {
      list.replaceChildren();
      rows = [];
      return;
    }
    if (entering) selected = current();
    query = search.value.trim().normalize("NFKC").toLowerCase();
    paint();
    render();
    if (entering) {
      if (view.clientWidth > 0) center();
      else requestAnimationFrame(() => { if(opened)center(); });
    }
  };
  update.centerCurrent = centerCurrent;
  return update;
}
export const demoSyncSwitch = (hidden = false) => `<label${hidden ? " hidden" : ""} class="guide-sync-toggle" title="开启后，自动演示会保存实验进度和记录表数据。关闭后使用观摩沙盒。">
  <input type="checkbox" role="switch" data-demo-sync><span class="guide-sync-track" aria-hidden="true"></span><span>同步填表</span>
</label>`;

export function bindDemoSyncSwitch(container, onChange) {
  const input = container.querySelector("[data-demo-sync]");
  const label = input.closest("label");
  label.onpointerdown = label.onclick = event => event.stopPropagation();
  input.onchange = () => onChange(input.checked);
  return input;
}

const demoActions = {
  idle: ['primary', 'play', '开始自动演示'],
  playing: ['warning-soft', 'pause', '暂停'],
  paused: ['primary', 'play', '继续演示'],
  finished: ['accent-soft', 'rotate-ccw', '重播演示'],
};

export function updateDemoToggle(button, state) {
  if (button.dataset.demo === state) return;
  const [variant, glyph, label] = demoActions[state];
  button.dataset.demo = state;
  for (const name of ['primary', 'warning-soft', 'accent-soft']) {
    button.classList.toggle('lab-btn--' + name, name === variant);
  }
  button.innerHTML = icon(glyph) + ' ' + label;
}

export const helperLabels = label =>
  `<span class="lab-btn__label">${label}</span><span class="lab-btn__busy-label">执行中…</span>`;

export function createTimelineTools(
  card,
  { onAuto, onRecord, onDemoToggle, onDemoStop, onDemoStep, onDemoSync },
) {
  const tools = document.createElement("section");
  tools.className = "guide-timeline-tools";
  tools.setAttribute("aria-label", "演示与助教控制");
  tools.innerHTML =
    `<div class="guide-helper-actions" hidden>
      <button type="button" class="lab-btn lab-btn--primary lab-btn--sm" data-help-auto hidden>${helperLabels('帮我做这一步')}</button>
      <button type="button" class="lab-btn lab-btn--primary lab-btn--sm" data-help-record hidden>记录到报告</button>
    </div>
    <div class="guide-demo-actions">
      <button type="button" class="lab-btn lab-btn--sm" data-demo-toggle></button>
      ${demoSyncSwitch()}
      <button type="button" class="lab-btn lab-btn--toolbar lab-btn--sm" data-demo-step hidden>${icon('step-forward')} 单步</button>
      <button type="button" class="lab-btn lab-btn--danger-soft lab-btn--sm" data-demo-stop hidden>${icon('stop')} 退出演示</button>
    </div>
    <p class="guide-tools-status" role="status" hidden></p>`;
  card.querySelector(".guide-drawer-tools").append(tools);
  const auto = tools.querySelector("[data-help-auto]"),
    record = tools.querySelector("[data-help-record]"),
    toggle = tools.querySelector("[data-demo-toggle]"),
    step = tools.querySelector("[data-demo-step]"),
    stop = tools.querySelector("[data-demo-stop]"),
    status = tools.querySelector(".guide-tools-status"),
    helpers = tools.querySelector(".guide-helper-actions");
  const sync = bindDemoSyncSwitch(tools, onDemoSync);
  auto.onclick = onAuto;
  record.onclick = onRecord;
  toggle.onclick = onDemoToggle;
  step.onclick = onDemoStep;
  stop.onclick = onDemoStop;
  return ({
    canAuto = true,
    canRecord = false,
    demo = "idle",
    demoActive = false,
    demoSync = false,
    replay = false,
    busy = false,
    running = false,
    status: message = "",
  } = {}) => {
    tools.dataset.demo = demo;
    tools.dataset.running = String(Boolean(running));
    auto.hidden = demoActive || !canAuto;
    record.hidden = !canRecord;
    helpers.hidden = demoActive || (!canAuto && !canRecord);
    auto.disabled = busy;
    record.disabled = busy;
    auto.classList.toggle('lab-btn--primary', !canRecord);
    auto.classList.toggle('lab-btn--accent-soft', canRecord);
    auto.setAttribute('aria-busy', String(running));
    updateDemoToggle(toggle, demo);
    toggle.disabled = busy && !demoActive;
    sync.checked = demoSync;
    sync.disabled = replay;
    step.hidden = demo !== "paused";
    step.disabled = busy;
    stop.hidden = !demoActive;
    status.textContent = message;
    status.hidden = !status.textContent;
  };
}
