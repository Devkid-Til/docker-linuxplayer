---
title: "88 帖 RFC 给 guest_memfd 换心脏；CAMSS 补上 SOF 帧同步"
date: "2026-11-07"
desc: "11-07 雷达：Google 用 88 个补丁的 RFC 把 guest_memfd 改造成可插拔「资源提供者」，单日 178 条讨论；sched/deadline 带宽核算修到 v4（26 帖）；相机侧高通 CAMSS 补 SOF 序列追踪做帧同步，msm a8xx GPU 崩溃抓取到 v7。"
column: "daily"
tags: ["mm", "net", "media", "DRM", "Rust", "PCI"]
blocks:
  - type: hook
    text: >-
      今天的量级回到 2300 帖，但一条巨鲸盖过一切：Google 的 <strong>guest_memfd alternative
      providers RFC v3——88 个补丁</strong>，把机密计算的客户机内存改成可插拔的资源提供者模型，
      单日 178 条讨论。相机侧则有一件对嵌入式很实在的事：高通 CAMSS 补上
      <strong>SOF（帧起始）序列追踪</strong>，多 sensor 帧同步终于有了上游实现。

  - type: image
    src: "http://kernelplayer.oss-cn-beijing.aliyuncs.com/kernel-blog/2026-11-07/cover.png"
    alt: "封面 · 11月7日 · guest_memfd 与 SOF 帧同步"

  - type: divider
    label: "📊 板块活跃度"
    kind: section
  - type: image
    src: "http://kernelplayer.oss-cn-beijing.aliyuncs.com/kernel-blog/2026-11-07/board-heat.png"
    alt: "板块活跃度条形图 · 11-07 近 24h"
  - type: paragraph
    text: >-
      近 24h 各板块真实计数：net 552 · DRM 457 · mm 397 · PCI 221 · media 193 ·
      fs 189 · Rust 107 · LSM 84 · block 43 · arch 29 · rt 29 · virtio 0（合计 2301）。
      mm 冲到第三全靠那条 88 帖 RFC；Rust 107 维持高位——Rust for Linux 的评审密度
      已连续多日压在 100 上下，不再是「实验项」的声量。

  - type: divider
    label: "🎬 今日导读"
    kind: primary
  - type: toc
    items:
      - label: 头条
        text: guest_memfd 换心脏——88 帖让机密虚拟机内存变成可插拔提供者
      - label: 头条
        text: sched/deadline 带宽核算 v4——26 帖清掉热插拔/迁移里的带宽账
      - label: 板块
        text: CAMSS SOF 帧同步 v3、msm a8xx 崩溃抓取 v7、PCI qcom shutdown v8、DRM File 生命周期
      - label: 机制
        text: 资源提供者模型、帧同步的时序语义、带宽记账的「搬迁」
      - label: 速查
        text: guest_memfd、SOF / frame sync、SCHED_DEADLINE 带宽、runtime PM shutdown

  - type: divider
    label: "💡 今日头条"
    kind: primary

  - type: headline
    title: "guest_memfd alternative providers：88 帖把机密虚拟机内存做成可插拔"
    meta: "〔11-07 08:36 北京〕· [PATCH RFC v3 00/88] guest_memfd alternative providers · Google"
    points:
      - label: 现状
        text: guest_memfd 是机密计算（CoCo）虚拟机的私有内存后端：内存不属于普通用户空间、宿主管不着。但它此前只有一种实现——自己分配页面。
      - label: 方案
        text: 88 帖把 guest_memfd 抽象成「资源提供者」模型：内存可以由 tmpfs（shmem）等外部提供者供给，guest_memfd 只做路由；VFIO 侧补上 MMIO 读写通道（iov_iter）、BAR 撤销与低功耗访问门控；再加一整套 KVM selftests（igb 设备的 MMIO 读写、共享/私有 mmap、MSI-X BAR 转换）。
      - label: 为什么
        text: 机密虚拟机要把设备直通（VFIO）用起来，设备的 MMIO BAR 必须能安全映射进 guest 私有内存——「提供者」抽象让这件事不必每接一种内存后端就重写一遍 guest_memfd。88 帖里近半是 selftests，说明作者清楚这是在动安全边界。
      - label: 信号
        text: RFC 阶段、单日 178 条讨论——这是本周最大规模的架构辩论；末尾的「QUESTION」补丁甚至把待定问题直接写进系列，讨论还在继续。
      - label: 下一步
        text: 距离合入还有多轮；但「guest_memfd 做成可插拔」的方向一旦被接受，CoCo 设备直通的路线图就清晰了。
    verdict: 机密计算的瓶颈正在从「内存加密」移向「设备怎么安全地碰加密内存」——88 帖正是这个转向的施工图。
    link: "https://lore.kernel.org/linux-mm/<20261106-gmem-alternative-providers-v3-0-8484dde66a7e@google.com>/"

  - type: headline
    title: "sched/deadline 带宽核算 v4：26 帖清掉热插拔与迁移里的带宽账"
    meta: "〔11-07 09:44 北京〕· [PATCH v4 00/26] sched/deadline: bandwidth accounting fixes and selftests · EfficiOS"
    points:
      - label: 现状
        text: SCHED_DEADLINE 按「带宽」分配 CPU——每个任务占走一部分运行时间配额。但任务在 CPU 间迁移、cgroup cpuset 重挂、root domain 重建时，带宽账目会算错、漏还、甚至丢失。
      - label: 方案
        text: 26 帖逐坑填平：被 throttle 的任务切换出去再切回来不丢带宽、任务离开调度类时归还带宽、迁移只在有空间处落账、记录带宽归属的 root domain、与 rt_mutex 优先级继承联动（boost 出去的带宽也要记账）、cpuset attach 时归还未搬走的带宽；再加三个 selftests（往返、带宽核算、跨 root domain 重建）。
      - label: 为什么
        text: 实时系统的带宽漏记会直接变成「算好的时隙不见了」——deadline 错过、控制环路抖动。这系列把记账规则和迁移语义对齐，属于「不修会慢慢烂」的那类正确性工程。
      - label: 下一步
        text: v4 已带完整测试；涉及 rt_mutex 与 cpuset 的联动，还需两个子系统维护者点头。
    verdict: 实时调度的难点不在调度算法，在记账——26 帖全在算「这笔带宽跟谁走、还给谁」。
    link: "https://lore.kernel.org/linux-rt-devel/<20261107014451.1487825-1-mathieu.desnoyers@efficios.com>/"

  - type: divider
    label: "📰 media"
    kind: section

  - type: highlight
    title: "★ CAMSS 补 SOF 帧同步：多 sensor 同时曝光的时序基础，v3"
    meta: "〔11-07 09:01 北京〕· [PATCH v3 00/11] Add SOF sequence logic · kernel.org"
    points:
      - label: 定位
        text: SOF（Start of Frame）是 sensor 输出帧的起始时刻标记。CAMSS 此前用 SOF 序号填 vb.sequence 不可靠；这 11 帖引入 SOF 序列追踪，并在 CSID gen2/gen3/340/680 上逐个打开 RDI SOF 跟踪，x1e/x2e 平台使能 frame_sync_en。
      - label: 为什么
        text: 帧同步（frame sync）是多相机系统的地基——两路 sensor 要在同一物理时刻曝光，靠的就是 SOF 事件对齐。上游有了可靠的 SOF 计数，用户态才能验证/驱动多路同步。
      - label: 细节
        text: 第 1 帖先加「流式期间 CPU 延迟 QoS」——SOF 处理对延迟敏感，这是配套的实时性保障。
    relevance: "和你相关：GMSL/多路 camera 帧同步是日常场景；CAMSS 的 SOF 序列追踪写法，做其它平台 frame sync 时可直接参照其事件模型。"
    link: "https://lore.kernel.org/linux-media/<20261107-v4l2-frame-sync-v3-0-e5bf7073a35d@kernel.org>/"

  - type: divider
    label: "📰 DRM / PCI / Rust"
    kind: section

  - type: highlight
    title: "★ msm a8xx GPU 崩溃现场抓取 v7：高通的「黑匣子」到第七版"
    meta: "〔11-07 07:22 北京〕· [PATCH v7 00/15] drm/msm/a8xx: GPU state capture support"
    points:
      - label: 定位
        text: A8xx 是高通新一代 GPU 架构；GPU 崩溃后留下什么现场、怎么取回，全靠 state capture——寄存器快照、任务队列状态等，类似内核的 devcoredump。
      - label: 数字
        text: v7，15 帖。GPU 崩溃抓取的价值不在「事后看」，而在能反向定位驱动 bug——没有现场，GPU 挂一次就是一笔糊涂账。
    relevance: "和你相关：嵌入式 GPU 偶发挂死时，能拿到现场与否决定能不能定位；这套机制的形态（快照 + 用户态导出）值得对照。"
    link: "https://lore.kernel.org/dri-devel/<20261106232220.47602-1-robin.clark@oss.qualcomm.com>/"

  - type: highlight
    title: "★ PCI qcom shutdown v8：重启前把 SMMU/NoC 收拾干净"
    meta: "〔11-07 09:45 北京〕· [PATCH v8 0/4] PCI: qcom: Implement shutdown() to avoid SMMU/NoC errors on reboot"
    points:
      - label: 定位
        text: 高通平台重启时，PCIe 控制器若不做 shutdown 清理，SMMU 与 NoC（片上网络）会报错——kexec/重启场景的常见脏日志与偶发挂死来源。
      - label: 做法
        text: 4 帖给 qcom PCIe 驱动实现 shutdown()：让控制器在系统关闭前停止 DMA、进入安全状态。
    relevance: "和你相关：RK/高通平台做 kexec、crash dump、快速重启时，PCIe 外设（NVMe/网卡）不打招呼就走是经典坑——上游这款 shutdown 实现是标准解法。"
    link: "https://lore.kernel.org/linux-pci/<20261107-shutdown-v8-0-bf607c6429b0@oss.qualcomm.com>/"

  - type: highlight
    title: "★ DRM File 私有数据 v2：Rust 侧给生命周期加上「标签」"
    meta: "〔11-07 10:20 北京〕· [PATCH v2 0/7] lifetime-parameterized DRM File private data"
    points:
      - label: 定位
        text: DRM 的 per-file 私有数据在 Rust 抽象里如何安全地表达「活多久」——7 帖引入带生命周期参数的类型，把 borrow 规则带进驱动数据。
      - label: 意义
        text: Rust for Linux 在图形栈的推进又添一块：从寄存器、调度队列到文件生命周期，抽象在逐层补齐。
    relevance: "和你相关：Rust 驱动抽象的设计讨论是理解「用类型系统编码生命周期」的最佳材料，C 驱动也能借鉴。"
    link: "https://lore.kernel.org/dri-devel/<20261107021427.2105374-1-dakr@kernel.org>/"

  - type: more
    title: "更多动态"
    items:
      - link: "https://lore.kernel.org/linux-rt-devel/<20261106235931.1478800-1-mathieu.desnoyers@efficios.com>/"
        text: "[PATCH 0/5] locking/rtmutex: priority inheritance fixes and tests——PI 修复带测试"
        time: "11-07 07:59"
      - link: "https://lore.kernel.org/linux-mm/<20261107023917.40606-1-himanshu.chauhan@oss.qualcomm.com>/"
        text: "[PATCH v8 0/8] riscv: Introduce support for hardware break/watchpoints"
        time: "11-07 10:39"
      - link: "https://lore.kernel.org/netdev/<20261106-s2500-mac-phy-support-v10-0-31b5a69b85b7@onsemi.com>/"
        text: "[PATCH net-next v10 00/11] Support for onsemi's S2500 10Base-T1S MAC-PHY——车载以太网 PHY"
        time: "11-07 07:18"
      - link: "https://lore.kernel.org/netdev/<20261107004935.2627329-1-omar@blockcast.net>/"
        text: "[PATCH net v6 0/6] amt: relay tunnel lifetime, validation and request-path hardening"
        time: "11-07 08:49"
      - link: "https://lore.kernel.org/netdev/<20261106234313.2537882-1-edumazet@kernel.org>/"
        text: "[PATCH net 0/2] ipv4: unclone skbs before recompiling IP options——重编选项前先脱克隆"
        time: "11-07 07:43"
      - link: "https://lore.kernel.org/linux-mm/<20261107-b4-uffd_marker_loss-v1-0-82926b22704c@kernel.org>/"
        text: "[PATCH 0/2] mm/userfaultfd: prevent poison marker loss——UFFD 毒化标记不丢"
        time: "11-07 07:51"

  - type: divider
    label: "📌 机制雷达：今天值得记住的 3 条跨域改动"
    kind: primary
  - type: toc
    items:
      - label: 资源提供者模型
        text: guest_memfd 从「自己管内存」变成「把内存来源抽象成 provider」——与 VFIO 的 mdev/vfio provider 同构。安全边界类子系统做「可插拔后端」，先例正在变多
      - label: 帧同步靠的是事件序列而非时钟
        text: CAMSS 的 SOF 追踪说明多相机同步在上游的落点是「可验证的事件序号」，不是 shared clock——用户态拿 SOF 计数对齐两路流，这是可移植的同步语义 · <a href="https://lore.kernel.org/linux-media/<20261107-v4l2-frame-sync-v3-0-e5bf7073a35d@kernel.org>/">原文</a>
      - label: 带宽记账与迁移语义
        text: deadline v4 的 26 帖几乎全在回答「任务搬家时配额跟谁走」——任何按资源配额调度的系统（cgroup、QoS、中断亲和）都会遇到同构问题

  - type: divider
    label: "📖 本期概念速查"
    kind: primary
  - type: toc
    items:
      - label: guest_memfd
        text: KVM 机密虚拟机（CoCo）的私有内存后端：内存不进普通用户空间映射，宿主机无法直接访问；本系列把它抽象成可插拔的资源提供者
      - label: SOF（Start of Frame）/ frame sync
        text: 帧起始事件；多相机系统靠对齐各路 SOF 实现同时曝光。CAMSS 用 SOF 序列追踪把事件变成可验证的序号
      - label: SCHED_DEADLINE 带宽
        text: 实时调度类按 CPU 时间配额（runtime/period）分配算力；任务迁移或 cpuset 重建时，配额必须跟着搬、跟着还
      - label: SMMU / NoC
        text: SMMU 是 ARM 平台的 IOMMU（设备 DMA 地址翻译）；NoC 是片上网络。重启时不清理 PCIe DMA，两者会报错甚至挂死
      - label: VFIO MMIO 通道
        text: 设备直通时 guest 访问设备 BAR 的路径；本 RFC 让它支持 iov_iter 与私有内存映射，是 CoCo 设备直通的关键一环

  - type: closing
    tagline: "如果对你有用，点个赞，或转给需要的朋友。"
    source: "数据来源：lore.kernel.org（全内核 13 列表）· 北京时间"
---
