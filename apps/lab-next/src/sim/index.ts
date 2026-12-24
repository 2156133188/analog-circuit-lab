/**
 * sim/index.ts — 仿真内核对外出口（CONTRACT §3）。
 */

export { solveCourse } from './solve';
export { createSimClient } from './client';
export { buildNetwork, adaptInput } from './network';
export * from './types';
export * from './kernel';
