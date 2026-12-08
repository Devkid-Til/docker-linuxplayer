---
title: "标题解析：=、逗号、括号、斜杠、下划线、全大写——六个符号，各替一段从句"
date: "2026-12-08"
desc: "今日重点：标题解析——动词、介词、从句尾巴都拆过了，今天拆符号层：= 写配置态、逗号追加交付物、括号标注函数、斜杠表示目录嵌套、下划线加全大写直指代码字面量。六条真实标题，看每个符号替掉了哪段从句。"
column: "english"
focus: "标题解析"
tags: ["标题解析", "写作"]
blocks:
  - type: hook
    text: >-
      <strong>今日重点：🔤 标题解析</strong>——外壳、前缀、动词、介词、从句尾巴都拆过了，今天拆最后一层：<b>符号</b>。
      内核标题里的 <code>=</code>、<code>,</code>、<code>()</code>、<code>/</code>、<code>_</code> 和全大写都不是排版装饰——
      每个符号都在替一段从句干活。六条今天雷达里的真实标题，把符号一个个展开回完整句子。

  - type: divider
    label: "🔤 六条真实标题 · 六个符号"
    kind: primary

  - type: quote
    title: "① = · 配置状态"
    meta: "〔12-07 14:17 北京〕· blk-cgroup 系列封面 · Fengnan Chang"
    link: "https://lore.kernel.org/linux-block/<cover.1796614246.git.changfengnan@bytedance.com>/"
    text: >-
      [PATCH 0/3] blk-cgroup: reduce the per-bio cost of BLK_CGROUP=y

  - type: quote
    title: "② , · 追加一件交付物"
    meta: "〔12-07 20:46 北京〕· V4L2 元数据框架 v14 封面 · Sakari Ailus"
    link: "https://lore.kernel.org/linux-media/<20261207124606.304453-1-sakari.ailus@linux.intel.com>/"
    text: >-
      [PATCH v14 00/67] Generic line based metadata support, internal pads

  - type: quote
    title: "③ () · 这是一个函数"
    meta: "〔12-08 02:24 北京〕· compaction_capture 修复系列封面"
    link: "https://lore.kernel.org/linux-mm/<20261207182441.2810512-1-kas@kernel.org>/"
    text: >-
      [PATCH 0/4] mm: page_alloc: compaction_capture() fixes

  - type: quote
    title: "④ / · 源码树的嵌套"
    meta: "〔12-07 19:48 北京〕· VFIO PCIe TPH v23 封面"
    link: "https://lore.kernel.org/linux-pci/<20261207114818.44003-1-fengchengwen@huawei.com>/"
    text: >-
      [PATCH v23 00/14] vfio/pci: Add PCIe TPH support

  - type: quote
    title: "⑤ _ · 代码里的名字"
    meta: "〔12-08 05:32 北京〕· tty nowait 系列封面 · linux-netdev"
    link: "https://lore.kernel.org/netdev/<20261207-nowait-tty-v1-0-ecbf614149f9@kernel.dk>/"
    text: >-
      [PATCH 0/6] tty: support IOCB_NOWAIT for reads and writes

  - type: quote
    title: "⑥ 全大写 · 字面量状态"
    meta: "〔12-07 07:39 北京〕· DRBD 9 重写 01/21 · Christoph Böhmwalder"
    link: "https://lore.kernel.org/linux-block/<20261206233942.344522-2-christoph.boehmwalder@linbit.com>/"
    text: >-
      [PATCH v5 01/21] drbd: mark as BROKEN during DRBD 9 rework

  - type: divider
    label: "🔤 符号逐条拆"
    kind: primary

  - type: paragraph
    text: >-
      <b>① <code>=</code> 替的是「当这个选项被编进内核」。</b><code>=y</code> 是 Kconfig 的写法：选中、编进内核（bool 符号只有 y 和未选两态；tristate 符号才另有 <code>=m</code>）。标题里 <code>of BLK_CGROUP=y</code> 展开就是 <code>of [having BLK_CGROUP enabled]</code>。作者在 cover 里把前提写全：「<i>Since commit 7693e1350b06 ("memcg: make MEMCG select BLK_CGROUP"), BLK_CGROUP=y is on in every MEMCG=y build with BLOCK=y. ... v7.4-rc4 with that commit reverted and BLK_CGROUP=n gets 2.3-13.6% more IOPS than v7.4-rc4. This series reduces that cost.</i>」（<a href="https://lore.kernel.org/linux-block/&lt;cover.1796614246.git.changfengnan@bytedance.com&gt;/">原文</a>）符号的另一半使命是取舍：标题只点被改动的 <code>=y</code> 一侧，对照组 <code>=n</code> 留在正文——标题不是实验报告。连字符也在这条标题里：<code>per-bio</code> 把短语「cost per bio」压成一个形容词，开销粒度立刻清楚——<code>bio_associate_blkg()</code> 每来一个 bio 就要过一遍。写成 <code>per bio cost</code> 也读得懂，但复合修饰语加连字符是内核标题的默认写法。

  - type: paragraph
    text: >-
      <b>② <code>,</code> 替的是「再加一件」。</b><code>Generic line based metadata support, internal pads</code> 整条没有一个动词，是纯名词短语；逗号不是列举同类项，而是「还有这个」：展开成「通用的、按行的元数据支持，以及 internal pads」。v14 的 67 个补丁确实交两样货：一是通用 line-based metadata 表达（用控制项传 CFA pattern 和 layout，mbus code 只表达传输位宽），二是 subdev 的内部 sink pad（数据从 subdev 内部来，用 SUBDEV_S_ROUTING 开关它到 source pad 的路由）。（<a href="https://lore.kernel.org/linux-media/&lt;20261207124606.304453-1-sakari.ailus@linux.intel.com&gt;/">原文</a>）两个压缩动作：逗号后面省略了重复的 support，<code>internal pads</code> 直接补位；<code>line based</code> 这个复合词没加连字符——内核标题对连字符并不严格，两个名词挨着修饰第三个名词时，把它们当一个形容词读。

  - type: paragraph
    text: >-
      <b>③ <code>()</code> 替的是「这是代码里的函数名」。</b>去掉括号读 <code>compaction_capture fixes</code>，歧义立刻出现：fixes 可以读成动词——「compaction_capture 修好了某些东西」；加上括号，配上复数 <code>fixes</code> 作名词中心词，结构钉死为「针对 compaction_capture() 的一组修复」。这条标题因此也没有动词：它承诺的是一包修复，不是某个动作。这一包修的是该函数绕过 freelist 规则的行为——不再把 HIGHATOMIC 页发给正在迁移的任务（首个补丁带 Cc stable）、defrag 模式下遵守 ALLOC_NOFRAGMENT、把整块页统一转成目标 migratetype。（<a href="https://lore.kernel.org/linux-mm/&lt;20261207182441.2810512-1-kas@kernel.org&gt;/">原文</a>）

  - type: paragraph
    text: >-
      <b>④ <code>/</code> 替的是「源码树里的嵌套路径」。</b><code>vfio/pci</code> 对应 <code>drivers/vfio/pci/</code>——「vfio 下面 pci 那一块」。斜杠表达目录嵌套（子子系统），不是「或」；也别和连字符混：<code>vfio-pci</code> 是模块名，<code>vfio/pci</code> 是目录，一个符号之差，一个可 insmod、一个是路径。后半句很常规：<code>Add PCIe TPH support</code>，给直通设备补上 TPH（TLP Processing Hints）——设备在 TLP 里携带 steering tag 提示缓存放置，虚机里的驱动此前看不到这个能力。v23 的版本号在方括号里，不进标题正文。（<a href="https://lore.kernel.org/linux-pci/&lt;20261207114818.44003-1-fengchengwen@huawei.com&gt;/">原文</a>）

  - type: paragraph
    text: >-
      <b>⑤ <code>_</code> 替的是「去代码里搜这个名字」。</b><code>IOCB_NOWAIT</code> 的下划线加全大写是标识符信号：include/linux/fs.h 里的请求标志（<code>#define IOCB_NOWAIT (__force int) RWF_NOWAIT</code>），原样搬进标题，不翻译、不改大小写。读法是分工的：符号部分去源码里 grep，普通词部分读意图——<code>support IOCB_NOWAIT for reads and writes</code> 就是「让读写都支持 IOCB_NOWAIT」。这组 6 个 tty 补丁把线路规程的 read/write 接到 kiocb、把 IOCB_NOWAIT 按 O_NONBLOCK 处理、给 tty/ptmx 设 FMODE_NOWAIT，目标是让 io_uring 在这些 fd 上内联执行，而不是每条请求都丢给工作线程。（<a href="https://lore.kernel.org/netdev/&lt;20261207-nowait-tty-v1-0-ecbf614149f9@kernel.dk&gt;/">原文</a>）

  - type: paragraph
    text: >-
      <b>⑥ 全大写替的是「字面量状态」。</b><code>mark as BROKEN during DRBD 9 rework</code> 一条标题里有三层大小写：小写动词 <code>mark</code> 是普通英语，<code>DRBD</code> 是专名，<code>BROKEN</code> 是 Kconfig 里的现成符号。证据在补丁 diff 里，只有一行：<code>depends on BROKEN</code>——把整个驱动从可配置状态里摘出去。正文第一句几乎就是标题的展开：「<i>Mark DRBD as BROKEN while the driver is being reworked for DRBD 9 multi-peer support. ... DRBD will be re-enabled once the rework is complete.</i>」（<a href="https://lore.kernel.org/linux-block/&lt;20261206233942.344522-2-christoph.boehmwalder@linbit.com&gt;/">原文</a>）全大写的潜台词：这不是形容词 broken（坏了的），是一个有精确定义的状态位——读到时别翻译，去 Kconfig 里找它。

  - type: divider
    label: "✨ 辅助彩蛋：看完证据，六个词收网"
    kind: primary

  - type: paragraph
    text: >-
      ① 那封 cover 里有一句值得抄的写作样本：「<i>This series reduces that cost.</i>」前两句先交代背景（这个配置现在默认打开）和证据（2.3–13.6% 的 IOPS 差距），然后六个词收网，把系列目标钉在纸上。它和标题同构：标题把成本说具体（<code>reduce the per-bio cost of BLK_CGROUP=y</code>），正文用 <code>that</code> 原样回指刚讲完的那笔账——读者不会在两个地方读到两种主张。写 cover letter 可以照这个节拍：成本是什么 → 证据多大 → <code>This series &lt;动词&gt;s that &lt;名词&gt;.</code>（<a href="https://lore.kernel.org/linux-block/&lt;cover.1796614246.git.changfengnan@bytedance.com&gt;/">原文</a>）

  - type: divider
    label: "✍️ 今日练习"
    kind: primary

  - type: exercise
    text: >-
      下面贴的是 ① 那封 cover letter 的开头（真实原文）。请给它写一行标题：格式 <code>[PATCH 0/3] blk-cgroup: ______</code>，总长控制在 72 字符内。三个要求：<br>(a) 动词按证据强度选——正文给的是 2.3–13.6% 的 IOPS 差距，没有 bug；<br>(b) 点出开销发生在哪个粒度上（注意是每个 bio，不是每次 IO）；<br>(c) 把配置状态用符号写进标题，对照组留在正文。<br>写好后点开答案，对照真实标题。
    answer: >-
      真实标题：<code>[PATCH 0/3] blk-cgroup: reduce the per-bio cost of BLK_CGROUP=y</code><br><br>拆给你看：动词 <code>reduce</code>——证据是百分比差距，代码不是坏的，是贵的，所以不用 fix；<code>per-bio</code> 用连字符把「每个 bio」压成形容词，开销粒度一目了然（<code>bio_associate_blkg()</code> 每个 bio 都过一次）；<code>BLK_CGROUP=y</code> 用 Kconfig 符号直接写配置前提，<code>=n</code> 对照组不出现在标题里。<br><br>仿写示范（非真实标题）：<code>blk-cgroup: speed up bio_associate_blkg()</code>——读得懂，但两个弱点：命名了函数而不是开销，读者不知道省的是哪笔账；speed up 也没有「降成本」精确——正文测的是选项打开后每个 bio 的固定税，reduce the cost 比 speed up 更贴证据。
    source: >-
      Since commit 7693e1350b06 ("memcg: make MEMCG select BLK_CGROUP"), BLK_CGROUP=y is on in every MEMCG=y build with BLOCK=y. As reported earlier (see Link below), that costs IOPS on single-core io_uring 4K random reads: in the tests below, v7.4-rc4 with that commit reverted and BLK_CGROUP=n gets 2.3-13.6% more IOPS than v7.4-rc4. This series reduces that cost.
    link: "https://lore.kernel.org/linux-block/<cover.1796614246.git.changfengnan@bytedance.com>/"

  - type: closing
    tagline: "读标题时，把每个符号展开成一个从句。"
    source: "数据来源：lore.kernel.org（linux-block / linux-mm / linux-media / linux-pci / netdev，2026-12-06～08 抓取）· 北京时间"
---
