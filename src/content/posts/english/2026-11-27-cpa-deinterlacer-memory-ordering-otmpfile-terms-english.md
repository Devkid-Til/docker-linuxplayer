---
title: "术语卡：CPA、deinterlacer、memory ordering、O_TMPFILE"
date: "2026-11-27"
desc: "今日重点：术语卡——四张从 11-26/27 真实补丁里拔出来的卡片：mm 的页属性变更 CPA、RK3588 的去隔行 IEP2、dma-fence 时间戳的内存序、FAT 的 O_TMPFILE。每张配一句可背的原文，链接直达具体那一帖。"
column: "english"
focus: "术语卡"
tags: ["术语卡", "地道表达"]
blocks:
  - type: hook
    text: >-
      <strong>今日重点：🗂️ 术语卡</strong>——术语不背字典定义，背<strong>补丁里的那一句</strong>。
      今天四张卡全部取自 11-26/27 上清单的真实补丁正文，链接全部指向具体那一帖（不是系列封面）：
      改内核页属性的 <strong>CPA</strong>、把隔行帧变逐行的 <strong>deinterlacer</strong>、
      时间戳读写的 <strong>memory ordering</strong>、不落盘的临时文件 <strong>O_TMPFILE</strong>。
      四个词分属 mm / media / dma-buf / fs 四个域——今天内核的主旋律：<strong>把「一直在裸奔」的老语义补成显式契约</strong>。

  - type: divider
    label: "🗂️ 卡一：CPA（Change Page Attributes）"
    kind: primary

  - type: quote
    title: "真实原文 · 54 帖大系列给 CPA 核心写文档（54/54）"
    meta: "linux-mm · [PATCH RFC v2 54/54] mm/pageattr: document CPA core and the architecture hooks · 〔11-26 19:23 北京〕"
    link: "https://lore.kernel.org/linux-mm/<20261126-generic-set-memory-v0-1-v2-54-723f1e33c3d8@kernel.org>/"
    text: >-
      CPA walks the kernel page tables, determines at what level the
      protection change must be done, splits large mappings if necessary and
      updates the protection of the requested range.

  - type: paragraph
    text: >-
      <strong>CPA</strong>（Change Page Attributes，页属性变更）是 <code>set_memory_*()</code> 家族的发动机——
      改内核映射的读/写/可执行权限，最终都走到它。同一段文档给了它正式定位：
      <em>change_page_attr() and change_page_attr_noflush(), or CPA for short, implement the
      generic part of these APIs and leave the page table specifics to the architecture</em>
      （CPA 实现这些 API 的通用部分，把页表细节留给架构层）。
      机制一句话：<strong>遍历页表 → 定层级 → 必要时拆大映射 → 改属性</strong>。
      拆大映射的取舍也写在文档里：<em>A large page stays intact when a request changes all of it
      the same way, and is split only when a request changes a part of it</em>——整页同改就不拆，只改一部分才拆。
      这条 54 帖系列正在把 x86 祖传的 CPA 抽成通用核心，arm64/s390 跟着接入。
      语境翻译：protection change 译「属性/权限变更」；split large mappings 译「拆分大映射」，不译「分裂」。

  - type: divider
    label: "🗂️ 卡二：deinterlacer 与 interlaced→progressive"
    kind: section

  - type: quote
    title: "真实原文 · RK3568/RK3588 新增 IEP2 去隔行驱动（3/4，内含驱动文档）"
    meta: "linux-media · [PATCH v5 3/4] media: rockchip: Add IEP2 deinterlacer driver · 〔11-27 03:51 北京〕"
    link: "https://lore.kernel.org/linux-media/<20261126-iep2-v5-3-3deac0976f10@gmail.com>/"
    text: >-
      The rockchip-iep2 driver supports the IEP2 deinterlacer of the RK3568 and
      RK3588 as a V4L2 mem2mem device. OUTPUT takes interlaced frames, CAPTURE
      returns progressive frames in the same format.

  - type: paragraph
    text: >-
      <strong>deinterlacer</strong>（去隔行器）干的事一句话说清：<strong>隔行进，逐行出</strong>。
      <strong>interlaced</strong>（隔行）是老电视时代的遗产：一帧拆成 top/bottom 两个场分两次传；
      <strong>progressive</strong>（逐行）是现代显示的一次画满一整帧。
      这帖把它做成 V4L2 <strong>mem2mem</strong>（memory-to-memory，内存到内存）设备——
      不进摄像头也不接屏幕，OUTPUT 队列喂隔行帧、CAPTURE 队列收逐行帧，纯内存变换。
      文档里还有个硬件怪癖值得背：<em>The hardware reads past the end of the source image,
      so the OUTPUT sizeimage is 4 KiB larger than the image</em>——硬件会读越过源图末尾，
      所以 OUTPUT 缓冲区要<strong>多留 4 KiB 尾部余量</strong>（tail padding）。
      语境翻译：frame 译「帧」、field 译「场」；reads past the end 译「读越界/读过头」，是硬件行为描述不是 bug 定性。

  - type: divider
    label: "🗂️ 卡三：memory ordering 与 fence timestamp"
    kind: section

  - type: quote
    title: "真实原文 · dma-fence 时间戳热修（1/3）"
    meta: "linux-media · [PATCH 1/3] dma-buf: dma-fence: Hot-fix timestamp misordering · 〔11-27 01:21 北京〕"
    link: "https://lore.kernel.org/linux-media/<20261126172046.2473303-3-phasta@kernel.org>/"
    text: >-
      fence timestamps can be written and read without any memory ordering
      since, presumably, forever. This can cause real bugs, other than false
      accounting, for parties whose algorithms depend on the timestamp.

  - type: paragraph
    text: >-
      <strong>memory ordering</strong>（内存序）是并发编程的底层契约：没有它，
      CPU 和编译器都可以 reorder（重排）读写，另一个核看到的数据就是旧的。
      这帖自曝家丑：dma_fence 的时间戳<strong>「大概从有它起」就没有任何内存序保护</strong>，
      靠时间戳做决策的模块（如调度记账）可能拿到错乱的值——
      <em>other than false accounting</em>（除了记账出错之外）还能造成真 bug。
      修法分两步：先 hot-fix（热修）打上内存序以便回移植 stable，主线再谈更彻底的方案。
      <strong>misordering</strong>（错序）是 ordering 的反向词：不是「没顺序」，是「顺序被看错了」。
      语境翻译：backport 译「回移植」；false accounting 译「记账失真」，accounting 在内核里常指资源统计。

  - type: divider
    label: "🗂️ 卡四：O_TMPFILE 与 first name"
    kind: section

  - type: quote
    title: "真实原文 · FAT 支持 O_TMPFILE（0/4 封面，正文在封面）"
    meta: "linux-fsdevel · [PATCH 0/4] fat: support O_TMPFILE · 〔11-27 06:16 北京〕"
    link: "https://lore.kernel.org/linux-fsdevel/<20261126-work-fat-tmpfile-v1-0-3bca7b2dbc20@kernel.org>/"
    text: >-
      Currently, every O_TMPFILE open on FAT fails with EOPNOTSUPP and
      userspace falls back to creating a named temporary file and renaming it
      into place.

  - type: paragraph
    text: >-
      <strong>O_TMPFILE</strong> 是 open(2) 的一个旗标：创建一个<strong>没有名字的临时文件</strong>——
      写完内容之前它不落进任何目录，天然免疫「临时文件被抢注」的竞态。
      过去 FAT 上它直接吃 <strong>EOPNOTSUPP</strong>（操作不支持），用户态只能退而求其次：
      <em>falls back to creating a named temporary file and renaming it into place</em>
      （退回「先建命名临时文件、写完 rename 到位」的老路）。
      系列最妙的一笔是 <strong>linkat()</strong>：<em>FAT has no hard links so I added a
      ->link() that only gives an O_TMPFILE its first name</em>——
      FAT 没有硬链接，于是这个 ->link() 只干一件事：<strong>给无名文件它的「第一个名字」</strong>（first name）。
      systemd 的 bootctl 写 ESP 分区正好走这条路。
      语境翻译：rename it into place 译「重命名到位」；named 在此译「有名字的」，不译「被命名的」。

  - type: divider
    label: "✨ 辅助彩蛋 · 地道表达"
    kind: section

  - type: paragraph
    text: >-
      <strong>「since, presumably, forever」</strong>（卡三原文）——presumably（据推测）插在句中是内核邮件的经典谦逊式吐槽：
      意思是「我懒得去考古了，但大概率<strong>从这东西诞生那天起就这样</strong>」。
      一个副词把「老包袱」的无奈写活了，比 "this has always been broken" 多一层克制。
      写邮件描述陈年 bug 时可以直接借用：<em>This has been racy since, presumably, forever.</em>（仿写示范）

  - type: divider
    label: "✍️ 今日练习"
    kind: section

  - type: exercise
    text: "① CPA 的全称是什么？它在 set_memory_*() 体系里管哪部分、不管哪部分？（用 implement ... leave ... 句型作答）② IEP2 作为 mem2mem 设备，OUTPUT 队列吃什么帧、CAPTURE 队列吐什么帧？③ dma-fence 时间戳 bug 的根源是什么？（用 without 短语作答）④ O_TMPFILE 打开失败时，用户态退回的老做法是什么？（用 fall back to 句型作答）"
    answer: "参考答案：① CPA = Change Page Attributes; it implements the generic part of these APIs and leaves the page table specifics to the architecture. ② OUTPUT takes interlaced frames, CAPTURE returns progressive frames in the same format. ③ Fence timestamps can be written and read without any memory ordering. ④ Userspace falls back to creating a named temporary file and renaming it into place."
    source: "change_page_attr() and change_page_attr_noflush(), or CPA for short, implement the generic part of these APIs and leave the page table specifics to the architecture. / OUTPUT takes interlaced frames, CAPTURE returns progressive frames in the same format. / fence timestamps can be written and read without any memory ordering since, presumably, forever. / userspace falls back to creating a named temporary file and renaming it into place."
    link: "https://lore.kernel.org/linux-mm/<20261126-generic-set-memory-v0-1-v2-54-723f1e33c3d8@kernel.org>/"

  - type: closing
    tagline: "Learn the sentence, not the glossary — a term you can quote is a term you can use."
    source: "素材：lore.kernel.org 11-26/27 窗口（generic-set-memory v2 54/54 · iep2 v5 3/4 · dma-fence timestamp 1/3 · fat tmpfile 0/4）· 内核英语 · 每日一篇"
---
