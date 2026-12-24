import '../vendor/circuit.js';
import { solveCase } from './real-case-circuit.js';
import { ensureNgspice, isNgspiceReady, solveCaseWithNgspice } from './ngspice-engine.js';

let ngspiceFailed = false;
let warmupStarted = false;

function startWarmup() {
  if (isNgspiceReady()) {
    self.postMessage({ type: 'backend', backend: 'ngspice', initMs: 0 });
    return;
  }
  if (warmupStarted || ngspiceFailed) return;
  warmupStarted = true;
  const t0 = performance.now();
  ensureNgspice().then(() => {
    self.postMessage({ type: 'backend', backend: 'ngspice', initMs: Math.round(performance.now() - t0) });
  }).catch(error => {
    ngspiceFailed = true;
    self.postMessage({ type: 'backend', backend: 'js-fallback', error: String(error?.message || error) });
  });
}

self.onmessage = async event => {
  const msg = event.data || {};
  if (msg.type === 'warmup') {
    startWarmup();
    return;
  }
  const { generation, net, backendMode = 'ngspice' } = msg;
  try {
    if (backendMode === 'js' || ngspiceFailed) {
      const reading = solveCase(net, self.CircuitLab);
      reading.solver = ngspiceFailed ? 'js-fallback' : 'js';
      self.postMessage({ generation, reading, backend: reading.solver, preview: false });
      return;
    }

    if (!isNgspiceReady()) {
      startWarmup();
      // Instant preview via JS solver so first interaction has 0 ms latency;
      // main thread will auto-upgrade once the background 'backend: ngspice' arrives.
      const reading = solveCase(net, self.CircuitLab);
      reading.solver = 'loading';
      self.postMessage({ generation, reading, backend: 'loading', preview: true });
      return;
    }

    const hadPreFault = !!net?.reading?.fault;
    const reading = await solveCaseWithNgspice(net);
    if (!hadPreFault && reading.fault && Array.isArray(reading.notes) && reading.notes.some(n => String(n).startsWith('ngspice'))) {
      // Unexpected SPICE engine failure -> fall back transparently to JS solver
      const fallback = solveCase(net, self.CircuitLab);
      fallback.solver = 'js-fallback';
      self.postMessage({ generation, reading: fallback, backend: 'js-fallback', preview: false });
      return;
    }
    self.postMessage({ generation, reading, backend: 'ngspice', preview: false });
  } catch (error) {
    try {
      const fallback = solveCase(net, self.CircuitLab);
      fallback.solver = 'js-fallback';
      self.postMessage({ generation, reading: fallback, backend: 'js-fallback', preview: false });
    } catch (inner) {
      self.postMessage({
        generation,
        reading: { ...(net?.reading || {}), fault: '电路求解出错：' + (inner?.message || error?.message || String(error)) },
        backend: 'js-fallback',
        preview: false,
      });
    }
  }
};
