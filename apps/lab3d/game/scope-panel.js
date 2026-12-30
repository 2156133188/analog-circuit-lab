import { scopeWaveform, scopeTrigger, scopeWindow, scopeMetrics, measureScope, formatScopeValue } from './scope-waveform.js';

const factoryTypes = ['Vpp', 'Vavg', 'Frequency', 'Duty', 'Rise'];
export const SCOPE_MEASURE_TYPES = Object.freeze([
  'Vpp', 'Vavg', 'Vrms', 'Vmax', 'Vmin', 'Frequency', 'Period', 'Duty', 'Rise', 'Fall',
  'PositiveWidth', 'NegativeWidth', 'Phase', 'Delay',
]);
const labels = { Duty: 'Duty Cycle', Rise: 'Rise Time', Fall: 'Fall Time', PositiveWidth: '+ Width', NegativeWidth: '− Width' };
const aliases = { freq: 'Frequency', dutycycle: 'Duty', risetime: 'Rise', falltime: 'Fall',
  positivepulsewidth: 'PositiveWidth', negativepulsewidth: 'NegativeWidth', timedifference: 'Delay' };
const typeByName = Object.fromEntries(SCOPE_MEASURE_TYPES.map(type => [type.toLowerCase(), type]));
const twoSources = type => type === 'Phase' || type === 'Delay';
const typeId = type => {
  const name = String(type).toLowerCase().replace(/[\s_-]/g, '');
  return typeByName[name] ?? aliases[name];
};
const channelId = value => value === 'CH1' ? 1 : value === 'CH2' ? 2 : value;
const source = (value, fallback) => [1, 2].includes(channelId(value)) ? channelId(value) : fallback;
const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
const finite = (value, fallback) => Number.isFinite(value) ? value : fallback;
const choose = (list, value, fallback) => list.includes(value) ? value : fallback;
const cycle = (list, value, direction = 1) => list[(list.indexOf(value) + direction + list.length) % list.length];
const softKeys = ['scopeF1', 'scopeF2', 'scopeF3', 'scopeF4', 'scopeF5'];
const couplings = ['DC', 'AC', 'GND'];
const probes = [1, 10, 100];
const scales = [.001, .002, .005, .01, .02, .05, .1, .2, .5, 1, 2, 5];
const timebases = [.000001, .000002, .000005, .00001, .00002, .00005, .0001, .0002, .0005, .001, .002, .005, .01];
const benchDefaults = { scale1: .01, scale2: .5, pos1: 0, pos2: 0, timebase: .0002, ch1On: true, ch2On: true };
const factorySettings = { ...benchDefaults, scale1: 1, scale2: 1, timebase: .000001, ch2On: false };
const menus = ['measure', 'measureSlot', 'measureList', 'channel', 'trigger', 'cursor', 'horizontal', 'saveRecall', 'defaultSetup'];
const freshChannel = () => ({ coupling: 'DC', probe: 1, invert: false });
const freshTrigger = () => ({ source: 1, level: 0, slope: 'Rising', mode: 'Auto' });
const freshCursor = () => ({ mode: 'Off', source: 1, target: 'A', time: [-2, 2], voltage: [-1, 1] });

function settings(saved = {}) {
  const channels = [0, 1].map(i => {
    const channel = saved.channels?.[i] ?? freshChannel();
    return { coupling: choose(couplings, channel.coupling, 'DC'), probe: choose(probes, channel.probe, 1), invert: channel.invert === true };
  });
  const slots = factoryTypes.map((type, i) => {
    const slot = saved.slots?.[i];
    return { type: typeId(slot?.type) ?? type, source1: source(slot?.source1, 1), source2: source(slot?.source2, 2) };
  });
  const trigger = saved.trigger ?? freshTrigger();
  const cursor = saved.cursor ?? freshCursor();
  return { channels, slots, hPos: finite(saved.hPos, 0),
    trigger: { source: source(trigger.source, 1), level: finite(trigger.level, 0),
      slope: choose(['Rising', 'Falling'], trigger.slope, 'Rising'), mode: choose(['Auto', 'Normal'], trigger.mode, 'Auto') },
    cursor: { mode: choose(['Off', 'Time', 'Voltage'], cursor.mode, 'Off'), source: source(cursor.source, 1),
      target: choose(['A', 'B', 'Both'], cursor.target, 'A'),
      time: [-2, 2].map((fallback, i) => clamp(finite(cursor.time?.[i], fallback), -5, 5)),
      voltage: [-1, 1].map((fallback, i) => clamp(finite(cursor.voltage?.[i], fallback), -4, 4)) },
  };
}

