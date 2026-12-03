---
title: "术语卡：V4L2_FIELD_ANY、swap tier、firmware-invalid、job pipelining"
date: "2026-12-03"
desc: "今日重点：术语卡——四张从 12-02/03 真实补丁里拔出来的卡片：V4L2 场序占位符 FIELD_ANY、mm 的交换层级 swap tier、固件上传错误码 firmware-invalid/firmware-duplicate、GPU 调度的 job pipelining。每张配一句可背的原文，链接直达具体那一帖。"
column: "english"
focus: "术语卡"
tags: ["术语卡", "地道表达"]
blocks:
  - type: hook
    text: >-
      <strong>今日重点：🗂️ 术语卡</strong>——术语不背字典定义，背<strong>补丁里的那一句</strong>。
      今天四张卡全部取自 12-02/03 上清单的真实补丁正文，链接全部指向具体那一帖（不是系列封面）：
      V4L2 的场序占位符 <strong>V4L2_FIELD_ANY</strong>、mm 交换空间的层级 <strong>swap tier</strong>、
      固件上传的 ABI 错误码 <strong>firmware-invalid / firmware-duplicate</strong>、GPU 调度的 <strong>job pipelining</strong>。
      四个词分属 media / mm / driver-core / drm——今天的主旋律：<strong>内核接口的语义，往往藏在一个不起眼的值里</strong>：
      一个 0、一个优先级数字、一个错误码字符串、一次 MCU 往返。读懂它们，才读得懂补丁为什么这么写。

  - type: divider
    label: "🗂️ 卡一：V4L2_FIELD_ANY —— 0 不是格式，是「你帮我选」"
    kind: primary

  - type: highlight
    title: "V4L2_FIELD_ANY · 场序占位符"
    meta: >-
      linux-media · [RESEND PATCH 2/2] media: i2c: maxim-serdes: resolve V4L2_FIELD_ANY in set_fmt · 〔12-02 19:42 北京〕
    points:
      - label: "原文 · 定义"
        text: >-
          <em>V4L2_FIELD_ANY (0) is the value applications use to tell the driver that any field order is acceptable, and it is also what a zero-initialized struct v4l2_mbus_framefmt carries when userspace does not care about the field.</em>
      - label: "原文 · 规则"
        text: >-
          <em>Per Documentation/userspace-api/media/v4l/field-order.rst, the driver must then pick a field order supported by the hardware, and “Drivers must never return V4L2_FIELD_ANY”.</em>
      - label: "拆解"
        text: >-
          <strong>V4L2_FIELD_ANY</strong>（值 0）是用户态递给驱动的<strong>占位符</strong>：含义是「任何场序（field order）都行，你挑一个硬件支持的」。
          它同时是 <code>struct v4l2_mbus_framefmt</code> 零初始化时的默认值——userspace 不关心场序时，这个结构体就带着 0 提交上来。
          规则一句话：<strong>驱动可以把 ANY 收进来，但绝不能把 ANY 还回去</strong>。
      - label: "修法与后果"
        text: >-
          这帖在 <code>set_fmt</code> 里把 ANY 归一化为 <code>V4L2_FIELD_NONE</code>：<em>Resolve V4L2_FIELD_ANY to V4L2_FIELD_NONE, matching the default format the drivers already use.</em>
          不归一化的后果写得很具体：<em>v4l2_subdev_link_validate_default: field does not match (source 1, sink 0)</em>，随后 <em>VIDIOC_STREAMON fails with -EPIPE</em>——
          上游 sensor 报的是具体场序（FIELD_NONE），sink 却存着 ANY，链路校验对不上，开流直接 -EPIPE。
      - label: "语境翻译"
        text: >-
          resolve 译「归一化 / 落地为具体值」（不是「解决」）；field order 译「场序」；pipeline validation 译「管线校验」；link validate 译「链路校验」。
    relevance: >-
      调 GMSL2 / camera 链路时，serdes 与 sensor 的 <code>set_fmt</code> 都可能收到 ANY；「sink 与 source 场序必须一致」正是 link validate 的核心检查之一。
    link: "https://lore.kernel.org/linux-media/<20261202094729.3847088-3-vunny.sodhi@intel.com>/"

  - type: divider
    label: "🗂️ 卡二：swap tier —— 优先级数字就是层级"
    kind: section

  - type: highlight
    title: "swap tier · 交换层级"
    meta: >-
      linux-mm · [PATCH v12 0/3] mm/swap: swap tier phase 1: priority as tier, per-cgroup via debugfs · 〔12-02 16:48 北京〕
    points:
      - label: "原文"
        text: >-
          <em>Swap priority already gives us a tier-like structure. Devices with different priorities are used in priority order. Devices with the same priority are used round-robin. So each distinct priority is one tier: a round-robin group, with ordering only between tiers.</em>
      - label: "拆解"
        text: >-
          <strong>swap tier</strong>（交换层级）不是一个新数据结构，而是给已有的 swap priority（交换优先级）一个名字：
          <strong>同一优先级 = 一个 tier = 轮询（round-robin）组；只有 tier 之间才讲先后</strong>。
          作者特意强调 <em>this series adds no tier list or new field</em>——不加 tier 链表、不加字段，只在分配路径上加一层按 memcg（memory cgroup，内存控制组）的过滤。
      - label: "用法"
        text: >-
          <code>swapon -p 100</code> 与 <code>swapon -p 50</code> 的两块盘天然就是两个 tier；再通过 debugfs 给 cgroup 设上限：
          <code>echo "/batch 50" &gt; /sys/kernel/debug/swap/memcg_tiers</code>，batch 组就只用 50 及以下的 tier。
          上限取 cgroup 与祖先的最小值：<em>The effective limit is the lowest one among the cgroup and its ancestors (parent 50, child 100 gives 50).</em>
      - label: "语境翻译"
        text: >-
          tier 译「层级 / 档位」；round-robin 译「轮询」；in priority order 译「按优先级顺序」；allocation walk 译「分配遍历」（遍历 plist 的过程，不译「行走」）。
    relevance: >-
      「老字段被赋予新语义，于是只加一层过滤、不加一套框架」——这种最小化演进思路，在调多级缓冲 / 多档 QoS 的链路时同样适用。
    link: "https://lore.kernel.org/linux-mm/<20261202084826.2131931-1-youngjun.park@lge.com>/"

  - type: divider
    label: "🗂️ 卡三：firmware-invalid / firmware-duplicate —— 错误码也是 ABI"
    kind: section

  - type: highlight
    title: "firmware 错误码 · ABI 的一部分"
    meta: >-
      lkml · [PATCH 2/2] firmware_loader: expand firmware error codes with up-to-date error · 〔12-03 06:11 北京〕
    points:
      - label: "原文 · 定义"
        text: >-
          <em>Add FW_UPLOAD_ERR_DUPLICATE to allow drivers to inform the firmware_loader framework that the update is not required. This can be the case if the user provided firmware matches the current running firmware.</em>
      - label: "拆解"
        text: >-
          <strong>firmware_loader</strong> 负责把固件文件交给设备，其 <code>error</code> sysfs 属性向用户态输出一组错误字符串：
          hw-error、timeout、user-abort、device-busy、invalid-file-size、read-write-error、flash-wearout、firmware-invalid，如今又多了 <strong>firmware-duplicate</strong>（与当前运行版本相同，无需更新）。
          这些字符串是<strong>用户态可见的 ABI</strong>：新增一个错误码，要同步三处——enum（include/linux/firmware.h）、字符串表（sysfs_upload.c）、ABI 文档（Documentation/ABI/testing/sysfs-class-firmware）。
    relevance: >-
      驱动里新增任何用户态可见的值（错误码、ioctl 号、sysfs 属性），都要顺手检查「文档、字符串表、测试」三件套——这是内核评审的常规拦路点。
    link: "https://lore.kernel.org/lkml/<20261202221105.943808-2-l.stach@pengutronix.de>/"

  - type: paragraph
    text: >-
      同系列的 1/2 帖则是在还<b>文档债</b>：<em>Commit a066f906ba39 (“firmware_loader: Expand Firmware upload error codes with firmware invalid error”) added the new error code, but failed to update the testing sysfs documentation accordingly.</em>
      ——加了错误码、忘了同步 ABI 文档，于是专门补一帖把它写回去。这类「补漏」补丁是内核里最常见、也最容易被忽视的一类贡献。
      <a href="https://lore.kernel.org/lkml/&lt;20261202221105.943808-1-l.stach@pengutronix.de&gt;/">🔗 原文 1/2</a>

  - type: divider
    label: "🗂️ 卡四：job pipelining —— 把 MCU 往返挪出热路径"
    kind: section

  - type: highlight
    title: "job pipelining · 作业流水线化"
    meta: >-
      linux-media · [PATCH v4 0/3] drm/panthor: Improve job pipelining · 〔12-02 19:34 北京〕
    points:
      - label: "原文"
        text: >-
          <em>Some recent effort to improve job pipelining [1] showed that the MCU &lt;-&gt; CPU round-trip that lets us signal job fences adds a non-negligible overhead, and this problem seems to be easier and more systematically fixed if it's addressed at the KMD side, so here's a patch doing exactly that.</em>
      - label: "拆解"
        text: >-
          <strong>job pipelining</strong>（作业流水线化）指调度器让 GPU 作业尽量连续下发、不空等。
          Panthor（Arm Mali 的 CSF 固件驱动）里，每次作业完成都要靠 <strong>MCU（显卡侧微控制器，固件跑在上面）↔ CPU 的一次往返</strong>来 signal job fence（标记作业完成的同步原语）——round-trip 本身就是开销。
          这一版把「跳过可跳过的依赖」统一放到内核驱动侧（<strong>KMD</strong>，kernel mode driver）解决，并顺手 <em>Eliminate NOP dependencies at insertion time</em>、<em>Explode container fences</em>（把容器 fence 展开成单个 fence 再入队）。
      - label: "语境翻译"
        text: >-
          round-trip 译「往返」；non-negligible overhead 译「不可忽视的开销」（不译「非可忽略的」）；signal a fence 译「唤醒 fence」——fence 是同步原语，保留英文 + 括注；addressed at the KMD side 译「在 KMD 侧解决」；explode 在这里译「展开 / 拆开」，不是「爆炸」。
    relevance: >-
      「每次都要跑一趟控制面」和 serdes 里「每帧读一次 I2C 状态」是同一类热路径税——能挪就挪、能批就批。
    link: "https://lore.kernel.org/linux-media/<20261202-panhtor-dep-skip-v4-0-f84482d7a49c@collabora.com>/"

  - type: divider
    label: "✨ 辅助彩蛋 · 地道表达"
    kind: section

  - type: quote
    text: >-
      Could you resend this, cc'ing Cosmin Tanislav &lt;cosmin.tanislav@analog.com&gt;? The subject prefix should then begin with “[RESEND PATCH”.

  - type: paragraph
    text: >-
      这是维护者 Sakari Ailus 的评审回复：一是把 Maxim GMSL2/3 驱动的维护者加进 Cc 再重发，二是点名 subject 前缀要改成 <code>[RESEND PATCH</code>。
      作者照办后，重发封面写得很标准：<em>Resending with Cosmin Tanislav, the MAXIM GMSL2/3 driver maintainer, in Cc. No changes.</em>
      三个地道点：<code>cc'ing</code>（把某人抄送进来，动词化）、<code>in Cc</code>（在抄送名单里）、<code>No changes.</code>（这版没改内容，只重发）。
      写邮件按维护者要求重发时可直接套用：<em>Resending with the maintainer in Cc. No changes.</em>（仿写示范，基于上述真实句式）
      <a href="https://lore.kernel.org/linux-media/&lt;aw_6ZQexv5fhgGFn@kekkonen.localdomain&gt;/">🔗 评审回复</a> ·
      <a href="https://lore.kernel.org/linux-media/&lt;20261202094729.3847088-1-vunny.sodhi@intel.com&gt;/">🔗 重发封面</a>

  - type: divider
    label: "✍️ 今日练习"
    kind: section

  - type: exercise
    text: >-
      ① V4L2_FIELD_ANY 对用户态意味着什么？驱动收到后必须做什么、绝不能做什么？（用 the value applications use to tell … / never return 作答）
      ② 用一句话定义 swap tier：同一优先级内设备怎么用、不同优先级之间怎么排？（用 round-robin / ordered 作答）
      ③ firmware-duplicate 要表达的情形是什么？（用 inform … that the update is not required 作答）
      ④ Panthor 的 job pipelining 优化针对哪段开销？在驱动栈的哪一侧解决？（用 MCU 往返 / KMD side 作答）
    answer: >-
      参考答案：① It is the value applications use to tell the driver that any field order is acceptable; the driver must pick a supported field order and must never return V4L2_FIELD_ANY.
      ② Devices of the same priority are used round-robin and different priorities are strictly ordered — each distinct priority is one tier.
      ③ FW_UPLOAD_ERR_DUPLICATE lets drivers inform the firmware_loader framework that the update is not required, e.g. when the provided firmware matches the current running firmware.
      ④ It targets the MCU ↔ CPU round-trip that lets the driver signal job fences; it is addressed at the KMD side.
    source: >-
      V4L2_FIELD_ANY (0) is the value applications use to tell the driver that any field order is acceptable ... Drivers must never return V4L2_FIELD_ANY. / Swap priority already gives us a tier-like structure. Devices with different priorities are used in priority order. Devices with the same priority are used round-robin. So each distinct priority is one tier: a round-robin group, with ordering only between tiers. / Add FW_UPLOAD_ERR_DUPLICATE to allow drivers to inform the firmware_loader framework that the update is not required. This can be the case if the user provided firmware matches the current running firmware. / the MCU &lt;-&gt; CPU round-trip that lets us signal job fences adds a non-negligible overhead ... addressed at the KMD side.
    link: "https://lore.kernel.org/linux-media/<20261202094729.3847088-3-vunny.sodhi@intel.com>/"

  - type: closing
    tagline: "Quote the sentence, not the glossary — a term you can cite is a term you can use."
    source: "素材：lore.kernel.org 12-02/03 窗口（maxim-serdes RESEND 2/2 · swap tier v12 0/3 · firmware_loader 1/2–2/2 · panthor v4 0/3）· 内核英语 · 每日一篇"
---
