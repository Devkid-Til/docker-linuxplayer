---
title: "术语卡：fault tolerance、incomplete bridge chain、device trust、LRU refs"
date: "2026-11-19"
desc: "今日重点：术语卡——四张从 11-19 真实补丁里拔出来的卡片：V4L2 的容错探测、DRM 的不完整桥链、driver core 的设备信任准入、MGLRU 的频率计数。每张配一句可背的原文，链接直达具体补丁。"
column: "english"
focus: "术语卡"
tags: ["术语卡", "阅读"]
blocks:
  - type: hook
    text: >-
      <strong>今日重点：🗂️ 术语卡</strong>——术语不背字典定义，背<strong>补丁里的那一句</strong>。
      今天四张卡全部取自 11-18/11-19 上清单的真实补丁正文，链接全部指向具体那一帖（不是系列封面）：
      采集链的「容错」、显示链的「不完整桥链」、绑定前的「信任准入」、内存回收的「频率计数」。
      四个词正好拼出今天内核的主旋律：<strong>设备会来也会走，框架要能说清楚它在不在</strong>。

  - type: divider
    label: "🗂️ 卡一：fault tolerance 与 .detect()"
    kind: primary

  - type: quote
    title: "真实原文 · V4L2 给 media entity 加 .detect()（11/16）"
    meta: "linux-media · [PATCH RFC v2 11/16] media: mc: Add .detect() to media_entity_operations · 〔11-18 20:43 北京〕"
    link: "https://lore.kernel.org/linux-media/<20261118-v4l2-sensor-detect-v2-11-1bb1a445b556@kernel.org>/"
    text: >-
      When mc.fault_tolerance = true, media drivers can probe without the
      underlying hardware being physically connected.

  - type: paragraph
    text: >-
      <strong>fault tolerance</strong>（容错）在这里不是「不出错」，而是一个明确的开关语义：
      <code>mc.fault_tolerance = true</code> 之后，<strong>probe 不再等价于「硬件在手边」</strong>。
      同一帖列了驱动侧的四条义务，第一条是 <em>Probe must succeed even when the underlying
      hardware is not present</em>（即使底层硬件不在，probe 也必须成功）。
      配套操作 <strong>.detect()</strong> 让框架随时能问一句「这个节点现在还在吗」——
      补丁说明里特意写 <em>this is based on the .detect() helpers from DRM connectors</em>：
      这个概念是从 DRM connector 借来的，正好接上今天的卡二。
      语境翻译：fault tolerance 译「容错」；detect 在驱动语境译「探测/在位检测」，不译「发现」。

  - type: divider
    label: "🗂️ 卡二：incomplete bridge chain（不完整桥链）"
    kind: section

  - type: quote
    title: "真实原文 · DRM 加 drm_bridge_get_next()（19/31）"
    meta: "dri-devel · [PATCH RFC v3 19/31] drm/bridge: add drm_bridge_get_next() and · 〔11-19 00:50 北京〕"
    link: "https://lore.kernel.org/dri-devel/<20261118-drm-bridge-hotplug-v3-19-44bb3b4a828f@bootlin.com>/"
    text: >-
      For bridge hotplug we need to successfully probe a card with an incomplete
      bridge chain, i.e. a chain whose last bridge currently in bridge_chain
      needs another bridge at its output.

  - type: paragraph
    text: >-
      <strong>bridge chain</strong>（桥链）是 DRM 显示链里 encoder 与 panel 之间串起来的一串协议转换桥。
      热插拔带来的新问题是：链可以<strong>暂时不完整</strong>——中间缺一座桥，卡也得照常 probe。
      这帖给「完整」下了个两层定义：<em>whether the pipeline is complete in the hardware
      (all bridges probed), in order to complete it in software (attach all bridges not yet
      attached)</em>——<strong>硬件侧先凑齐（桥都 probed），软件侧才补挂（桥都 attached）</strong>。
      同一对仗在卡一里也成立：probe 成功不再代表硬件完整，两者正式脱钩。
      语境翻译：complete in the hardware / in software 译「硬件侧完整 / 软件侧补全」，别直译成「在硬件里完成」。

  - type: divider
    label: "🗂️ 卡三：device trust 与 admission policy（信任准入）"
    kind: section

  - type: quote
    title: "真实原文 · driver core 引入通用信任级别（19/31）"
    meta: "linux-pci · [PATCH v3 19/31] driver core: Introduce a generic device trust level · 〔11-19 03:27 北京〕"
    link: "https://lore.kernel.org/linux-pci/<20261118-device-trust-core-v3-19-d655875c4bfb@nvidia.com>/"
    text: >-
      Attestation needs to hold devices before driver probing and DMA setup.
      Authorization on individual buses does not provide a common policy that
      drivers and infrastructure can use.
      Introduce a shared admission policy and operating trust level.

  - type: paragraph
    text: >-
      <strong>admission</strong>（准入）是内核里反复出现的老词：SCHED_DEADLINE 有 admission
      bandwidth（带宽准入，超额拒新任务），这里 driver core 有了 <strong>admission policy</strong>
      （准入策略）——<strong>绑定之前先裁决「这设备能不能用」</strong>。
      同帖解释了为什么信任级别终身不变：<em>Keep the accepted level fixed for the device's
      lifetime because unbind or failed setup does not necessarily undo hardware configuration</em>
      （解绑或初始化失败不一定能撤销硬件已做的配置，所以已接受的级别整个生命周期不变）。
      <strong>attestation</strong>（证明/度量）是机密计算语境的词：先验明正身，再谈 DMA。
      语境翻译：authorize 在设备语境译「授权」，trusted 译「可信」，别把 trust 译成「相信」。

  - type: divider
    label: "🗂️ 卡四：LRU refs 与 frequency-guided promotion（频率晋升）"
    kind: section

  - type: quote
    title: "真实原文 · MGLRU-FG 核心机制（06/17）"
    meta: "linux-mm · [PATCH v5 06/17] mm/mglru: frequency guided workingset promotion · 〔11-19 05:04 北京〕"
    link: "https://lore.kernel.org/linux-mm/<20261119-mglru-fg-v5-6-9eee2fe97a2d@tencent.com>/"
    text: >-
      Accesses increase refs; refs crossing a threshold trigger promotion, which
      moves the folio one generation newer and caps its refs at a lower
      threshold, so a folio in a newer generation with lower refs is hotter than
      a folio in an older generation with higher refs.

  - type: paragraph
    text: >-
      <strong>LRU refs</strong> 把 folio 的冷热从「碰过没有」（accessed bit，两档）升级为
      「碰了几次」（引用计数，多档）。机制一句话：<strong>访问加计数，计数跨阈值就晋升</strong>——
      promotion（晋升）= folio 挪到更新的一代（generation），同时把计数压回低阈值，
      于是「新一代少计数」比「老一代多计数」更热。
      同帖给计数定了四个正式档位：<code>LRU_REFS_REFERENCED</code>(1)、
      <code>LRU_REFS_WORKINGSET</code>(2)、<code>LRU_REFS_PROTECTED</code>(3)、
      <code>LRU_REFS_MAX</code>(7)。
      补丁自认思路类 <strong>LFU</strong>（Least Frequently Used，最久未高频淘汰）：
      <em>Like LFU, this uses access frequency to distinguish hotter folios, but it still
      reclaims by generation</em>——用频率分冷热，但回收仍按代走。
      语境翻译：workingset promotion 译「工作集晋升」；hotter/colder 直译「更热/更冷」即可，社区都这么讲。

  - type: divider
    label: "✍️ 今日练习"
    kind: section

  - type: exercise
    text: "① 「即使底层硬件不在，probe 也必须成功」用卡一原文怎么说？② DRM 侧「链完整」分哪两层？用 hardware/software 两个词作答（原文给出）。③ 为什么 device trust 的已接受级别要整个设备生命周期保持不变？（用 because 引原文）④ MGLRU-FG 里 refs 计数跨过阈值会发生什么？LRU_REFS_WORKINGSET 的值是几？"
    answer: "参考答案：① Probe must succeed even when the underlying hardware is not present. ② Complete in the hardware means all bridges probed; complete in software means all bridges attached. ③ Because unbind or failed setup does not necessarily undo hardware configuration. ④ Refs crossing a threshold trigger promotion, which moves the folio one generation newer; LRU_REFS_WORKINGSET = 2."
    source: "Probe must succeed even when the underlying hardware is not present. / whether the pipeline is complete in the hardware (all bridges probed), in order to complete it in software (attach all bridges not yet attached). / Keep the accepted level fixed for the device's lifetime because unbind or failed setup does not necessarily undo hardware configuration. / Accesses increase refs; refs crossing a threshold trigger promotion, which moves the folio one generation newer."
    link: "https://lore.kernel.org/linux-media/<20261118-v4l2-sensor-detect-v2-11-1bb1a445b556@kernel.org>/"

  - type: closing
    tagline: "Learn the sentence, not the glossary — a term you can quote is a term you can use."
    source: "素材：lore.kernel.org 11-18/19 窗口（v4l2-sensor-detect v2 11/16 · drm-bridge-hotplug v3 19/31 · device-trust-core v3 19/31 · mglru-fg v5 06/17）· 内核英语 · 每日一篇"
---