function hydrate(state) {
  for (const [key, fallback] of Object.entries(benchDefaults)) {
    const value = state[key];
    if (typeof fallback === 'boolean') state[key] = typeof value === 'boolean' ? value : fallback;
    else if (!Number.isFinite(value) || ((key.startsWith('scale') || key === 'timebase') && value <= 0)) state[key] = fallback;
  }
  state.scopeRunning = state.scopeRunning !== false;
  const saved = state.scopePanel ?? {};
  state.scopePanel = { ...settings(saved), menu: choose(menus, saved.menu, 'measure'),
    slot: clamp(Math.trunc(finite(saved.slot, 0)), 0, 4), channel: source(saved.channel, 1),
    measureOpened: saved.measureOpened ?? ['measure', 'measureSlot','measureList'].includes(saved.menu),
    savedSetup: saved.savedSetup ?? null };
  return state.scopePanel;
}

const action = (key, direction = 1) => ({ key, direction });

/** Return one physical action toward the requested slot configuration, without changing state. */
export function nextMeasureAction(state, required = ['Vpp', 'Frequency', 'Period', 'Vrms']) {
  const panel = state.scopePanel ?? { ...settings(), menu: 'measure', slot: 0 };
  const needs = required.map(item => typeof item === 'string' ? { type: item } : item).map(item => ({
    type: typeId(item.type), source1: source(item.source1, 1), source2: source(item.source2, 2),
  }));
  const unique = needs.filter((need, i) => needs.findIndex(other => other.type === need.type &&
    other.source1 === need.source1 && (!twoSources(need.type) || other.source2 === need.source2)) === i);
  if (!unique.length || unique.length > 5 || unique.some(need => !need.type)) return null;
  const free = new Set(panel.slots.map((_, i) => i));
  const matches = (slot, need) => slot.type === need.type && slot.source1 === need.source1 &&
    (!twoSources(need.type) || slot.source2 === need.source2);
  const missing = unique.filter(need => {
    const index = [...free].find(i => matches(panel.slots[i], need));
    if (index === undefined) return true;
    free.delete(index);
    return false;
  });
  if (!missing.length) {
    if (['measureList', 'measureSlot'].includes(panel.menu)) return action('scopeF5');
    return panel.menu === 'measure' ? null : action('scopeMeasure');
  }
  const need = missing[0];
  const index = [...free].find(i => panel.slots[i].type === need.type) ?? [...free][0];
  if (panel.menu === 'measure') return action(softKeys[index]);
  if (!['measureSlot', 'measureList'].includes(panel.menu)) return action('scopeMeasure');
  if (panel.slot !== index) return action('scopeF5');
  const slot = panel.slots[index];
  if (panel.menu === 'measureList') {
    const current = SCOPE_MEASURE_TYPES.indexOf(slot.type);
    const wanted = SCOPE_MEASURE_TYPES.indexOf(need.type);
    return current === wanted ? action('scopeF5') : action('scopeVariable', Math.sign(wanted - current));
  }
  if (slot.source1 !== need.source1) return action('scopeF1');
  if (twoSources(need.type) && slot.source2 !== need.source2) return action('scopeF2');
  return action('scopeF3');
}

