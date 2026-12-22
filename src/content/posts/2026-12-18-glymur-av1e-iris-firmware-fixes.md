---
title: "高通 Glymur AV1 硬编码器首次亮相；iris 解码固件崩溃一次修 27 帖"
date: "2026-12-18"
desc: "12-18 雷达：Qualcomm 首次提交 Glymur 平台 AV1 硬件编码器（AV1E）驱动 36 帖；iris 视频解码器固件崩溃/卡死一次修 27 帖；NVIDIA vGPU manager 到 v8；media 多上下文操作 v3、HDMI 接口清理 v3。"
column: "daily"
tags: ["media", "DRM", "LSM", "net", "Rust"]
blocks:
  - type: hook
    text: >-
      今天是视频编码日：高通把 <strong>Glymur 平台的 AV1 硬件编码器</strong>第一次送进上游
      （36 帖）；同一天 iris 视频解码器把「固件崩溃/卡死」打包修了 <strong>27 帖</strong>。
      NVIDIA vGPU manager 到 v8，media 框架多了「多上下文操作」的原语。

  - type: image
    src: "http://kernelplayer.oss-cn-beijing.aliyuncs.com/kernel-blog/2026-12-18/cover.png"
    alt: "封面 · 12月18日 · Glymur AV1E 与 iris 修复"

  - type: divider
    label: "📊 板块活跃度"
    kind: section
  - type: image
    src: "http://kernelplayer.oss-cn-beijing.aliyuncs.com/kernel-blog/2026-12-18/board-heat.png"
    alt: "板块活跃度条形图 · 12-18 近 24h"
  - type: paragraph
    text: >-
      近 24h 各板块真实计数：net 975 · DRM 632 · mm 451 · media 227 · PCI 196 ·
      fs 178 · LSM 152 · Rust 116 · rt 110 · block 80 · arch 37 · virtio 0（合计 3154）。
      本周的最高峰——net 逼近 1000；<strong>media 227 里两条都来自高通</strong>。

  - type: divider
    label: "🎬 今日导读"
    kind: primary
  - type: toc
    items:
      - label: 头条
        text: Glymur AV1E 驱动——高通 AV1 硬编码器的上游首秀
      - label: 头条
        text: iris 固件崩溃修复 27 帖——解码稳定性的系统性收口
      - label: 板块
        text: vGPU v8、多上下文操作 v3、HDMI 接口清理 v3
      - label: 机制
        text: 新硬件的上游节奏、固件稳健性、AI 审查的在场
      - label: 速查
        text: AV1E、stateful 解码、多上下文、固件崩溃、VM_BIND

  - type: divider
    label: "💡 今日头条"
    kind: primary

  - type: headline
    title: "高通 Glymur AV1E：AV1 硬件编码器驱动首次送上游，36 帖"
    meta: "〔12-18 02:47 北京〕· [PATCH 00/36] media: qcom: Add Qualcomm Glymur AV1 encoder (AV1E) driver · Qualcomm"
    points:
      - label: 现状
        text: AV1 编码此前在 Qualcomm 平台只能靠私有驱动/厂商内核；Glymur 是新平台的代号，AV1E 是它的硬件编码器。
      - label: 方案
        text: 36 帖从零立驱动：V4L2 M2M 编码路径、平台 glue、控制与码流处理一整套——首版就是完整形态。
      - label: 为什么
        text: AV1 是免版税的下一代视频编码，硬编码器上游化意味着新平台可以直接用主线内核做 AV1 录制/推流。
      - label: 意义
        text: 与本周的 iris 修复、CAMSS SOF 连起来看：高通正在把整条视频链路（采集→处理→编解码）系统性地送上上游。
    verdict: 首版 36 帖的完整驱动，说明厂商内部已经磨了很久才放出来——AV1 硬件编码的开源路径从这天开始有了。
    link: "https://lore.kernel.org/linux-media/<20261217184700.2460913-1-dipayaan.roy@oss.qualcomm.com>/"

  - type: headline
    title: "iris 解码固件崩溃/卡死一次修 27 帖：视频稳定性的系统性收口"
    meta: "〔12-17 07:15 北京〕· [PATCH 00/27] media: iris: fix decoder firmware crashes and stalls · Qualcomm"
    points:
      - label: 定位
        text: iris 是高通平台的视频解码驱动；「固件崩溃/卡死」是量产里最头疼的那类问题——偶发、难复现、一出就是用户可见的坏体验。
      - label: 方案
        text: 27 帖一批修：错误恢复路径、状态同步、固件交互的边界条件。
      - label: 为什么
        text: 固件类 bug 的特点是驱动侧要「兜底」——固件不听话时驱动要能识别、隔离、恢复，而不是跟着挂。
      - label: 意义
        text: 量产设备的视频稳定性直接受益；对驱动开发者来说，这是一套「如何给不可信固件做防护」的现成范式。
    verdict: 27 帖的固件容错包——解码器稳定性不是靠「别出错」，是靠「出错能回来」。
    link: "https://lore.kernel.org/linux-media/<20261217-iris-gen1-fixes-v1-0-8ee658176c5f@oss.qualcomm.com>/"

  - type: divider
    label: "📰 media / DRM"
    kind: section

  - type: highlight
    title: "★ media 多上下文操作 v3：24 帖，IdeaS Board 出品"
    meta: "〔12-17 17:53 北京〕· [PATCH v3 00/24] media: Add support for multi-context operations · Ideas on Board"
    points:
      - label: 定位
        text: 一个视频设备节点上同时跑多个独立上下文（多路并发采集/编码），需要框架层的多上下文支持——这是 v3。
      - label: 意义
        text: 多路并发是安防/多摄设备的基本形态；框架级支持后，各驱动不用各自造轮子。
    relevance: "和你相关：多路相机/多路编码并发场景的框架级能力，正在成形。"
    link: "https://lore.kernel.org/linux-media/<20261217-multicontext-v3-0-29a163b875eb@ideasonboard.com>/"

  - type: highlight
    title: "★ NVIDIA vGPU manager v8：32 帖，虚拟化攻坚继续"
    meta: "〔12-18 02:46 北京〕· [PATCH v8 00/32] Introduce NVIDIA vGPU manager · NVIDIA"
    points:
      - label: 脉络
        text: 从 11 月底的 v5（35 帖、108 条讨论）到现在 v8——SR-IOV 虚拟 GPU 的上游路在长平推进。
      - label: 意义
        text: 每版都在按评审意见收敛；vGPU 是开源 GPU 驱动对云/多租户场景的关键能力。
    relevance: "和你相关：GPU 虚拟化的上游进度，决定 AI 训练/云桌面的开源底座。"
    link: "https://lore.kernel.org/dri-devel/<cover.1797530386.git.alkumar@nvidia.com>/"

  - type: highlight
    title: "★ HDMI 连接器 API 清理 v3：24 帖，顺手补 HDMI 2.0 测试覆盖"
    meta: "〔12-17 21:08 北京〕· [PATCH v3 00/24] drm: HDMI connector API cleanup and HDMI 2.0 test coverage · Collabora"
    points:
      - label: 定位
        text: DRM 的 HDMI 连接器接口做一轮清理（命名/语义/抽象），同时把 HDMI 2.0 的测试覆盖补上。
      - label: 意义
        text: 接口清理 + 测试补齐是「可以安全演进」的前提——这类工作是显示栈长期可维护性的投资。
    relevance: "和你相关：HDMI 显示链路的驱动适配，接口稳定后你的对接代码才不用跟着改。"
    link: "https://lore.kernel.org/dri-devel/<20261217-drm-conn-hdmi-cleanup-v3-0-3e838d2231b2@collabora.com>/"

  - type: more
    title: "更多动态"
    items:
      - link: "https://lore.kernel.org/linux-security-module/<ayMvbE7SJDrROwfy@kernel.org>/"
        text: "Re: [PATCH v4 00/37] KEYS: trusted: Embedded TPMKey policy（TPM 密钥策略 v4 评审中）"
        time: "12-17 08:40"
      - link: "https://lore.kernel.org/linux-security-module/<sashiko-outbox-276065@kernel.org>/"
        text: "Re: [PATCH v3 00/27] landlock: Selftest fixes and cleanups（Sashiko 自动审查 landlock）"
        time: "12-18 03:43"
      - link: "https://lore.kernel.org/linux-media/<20261216231856.42175-1-robin.clark@oss.qualcomm.com>/"
        text: "[PATCH v2 0/7] drm/msm/gem: Various VM_BIND fixes（msm 显存绑定修复）"
        time: "12-17 07:19"
      - link: "https://lore.kernel.org/netdev/<20261217115001.918841-1-razor@blackwall.org>/"
        text: "[PATCH bpf-next v3 00/12] bpf, xdp: multi-program XDP attachment（XDP 多程序挂载 v3）"
        time: "12-17 19:52"
      - link: "https://lore.kernel.org/netdev/<20261217-gemini-ethernet-fixes-3-v12-0-5734fa072481@kernel.org>/"
        text: "[PATCH net-next v12 00/14] net: ethernet: cortina: Fix Gemini RX buffer management（v12，老网卡修复）"
        time: "12-17 17:39"
      - link: "https://lore.kernel.org/netdev/<20261217165415.20980-1-zakinko@snowrabbit.org>/"
        text: "[PATCH RFC net v14 00/15] more virtio-net csum hardening（virtio 校验和加固 v14）"
        time: "12-18 00:54"

  - type: divider
    label: "📌 机制雷达：今天值得记住的 3 条"
    kind: primary
  - type: toc
    items:
      - label: 视频链路整体上游化
        text: Glymur AV1E（编码）+ iris 修复（解码）+ CAMSS SOF（采集）——高通在把整条视频链路系统性送上上游
      - label: 固件容错是正经事
        text: iris 的 27 帖说明：现代驱动的一大半工作是「假设固件会出错」——容错路径比功能路径更见功力
      - label: AI 审查在场
        text: Sashiko 在 landlock 系列留下审查意见——机器评审在安全子系统里也已是常态

  - type: divider
    label: "📖 本期概念速查"
    kind: primary
  - type: toc
    items:
      - label: AV1E
        text: "高通 Glymur 平台的 AV1 硬件编码器；AV1 是免版税的新一代视频编码标准"
      - label: iris
        text: "高通平台的视频解码驱动（V4L2 stateful）；本系列修固件崩溃/卡死的恢复路径"
      - label: 多上下文操作
        text: "同一设备节点上跑多个独立采集/编码上下文的框架能力——多路并发的地基"
      - label: VM_BIND
        text: "GPU 显存的显式绑定接口（应用自己管虚拟地址）；msm 这版修它的若干边界"
      - label: Glymur
        text: "高通新平台代号；本系列是它在主线内核的首次亮相"

  - type: closing
    tagline: "如果对你有用，点个赞，或转给需要的朋友。"
    source: "数据来源：lore.kernel.org（全内核 13 列表）· 北京时间"
---
