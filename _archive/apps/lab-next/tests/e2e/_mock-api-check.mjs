/**
 * _mock-api-check.mjs — 极小的 Playwright API 名静态校验（不启动真浏览器）。
 *
 * 目的：在本地不能跑 Playwright/浏览器的前提下，静态扫描 run-e2e.mjs 中
 * `context.*` / `page.*` 调用名，确认：
 *   1. 所有 `context.<method>` 都属于 BrowserContext 合法 API（Chief 给定窄口径）；
 *   2. 不含 `context.setViewportSize`（BrowserContext 无此 API，视口必须走 page.setViewportSize）；
 *   3. 桩对象覆盖源码里出现过的 page 方法名，避免再出现把 page API 挂到 context 的误用。
 *
 * 用法：`node apps/lab-next/tests/e2e/_mock-api-check.mjs`
 * 说明：本校验只核对 API 名称与归属，真浏览器行为仍以云端 E2E 复跑为准。
 */
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const runner = path.join(here, 'run-e2e.mjs');
const source = readFileSync(runner, 'utf8');

// Chief 给定：BrowserContext 合法方法（窄口径）。视口/导航/求值/截图/点击/键盘等均属 page。
const ALLOWED_CONTEXT = new Set([
  'newPage', 'close', 'clearCookies', 'setDefaultTimeout', 'setGeolocation',
  'grantPermissions', 'route', 'unroute', 'on', 'off', 'addInitScript',
  'exposeFunction', 'storageState', 'cookies', 'setCookies', 'permissions',
  'newCDPSession', 'waitForEvent', 'requestStorageState',
]);
// 明确禁止出现在 context.* 上的 page 侧 API（首轮云端实跑踩过 setViewportSize）。
const FORBIDDEN_ON_CONTEXT = new Set([
  'setViewportSize', 'reload', 'goto', 'evaluate', 'url', 'screenshot',
  'click', 'keyboard', 'waitForFunction', 'waitForSelector', 'fill', 'check',
]);

const extract = (re) => [...source.matchAll(re)].map((m) => m[1]);
const contextMethods = extract(/context\.\s*([A-Za-z_$][\w$]*)/g);
const pageMethods = [...new Set(extract(/page\.\s*([A-Za-z_$][\w$]*)/g))];

const failures = [];
for (const method of contextMethods) {
  if (FORBIDDEN_ON_CONTEXT.has(method)) {
    failures.push(`context.${method} 是 page 侧 API，禁止挂在 BrowserContext 上`);
  } else if (!ALLOWED_CONTEXT.has(method)) {
    failures.push(`context.${method} 不在 BrowserContext 合法 API 白名单内`);
  }
}

// 构造桩对象：context 仅暴露白名单方法；page 覆盖源码出现过的方法名（异步 no-op）。
const noop = async () => undefined;
const pageStub = Object.fromEntries(pageMethods.map((m) => [m, noop]));
const contextStub = Object.fromEntries([...ALLOWED_CONTEXT].map((m) => [m, noop]));
contextStub.newPage = async () => pageStub;

// 桩完整性自检：源码里的 page 方法都在桩上；context 方法都在白名单桩上。
for (const m of pageMethods) {
  if (typeof pageStub[m] !== 'function') failures.push(`page 桩缺方法 ${m}`);
}
for (const m of contextMethods) {
  if (typeof contextStub[m] !== 'function') failures.push(`context 桩缺方法 ${m}`);
}

console.log('[mock-api-check] context 调用:', contextMethods.join(', ') || '(无)');
console.log('[mock-api-check] page 调用:', pageMethods.join(', '));
if (failures.length) {
  console.error('[mock-api-check] FAIL');
  for (const f of failures) console.error('  - ' + f);
  process.exit(1);
}
console.log('[mock-api-check] PASS：context 调用均为合法 BrowserContext API；无 context.setViewportSize 误用；page 桩覆盖齐全。');
console.log('[mock-api-check] 注：本地仅 mock 校验 API 名，真浏览器行为待云端 E2E 复跑。');
