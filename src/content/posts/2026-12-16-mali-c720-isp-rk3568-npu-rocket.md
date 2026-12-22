---
title: "Arm 官方出手：Mali-C720 ISP 驱动进上游评审；RK3568 NPU 借 rocket 到 RFC v5"
date: "2026-12-16"
desc: "12-16 雷达：Arm 官方提交 Mali-C720 ISP 驱动 v2（23 帖）——Mali 系列 ISP 第一次有官方上游驱动；RK3568 NPU 借 rocket 加速器到 RFC v5；CAMSS 硬件 SOF 时间戳 v5、高通 msm 新增 Hawi/Maili GPU、Homa 传输协议第 21 轮。"
column: "daily"
tags: ["media", "DRM", "PCI", "net", "Rust"]
blocks:
  - type: hook
    text: >-
      今天是「摄像头/加速器上新」日：<strong>Arm 官方</strong>把 Mali-C720 的 ISP 驱动
      送进了上游评审（23 帖）——Mali 系列 ISP 第一次有官方驱动的上游路径；
      <strong>RK3568 的 NPU</strong> 借 rocket 加速器框架冲到 RFC v5。
      CAMSS 的硬件 SOF 时间戳也顺势到 v5。

  - type: image
    src: "http://kernelplayer.oss-cn-beijing.aliyuncs.com/kernel-blog/2026-12-16/cover.png"
    alt: "封面 · 12月16日 · Mali-C720 ISP 与 RK3568 NPU"

  - type: divider
    label: "📊 板块活跃度"
    kind: section
  - type: image
    src: "http://kernelplayer.oss-cn-beijing.aliyuncs.com/kernel-blog/2026-12-16/board-heat.png"
    alt: "板块活跃度条形图 · 12-16 近 24h"
  - type: paragraph
    text: >-
      近 24h 各板块真实计数：net 784 · DRM 535 · mm 406 · fs 191 · media 174 ·
      PCI 105 · block 72 · Rust 72 · LSM 60 · rt 52 · arch 31 · virtio 0（合计 2482）。
      热度仍在合并窗口期的高位；<strong>media 174 里有两条对相机方向最重的消息</strong>。

  - type: divider
    label: "🎬 今日导读"
    kind: primary
  - type: toc
    items:
      - label: 头条
        text: Mali-C720 ISP 驱动 v2——Arm 官方 ISP 上游首秀
      - label: 头条
        text: RK3568 NPU 借 rocket 到 RFC v5——Rockchip AI 加速上游路再进一步
      - label: 板块
        text: CAMSS 硬件 SOF v5、msm 新 GPU、Homa v21、PCI 配置空间索引
      - label: 机制
        text: ISP 上游化的意义、加速器栈的 Rust 化
      - label: 速查
        text: ISP、rocket、SOF 时间戳、RFC、Homa

  - type: divider
    label: "💡 今日头条"
    kind: primary

  - type: headline
    title: "Arm 官方 Mali-C720 ISP 驱动 v2：Mali ISP 第一次有官方上游路径"
    meta: "〔12-15 21:27 北京〕· [PATCH v2 00/23] Add Arm Mali-C720 Image Signal Processor Driver · Arm"
    points:
      - label: 现状
        text: Arm 的 Mali 系列不止 GPU——C720 是它面向嵌入式/移动的新 ISP（图像信号处理器）。此前用这颗 ISP 的厂商只能靠私有驱动栈。
      - label: 方案
        text: 23 帖把完整 ISP 驱动送进评审：v2 已经是第二轮打磨，说明 v1 的评审意见被吸收过一轮。
      - label: 为什么重
        text: ISP 是相机链路里最难上游化的部件——寄存器级闭源、3A 算法耦合深。Arm 官方亲自走 upstream，意味着 Mali ISP 从此有了被 Linux 主线收编的可能。
      - label: 意义
        text: 用 Mali-C720 的 SoC（以及后续 Mali ISP 家族）不再需要厂商私有栈——上游驱动 + 标准 V4L2 接口就是全部依赖。
    verdict:  ISP 上游化是相机链路最难啃的骨头；官方下场，这事的分量比代码本身大。
    link: "https://lore.kernel.org/linux-media/<20261215-b4-initial-upstream-candidate-v2-0-b8bde344bd84@arm.com>/"

  - type: headline
    title: "RK3568 NPU 借 rocket 加速器到 RFC v5：Rockchip AI 上游化持续推进"
    meta: "〔12-15 18:43 北京〕· [PATCH 00/15] RK3568 NPU support for the rocket accelerator (RFC v5)"
    points:
      - label: 现状
        text: rocket 是上游社区给 Rockchip NPU 写的开源加速器驱动框架，先支持了 RK3576；RK3568 的 NPU 一直缺上游支持。
      - label: 方案
        text: 15 帖 RFC v5：在 rocket 框架里补 RK3568 NPU 的支持——已经是第五轮，框架的适配模式在收敛。
      - label: 为什么
        text: NPU 驱动上游化的价值不只是「能用」：标准 accel 接口意味着 Rockchip 设备可以脱离厂商内核跑 AI 推理。
      - label: 意义
        text: RK3568 是大量边缘 AI 盒子的主力 SoC——这颗 NPU 进上游，等于一大批存量设备的 AI 能力被主线解锁。
    verdict: Rockchip NPU 的上游化从「单点支持」走向「家族覆盖」——v5 说明这条路在稳定推进。
    link: "https://lore.kernel.org/dri-devel/<20261215104332.1959585-1-midgy971@gmail.com>/"

  - type: divider
    label: "📰 media / DRM"
    kind: section

  - type: highlight
    title: "★ CAMSS 硬件 SOF 时间戳到 v5：从 v4 到 v5 只用两周"
    meta: "〔12-15 18:24 北京〕· [PATCH v5 00/15] media: qcom: camss: Report the hardware SOF timestamp · Qualcomm"
    points:
      - label: 脉络
        text: 12-04 我们报道过 v4（帧时间戳从软中断打点换硬件打点）；v5 继续磨——多摄同步、传感器融合都依赖这个精度。
      - label: 信号
        text: 高频率版本迭代 + 官方（Qualcomm oss）作者——说明这是 Qualcomm 内部认可的正经工作项，不是个人兴趣驱动。
    relevance: "和你相关：多摄同步、VIO 对齐的直接收益项；这个系列合入后，Qcom 平台的帧时间戳就有官方精度。"
    link: "https://lore.kernel.org/linux-media/<20261215-camss-hw-ts-v5-0-122f2ea5108f@oss.qualcomm.com>/"

  - type: highlight
    title: "★ msm 新增 Hawi / Maili GPU 支持 v2：高通新 GPU 平台进 drm/msm"
    meta: "〔12-15 21:32 北京〕· [PATCH v2 00/17] drm/msm: Support for Hawi & Maili GPU · Qualcomm"
    points:
      - label: 定位
        text: drm/msm 驱动扩展支持 Hawi 与 Maili 两个新 GPU——17 帖的平台支持包。
      - label: 意义
        text: 新 GPU 平台进 msm 主线驱动，意味着对应 SoC 的图形栈可以跑上游——不用等厂商内核。
    relevance: "和你相关：高通新平台的显示/相机联合调试，上游 GPU 支持是前置条件。"
    link: "https://lore.kernel.org/dri-devel/<20261215-hawi-gpu-v2-0-25da554ab8bb@oss.qualcomm.com>/"

  - type: highlight
    title: "★ Homa 传输协议第 21 轮：数据中心级 RPC 传输继续冲 net-next"
    meta: "〔12-16 05:47 北京〕· [PATCH net-next v21 00/15] Begin upstreaming Homa transport protocol · Stanford"
    points:
      - label: 定位
        text: Homa 是 John Ousterhout 主导的新型 RPC 传输协议——为数据中心内低延迟、高并发通信设计，替代 TCP 在这类场景的短板。
      - label: 信号
        text: 第 21 版还在冲——这个系列是近年 net 板块最持久的长线之一，每一版都在按 netdev 的评审意见打磨。
    relevance: "和你相关：嵌入式里不直接用，但「按评审意见逐版收敛」的过程是理解上游评审节奏的绝佳样本。"
    link: "https://lore.kernel.org/netdev/<20261215214635.67984-1-ouster@cs.stanford.edu>/"

  - type: divider
    label: "📰 PCI / 其他"
    kind: section

  - type: highlight
    title: "★ PCI 配置空间按偏移建索引 v3：20 帖，Google 出品"
    meta: "〔12-16 05:54 北京〕· [PATCH v3 00/20] PCI: Index saved configuration space by offset · Google"
    points:
      - label: 定位
        text: PCI 设备保存的配置空间目前按列表存储；这个系列把它改成按偏移索引——查找更快、结构更清晰。
      - label: 意义
        text: 数据结构层面的整理，为后续的 PCI 状态保存/恢复优化铺路；属于「先修地基」型工作。
    relevance: "和你相关：PCIe 链路的 suspend/resume、hotplug 稳定性都踩在配置空间管理上。"
    link: "https://lore.kernel.org/dri-devel/<20261215215406.985352-1-dmatlack@google.com>/"

  - type: more
    title: "更多动态"
    items:
      - link: "https://lore.kernel.org/linux-fsdevel/<20261215-b4-ntfs-delalloc-fixes-v10-0-0ddc527ea7b8@proton.me>/"
        text: "[PATCH v10 00/18] ntfs: delayed allocation accounting and stale data fixes（ntfs 到 v10）"
        time: "12-15 09:13"
      - link: "https://lore.kernel.org/linux-media/<20261214-kbug-l2267-v1-1-88d59aabb8f1@gmail.com>/"
        text: "[PATCH] media: amphion: Limit the bytesperline requested by user space（NXP 编解码器限制用户越界）"
        time: "12-15 10:13"
      - link: "https://lore.kernel.org/linux-media/<20261215-isi_discard_buffer-v1-1-afb861e19c20@oss.nxp.com>/"
        text: "[PATCH] media: imx8-isi: Fix chroma DMA addresses for discard buffers（ISI 丢弃 buffer 的色度地址修正）"
        time: "12-15 15:37"
      - link: "https://lore.kernel.org/linux-media/<20261215-unique-ref-v24-0-ceae387e3f20@kernel.org>/"
        text: "[PATCH v24 0/5] rust: add `Ownable` trait and `Owned` type（Rust 所有权抽象到 v24）"
        time: "12-15 19:48"
      - link: "https://lore.kernel.org/linux-media/<20261215-b4-for-memfd-cgroup-v1-0-124d43ed4e63@kylinos.cn>/"
        text: "[PATCH 0/3] iommufd: charge memfd folios to the mapping owner's cgroups（内存记账归属修正）"
        time: "12-15 18:29"

  - type: divider
    label: "📌 机制雷达：今天值得记住的 3 条"
    kind: primary
  - type: toc
    items:
      - label: ISP 上游化破局
        text: Mali-C720 由 Arm 官方送上游——ISP 这个最难啃的部件开始被主线收编，比代码量更重要的是姿态
      - label: 加速器栈的家族化
        text: rocket 从 RK3576 扩到 RK3568——加速器框架一旦立住，扩平台就是套路活
      - label: 时间戳精度的持续提升
        text: CAMSS SOF v4→v5 两周一版——硬件打点方案在被快速认可，多摄同步的上游路径在变稳

  - type: divider
    label: "📖 本期概念速查"
    kind: primary
  - type: toc
    items:
      - label: ISP
        text: "Image Signal Processor，图像信号处理器：sensor 原始数据进、可用图像出；相机链路里最难上游化的部件"
      - label: rocket
        text: "上游社区的 Rockchip NPU 开源加速器驱动框架；本次扩到 RK3568"
      - label: SOF 时间戳
        text: "帧开始时刻的时间戳；硬件打点消除软中断抖动，是多摄同步的精度来源"
      - label: Homa
        text: "面向数据中心 RPC 的新型传输协议（替代 TCP 的低延迟方案），由 John Ousterhout 主导，已磨到 v21"
      - label: 配置空间索引
        text: "PCI 设备保存的配置寄存器按偏移建索引——查找从遍历变直达，是 PCI 状态管理的地基改造"

  - type: closing
    tagline: "如果对你有用，点个赞，或转给需要的朋友。"
    source: "数据来源：lore.kernel.org（全内核 13 列表）· 北京时间"
---
