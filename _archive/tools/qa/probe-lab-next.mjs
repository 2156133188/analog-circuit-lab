// Lane 7 QA · 新应用探活（存在时做构建/启动检查）
// 用法：node tools/qa/probe-lab-next.mjs [--json] [--build]
// - 未落地：如实标注 absent，不报错。
// - 已落地：检查 package.json / index.html / src/main.ts / src/types.ts；
//   带 --build 时执行 `npm run build`，并用 vite preview 做一次 HTTP 启动探活。
import { execFileSync, spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const repo = path.resolve(here, '..', '..');
const labNext = path.join(repo, 'apps', 'lab-next');
const wantBuild = process.argv.includes('--build');

const result = { checkedAt: new Date().toISOString(), present: fs.existsSync(labNext), checks: {}, build: null, preview: null, gaps: [] };

async function main() {
  if (!result.present) {
    result.gaps.push('apps/lab-next 尚未落地；构建/启动探活待脚手架落地后执行。');
  } else {
    for (const rel of ['package.json', 'index.html', 'src/main.ts', 'src/types.ts', 'public/assets/manifest.json']) {
      result.checks[rel] = fs.existsSync(path.join(labNext, rel));
      if (!result.checks[rel]) result.gaps.push(`lab-next 缺 ${rel}`);
    }
    const pkgPath = path.join(labNext, 'package.json');
    if (fs.existsSync(pkgPath)) {
      try {
        const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf8'));
        result.package = { name: pkg.name, scripts: Object.keys(pkg.scripts || {}) };
      } catch (e) {
        result.gaps.push(`package.json 解析失败: ${e.message}`);
      }
    }
    if (wantBuild) {
      const npmCmd = process.platform === 'win32' ? 'npm.cmd' : 'npm';
      try {
        const out = execFileSync(npmCmd, ['run', 'build'], { cwd: labNext, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], shell: true });
        result.build = { ok: true, tail: out.trim().split(/\r?\n/).slice(-15).join('\n') };
      } catch (e) {
        result.build = { ok: false, tail: String((e.stdout || '') + '\n' + (e.stderr || '')).slice(-1200) };
        result.gaps.push('lab-next 构建失败，见 build.tail');
      }
      // 启动探活：直接起 vite preview（不套 npm，避免孙进程孤儿），抓首页后关闭。
      if (result.build?.ok) {
        const port = 4183;
        let child = null;
        try {
          child = spawn(process.execPath, ['node_modules/vite/bin/vite.js', 'preview', '--port', String(port), '--strictPort'], { cwd: labNext, stdio: 'ignore' });
          let status = 0;
          let ttfbMs = null;
          for (let i = 0; i < 30; i++) {
            await new Promise(r => setTimeout(r, 300));
            try {
              const t0 = process.hrtime.bigint();
              const res = await fetch(`http://127.0.0.1:${port}/`);
              status = res.status;
              ttfbMs = Math.round(Number(process.hrtime.bigint() - t0) / 1e6);
              break;
            } catch { /* 待服务就绪 */ }
          }
          result.preview = { ok: status === 200, status, ttfbMs, url: `http://127.0.0.1:${port}/` };
          if (status !== 200) result.gaps.push('vite preview 首页未返回 200，见 preview.status');
        } catch (e) {
          result.preview = { ok: false, error: e.message };
          result.gaps.push('启动探活失败: ' + e.message);
        } finally {
          if (child) {
            try { child.kill(); } catch {}
            // Windows shell:true 会留下 npm/node 孙进程，按进程树强杀。
            try { execFileSync('taskkill', ['/F', '/T', '/PID', String(child.pid)], { stdio: 'ignore' }); } catch {}
          }
        }
      }
    }
  }

  if (process.argv.includes('--json')) {
    console.log(JSON.stringify(result, null, 2));
  } else {
    console.log('=== 新应用探活 ===');
    console.log(`apps/lab-next 存在: ${result.present}`);
    if (result.present) {
      console.log('关键文件:', JSON.stringify(result.checks));
      if (result.package) console.log('npm scripts:', result.package.scripts.join(', '));
      if (result.build) console.log(`构建: ${result.build.ok ? '通过' : '失败'}\n${result.build.tail}`);
      if (result.preview) console.log(`启动探活: ${result.preview.ok ? '通过' : '失败'} ${result.preview.status ?? ''} ${result.preview.ttfbMs ? '· ' + result.preview.ttfbMs + ' ms' : ''} ${result.preview.url ?? ''}`);
    }
    result.gaps.forEach(g => console.log('  - ' + g));
  }

  process.exit(result.present && result.gaps.some(g => g.startsWith('lab-next 缺')) ? 1 : 0);
}

main();
