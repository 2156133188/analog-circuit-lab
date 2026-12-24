import * as THREE from 'three';
import type { BenchState, CourseId, DeviceId, DmmSettings } from '../types';
import type { PropControl } from '../scene/propsStage';
import { getBench, updateBench } from '../state/save';

type Apply = (bench: BenchState, delta: number) => void;
interface PanelControl { apply: Apply; dial?: boolean; label: string }
const waves = ['sine', 'square', 'triangle', 'ramp', 'pulse'] as const;
const meterModes = ['off', 'dcV', 'acV', 'ohm', 'diode', 'hz'] as const;
const meterRanges = [0.003, 0.01, 0.03, 0.1, 0.3, 1, 3, 10];
const clamp = THREE.MathUtils.clamp;
function next<T>(values: readonly T[], value: T, direction = 1): T {
  return values[(values.indexOf(value) + direction + values.length) % values.length];
}

export class ControlsController {
  private drag: { control: PanelControl; y: number; pointer: number } | null = null;
  private numericEntry: string | null = null;
  private afgParameter: 'freqHz' | 'ampVpp' = 'freqHz';

  constructor(private courseId: CourseId, private dom: HTMLElement) {
    dom.addEventListener('pointermove', this.move);
    dom.addEventListener('pointerup', this.release);
    dom.addEventListener('pointercancel', this.release);
  }

  setCourse(id: CourseId): void {
    this.courseId = id;
    this.drag = null;
    this.numericEntry = null;
    this.afgParameter = 'freqHz';
  }

  getEntry(): { value: string | null; parameter: 'freqHz' | 'ampVpp' } {
    return { value: this.numericEntry, parameter: this.afgParameter };
  }

  mount(device: DeviceId, parent: THREE.Object3D, entries: Record<string, PropControl>): void {
    for (const [id, spec] of Object.entries(entries)) {
      const control = this.bind(device, id, spec.label);
      if (!control) continue;
      const hit = new THREE.Mesh(
        new THREE.SphereGeometry(device === 'dmm' ? (id === 'dmmMode' ? 1.3 : 0.55) : (control.dial ? 0.007 : 0.005), 8, 6),
        new THREE.MeshBasicMaterial({ visible: false }),
      );
      hit.position.fromArray(spec.pos);
      hit.userData = { kind: 'control', control, label: control.label };
      parent.add(hit);
    }
  }

