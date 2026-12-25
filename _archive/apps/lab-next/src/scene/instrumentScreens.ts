import * as THREE from 'three';
import type { BenchState, DeviceId } from '../types';
import type { ScopeTrace, SimOutput } from '../core/simClient';
import type { PropInstrument } from './propsStage';

interface Screen {
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
  texture: THREE.CanvasTexture;
  originals: Array<{ mesh: THREE.Mesh; material: THREE.Material | THREE.Material[] }>;
}
type AfgEntry = { value: string | null; parameter: 'freqHz' | 'ampVpp' };

export class InstrumentScreens {
  private displays = new Map<DeviceId, Screen>();
  private scopeFrame: SimOutput['scope'] | null = null;
  private needle: THREE.Object3D | null = null;
  private needleAngle = 0;

  mount(id: DeviceId, owner: THREE.Object3D, model: THREE.Object3D, display?: PropInstrument['display']): void {
    if (id === 'millivolt') {
      this.needle = model.getObjectByName('ins_ac_millivolt.control.needle') ?? null;
      this.needleAngle = this.needle?.rotation.z ?? 0;
      if (this.needle) this.needle.userData.dynamic = true;
      return;
    }
    const node = display?.node ? model.getObjectByName(display.node) : undefined;
    if (!node || (id !== 'scope' && id !== 'afg' && id !== 'dmm')) return;
    const canvas = document.createElement('canvas');
    canvas.width = 480;
    canvas.height = id === 'dmm' ? 120 : 320;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    const originals: Screen['originals'] = [];
    node.traverse((child) => {
      const mesh = child as THREE.Mesh;
      if (!mesh.isMesh || !mesh.geometry?.attributes?.uv) return;
      originals.push({ mesh, material: mesh.material });
      mesh.userData.dynamic = true;
      mesh.material = new THREE.MeshBasicMaterial({ map: texture, toneMapped: false, side: THREE.DoubleSide });
    });
    if (!originals.length) { texture.dispose(); return; }
    this.displays.set(id, { canvas, ctx, texture, originals });
    void owner;
    void display;
  }

  update(bench: BenchState, result: SimOutput | null, entry: AfgEntry): void {
    if (!result || bench.scope.running) this.scopeFrame = result?.scope ?? null;
    if (this.needle) this.needle.rotation.z = this.needleAngle - (result?.meter.needle01 ?? 0) * 1.35;
    for (const [id, screen] of this.displays) {
      const { ctx, canvas, texture } = screen;
      ctx.fillStyle = id === 'dmm' ? '#b1c2a1' : '#10202a';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      if (id === 'scope') this.drawScope(ctx, bench);
      else if (id === 'afg') this.drawAfg(ctx, bench, entry);
      else {
        const channel = result?.dmm;
        ctx.fillStyle = '#17251a';
        ctx.font = '56px monospace';
        ctx.textAlign = 'right';
        ctx.fillText(channel?.display ?? '----', 344, 78);
        ctx.font = '30px sans-serif';
        ctx.fillText(channel?.unit ?? '', 440, 77);
      }
      texture.needsUpdate = true;
    }
  }

  private drawAfg(ctx: CanvasRenderingContext2D, bench: BenchState, entry: AfgEntry): void {
    const { afg } = bench;
    ctx.fillStyle = afg.output ? '#a7f4a8' : '#a9bdc6';
    ctx.font = '23px sans-serif';
    ctx.fillText(`MAIN ${afg.output ? 'ON' : 'OFF'}    ${afg.wave.toUpperCase()}`, 22, 38);
    ctx.font = '34px monospace';
    ctx.fillText(`${afg.freqHz.toLocaleString('en-US')} Hz`, 22, 117);
    const rms = afg.amplitudeUnit === 'Vrms';
    ctx.fillText(`${(rms ? afg.ampVpp / (2 * Math.SQRT2) : afg.ampVpp).toFixed(3)} ${afg.amplitudeUnit}`, 22, 180);
    ctx.font = '23px monospace';
    ctx.fillText(`${entry.parameter === 'freqHz' ? 'FREQ' : 'AMPL'}: ${entry.value ?? ''}`, 22, 275);
  }

  private drawScope(ctx: CanvasRenderingContext2D, bench: BenchState): void {
    const left = 20, top = 36, width = 440, height = 240;
    ctx.strokeStyle = '#324b57';
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let i = 0; i <= 10; i++) {
      const x = left + i * width / 10;
      ctx.moveTo(x, top);
      ctx.lineTo(x, top + height);
    }
    for (let i = 0; i <= 8; i++) {
      const y = top + i * height / 8;
      ctx.moveTo(left, y);
      ctx.lineTo(left + width, y);
    }
    ctx.stroke();
    ctx.fillStyle = '#d4e4eb';
    ctx.font = '18px monospace';
    ctx.fillText(`${bench.scope.timebaseUsPerDiv.toPrecision(3)} μs/div  ${bench.scope.running ? 'RUN' : 'STOP'}`, left, 24);

    const span = bench.scope.timebaseUsPerDiv * 10 / 1e6;
    const draw = (trace: ScopeTrace | undefined, id: 'ch1' | 'ch2', color: string, offset: number) => {
      const channel = bench.scope[id];
      if (!channel.enabled) return;
      ctx.fillStyle = color;
      const reading = trace?.vpp != null ? `  ${trace.vpp.toPrecision(3)} Vpp` : '';
      ctx.font = '16px monospace';
      ctx.fillText(`${id.toUpperCase()}: ${channel.scaleVPerDiv.toPrecision(2)} V/div${reading}`, left + offset, 302);
      if (!trace?.connected || !trace.samples.length) return;
      const data = trace.samples;
      const mean = data.reduce((sum, value) => sum + value, 0) / data.length;
      const dt = trace.sampleSpanSec ?? span;
      ctx.save();
      ctx.beginPath();
      ctx.rect(left, top, width, height);
      ctx.clip();
      ctx.strokeStyle = color;
      ctx.lineWidth = 2;
      ctx.beginPath();
      for (let i = 0; i < data.length; i++) {
        const x = left + (i / (data.length - 1)) * (dt / span) * width;
        const v = channel.coupling === 'GND' ? 0 : data[i] - (channel.coupling === 'AC' ? mean : 0);
        const y = top + height / 2 - (v / channel.scaleVPerDiv + (channel.positionDiv ?? 0)) * height / 8;
        if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.stroke();
      ctx.restore();
    };
    draw(this.scopeFrame?.ch1, 'ch1', '#f7d95a', 0);
    draw(this.scopeFrame?.ch2, 'ch2', '#75d9fa', 226);
  }

  dispose(): void {
    for (const { texture, originals } of this.displays.values()) {
      for (const { mesh, material } of originals) {
        const generated = mesh.material;
        mesh.material = material;
        if (Array.isArray(generated)) generated.forEach((item) => item.dispose()); else generated.dispose();
      }
      texture.dispose();
    }
    this.displays.clear();
  }
}