function panelMenu(state, panel) {
  const slot = panel.slots[panel.slot];
  const channel = panel.channels[panel.channel - 1];
  const { trigger, cursor } = panel;
  const back = 'Previous Menu';
  switch (panel.menu) {
    case 'measure': return { title: 'Measure', keys: panel.slots.map(({ type, source1, source2 }) =>
      [labels[type] ?? type, twoSources(type) ? `CH${source1} → CH${source2}` : `CH${source1}`]) };
    case 'measureSlot': return { title: `Measure ${panel.slot + 1}`, keys: [
      ['Source 1', `CH${slot.source1}`], ['Source 2', `CH${slot.source2}`], ['Type ▾', labels[slot.type] ?? slot.type], null, [back],
    ] };
    case 'measureList': return { title: 'Measurement', keys: [null, null, ['Type ▴'], null, [back]],
      list: SCOPE_MEASURE_TYPES.map(type => ({ label: labels[type] ?? type, selected: type === slot.type })) };
    case 'channel': return { title: `CH${panel.channel}`, keys: [['Coupling', channel.coupling], ['Probe', `${channel.probe}×`],
      ['Invert', channel.invert ? 'On' : 'Off'], ['Display', state[`ch${panel.channel}On`] ? 'On' : 'Off'], [back]] };
    case 'trigger': return { title: 'Edge Trigger', keys: [['Source', `CH${trigger.source}`], ['Slope', trigger.slope],
      ['Mode', trigger.mode], ['Level → 0'], [back]] };
    case 'cursor': return { title: 'Cursor', keys: [['Mode', cursor.mode], ['Source', `CH${cursor.source}`],
      ['Select', cursor.target], ['Reset'], [back]] };
    case 'horizontal': return { title: 'Horizontal', keys: [['Main'], ['Position → 0'], null, null, [back]] };
    case 'saveRecall': return { title: 'Save/Recall', keys: [['Default Setup'], ['Save Setup'],
      panel.savedSetup ? ['Recall Setup'] : null, null, [back]] };
    case 'defaultSetup': return { title: 'Default Setup', keys: [['Confirm'], null, null, null, [back]] };
    default: return panelMenu(state, {...panel,menu:'measure'});
  }
}

function stepChoice(list, value, direction) {
  if (direction > 0) return list.find(item => item > value) ?? list.at(-1);
  return list.findLast(item => item < value) ?? list[0];
}

export function scopeDisplay(state, raw, fault, acquisition = {}) {
  const panel = state.scopePanel ?? { ...settings(), menu: 'measure', slot: 0, channel: 1 };
  const waveform = scopeWaveform(state, panel, fault ? null : raw);
  const timebase = state.timebase > 0 ? state.timebase : benchDefaults.timebase;
  const span = timebase * 10;
  let triggerTime = Object.hasOwn(acquisition, 'triggerTime') ? acquisition.triggerTime : scopeTrigger(waveform, panel.trigger, span);
  const window = scopeWindow(waveform, span, panel.hPos * timebase, triggerTime);
  // Apply a single acquisition's gains *after* choosing the visible samples.
  // This preserves trigger/clip decisions and common-mode cancellation on CH1−CH2.
  let voltageGain = 1;
  if (acquisition.gains && window.time.length) {
    const { time, voltage } = acquisition.gains;
    const scaleTime = at => window.start + (at - window.start) * time;
    window.time = window.time.map(scaleTime);
    if (triggerTime !== null) triggerTime = scaleTime(triggerTime);
    const wouldClip = voltage > 1 && window.channels.some(ch => ch && !ch.clipped &&
      ch.values?.some(value => Math.abs(value * voltage / ch.scale + ch.position) > 4));
    if (!wouldClip) {
      voltageGain = voltage;
      for (const channel of window.channels) {
        if (channel?.values) channel.values = channel.values.map(value => value * voltage);
      }
    }
  }
  const metrics = window.channels.map(channel => channel?.values && !channel.clipped && channel.coupling !== 'GND'
    ? scopeMetrics(window.time, channel.values) : null);
  // Use the same whole periods as Measure, excluding the DC component.
  const acRms = metrics.map(m => m?.Period ? Math.sqrt(Math.max(0, m.Vrms ** 2 - m.Vavg ** 2)) : null);
  const sampleInterval = window.time.length > 1 ? (window.time.at(-1) - window.time[0]) / (window.time.length - 1) : 0;
  const slots = panel.slots.map((slot, index) => {
    const { type, source1, source2 } = slot;
    const value = measureScope(type, metrics[source1 - 1], metrics[source2 - 1], sampleInterval);
    return { ...slot, index, label: labels[type] ?? type, dualSource: twoSources(type), value,
      valid: Number.isFinite(value), visible: panel.menu === 'measure', ...formatScopeValue(type, value, !!acquisition.gains) };
  });
  const { cursor, trigger } = panel;
  const cursorChannel = window.channels[cursor.source - 1];
  const divisions = cursor.mode === 'Time' ? cursor.time : cursor.voltage;
  const cursorScale = cursor.mode === 'Time' ? timebase : cursorChannel?.scale;
  const delta = cursorScale ? Math.abs(divisions[1] - divisions[0]) * cursorScale : null;
  const readings = window.time.map(at => at - window.start);
  const channels = window.channels;
  return { ...window, slots, fault, timebase, menu: panelMenu(state, panel),
    status: acquisition.status ?? (state.scopeRunning === false ? 'STOP' : triggerTime === null ? 'Auto' : 'Trig’d'),
    trigger: { ...trigger, x: triggerTime === null ? null : (triggerTime - window.start) / span,
      y: channels[trigger.source - 1] ? trigger.level / channels[trigger.source - 1].scale + channels[trigger.source - 1].position : null },
    cursor: { mode: cursor.mode, source: cursor.source, target: cursor.target, divisions, delta,
      text: formatScopeValue(cursor.mode === 'Time' ? 'Delay' : 'Voltage', delta).text },
    reading: { time: readings, ch1: channels[0]?.values ?? null, ch2: channels[1]?.values ?? null, acRms, voltageGain,
      vpp1: metrics[0]?.Vpp ?? null, vpp2: metrics[1]?.Vpp ?? null,
      frequency: metrics[0]?.Frequency ?? null, period: metrics[0]?.Period ?? null, vrms1: metrics[0]?.Vrms ?? null },
  };
}

