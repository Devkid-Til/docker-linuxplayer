---
title: "联发科给无状态解码器上 34 帖「加固课」；DisplayPort  DSC 支持 SST/MST 双模式"
date: "2026-12-21"
desc: "12-21 雷达：联发科 34 帖加固 vcodec 无状态解码路径；高通 msm/dp 补 DSC（显示流压缩）SST/MST 双模式 v2；Jarkko 同日连发 tpm_transmit_cmd 翻新 25 帖与 KEYS key_type_dead v9。"
column: "daily"
tags: ["media", "DRM", "LSM", "net", "Rust"]
blocks:
  - type: hook
    text: >-
      今天是「加固」日：联发科给无状态解码路径上了 <strong>34 帖</strong>的加固课——
      解码器处理不可信码流，加固就是生命线。显示侧高通的 DisplayPort 补上
      <strong>DSC（显示流压缩）</strong>SST/MST 双模式。Jarkko Sakkinen 一人同日连发两个安全系列。

  - type: image
    src: "http://kernelplayer.oss-cn-beijing.aliyuncs.com/kernel-blog/2026-12-21/cover.png"
    alt: "封面 · 12月21日 · MTK 解码加固与 DP DSC"

  - type: divider
    label: "📊 板块活跃度"
    kind: section
  - type: image
    src: "http://kernelplayer.oss-cn-beijing.aliyuncs.com/kernel-blog/2026-12-21/board-heat.png"
    alt: "板块活跃度条形图 · 12-21 近 24h"
  - type: paragraph
    text: >-
      近 24h 各板块真实计数：net 568 · DRM 171 · LSM 126 · mm 96 · media 82 ·
      Rust 37 · fs 32 · rt 21 · PCI 16 · block 15 · arch 0 · virtio 0（合计 1164）。
      周日低峰，但 <strong>LSM 126 异常活跃</strong>——Jarkko 一个人的两个系列占了大头。

  - type: divider
    label: "🎬 今日导读"
    kind: primary
  - type: toc
    items:
      - label: 头条
        text: MTK vcodec 无状态解码加固 34 帖——处理不可信码流的正确姿势
      - label: 头条
        text: msm/dp 补 DSC 双模式 v2——高分辨率显示的带宽解法
      - label: 板块
        text: tpm_transmit_cmd 翻新、KEYS key_type_dead v9、drm dev_type v4
      - label: 机制
        text: 不可信输入的防御深度、显示带宽的压缩路线
      - label: 速查
        text: stateless 解码、DSC、SST/MST、tpm_transmit_cmd、dev_type

  - type: divider
    label: "💡 今日头条"
    kind: primary

  - type: headline
    title: "联发科 vcodec 加固 34 帖：无状态解码路径的防御深度"
    meta: "〔12-20 18:00 北京〕· [PATCH 00/34] media: mediatek: harden stateless decoder handling · MediaTek"
    points:
      - label: 现状
        text: 无状态解码（stateless）把码流解析交给用户态——内核驱动直接面对「可能是恶意的」压缩数据。
      - label: 痛点
        text: 码流是不可信输入：畸形/伪造的码流若没被严格校验，轻则崩溃，重则成为攻击面。
      - label: 方案
        text: 34 帖系统性地加固处理路径：参数校验、边界检查、错误恢复——把「假设输入是恶意的」落到每一层。
      - label: 意义
        text: 结合本周 mtk vcodec 双平台推进（mt8196 v11、MT8189 v14）——功能铺开与防御加固同步进行，是走向合入的成熟信号。
    verdict: 解码器的安全模型就是「输入皆敌」——34 帖的加固不是洁癖，是这类驱动的出厂要求。
    link: "https://lore.kernel.org/linux-media/<20261220100028.2627682-1-kyrie.wu@mediatek.com>/"

  - type: headline
    title: "msm/dp 补 DSC 双模式 v2：高分辨率显示的带宽解法"
    meta: "〔12-20 21:38 北京〕· [PATCH v2 00/15] drm/msm/dp: add DSC support for SST and MST · Qualcomm"
    points:
      - label: 现状
        text: DisplayPort 的带宽有限：4K/8K 高刷新率、多屏 MST 场景下原始码率会爆掉链路带宽。
      - label: 方案
        text: 给 msm 的 DP 控制器补 DSC（Display Stream Compression，视觉无损压缩）支持——SST（单流）与 MST（多流）两种模式都覆盖，15 帖。
      - label: 为什么
        text: DSC 是 DP 链路做高分辨率的工业标准答案：压缩后带宽需求骤降，人眼看不出差别。
      - label: 意义
        text: 高通平台的 DP 输出能力向旗舰规格看齐——双屏 4K、8K 单屏这类场景在上游驱动里成为可能。
    verdict: 显示链路的「带宽不够就上压缩」是行业共识；上游补上 DSC，等于给高通平台解锁高端显示形态。
    link: "https://lore.kernel.org/dri-devel/<20261220-dp-dsc-v2-mst-v10-v2-0-2b43ad5759f6@oss.qualcomm.com>/"

  - type: divider
    label: "📰 LSM / 安全"
    kind: section

  - type: highlight
    title: "★ Jarkko 周末连发：tpm_transmit_cmd 翻新 25 帖"
    meta: "〔12-20 09:10 北京〕· [PATCH 00/25] tpm: Refurbish tpm_transmit_cmd() · Jarkko Sakkinen"
    points:
      - label: 定位
        text: tpm_transmit_cmd() 是 TPM 驱动的核心收发函数——年代久远、职责混杂，这次 25 帖做系统性翻新。
      - label: 意义
        text: TPM 是安全启动、密钥密封的根——核心函数的现代化直接抬高整个 TPM 子系统的可维护性。
    relevance: "和你相关：做安全启动/设备身份相关工作时，TPM 栈的代码质量直接影响你的调试效率。"
    link: "https://lore.kernel.org/linux-security-module/<20261220011037.1461168-1-jarkko@kernel.org>/"

  - type: highlight
    title: "★ KEYS 清理 key_type_dead v9：15 帖"
    meta: "〔12-21 04:03 北京〕· [PATCH v9 00/15] KEYS: Drop key_type_dead · Jarkko Sakkinen"
    points:
      - label: 定位
        text: key_type_dead 是 KEYS 子系统里已废弃的密钥类型——15 帖把它彻底移除。
      - label: 意义
        text: 删掉死代码是安全子系统的日常卫生；第九版说明移除路径上的边角比想象中多。
    relevance: "和你相关：内核里「删除一个东西」往往比「新增一个东西」更考验功力——依赖面、兼容性都要算清。"
    link: "https://lore.kernel.org/netdev/<20261220200308.2963925-1-jarkko@kernel.org>/"

  - type: divider
    label: "📰 DRM"
    kind: section

  - type: highlight
    title: "★ drm 通用 dev_type sysfs 属性 v4：14 帖"
    meta: "〔12-21 01:19 北京〕· [PATCH v4 00/14] drm: add a generic dev_type sysfs attribute"
    points:
      - label: 定位
        text: 给 DRM 设备加一个通用的 dev_type sysfs 属性——用户态可以统一识别显示设备的类型。
      - label: 意义
        text: 小接口、大用途：系统工具/桌面环境识别显示设备不再靠猜，用户态 ABI 更整齐。
    relevance: "和你相关：调试多屏/异构显示时，sysfs 里的设备类型是第一眼信息。"
    link: "https://lore.kernel.org/dri-devel/<20261220-amd-staging-drm-next-v4-0-969a3be6e3e1@kernel.org>/"

  - type: more
    title: "更多动态"
    items:
      - link: "https://lore.kernel.org/linux-media/<20261220091337.2622229-1-kyrie.wu@mediatek.com>/"
        text: "[PATCH v14 00/10] Enable video decoder & encoder for MT8189（编解码 v14）"
        time: "12-20 17:13"
      - link: "https://lore.kernel.org/linux-security-module/<ayct2Dwl_Kpx4E-D@kernel.org>/"
        text: "Re: [PATCH 00/25] tpm: Refurbish tpm_transmit_cmd()（发出 12 分钟就有评审回复）"
        time: "12-20 09:22"

  - type: divider
    label: "📌 机制雷达：今天值得记住的 3 条"
    kind: primary
  - type: toc
    items:
      - label: 不可信输入的防御深度
        text: "MTK 解码加固的本质：码流是攻击面，每一层校验都是纵深——34 帖买的是「被攻击时不出事」"
      - label: 显示带宽的压缩路线
        text: "DP 带宽不够 → DSC 压缩——这是高分辨率/多屏时代的标准解法，上游正在补齐"
      - label: 一人多线的维护者节奏
        text: "Jarkko 同日发 tpm 翻新 + KEYS 清理——安全子系统维护者的周末产出密度"

  - type: divider
    label: "📖 本期概念速查"
    kind: primary
  - type: toc
    items:
      - label: stateless 解码
        text: "无状态解码：用户态解析码流、内核只做硬件加速；驱动直接面对不可信输入，必须加固"
      - label: DSC
        text: "Display Stream Compression，视觉无损的显示流压缩；DP 链路跑高分辨率的带宽解法"
      - label: SST / MST
        text: "Single/Multi Stream Transport：DP 的单流与多流（多屏）模式"
      - label: tpm_transmit_cmd
        text: "TPM 驱动的核心收发函数；本次被系统性翻新"
      - label: key_type_dead
        text: "KEYS 子系统中已废弃的密钥类型；本系列将其彻底移除"

  - type: closing
    tagline: "如果对你有用，点个赞，或转给需要的朋友。"
    source: "数据来源：lore.kernel.org（全内核 13 列表）· 北京时间"
---
