---
title: "7.5 合并窗口开闸：Mira220 全局快门 sensor 首批进城；Rust PCI SR-IOV 到 v6"
date: "2026-11-12"
desc: "11-12 雷达：7.5 合并窗口开启，AMS-OSRAM Mira220/Mira016 全局快门 sensor 随媒体树 pull 首批进城；Rust PCI SR-IOV 系列跑到 v6（单日 36 条讨论）；高通 writeback connector 初始化清理 v8、PSP 无 socket 关联 v15 同步推进。"
column: "daily"
tags: ["media", "Rust", "DRM", "net", "mm", "PCI"]
blocks:
  - type: hook
    text: >-
      <strong>7.5 合并窗口开闸</strong>——媒体的首批 pull 已发往 Linus，打头的是两颗全局快门 sensor：
      AMS-OSRAM <strong>Mira220 与 Mira016</strong>。另一边，Rust 的 PCI SR-IOV 抽象跑到
      <strong>v6</strong>，单日 36 条讨论——10-31 我们见过的 v5，两周后仍在加速迭代。

  - type: image
    src: "http://kernelplayer.oss-cn-beijing.aliyuncs.com/kernel-blog/2026-11-12/cover.png"
    alt: "封面 · 11月12日 · 7.5 合并窗与 Mira220"

  - type: divider
    label: "📊 板块活跃度"
    kind: section
  - type: image
    src: "http://kernelplayer.oss-cn-beijing.aliyuncs.com/kernel-blog/2026-11-12/board-heat.png"
    alt: "板块活跃度条形图 · 11-12 近 24h"
  - type: paragraph
    text: >-
      近 24h 各板块真实计数：net 636 · mm 498 · DRM 409 · fs 193 · media 131 ·
      PCI 109 · block 92 · Rust 75 · LSM 45 · rt 21 · arch 20 · virtio 0（合计 2229）。
      合并窗口第一天，net 与 mm 的评审量最大；Rust 75 里近半在讨论 SR-IOV v6 的生命周期语义。

  - type: divider
    label: "🎬 今日导读"
    kind: primary
  - type: toc
    items:
      - label: 头条
        text: 7.5 窗口开闸——Mira220/Mira016 全局快门 sensor 随媒体树首批进城
      - label: 头条
        text: Rust PCI SR-IOV v6——两周从 v5 到 v6，36 条讨论
      - label: 板块
        text: writeback connector 清理 v8、PSP 无 socket 关联、UFFD 修复、netfs 换掉 folio_queue
      - label: 机制
        text: 合并窗口节奏、Rust 生命周期抽象的收敛、PSP 的协议化路线
      - label: 速查
        text: 合并窗口、全局快门、writeback connector、PSP、folio_queue

  - type: divider
    label: "💡 今日头条"
    kind: primary

  - type: headline
    title: "7.5 合并窗口开闸：Mira220 / Mira016 全局快门 sensor 首批进城"
    meta: "〔11-12 01:15 北京〕· [GIT PULL FOR 7.5] AMS-OSRAM Mira220 and Mira016 drivers · linux-media"
    points:
      - label: 事件
        text: 媒体子系统向 Linus 发出 7.5 合并窗口的 pull 请求，打头的是 AMS-OSRAM 的 Mira220 与 Mira016 两颗 sensor 驱动——合并窗口第一天就进主干的相机硬件。
      - label: 定位
        text: Mira 系列是全局快门（global shutter）CMOS sensor，面向机器视觉与近红外成像——整幅同时曝光，无卷帘畸变，工业检测与高速场景的刚需。
      - label: 节奏
        text: 合并窗口的节奏是内核开发的日历：两周窗口收新功能，之后六到八周 rc 期只收修复。这一批 pull 意味着新驱动正式进入 7.5 的列车。
    relevance: "和你相关：全局快门 sensor 的上游支持直接影响视觉类项目的选型——Mira220 进主干后，新设计不必再背 BSP 补丁。"
    link: "https://lore.kernel.org/linux-media/<avSh-mkOAZpq6swU@zed>/"

  - type: headline
    title: "Rust PCI SR-IOV v6：两周从 v5 到 v6，生命周期抽象继续收敛"
    meta: "〔11-12 06:34 北京〕· [PATCH v6 00/11] Add Rust PCI SR-IOV support · NVIDIA"
    points:
      - label: 脉络
        text: 10-31 我们报道过这个系列的 v5（9 帖，token + guard 编码 VF 生命周期）。两周后 v6 扩到 11 帖——新增了对 drvdata_borrow() 安全要求的澄清等细节修正。
      - label: 为什么难
        text: SR-IOV 的难点不在寄存器，在生命周期：PF 使能 VF 后，若后续步骤失败要能自动回收；VF 注册要有人持有到关闭。Rust 的 token/guard 模型正是为这类「失败即回收」设计的——评审在抠的是类型层面的边界条件。
      - label: 信号
        text: 单日 36 条讨论、投票列表从 dri-devel 扩到 pci 与 rust-for-linux——这是 Rust for Linux 在硬件抽象层最活跃的战线之一。
      - label: 下一步
        text: v6 仍未合入；nova-core（NVIDIA 开源 GPU 驱动）是首个目标用户，两者进度互相牵制。
    verdict: Rust 驱动栈的「硬骨头」从寄存器抽象转向生命周期抽象——SR-IOV 这类资源管理正是检验类型系统的试金石。
    link: "https://lore.kernel.org/dri-devel/<20261111223337.508989-1-xinmengs@nvidia.com>/"

  - type: divider
    label: "📰 media / DRM"
    kind: section

  - type: highlight
    title: "★ writeback connector 初始化清理 v8：把「必须有 encoder」的历史包袱卸掉"
    meta: "〔11-11 08:43 北京〕· [PATCH v8 00/10] drm: writeback: clean up writeback connector initialization"
    points:
      - label: 定位
        text: writeback connector 用于把合成结果写回内存（离屏渲染、屏幕录制）。长期以来它的初始化沿用物理 connector 的旧模型——必须挂一个 encoder，尽管 writeback 根本不需要。
      - label: 做法
        text: 10 帖清理 writeback connector 的初始化路径，去掉对 encoder 的依赖（系列名 wb-drop-encoder），语义向现代 KMS 对齐。
      - label: 意义
        text: 又一个「历史包袱清理」型系列——和 reset 退役同属 KMS 的减负运动；v8 说明细节已被反复打磨。
    relevance: "和你相关：做屏幕录制/离屏合成时 writeback 是标准通路，初始化模型的简化会让新驱动接入更容易。"
    link: "https://lore.kernel.org/dri-devel/<20261111-wb-drop-encoder-v8-0-62948ed87d13@oss.qualcomm.com>/"

  - type: divider
    label: "📰 net / mm / Rust"
    kind: section

  - type: highlight
    title: "★ PSP 无 socket 关联（v15 帖）+ 明文外发修复：协议在补齐安全边界"
    meta: "〔11-11 08:56 北京〕· [PATCH net-next v1 00/15] psp: introduce socket-less associations"
    points:
      - label: 定位
        text: PSP（Packet Security Protocol）是内核里新成形的传输层安全卸载框架。15 帖引入「无 socket 的关联」——让不在 socket 语义下的流量（隧道、转发路径）也能用上 PSP。
      - label: 配套
        text: 同期还有 v5 的「不要把卸载内容以明文发出」修复（8 帖）——安全框架自己先要安全。
      - label: 信号
        text: PSP 从概念到可用的推进速度很快；Meta 在推，网络侧的采纳会决定它能否成为 TLS 之外的第二条标准路径。
    relevance: "和你相关：任何「硬件卸载 + 安全」的组合，边界条件都是事故源——PSP 的明文外发修复是最好的反面教材。"
    link: "https://lore.kernel.org/netdev/<20261111005533.6436-1-toddfreed@meta.com>/"

  - type: highlight
    title: "★ userfaultfd 一组修复（12 帖）：对齐检查与状态机补漏"
    meta: "〔11-12 01:56 北京〕· [PATCH 00/12] userfaultfd: assorted fixes (part 1)"
    points:
      - label: 定位
        text: UFFD 状态机与 hugetlb 对齐检查的一批修复——包含 UFFDIO_UNREGISTER 预扫描的 end 对齐检查（成员 12/12）。
      - label: 意义
        text: UFFD 被虚拟机迁移、CRIU、用户态内存管理广泛依赖，这类边角修复是稳定性的底座。
    relevance: "和你相关：做用户态内存管理或迁移工具时，UFFD 的边界语义变化要跟。"
    link: "https://lore.kernel.org/linux-mm/<20261111-uffd-state-fixes-v1-0-00713d368976@columbia.edu>/"

  - type: highlight
    title: "★ netfs 换掉 folio_queue：bio_vec 链 v17"
    meta: "〔11-12 04:30 北京〕· [PATCH v17 00/17] netfs, iov_iter: Use a chain of bio_vec arrays instead of folio_queue"
    points:
      - label: 定位
        text: netfs（网络文件系统公共层）与 iov_iter 用「bio_vec 数组链」替换 folio_queue——17 版长跑，数据结构层面的重构。
      - label: 意义
        text: folio_queue 是为旧模型设计的中间结构；改用 bio_vec 链让网络文件系统与块层的数据描述统一，减少转换。
    relevance: "和你相关：大系列重构的思路（先加新结构、再迁移调用方、最后删旧结构）在 netfs 这 17 版里完整可见。"
    link: "https://lore.kernel.org/linux-fsdevel/<20261111203034.2126314-1-dhowells@redhat.com>/"

  - type: more
    title: "更多动态"
    items:
      - link: "https://lore.kernel.org/linux-mm/<20261111203626.95838-1-mathieu.desnoyers@efficios.com>/"
        text: "[RFC PATCH v25 00/14] Hierarchical Percpu Counters for RSS and tmpfs——第 25 版"
        time: "11-12 04:37"
      - link: "https://lore.kernel.org/linux-mm/<20261111002358.1842967-1-dmatlack@google.com>/"
        text: "[PATCH v4 00/19] liveupdate: Preserve tmpfs files across Live Update"
        time: "11-11 08:24"
      - link: "https://lore.kernel.org/linux-mm/<20261111064707.2568433-1-senozhatsky@chromium.org>/"
        text: "[PATCH v3 00/11] zsmalloc: redesign object alloc API"
        time: "11-11 14:47"
      - link: "https://lore.kernel.org/linux-mm/<20261110-refactor_gup_fast-v4-0-e779a7674274@arm.com>/"
        text: "[PATCH v4 0/6] mm: gup: batch PTE-mapped large folios in gup_fast_pte_range()"
        time: "11-12 06:53"
      - link: "https://lore.kernel.org/linux-pci/<20261110-vfct-regression-v5-0-f49fae981bf3@amd.com>/"
        text: "[PATCH v5 0/3] Fix amdgpu detection of pci=realloc"
        time: "11-12 06:50"
      - link: "https://lore.kernel.org/dri-devel/<20261111-msgq-64-pages-v1-0-d8c56b6fdd6c@nvidia.com>/"
        text: "[PATCH 0/2] gpu: nova-core: gsp: fix misc cmdq issues"
        time: "11-11 09:38"
      - link: "https://lore.kernel.org/netdev/<20261111015922.67745-1-tianyi@cloudflare.com>/"
        text: "[PATCH net-next v2 0/3] veth: link RX queues to their NAPI instances"
        time: "11-11 09:59"
      - link: "https://lore.kernel.org/netdev/<20261111014208.1795777-1-antonio@mandelbit.com>/"
        text: "[PATCH net v5 0/2] tun: bound the NAPI receive queue"
        time: "11-11 09:42"

  - type: divider
    label: "📌 机制雷达：今天值得记住的 3 条跨域改动"
    kind: primary
  - type: toc
    items:
      - label: 合并窗口的节奏感
        text: 7.5 窗口第一天，pull 请求决定接下来两个月的默认内核内容——想跟上游，就看这两天谁的驱动进了列车
      - label: Rust 抽象的深化
        text: SR-IOV v6 的讨论重心是生命周期而非寄存器——Rust 驱动栈正在从「能碰硬件」走向「能管资源」
      - label: 安全框架先自证安全
        text: PSP 的明文外发修复说明：新安全协议在新框架里也要过一遍「最坏情况」测试

  - type: divider
    label: "📖 本期概念速查"
    kind: primary
  - type: toc
    items:
      - label: 合并窗口（merge window）
        text: 每个开发周期开头约两周的窗口，新功能在此合入；窗口关闭后进入 rc 期，只收修复
      - label: 全局快门（global shutter）
        text: 整幅传感器同时曝光，无运动畸变——机器视觉/高速场景首选；Mira220 即此类
      - label: writeback connector
        text: DRM 里把合成结果写回内存的 connector（离屏渲染/录屏）；本系列移除了它初始化时对 encoder 的旧依赖
      - label: PSP
        text: Packet Security Protocol——内核的传输层安全卸载框架，支持 TLS 之外的设备卸载路径
      - label: folio_queue
        text: netfs 旧的数据描述结构；被 bio_vec 数组链替换，统一网络文件系统与块层的数据形态

  - type: closing
    tagline: "如果对你有用，点个赞，或转给需要的朋友。"
    source: "数据来源：lore.kernel.org（全内核 13 列表）· 北京时间"
---
