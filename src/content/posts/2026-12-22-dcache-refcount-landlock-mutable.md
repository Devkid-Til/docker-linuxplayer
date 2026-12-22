---
title: "dcache 引用计数要「可扩展」；Landlock 提可变域——安全沙箱长出动态规则"
date: "2026-12-22"
desc: "12-22 雷达：dcache 引用计数扩展 RFC 30 帖——目录项缓存的并发瓶颈改造；Landlock 提「可变域」RFC v1——沙箱规则从一次定型走向动态演化；fs-verity XFS 支持到 v23。"
column: "daily"
tags: ["fs", "LSM", "net", "media", "mm"]
blocks:
  - type: hook
    text: >-
      今天的两条主线都关于「规模化」：<strong>dcache</strong>（目录项缓存）的引用计数要做可扩展改造
      （RFC 30 帖）——文件查找是高并发路径上的老瓶颈；<strong>Landlock</strong> 提出「可变域」
      （RFC v1）——安全沙箱的规则不再一次定型，而是可以动态演化。

  - type: image
    src: "http://kernelplayer.oss-cn-beijing.aliyuncs.com/kernel-blog/2026-12-22/cover.png"
    alt: "封面 · 12月22日 · dcache 扩展与 Landlock 可变域"

  - type: divider
    label: "📊 板块活跃度"
    kind: section
  - type: image
    src: "http://kernelplayer.oss-cn-beijing.aliyuncs.com/kernel-blog/2026-12-22/board-heat.png"
    alt: "板块活跃度条形图 · 12-22 近 24h"
  - type: paragraph
    text: >-
      近 24h 各板块真实计数：net 727 · DRM 540 · fs 226 · mm 194 · LSM 163 · media 101 ·
      PCI 92 · rt 72 · block 27 · Rust 27 · arch 7 · virtio 0（合计 2176）。
      周一回暖，<strong>fs 226 是本月的 fs 单日高位</strong>——dcache 与 fs-verity 两个大系列都在场。

  - type: divider
    label: "🎬 今日导读"
    kind: primary
  - type: toc
    items:
      - label: 头条
        text: dcache 引用计数扩展 RFC——高并发文件查找的瓶颈改造
      - label: 头条
        text: Landlock 可变域 v1——沙箱规则的动态化
      - label: 板块
        text: fs-verity XFS v23、tpm_transmit_cmd v3、AUTOSEL 批量回移植
      - label: 机制
        text: 并发计数器的扩展、安全策略的生命周期
      - label: 速查
        text: dcache、引用计数扩展、Landlock、fs-verity、AUTOSEL

  - type: divider
    label: "💡 今日头条"
    kind: primary

  - type: headline
    title: "dcache 引用计数扩展 RFC：30 帖改造文件查找的并发瓶颈"
    meta: "〔12-22 06:28 北京〕· [PATCH RFC 00/30] dcache: scale the reference count"
    points:
      - label: 现状
        text: dcache（目录项缓存）是每次文件路径查找的必经之路；每个 dentry 的引用计数是共享计数器——多核高并发下，所有核对同一个计数器的增减会互相打架。
      - label: 痛点
        text: 文件服务器、构建系统这类「海量路径查找」场景，dcache 引用计数的缓存行争用是已知的扩展性瓶颈。
      - label: 方案
        text: 30 帖 RFC 把引用计数改成可扩展形态——按核分散计数、聚合读取（内核里 percpu 计数器的经典套路）。
      - label: 意义
        text: 路径查找是 VFS 最热的路径之一；这里的扩展性提升，对一切「高并发开文件」的负载都是直接收益。
    verdict: 内核扩展性工程的典型手法：把全局计数器拆成按核计数——老招式，用在最热的路径上。
    link: "https://lore.kernel.org/linux-fsdevel/<20261221-work-dentry-atomic-v1-0-77c8f9faa3e1@kernel.org>/"

  - type: headline
    title: "Landlock 可变域 RFC v1：沙箱规则从「一次定型」走向「动态演化」"
    meta: "〔12-21 22:52 北京〕· [RFC PATCH v1 00/19] Landlock: mutable domains"
    points:
      - label: 现状
        text: Landlock 的安全域一旦建立就不能改——进程进了沙箱，规则就固定了。
      - label: 痛点
        text: 真实应用的生命周期里，权限需求会变（初始化时要读配置，运行时只需要干活）；「一次定型」迫使应用申请比实际需要更大的权限。
      - label: 方案
        text: 19 帖 RFC：让 Landlock 域「可变」——在受控条件下调整域的规则。
      - label: 意义
        text: 最小权限原则的真正落地：应用可以随生命周期收窄权限，而不是全程带着最大权限跑。
    verdict: 安全沙箱从「静态围墙」到「随需收窄」——最小权限的工业化形态。
    link: "https://lore.kernel.org/linux-fsdevel/<20261221145202.843816-1-m@maowtm.org>/"

  - type: divider
    label: "📰 fs / LSM"
    kind: section

  - type: highlight
    title: "★ fs-verity 支持 XFS（含 EOF 后 merkle 树）到 v23：27 帖"
    meta: "〔12-22 01:46 北京〕· [PATCH v23 00/27] fs-verity support for XFS with post EOF merkle tree"
    points:
      - label: 定位
        text: fs-verity 给文件提供只读完整性校验（防篡改）；XFS 的支持因「文件尾部之后的 merkle 树」这类边界而磨到 v23。
      - label: 意义
        text: v23 的长征说明文件系统的完整性支持很难——每个边界条件都要跟存储语义对齐；但 XFS 补上后，fs-verity 的覆盖面就完整了。
    relevance: "和你相关：固件/镜像的完整性校验在设备安全里是刚需——fs-verity 覆盖面越广，可复用的现成方案越多。"
    link: "https://lore.kernel.org/linux-fsdevel/<20261221174645.47242-1-aalbersh@kernel.org>/"

  - type: highlight
    title: "★ tpm_transmit_cmd 翻新到 v3：17 帖"
    meta: "〔12-21 14:52 北京〕· [PATCH v3 00/15] tpm: Refurbish tpm_transmit_cmd() · Jarkko Sakkinen"
    points:
      - label: 脉络
        text: 昨天的 v2 之后今天 v3——Jarkko 的 TPM 核心函数翻新在快速迭代。
      - label: 信号
        text: 安全子系统里少见的高频迭代——说明方向被认可，细节在收敛。
    relevance: "和你相关：TPM 栈的现代化进度，决定安全启动类需求的可落地性。"
    link: "https://lore.kernel.org/linux-security-module/<20261221065150.3010904-1-jarkko@kernel.org>/"

  - type: divider
    label: "📰 media"
    kind: section

  - type: highlight
    title: "★ AUTOSEL 批量回移植：AI 辅助的 stable 修复选择"
    meta: "〔12-22 01:41 北京〕· [PATCH AUTOSEL 7.3-6.18] media: ipu-bridge: Add OV01A1B sensor config 等"
    points:
      - label: 定位
        text: Sasha Levin 的 AUTOSEL 系列：AI 辅助从主线里挑出「该回移植到 stable」的修复——本批含 OV01A1B sensor 配置、imx471 增益上限、em28xx 新设备等。
      - label: 意义
        text: 「AI 挑选 + 维护者放行」的回移植流水线已经是 stable 内核的产能来源之一——本周第二个 AI 在场的例子。
    relevance: "和你相关：stable 内核里的 sensor/桥芯片修复，大概率就是这么进来的——用 stable 的设备在被动受益。"
    link: "https://lore.kernel.org/linux-media/<20261221171316.1184659-945-sashal@kernel.org>/"

  - type: more
    title: "更多动态"
    items:
      - link: "https://lore.kernel.org/linux-media/<20261221171316.1184659-960-sashal@kernel.org>/"
        text: "[PATCH AUTOSEL 7.3] media: i2c: imx471: Set max analog gain to 960（sensor 增益上限回移植）"
        time: "12-22 01:42"
      - link: "https://lore.kernel.org/netdev/<20261221-b4-pdm_clk_gp_mnd_v2-v4-0-48b583f54dd6@oss.qualcomm.com>/"
        text: "[PATCH v4 00/14] clk: qcom: Add PDM GP_MN fractional clock divider driver（高通分数时钟分频驱动 v4）"
        time: "12-21 14:15"

  - type: divider
    label: "📌 机制雷达：今天值得记住的 3 条"
    kind: primary
  - type: toc
    items:
      - label: 并发计数器的扩展
        text: "dcache 的改造是老招新用：全局计数器在高并发下必然成瓶颈，按核分散是标准答案"
      - label: 安全策略的生命周期
        text: "Landlock 可变域的本质：权限应该随应用生命周期收窄，而不是一次申请到位"
      - label: AI 辅助回移植常态化
        text: "AUTOSEL 批量挑选 stable 修复——AI 在内核维护里的角色又多一个：回移植分拣员"

  - type: divider
    label: "📖 本期概念速查"
    kind: primary
  - type: toc
    items:
      - label: dcache
        text: "目录项缓存：每次文件路径查找都要经过它；引用计数的缓存行争用是高并发瓶颈"
      - label: 引用计数扩展
        text: "把共享计数器改成按核分散计数 + 聚合读取——内核并发扩展的经典手法"
      - label: Landlock
        text: "Linux 的沙箱/访问控制框架；「可变域」让安全规则随应用生命周期动态收窄"
      - label: fs-verity
        text: "文件的只读完整性校验（防篡改）；本系列把支持扩到 XFS"
      - label: AUTOSEL
        text: "Sasha Levin 的 AI 辅助 stable 回移植挑选流水线；本批含多个 media 修复"

  - type: closing
    tagline: "如果对你有用，点个赞，或转给需要的朋友。"
    source: "数据来源：lore.kernel.org（全内核 13 列表）· 北京时间"
---
