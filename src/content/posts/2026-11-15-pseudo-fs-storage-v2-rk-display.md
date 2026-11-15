---
title: "「伪文件当存储」之争升级到 v2：42 帖引 176 条讨论；瑞芯微显示三连送审"
date: "2026-11-15"
desc: "11-15 雷达：fs 伪文件存储边界 RFC v2 扩到 42 帖，单日 176 条讨论；瑞芯微同日三连——DW DP 改进 v12、HDMI connector 初始化清理 25 帖、RK3568/RK3588 IEP2 反交错驱动；相机侧 CAMSS SM8750 到 v7。"
column: "daily"
tags: ["fs", "media", "DRM", "PCI", "net", "Rust"]
blocks:
  - type: hook
    text: >-
      今天的两条主线恰好是「边界」与「补齐」：fs 侧，<strong>伪文件系统文件不许当存储</strong>的
      RFC 升到 v2——42 帖、单日 <strong>176 条</strong>讨论，从 loop 设备一路管到 nvmet/fuse/target；
      嵌入式侧，瑞芯微一天三连：<strong>DW DP 改进 v12、HDMI connector 清理、IEP2 反交错驱动</strong>。

  - type: image
    src: "http://kernelplayer.oss-cn-beijing.aliyuncs.com/kernel-blog/2026-11-15/cover.png"
    alt: "封面 · 11月15日 · 伪文件存储与瑞芯微显示"

  - type: divider
    label: "📊 板块活跃度"
    kind: section
  - type: image
    src: "http://kernelplayer.oss-cn-beijing.aliyuncs.com/kernel-blog/2026-11-15/board-heat.png"
    alt: "板块活跃度条形图 · 11-15 近 24h"
  - type: paragraph
    text: >-
      近 24h 各板块真实计数：mm 307 · DRM 270 · LSM 153 · net 137 · fs 130 · media 110 ·
      block 97 · PCI 84 · Rust 23 · arch 11 · rt 5 · virtio 0（合计 1327）。
      周六的量不大，但 fs 的 130 条里 176 条讨论都围着一条系列——「伪文件当存储」的边界之争
      是本周最有争议的话题。

  - type: divider
    label: "🎬 今日导读"
    kind: primary
  - type: toc
    items:
      - label: 头条
        text: 伪文件当存储 v2——42 帖把边界从 loop 管到 nvmet/fuse/target
      - label: 头条
        text: 瑞芯微显示三连——DW DP v12、HDMI connector 清理、IEP2 反交错
      - label: 板块
        text: CAMSS SM8750 v7、rocket v17、PCI rockchip-host RFC、nova GSP-RM 日志
      - label: 机制
        text: 边界收口的连锁反应、RK 显示栈的上游化路径
      - label: 速查
        text: 伪文件系统、IEP2、DW DP、drmm_connector_hdmi_init、SM8750

  - type: divider
    label: "💡 今日头条"
    kind: primary

  - type: headline
    title: "「伪文件当存储」RFC v2：42 帖全线封堵，单日 176 条讨论"
    meta: "〔11-14 21:10 北京〕· [PATCH RFC v2 00/42] fs: don't use pseudo filesystem files as storage（系列 42 帖，末帖为 selftests）· kernel.org"
    points:
      - label: 现状
        text: procfs/sysfs 里的「文件」内容由内核现场生成，没有持久语义。但把它们当存储后端（loop 设备、nvmet 命名空间、fuse 直通、target fileio、USB gadget 大容量存储）从未被禁止——写进去的是幻象，读出来的是另一回事。
      - label: 方案
        text: v2 从 41 帖扩到 42 帖，逐个入口封堵：acct、erofs、usb gadget f_mass_storage、fuse、target fileio、nvmet、zloop 都不再接受伪文件系统文件作后备；并配一整套 selftests 覆盖 backing file 行为。
      - label: 为什么吵
        text: 176 条讨论说明这动了既有用法——有人靠 loop 挂伪文件做测试、有人拿它当轻量沙箱。评审要回答的是「哪些是真需求、哪些是未定义行为的侥幸」。
      - label: 信号
        text: 版本号到 v2、覆盖面扩到所有后端入口——方向已被认真对待；后续看维护者们怎么给「例外」划线。
    verdict: 「能读」和「能当存储」是两个契约——这个系列在替内核把界线画出来，代价是与一堆历史用法正面相遇。
    link: "https://lore.kernel.org/linux-mm/<20261114-work-loop-pseudo-v2-42-98639a2286fb@kernel.org>/"

  - type: headline
    title: "瑞芯微显示三连：DW DP 改进 v12、HDMI connector 清理、IEP2 反交错"
    meta: "〔11-14 13:01 北京〕· [PATCH v12 00/23] Synopsys DisplayPort Controller improvements for Rockchip platforms · Collabora"
    points:
      - label: 三线
        text: 同一天三条 RK 相关的显示/媒体系列：① Synopsys DW DisplayPort 控制器改进 v12（23 帖，RK 平台 DP 输出）；② drm connector HDMI 初始化清理 25 帖（drmm_connector_hdmi_init 统一路径，Collabora）；③ media：IEP2 反交错驱动（RK3568/RK3588 的硬件反交错单元）。
      - label: 为什么重要
        text: RK3588 的显示栈上游化一直在补齐：DP 输出、HDMI 初始化统一、视频后处理（反交错）——这三块正是「工业盒子/大屏」场景的常用能力。
      - label: 数字
        text: DW DP 系列磨到 <strong>v12</strong>——RK 显示栈的上游化不是一蹴而就，而是这样一版一版磨出来的。
    relevance: "和你相关：RK3588 做多屏/工业显示时，DP + HDMI + 反交错三条链路的上游进度直接决定能不能不背 BSP。"
    link: "https://lore.kernel.org/dri-devel/<20261114-synopsys-dw-dp-improvements-v12-0-d42d3dc5bdd4@collabora.com>/"

  - type: divider
    label: "📰 media / DRM"
    kind: section

  - type: highlight
    title: "★ CAMSS SM8750 到 v7：新一代旗舰 + IMX577 相机栈"
    meta: "〔11-14 19:33 北京〕· [PATCH v7 00/23] Add support for CAMSS on SM8750"
    points:
      - label: 定位
        text: 23 帖把 SM8750（新一代骁龙旗舰）的相机子系统接进 CAMSS，并带 eliza-evk 平台的 IMX577 sensor DT overlay——新平台 + 实际摄像头的完整组合。
      - label: 节奏
        text: v7，与 Kaanapali v25 同属高通相机上游化的密集推进期；两条线并行说明新一代平台的相机栈在同时落地。
    relevance: "和你相关：新 SoC 相机 bring-up 的「CAMSS 拓扑 + sensor overlay」组织方式在这里是现成模板。"
    link: "https://lore.kernel.org/linux-media/<20261114-add-support-for-camss-on-sm8750-v7-23-8ff2a11835f6@oss.qualcomm.com>/"

  - type: highlight
    title: "★ HDMI connector 初始化清理 25 帖：KMS 初始化语义再收口"
    meta: "〔11-15 02:05 北京〕· [PATCH 00/25] drm/connector: HDMI init cleanup（系列含 drmm_connector_hdmi_init 转换）· Collabora"
    points:
      - label: 定位
        text: 25 帖把 HDMI connector 的初始化统一到 drmm_connector_hdmi_init() 托管路径——与 reset 退役、writeback 清理同属 KMS 的「初始化语义收口」运动。
      - label: 意义
        text: 驱动不再各自管理 HDMI connector 的生命周期，核心层统一托管；测试也同步补齐（HDMI 2.0 scrambling 覆盖）。
    relevance: "和你相关：写 HDMI/bridge 驱动时，drmm_ 系列托管 API 是现在上游评审的默认期望。"
    link: "https://lore.kernel.org/dri-devel/<20261114-drm-conn-hdmi-cleanup-v1-6-20e8a33a2286@collabora.com>/"

  - type: highlight
    title: "★ rocket RK3576 NPU 到 v17：从我们报的 v15 又磨了两版"
    meta: "〔11-14 11:06 北京〕· [PATCH v17 00/12] accel/rocket: RK3576 NPU (RKNN) enablement"
    points:
      - label: 脉络
        text: 11-02 日报报道过它的 v15（15 帖：驱动加固 + 绑定 + 点亮三层）。两周后 v17，12 帖——系列在持续瘦身与收敛。
      - label: 意义
        text: 版本号继续攀升意味着评审仍在深入，但也说明没有方向性反对——RK3576 的 NPU 上游化在稳步推进。
    relevance: "和你相关：RK3576 的 AI 加速上游路径就是这条线，值得持续跟踪 v18 是否进 next。"
    link: "https://lore.kernel.org/dri-devel/<cover.1794615324.git.gahing@gahingwoo.com>/"

  - type: highlight
    title: "★ IEP2 反交错驱动：RK3568/RK3588 的视频后处理单元进上游"
    meta: "〔11-14 08:13 北京〕· [PATCH 0/3] media: rockchip: Add the IEP2 deinterlacer of RK3568/RK3588"
    points:
      - label: 定位
        text: IEP（Image Enhancement Processor）是 RK SoC 的图像增强/反交错硬件；3 帖为 IEP2 立 V4L2 驱动——隔行视频（老片源、广播流）的硬件反交错。
      - label: 意义
        text: RK 平台的视频后处理链路（解码 → 反交错 → 缩放/色彩）上游化再进一步。
    relevance: "和你相关：做视频播放/转码盒子时，反交错质量直接影响观感——硬件 IEP2 比软件 yadif 省 CPU。"
    link: "https://lore.kernel.org/linux-media/<20261114-iep2-v1-0-a8edde5a21e1@gmail.com>/"

  - type: divider
    label: "📰 PCI / net / Rust"
    kind: section

  - type: toc
    items:
      - label: PCI rockchip-host 配置空间处理 RFC v2
        text: RK PCIe host 对「下游设备未就绪时的配置空间访问」做保护——热插拔/未枚举设备的边角问题 · <a href="https://lore.kernel.org/linux-pci/<20261113-rfc-b4-v2-0-d6b14f95c1d6@boondocker.io>/">原文</a>
      - label: nova-core 保留 GSP-RM 日志缓冲 v8
        text: NVIDIA 开源驱动的固件日志（GSP-RM log）保留下来供调试——v8 收尾中 · <a href="https://lore.kernel.org/dri-devel/<20261114044304.245684-1-vladazaharova2018@gmail.com>/">原文</a>
      - label: tcp_collapse 防队列膨胀
        text: 8 帖防止 tcp_collapse() 把接收队列撑大——崩溃/慢消费场景的内存放大 · <a href="https://lore.kernel.org/netdev/<20261114040101.1043546-1-kuniyu@google.com>/">原文</a>
      - label: vsock 进网络命名空间 v6
        text: 把 guest vsock 设备归入 netns——容器化场景的隔离补齐 · <a href="https://lore.kernel.org/netdev/<20261113-vsock-guest-ns-v6-0-3737ce4673c0@meta.com>/">原文</a>

  - type: more
    title: "更多动态"
    items:
      - link: "https://lore.kernel.org/linux-mm/<20261113235238.3595412-1-joshua.hahnjy@gmail.com>/"
        text: "[PATCH 0/3] mm/page_alloc, vmscan: get_page_from_freelist cleanups"
        time: "11-14 07:52"
      - link: "https://lore.kernel.org/linux-mm/<20261114002822.1043378-1-joannelkoong@gmail.com>/"
        text: "[PATCH v3 0/4] mm: read root memcg stats from global counters instead of flushing"
        time: "11-14 08:29"
      - link: "https://lore.kernel.org/netdev/<patch-9e765e74d06edbba3fd85a0cd49c4bb5@loljews.com>/"
        text: "[PATCH net-next v6 0/3] net: ethernet: mtk_eth_soc: 9K jumbo frame support"
        time: "11-14 08:30"
      - link: "https://lore.kernel.org/netdev/<20261113235847.517308-1-kudzo51@gmail.com>/"
        text: "[PATCH net v3 0/7] net: bcm4908_enet: TX ring and DMA fixes"
        time: "11-14 07:58"
      - link: "https://lore.kernel.org/netdev/<20261113-b4-disp-1a9ab9b0-v1-0-4a7c8d85d849@proton.me>/"
        text: "[PATCH net 0/4] net/smc: fix the failover cursor switch and wrap rollover"
        time: "11-14 12:14"
      - link: "https://lore.kernel.org/netdev/<20261114040943.219870-1-demyansh@gmail.com>/"
        text: "[PATCH v2 0/2] arm64: csum: Add fused copy and Internet checksum"
        time: "11-14 12:09"
      - link: "https://lore.kernel.org/dri-devel/<20261113-smu8-overdrive-v1-0-763f07bdfca9@etsu.edu>/"
        text: "[PATCH 0/5] drm/amd/pm: overdrive support for smu8 (Carrizo/Stoney)"
        time: "11-14 11:04"
      - link: "https://lore.kernel.org/linux-pci/<20261114-shutdown-v9-0-5430c9f242ed@oss.qualcomm.com>/"
        text: "[PATCH v9 0/4] PCI: qcom: Implement shutdown() to avoid SMMU/NoC errors on reboot"
        time: "11-14 10:01"

  - type: divider
    label: "📌 机制雷达：今天值得记住的 3 条跨域改动"
    kind: primary
  - type: toc
    items:
      - label: 边界收口的连锁反应
        text: 一条「伪文件不许当存储」要改 acct/erofs/fuse/target/nvmet/gadget 七八个入口——内核的接口边界从来不是一处
      - label: RK 显示栈的上游化路径
        text: DP v12 + HDMI 托管化 + IEP2 反交错——嵌入式 SoC 显示栈的成熟标志是「所有常用链路都有上游驱动」
      - label: 固件日志也是驱动能力
        text: nova-core 保留 GSP-RM 日志——开源驱动能与闭源栈同台竞速的前提之一，是调试手段不缩水

  - type: divider
    label: "📖 本期概念速查"
    kind: primary
  - type: toc
    items:
      - label: 伪文件系统（pseudo fs）
        text: procfs/sysfs 等由内核现场生成内容的文件系统——内容无持久语义，不宜作为存储后端
      - label: IEP2
        text: Rockchip 的图像增强处理器第二代，支持反交错等视频后处理
      - label: DW DP
        text: Synopsys DesignWare DisplayPort 控制器；Rockchip 平台的 DP 输出基于它
      - label: drmm_connector_hdmi_init
        text: 托管（devm/drmm）风格的 HDMI connector 初始化 API——生命周期由核心层统一管理
      - label: GSP-RM log
        text: NVIDIA GPU 固件（GSP 运行时）的日志缓冲；保留它才能在上游驱动里调试固件交互

  - type: closing
    tagline: "如果对你有用，点个赞，或转给需要的朋友。"
    source: "数据来源：lore.kernel.org（全内核 13 列表）· 北京时间"
---
