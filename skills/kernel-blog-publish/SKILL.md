---
name: kernel-blog-publish
description: 发布文章到 kernel-blog（Linux 内核玩家博客 + 公众号同源）。当用户要"发篇文章""发到博客""发布新内容""写一篇发出去""推一篇到线上"时使用。负责 source 文件创建、blocks schema 校验、本地预览、提交推送、上线部署的完整链路。写作风格与排版细节走 wechat-article skill，内核日报选题走 kernel-patch-radar skill。
---

# kernel-blog 发布流程

仓库：`github.com:Devkid-Til/docker-linuxplayer.git`
本机路径：`~/ws-mac/github/kernel-blog`（与 Linux 侧 `~/ws-linux/github/kernel-blog` 同一目录）

博客与公众号共用同一份 source：`src/content/posts/*.md` 的 blocks 结构。

## 发布步骤

### 1. 先同步

```bash
cd ~/ws-mac/github/kernel-blog && git pull --rebase
```

云端每天有定时提交（如 `chore(data): refresh board activity stats`），不先拉会和它撞。

### 2. 建文件

路径 `src/content/posts/YYYY-MM-DD-slug.md`，slug 用英文短横线。

```yaml
---
title: "标题（可中文）"
date: "YYYY-MM-DD"
desc: "一句话摘要"
column: "daily"        # daily | weekly | monthly | journal
tags: ["net", "media", "DRM", "mm", "fs", "PCI", "LSM", "block", "arch", "sched"]
blocks:
  - type: hook
    text: >-
      开篇导语，支持内联 HTML：<strong>加粗</strong>、<mark>主色强调</mark>、<code>行内代码</code>
```

### 3. blocks 可用类型（12 种）

| type | 必填 | 可选 | 用途 |
|---|---|---|---|
| `hook` | text | — | 开篇导语 |
| `paragraph` | text | — | 正文段落 |
| `headline` | title, meta, points[] | verdict, link | 头条条目 |
| `highlight` | title, points[] | meta, relevance, link | 重点条目 |
| `divider` | label | kind(`primary`/`section`), mono | 分节 |
| `toc` | items[]({label,text}) | — | 目录 |
| `more` | items[]({text,time?,link?}) | title | 简讯列表 |
| `quote` | text | — | 引用 |
| `code` | text | lang | 代码（**text 必须用 `\|-`**） |
| `image` | alt | src | 配图（src 只能是 OSS） |
| `closing` | tagline, source | — | 结尾 |
| `exercise` | text, answer | source, link | 练习题（答案折叠） |

`points[]` 的元素是 `{label, text}`。

### 4. 两条硬规则（校验会拦）

1. **code 块的 text 用 `|-` 不能用 `>-`**。折叠标量会把多行压成一行，`validate-blocks.mjs` 源码级扫描直接报错。
2. **image 块的 src 必须指向** `kernelplayer.oss-cn-beijing.aliyuncs.com`，且文件必须真实存在（构建期发 HEAD 请求，404 即失败）。无 src 只写 alt 是合法的文字占位。

### 5. 封面与配图

```bash
npm run oss cover.png kernel-blog/YYYY-MM-DD/cover.png
```

上传后用返回的 OSS 公网 URL 填进 image 块的 `src`。

### 6. 校验与预览

```bash
npm run prebuild     # 跑 validate-blocks.mjs
npm run dev          # http://localhost:4321
```

### 7. 提交（自动上线）

```bash
git add -A && git commit -m "content: add <English summary>"
```

`post-commit` hook 会自动 `build → rsync 到部署目标（见 scripts/deploy.sh）→ 健康检查 → 哈希校验`。**提交即上线。**

### 8. 推远端

```bash
git push
```

## 门禁与逃生口

- `pre-commit` 跑 `check-timestamps.mjs`、`check-recap-numbers.mjs`，检查链接和数字，不过会被拦。
- `commit-msg` 要求 **subject 纯 ASCII**（中文会被拒），并自动追加 `Signed-off-by: Jiaqi Shi <shijiaqi_develop@163.com>`。
- `SKIP_DEPLOY=1 git commit ...` — 只提交不部署。
- `SKIP_PRECOMMIT=1 git commit ...` — 跳过门禁（会打警告）。
- merge commit 不触发自动部署，合并后需手动 `bash scripts/deploy.sh`。

## 公众号

同一份 source 渲染：

```bash
node scripts/render-wechat.mjs YYYY-MM-DD --out
```

标题、摘要、封面多风格建议由 wechat-article skill 产出。

## 排错

| 现象 | 原因 | 处理 |
|---|---|---|
| `prebuild` 报 folded 标量 | code 块用了 `>-` | 改成 `\|-` |
| 报 image src host 不对 | 用了非 OSS 地址 | 上传 OSS 后换 URL |
| 报 image 404 | 图没传或路径写错 | `npm run oss` 重传 |
| commit 被 commit-msg 拒 | subject 含中文 | 改英文 subject |
| commit 成功但线上没变 | deploy 失败被 hook 吞掉 | 手动 `bash scripts/deploy.sh` 看输出 |
| push 被拒 | 云端任务先提交了 | `git pull --rebase` 后重推 |
