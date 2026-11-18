---
title: "标题解析：六条真标题里的介词——一个词决定因果结构"
date: "2026-11-18"
desc: "今日重点：标题解析——方括号、前缀、动词都拆过了，今天只盯介词。六条真实补丁标题，六种关系：on 触发、in 范围、out of 来源、for 对象、with 搭配、instead of 替代。介词一换，标题的因果结构就变了。"
column: "english"
focus: "标题解析"
tags: ["标题解析", "术语卡"]
blocks:
  - type: hook
    text: >-
      <strong>今日重点：🔤 标题解析</strong>——前面几期拆过方括号、冒号前的 scope、动词；
      今天只盯一个更小的零件：<strong>介词</strong>。它不改变谁在做动作，却决定动作的
      <strong>时间、范围、来源、对象、目的、搭配与替代关系</strong>。今天六条主线标题、外加两组对照，
      同一个介词在不同语境里还能换关系——读完再看任何标题，你会先找介词。

  - type: divider
    label: "🔤 六个真实标题"
    kind: primary

  - type: quote
    title: "① on · 触发事件"
    meta: "netdev · David Wu（Rockchip）· 〔11-17 12:28 北京〕· 单帖"
    link: "https://lore.kernel.org/netdev/<20261117042754.96177-1-david.wu@rock-chips.com>/"
    text: >-
      [PATCH net-next] net: stmmac: dwmac4: schedule RX NAPI on Receive Buffer Unavailable

  - type: quote
    title: "② in · 作用域"
    meta: "linux-mm · 〔11-18 02:31 北京〕· v2 系列封面"
    link: "https://lore.kernel.org/linux-mm/<20261117-huge-pfnmap-fault-races-v2-0-276007e73bcb@kernel.org>/"
    text: >-
      [PATCH v2 0/4] mm: fix races between huge and non-huge faults in PFN mappings

  - type: quote
    title: "③ out of · 迁移来源"
    meta: "linux-mm · Muchun Song（ByteDance）· 〔11-17 20:07 北京〕· v2 系列封面"
    link: "https://lore.kernel.org/linux-mm/<20261117120627.50601-1-songmuchun@bytedance.com>/"
    text: >-
      [PATCH v2 0/7] KMSAN: Move per-page metadata out of struct page

  - type: quote
    title: "④ for · 对象"
    meta: "netdev · 〔11-17 20:40 北京〕· v22 系列封面"
    link: "https://lore.kernel.org/netdev/<20261117123956.11981-1-ansuelsmth@gmail.com>/"
    text: >-
      [PATCH net-next v22 00/15] net: pcs: Introduce support for fwnode PCS

  - type: quote
    title: "⑤ with · 搭配对象"
    meta: "netdev · Björn Töpel · 〔11-18 00:47 北京〕· 系列封面"
    link: "https://lore.kernel.org/netdev/<20261117164700.2157816-1-bjorn@kernel.org>/"
    text: >-
      [PATCH net-next 0/7] XDP with io_uring zero-copy RX and devmem

  - type: quote
    title: "⑥ instead of · 替代"
    meta: "linux-fsdevel · 〔11-18 01:20 北京〕· v18 系列封面"
    link: "https://lore.kernel.org/linux-fsdevel/<20261117171958.2982801-1-dhowells@redhat.com>/"
    text: >-
      [PATCH v18 00/17] netfs, iov_iter: Use a chain of bio_vec arrays instead of folio_queue

  - type: divider
    label: "🔤 六种关系，逐个拆"
    kind: primary

  - type: paragraph
    text: >-
      <b>① on = 触发事件（什么时候做）。</b><br>
      标题：<code>schedule RX NAPI on Receive Buffer Unavailable</code>。
      <code>on</code> 后面接的是中断源名——RBU（Receive Buffer Unavailable，接收缓冲不可用）中断。
      标题因此回答了「什么时候调度 RX NAPI」：不是轮询、不是定时，而是 RBU 中断到来时。<br>
      这封邮件的正文里，作者自己写的句子是
      <code>Schedule the RX NAPI when the RBU interrupt is received, aligning the dwmac4
      behaviour with XGMAC</code>——正文用 <code>when</code> 从句，标题用 <code>on</code> +
      事件名。同一件事的两种语域：正文要完整，标题要短。<code>on</code> 把条件压成一个名词短语，
      扫读成本最低。<br>
      来源：<a href="https://lore.kernel.org/netdev/&lt;20261117042754.96177-1-david.wu@rock-chips.com&gt;/">David Wu，11-17 12:28 北京</a>

  - type: paragraph
    text: >-
      <b>② in = 作用域（在哪里面发生）。</b><br>
      标题：<code>fix races between huge and non-huge faults in PFN mappings</code>。
      <code>in PFN mappings</code> 划定竞争发生的范围——不是所有页表路径，而是 PFN 映射这一块。
      读者立刻知道补丁的边界。<br>
      同样一个 <code>in</code>，换个语境就换了关系：<code>don't send offloaded contents in
      cleartext</code>（psp/tls 卸载修复）里的 <code>in</code> 不是位置，是<b>形式</b>——
      「以明文形式」发送。区分方法：<code>in</code> 后面接流程、数据结构、代码区域 → 作用域；
      接介质、编码、形态 → 形式。
      <a href="https://lore.kernel.org/netdev/&lt;20261117203137.804424-1-toddfreed@meta.com&gt;/">psp, tls 原文</a>

  - type: paragraph
    text: >-
      <b>③ out of = 迁移来源（从哪儿搬走）。</b><br>
      标题：<code>Move per-page metadata out of struct page</code>。
      <code>move X out of Y</code> 给出的是<b>起点</b>：元数据原本住在 <code>struct page</code> 里。
      搬到哪？标题没说——那是补丁正文的事（这套 v2 把它搬进 <code>page_ext</code>）。
      标题只负责把「从哪里搬出」讲清楚，因为那是评审判断影响面的关键。<br>
      配套句式是 <code>move X to Y</code>：标题选择 <code>out of</code> 还是 <code>to</code>，
      等于选择先告诉读者「旧位置」还是「新位置」。这条标题选了旧位置——读者对现状最熟，
      「从 struct page 搬出」一句话就能定位影响面；终点留给正文展开。

  - type: paragraph
    text: >-
      <b>④ for = 对象（给谁的）。</b><br>
      标题：<code>Introduce support for fwnode PCS</code>。
      <code>support for X</code> 是固定搭配，<code>for</code> 引出被支持的对象：
      用 fwnode 描述的 PCS。<br>
      对比另一种 <code>for</code>：<code>Rework VM update ops for batching and explicit sync</code>
      里的 <code>for</code> 是<b>目的</b>——重构是为了支持批量化与显式同步。判断方法：
      <code>support for</code> 后面接的是被支持的对象；<code>for</code> + 动名词/目标
      （for batching）说的是做这件事要达到什么目的。
      <a href="https://lore.kernel.org/dri-devel/&lt;20261117-prt-explicit-sync-v2-0-bb3851cb6a0c@pixelcluster.dev&gt;/">amdgpu 原文</a>

  - type: paragraph
    text: >-
      <b>⑤ with = 搭配对象（和谁一起用）。</b><br>
      标题：<code>XDP with io_uring zero-copy RX and devmem</code>。
      <code>with</code> 把两样东西放进同一个标题：XDP，以及 io_uring 零拷贝 RX / devmem 这两类
      内核不可读的内存。它表达的是<b>能力组合</b>——XDP 现在可以和这些内存一起工作；
      不是「XDP 改了它们」。<br>
      写标题时，<code>with</code> 与 <code>for</code> 最容易混：<code>for</code> 指向对象或目的，
      <code>with</code> 指向共同参与者。前者是单边关系，后者是双边协作。

  - type: paragraph
    text: >-
      <b>⑥ instead of = 替代（换掉了谁）。</b><br>
      标题：<code>Use a chain of bio_vec arrays instead of folio_queue</code>。
      <code>Use A instead of B</code> 一句话交代方案与被替掉的旧结构，而且把新方案放在前面——
      读者先看到「现在用什么」。<br>
      对比同义的 <code>Replace B with A</code>：旧结构在前、新方案在后，读起来是「拆旧」；
      <code>Use A instead of B</code> 是「立新」。同一改动，两种标题的情绪不同；
      重构类补丁更常用后者，因为它先讲清楚新方案是什么。

  - type: highlight
    title: "可复用句式卡 · 六个介词模板"
    meta: "六封原文 · 各取一句"
    points:
      - label: "verb … on <event>"
        text: "触发事件。例：<code>schedule RX NAPI on Receive Buffer Unavailable</code>。适合中断处理、状态机迁移——标题里直接写出事件名，读者秒懂触发条件。<a href=\"https://lore.kernel.org/netdev/&lt;20261117042754.96177-1-david.wu@rock-chips.com&gt;/\">原文</a>"
      - label: "verb … in <scope>"
        text: "作用域或形式。例：<code>races … in PFN mappings</code>（范围，<a href=\"https://lore.kernel.org/linux-mm/&lt;20261117-huge-pfnmap-fault-races-v2-0-276007e73bcb@kernel.org&gt;/\">原文</a>）、<code>in cleartext</code>（形式，<a href=\"https://lore.kernel.org/netdev/&lt;20261117203137.804424-1-toddfreed@meta.com&gt;/\">原文</a>）。写标题时先问：这个 in 是「在哪里」还是「以什么形式」。"
      - label: "move X out of Y"
        text: "迁移来源。例：<code>Move per-page metadata out of struct page</code>。标题只报起点，终点留给正文；读者对旧位置的熟悉度决定这个选择。<a href=\"https://lore.kernel.org/linux-mm/&lt;20261117120627.50601-1-songmuchun@bytedance.com&gt;/\">原文</a>"
      - label: "support for X / … for <goal>"
        text: "<code>for</code> 的两副面孔：对象（<code>support for fwnode PCS</code>，<a href=\"https://lore.kernel.org/netdev/&lt;20261117123956.11981-1-ansuelsmth@gmail.com&gt;/\">原文</a>）与目的（<code>for batching and explicit sync</code>，<a href=\"https://lore.kernel.org/dri-devel/&lt;20261117-prt-explicit-sync-v2-0-bb3851cb6a0c@pixelcluster.dev&gt;/\">原文</a>）。看 for 后面接的是名词对象还是目标。"
      - label: "X with Y"
        text: "搭配对象。例：<code>XDP with io_uring zero-copy RX and devmem</code>。表达「可以一起用」，不是「改了对方」；与 for 的单向关系区分开。<a href=\"https://lore.kernel.org/netdev/&lt;20261117164700.2157816-1-bjorn@kernel.org&gt;/\">原文</a>"
      - label: "Use A instead of B"
        text: "替代。先立新、再提旧。与 <code>Replace B with A</code> 对照使用：重构类补丁两种都常见，但前者更强调新方案。<a href=\"https://lore.kernel.org/linux-fsdevel/&lt;20261117171958.2982801-1-dhowells@redhat.com&gt;/\">原文</a>"

  - type: divider
    label: "✨ 辅助彩蛋（术语卡）"
    kind: section

  - type: highlight
    title: "术语卡 · 三个出现在标题里的词"
    meta: "同六封原文 · 一句话定义"
    points:
      - label: "RBU = Receive Buffer Unavailable"
        text: "dwmac4 的接收缓冲不可用中断：RX 环耗尽后 RX DMA 进入 suspend，不再产生普通接收中断；RBU 是这个状态下通知软件补环的信号。<a href=\"https://lore.kernel.org/netdev/&lt;20261117042754.96177-1-david.wu@rock-chips.com&gt;/\">原文</a>"
      - label: "cleartext"
        text: "明文——未加密的数据形态。标题里的 <code>in cleartext</code> 是「以明文形式」，不是加密算法的名字。<a href=\"https://lore.kernel.org/netdev/&lt;20261117203137.804424-1-toddfreed@meta.com&gt;/\">原文</a>"
      - label: "PFN mapping"
        text: "用 PFN（page frame number，页帧号）建立的映射。标题里的 <code>in PFN mappings</code> 把竞争范围限定在这类映射路径上。<a href=\"https://lore.kernel.org/linux-mm/&lt;20261117-huge-pfnmap-fault-races-v2-0-276007e73bcb@kernel.org&gt;/\">原文</a>"

  - type: divider
    label: "✍️ 今日练习"
    kind: section

  - type: exercise
    text: "标题练习（英文作答）：① dwmac4 标题里的 on 回答的是「什么时候」还是「在哪里」？② 把标题里的 on 短语改写成 when 从句，写出改写版，并说明哪个更适合当邮件标题、为什么。③ 用同样的 on 结构仿写一条你自己的中断处理补丁标题。"
    answer: >-
      参考答案：① 什么时候——on 引出触发事件（RBU 中断到来时）。② 改写版：
      net: stmmac: dwmac4: schedule RX NAPI when the receive buffer becomes unavailable。
      原标题更适合：on + 事件名把条件压成一个名词短语，比 when 从句短，扫读更快；作者正文里
      用的正是 when 从句（Schedule the RX NAPI when the RBU interrupt is received），
      可见两种语域的分工。③ 仿写示范（非真实标题）：net: stmmac: dwmac4: refill the TX
      descriptors on Transmit Buffer Unavailable。评分要点：on 后必须跟事件/短语，不是完整从句。
    source: "[PATCH net-next] net: stmmac: dwmac4: schedule RX NAPI on Receive Buffer Unavailable"
    link: "https://lore.kernel.org/netdev/<20261117042754.96177-1-david.wu@rock-chips.com>/"

  - type: closing
    tagline: "Read the preposition first: on says when, in says where or how, out of says from where, for says for what, with says with what, and instead of says what it replaces."
    source: "素材：lore.kernel.org · 六条 11-17/11-18 投递的真实补丁标题（netdev / linux-mm / linux-fsdevel）· 内核英语 · 每日一篇"
---
