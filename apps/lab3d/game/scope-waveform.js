function validTime(time) {
  return time?.length >= 2 && time.every((value, i) => Number.isFinite(value) && (i === 0 || value > time[i - 1]));
}

// Integrate the piecewise linear acquisition, including partial edge intervals.
function moments(time, values, start = time[0], end = time.at(-1)) {
  let sum = 0;
  let squares = 0;
  for (let i = 1; i < time.length; i++) {
    const left = Math.max(time[i - 1], start);
    const right = Math.min(time[i], end);
    if (right <= left) continue;
    const slope = (values[i] - values[i - 1]) / (time[i] - time[i - 1]);
    const a = values[i - 1] + slope * (left - time[i - 1]);
    const b = values[i - 1] + slope * (right - time[i - 1]);
    sum += (right - left) * (a + b) / 2;
    squares += (right - left) * (a * a + a * b + b * b) / 3;
  }
  return { Vavg: sum / (end - start), Vrms: Math.sqrt(squares / (end - start)) };
}

export function scopeWaveform(state, panel, raw) {
  const time = validTime(raw?.time) ? Array.from(raw.time) : [];
  const channels = panel.channels.map(({ coupling, probe, invert }, index) => {
    const id = index + 1;
    if (state[`ch${id}On`] === false) return null;
    const rawValues = raw?.[`ch${id}`];
    const scale = (state[`scale${id}`] > 0 ? state[`scale${id}`] : 1) * probe;
    const position = state[`pos${id}`] || 0;
    let values = null;
    if (time.length && rawValues?.length === time.length && rawValues.every(Number.isFinite)) {
      const offset = coupling === 'AC' ? moments(time, rawValues).Vavg : 0;
      const gain = (invert ? -1 : 1) * probe;
      values = Array.from(rawValues, value => (value - offset) * gain);
    }
    if (time.length && coupling === 'GND') values = Array(time.length).fill(0);
    return { id, values, coupling, probe, invert, scale, position };
  });
  return { time, channels };
}

function crossings(time, values, level) {
  const rising = [], falling = [];
  let previous = -1;
  for (let i = 0; i < values.length; i++) {
    if (values[i] === level) continue;
    if (previous >= 0 && (values[previous] < level) !== (values[i] < level)) {
      const first = previous + 1;
      const at = time[previous] + (time[first] - time[previous]) * (level - values[previous]) / (values[first] - values[previous]);
      (values[i] > level ? rising : falling).push(at);
    }
    previous = i;
  }
  return { rising, falling };
}

export function scopeTrigger({ time, channels }, trigger, span) {
  const channel = channels[trigger.source - 1];
  if (!channel?.values || channel.coupling === 'GND') return null;
  const edges = crossings(time, channel.values, trigger.level)[trigger.slope.toLowerCase()];
  const middle = span >= time.at(-1) - time[0] ? (time[0] + time.at(-1)) / 2 : time[0] + span / 2;
  return edges.reduce((nearest, edge) => nearest === null || Math.abs(edge - middle) < Math.abs(nearest - middle) ? edge : nearest, null);
}

export function scopeWindow(waveform, span, offset, triggerTime) {
  const { time, channels } = waveform;
  const first = time[0] ?? 0;
  const end = time.at(-1) ?? first;
  const origin = triggerTime === null || end - first <= span ? first : Math.max(first, Math.min(end - span, triggerTime - span / 2));
  const start = origin + offset;
  const stop = start + span;
  const left = Math.max(start, first);
  const right = Math.min(stop, end);
  const sampleTimes = right > left ? [left, ...time.filter(value => value > left && value < right), right] : [];
  const sample = (values, edges) => {
    let index = 1;
    return edges.map(at => {
      while (time[index] < at) index++;
      const weight = (at - time[index - 1]) / (time[index] - time[index - 1]);
      return values[index - 1] + (values[index] - values[index - 1]) * weight;
    });
  };
  return { start, span, time: sampleTimes, channels: channels.map(channel => {
    if (!channel) return null;
    const values = channel.values && sampleTimes.length ? sample(channel.values, sampleTimes) : null;
    const clipped = values?.some(value => {
      const divisions = value / channel.scale + channel.position;
      return Math.abs(divisions) > 4 + 16 * Number.EPSILON;
    }) ?? false;
    return { ...channel, values, clipped };
  }) };
}

const average = values => values.length ? values.reduce((sum, value) => sum + value, 0) / values.length : null;

function pulseWidths(starts, ends) {
  const result = [];
  let j = 0;
  for (const start of starts) {
    while (j < ends.length && ends[j] <= start) j++;
    if (j < ends.length) result.push(ends[j++] - start);
  }
  return result;
}

