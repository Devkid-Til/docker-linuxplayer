---
title: "Q3 内核盘点：8 月起飞、9 月补全，一个季度把基础栏目跑通"
date: "2026-11-01"
desc: "2026 年 Q3 内核盘点（8 月 1 日至 9 月 30 日，共 79 篇）：内存语义重写、Rust 驱动跨过 PCI/VFIO/DRM、KMS connector reset 删除、Landlock 扩展到 namespace/capability。"
column: "quarterly"
tags: ["季度盘点", "趋势观察", "里程碑"]
blocks:
  - type: hook
    text: >-
      2026 年 Q3 是本站的<strong>第一个完整季度</strong>（8 月起开始有内容，7 月为空）。
      值得记住三条主线：<strong>内存语义在重写</strong>、<strong>Rust 驱动从 demo 走向真实框架</strong>、
      <strong>安全与权限模型长出 namespace 这一层</strong>。
  - type: divider
    label: "📈 本期盘点"
    kind: primary
  - type: toc
    items:
      - label: "规模"
        text: "79 篇文章（8 月 32 篇 + 9 月 47 篇）。日报 56 篇、周报 5 篇、英语 18 篇。覆盖 13 板块，机制雷达 90+ 条。"
      - label: "头条级"
        text: "① 8 月 arm64 GCS 客户机支持到 v21（可控返回栈进 KVM）。② 9 月 mm 39 封消灭 VM_SPECIAL。③ 9 月 drm/connector 删除 reset 钩子（v2，59 补丁）。④ 9 月 Landlock ABI 12（namespace + capability）。⑤ 10 月 ZDI 误发六枚 0day（跨季尾巴）。"
      - label: "里程碑"
        text: "英语栏目跑满一轮六维度轮换（标题解析→术语卡→地道表达→阅读→写作→口语）；周报连续 5 篇；板块活跃度仪表盘上线；内核英语从「读补丁标题」变成「读评审与讨论的措辞」。"
  - type: divider
    label: "📰 趋势观察"
    kind: section
  - type: toc
    items:
      - label: "内存管理：从「测试某一位」到「显式语义」"
        text: "VMA 标志显式化（消灭 VM_SPECIAL）、MGLRU 长出频率导引晋升、arm64 把内核栈与 overflow stack 分开（SP_EL0/SP_EL1）。三条线同向：把散文里的约定变成代码里的类型。"
      - label: "Rust 驱动跨过三道门"
        text: "8 月还是「能写 demo」；9 月 dma_fence 抽象 + Nova 显存管理进 7.4 窗口；10 月 Rust VFIO PCI + NVIDIA vGPU 驱动落地——跨过 PCI、VFIO、DRM 三个子系统。"
      - label: "LSM 的维度扩张"
        text: "Landlock 从文件/网络扩到 namespace + capability（ABI 12），LSM 核心新增 namespace 生命周期 hook。权限模型从「能访问什么」变成「能变成什么」。"
      - label: "安全事件的响应速度在加快"
        text: "ZDI 误发六枚 0day，社区在细节已泄露的情况下当天接力出修复；CVE-2026-68205（v4l2-async 宏陷阱）批量下沉到 stable。两件都说明：漏洞的暴露窗口在缩短，响应窗口也在缩短。"
      - label: "AI 贡献改变审查流程"
        text: "netdev 7.4 单批 PR 体量膨胀，维护者公开讨论评分制审查。这不是某个月的现象，是整个 Q3 的背景音——产出的速度开始超过人眼能消化的速度。"
  - type: divider
    label: "📰 数据指标"
    kind: section
  - type: toc
    items:
      - label: "板块活跃度（季均）"
        text: "mm 12 · DRM 13 · net 11 · media 10 · fs 7 · Rust 6 · PCI 5 · LSM 4。mm 与 DRM 并列第一。"
      - label: "产出节奏"
        text: "8 月 32 篇 → 9 月 47 篇 → 10 月 37 篇（截至 10-24）。从「能出」到「能稳定出」。"
      - label: "机制雷达密度"
        text: "每篇日报平均约 2.4 条机制级信号；mm / DRM / net 三家贡献了其中的大头。"
  - type: divider
    label: "📰 与你方向的交叉点"
    kind: section
  - type: toc
    items:
      - label: "camera/GMSL2 + DRM"
        text: "V4L2 容错管线（probe 语义重构）、DRM bridge 热插拔、C-PHY 通用层。Q3 结束时的状态：相机链路不再是「插着才存在」的外设。"
      - label: "BSP 核查"
        text: "CVE-2026-68205（v4l2-async 宏陷阱）已进 stable 6.18.51 / 5.15.217。做 sensor 驱动的值得核对自己 BSP。"
      - label: "面板原子状态"
        text: "drm_panel 补上 atomic state（opt-in），面板从「旁听」变成能拒绝配置的一方。"
  - type: divider
    label: "📖 季度概念速查"
    kind: primary
  - type: toc
    items:
      - label: "VM_SPECIAL"
        text: "一个垃圾桶式的 VMA 标志。9 月 mm 用 39 封把它消灭，是本季语义显式化的标志性改动。"
      - label: "atomic_create_state"
        text: "DRM connector 的新状态创建钩子：可失败、无副作用。9 月 75 补丁把 59 个驱动迁完。"
      - label: "Landlock ABI 12"
        text: "LSM 沙箱从「文件/网络」扩到「namespace/capability」。9 月合入 7.4。"
      - label: "netmem_ref"
        text: "网络栈里「一块内存」的抽象句柄；10 月把它的 5 条设计原则写成文档。"
      - label: "fault-tolerant pipeline"
        text: "V4L2 的新 RFC：管线里某个设备掉线，不再把整条链路拖垮。"
  - type: closing
    tagline: "Q3 是本站的第一个完整季度。栏目跑通了，剩下的问题是：能不能把「每天看懂一点」变成「每周能记住一点」。"
    source: ""
---
