---
title: "内核周报：HDMI 2.1 高速显示进上游；V4L2 sensor 有了公共骨架"
date: "2026-12-27"
desc: "12-21~12-27 一周：HDMI 2.1 FRL 27 帖进上游，48G 从核心层到 RK3588 一次打通；V4L2 的 mode-list sensor 框架落地——sensor 驱动从各家硬编码走向数据驱动；maple_tree 45 帖大修；ntfs 一周四版；v7.5 合并窗口开闸。"
column: "weekly"
tags: ["架构动向", "社区/生态"]
blocks:
  - type: hook
    text: >-
      本周两个「框架级」事件：<strong>HDMI 2.1 FRL</strong>（48G 高速显示）27 帖进上游——
      从 DRM 核心层到 RK3588 平台一次打通；<strong>V4L2 的 mode-list sensor 框架</strong>落地——
      sensor 驱动的模式表从各家硬编码走向数据驱动的公共骨架。v7.5 合并窗口也在本周开闸。

  - type: image
    src: "http://kernelplayer.oss-cn-beijing.aliyuncs.com/kernel-blog/2026-12-27/cover-week.png"
    alt: "封面 · 12月27日 · 每周全局雷达"

  - type: divider
    label: "📌 本周导读"
    kind: primary
  - type: toc
    items:
      - label: "窗口"
        text: "12-21（周一）~ 12-27（周日）· 数据源 lore.kernel.org 全内核 13 列表"
      - label: "头条"
        text: "HDMI 2.1 FRL 进上游 + V4L2 mode-list sensor 公共骨架"
      - label: "最活跃"
        text: "net 3070 帖全周第一；DRM 1880、mm 878；合并窗口开闸推高节奏"
      - label: "趋势"
        text: "显示规格代际升级、相机驱动框架化、基础设施数据结构大修"

  - type: divider
    label: "💡 本周头条"
    kind: primary

  - type: headline
    title: "HDMI 2.1 FRL 进上游：27 帖把 48G 从核心层到 RK3588 一次打通"
    meta: "〔12-23 20:38 北京〕· [PATCH 00/27] drm: Add initial HDMI 2.1 FRL support · Collabora"
    points:
      - label: "现状"
        text: "HDMI 2.1 的 FRL（Fixed Rate Link）模式是 4K120/8K 的带宽基础——此前内核 DRM 只有 HDMI 2.0 时代的 TMDS，48G 高速链路不可用。"
      - label: "痛点"
        text: "高分辨率/高刷新显示在 Linux 上被链路层卡住：硬件支持，驱动栈不支持。"
      - label: "方案"
        text: "27 帖分两层：DRM 核心层的 FRL 支持（链路训练、速率协商、状态机）+ RK3588 的平台接入——核心与首个平台一次到位。"
      - label: "为什么"
        text: "先立核心抽象、再接平台，是显示栈扩展的正确顺序——后面的平台（高通/联发科等）照这个模板接就行。"
      - label: "效益"
        text: "RK3588 设备直接获得 48G HDMI 输出能力；整个 DRM 显示栈进入 HDMI 2.1 时代。"
      - label: "下一步"
        text: "v1 在评审；其他平台的接入是后续观察点。"
    verdict: "显示规格的代际升级落地了——这不是修修补补，是 HDMI 2.1 的「从 0 到 1」。"
    link: "https://lore.kernel.org/dri-devel/<20261223-hdmi21-frl-v1-0-ec4c74878c2e@collabora.com>/"

  - type: headline
    title: "V4L2 mode-list sensor 框架：sensor 驱动从硬编码走向数据驱动"
    meta: "〔12-26 19:41 北京〕· V4L2 mode-list sensor helper（5 帖，ov2740 首个迁移）· Qualcomm"
    points:
      - label: "现状"
        text: "每个 sensor 驱动都把「分辨率-帧率-寄存器序列」的模式表硬编码在驱动里——同样的模式，几十个驱动各写一遍，改一处要改几十个文件。"
      - label: "痛点"
        text: "模式表是数据，却以代码形态散落——新增 sensor 要抄一遍，修一个模式要全网搜。"
      - label: "方案"
        text: "mode-list helper 把模式表抽成公共框架：驱动声明模式数据，框架管注册、切换、查询——ov2740 是第一个迁移的 driver。"
      - label: "为什么"
        text: "这是典型的「从代码到数据」的框架化：公共逻辑进框架，驱动只剩差异化部分——sensor 驱动的维护成本结构性下降。"
      - label: "效益"
        text: "新 sensor 移植的样板代码大幅减少；模式修正只改数据表；子系统演进有统一抓手。"
      - label: "下一步"
        text: "首批 5 帖进场；后续看有多少 sensor 驱动跟进迁移——这决定它能不能成为事实标准。"
    verdict: "小系列（5 帖）大方向：sensor 驱动的「数据驱动化」开了头——和当年 device tree 替代硬编码是同一类进步。"
    link: "https://lore.kernel.org/linux-media/<20261226114140.45586-1-johannes.goede@oss.qualcomm.com>/"

  - type: divider
    label: "📊 板块热度"
    kind: section
  - type: image
    src: "http://kernelplayer.oss-cn-beijing.aliyuncs.com/kernel-blog/2026-12-27/board-heat-week.png"
    alt: "板块热度条形图 · 本周（12-21~12-27）累计"
  - type: paragraph
    text: >-
      本周 12 板块累计：net 3070 · DRM 1880 · mm 878 · fs 805 · media 608 ·
      PCI 402 · LSM 378 · block 210 · rt 279 · Rust 145 · arch 47 · virtio 0（合计 8702）。
      比上周（14593）明显回落——圣诞周效应；但 <strong>v7.5 合并窗口在 12-24 开闸</strong>，
      一天九路 PR 的节奏说明质量没有降。

  - type: divider
    label: "📰 mm / fs"
    kind: section
  - type: toc
    items:
      - label: "maple_tree 45 帖"
        text: "bug 修复 + 测试加固 + 查找快路径（12-22）——核心数据结构的大修"
      - label: "ntfs 一周四版"
        text: "延迟分配记账修复 v11→v12→v13→v14——单系列一周四版，评审密度极高"
      - label: "dcache 引用计数"
        text: "可扩展改造 RFC（30 帖）——文件查找的并发瓶颈"
      - label: "fs-verity XFS v23"
        text: "只读完整性校验继续推进（27 帖）"

  - type: divider
    label: "📰 media / DRM"
    kind: section
  - type: toc
    items:
      - label: "Qualcomm DCP"
        text: "新显示平台 DCP 支持 v4（25 帖）"
      - label: "DP 2.1 alpm"
        text: "DisplayPort 2.1 高级链路电源管理 v8（20 帖）"
      - label: "MTK 解码加固"
        text: "vcodec 无状态解码加固 34 帖——处理不可信码流"
      - label: "cadence PHY 重写"
        text: "Torrent PHY 驱动整体重写 v4（22 帖）"

  - type: divider
    label: "📰 net / USB / 调度"
    kind: section
  - type: toc
    items:
      - label: "USB-C altmode"
        text: "typec ucsi glink 合并 altmode 支持 v2（35 帖）——USB-C 备用模式"
      - label: "MIPS PREEMPT_RT"
        text: "MIPS 架构实时补丁支持 v2（33 帖，Bootlin）——RT 版图扩到 MIPS"
      - label: "KHO 加固"
        text: "内核在线更新（Kexec Handover）持续加固"
      - label: "HID bpf 重做"
        text: "HID 的 BPF 生命周期与锁修复重做（20 帖）"

  - type: divider
    label: "🧭 合入状态"
    kind: section
  - type: toc
    items:
      - label: "在审"
        text: "⬜ 本周重点 6 个系列三镜像反查：HDMI FRL / mode-list / maple_tree / MIPS RT / ntfs v14 / MTK 加固——mainline 与 linux-next 均未命中"
      - label: "判读"
        text: "全部在近一周内发布且 v7.5 合并窗口刚开——「未合入」是窗口节奏，不是负面信号"
      - label: "盯什么"
        text: "HDMI FRL 与 mode-list 都是「首个版本进评审」——它们的评审走向决定后续平台跟进速度"

  - type: divider
    label: "📰 架构动向"
    kind: section
  - type: toc
    items:
      - label: "显示的代际升级"
        text: "HDMI 2.1 FRL + DP 2.1 alpm + DCP——显示链路从 2.0 时代跨入 2.1 时代，核心层先行、平台跟进"
      - label: "驱动的数据驱动化"
        text: "mode-list sensor 框架是「代码→数据」的又一站——继 device tree 之后，sensor 模式表也走上这条路"
      - label: "合并窗口节奏"
        text: "v7.5 窗口开闸即九路 PR—— subsystem 维护者的排队队列早就准备好了"

  - type: divider
    label: "📰 与你方向的交叉点"
    kind: section
  - type: toc
    items:
      - label: "camera"
        text: "mode-list sensor 框架是相机驱动最重要的范式变化——你以后写 sensor 驱动可能就按这个模式"
      - label: "显示"
        text: "HDMI 2.1 FRL 落地后，RK3588 的高刷/高分辨率输出有了上游路径——显示调试的依赖变了"
      - label: "面试素材"
        text: "「为什么 mode-list 是对的」（框架化 vs 散落硬编码）和「HDMI FRL 怎么进的上游」（核心先行）都是讲架构判断的好故事"

  - type: closing
    tagline: "如果对你有用，点个赞，或转给需要的朋友。"
    source: "数据来源：lore.kernel.org（全内核 13 列表）· 三镜像合入反查（mainline / next / stable）· 北京时间"
---
