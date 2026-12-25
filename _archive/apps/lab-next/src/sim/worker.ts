/**
 * worker.ts — 浏览器 Web Worker 入口（CONTRACT §3 协议）。
 *
 * main -> worker: { type: 'solve', id, generation, input }
 * worker -> main: { type: 'result', id, generation, output } | { type: 'error', id, generation, message }
 *
 * Node 环境无 Worker 全局，client.ts 会自动回退到同步求解；本文件仅在浏览器打包后使用。
 */

import { solveCourse } from './solve';
import type { WorkerRequest, WorkerResult, WorkerError, BenchInput, SimOutput } from './types';

declare const self: {
  onmessage: ((event: { data: WorkerRequest }) => void) | null;
  postMessage: (message: WorkerResult | WorkerError) => void;
};

self.onmessage = (event) => {
  const { id, generation, input } = event.data;
  try {
    const output: SimOutput = solveCourse(input as BenchInput);
    self.postMessage({ type: 'result', id, generation, output });
  } catch (err) {
    self.postMessage({ type: 'error', id, generation, message: (err as Error).message });
  }
};

export {};
