#!/usr/bin/env node
/* check-timestamps.mjs — 文章里的「北京时间」必须能由原始 UTC 时间算出来
 *
 * 背景：2026-10-09 一次日报里两条时间戳同时手算错，错稿已发出。
 * 手算 UTC+8 是最典型的"低成本可避免错误"——用脚本复算即可。
 *
 * 检查逻辑（刻意保守）：
 *   1. 从文章提取形如 〔09-21 03:37 北京〕 的时间声明
 *   2. 从源材料提取所有 Date 头里的 UTC 时间
 *   3. 每条声明都必须能对应到"某个 UTC 时间 + 8 小时"
 *   4. 对不上的，报错并给出最接近的候选（帮助定位是算错还是写错）
 *
 * 局限（诚实声明）：这是**粗校验**——只验证"这个北京时间存在于源里"，
 * 不验证"它对应的是正确的那一条"。配对正确性仍需人工抽样。
 *
 * 三态退出（AGENTS.md 第七节）：
 *   0 = 全部可对上
 *   1 = 有声明对不上任何源时间
 *   2 = 无法校验（文件缺失/为空/解析失败/源里没有 Date 头）
 *
 * 用法：
 *   node scripts/check-timestamps.mjs <文章.md> <源文件或目录...>
 */
import { readFileSync, existsSync, statSync, readdirSync } from 'node:fs';
import path from 'node:path';

const [,, articlePath, ...srcPaths] = process.argv;

function die(msg) {
  console.error(`[check-timestamps] ⚠ 无法校验：${msg}；修好输入后重跑`);
  process.exit(2);
}

if (!articlePath) die('用法: check-timestamps.mjs <文章.md> <源文件/目录...>');
if (!existsSync(articlePath)) die(`文章不存在: ${articlePath}`);
if (srcPaths.length === 0) die('没有提供源文件/目录');
for (const p of srcPaths) if (!existsSync(p)) die(`源不存在: ${p}`);

/* ── 源：收集 Date 头（lore 原始邮件的标准格式）── */
function collect(p) {
  const st = statSync(p);
  if (st.isFile()) return [readFileSync(p, 'utf8')];
  const out = [];
  for (const f of readdirSync(p, { withFileTypes: true })) {
    const full = path.join(p, f.name);
    if (f.isDirectory()) out.push(...collect(full));
    else if (/\.(txt|eml|mbox|patch|diff)$/i.test(f.name)) out.push(readFileSync(full, 'utf8'));
  }
  return out;
}
const srcText = srcPaths.flatMap(collect).join('\n');

// 匹配 "Date: Mon, 21 Sep 2026 03:37:12 +0000" 这类（原始邮件）
const DATE_RE = /^Date:\s*(.+?)\s*$/gim;
// 匹配 radar.sh 行首 ISO 时间戳 "2026-10-25T20:06:48Z|..."（雷达五字段格式）
const RADAR_RE = /^(\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z)\|/gm;
const utcTimes = [];
for (const m of srcText.matchAll(DATE_RE)) {
  const t = Date.parse(m[1]);
  if (!Number.isNaN(t)) utcTimes.push({ raw: m[1], ms: t });
}
for (const m of srcText.matchAll(RADAR_RE)) {
  const t = Date.parse(m[1]);
  if (!Number.isNaN(t)) utcTimes.push({ raw: m[1], ms: t });
}
if (utcTimes.length === 0) die('源材料里没有可解析的 Date 头或 radar ISO 时间戳');

/* ── 文章：提取 〔MM-DD HH:MM 北京〕 ── */
const article = readFileSync(articlePath, 'utf8');
const BEIJING_RE = /〔\s*(\d{2})-(\d{2})\s+(\d{2}):(\d{2})\s*北京\s*〕/g;
const claims = [...article.matchAll(BEIJING_RE)].map((m) => {
  const [, mo, d, hh, mm] = m;
  // 年份取文章里出现的第一个 4 位年份（frontmatter date 优先）
  const ym = article.match(/^date:\s*["']?(\d{4})-(\d{2})-(\d{2})/m);
  let year = ym ? Number(ym[1]) : new Date().getFullYear();
  // 跨年：声明的 MM-DD 晚于文章日期（如 01-01 的文章引用 12-31），取上一年
  if (ym && (Number(mo) > Number(ym[2]) || (Number(mo) === Number(ym[2]) && Number(d) > Number(ym[3])))) {
    year -= 1;
  }
  // 构造「北京时间」的绝对时刻 → 转成 UTC 毫秒
  const asUtc = Date.UTC(year, Number(mo) - 1, Number(d), Number(hh) - 8, Number(mm));
  return { raw: m[0], year, mo, d, hh, mm, utcMs: asUtc };
});

if (claims.length === 0) {
  console.log('[check-timestamps] ✓ 文章无「北京」时间声明，无需校验');
  process.exit(0);
}

/* ── 比对：每条声明能否对上某个源时间（容差 90 秒，覆盖秒级取整）── */
const TOL = 90_000;
const misses = [];
for (const c of claims) {
  const near = utcTimes
    .map((u) => ({ ...u, diff: Math.abs(u.ms - c.utcMs) }))
    .sort((a, b) => a.diff - b.diff)[0];
  if (!near || near.diff > TOL) {
    misses.push({ claim: c, nearest: near });
  }
}

console.log(`[check-timestamps] 文章: ${articlePath}`);
console.log(`[check-timestamps] 北京时刻声明: ${claims.length} 条 · 源 Date 头: ${utcTimes.length} 条`);

if (misses.length === 0) {
  console.log('[check-timestamps] ✓ 全部能对上（UTC+8 换算一致）');
  process.exit(0);
}

console.error(`[check-timestamps] ✗ 校验失败：${misses.length} 条对不上任何源时间`);
for (const { claim, nearest } of misses) {
  console.error(`\n  ✗ ${claim.raw}`);
  console.error(`     对应 UTC ≈ ${new Date(claim.utcMs).toISOString()}`);
  if (nearest) {
    const mins = (nearest.diff / 60000).toFixed(1);
    console.error(`     最接近的源时间: ${nearest.raw}（差 ${mins} 分钟）`);
  } else {
    console.error('     源里没有任何 Date 头');
  }
}
process.exit(1);
