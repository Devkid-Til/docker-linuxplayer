---
title: "drm 桥热插拔磨到 v4：32 帖给 mxsfb/lcdif 接上热插拔；exec 路径 19 帖给锁瘦身"
date: "2026-11-26"
desc: "11-26 雷达：bootlin 的 drm bridge hotplug 第 4 版 32 帖，让 i.MX 的显示桥真正支持热插拔；exec 路径 19 帖把睡眠操作搬出 exec_update_lock；NXP S32G 汽车以太 SerDes、Qualcomm FastRPC 新保护域同场。"
column: "daily"
tags: ["DRM", "media", "mm", "net", "fs", "PCI"]
blocks:
  - type: hook
    text: >-
      今天两条主线都在「把能力边界往前推」：bootlin 的 <strong>drm bridge hotplug</strong>
      磨到 v4、32 帖，让 i.MX 的显示桥真正支持热插拔——显示栈的又一块上游拼图；
      exec 路径则用 19 帖把「会睡眠的工作」搬出 <code>exec_update_lock</code>——
      锁的范围越小，并发的死锁与延迟就越少。NXP S32G 的汽车以太 SerDes 也到了 v4。

  - type: image
    src: "http://kernelplayer.oss-cn-beijing.aliyuncs.com/kernel-blog/2026-11-26/cover.png"
    alt: "封面 · 11月26日 · 桥热插拔与 exec 锁"

  - type: divider
    label: "📊 板块活跃度"
    kind: section
  - type: image
    src: "http://kernelplayer.oss-cn-beijing.aliyuncs.com/kernel-blog/2026-11-26/board-heat.png"
    alt: "板块活跃度条形图 · 11-26 近 24h"
  - type: paragraph
    text: >-
      近 24h 各板块真实计数：net 877 · DRM 504 · mm 344 · media 299 · fs 278 · PCI 199 ·
      Rust 125 · LSM 112 · block 100 · arch 61 · rt 43 · virtio 0（合计 2942）。
      media 299 里 S32G SerDes 与 FastRPC 各有一系列；fs 278 由 exec 系列（19 帖）与
      ntfs/hfs 修复撑起。

  - type: divider
    label: "🎬 今日导读"
    kind: primary
  - type: toc
    items:
      - label: 头条
        text: drm 桥热插拔 v4——32 帖让 i.MX 的显示桥支持热插拔
      - label: 头条
        text: exec 锁瘦身 19 帖——睡眠操作搬出 exec_update_lock
      - label: 板块
        text: S32G 汽车以太 SerDes v4、FastRPC 新保护域、lt9611uxc 固件校验、i915 DisplayID
      - label: 机制
        text: 热插拔的驱动语义、锁粒度的渐进瘦身
      - label: 速查
        text: bridge hotplug、exec_update_lock、S32G/XPCS、HPASS

  - type: divider
    label: "💡 今日头条"
    kind: primary

  - type: headline
    title: "drm 桥热插拔 v4：32 帖让 i.MX 的显示桥真正支持热插拔"
    meta: "〔11-26 01:51 北京〕· [PATCH v4 00/32] drm bridge hotplug · Bootlin"
    points:
      - label: 现状
        text: DRM 的桥接芯片（DSI/HDMI/LVDS 转换器）历来假设「probe 时就在」——但越来越多的场景是外接显示器或转换板热插拔，驱动接到一个「后到的桥」要会处理。
      - label: 方案
        text: "32 帖建立桥热插拔的通用框架，并在 mxsfb/lcdif（i.MX 的显示控制器）上落地：末帖 <code>drm/mxsfb/lcdif: enable bridge hotplug</code> 真正把这条链路打通。"
      - label: 为什么
        text: 热插拔的难点不是检测，而是状态机——桥来了、走了、又来了，驱动的 panel/bridge 绑定关系要正确重建。v4 的 32 帖说明这不只是「加个通知」，而是给桥一个完整的生命周期管理。
      - label: 意义
        text: 与 writeback 清理、state readout 同属 DRM 的「初始化语义收口」运动——驱动从「假设世界静态」走向「处理真实的变化」。
    verdict: 嵌入式显示热插拔从「祈祷别碰」到「框架保证」——i.MX 用户的扩展坞体验会因此变好。
    link: "https://lore.kernel.org/dri-devel/<20261125-drm-bridge-hotplug-v4-0-822722850492@bootlin.com>/"

  - type: headline
    title: "exec 锁瘦身 19 帖：把睡眠操作搬出 exec_update_lock"
    meta: "〔11-25 06:59 北京〕· [PATCH RFC 00/19] exec: move sleeping work out of exec_update_lock"
    points:
      - label: 现状
        text: exec_update_lock 是 exec 路径上的核心锁——但它下面压着一批「可能睡眠」的操作：拿 mmap 锁、查 proc 的 map_files、换 time namespace、等 vfork 的子进程。锁里睡眠，高并发下就是死锁和延迟的来源。
      - label: 方案
        text: 19 帖逐个把这些操作搬到锁外：exit_mm 不再拿 mmap 锁、proc 的 vma 查询不持锁做、凭据提交后再放 exec_update_lock、vfork 的子进程离开 mm 后才唤醒父进程。
      - label: 为什么
        text: 锁粒度是内核并发的老大难——缩小锁范围不引入新机制，只改顺序，收益却是「少一类死锁」；这是不引入新概念的正确性工程。
      - label: 信号
        text: RFC 阶段、61 条讨论——exec 路径的锁改动牵一发而动全身，评审会格外细。
    verdict: 内核并发优化的正路：不发明新锁，先把老锁的范围缩到它真正需要保护的边界。
    link: "https://lore.kernel.org/linux-fsdevel/<20261124-work-exec-update_lock-v1-0-e489035395b8@kernel.org>/"

  - type: divider
    label: "📰 media / PCI / DRM"
    kind: section

  - type: highlight
    title: "★ NXP S32G 汽车以太 SerDes v4：PHY 子系统的上游化"
    meta: "〔11-25 17:35 北京〕· [PATCH RFC v4 00/15] Add support for the NXP S32G SerDes subsystem"
    points:
      - label: 定位
        text: S32G 是 NXP 的汽车网络 SoC；它的 SerDes 子系统负责高速以太网（XPCS）物理链路。15 帖 v4：PHY 驱动、XPCS 胶水层、维护者条目、以及 S32G3-RDB3 的 SerDes 路由变体。
      - label: 意义
        text: 汽车以太网的 PHY 层从 BSP 私有走向上游——车载网关/域控制器的上游化又少一块硬骨头。
    relevance: "和你相关：GMSL 是相机侧的串行链路，这个系列是网络侧的同类——PHY 子系统的上游组织方式可以对照。"
    link: "https://lore.kernel.org/linux-pci/<20261125-s32g_serdes-v4-11-3bfe0589be8d@oss.nxp.com>/"

  - type: highlight
    title: "★ FastRPC 加 HPASS 保护域：高通 DSP 的访问域再扩一个"
    meta: "〔11-25 08:07 北京〕· [PATCH 0/4] misc: fastrpc: add HPASS domain support"
    points:
      - label: 定位
        text: 高通 FastRPC（DSP 卸载通道，qda 的「老宅」）加一个 HPASS 保护域——新的安全隔离域接入 DSP 任务；并在 probe 时查询 DSP 能力。
      - label: 脉络
        text: 与 qda 的 protection domain（root/sensors/audio）同一条演进线：老 FastRPC 也在补新的域，说明这条旧通路短期内不会被替代，两轨并行在继续。
    relevance: "和你相关：高通 DSP 任务的隔离域模型是统一的——新域加入意味着更多类型的任务可以安全下放。"
    link: "https://lore.kernel.org/dri-devel/<20261125-fastrpc-hpass-support-v1-0-cb1d46b29e3b@oss.qualcomm.com>/"

  - type: highlight
    title: "★ lt9611uxc 修固件更新校验"
    meta: "〔11-25 07:13 北京〕· [PATCH 0/2] drm/bridge: lt9611uxc: fix firmware update verification"
    points:
      - label: 定位
        text: Lontium LT9611UXC 是 MIPI→HDMI 桥芯片；固件更新的校验此前有误，可能烧错固件变砖。
      - label: 意义
        text: 桥芯片的固件更新路径是「平时不用、用时救命」的那种——校验错了，更新就是变砖按钮。
    relevance: "和你相关：桥芯片固件管理时，更新校验是底线检查，这个修法值得抄。"
    link: "https://lore.kernel.org/dri-devel/<20261125-b4-lt9611uxc-fw-verify-v1-0-7aed8dec8018@oss.qualcomm.com>/"

  - type: highlight
    title: "★ i915 用 DisplayID 检测 VBT 面板类型"
    meta: "〔11-25 06:47 北京〕· [PATCH 0/2] drm/i915: Implement DisplayID based VBT panel type detection"
    points:
      - label: 定位
        text: Intel 核显的 VBT（Video BIOS Table）面板类型此前靠自定义描述；改用标准 DisplayID 来识别面板。
      - label: 意义
        text: DisplayID 是显示面板的现代描述标准——从厂商私有表迁移到标准，驱动的面板识别更稳、更可移植。
    relevance: "和你相关：面板识别的标准化（DisplayID/EDID）是所有显示驱动共同的趋势。"
    link: "https://lore.kernel.org/dri-devel/<20261124224621.6506-1-ville.syrjala@linux.intel.com>/"

  - type: divider
    label: "📰 mm / fs / net"
    kind: section

  - type: highlight
    title: "★ slab 外部元数据不再浪费，v2：内存分配的省字工程"
    meta: "〔11-26 05:40 北京〕· [PATCH slab/for-next v2 00/14] memalloc-prof: don't waste slabobj ext metadata"
    points:
      - label: 定位
        text: slab 的 profiling（分配来源追踪）此前为每个对象存外部元数据，浪费可观内存；14 帖不再为所有缓存设 SLAB_MAY_ACCOUNT。
      - label: 意义
        text: profiling 要「只在该花的地方花」——默认全开 = 内存白白被吃；v2 把开销收敛到需要时。
    relevance: "和你相关：内存 profiling 是调优利器，但开销要按需开——这个系列的取舍就是模板。"
    link: "https://lore.kernel.org/linux-mm/<20261125-memalloc-prof-dont-waste-slabobj-ext-metadata-v2-14-7c680f02a734@kernel.org>/"

  - type: more
    title: "更多动态"
    items:
      - link: "https://lore.kernel.org/rust-for-linux/<20261125132225.00254c37@gandalf.local.home>/"
        text: "[RFC PATCH v2 00/30] unwind: Minimal DWARF CFI unwinding——11-24 头条的 v2 评审讨论（64 条）"
        time: "11-26 02:22"
      - link: "https://lore.kernel.org/linux-mm/<20261125-hugetlb_fixes_2-v1-21-db27fd2f71a8@kernel.org>/"
        text: "[PATCH 00/21] hugetlb fixes: charge faults to mm->owner——大页记账修到 owner"
        time: "11-26 06:39"
      - link: "https://lore.kernel.org/netdev/<20261125-qcom-ipa-sc8180x-v1-0-48a889acbe6b@gmail.com>/"
        text: "[PATCH net-next 0/3] net: ipa: add Qualcomm SC8180X (IPA v4.1) support"
        time: "11-25 07:01"
      - link: "https://lore.kernel.org/netdev/<20261124235959.1141963-1-antonio@mandelbit.com>/"
        text: "[PATCH net-next 0/2] tun: trim per-packet work on the write path"
        time: "11-25 08:00"
      - link: "https://lore.kernel.org/netdev/<20261124235723.1135808-1-antonio@mandelbit.com>/"
        text: "[PATCH net v5 0/6] igb: fix runtime PM resume issues"
        time: "11-25 07:57"
      - link: "https://lore.kernel.org/linux-fsdevel/<20261124-b4-ntfs-delalloc-fixes-v2-0-f394c800ec03@proton.me>/"
        text: "[PATCH v2 00/11] ntfs: delayed allocation accounting and stale data fixes, part 1"
        time: "11-25 06:49"
      - link: "https://lore.kernel.org/linux-fsdevel/<20261124225330.3879708-1-slava@dubeyko.com>/"
        text: "[PATCH 0/3] hfs: fix timestamp wrapping and support timestamps after 2040"
        time: "11-25 06:53"

  - type: divider
    label: "📌 机制雷达：今天值得记住的 3 条"
    kind: primary
  - type: toc
    items:
      - label: 热插拔进入驱动语义
        text: drm bridge hotplug 把「桥会来也会走」写进驱动的生命周期——显示栈从静态假设走向变化处理
      - label: 锁粒度的渐进瘦身
        text: exec 的 19 帖不加新机制，只把睡眠操作搬出锁外——并发优化的正路是缩小锁边界
      - label: PHY/链路的上游化在两条线并进
        text: S32G 汽车以太 SerDes 与 GMSL 相机链路，同是「物理链路的驱动抽象」——PHY 层的上游化是所有 SoC 的共同任务

  - type: divider
    label: "📖 本期概念速查"
    kind: primary
  - type: toc
    items:
      - label: bridge hotplug
        text: DRM 桥接芯片（DSI/HDMI 转换器）的热插拔支持；本系列建立通用框架并在 mxsfb/lcdif 落地
      - label: exec_update_lock
        text: exec 路径上的核心锁；本系列把可能睡眠的操作搬出它的保护范围，缩小锁粒度
      - label: XPCS / S32G
        text: NXP 汽车网络 SoC 的以太网 PCS（物理编码子层）；SerDes 子系统为它提供高速链路
      - label: HPASS domain
        text: 高通 FastRPC 的一个新保护域——DSP 任务按隔离域下放，能力与安全边界各归其位
      - label: DisplayID / VBT
        text: 显示面板的标准描述格式；VBT 是 Intel 的厂商表，本系列改用标准 DisplayID 识别面板

  - type: closing
    tagline: "如果对你有用，点个赞，或转给需要的朋友。"
    source: "数据来源：lore.kernel.org（全内核 13 列表）· 北京时间"
---
