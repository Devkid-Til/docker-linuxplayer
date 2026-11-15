---
title: "标题解析：六个真实标题，拆开看内核补丁的命名语法"
date: "2026-11-12"
desc: "今日重点：标题解析——从 11-11 的 radar 里挑六条真实标题（补丁系列、pull 请求、修复集），拆前缀、拆 scope、拆动词，把「一眼读懂补丁在干什么」的标题语法拆成可复用的模板。"
column: "english"
focus: "标题解析"
tags: ["标题解析", "写作"]
blocks:
  - type: hook
    text: >-
      <strong>今日重点：🔤 标题解析</strong>——内核邮件里最快的信息是标题。会读标题的人扫一眼就知道
      「这个系列动哪个子系统、是加功能还是修 bug、大概多大」。今天从 11-11 的真实窗口里挑
      <strong>六条不同体裁的标题</strong>，拆开看它们的语法骨架。

  - type: divider
    label: "🔤 六个真实标题"
    kind: primary

  - type: quote
    title: "① 新功能 · Add"
    meta: "〔11-12 06:34 北京〕· Rust SR-IOV v6 封面"
    link: "https://lore.kernel.org/dri-devel/<20261111223337.508989-1-xinmengs@nvidia.com>/"
    text: >-
      [PATCH v6 00/11] Add Rust PCI SR-IOV support

  - type: quote
    title: "② 安全修复 · 否定祈使"
    meta: "〔11-11 08:19 北京〕· psp 明文外发修复"
    link: "https://lore.kernel.org/netdev/<20261111001831.3710881-1-toddfreed@meta.com>/"
    text: >-
      [PATCH net v5 0/8] psp, tls: don't send offloaded contents in cleartext

  - type: quote
    title: "③ 重构 · X instead of Y"
    meta: "〔11-12 04:30 北京〕· netfs 换掉 folio_queue"
    link: "https://lore.kernel.org/linux-fsdevel/<20261111203034.2126314-1-dhowells@redhat.com>/"
    text: >-
      [PATCH v17 00/17] netfs, iov_iter: Use a chain of bio_vec arrays instead of folio_queue

  - type: quote
    title: "④ 拉取请求 · GIT PULL"
    meta: "〔11-12 01:15 北京〕· 7.5 媒体树 pull"
    link: "https://lore.kernel.org/linux-media/<avSh-mkOAZpq6swU@zed>/"
    text: >-
      [GIT PULL FOR 7.5] AMS-OSRAM Mira220 and Mira016 drivers

  - type: quote
    title: "⑤ 修复集 · assorted fixes"
    meta: "〔11-12 01:56 北京〕· userfaultfd 杂项修复"
    link: "https://lore.kernel.org/linux-mm/<20261111-uffd-state-fixes-v1-0-00713d368976@columbia.edu>/"
    text: >-
      [PATCH 00/12] userfaultfd: assorted fixes (part 1)

  - type: quote
    title: "⑥ 清理 · clean up"
    meta: "〔11-11 08:43 北京〕· writeback connector 初始化"
    link: "https://lore.kernel.org/dri-devel/<20261111-wb-drop-encoder-v8-0-62948ed87d13@oss.qualcomm.com>/"
    text: >-
      [PATCH v8 00/10] drm: writeback: clean up writeback connector initialization

  - type: paragraph
    text: >-
      <strong>先看方括号。</strong><code>[PATCH v6 00/11]</code> 三段各有含义：
      <code>PATCH</code> 是体裁（RFC / RESEND / GIT PULL 同理）、<code>v6</code> 是第几版
      （没有 vN 就是首版）、<code>00/11</code> 说明它是 <strong>11 帖系列的封面信</strong>
      （单发补丁不写 M/N）。第 4 条 <code>[GIT PULL FOR 7.5]</code> 是维护者给 Linus 的拉取请求——
      <strong>方括号里的内容决定这封信该由谁处理</strong>。

  - type: paragraph
    text: >-
      <strong>再看冒号前的 scope。</strong><code>psp, tls:</code> 两个子系统并列；
      <code>netfs, iov_iter:</code> 同理；<code>drm: writeback:</code> 是层级式（子系统: 子模块）；
      <code>userfaultfd:</code> 单模块。scope 的规矩是<strong>「谁要改，就写谁」</strong>——
      评审靠它决定要不要点开。

  - type: paragraph
    text: >-
      <strong>最后看动词。</strong>六条标题的动词各有讲究：<code>Add Rust PCI SR-IOV support</code>
      （加新功能，Add 打头）、<code>don't send offloaded contents in cleartext</code>
      （<strong>否定祈使</strong>，直接点出要禁止的错误行为）、<code>Use a chain of bio_vec arrays
      instead of folio_queue</code>（<strong>X instead of Y</strong> 是最强的重构标题模板：
      一句话讲清新旧）、<code>assorted fixes</code>（修复集：承认没有单一主题）、
      <code>clean up writeback connector initialization</code>（清理类，clean up）。

  - type: highlight
    title: "阅读拆点 · 四个可复用的标题模板"
    meta: "同上六条 · 学会抓重点"
    link: "https://lore.kernel.org/dri-devel/<20261111223337.508989-1-xinmengs@nvidia.com>/"
    points:
      - label: "Add <feature> support（新功能）"
        text: "最简形态。变体：<code>Add support for X</code>、<code>Introduce X</code>。判断标准：Add 后面跟的是名词短语（功能名），不是句子——标题不是语法练习，是索引。"
      - label: "don't <bad behavior>（否定祈使）"
        text: "<code>don't send offloaded contents in cleartext</code>——修复类标题的强形态：不描述改了什么，直接说<strong>不许发生什么</strong>。读者立刻知道这是安全/正确性修复。"
      - label: "Use X instead of Y（重构）"
        text: "<code>Use a chain of bio_vec arrays instead of folio_queue</code>——新旧对照一应俱全，评审不用点开就看懂动机。任何「换实现」的系列都该套这个模板。"
      - label: "assorted fixes (part 1)（修复集）"
        text: "<code>userfaultfd: assorted fixes (part 1)</code>——诚实声明「这是杂项集合」。看起来弱，其实是优点：不假装有主线，评审也按单条判断。(part 1) 还预告了后续。"
      - label: "彩蛋：GIT PULL FOR <version>"
        text: "维护者 pull 请求的标题格式：<code>[GIT PULL FOR 7.5]</code> + 一句话内容（<code>AMS-OSRAM Mira220 and Mira016 drivers</code>）。FOR 版本号说明目标窗口——合并窗口期间每天几十封都是这个形状。"

  - type: divider
    label: "✨ 辅助彩蛋（写作）"
    kind: section

  - type: highlight
    title: "写作彩蛋 · 从标题反推一封好封面信"
    meta: "同系列 · 标题与封面信的呼应"
    link: "https://lore.kernel.org/dri-devel/<20261111223337.508989-1-xinmengs@nvidia.com>/"
    points:
      - label: "原则"
        text: "标题承诺的范围，封面信必须兑现：标题写 <code>Add Rust PCI SR-IOV support</code>，封面信就得回答「支持到什么程度、还差什么」；标题写 <code>assorted fixes</code>，封面信就逐条列清楚。"
      - label: "可复用句式"
        text: "<code>This series adds &lt;X&gt;.</code> / <code>This series fixes &lt;Y&gt;.</code>——封面信第一句与标题同构，是评审最舒服的开场（我们精读过的 qda 封面信就是 <code>This series adds QDA...</code>）。"
    relevance: "和你相关：自己发系列时，先定标题动词（Add/Fix/Use X instead of Y/clean up），封面信自然有骨架可写。"

  - type: divider
    label: "✍️ 今日练习"
    kind: section

  - type: exercise
    text: "标题改写（每题一句英文）：① 把「修了 sockmap 的好几个 bug」改写成符合内核习惯的标题（提示：assorted 或按主题归类）。② 把一个「用新结构替换旧结构」的系列写成 X instead of Y 模板（提示：Use ... instead of ...）。③ [PATCH v6 00/11] 里的三段信息分别是什么？（提示：体裁/版本/系列位置）"
    answer: "参考答案（仿写示范，言之成理即可）：① bpf, sockmap: assorted fixes for verdict and redirect handling（或按主题拆成多个系列）。② mm: Use a chain of folios instead of page lists（示意）。③ 体裁 = PATCH（普通补丁，非 RFC/pull）；版本 = v6（第六版）；系列位置 = 00/11（11 帖系列的第 0 帖，即封面信）。"
    source: "[PATCH v6 00/11] Add Rust PCI SR-IOV support / [PATCH 00/12] userfaultfd: assorted fixes (part 1) / [PATCH v17 00/17] netfs, iov_iter: Use a chain of bio_vec arrays instead of folio_queue"
    link: "https://lore.kernel.org/dri-devel/<20261111223337.508989-1-xinmengs@nvidia.com>/"

  - type: closing
    tagline: "Read the brackets, the scope, the verb — a kernel title is a data structure, not a sentence."
    source: "素材：lore.kernel.org 11-11 窗口（Rust SR-IOV / psp / netfs / Mira220 pull / userfaultfd / writeback）· 内核英语 · 每日一篇"
---
