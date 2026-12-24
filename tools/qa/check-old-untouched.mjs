// Lane 7 QA · 旧版零改动检查
// 用法：node tools/qa/check-old-untouched.mjs [--json]
// 规则：apps/lab3d、apps/lab2d、model-source、docs/ 原文件必须无修改/新增；
//       docs/deepseek/ 为团队新文档目录，允许未跟踪。
// 退出码：0 旧目录零改动；1 发现旧目录被改动。
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const repo = path.resolve(here, '..', '..');

const forbiddenPrefixes = [
  path.join('apps', 'lab3d') + path.sep,
  path.join('apps', 'lab2d') + path.sep,
  path.join('model-source') + path.sep,
  path.join('docs') + path.sep,
];
const allowedDeepseek = path.join('docs', 'deepseek') + path.sep;

let porcelain = '';
try {
  porcelain = execFileSync('git', ['status', '--porcelain'], { cwd: repo, encoding: 'utf8' });
} catch (e) {
  console.error('git status 执行失败: ' + e.message);
  process.exit(2);
}

const lines = porcelain.split(/\r?\n/).filter(Boolean);
const forbidden = [];
const allowed = [];
const other = [];
for (const line of lines) {
  const status = line.slice(0, 2);
  const file = line.slice(3).replace(/^"|"$/g, '');
  const rel = file.split('/').join(path.sep);
  if (rel.startsWith(allowedDeepseek)) { allowed.push({ status, file }); continue; }
  if (forbiddenPrefixes.some(p => rel.startsWith(p))) forbidden.push({ status, file });
  else other.push({ status, file });
}

const result = {
  checkedAt: new Date().toISOString(),
  totalEntries: lines.length,
  allowedDeepseek: allowed,
  otherUntracked: other,
  forbiddenOld: forbidden,
  clean: forbidden.length === 0,
};

if (process.argv.includes('--json')) {
  console.log(JSON.stringify(result, null, 2));
} else {
  console.log('=== 旧版零改动检查 ===');
  console.log(`git 条目总数: ${lines.length}`);
  console.log(`旧目录改动: ${forbidden.length}`);
  forbidden.forEach(f => console.log(`  ! ${f.status} ${f.file}`));
  console.log(`docs/deepseek 团队文档（允许）: ${allowed.length}`);
  if (other.length) { console.log(`其他新工作区条目（非旧目录）: ${other.length}`); other.forEach(o => console.log(`  · ${o.status} ${o.file}`)); }
  console.log(result.clean ? '通过：旧目录 apps/lab3d、apps/lab2d、model-source、docs 原文件零改动。' : '失败：旧目录存在改动，需回退或确认归属。');
}

process.exit(result.clean ? 0 : 1);
