/**
 * client.test.ts — SimClient 封装：同步回退、generation 过期丢弃、dispose。
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import { createSimClient, type WorkerLike } from '../../src/sim/client.ts';
import { makeInput, record, report, printReport, type Row } from './helpers.ts';

function row(course: string, item: string, expected: string, actual: string, pass: boolean): Row {
  const r = { course, item, expected, actual, pass };
  record(r);
  return r;
}

test('createSimClient：solve 返回完整 SimOutput（Node 同步回退）', async () => {
  const client = createSimClient();
  const input = makeInput('02', {
    psuOn: true, genOn: true, vpp: 0.05,
    patches: [['SUP.+12', 'KIT.VCC']],
    leads: { genTip: 'KIT.S', genGnd: 'GND.1', ch1Tip: 'KIT.Ui', ch1Gnd: 'GND.2', ch2Tip: 'KIT.Uo', ch2Gnd: 'GND.3', dmmRed: 'KIT.C', dmmBlack: 'KIT.GND' },
    caseSettings: { bias: 0.5, courseId: '02' },
  });
  const out = await client.solve(input);
  assert.ok(out.scope.ch1 && out.scope.ch2);
  assert.ok(typeof out.powered === 'boolean');
  row('client', 'solve 输出结构', 'SimOutput', `powered=${out.powered}, ch1=${out.scope.ch1.connected}`, true);
  client.dispose();
});

test('createSimClient：dispose 后新请求被拒绝', async () => {
  const client = createSimClient();
  client.dispose();
  await assert.rejects(() => client.solve(makeInput('01', {})), /dispose/);
  row('client', 'dispose 后拒绝', 'reject', 'reject', true);
});

/** 测试用假 Worker：可触发 onerror / onmessageerror / 永久挂起（不回包）。 */
function fakeWorker(opts: { fail?: 'onerror' | 'messageerror'; hang?: boolean }): WorkerLike {
  const w: WorkerLike = {
    onmessage: null,
    onerror: null,
    onmessageerror: null,
    postMessage: () => {
      if (opts.fail === 'onerror') queueMicrotask(() => w.onerror?.({ message: 'boom' }));
      else if (opts.fail === 'messageerror') queueMicrotask(() => w.onmessageerror?.());
      // hang：不回包，交由客户端超时回退
    },
    terminate: () => { w.onmessage = null; w.onerror = null; w.onmessageerror = null; },
  };
  return w;
}

test('createSimClient：Worker onerror → 自动同步回退', async () => {
  const client = createSimClient({ workerFactory: () => fakeWorker({ fail: 'onerror' }), timeoutMs: 50 });
  const out = await client.solve(makeInput('02', {
    psuOn: true, genOn: true, vpp: 0.05,
    patches: [['SUP.+12', 'KIT.VCC']],
    leads: { genTip: 'KIT.S', genGnd: 'GND.1', ch1Tip: 'KIT.Ui', ch1Gnd: 'GND.2', ch2Tip: 'KIT.Uo', ch2Gnd: 'GND.3' },
    caseSettings: { bias: 0.5, courseId: '02' },
  }));
  assert.ok(out.scope.ch1 && out.scope.ch2);
  row('client', 'onerror 回退同步', 'SimOutput', `powered=${out.powered}`, true);
  client.dispose();
});

test('createSimClient：Worker onmessageerror → 自动同步回退', async () => {
  const client = createSimClient({ workerFactory: () => fakeWorker({ fail: 'messageerror' }), timeoutMs: 50 });
  const out = await client.solve(makeInput('01', {
    genOn: true, vpp: 1, frequency: 1000,
    leads: { genTip: 'KIT.SIG', genGnd: 'GND.1', ch1Tip: 'SIGNAL.CH1', ch1Gnd: 'GND.2' },
  }));
  assert.ok(typeof out.powered === 'boolean');
  row('client', 'messageerror 回退同步', 'SimOutput', `ch1=${out.scope.ch1.connected}`, true);
  client.dispose();
});

test('createSimClient：Worker 挂起超时 → 自动同步回退', async () => {
  const client = createSimClient({ workerFactory: () => fakeWorker({ hang: true }), timeoutMs: 40 });
  const out = await client.solve(makeInput('02', {
    psuOn: true, genOn: true, vpp: 0.05,
    patches: [['SUP.+12', 'KIT.VCC']],
    leads: { genTip: 'KIT.S', genGnd: 'GND.1', ch1Tip: 'KIT.Ui', ch1Gnd: 'GND.2', ch2Tip: 'KIT.Uo', ch2Gnd: 'GND.3' },
    caseSettings: { bias: 0.5, courseId: '02' },
  }));
  assert.ok(out.scope.ch1 && out.scope.ch2);
  row('client', '超时回退同步', 'SimOutput', `powered=${out.powered}`, true);
  client.dispose();
});

test('收尾：打印 client 对比表', () => {
  printReport();
  const failed = report.filter((r) => !r.pass);
  assert.equal(failed.length, 0, failed.map((f) => f.item).join(', '));
});
