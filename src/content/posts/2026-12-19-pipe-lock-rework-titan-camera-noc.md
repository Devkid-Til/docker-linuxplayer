---
title: "pipe 持锁睡眠 83 帖大改造；高通 Titan 相机 NoC 互联驱动 v3 亮相"
date: "2026-12-19"
desc: "12-19 雷达：pipe 子系统 83 帖 RFC——「持锁睡眠」的系统性改造；高通 Titan 相机 NoC 互联驱动 v3；VKMS ConfigFS 大修 v8（42 帖）、iris 修复到 v2、BPF OOM v6。"
column: "daily"
tags: ["fs", "media", "DRM", "mm", "net"]
blocks:
  - type: hook
    text: >-
      今天有个「巨无霸」：<strong>pipe 子系统 83 帖 RFC</strong>——把「持锁睡眠」这个老毛病做系统性改造，
      一天之内 170 条讨论。相机侧，高通的 <strong>Titan 相机 NoC 互联</strong>驱动到 v3；
      VKMS 的 ConfigFS 大修到 v8（42 帖）。

  - type: image
    src: "http://kernelplayer.oss-cn-beijing.aliyuncs.com/kernel-blog/2026-12-19/cover.png"
    alt: "封面 · 12月19日 · pipe 改造与 Titan NoC"

  - type: divider
    label: "📊 板块活跃度"
    kind: section
  - type: image
    src: "http://kernelplayer.oss-cn-beijing.aliyuncs.com/kernel-blog/2026-12-19/board-heat.png"
    alt: "板块活跃度条形图 · 12-19 近 24h"
  - type: paragraph
    text: >-
      近 24h 各板块真实计数：net 979 · DRM 639 · mm 425 · fs 324 · media 203 ·
      PCI 185 · LSM 115 · rt 103 · block 89 · Rust 62 · arch 2 · virtio 1（合计 3127）。
      合并窗口期的又一天高位；<strong>fs 324 里 pipe 的 83 帖是主力</strong>。

  - type: divider
    label: "🎬 今日导读"
    kind: primary
  - type: toc
    items:
      - label: 头条
        text: pipe 83 帖 RFC——持锁睡眠的系统性改造
      - label: 头条
        text: 高通 Titan 相机 NoC 互联驱动 v3——相机链路的互联层上游
      - label: 板块
        text: VKMS ConfigFS v8、iris v2、BPF OOM v6、Tegra 老接口 v12
      - label: 机制
        text: 锁粒度的正确姿势、互联层的上游化
      - label: 速查
        text: pipe mutex、ConfigFS、NoC、OOM、SC7180

  - type: divider
    label: "💡 今日头条"
    kind: primary

  - type: headline
    title: "pipe 83 帖 RFC：把「持锁睡眠」从管道子系统里系统性地清掉"
    meta: "〔12-19 03:19 北京〕· [PATCH RFC 00/83] pipe: don't sleep with the pipe locked"
    points:
      - label: 现状
        text: pipe（管道）是 Unix 最古老的 IPC——shell 里的 | 就是用它。pipe 内部持锁时会做可能睡眠的操作（分配内存等）。
      - label: 痛点
        text: 「持锁睡眠」是内核里的一类经典禁忌——自旋锁/特定锁语境下睡眠会触发 scheduling while atomic，长期是稳定性与正确性的双重隐患。
      - label: 方案
        text: 83 帖的 RFC 把 pipe 的持锁路径系统性梳理改造——把会睡眠的操作挪出锁内，锁只护真正需要互斥的部分。
      - label: 信号
        text: 单系列 170 条讨论——管道是所有人都在用的基础设施，这种改动牵一发动全身，评审密度可想而知。
    verdict: 基础设施级的「外科手术」：83 帖换一个子系统的锁卫生——这种活没人鼓掌，但所有人受益。
    link: "https://lore.kernel.org/linux-fsdevel/<20261218-work-pipe-mutex-legible-spinlock-v1-0-363587629cf2@kernel.org>/"

  - type: headline
    title: "高通 Titan 相机 NoC 互联驱动 v3：相机链路的互联层走上游"
    meta: "〔12-18 22:17 北京〕· [PATCH v3 00/10] Add the Qualcomm Titan camera NoC interconnect provider · Qualcomm"
    points:
      - label: 定位
        text: Titan 是高通相机子系统的片上网络（NoC）——相机 pipeline 各组件（sensor/CSI/ISP）之间的高速互联总线。
      - label: 方案
        text: 10 帖为 Titan NoC 立互联驱动（interconnect provider），让相机链路的带宽分配可以被内核统一管理。
      - label: 为什么
        text: "相机多路高分辨率场景，带宽分配是性能与稳定性的关键；NoC 驱动上游化后，带宽策略不再是厂商黑盒。"
      - label: 意义
        text: "相机链路的上游化又多一块拼图：sensor（CAMSS）→ 互联（Titan NoC）→ ISP（Mali-C720 本周也动了）→ 编解码（Glymur/iris/MTK）——整条链的每一段都有上游动作。"
    verdict: 相机链路「每一段都在上游化」从口号变成事实——本周是这条链的转折点。
    link: "https://lore.kernel.org/linux-media/<20261218141704.3506896-1-atanas.filipov@oss.qualcomm.com>/"

  - type: divider
    label: "📰 DRM / mm"
    kind: section

  - type: highlight
    title: "★ VKMS ConfigFS 大修到 v8：42 帖"
    meta: "〔12-19 02:28 北京〕· [PATCH v8 00/42] VKMS: Fix ConfigFS and introduce multiple configFS attributes · Bootlin"
    points:
      - label: 定位
        text: VKMS（虚拟 KMS 驱动）是显示栈的测试床——ConfigFS 接口大修到第八版，42 帖修配置并新增多个属性。
      - label: 意义
        text: VKMS 越完善，显示驱动的无硬件测试就越可行——显示栈的可测试性在持续抬高。
    relevance: "和你相关：写显示驱动的自动化测试时，VKMS 是你唯一不需要硬件的试验场。"
    link: "https://lore.kernel.org/dri-devel/<20261218-vkms-all-config-v8-0-009c1c59b71a@bootlin.com>/"

  - type: highlight
    title: "★ iris 修复到 v2：26 帖，昨天 27 帖的 v1 迅速迭代"
    meta: "〔12-18 19:55 北京〕· [PATCH v2 00/26] media: iris: fix decoder firmware crashes and stalls · Qualcomm"
    points:
      - label: 脉络
        text: "昨天的固件崩溃修复 v1（27 帖）一天后到 v2（26 帖）——评审意见被快速吸收。"
      - label: "意义"
        text: "「修复包」快速迭代是健康的信号——问题清单明确，逐条在过。"
    relevance: "和你相关：iris 的容错路径写法，是视频解码稳定性的现成对照。"
    link: "https://lore.kernel.org/linux-media/<20261218-iris-gen1-fixes-v2-0-5eaaf1d8b652@oss.qualcomm.com>/"

  - type: highlight
    title: "★ BPF OOM 系列到 v6：36 帖"
    meta: "〔12-18 07:32 北京〕· [PATCH bpf-next v6 00/36] mm: BPF OOM · Google"
    points:
      - label: 定位
        text: "把 OOM（内存耗尽）处理路径与 BPF 结合——让内存压力事件可以被 BPF 程序观测与响应。"
      - label: "意义"
        text: "内存管理加上可编程观测面——OOM 从「内核黑盒」变成「可挂程序的事件源」。"
    relevance: "和你相关：嵌入式内存紧张设备的 OOM 调试与自愈，这条路径值得关注。"
    link: "https://lore.kernel.org/linux-mm/<cover.1797549893.git.bgardon@google.com>/"

  - type: more
    title: "更多动态"
    items:
      - link: "https://lore.kernel.org/dri-devel/<20261218162507.144870-1-clamor95@gmail.com>/"
        text: "[PATCH v12 00/13] drm/tegra: Add support for Tegra20/Tegra30 8-bit CPU interface（老 Tegra 显示接口 v12）"
        time: "12-19 00:25"
      - link: "https://lore.kernel.org/linux-media/<20261218-iris-sc7180-v1-0-2600d5dd35b2@oss.qualcomm.com>/"
        text: "[PATCH 00/11] media: iris: add SC7180 support（iris 新增 SC7180 平台）"
        time: "12-18 19:27"
      - link: "https://lore.kernel.org/linux-fsdevel/<20261218-b4-ofd-seals-v3-0-93593b025d9b@bacik.io>/"
        text: "[PATCH RFC v3 00/15] fs: add seals to open files（打开文件加 seals，v3）"
        time: "12-18 23:12"

  - type: divider
    label: "📌 机制雷达：今天值得记住的 3 条"
    kind: primary
  - type: toc
    items:
      - label: 锁卫生是基础设施
        text: "pipe 83 帖说明：越老的基础设施，锁语境里的历史遗留越多——清理它的价值远超新功能"
      - label: 相机链路的互联层
        text: "Titan NoC 上游化说明：相机链路的带宽分配正在被内核接管——不再是厂商黑盒"
      - label: 测试床的价值
        text: "VKMS v8 的 42 帖说明：无硬件测试环境的投入，是整个显示栈质量的底座"

  - type: divider
    label: "📖 本期概念速查"
    kind: primary
  - type: toc
    items:
      - label: pipe mutex
        text: "管道内部的互斥锁；「持锁睡眠」指持锁时执行可能睡眠的操作——内核经典禁忌"
      - label: ConfigFS
        text: "内核的运行时配置文件系统（/sys/kernel/config）；VKMS 用它做虚拟显示配置"
      - label: NoC
        text: "Network on Chip，片上网络：SoC 内部各 IP 模块间的高速互联总线"
      - label: OOM
        text: "Out of Memory，内存耗尽；本系列把 OOM 路径接上 BPF 观测面"
      - label: SC7180
        text: "高通骁龙平台（Chromebook 常见）；iris 解码驱动本次新增支持"

  - type: closing
    tagline: "如果对你有用，点个赞，或转给需要的朋友。"
    source: "数据来源：lore.kernel.org（全内核 13 列表）· 北京时间"
---
