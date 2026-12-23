// 推送前執行：node check-version.mjs
// 和遠端 main 比對：工具有改動（測試除外），版號就要換成今天的；同一天再更新，依序加 -2、-3……
import { execFileSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync } from 'node:fs';

process.chdir(import.meta.dirname);
const git = (...args) => execFileSync('git', args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
const versionOf = html => html.match(/<p class="version">版本 (\d{4}\.\d{2}\.\d{2}(?:-\d+)?)<\/p>/)?.[1];
const today = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Taipei' }).format().replaceAll('-', '.');  // 台灣日期

git('fetch', '-q', 'origin', 'main');
const files = [...git('diff', '--name-only', 'origin/main').split('\n'), ...git('ls-files', '--others', '--exclude-standard').split('\n')];
for (const tool of readdirSync('.').filter(name => existsSync(`${name}/index.html`))) {
  const version = versionOf(readFileSync(`${tool}/index.html`, 'utf8'));
  const changed = files.some(f => f.startsWith(`${tool}/`) && f !== `${tool}/test.mjs`);
  let old;
  try { old = versionOf(git('show', `origin/main:${tool}/index.html`)); } catch {}  // 新工具在 main 上還沒有檔案
  const [day, count = 1] = old?.split('-') ?? [];
  const expected = !changed ? old : day === today ? `${today}-${+count + 1}` : today;
  const ok = version && version === expected;
  if (!ok) process.exitCode = 1;
  console.log(`${ok ? '✓' : '✗'} ${tool} ${version ?? '找不到版號'}${ok ? changed ? '（已更新）' : '（沒有改動）' : `，應該是 ${expected}`}`);
}
