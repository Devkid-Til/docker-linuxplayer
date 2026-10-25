---
title: "10 月内核盘点：内存语义重写、相机热插拔成主线，AI 开始改变审查流程"
date: "2026-11-01"
desc: "2026 年 10 月内核盘点：37 篇文章、32 条头条。VMA 标志语义显式化、相机容错管线、connector reset 删除、Landlock 长出 namespace/capability，以及 AI 辅助贡献带来的审查压力。"
column: "monthly"
tags: ["月度盘点", "趋势观察", "数据指标"]
blocks:
  - type: hook
    text: >-
      2026 年 10 月值得记住三件事：<strong>内存管理的语义被重写</strong>（VMA 标志显式化、MGLRU 长出晋升通路）、
      <strong>相机链路从「能跑」走向「容错」</strong>（V4L2 fault-tolerant pipeline + 热插拔）、
      以及 <strong>审查流程开始被 AI 贡献改变</strong>——单批 PR 体量膨胀，维护者公开讨论评分制审查。
  - type: divider
    label: "📈 本期盘点"
    kind: primary
  - type: toc
    items:
      - label: "规模"
        text: "37 篇文章（日报+周报+英语）· 32 条头条 · 237 条亮点 · 68 条机制雷达 · 124 个速查术语。覆盖 mm / DRM / net / media / fs / PCI / Rust 等 13 板块。"
      - label: "头条级"
        text: "① mm 用 39 封把 VMA 标志的隐式语义显式化、消灭 VM_SPECIAL（v6）。② drm/connector 75 补丁删除 reset 钩子，改走 atomic_create_state（v2）。③ Landlock 扩展到 namespace + capability，ABI 升到 12（已合入 7.4）。④ V4L2 容错管线 RFC——相机掉线不再拖垮整条管线。"
      - label: "跨域机制"
        text: "P2PDMA 按 TLP 类别路由（v10/v11）；Rust GPU 驱动长出显存管理（dma_fence 抽象 + Nova）；netmem 设计原则文档化（5 条原则）；C-PHY 做成通用层。"
  - type: divider
    label: "📰 趋势观察"
    kind: section
  - type: toc
    items:
      - label: "语义显式化"
        text: "不再靠「测某一位」猜含义，而是把隐式约定变成函数名/显式标志。除了 VMA 39 封，还有 arm64 异常入口把 overflow stack 与内核栈分开（SP_EL1/SP_EL0）、P2PDMA 从「拓扑一刀切」改「按 TLP 类别」。"
      - label: "相机链路的容错与热插拔"
        text: "V4L2 fault-tolerant pipeline RFC（probe 语义从「设备在才 probe」改为「设备不在也要 probe」）、DRM bridge 热插拔到 v2、C-PHY 通用层。这一族都指向同一件事：<strong>相机不再是「插着才存在」的外设</strong>。"
      - label: "Rust 驱动跨过 PCI/VFIO/DRM 三子系统"
        text: "Rust VFIO PCI + NVIDIA vGPU 驱动（v2，12 补丁）把 Rust PCI 从「能 probe」推进到「能实现完整 VFIO variant driver」。同时 dma_fence 抽象与 Nova 显存管理进入 7.4 窗口。"
      - label: "LSM 拿到 namespace 生命周期"
        text: "新增 namespace_init/free/install 三个 hook，Landlock 成为首个消费者。这是「LSM 能管什么」的一次结构性扩展。"
      - label: "AI 贡献与审查压力"
        text: "netdev 7.4 单批 PR 体量持续膨胀，维护者公开讨论评分制审查；ZDI 误发六枚 0day 事件里，社区在细节已泄露的情况下当天接力出修复。两件事同根：<strong>产出的速度开始超过人眼能消化的速度</strong>。"
  - type: divider
    label: "📰 数据指标"
    kind: section
  - type: toc
    items:
      - label: "板块活跃度（月均）"
        text: "mm 17 · DRM 17 · net 17 · fs 17 · PCI 15 · Rust 15 · block 15 · media 15。LSM 12、arch 11 相对较低。"
      - label: "机制雷达热点"
        text: "mm 与 DRM 并列第一（各 17 条机制级改动）；net 与 fs 紧随其后。高频术语：MGLRU（3）· dma-buf（3）· netmem（2）· dma_fence（2）· ww_mutex（2）。"
      - label: "合并窗口"
        text: "7.4 合并窗口收尾：LSM namespace hooks（a804c5742bff）、Landlock ABI 12（3815f7d55ae1）、networking 整批（734bef548a96）、vhost/virtio CPR（9f2516f45b7c）。"
  - type: divider
    label: "📰 与你方向的交叉点"
    kind: section
  - type: toc
    items:
      - label: "camera/GMSL2 + DRM"
        text: "V4L2 容错管线 + DRM bridge 热插拔是本月最直接相关的两条线；C-PHY 通用层落地意味着新 SoC 接入会更顺。"
      - label: "BSP 核查"
        text: "CVE-2026-68205（v4l2_async_register_subdev_sensor 的宏陷阱）已批量下沉到 stable 6.18.51 / 5.15.217；做 sensor 驱动的值得核对自己 BSP 是否带了这个 fix。"
      - label: "面板原子状态"
        text: "drm_panel 补上 atomic state（opt-in），面板终于能在 atomic_check 里拒绝不支持的配置。"
  - type: divider
    label: "📖 月度概念速查"
    kind: primary
  - type: toc
    items:
      - label: "VM_SPECIAL"
        text: "一个垃圾桶式的 VMA 标志：测它的地方各自想要不同的东西，导致语义无法追踪。10 月 mm 用 39 封把它消灭。"
      - label: "atomic_create_state"
        text: "DRM 新的 connector 状态创建钩子：可失败、无副作用。10 月 75 补丁把 59 个驱动全部迁过去。"
      - label: "Landlock ABI 12"
        text: "LSM 沙箱从「文件/网络」扩到「namespace/capability」——可组合的访问控制模型第一次碰到特权维度。"
      - label: "netmem_ref"
        text: "网络栈里「一块内存」的抽象句柄；10 月有专门文档把它的 5 条设计原则写下来。"
      - label: "fault-tolerant pipeline"
        text: "V4L2 的新 RFC：管线里某个设备掉线，不再把整条链路拖垮。"
  - type: closing
    tagline: "10 月的关键词是「显式」——把隐式约定变成函数名，把不能失败的钩子拆开，把 AI 时代的审查压力摆到台面上。"
    source: ""
---