  private bind(device: DeviceId, id: string, label: string): PanelControl | null {
    const button = (apply: Apply): PanelControl => ({ label, apply });
    const dial = (apply: Apply): PanelControl => ({ label, apply, dial: true });
    if (device === 'trainer') {
      switch (id) {
        case 'POWER': return button((b) => { b.trainer.switches.power = b.trainer.switches.power !== true; });
        case 'CE.BIAS': return dial((b, d) => { b.trainer.rp1 = clamp((b.trainer.rp1 ?? 0.5) + d / 165, 0, 1); });
        case 'POT2': return dial((b, d) => { b.trainer.feedbackPosition = clamp((b.trainer.feedbackPosition ?? 0.5) + d / 165, 0, 1); });
        case 'DIFF.ZERO': return dial((b, d) => { b.trainer.balance = clamp((b.trainer.balance ?? 0) + d / 82, -1, 1); });
        case 'DIFF.TAIL': return button((b) => { b.trainer.switches.tail = b.trainer.switches.tail === 'current' ? 'resistor' : 'current'; });
        case 'DC.1': return dial((b, d) => { b.trainer.dc1 = clamp((b.trainer.dc1 ?? 0) + d / 30, -10, 10); });
        case 'DC.2': return dial((b, d) => { b.trainer.dc2 = clamp((b.trainer.dc2 ?? 0) + d / 30, -10, 10); });
        case 'POT.100K': return dial((b, d) => { b.trainer.nullPosition = clamp((b.trainer.nullPosition ?? 0.5) + d / 165, 0, 1); });
        case 'SW.FREE': return button((b) => { b.trainer.switches.freeSwitch = b.trainer.switches.freeSwitch !== true; });
        default: return null;
      }
    }
    if (device === 'afg') {
      if (id.startsWith('digit')) {
        return button(() => {
          const key = id.slice(5);
          const prior = this.numericEntry ?? '';
          if ((key === '.' && prior.includes('.')) || (key === '-' && prior.length) || prior.length >= 10) return;
          this.numericEntry = prior + key;
        });
      }
      switch (id) {
        case 'genFreq': return button(() => { this.afgParameter = 'freqHz'; this.numericEntry = null; });
        case 'vpp': return button(() => { this.afgParameter = 'ampVpp'; this.numericEntry = null; });
        case 'frequency': return dial((b, d) => {
          if (this.afgParameter === 'freqHz') b.afg.freqHz = clamp(Math.round(b.afg.freqHz + d * Math.max(1, b.afg.freqHz / 220)), 1, 5e6);
          else b.afg.ampVpp = clamp(b.afg.ampVpp + d / 100, 0, 20);
        });
        case 'genEnter': return button((b) => this.commitAfg(b, 1, false));
        case 'genUnit': return button((b) => this.commitAfg(b, 1, false));
        case 'genKiloRms': return button((b) => this.commitAfg(b, 1000, true));
        case 'genMegaDbm': return button((b) => { if (this.afgParameter === 'freqHz') this.commitAfg(b, 1e6, false); });
        case 'genLeft': return button(() => { this.numericEntry = this.numericEntry?.slice(0, -1) ?? null; });
        case 'waveform': return button((b) => { b.afg.wave = next(waves, b.afg.wave); });
        case 'genOn': return button((b) => { b.afg.output = !b.afg.output; });
      }
    }
    if (device === 'scope') {
      switch (id) {
        case 'scale1':
        case 'scale2': return dial((b, d) => {
          const ch = id === 'scale1' ? b.scope.ch1 : b.scope.ch2;
          ch.scaleVPerDiv = clamp(ch.scaleVPerDiv * Math.exp(d / 30), 0.002, 20);
        });
        case 'pos1':
        case 'pos2': return dial((b, d) => {
          const ch = id === 'pos1' ? b.scope.ch1 : b.scope.ch2;
          ch.positionDiv = clamp((ch.positionDiv ?? 0) + d / 18, -4, 4);
        });
        case 'timebase': return dial((b, d) => { b.scope.timebaseUsPerDiv = clamp(b.scope.timebaseUsPerDiv * Math.exp(d / 30), 0.02, 1e6); });
        case 'ch1':
        case 'ch2': return button((b) => { b.scope[id].enabled = !b.scope[id].enabled; });
        case 'auto': return button((b) => { b.scope.running = true; b.scope.triggerMode = 'AUTO'; });
        case 'run': return button((b) => { b.scope.running = !b.scope.running; });
        case 'single': return button((b) => { b.scope.triggerMode = 'SINGLE'; b.scope.running = true; });
        case 'force': return button((b) => { b.scope.running = true; });
      }
    }
    if (device === 'dmm' && id === 'dmmMode') {
      let movement = 0;
      return dial((b, d) => {
        movement += d;
        const steps = Math.trunc(movement / 16);
        movement -= steps * 16;
        b.dmm.mode = meterModes[clamp(meterModes.indexOf(b.dmm.mode as typeof meterModes[number]) + steps, 0, meterModes.length - 1)] as DmmSettings['mode'];
      });
    }
    if (device === 'millivolt' && id === 'range') {
      let movement = 0;
      return dial((b, d) => {
        movement += d;
        const steps = Math.trunc(movement / 16);
        if (!steps) return;
        movement -= steps * 16;
        const i = meterRanges.indexOf(b.millivolt.rangeV);
        b.millivolt.rangeV = meterRanges[clamp(i + steps, 0, meterRanges.length - 1)];
      });
    }
    if (device === 'psu') {
      const rail = id === 'negativeVoltage' || id === 'negOn' ? 'neg' : 'pos';
      if (id === 'psuOn' || id === 'negOn') return button((b) => { b.psu[rail].enabled = !b.psu[rail].enabled; });
      if (id === 'voltage' || id === 'negativeVoltage') return dial((b, d) => {
        b.psu[rail].voltage = (rail === 'neg' ? -1 : 1) * clamp(Math.abs(b.psu[rail].voltage) + d / 20, 0, 30);
      });
    }
    return null;
  }

  private commitAfg(bench: BenchState, frequencyMultiplier: number, rms: boolean): void {
    const value = Number(this.numericEntry);
    if (!this.numericEntry || !Number.isFinite(value) || value <= 0) return;
    if (this.afgParameter === 'freqHz') bench.afg.freqHz = clamp(value * frequencyMultiplier, 1, 5e6);
    else {
      bench.afg.ampVpp = clamp(value * (rms ? 2 * Math.SQRT2 : 1), 0, 20);
      bench.afg.amplitudeUnit = rms ? 'Vrms' : 'Vpp';
    }
    this.numericEntry = null;
  }

  start(control: unknown, event: PointerEvent): boolean {
    const c = control as PanelControl;
    if (!c.dial) return false;
    this.drag = { control: c, y: event.clientY, pointer: event.pointerId };
    this.dom.setPointerCapture?.(event.pointerId);
    return true;
  }

  handleControl(control: unknown): void {
    const c = control as PanelControl;
    if (!c.dial) updateBench(this.courseId, (b) => c.apply(b, 0));
  }

  isDraggingControl(): boolean { return this.drag !== null; }

  private move = (event: PointerEvent): void => {
    const drag = this.drag;
    if (!drag || drag.pointer !== event.pointerId) return;
    const delta = drag.y - event.clientY;
    drag.y = event.clientY;
    if (delta) updateBench(this.courseId, (b) => drag.control.apply(b, delta));
  };

  private release = (): void => { this.drag = null; };

  dispose(): void {
    this.dom.removeEventListener('pointermove', this.move);
    this.dom.removeEventListener('pointerup', this.release);
    this.dom.removeEventListener('pointercancel', this.release);
    this.drag = null;
  }
}
