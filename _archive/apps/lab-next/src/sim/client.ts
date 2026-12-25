/**
 * client.ts — createSimClient()：Web Worker 封装，带 generation 防旧结果回写。
 *
 * - 浏览器环境：优先新建 Worker（worker.ts，ES module）；每次 solve 递增 generation，
 *   回调时若 generation 已过期则丢弃旧结果。
 * - Worker 不可用（Node / 无 Worker 全局 / 打包失败 / onerror / onmessageerror / 超时）：
 *   自动回退同步求解，接口保持一致（Promise 化）；同一请求只结算一次，避免重复挂起。
 */

import { solveCourse } from './solve';
import type { BenchInput, SimOutput, SimClient, WorkerRequest, WorkerResult, WorkerError } from './types';

export interface WorkerLike {
  onmessage: ((event: { data: WorkerResult | WorkerError }) => void) | null;
  onerror: ((event: { message?: string }) => void) | null;
  onmessageerror: (() => void) | null;
  postMessage: (message: WorkerRequest) => void;
  terminate: () => void;
}

export interface SimClientOptions {
  /** 单请求求解超时（ms）；超时后 Worker 判坏，该请求转同步。默认 1500 ms。 */
  timeoutMs?: number;
  /** 测试注入：返回自定义 Worker；缺省按全局 Worker 构造（ES module）。 */
  workerFactory?: () => WorkerLike | null;
}

interface Pending {
  generation: number;
  input: BenchInput;
  resolve: (o: SimOutput) => void;
  reject: (e: Error) => void;
  timer: ReturnType<typeof setTimeout> | null;
}

const DEFAULT_TIMEOUT_MS = 1500;

function hasWorkerGlobal(): boolean {
  return typeof Worker !== 'undefined';
}

export function createSimClient(options: SimClientOptions = {}): SimClient {
  const timeoutMs = options.timeoutMs ?? DEFAULT_TIMEOUT_MS;
  let generation = 0;
  let nextId = 0;
  let worker: WorkerLike | null = null;
  let workerBroken = false;
  let disposed = false;
  const pending = new Map<number, Pending>();

  function rejectPending(reason: Error) {
    for (const entry of pending.values()) {
      if (entry.timer) clearTimeout(entry.timer);
      entry.reject(reason);
    }
    pending.clear();
  }

  /** 把挂起请求逐一转同步求解（Worker 判坏 / 超时 / dispose 时复用）。 */
  function runSync(entry: Pending) {
    try {
      entry.resolve(solveCourse(entry.input));
    } catch (err) {
      entry.reject(err instanceof Error ? err : new Error(String(err)));
    }
  }

  function degradeWorker() {
    if (workerBroken) return;
    workerBroken = true;
    const stale = [...pending.values()];
    pending.clear();
    for (const entry of stale) {
      if (entry.timer) clearTimeout(entry.timer);
      // 异步转同步，避免阻塞 onmessage 回调线程；同一请求只结算一次。
      Promise.resolve().then(() => runSync(entry));
    }
    worker?.terminate();
    worker = null;
  }

  if (options.workerFactory || hasWorkerGlobal()) {
    try {
      const factory =
        options.workerFactory ??
        (() => {
          const Ctor = Worker as unknown as new (url: URL, opts?: { type: string }) => WorkerLike;
          return new Ctor(new URL('./worker.ts', import.meta.url), { type: 'module' });
        });
      worker = factory();
      if (worker) {
        worker.onmessage = (event) => {
          const msg = event.data;
          const entry = pending.get(msg.id);
          if (!entry) return;
          if (msg.generation < generation) {
            // 旧结果：丢弃并清理定时器
            pending.delete(msg.id);
            if (entry.timer) clearTimeout(entry.timer);
            return;
          }
          pending.delete(msg.id);
          if (entry.timer) clearTimeout(entry.timer);
          if (msg.type === 'result') entry.resolve(msg.output);
          else entry.reject(new Error(msg.message));
        };
        worker.onerror = () => degradeWorker();
        worker.onmessageerror = () => degradeWorker();
      }
    } catch {
      worker = null;
      workerBroken = true;
    }
  }

  return {
    solve(input: BenchInput): Promise<SimOutput> {
      if (disposed) return Promise.reject(new Error('sim client 已 dispose'));
      generation += 1;
      const gen = generation;
      const id = ++nextId;

      if (!worker || workerBroken) {
        return Promise.resolve().then(() => solveCourse(input));
      }

      return new Promise<SimOutput>((resolve, reject) => {
        const timer = setTimeout(() => {
          // 超时未回包：Worker 判坏，本请求转同步；避免继续挂起。
          pending.delete(id);
          workerBroken = true;
          worker?.terminate();
          worker = null;
          Promise.resolve().then(() => {
            try {
              resolve(solveCourse(input));
            } catch (err) {
              reject(err instanceof Error ? err : new Error(String(err)));
            }
          });
        }, timeoutMs);

        pending.set(id, { generation: gen, input, resolve, reject, timer });
        worker!.postMessage({ type: 'solve', id, generation: gen, input });
      });
    },
    dispose() {
      disposed = true;
      rejectPending(new Error('sim client 已 dispose'));
      worker?.terminate();
      worker = null;
      workerBroken = true;
    },
  };
}
