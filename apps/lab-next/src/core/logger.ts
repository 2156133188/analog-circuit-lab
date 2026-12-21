/** 轻量日志：统一前缀，缺失资源降级时输出可追踪的提示。 */

type Level = 'info' | 'warn' | 'error';

function log(level: Level, msg: string, ...args: unknown[]): void {
  const tag = '[lab-next]';
  if (level === 'info') console.info(tag, msg, ...args);
  else if (level === 'warn') console.warn(tag, msg, ...args);
  else console.error(tag, msg, ...args);
}

export const logger = {
  info: (msg: string, ...args: unknown[]) => log('info', msg, ...args),
  warn: (msg: string, ...args: unknown[]) => log('warn', msg, ...args),
  error: (msg: string, ...args: unknown[]) => log('error', msg, ...args),
};
