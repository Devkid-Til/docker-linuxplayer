#!/usr/bin/env node
/* check-quotes.mjs — 引文逐字校验：把「原句」从人工核对变成脚本门
 *
 * 背景：文章里标为「原句」或 quote 块的内容，是对源材料的**逐字引用**。
 * 这类内容一旦转述失真，比编造更隐蔽——因为看起来"有出处"。
 *
 * 用法：
 *   node scripts/check-quotes.mjs <文章.md> <源文件或源目录...>
 *
 * 三态退出（AGENTS.md 第七节契约）：
 *   exit 0 = 已校验，全部命中
 *   exit 1 = 已校验，发现未命中（逐条打印）
 *   exit 2 = 无法校验（文章/源缺失、为空、解析失败）
 */
import { readFileSync, existsSync, statSync, readdirSync } from 'node:fs';
import path from 'node:path';
import yaml from 'js-yaml';

const [,, articlePath, ...srcPaths] = process.argv;

function die(msg) {
  console.error(`[check-quotes] ⚠ 无法校验：${msg}；修好输入后重跑`);
  process.exit(2);
}

if (!articlePath) die('用法: check-quotes.mjs <文章.md> <源文件/目录...>');
if (!existsSync(articlePath)) die(`文章不存在: ${articlePath}`);
if (srcPaths.length === 0) die('没有提供源文件/目录');
for (const p of srcPaths) if (!existsSync(p)) die(`源不存在: ${p}`);

/* ── 收集源文本 ── */
function collectSources(p) {
  const st = statSync(p);
  if (st.isFile()) return [readFileSync(p, 'utf8')];
  const out = [];
  for (const f of readdirSync(p, { withFileTypes: true })) {
    const full = path.join(p, f.name);
    if (f.isDirectory()) out.push(...collectSources(full));
    else if (/\.(md|txt|eml|patch|diff)$/i.test(f.name)) out.push(readFileSync(full, 'utf8'));
  }
  return out;
}
const sources = srcPaths.flatMap(collectSources).join('\n');
if (!sources.trim()) die('源内容为空');

/* ── 从文章提取"声称逐字"的内容 ── */
const raw = readFileSync(articlePath, 'utf8');
const m = raw.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
if (!m) die('文章 frontmatter 解析失败（缺 --- 包裹）');

let fm;
try { fm = yaml.load(m[1]); } catch (e) { die(`frontmatter YAML 解析失败: ${e.message}`); }

const claims = [];
for (const b of fm?.blocks ?? []) {
  if (b?.type === 'quote' && b.text) claims.push({ kind: 'quote', text: b.text });
  for (const p of b?.points ?? []) {
    if (p?.label === '原句' && p.text) claims.push({ kind: 'points/原句', text: p.text });
  }
}

if (claims.length === 0) {
  console.log('[check-quotes] ✓ 文章无逐字引用，无需校验');
  process.exit(0);
}

/* ── 归一化：只做不改变词序与词形的处理 ── */
function normalize(s) {
  return String(s)
    .replace(/<[^>]+>/g, '')          // 去 HTML 标签
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/[‘’]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/[—–]/g, '-')            // 破折号统一
    .replace(/…/g, '...')
    .replace(/\s+/g, ' ')             // 空白折叠
    .trim();
}
const normSrc = normalize(sources);

/* ── 逐条比对 ── */
const misses = [];
for (const [i, c] of claims.entries()) {
  const q = normalize(c.text);
  if (!q) continue;
  if (normSrc.includes(q)) continue;

  // 未命中：找出最长匹配前缀，帮助定位差异位置
  let lo = 0, hi = q.length;
  while (lo < hi) {
    const mid = Math.ceil((lo + hi) / 2);
    if (normSrc.includes(q.slice(0, mid))) lo = mid; else hi = mid - 1;
  }
  misses.push({
    n: i + 1,
    kind: c.kind,
    text: q,
    firstBreak: lo,
    snippet: q.slice(Math.max(0, lo - 30), Math.min(q.length, lo + 40)),
  });
}

/* ── 输出 ── */
console.log(`[check-quotes] 文章: ${articlePath}`);
console.log(`[check-quotes] 逐字引用: ${claims.length} 条 · 源: ${srcPaths.join(', ')}`);

if (misses.length === 0) {
  console.log('[check-quotes] ✓ 全部命中（逐字一致）');
  process.exit(0);
}

console.error(`[check-quotes] ✗ 校验失败：${misses.length} 条未在源中找到`);
for (const x of misses) {
  console.error(`\n  ✗ #${x.n} [${x.kind}] 第 ${x.firstBreak} 字符处开始失配`);
  console.error(`     片段: …${x.snippet}…`);
  console.error(`     全文: ${x.text.slice(0, 160)}${x.text.length > 160 ? '…' : ''}`);
}
process.exit(1);