function transitionTimes(starts, middles, ends) {
  const widths = [];
  for (const [i, middle] of middles.entries()) {
    const from = starts.findLast(at => at < middle);
    const to = ends.find(at => at > middle);
    if (from !== undefined && to !== undefined && (i === 0 || from > middles[i - 1]) &&
      (i === middles.length - 1 || to < middles[i + 1])) widths.push(to - from);
  }
  return average(widths);
}

export function scopeMetrics(time, values) {
  let Vmin = Infinity, Vmax = -Infinity;
  for (const value of values) {
    Vmin = Math.min(Vmin, value);
    Vmax = Math.max(Vmax, value);
  }
  const Vpp = Vmax - Vmin;
  if (Vpp <= Math.max(1e-12, 32 * Number.EPSILON * Math.max(Math.abs(Vmax), Math.abs(Vmin)))) {
    return { Vpp, Vmax, Vmin, ...moments(time, values) };
  }
  const middle = crossings(time, values, Vmin + Vpp / 2);
  const { rising, falling } = middle;
  const cycles = rising.length >= falling.length ? rising : falling;
  const Period = cycles.length > 1 ? (cycles.at(-1) - cycles[0]) / (cycles.length - 1) : null;
  const levels10 = crossings(time, values, Vmin + Vpp * .1);
  const levels90 = crossings(time, values, Vmin + Vpp * .9);
  const positive = pulseWidths(rising, falling);
  const negative = pulseWidths(falling, rising);
  const dutyCycles = [];
  let fallIndex = 0;
  for (let i = 1; i < rising.length; i++) {
    while (fallIndex < falling.length && falling[fallIndex] <= rising[i - 1]) fallIndex++;
    if (falling[fallIndex] < rising[i]) dutyCycles.push(100 * (falling[fallIndex] - rising[i - 1]) / (rising[i] - rising[i - 1]));
  }
  if (!dutyCycles.length) {
    let riseIndex = 0;
    for (let i = 1; i < falling.length; i++) {
      while (riseIndex < rising.length && rising[riseIndex] <= falling[i - 1]) riseIndex++;
      if (rising[riseIndex] < falling[i]) dutyCycles.push(100 * (falling[i] - rising[riseIndex]) / (falling[i] - falling[i - 1]));
    }
  }
  return { Vpp, Vmax, Vmin, ...(Period ? moments(time, values, cycles[0], cycles.at(-1)) : moments(time, values)),
    Period, Frequency: Period ? 1 / Period : null, Duty: average(dutyCycles),
    Rise: transitionTimes(levels10.rising, rising, levels90.rising),
    Fall: transitionTimes(levels90.falling, falling, levels10.falling),
    PositiveWidth: average(positive), NegativeWidth: average(negative), rising, falling };
}

export function measureScope(type, first, second, sampleInterval) {
  if (type !== 'Phase' && type !== 'Delay') return first?.[type] ?? null;
  if (!first?.Period || !second?.Period || Math.abs(first.Period - second.Period) > Math.min(first.Period * .05, 2 * sampleInterval)) return null;
  const edges = first.rising.length && second.rising.length ? 'rising' : 'falling';
  if (!first[edges].length || !second[edges].length) return null;
  const period = (first.Period + second.Period) / 2;
  const offset = second[edges][0] - first[edges][0];
  const delay = offset - Math.round(offset / period) * period;
  return type === 'Phase' ? 360 * delay / period : delay;
}

const units = {
  Vpp: 'V', Vavg: 'V', Vrms: 'V', Vmax: 'V', Vmin: 'V', Voltage: 'V',
  Frequency: 'Hz', Period: 's', Rise: 's', Fall: 's', PositiveWidth: 's', NegativeWidth: 's', Delay: 's',
  Duty: '%', Phase: '°',
};

export function formatScopeValue(type, value, sampled = false) {
  if (!Number.isFinite(value)) return { text: '—', displayValue: null, resolution: null };
  const unit = units[type];
  // Keep readings around 1 kHz / 1 ms in Hz / µs as the last digit moves.
  const magnitude = Math.abs(value) / (sampled ? 1.005 : 1);
  let prefix = '', factor = 1;
  if (unit === 'Hz' && magnitude >= 1e3) [prefix, factor] = magnitude >= 1e6 ? ['M', 1e6] : ['k', 1e3];
  if ((unit === 's' || unit === 'V') && magnitude !== 0 && magnitude < 1) {
    [prefix, factor] = magnitude >= 1e-3 ? ['m', 1e-3] : magnitude >= 1e-6 ? ['µ', 1e-6] : ['n', 1e-9];
  }
  const scaled = value / factor;
  const decimals = scaled === 0 ? 0 : Math.max(0, Math.min(3, 3 - Math.floor(Math.log10(magnitude / factor))));
  const digits = Number(scaled.toFixed(decimals));
  return { text: `${digits.toFixed(decimals)} ${prefix}${unit}`, displayValue: digits * factor, resolution: factor * 10 ** -decimals };
}
