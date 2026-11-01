#!/usr/bin/env node
// check-recap-numbers.mjs — 盘点类文章的数字自洽校验
//
// 背景（2026-11-01）：月报 desc 写「42 条头条：9 条已进主线、3 条排队」，
// 省掉了占大头的 30 条未合入 → 读者算不平。正文其实是对的（9+3+30=42），
// 但「只列部分分类却给出总数」会直接打掉报告可信度。
//
// 两条判据（都可机械判定）：
//   ① 分节计数之和 = 正文声明的总数
//      例：more/highlight 标题里的「（9 条）」「（3 条）」… 之和 = 「42 条头条」的 42
//   ② 摘要里的分类数字之和 = 摘要里声明的总数
//      例：desc「42 条头条：9 条已进主线、3 条排队」→ 9+3=12 ≠ 42 → 拦
//
// 退出码（三态）：
//   0 = 通过（或文中没有可校验的数字声明）
//   1 = 不一致
//   2 = 无法校验（文件缺失 / 无 frontmatter）
//
// 用法：node scripts/check-recap-numbers.mjs <文章.md>

import { readFileSync } from 'node:fs';

const TAG = 'check-recap-numbers';
const postPath = process.argv[2];
if (!postPath) {
  console.error(`[${TAG}] 用法: node check-recap-numbers.mjs <文章.md>`);
  process.exit(2);
}

let raw;
try {
  raw = readFileSync(postPath, 'utf8');
} catch (e) {
  console.error(`[${TAG}] ⚠ 无法读取 ${postPath}: ${e.message}`);
  process.exit(2);
}

const fm = raw.match(/^---\n([\s\S]*?)\n---\n/);
if (!fm) {
  console.error(`[${TAG}] ⚠ 无法校验：找不到 frontmatter`);
  process.exit(2);
}
// 注意：本博客的 blocks 是 YAML 字段，整篇文章都在 frontmatter 内，没有 markdown 正文。
// 所以分节计数与总数都从全文里找，不能切「body」。
const front = fm[1];
const body = raw;
const desc = (front.match(/^desc:\s*"([^"]*)"/m) || [, ''])[1];

let failed = 0;

// ── ① 分节标题里的「（N 条）」之和 vs 正文声明的「N 条头条」──
const sectionCounts = [...body.matchAll(/（(\d+)\s*条）/g)].map(x => +x[1]);
const totalM = body.match(/(\d+)\s*条头条/);
const declaredTotal = totalM ? +totalM[1] : null;

if (sectionCounts.length > 0 && declaredTotal !== null) {
  const sum = sectionCounts.reduce((a, b) => a + b, 0);
  if (sum !== declaredTotal) {
    console.error(`[${TAG}] ✗ ① 分节计数之和 ${sum}（${sectionCounts.join('+')}）≠ 声明总数 ${declaredTotal}`);
    failed = 1;
  } else {
    console.log(`[${TAG}] ✓ ① 分节之和 ${sum} = 声明总数 ${declaredTotal}（${sectionCounts.join('+')}）`);
  }
}

// ── ② 摘要自洽：总数 vs 列出的分类之和 ──
// 只在摘要同时出现「N 条头条」与多个「M 条」时校验
const descTotalM = desc.match(/(\d+)\s*条头条/);
if (descTotalM) {
  const dTotal = +descTotalM[1];
  const cats = [...desc.matchAll(/(\d+)\s*条(?!头条)/g)].map(x => +x[1]);
  if (cats.length > 0) {
    const sum = cats.reduce((a, b) => a + b, 0);
    if (sum !== dTotal) {
      console.error(`[${TAG}] ✗ ② 摘要列出分类之和 ${sum}（${cats.join('+')}）≠ 摘要总数 ${dTotal}——分类不完整（要么列全，要么不列数字）`);
      failed = 1;
    } else {
      console.log(`[${TAG}] ✓ ② 摘要分类之和 ${sum} = 总数 ${dTotal}（${cats.join('+')}）`);
    }
  }
}

if (failed) {
  console.error(`[${TAG}] 规则：分类必须穷尽且互斥；摘要不得只列部分分类。改稿后重跑。`);
  process.exit(1);
}
console.log(`[${TAG}] ✓ 数字自洽`);
process.exit(0);
