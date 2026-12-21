import { defineConfig } from 'vite';
import path from 'node:path';

// Lane 3 应用骨架配置。资源路径用相对 base，便于打包后离线/静态部署。
export default defineConfig({
  root: __dirname,
  base: './',
  resolve: {
    alias: {
      '@': path.resolve(__dirname, 'src'),
    },
  },
  server: {
    port: 5193,
    host: true,
    strictPort: false,
  },
  build: {
    outDir: 'dist',
    sourcemap: true,
    chunkSizeWarningLimit: 2000,
  },
  // 仿真 Worker 以 ESM 打包（与 client.ts `{ type: 'module' }` 对齐），由 Vite 自动分包。
  worker: {
    format: 'es',
  },
});
