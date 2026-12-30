export const generatorWaveforms = ['sine', 'square', 'ramp', 'pulse'];
export const GENERATOR_RESISTANCE = 50;

const frequencyUnits = { Hz: 1, kHz: 1e3, MHz: 1e6 };
const amplitudeUnits = ['Vpp', 'Vrms', 'dBm'];
const selections = { genFreq: 'frequency', vpp: 'vpp', genOffset: 'genOffset', genDuty: 'genDuty' };
const unitKeys = ['genUnit', 'genKiloRms', 'genMegaDbm'];
const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
const numberOr = (value, fallback) => value != null && Number.isFinite(Number(value)) ? Number(value) : fallback;
const waveform = state => generatorWaveforms.includes(state.waveform) ? state.waveform : 'sine';
const load = state => state.genLoad === '50Ω' ? '50Ω' : 'High-Z';
const loadScale = state => load(state) === '50Ω' ? .5 : 1;

function dutyLimits(wave, frequency) {
  if (wave === 'ramp') return [0, 100];
  return frequency > 1e5 ? [20, 80] : [1, 99];
}

function dutyPercent(state) {
  const wave = waveform(state);
  const initial = { square: 50, ramp: 100, pulse: 25 }[wave];
  return initial === undefined ? null : clamp(numberOr(state.genDuty, initial), ...dutyLimits(wave, state.frequency));
}

export function generatorSource(state) {
  const wave = waveform(state);
  const freq = numberOr(state.frequency, 1000);
  const amp = numberOr(state.vpp, 1) / 2;
  const offset = numberOr(state.genOffset, 0);
  const duty = dutyPercent(state) / 100;
  const switched = wave === 'square' || wave === 'pulse';
  let timing;
  let mean = 0;
  const edge = .0001;
  if (switched) {
    timing = { initial: 1, delay: duty - edge / 2, rise: edge, hold: 1 - duty - edge, fall: edge };
    mean = 2 * duty - 1;
  } else if (wave === 'ramp') {
    const rise = clamp(duty, edge, 1 - edge);
    timing = { initial: -1, delay: 0, rise, hold: 0, fall: 1 - rise };
  }
  return { wave, freq, amp, offset, dc: offset + amp * mean, timing };
}

// Phase is in cycles. The piecewise segments match the ngspice PULSE source.
export function generatorShape(source, phase) {
  const { timing } = source;
  if (!timing) return Math.sin(2 * Math.PI * phase);
  const { initial, delay, rise, hold, fall } = timing;
  const cycle = phase - Math.floor(phase);
  let elapsed = cycle - delay;
  if (elapsed < 0) return initial;
  if (elapsed < rise) return initial * (1 - 2 * elapsed / rise);
  elapsed -= rise;
  if (elapsed < hold) return -initial;
  elapsed -= hold;
  return initial * (2 * Math.min(elapsed / fall, 1) - 1);
}

export function generatorRmsFactor(source) {
  if (source.wave === 'sine') return 1 / Math.SQRT2;
  if (source.wave === 'ramp') return 1 / Math.sqrt(3);
  const edge = source.timing.rise;
  const duty = source.timing.delay + edge / 2;
  return Math.sqrt(4 * duty * (1 - duty) - 4 * edge / 3);
}

// At 64 samples a 1% pulse can fall entirely between consecutive samples.
export const generatorSamplesPerPeriod = (elements, base = 64) =>
  elements.some(element => element.timing) ? Math.max(base, 256) : base;

function amplitudeUnit(state) {
  const unit = state.genAmplitudeUnit;
  return amplitudeUnits.includes(unit) && (unit !== 'dBm' || load(state) === '50Ω') ? unit : 'Vpp';
}

export function generatorReadout(state, { selected = 'frequency', entry = '', digit = null, shift = false } = {}) {
  const source = generatorSource(state);
  const scale = loadScale(state);
  const freqUnit = Object.hasOwn(frequencyUnits, state.genFrequencyUnit) ? state.genFrequencyUnit : 'Hz';
  const ampUnit = amplitudeUnit(state);
  const rms = source.amp * generatorRmsFactor(source) * scale;
  const amplitudes = { Vpp: 2 * source.amp * scale, Vrms: rms, dBm: 10 * Math.log10(rms ** 2 / GENERATOR_RESISTANCE / .001) };
  const fields = {
    frequency: { value: (source.freq / frequencyUnits[freqUnit]).toFixed({ Hz: 1, kHz: 4, MHz: 7 }[freqUnit]), unit: freqUnit },
    vpp: { value: amplitudes[ampUnit].toFixed(ampUnit === 'dBm' ? 2 : 3), unit: ampUnit },
    genOffset: { value: (source.offset * scale).toFixed(3), unit: 'V' },
    genDuty: { value: dutyPercent(state)?.toFixed(1) ?? '—', unit: '%' }
  };
  return { selected, entry, digit, shift, fields, load: load(state), on: Boolean(state.genOn), source };
}

