/** 应用入口：壳层 → 清单加载 → 3D 场景装配。 */
import { Shell } from './shell/shell';
import { loadManifest } from './core/manifest';
import { SceneApp } from './scene/SceneApp';
import { bus } from './core/bus';
import { logger } from './core/logger';
import type { CourseId } from './types';

async function main(): Promise<void> {
  const shell = new Shell();
  const manifest = await loadManifest();
  const container = document.getElementById('lab-canvas')!;
  const app = new SceneApp(container, manifest, shell);
  shell.setStatus(
    manifest.missing.length === 0
      ? '资源清单完整。'
      : `以下资源缺失，已占位降级：${manifest.missing.join('、')}`,
  );
  // __lab 探针由 SceneApp 统一维护（见 CONTRACT v0.5）；此处不再覆盖，避免与控制器内快照竞争。

  // 直链进入实验（验收 / 截图用）：?lab=02 或 #lab/02（01/02/05/08/09）
  const params = new URLSearchParams(location.search);
  const lab = params.get('lab') ?? location.hash.match(/#lab\/([0-9]{2})/)?.[1];
  if (lab) bus.emit('course:enter', { courseId: lab as CourseId });
}

main().catch((err) => {
  logger.error('应用启动失败', err);
});
