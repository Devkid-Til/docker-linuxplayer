---
title: "NVIDIA 开源 GPU 驱动开进虚拟化：vGPU manager 单日引 99 条讨论；DRM 状态回读 v8 扫尾"
date: "2026-11-06"
desc: "11-06 雷达：nova-core vGPU manager v4（32 帖）把 SR-IOV 虚拟 GPU 带进 Rust 驱动，单日 99 条评审；DRM state readout v8（39 帖）走向收尾；相机侧索尼 IMX681 v10、高通 CAMSS OPE v14、UBWC 格式文档 v2 三线并进。"
column: "daily"
tags: ["DRM", "media", "Rust", "PCI", "net", "mm"]
blocks:
  - type: hook
    text: >-
      今天属于两件「打通最后一公里」的事：NVIDIA 把 <strong>vGPU manager</strong>（SR-IOV 虚拟 GPU）
      送进 Rust 写的 nova-core 驱动，32 个补丁单日引来 <strong>99 条</strong>评审邮件；
      DRM 的 <strong>state readout</strong>（把硬件真实状态读回 atomic 状态）磨到 v8、39 帖，
      连 panel 和 bridge 都开始逐个接入。相机侧同样热闹：IMX681 到 v10、CAMSS OPE 到 v14、
      UBWC 压缩格式首次写进 V4L2 文档。

  - type: image
    src: "http://kernelplayer.oss-cn-beijing.aliyuncs.com/kernel-blog/2026-11-06/cover.png"
    alt: "封面 · 11月6日 · NVIDIA vGPU 与 DRM state readout"

  - type: divider
    label: "📊 板块活跃度"
    kind: section
  - type: image
    src: "http://kernelplayer.oss-cn-beijing.aliyuncs.com/kernel-blog/2026-11-06/board-heat.png"
    alt: "板块活跃度条形图 · 11-06 近 24h"
  - type: paragraph
    text: >-
      近 24h 各板块真实计数：net 662 · DRM 598 · mm 505 · PCI 483 · fs 313 · media 229 ·
      rt 141 · LSM 113 · Rust 54 · block 35 · arch 18 · virtio 0（合计 3151）。
      net 与 DRM 双榜首；<strong>PCI 483 明显异常偏高</strong>——vGPU 系列同时投递到 PCI 列表，
      加上 PCI capability 状态重构 17 帖，把 PCI 顶到了第三位；rt 141 也反常，
      实时调度侧有一批 PREEMPT_RT 修正集中过评审。

  - type: divider
    label: "🎬 今日导读"
    kind: primary
  - type: toc
    items:
      - label: 头条
        text: NVIDIA vGPU manager v4——32 帖给 nova-core 装上 SR-IOV 虚拟 GPU
      - label: 头条
        text: DRM state readout v8——39 帖让驱动学会「读回硬件真值」
      - label: 板块
        text: 相机三线（IMX681 v10 / CAMSS OPE v14 / UBWC 文档 v2）、JH7110 显示 v7、Rust JobQueue
      - label: 机制
        text: GSP 插件 RPC 成 vGPU 基石、state readout 的交接语义、UBWC 格式的官方文档化
      - label: 速查
        text: SR-IOV PF/VF、GSP、state readout、UBWC / QC08C / QC10C

  - type: divider
    label: "💡 今日头条"
    kind: primary

  - type: headline
    title: "NVIDIA vGPU manager v4：32 帖把 SR-IOV 虚拟 GPU 装进 nova-core，单日 99 条讨论"
    meta: "〔11-06 13:41 北京〕· [PATCH v4 00/32] Introduce NVIDIA vGPU manager · NVIDIA"
    points:
      - label: 现状
        text: nova-core 是 NVIDIA 的开源 GPU 驱动（Rust 写），此前只覆盖物理 GPU。vGPU manager 给它补上虚拟化：把一块物理 GPU 经 SR-IOV 切成多个 VF（虚拟功能）分给虚拟机。
      - label: 方案
        text: 32 帖分四块：GSP 插件基础设施（boot context 与 VgpuManager 解耦、RPC 缓冲初始化、版本协商、配置参数下发）、VF 管理（查询 VF 分配与属性、实例启动/关闭、VRAM 用 CeUtils 清零）、SR-IOV PF API、以及 debugfs 导出插件日志。
      - label: 难度
        text: 从补丁标题就能看出难点——vGPU 的核心不是显卡本身，而是与 GPU 固件（GSP，GPU System Processor）的 RPC 协议：插件版本协商、BME 状态、FIFO 引擎表解码，大半补丁在跟固件对话。物理卡那套「驱动管硬件」的写法在这里不够用。
      - label: 动静
        text: 单日 99 条讨论——这是一年多来 GPU 子系统里最密集的评审之一。系列同时投递 dri-devel / linux-pci / rust-for-linux 三个列表，说明它的接口面横跨 PCI（SR-IOV）、DRM 和 Rust。
      - label: 下一步
        text: v4 仍在评审，GSP 插件这类固件协议层的设计细节会是争论焦点；若成形，Linux 上的 vGPU 就不再只有厂商闭源栈一条路。
    verdict: 开源 GPU 驱动从「能点亮」走到「能切分」，软件栈的最后一块拼图是固件协议——这 32 帖就是替身协议的地基。
    link: "https://lore.kernel.org/dri-devel/<cover.1793906667.git.alkumar@nvidia.com>/"

  - type: headline
    title: "DRM state readout v8：39 帖教驱动「读回硬件的真实状态」"
    meta: "〔11-06 21:14 北京〕· [PATCH v8 00/39] drm: Implement state readout support · kernel.org"
    points:
      - label: 现状
        text: DRM 驱动的 atomic 状态历来是「软件认为硬件是什么样」——驱动 probe 时从空白状态开始设自己的一套。但真实硬件可能早被 bootloader/fbdev 配置过，软件状态与硬件现实对不上，交接时就打架。
      - label: 方案
        text: 39 帖给 DRM 加 state readout：drivers 实现读回钩子，把连接器、桥、面板的现行硬件状态读进 atomic state；mode-config 层在 create_state 时统一触发。tidss 是参考实现（连 hw_reset 和更详细的 mode 检查日志都补了），panel、display-connector、sii902x 等逐个接入。
      - label: 为什么
        text: 这是 boot 显示平滑交接（simpledrm → 真驱动不闪屏）的地基，也是「驱动知道自己没设过什么」变成「驱动知道硬件现在是什么」的语义升级。39 帖的大系列，说明这被当成核心层能力来建，不是一个驱动的私活。
      - label: 下一步
        text: v8 已到收尾阶段（39/39 是 fixup! tidss）；合入后新驱动接 readout 会成为 KMS 的推荐姿势。
    verdict: 从「我记得我设了啥」到「我看见硬件现在是什么」——KMS 的成年礼。
    link: "https://lore.kernel.org/dri-devel/<20261106-drm-state-readout-v8-0-cbe78624e1bc@kernel.org>/"

  - type: divider
    label: "📰 media"
    kind: section

  - type: highlight
    title: "★ 索尼 IMX681 到 v10：一天内 v9、v10 连发"
    meta: "〔11-06 20:45 北京〕· [PATCH v10 0/3] Add support for the Sony IMX681 camera sensor"
    points:
      - label: 定位
        text: 索尼 IMX681 相机 sensor，3 帖系列：dt-bindings、i2c 驱动、ipu-bridge 接入。
      - label: 节奏
        text: 同一天里 v9（12:11 北京）和 v10（20:45 北京）先后发出——评审往返的密度说明这系列已在收尾通道上。
    relevance: "和你相关：和上周的 VD55G0 同一个作者（lsa.uz），x86 平台 sensor 接入的「绑定→驱动→ipu-bridge」三件套模板可以直接参照。"
    link: "https://lore.kernel.org/linux-media/<20261106124505.71429-1-lsa.uz@pm.me>/"

  - type: highlight
    title: "★ 高通 CAMSS OPE 到 v14：离线处理引擎的驱动终于成形"
    meta: "〔11-06 21:55 北京〕· [PATCH v14 0/9] media: qcom: camss: CAMSS Offline Processing Engine support"
    points:
      - label: 定位
        text: OPE（Offline Processing Engine）是高通相机子系统里负责离线后处理的硬件单元——拍照后的降噪/融合等重活，与实时通路（VFE）分工。9 帖：驱动本体 + agatti/shikra 平台的 DTS 节点 + defconfig。
      - label: 数字
        text: v14——这个系列与 rocket NPU 的 v15 同属「磨了很久」梯队；能走到两位数版本，通常意味着设计方向已被接受，剩下的是细节消磨。
    relevance: "和你相关：CAMSS 的实时通路（VFE）与离线通路（OPE）分工，是理解高通 ISP 架构的关键一层；做相机后处理链路时绕不开。"
    link: "https://lore.kernel.org/linux-media/<20261106-camss-isp-ope-v14-0-49c426cd2715@oss.qualcomm.com>/"

  - type: highlight
    title: "★ UBWC 压缩格式首次写进 V4L2 文档：QC08C / QC10C 有了官方定义"
    meta: "〔11-06 21:44 北京〕· [PATCH v2 0/8] drm/msm, media: define the UBWC buffer layout"
    points:
      - label: 定位
        text: UBWC（Universal Bandwidth Compression）是高通 GPU/显示/相机通用的帧缓冲压缩布局。此前它的格式定义只存在于下游代码和头文件里，上游用户态无从得知怎么解码。
      - label: 做法
        text: 8 帖把 QC08C 与 QC10C 两种压缩像素格式写进 pixfmt-reserved 文档，并在 drm/msm 与 media 两侧对齐语义。
      - label: 效益
        text: 用户态（相机管线、显示合成器）第一次有了官方依据去分配/解析 UBWC 缓冲——跨设备共享压缩帧的前提。
    relevance: "和你相关：高通平台的相机出图若走 UBWC 压缩帧，这个文档就是用户态对接的唯一权威来源——收藏。"
    link: "https://lore.kernel.org/linux-media/<20261106-ubwc-format-docs-v2-0-82949f88f030@oss.qualcomm.com>/"

  - type: divider
    label: "📰 DRM / Rust"
    kind: section

  - type: highlight
    title: "★ StarFive JH7110 显示子系统 v7：RISC-V 开发板的 HDMI 上游拼图"
    meta: "〔11-06 21:59 北京〕· [PATCH v7 00/19] drm: starfive: jh7110: Enable display subsystem"
    points:
      - label: 定位
        text: JH7110 是 StarFive 的 RISC-V SoC（VisionFive 2 等开发板）。19 帖系列把显示子系统完整接通：HDMI 控制器驱动、DC（display controller）与 DSI 通路。
      - label: 意义
        text: RISC-V 板卡的上游显示支持一直是短板；v7 意味着这条链路已进入评审后段。
    relevance: "和你相关：RISC-V + DRM 的完整 display pipeline 样板不多，做跨架构显示移植时可作参照。"
    link: "https://lore.kernel.org/dri-devel/<20261106-jh7110-clean-send-v7-0-68f7ea9913db@samsung.com>/"

  - type: highlight
    title: "★ Rust 长出 drm::JobQueue：GPU 调度抽象进入 Rust 地盘"
    meta: "〔11-06 22:09 北京〕· [PATCH 0/8] rust: Add drm::JobQueue · kernel.org"
    points:
      - label: 定位
        text: 8 帖给 Rust 的 DRM 抽象补上 JobQueue——GPU 工作提交与依赖管理的核心抽象，C 侧 drm_sched 的 Rust 对应物。
      - label: 意义
        text: nova-core 这类 Rust GPU 驱动需要的不只是寄存器读写，还要调度框架。JobQueue 落地意味着 Rust 驱动栈从「能操作硬件」向「能参与调度」推进。
    relevance: "和你相关：Rust for Linux 在 GPU 子系统的推进速度是全内核最快的——这拨抽象的设计讨论本身就是学习素材。"
    link: "https://lore.kernel.org/dri-devel/<20261106140752.520386-2-phasta@kernel.org>/"

  - type: more
    title: "更多动态"
    items:
      - link: "https://lore.kernel.org/linux-pci/<20261106004218.604799-1-dmatlack@google.com>/"
        text: "[PATCH v2 00/17] PCI: Index saved capability state by configuration space offset——PCI 配置空间状态管理重构"
        time: "11-06 08:43"
      - link: "https://lore.kernel.org/linux-block/<20261106-lz4-vendor-upstream-v2-0-ee04c3f0d7dc@samsung.com>/"
        text: "[PATCH v2 00/15] lib/lz4: stop forking upstream LZ4, vendor it instead——内核不再维护 LZ4 分叉"
        time: "11-06 22:42"
      - link: "https://lore.kernel.org/netdev/<20261106-ax88179a-v20-0-37b5a1189983@birger-koblitz.de>/"
        text: "[PATCH net-next v20 00/13] ax88179_178a: Add support for AX88179A-based chips——20 版老兵"
        time: "11-06 15:21"
      - link: "https://lore.kernel.org/netdev/<20261106031615.1047052-1-achender@kernel.org>/"
        text: "[PATCH net-next v11 00/12] net/rds: make connection lifetime reference-counted"
        time: "11-06 11:16"
      - link: "https://lore.kernel.org/dri-devel/<20261106201813.129911-1-leandro.ribeiro@collabora.com>/"
        text: "[PATCH v2 00/12] drm/vkms: improve color curve LUTs precision——合成器色彩曲线精度升级"
        time: "11-07 04:18"

  - type: divider
    label: "📌 机制雷达：今天值得记住的 3 条跨域改动"
    kind: primary
  - type: toc
    items:
      - label: GPU 虚拟化的真正门槛是固件协议
        text: vGPU 32 帖里过半在跟 GSP 固件做 RPC——版本协商、缓冲、配置下发。开源 GPU 驱动的最后壁垒不是寄存器，是与固件的对话协议 · <a href="https://lore.kernel.org/dri-devel/<cover.1793906667.git.alkumar@nvidia.com>/">原文</a>
      - label: state readout 改写 KMS 的交接语义
        text: 驱动从「假设硬件是白纸」改为「先读回真实状态再决策」——boot 显示交接、suspend/resume、fbdev 共存都受益，39 帖的核心层改造
      - label: 压缩格式的文档化是生态前置条件
        text: UBWC 的 QC08C/QC10C 进 pixfmt-reserved，意味着媒体/显示/GPU 三方共享压缩帧有了上游契约——格式先文档化，共享才可能

  - type: divider
    label: "📖 本期概念速查"
    kind: primary
  - type: toc
    items:
      - label: SR-IOV / PF / VF
        text: 单根 I/O 虚拟化：PF（物理功能）管理设备，VF（虚拟功能）是切给虚拟机的轻量实例；vGPU manager 就是 PF 侧把 GPU 切成 VF 的实现
      - label: GSP（GPU System Processor）
        text: GPU 上的固件处理器，负责大部分硬件初始化与电源管理；开源驱动通过与 GSP 的 RPC 协议驱动显卡，vGPU 则要在其上再架一层插件协议
      - label: state readout
        text: 驱动 probe/恢复时把硬件实际状态读回 DRM atomic state 的机制——让软件状态与硬件现实对齐，替代「假设从零开始」的旧模型
      - label: UBWC / QC08C / QC10C
        text: 高通的通用带宽压缩帧缓冲布局；QC08C/QC10C 是其两种压缩像素格式，本次首次写入 V4L2 pixfmt-reserved 文档
      - label: PF/VF 的 BME
        text: Bus Master Enable——设备发起 DMA 的使能位；vGPU 插件需随实例状态维护它，防止 VM 生命周期与 DMA 权限错位

  - type: closing
    tagline: "如果对你有用，点个赞，或转给需要的朋友。"
    source: "数据来源：lore.kernel.org（全内核 13 列表）· 北京时间"
---
