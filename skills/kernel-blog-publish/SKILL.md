---
name: kernel-blog-publish
description: 发布文章到 kernel-blog（Linux 内核玩家博客 + 公众号同源）。当用户要"发篇文章""发到博客""发布新内容""写一篇发出去""推一篇到线上"时使用。负责 source 文件创建、blocks schema 校验、本地预览、提交推送、上线部署的完整链路。写作风格与排版细节走 wechat-article skill，内核日报选题走 kernel-patch-radar skill。
---

# kernel-blog 发布流程

仓库：`github.com:Devkid-Til/docker-linuxplayer.git`
本机路径：`~/ws-mac/github/kernel-blog`（与 Linux 侧 `~/ws-linux/github/kernel-blog` 同一目录）

博客与公众号共用同一份 source：`src/content/posts/*.md` 的 blocks 结构。

## 硬性规则：人工撰写的文章，先给预览链接

**任何由人发起撰写的文章（站长手记、公众号稿、非自动化产出的内容），在提交之前必须先起本地服务并把链接给用户，等用户明确确认后才 commit。**

```bash
npm run dev          # astro dev，默认 http://localhost:4321
```

- 链接格式：`http://localhost:4321/posts/<slug>/`
- 未得到用户确认，不要 `git commit`——post-commit 会直接触发构建和上线。
- 自动化产出的内容（kernel-patch-radar 日报/周报）按原有流程走，不受此条约束。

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
column: "daily"        # daily|weekly|monthly|quarterly|yearly|english|journal
tags: ["net", "media"]  # 必须落在该栏目的受控词表内，见下方规则 4
blocks:
  - type: hook
    text: >-
      开篇导语，支持内联 HTML：<strong>加粗</strong>、<mark>主色强调</mark>、<code>行内代码</code>

  - type: closing
    tagline: "结尾一句话"
    source: "出处"
---
```

**注意最后的 `---`**：整篇文章的内容都在 frontmatter 里（`blocks` 是 frontmatter 的一部分），文件末尾必须有闭合的 `---`。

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

### 4. 五条硬规则（校验会拦）

1. **frontmatter 必须以 `---` 收尾**。漏掉结尾的 `---`，Astro 会把整篇当成无 frontmatter，报的却是「title/date/desc/tags Required」——错误信息误导性极强，实际原因是没闭合。
2. **code 块的 text 用 `|-` 不能用 `>-`**。折叠标量会把多行压成一行，`validate-blocks.mjs` 源码级扫描直接报错。
3. **image 块的 src 必须指向** `kernelplayer.oss-cn-beijing.aliyuncs.com`，且文件必须真实存在（构建期发 HEAD 请求，404 即失败）。无 src 只写 alt 是合法的文字占位。
4. **`tags` 按栏目走受控词表**（定义在 `src/column.ts`，不在表内会被 Astro schema 拒绝）：

   | column | 可用 tags |
   |---|---|
   | `daily` 日报 | media、DRM、mm、PCI、net、fs、virtio、Rust、LSM、block、arch、sched、driver-core |
   | `weekly` 周报 | 内存管理、进程调度、PCI/总线、架构动向、版本/发布、社区/生态 |
   | `monthly` 月报 | 月度盘点、趋势观察、数据指标 |
   | `quarterly` 季报 | 季度盘点、趋势观察、里程碑 |
   | `yearly` 年报 | 年度盘点、生态回顾、里程碑 |
   | `english` 内核英语 | 标题解析、术语卡、地道表达、阅读、写作、口语 |
   | `journal` 站长手记 | 日志、教程、笔记、感谢、随想 |

   报错长这样：`tags: 标签「X」不在 journal 栏目受控词表内。可用：...`

5. **`english` 栏目额外要求 `focus`**：`focus` 必填且在词表内，而且必须同时出现在 `tags` 里（主维度）。

**block 必填字段（构建期校验）**：`headline`/`highlight` 要有 `points[]`；`toc`/`more` 要有 `items[]`；`hook`/`paragraph`/`quote`/`code` 要有 `text`；`closing` 要有 `tagline`；`image` 要有 `alt`；`exercise` 要有 `text` 和 `answer`。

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

人工撰写的文章，**把 `http://localhost:4321/posts/<slug>/` 给用户，等确认后再进第 7 步**。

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
