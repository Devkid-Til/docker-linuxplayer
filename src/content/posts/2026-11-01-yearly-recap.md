---
title: "2026 年内核盘点（截至 10 月）：从 0 到一套能跑的栏目"
date: "2026-11-01"
desc: "2026 年度盘点（截至目前）：站从 0 起步，日报/周报/月报/季报全部跑通；内核侧的最大主线是内存语义重写、Rust 驱动跨过 PCI/VFIO/DRM、LSM 长出 namespace/capability，以及 AI 贡献开始改变审查流程。"
column: "yearly"
tags: ["年度盘点", "生态回顾", "里程碑"]
blocks:
  - type: hook
    text: >-
      <strong>本盘点的口径</strong>：截至 2026-10-25，本站内容自 8 月起开始有产出，
      所以严格说这是「2026 年 8–10 月」的盘点，不是完整自然年。
      之所以现在写，是为了把年报的<strong>流程与格式先立起来</strong>——
      等到 12 月再补一份完整的。
  - type: divider
    label: "📈 本期盘点"
    kind: primary
  - type: toc
    items:
      - label: "规模"
        text: "截至 10-25，共 116 篇文章（日报 84 · 周报 5 · 月报 1 · 季报 1 · 英语 25）。覆盖 13 板块，机制雷达约 158 条，速查术语 224+ 词。"
      - label: "头条级"
        text: "① 8 月 arm64 GCS 客户机支持到 v21（可控返回栈进 KVM）。② 9 月 mm 39 封消灭 VM_SPECIAL。③ 9 月 drm/connector 75 补丁删除 reset 钩子。④ 9 月 Landlock ABI 12（namespace + capability）。⑤ 10 月 ZDI 误发六枚 0day 当天修复。⑥ 10 月 MGLRU-FG 长出频率导引晋升（LevelDB +41%）。"
      - label: "里程碑"
        text: "① 日报每日 06:47 自动产出 + 公众号审阅通道打通。② 周报连续产出。③ 英语栏目跑满一轮六维度轮换。④ 板块活跃度仪表盘上线。⑤ 访问统计上线（日志日报 + GoatCounter 自托管）。⑥ 预提交钩子长出周报分支与时间戳门。"
  - type: divider
    label: "📰 趋势观察"
    kind: section
  - type: toc
    items:
      - label: "内存语义显式化"
        text: "VMA 标志、arm64 栈布局、P2PDMA 路由——三条线都在把「散文里的约定」变成「代码里的类型」。"
      - label: "Rust 驱动从 demo 到真实框架"
        text: "8 月还是 pin-init 自引用；9 月 dma_fence + Nova 进窗口；10 月 Rust VFIO PCI + NVIDIA vGPU。跨过 PCI / VFIO / DRM 三个子系统。"
      - label: "LSM 长出 namespace"
        text: "namespace_init/free/install 三个 hook + Landlock ABI 12。权限模型从「能访问什么」扩到「能变成什么」。"
      - label: "AI 贡献改变审查"
        text: "netdev 7.4 PR 体量膨胀 + ZDI 误发事件当天修复。产出的速度开始超过人眼消化的速度，这会是 2027 年的常态。"
      - label: "相机链路的容错与热插拔"
        text: "V4L2 容错管线、DRM bridge 热插拔、C-PHY 通用层。相机从「插着才存在」变成「可热插拔的外设」。"
  - type: divider
    label: "📰 数据指标"
    kind: section
  - type: toc
    items:
      - label: "板块活跃度（累计）"
        text: "mm 46 · DRM 46 · net 45 · fs 39 · media 43 · PCI 35 · Rust 36 · block 27 · LSM 21 · arch 21。mm / DRM / net / media 是第一梯队。"
      - label: "月度节奏"
        text: "8 月 32 篇 → 9 月 47 篇 → 10 月 37 篇（截至 10-24）。"
      - label: "机制雷达密度"
        text: "每篇日报平均约 2 条机制级信号；mm / DRM / net 三家贡献了大头。"
  - type: divider
    label: "📰 与你方向的交叉点"
    kind: section
  - type: toc
    items:
      - label: "camera/GMSL2 + DRM"
        text: "V4L2 容错管线、DRM bridge 热插拔、C-PHY 通用层、panel atomic state。这四条是 2026 年相机/显示方向的主线。"
      - label: "BSP 核查"
        text: "CVE-2026-68205 已批量下沉 stable；做 sensor 驱动的值得核对 BSP。"
  - type: divider
    label: "📖 年度概念速查"
    kind: primary
  - type: toc
    items:
      - label: "VM_SPECIAL"
        text: "VMA 的垃圾桶标志，9 月被 mm 用 39 封消灭。本年语义显式化的标志。"
      - label: "atomic_create_state"
        text: "DRM connector 的新状态创建钩子：可失败、无副作用。KMS 状态创建路径的最后一块统一。"
      - label: "Landlock ABI 12"
        text: "LSM 沙箱第一次碰到 namespace/capability。权限模型的结构性扩展。"
      - label: "netmem_ref"
        text: "网络栈的内存抽象句柄。10 月有专门文档把它的设计原则写下来。"
      - label: "CPR"
        text: "vhost 的 checkpoint-restore。guest 在 checkpoint 期间不丢连接。"
      - label: "MGLRU-FG"
        text: "多代 LRU 的频率导引晋升：访问时就晋升，不等淘汰时再救。"
  - type: closing
    tagline: "2026 年是「把栏目跑通」的一年。2027 年的问题是：能不能把「每天看懂一点」变成「能复用的判断」。"
    source: ""
---
