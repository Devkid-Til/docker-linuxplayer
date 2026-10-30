#!/usr/bin/env node
/**
 * 生成公众号报刊风封面（靛蓝底 + 中文标题，4x 高清）
 * 用法：node generate-cover.js --date "08-07" --topic "今日看点" [--slogan "…"] [--out cover.png] [--width 3600]
 * 依赖：同目录 node_modules 下的 @resvg/resvg-js（首次运行请先 npm install @resvg/resvg-js）
 */
const { Resvg } = require('@resvg/resvg-js');
const fs = require('fs');
const path = require('path');

function getArg(name) {
  const i = process.argv.indexOf(name);
  return i >= 0 ? process.argv[i + 1] : undefined;
}
function esc(s) {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}
const now = new Date();
const mm = String(now.getMonth() + 1).padStart(2, '0');
const dd = String(now.getDate()).padStart(2, '0');
const date   = getArg('--date')   || mm + '-' + dd;
const topic  = getArg('--topic')  || '';
const slogan = getArg('--slogan') || '内核是主业，玩家是态度';
const out    = getArg('--out')    || 'cover.png';
const width  = parseInt(getArg('--width') || '3600', 10);

const base = __dirname;
/* 封面风格注册表：平台/用途 → 模板文件（新增风格 = 加一个 .svg 模板 + 一行注册）
 *  --style blog       紫色现代风（默认，博客/公众号统一）
 *  --style wechat     靛蓝报刊风（旧公众号风格）
 *  --style book       竖版书封（3:4）
 *  --style collection 合集封面
 *  也可直接 --style <任意 .svg 文件名> 指定自定义模板
 */
const STYLES = {
  blog: 'cover-blog-template.svg',
  wechat: 'cover-template.svg',
  paper: 'cover-template.svg',
  book: 'cover-book.svg',
  collection: 'cover-collection.svg',
};
const style = getArg('--style') || getArg('--template') || 'blog';
const tplName = STYLES[style] || (style.endsWith('.svg') ? style : style + '.svg');
const tplPath = path.join(base, '../assets', tplName);
const fontPath = path.join(base, '../assets/fonts/NotoSansSC-Regular.otf');
const boldFontPath = path.join(base, '../assets/fonts/NotoSansSC-Bold.otf');
if (!fs.existsSync(tplPath)) throw new Error('模板不存在: ' + tplPath);
if (!fs.existsSync(fontPath)) throw new Error('字体不存在: ' + fontPath);

// 品牌配色单一数据源：SVG 模板默认色 → brand.json 当前主题的 cover 渠道（改品牌色只改 brand.json，勿改下方映射 key）
const brandJson = process.env.BRAND_JSON || '/ws/dev/kernel-blog/src/brand.json';
const bj = JSON.parse(fs.readFileSync(brandJson, 'utf8'));
const _t = bj.themes[bj.current];
const cv = (_t.variants ? _t.variants.light : _t).channels.cover;
const COLOR_MAP = {
  '#7C3AED': cv.gradientFrom,
  '#5B21B6': cv.gradientTo,
  '#A78BFA': cv.accent,
  '#DDD6FE': cv.border,
  '#F5F3FF': cv.bg,
  '#EDE9FE': cv.bgLight,
  '#FFFFFF': cv.text,
  '#1E1B4B': cv.textDark,
  '#8B7EC8': cv.muted,
};

// ── 长标题自适应：超宽先缩字号（下限 30px），仍超则拆两行 ──
// 背景：模板按「≤16 字」设计，长标题直接溢出画布两侧被截断（2026-10-30 实测）。
// 宽度估算（单位 em）：CJK/全角按 1，ASCII 字母数字按 0.55，空格按 0.3，其余半角按 0.45。
function displayWidth(s) {
  let w = 0;
  for (const ch of s) {
    const cp = ch.codePointAt(0);
    if (cp === 0x20) w += 0.3;
    else if (cp < 0x80) w += /[A-Za-z0-9]/.test(ch) ? 0.55 : 0.45;
    else w += 1;
  }
  return w;
}

function fitTopicElement(svgTpl, topicText) {
  const re = /<text([^>]*?)>\{\{TOPIC\}\}<\/text>/;
  const m = svgTpl.match(re);
  if (!m || !topicText) return svgTpl;
  const attrs = m[1];
  const get = (k, d) => {
    const mm = attrs.match(new RegExp(k + '="([^"]+)"'));
    return mm ? mm[1] : d;
  };
  const x = parseFloat(get('x', '450'));
  const y = parseFloat(get('y', '0'));
  const size = parseFloat(get('font-size', '50'));
  const wMatch = svgTpl.match(/<svg[^>]*width="(\d+)"/);
  const canvasW = wMatch ? parseFloat(wMatch[1]) : 900;
  const usable = canvasW - 80;               // 两侧各留 40px
  const wEm = displayWidth(topicText);
  const attrNoSize = attrs.replace(/\s*font-size="[^"]+"/, '');
  const escT = esc(topicText);

  let replacement;
  if (wEm * size <= usable) {
    replacement = `<text${attrs}>${escT}</text>`;
  } else if (usable / wEm >= 30) {
    const ns = Math.floor(usable / wEm);
    replacement = `<text${attrNoSize} font-size="${ns}">${escT}</text>`;
  } else {
    // 拆两行：优先在标点处断，其次在中间断
    const ns = 38;
    let split = Math.ceil(topicText.length / 2);
    for (const p of ['；', '，', '、', '：', ';', ',', ' ']) {
      const idx = topicText.indexOf(p, Math.floor(topicText.length * 0.35));
      if (idx > 0 && idx < topicText.length * 0.78) { split = idx + 1; break; }
    }
    const l1 = esc(topicText.slice(0, split).trim());
    const l2 = esc(topicText.slice(split).trim());
    const lh = Math.round(ns * 1.35);
    const y1 = Math.round(y - lh / 2 + 6);
    const y2 = Math.round(y + lh / 2 + 6);
    const attrNoSizeY = attrNoSize.replace(/\s*y="[^"]+"/, '');
    replacement =
      `<text${attrNoSizeY} font-size="${ns}" y="${y1}">${l1}</text>` +
      `<text${attrNoSizeY} font-size="${ns}" y="${y2}">${l2}</text>`;
  }
  return svgTpl.replace(re, () => replacement);
}

const tpl = fs.readFileSync(tplPath, 'utf8');
let svg = fitTopicElement(tpl, topic);
svg = svg
  .replace(/\{\{DATE\}\}/g, () => esc(date))
  .replace(/\{\{TOPIC\}\}/g, () => esc(topic))
  .replace(/\{\{SLOGAN\}\}/g, () => esc(slogan));
for (const [k, v] of Object.entries(COLOR_MAP)) svg = svg.split(k).join(v);

const resvg = new Resvg(svg, { font: { fontFiles: [fontPath, boldFontPath] }, fitTo: { mode: 'width', value: width } });
fs.writeFileSync(out, resvg.render().asPng());
console.log('cover written: ' + path.resolve(out));