function copyCapture(raw, fault) {
  if (fault || !raw?.time?.length) return { raw: null, fault: fault || null };
  const toArray = values => values?.length ? Array.from(values) : null;
  return { raw: { time: toArray(raw.time), ch1: toArray(raw.ch1), ch2: toArray(raw.ch2) }, fault: null };
}

/** Owns live/held acquisition. The supplied bench state remains compatible with existing guide snapshots. */
export function createScopePanel(state, sampleGains = () => null) {
  hydrate(state);
  let latest = { raw: null, fault: null };
  let held = latest;
  let armed = false;
  let status = 'Auto';
  let triggerTime = null;
  let gains = null;

  function acquire(forced = false, fresh = false) {
    const panel = state.scopePanel;
    if (latest.fault && !forced) {
      held = copyCapture(null, latest.fault);
      triggerTime = null;
      status = armed ? 'Ready' : 'Wait';
      return;
    }
    const waveform = scopeWaveform(state, panel, latest.raw);
    const crossing = forced ? null : scopeTrigger(waveform, panel.trigger, state.timebase * 10);
    if (!forced && crossing === null && (armed || panel.trigger.mode === 'Normal')) {
      status = armed ? 'Ready' : 'Wait';
      return;
    }
    held = copyCapture(latest.raw, latest.fault);
    if (fresh || forced || armed) gains = sampleGains();
    triggerTime = crossing;
    status = forced ? 'Force' : crossing === null ? 'Auto' : 'Trig’d';
    if (armed) {
      armed = false;
      state.scopeRunning = false;
    }
  }

  function update(rawScope, fault, fresh = true) {
    latest = { raw: rawScope, fault: fault || null };
    if (state.scopeRunning) armed = false;
    if (state.scopeRunning || armed) acquire(false, fresh);
  }

  function autoset() {
    const panel = state.scopePanel;
    const waveform = scopeWaveform(state, panel, latest.raw);
    let reference;
    for (const channel of waveform.channels) {
      if (!channel?.values || channel.coupling === 'GND') continue;
      const metrics = scopeMetrics(waveform.time, channel.values);
      const needed = Math.max((metrics.Vmax - metrics.Vmin) / (channel.probe * 6), scales[0]);
      const scale = scales.find(item => item >= needed) ?? scales.at(-1);
      state[`scale${channel.id}`] = scale;
      state[`pos${channel.id}`] = -(metrics.Vmax + metrics.Vmin) / (2 * scale * channel.probe);
      if (!reference && metrics.Period) reference = { channel, metrics };
    }
    if (reference) {
      const { channel, metrics } = reference;
      const ideal = metrics.Period / 4;
      state.timebase = timebases.reduce((old, time) => Math.abs(Math.log(time / ideal)) < Math.abs(Math.log(old / ideal)) ? time : old);
      panel.trigger.source = channel.id;
      panel.trigger.level = (metrics.Vmax + metrics.Vmin) / 2;
    }
    panel.hPos = 0;
    panel.trigger.mode = 'Auto';
    armed = false;
    state.scopeRunning = true;
    acquire();
  }

  function recallSetup(saved) {
    Object.assign(state, saved.bench);
    Object.assign(state.scopePanel, settings(saved.panel));
    state.scopeRunning = true;
    armed = false;
    acquire();
  }

  function softKey(index, panel) {
    const slot = panel.slots[panel.slot];
    const channel = panel.channels[panel.channel - 1];
    const { trigger, cursor } = panel;
    const menu = panelMenu(state, panel);
    if (!menu.keys[index]) return false;
    if (panel.menu === 'measure') {
      panel.slot = index;
      panel.menu = 'measureSlot';
    } else if (index === 4) {
      panel.menu = { measureList: 'measureSlot', defaultSetup: 'saveRecall' }[panel.menu] ?? 'measure';
    } else if (panel.menu === 'measureSlot') {
      if (index < 2) slot[`source${index + 1}`] = 3 - slot[`source${index + 1}`];
      else panel.menu = 'measureList';
    } else if (panel.menu === 'measureList') {
      panel.menu = 'measureSlot';
    } else if (panel.menu === 'channel') {
      if (index === 0) channel.coupling = cycle(couplings, channel.coupling);
      if (index === 1) channel.probe = cycle(probes, channel.probe);
      if (index === 2) channel.invert = !channel.invert;
      if (index === 3) state[`ch${panel.channel}On`] = !state[`ch${panel.channel}On`];
    } else if (panel.menu === 'trigger') {
      if (index === 0) trigger.source = 3 - trigger.source;
      if (index === 1) trigger.slope = cycle(['Rising', 'Falling'], trigger.slope);
      if (index === 2) trigger.mode = cycle(['Auto', 'Normal'], trigger.mode);
      if (index === 3) trigger.level = 0;
    } else if (panel.menu === 'cursor') {
      if (index === 0) cursor.mode = cycle(['Off', 'Time', 'Voltage'], cursor.mode);
      if (index === 1) cursor.source = 3 - cursor.source;
      if (index === 2) cursor.target = cycle(['A', 'B', 'Both'], cursor.target);
      if (index === 3) Object.assign(cursor, { time: [-2, 2], voltage: [-1, 1] });
    } else if (panel.menu === 'horizontal') {
      if (index === 0) panel.menu = 'measure';
      if (index === 1) panel.hPos = 0;
    } else if (panel.menu === 'saveRecall') {
      if (index === 0) panel.menu = 'defaultSetup';
      if (index === 1) panel.savedSetup = { bench: Object.fromEntries(Object.keys(benchDefaults).map(key => [key, state[key]])), panel: settings(panel) };
      if (index === 2) recallSetup(panel.savedSetup);
    } else if (panel.menu === 'defaultSetup') {
      recallSetup({ bench: factorySettings, panel: {} });
      panel.menu = 'measure';
    }
    return true;
  }

  function handleAction(key, direction = 1) {
    const panel = state.scopePanel;
    const step = Math.sign(direction);
    if (!step) return false;
    const menuKey = { scopeMeasure: 'measure', scopeCursor: 'cursor', scopeSaveRecall: 'saveRecall',
      scopeTrigMenu: 'trigger', scopeHMenu: 'horizontal' }[key];
    // Measure is the resting page. Closing a setup menu must leave working soft keys.
    if (menuKey) {
      if (key === 'scopeMeasure') panel.measureOpened = true;
      panel.menu = panel.menu === menuKey ? 'measure' : menuKey;
    } else if (softKeys.includes(key)) {
      if (!softKey(softKeys.indexOf(key), panel)) return false;
    } else if (key === 'ch1' || key === 'ch2') {
      const channel = Number(key.at(-1));
      if (panel.menu === 'channel' && panel.channel === channel && state[`${key}On`]) {
        state[`${key}On`] = false;
        panel.menu = 'measure';
      } else {
        panel.channel = channel;
        panel.menu = 'channel';
        state[`${key}On`] = true;
      }
    } else if (key === 'scopeVariable') {
      if (panel.menu === 'measureList' || panel.menu === 'measureSlot') {
        const slot = panel.slots[panel.slot];
        const current = SCOPE_MEASURE_TYPES.indexOf(slot.type);
        slot.type = SCOPE_MEASURE_TYPES[clamp(current + step, 0, SCOPE_MEASURE_TYPES.length - 1)];
      } else if (panel.menu === 'cursor' && panel.cursor.mode !== 'Off') {
        const { cursor } = panel;
        const dimension = cursor.mode.toLowerCase();
        const limit = dimension === 'time' ? 5 : 4;
        const positions = cursor[dimension];
        if (cursor.target === 'Both') {
          const delta = clamp(step * .1, -limit - Math.min(...positions), limit - Math.max(...positions));
          cursor[dimension] = positions.map(value => value + delta);
        } else {
          const index = cursor.target === 'A' ? 0 : 1;
          positions[index] = clamp(positions[index] + step * .1, -limit, limit);
        }
      } else return false;
    } else if (key === 'scopeHPos') panel.hPos = clamp(panel.hPos + .2 * step, -50, 50);
    else if (key === 'scopeTrigLevel') {
      const ch = panel.trigger.source;
      panel.trigger.level += step * state[`scale${ch}`] * panel.channels[ch - 1].probe / 10;
    } else if (key === 'scale1' || key === 'scale2') state[key] = stepChoice(scales, state[key], step);
    else if (key === 'timebase') state[key] = stepChoice(timebases, state[key], step);
    else if (key === 'pos1' || key === 'pos2') state[key] = clamp(state[key] + .25 * step, -4, 4);
    else if (key === 'auto') { autoset(); return true; }
    else if (key === 'force') { acquire(true); return true; }
    else if (key === 'single') {
      state.scopeRunning = false;
      armed = true;
      status = 'Ready';
      return true;
    } else if (key === 'run') {
      state.scopeRunning = !state.scopeRunning;
      armed = false;
    } else return false;
    // Running equipment can respond to a changed setup between solver updates.
    if (state.scopeRunning) acquire(false, key === 'run');
    return true;
  }

  function display() {
    return scopeDisplay(state, held.raw, held.fault, { triggerTime, gains, status: armed || state.scopeRunning ? status : 'STOP' });
  }

  return {
    action: handleAction, update, display,
    // Tooltips use the same menu as the LCD, without resampling the waveform.
    softKeyLabel(index) {
      const panel = state.scopePanel;
      const row = panelMenu(state, panel).keys[index];
      const prefix = 'F' + (index + 1) + ' · ';
      if (!row) return prefix + '当前菜单未分配';
      if (panel.menu === 'measure') return prefix + '设置 ' + row.join(' · ');
      if (index === 4) return prefix + (panel.menu === 'measureList' || panel.menu === 'defaultSetup' ? '返回上一级' : '返回测量读数');
      if (index === 2 && panel.menu === 'measureSlot') return prefix + '展开测量列表 · 转动 VARIABLE 选择';
      if (panel.menu === 'measureList') return prefix + '收起测量列表';
      return prefix + row.join(' · ');
    },
    reading: () => display().reading,
    visibleReading(type, source1 = 1, source2 = 2) {
      const id = typeId(type);
      return display().slots.find(slot => slot.visible && slot.type === id && slot.source1 === channelId(source1) &&
        (!twoSources(id) || slot.source2 === channelId(source2)) && slot.valid) ?? null;
    },
    snapshot: () => ({ heldScope: copyCapture(held.raw, held.fault).raw, fault: held.fault, triggerTime, gains, status, armed }),
    restore(saved) {
      hydrate(state);
      held = copyCapture(saved?.heldScope, saved?.fault);
      latest = held;
      triggerTime = finite(saved?.triggerTime, null);
      gains = saved?.gains ?? null;
      status = saved?.status ?? 'Auto';
      armed = saved?.armed === true && !state.scopeRunning;
    },
  };
}
