---
title: "PISA 给 DMA 预映射超页；GMSL 解串器清理与 SM8150 四摄同日到场"
date: "2026-11-10"
desc: "11-10 雷达：Google 的 PISA RFC v2 用 25 帖给 DMA/机密计算预映射 IOVA 超页，单日 78 条讨论；driver core 的 device trust v2 扩到 19 帖；相机侧 GMSL 解串器 ds90ub960 清理、SM8150 CAMSS 与 LG G8x 四摄套件进上游。"
column: "daily"
tags: ["media", "mm", "PCI", "DRM", "net", "Rust"]
blocks:
  - type: hook
    text: >-
      今天的两个大讨论都在「减少运行期的不确定性」：Google 的 <strong>PISA</strong> 把 IOVA
      预先映射成超页，让 DMA 映射不再走逐页路径；NVIDIA 的 <strong>device trust</strong>
      把「设备可不可信」的判定提前到驱动绑定之前。相机侧则是熟悉的两个方向：GMSL 解串器
      驱动做代码清理，SM8150 加一整组四摄 sensor 支持。

  - type: image
    src: "http://kernelplayer.oss-cn-beijing.aliyuncs.com/kernel-blog/2026-11-10/cover.png"
    alt: "封面 · 11月10日 · PISA 与 GMSL 解串器"

  - type: divider
    label: "📊 板块活跃度"
    kind: section
  - type: image
    src: "http://kernelplayer.oss-cn-beijing.aliyuncs.com/kernel-blog/2026-11-10/board-heat.png"
    alt: "板块活跃度条形图 · 11-10 近 24h"
  - type: paragraph
    text: >-
      近 24h 各板块真实计数：net 739 · mm 380 · DRM 353 · fs 161 · media 134 ·
      PCI 126 · LSM 101 · block 82 · Rust 79 · rt 49 · arch 18 · virtio 0（合计 2222）。
      net 独自领跑；mm 的 380 里 PISA 与 xswap 两个大系列各占一角；Rust 79 维持高位。

  - type: divider
    label: "🎬 今日导读"
    kind: primary
  - type: toc
    items:
      - label: 头条
        text: PISA RFC v2——给 DMA 与机密计算预映射 IOVA 超页，25 帖引 78 条讨论
      - label: 头条
        text: device trust v2——驱动绑定前先问「这块设备可信吗」
      - label: 板块
        text: GMSL 解串器 ds90ub960 清理、SM8150 CAMSS + LG G8x 四摄、xswap 可扩展换出
      - label: 机制
        text: 预映射的取舍、信任判定的时机、国产 GPU 驱动的 UAPI 建设
      - label: 速查
        text: PISA / IOVA 超页、device trust、GMSL 解串器、xswap、drm/tyr

  - type: divider
    label: "💡 今日头条"
    kind: primary

  - type: headline
    title: "PISA RFC v2：把 IOVA 预先映射成超页，DMA 映射不再逐页走"
    meta: "〔11-10 02:25 北京〕· [RFC PATCH v2 00/25] PISA: Pre-mapped IOVA Superpage Allocator for DMA and CoCo · Google"
    points:
      - label: 现状
        text: DMA 映射（IOVA 分配 + 页表建立）历来是逐页的活：设备每次拿到新缓冲区，IOMMU 侧都要建立或改写映射。对高频小缓冲和机密计算（CoCo）场景，这笔开销和不确定性都碍事——CoCo 里映射操作还涉及与受信固件的交互。
      - label: 方案
        text: 25 帖做一个「预映射超页分配器」：把大块 IOVA 空间预先映射好，分配时直接在已映射的超页里切——运行期无需再建映射；配套 statistics 与 debugfs 观测，domain 拆除时统一释放。
      - label: 取舍
        text: 预映射意味着 IOVA 空间「占着不用也要占」——这是一笔空间换时间的交易。78 条讨论说明评审在细抠边界：预映射范围怎么定、和现有 iommu-dma 路径如何共存、CoCo 下的安全语义。
      - label: 信号
        text: 作者是 Google 的 Luigi Rizzo（网络与 IOMMU 侧的老面孔），系列跨投 mm/net/block 三个列表——它要动的是 IOMMU 公共路径，不是某个驱动的私活。
    verdict: 映射开销从「每次分配都付」变成「一次预先付」——这个思路在 IOMMU 领域迟早要来，问题只是边界怎么划。
    link: "https://lore.kernel.org/linux-mm/<20261109182533.3594984-1-lrizzo@google.com>/"

  - type: headline
    title: "device trust v2：驱动绑定之前，先判定这块设备可不可信"
    meta: "〔11-09 15:34 北京〕· [PATCH v2 00/19] driver core: Authorize device trust before driver binding · NVIDIA"
    points:
      - label: 现状
        text: 「设备是否可信」在今天是一堆散落的布尔状态与厂商补丁：USB 的 authorized、PCI 的 untrusted 位、Thunderbolt 的 DMA 防护，各管各的。
      - label: 方案
        text: 19 帖把信任判定收进 driver core：设备在绑定驱动<strong>之前</strong>要先经过授权——不可信设备的驱动绑定被推迟/拒绝，而不是绑上之后再打补丁式防护。
      - label: 为什么
        text: 时序很重要：「先绑定后防护」意味着驱动可能已经对不可信设备做了 DMA 配置、读了不可信数据。把检查挪到绑定前，等于把攻击面关在门外。v2 已从 17 帖扩到 19 帖，讨论在推进。
      - label: 关联
        text: 与上周的 mlx5 对抗模式（防宿主）同源——「默认对端不可信」正在从个别驱动上升为 driver core 的公共机制。
    verdict: 信任从「驱动各自防」收敛到「核心统一判」——这是 CoCo/热插拔时代的必修课。
    link: "https://lore.kernel.org/linux-pci/<20261109-device-trust-core-v2-0-3b12d9a9f861@nvidia.com>/"

  - type: divider
    label: "📰 media"
    kind: section

  - type: highlight
    title: "★ GMSL 解串器 ds90ub960：寄存器访问改用 guard(mutex)"
    meta: "〔11-10 05:10 北京〕· [PATCH v2] media: i2c: ds90ub960: use guard(mutex) in simple register accessors"
    points:
      - label: 定位
        text: DS90UB960 是 TI 的 FPD-Link III（GMSL 同类）四路解串器——多摄像头链路的枢纽。这帖把简单寄存器访问器的互斥锁改用 <code>guard(mutex)</code> 作用域写法。
      - label: 意义
        text: 小改动，但方向是内核的现代惯例：锁的生命周期交给作用域，少写 unlock、少一个泄漏路径。
    relevance: "和你相关：GMSL 链路调试绕不开解串器驱动的寄存器时序——guard() 写法正是现在上游驱动评审的标杆风格，自己的 BSP 驱动值得对齐。"
    link: "https://lore.kernel.org/linux-media/<20261109210940.7751-1-laurian.iacob@yahoo.com>/"

  - type: highlight
    title: "★ SM8150 CAMSS + LG G8x 四摄套件：一台老旗舰的完整相机栈进上游"
    meta: "〔11-10 06:38 北京〕· [PATCH 0/8] Add SM8150 CAMSS and LG G8x ThinQ camera sensors"
    points:
      - label: 定位
        text: 8 帖一次补齐：SM8150 的 CAMSS 支持（DT 绑定）、三星 S5K3M3 与 S5KGD1 两颗 sensor 驱动、ON Semi LC898123F40 自动对焦驱动——LG G8x ThinQ 的相机栈由此完整。
      - label: 为什么
        text: 老平台上游化的价值在「可维护」：BSP 冻结后，上游驱动仍跟着内核演进；一台 2019 年的手机能跑新内核相机，靠的就是这种工作。
    relevance: "和你相关：一次 bring-up 多颗 sensor + 对焦器的完整补丁组织方式（绑定/驱动/ACPI 或 DT 接线），是移植项目的标准模板。"
    link: "https://lore.kernel.org/linux-media/<20261109-sm8150-camera-v1-0-3d2e7b407516@gmail.com>/"

  - type: highlight
    title: "★ OV9734 上电时序 + Intel NUC M15 摄像头启用，v2"
    meta: "〔11-10 02:18 北京〕· [PATCH v2 0/3] media: ov9734, ipu-bridge: Enable the camera on the Intel NUC M15"
    points:
      - label: 定位
        text: 3 帖：OV9734 sensor 增加上电/断电时序、ipu-bridge 注册该 sensor、NUC M15 的摄像头由此可用。
      - label: 意义
        text: x86 笔记本摄像头的「sensor 驱动 + ACPI/ipu-bridge」组合拳又补一例——这类补丁是让 Linux 笔记本摄像头开箱可用的日常积累。
    relevance: "和你相关：sensor 上电时序（power on/off sequencing）在低功耗平台上是稳定性关键，这帖是简洁范本。"
    link: "https://lore.kernel.org/linux-media/<20261109-ov9734-ipu6-v2-0-0481b512c4c0@gmail.com>/"

  - type: divider
    label: "📰 DRM / mm / net"
    kind: section

  - type: highlight
    title: "★ drm/tyr v6：国产 GPU 驱动的 UAPI 建设推进到 VM/BO ioctl"
    meta: "〔11-09 08:37 北京〕· [PATCH v6 00/10] drm/tyr: add VM and BO ioctl support · 麒麟软件"
    points:
      - label: 定位
        text: drm/tyr 是麒麟软件提交的 GPU 驱动，v6 补齐 VM 与 BO（缓冲对象）的 ioctl——用户态分配显存、管理虚拟地址空间的入口。
      - label: 意义
        text: 新 GPU 驱动的 UAPI 从零建设是最难的一步（一旦合入就不能随意改）；v6 说明设计在收敛。
    relevance: "和你相关：新 GPU/媒体驱动的 UAPI 设计（VM/BO/ioctl 划分）可以直接对照——国内厂商上游化的进度值得跟踪。"
    link: "https://lore.kernel.org/dri-devel/<20261109-tyr-ioctls-v6-0-b2896bf2b3c9@kylinos.cn>/"

  - type: highlight
    title: "★ xswap phase I v5：可扩展换出设备的第一步"
    meta: "〔11-09 13:55 北京〕· [PATCH v5 00/19] mm, swap: extendable swap devices (xswap phase I)"
    points:
      - label: 定位
        text: 19 帖做「可扩展的 swap 设备」第一阶段——swap 设备不再是一次设定好就不动的配置，而能按需扩展。
      - label: 意义
        text: 内存紧张时动态加 swap 空间，对容器/云主机是实用能力；v5 说明设计已被评审接受大半。
    relevance: "和你相关：嵌入式上 swap 用得少，但「设备可扩展」的框架设计（phase I/II 分期推进）是大型 mm 特性的标准打法。"
    link: "https://lore.kernel.org/linux-mm/<20261109055455.536925-1-baoquan.he@linux.dev>/"

  - type: highlight
    title: "★ 网络 sysctl 的 data-race 标注：14 帖给「读配置」消除竞争"
    meta: "〔11-09 10:54 北京〕· [PATCH net-next 00/14] net: annotate data-races around sysctl knobs"
    points:
      - label: 定位
        text: sysctl 参数可随时被用户改写，而网络路径读取它们时历来不做标记——KCSAN 时代的正确做法是显式标注这些数据竞争。
      - label: 意义
        text: 标注不是消灭竞争，而是把「有意为之的宽松读取」从噪声里区分出来；这是让 KCSAN 可用的前提工程。
    relevance: "和你相关：驱动里读全局可调参数（如 debug 开关）也会触发同类报告，标注惯例值得沿用。"
    link: "https://lore.kernel.org/netdev/<20261109025425.328445-1-jiayuan.chen@linux.dev>/"

  - type: more
    title: "更多动态"
    items:
      - link: "https://lore.kernel.org/linux-mm/<20261109-kpkeys-v10-0-aa6c4d9603bc@arm.com>/"
        text: "[PATCH RFC v10 00/22] pkeys-based page table hardening——Arm 用 pkeys 加固页表"
        time: "11-10 00:00"
      - link: "https://lore.kernel.org/dri-devel/<20261109-nova-timer-v6-0-5544a3bd8b28@redhat.com>/"
        text: "[PATCH v6 0/2] nova-core: add initial support for gpu timer"
        time: "11-09 09:56"
      - link: "https://lore.kernel.org/dri-devel/<20261109-jshekhar-nt37802-v2-0-a8e9efdcabd7@oss.qualcomm.com>/"
        text: "[PATCH v2 0/2] drm/panel: Add support for Novatek NT37802"
        time: "11-09 14:27"
      - link: "https://lore.kernel.org/netdev/<20261109023022.770-1-javen_xu@realsil.com.cn>/"
        text: "[PATCH net-next v1 0/3] r8169: add PTP support for RTL8127a"
        time: "11-09 10:30"
      - link: "https://lore.kernel.org/netdev/<20261109023535.58855-1-clementwei90@163.com>/"
        text: "[PATCH net v10 0/2] tun: fix re-attaching the socket filter"
        time: "11-09 10:35"
      - link: "https://lore.kernel.org/netdev/<20261109033154.2161803-1-rkannoth@marvell.com>/"
        text: "[PATCH v21 net-next 0/2] octeontx2: mqprio bandwidth offload for NIX TX schedulers"
        time: "11-09 11:32"

  - type: divider
    label: "📌 机制雷达：今天值得记住的 3 条跨域改动"
    kind: primary
  - type: toc
    items:
      - label: 预映射的取舍成为 DMA 议题
        text: PISA 把「运行期少做事」换成「启动时多占空间」——IOMMU 性能优化的新方向，CoCo 场景是主要推手 · <a href=\"https://lore.kernel.org/linux-mm/<20261109182533.3594984-1-lrizzo@google.com>/\">原文</a>
      - label: 信任判定的时机前移
        text: device trust 把检查放到驱动绑定前——「先绑定后防护」的旧模型正在被替换 · <a href=\"https://lore.kernel.org/linux-pci/<20261109-device-trust-core-v2-0-3b12d9a9f861@nvidia.com>/\">原文</a>
      - label: 国产 GPU 驱动的上游节奏
        text: drm/tyr 走到 v6，VM/BO UAPI 成形——国内厂商从「提交驱动」进入「建设 UAPI」阶段，这是上游化真正的门槛

  - type: divider
    label: "📖 本期概念速查"
    kind: primary
  - type: toc
    items:
      - label: PISA / IOVA 超页
        text: 预映射 IOVA（设备地址空间）分配器：把大块地址空间预先映射成超页，分配时直接切分，避免运行期逐页建立映射
      - label: device trust
        text: 设备可信度判定：不可信设备（热插拔、外部接口）在绑定驱动前需经授权，防止驱动对不可信设备过早配置 DMA
      - label: GMSL / FPD-Link 解串器
        text: 车载/工业多相机链路的串并转换器件；DS90UB960 是 TI 的四路解串器，与 Maxim GMSL 同类场景
      - label: xswap
        text: 可扩展 swap 设备项目（phase I）：swap 空间不再固定，可运行期扩展
      - label: KCSAN 数据竞争标注
        text: 对「有意宽松」的无锁读取显式标注，使自动检测器的报告只保留真问题

  - type: closing
    tagline: "如果对你有用，点个赞，或转给需要的朋友。"
    source: "数据来源：lore.kernel.org（全内核 13 列表）· 北京时间"
---