export function createGeneratorPanel(state, { frequencyLimits = [.1, 5e6, 100] } = {}) {
  let selected = 'frequency';
  let entry = '';
  let digit = null;
  let shift = false;
  const snapshot = () => ({ selected, entry, digit, shift });
  const view = () => generatorReadout(state, snapshot());
  const select = key => { selected = key; entry = ''; digit = null; };
  const supportsDuty = () => dutyPercent(state) !== null;

  function setPhysical(key, value) {
    if (!Number.isFinite(value)) return false;
    switch (key) {
      case 'frequency': {
        const [min, max] = frequencyLimits;
        state.frequency = clamp(value, min, Math.min(max, waveform(state) === 'ramp' ? 1e6 : 5e6));
        break;
      }
      case 'vpp': {
        const available = 2 * (10 - Math.min(9.999, Math.abs(numberOr(state.genOffset, 0))));
        state.vpp = clamp(value, .002, available);
        break;
      }
      case 'genOffset': {
        const available = Math.max(0, 10 - numberOr(state.vpp, 1) / 2);
        state.genOffset = clamp(value, -available, available);
        break;
      }
      case 'genDuty':
        if (!supportsDuty()) return false;
        state.genDuty = clamp(value, ...dutyLimits(waveform(state), state.frequency));
        break;
      default:
        return false;
    }
    return true;
  }

  function unitsFor(key) {
    if (key === 'genEnter') return view().fields[selected].unit;
    const index = unitKeys.indexOf(key);
    if (selected === 'frequency') return Object.keys(frequencyUnits)[index];
    if (selected === 'vpp') return amplitudeUnits[index];
    if (selected === 'genOffset' && key === 'genUnit') return 'V';
    if (selected === 'genDuty' && key === 'genPercent') return '%';
  }

  function apply(value, unit) {
    if (!unit || !Number.isFinite(value) || (unit === 'dBm' && load(state) === 'High-Z')) return false;
    const scale = loadScale(state);
    if (selected === 'frequency') {
      if (!setPhysical(selected, value * frequencyUnits[unit])) return false;
      state.genFrequencyUnit = unit;
    } else if (selected === 'vpp') {
      const rms = unit === 'dBm' ? Math.sqrt(.001 * GENERATOR_RESISTANCE * 10 ** (value / 10)) : value;
      const vpp = unit === 'Vpp' ? value : 2 * rms / generatorRmsFactor(generatorSource(state));
      if (!setPhysical(selected, vpp / scale)) return false;
      state.genAmplitudeUnit = unit;
    } else if (!setPhysical(selected, selected === 'genOffset' ? value / scale : value)) {
      return false;
    }
    return true;
  }

  function action(key) {
    const character = /^digit([0-9.\-])$/.exec(key)?.[1];
    const isUnit = unitKeys.includes(key) || key === 'genEnter' || key === 'genPercent';
    if (!character && !isUnit && !Object.hasOwn(selections, key) &&
        !['genShift', 'genOn', 'waveform', 'genLeft', 'genRight'].includes(key)) return false;
    if (key === 'genShift') {
      shift = !shift;
      return true;
    }
    const shifted = shift;
    shift = false;
    if (key === 'genOn') {
      if (shifted) {
        state.genLoad = load(state) === 'High-Z' ? '50Ω' : 'High-Z';
        if (state.genLoad === 'High-Z' && state.genAmplitudeUnit === 'dBm') state.genAmplitudeUnit = 'Vpp';
        select(selected);
      } else {
        state.genOn = !state.genOn;
      }
    } else if (key === 'waveform') {
      state.waveform = generatorWaveforms[(generatorWaveforms.indexOf(waveform(state)) + 1) % generatorWaveforms.length];
      if (waveform(state) === 'ramp' && state.frequency > 1e6) setPhysical('frequency', state.frequency);
      select(selected === 'genDuty' && !supportsDuty() ? 'frequency' : selected);
    } else if (Object.hasOwn(selections, key)) {
      if (key !== 'genDuty' || supportsDuty()) select(selections[key]);
    } else if (character) {
      if (character === '-') entry = entry.startsWith('-') ? entry.slice(1) : '-' + entry;
      else if (entry.length < 10 && (character !== '.' || !entry.includes('.'))) entry += character;
    } else if (isUnit) {
      if (/^-?(?:\d+\.?\d*|\.\d+)$/.test(entry) && apply(Number(entry), unitsFor(key))) {
        entry = '';
        digit = null;
      }
    } else if (!entry) {
      const [integer, fraction = ''] = view().fields[selected].value.replace('-', '').split('.');
      digit = clamp((digit ?? 0) + (key === 'genLeft' ? 1 : -1), -fraction.length, integer.length - 1);
    }
    return true;
  }

  function turn(direction) {
    if (!direction) return false;
    shift = false;
    const field = view().fields[selected];
    const baseStep = { frequency: frequencyLimits[2] / frequencyUnits[field.unit],
      vpp: field.unit === 'dBm' ? .1 : .01, genOffset: .01, genDuty: .1 }[selected];
    const step = digit === null ? baseStep : 10 ** digit;
    if (!apply(Number(field.value) + Math.sign(direction) * step, field.unit)) return false;
    entry = '';
    return true;
  }

  function setForGuide(key, value) {
    if (key === 'waveform' && generatorWaveforms.includes(value)) {
      state.waveform = value;
      if (selected === 'genDuty' && !supportsDuty()) select('frequency');
      return true;
    }
    if (key === 'genOn') { state.genOn = Boolean(value); return true; }
    if (!setPhysical(key, value)) return false;
    select(key);
    return true;
  }

  function restore(saved) {
    ({ selected = 'frequency', entry = '', digit = null, shift = false } = saved ?? {});
  }

  return { action, turn, view, snapshot, restore, setForGuide };
}
