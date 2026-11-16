---
title: "Linus 否决「内核 API 规范框架」：规范要对齐现实，不是反过来"
date: "2026-11-17"
desc: "Linus 否决内核 API 规范框架，workqueue 默认改 unbound，RK3588 VOP2 8K 落地。"
column: "daily"
tags: ["mm", "driver-core", "DRM", "media", "arch", "net"]
blocks:
  - type: hook
    text: >-
      今天最有分量的一条不是补丁，而是否决：<strong>Linus 明确说内核 API 规范框架不该进内核</strong>——规范应该在外部维护，交给工具和 AI 去做自动校验。同一天，<strong>workqueue 的默认行为翻到 unbound</strong>，RK3588 的 VOP2 用双 VP 拼接拿到了 8K。

  - type: image
    src: "http://kernelplayer.oss-cn-beijing.aliyuncs.com/kernel-blog/2026-11-17/cover.png"
    alt: "封面 · 11月17日 · API 规范被否决与 workqueue 默认值变更"

  - type: divider
    label: "📊 板块活跃度"
    kind: section
  - type: image
    src: "http://kernelplayer.oss-cn-beijing.aliyuncs.com/kernel-blog/2026-11-17/board-heat.png"
    alt: "板块活跃度条形图 · 11-17 近 24h"
  - type: paragraph
    text: >-
      近 24h 各板块真实计数：net 880 · mm 506 · DRM 495 · media 266 · fs 257 · LSM 185 ·
      PCI 173 · block 155 · rt 86 · Rust 59 · arch 58 · virtio 0（合计 3120）。
      周一的量级从周日的 988 直接反弹回 3120——邮件列表的作息非常「工作日」；
      mm 与 DRM 这次的高位里各有一条机制级讨论（memcomp、vblank 归属）。

  - type: divider
    label: "🎬 今日导读"
    kind: primary
  - type: toc
    items:
      - label: 头条
        text: Linus 否决内核 API 规范框架——spec 给外部工具，别塞进源码
      - label: 头条
        text: workqueue 默认改 unbound——调度器拿回自由度，已进 wq/for-7.5
      - label: 板块
        text: RK3588 VOP2 8K 拼接、DRM vblank 事件归属、hdmirx 前端桥、UVC 包头加固、arm64 WFET 超时
      - label: 机制
        text: memcomp 想在内核里做内存压缩；「默认值也是架构决策」
      - label: 速查
        text: workqueue、memcomp、VP 拼接、vblank 事件、WFET

  - type: divider
    label: "💡 今日头条"
    kind: primary

  - type: headline
    title: "Linus 否决「内核 API 规范框架」：规范该在外面，给工具和 AI 自动校验"
    meta: "〔11-17 03:44 北京〕· [GIT PULL] Kernel API specification framework for v7.4 · Sasha Levin"
    points:
      - label: 现状
        text: 「内核的用户态 API 是稳定 ABI」这件事一直靠约定守护——Documentation/ABI 里有零散记录，评审靠人读代码、人比对文档，没有一个机器可校验的规范源。
      - label: 痛点
        text: 当 AI 和大规模自动化工具开始改内核，「API 到底承诺了什么」需要一个可查询、可验证的表述；纯人读的文档既不全，也不可执行。
      - label: 方案
        text: Sasha Levin 在 10-25 为 v7.4 发了 pull request：把 API 规范写成源码里的大段注释块，并在 /sys/kernel/debug/kapi 下提供调试接口，把规范暴露给用户态。
      - label: 为什么
        text: Linus 的回复把三层问题都点了：注释太大没人读；唯一真实用途是外部校验、不是运行期；debugfs 动态接口与「稳定 ABI」的目标相反。他认可的方向是外部维护的 spec，由工具（包括 AI）对照源码做自动校验。
      - label: 效益
        text: 对贡献者的现实含义很清楚：推动 API 文档化要落在外部 spec 和工具链上，别往 C 文件里塞非人类可读的大段注释。
      - label: 下一步
        text: 他随后补充：spec 应该由工具生成来对齐现状，再用它检查改动——两个阶段都不需要人肉比对。
    verdict: "内核 API 是长出来的，不是设计出来的——Linus 原话：spec 要对齐现实，我们不会改现实去对齐 spec。"
    link: "https://lore.kernel.org/linux-mm/<CAHk-=wgCX4=ZSPALxR7VHKKAKipU1nD_Am-Q-0z1SRKxr-VRRQ@mail.gmail.com>/"

  - type: headline
    title: "workqueue 默认改 unbound：alloc_workqueue() 不再默认绑 CPU"
    meta: "〔11-17 05:06 北京〕· [PATCH v6 0/2] workqueue: Make WQ_UNBOUND the default behavior · Marco Crivellari（SUSE）"
    points:
      - label: 现状
        text: alloc_workqueue() 目前默认 WQ_PERCPU——工作项严格绑定 CPU，并发度按 CPU 管理。很多调用者其实并不需要这种亲和性。
      - label: 痛点
        text: per-CPU 工作队列限制了调度器的自由度：不利于功耗管理，也不利于 CPU isolation——隔离核上跑 per-CPU work 是常见干扰源。
      - label: 方案
        text: v6 两帖把默认值翻到 WQ_UNBOUND（WQ_BH 例外，始终 per-CPU）；需要严格 per-CPU 行为的用户显式传 WQ_PERCPU；文档、Kconfig 与内核参数同步更新。
      - label: 为什么
        text: unbound 工作队列现在使用 non-strict（软）亲和性 scope——保留一部分 locality，同时把调度自由度还给调度器。
      - label: 效益
        text: 功耗管理和 CPU isolation 直接受益；这是「默认值承担架构取向」的典型案例——改的是默认，不是能力。
      - label: 下一步
        text: Tejun 已把 1-2 收进 wq/for-7.5；合入后所有没显式指定 flag 的 alloc_workqueue() 调用者，行为都会跟着变——依赖隐含 CPU 亲和性的驱动要自己加 WQ_PERCPU。
    verdict: "一个默认值的改动，影响面是全内核所有 workqueue 使用者；这类补丁值得在合入前对自己代码做一遍 grep。"
    link: "https://lore.kernel.org/lkml/<fbc6c2e5da2565f97889b836d9852843@kernel.org>/"

  - type: divider
    label: "📰 DRM / 显示"
    kind: section

  - type: highlight
    title: "★ RK3588 VOP2 用「双 VP 拼接」拿到 8K：左半 VP0、右半 VP1"
    meta: "〔11-16 16:47 北京〕· [PATCH v3 0/3] drm/rockchip: vop2: Add 8K support for RK3588 vop2 · Chaoyi Chen（Rockchip）"
    points:
      - label: 定位
        text: VOP2 是 RK3588 的显示控制器，单个 video port（VP）的输出宽度上限是 4096 像素；8K 的 7680 宽超过单 VP 能力。
      - label: 做法
        text: 3 帖把两个 VP 拼接——VP0 输出屏幕左半、VP1 输出右半；平面也要按半宽拆分才能满足单平面宽度限制；同时处理色彩键、overlay 与 cfg-done 同步等细节。
      - label: 效益
        text: 8K 通路在驱动层打通；作者在 RK3588 EVB1 上用 4K over HDMI 实测过拼接模式，8K 的 HDMI 侧尚未就绪。
    relevance: "和你相关：RK3588 显示链路的直接上游变更——做 VOP2 调试或下游 BSP 迁移时，v3 的评审重点正是 splice partner 的状态获取与错误路径。"
    link: "https://lore.kernel.org/dri-devel/<20261116084555.1061-1-kernel@airkyi.com>/"

  - type: highlight
    title: "★ DRM 原子提交：把 vblank 事件的归属收敛成一条规则"
    meta: "〔11-16 20:57 北京〕· [PATCH 0/4] drm/atomic: Simplify vblank event lifetime/ownership · Ville Syrjälä（Intel）"
    points:
      - label: 定位
        text: DRM atomic commit 里，vblank 事件在 crtc_state 和调用者之间流转；各处代码靠窥探事件内部状态来判断「该不该由我释放」，很容易 double free 或漏释放。
      - label: 做法
        text: 4 帖把规则收敛成一句——未被消费的 crtc_state->event 归 crtc_state 所有，由它的析构函数释放；page flip 是唯一例外（事件由调用者分配），失败路径显式交还所有权；新增 drm_event_release_completion() 与 KUnit 覆盖。
      - label: 效益
        text: 事件生命周期从「各处自己判断」变成一个析构点——这是核心层消减隐性约定的典型改法。
    relevance: "和你相关：写 DRM 驱动时，commit/flush 失败路径最容易踩事件归属问题；规则统一后，驱动侧不必再猜。"
    link: "https://lore.kernel.org/dri-devel/<20261116125649.15742-1-ville.syrjala@linux.intel.com>/"

  - type: divider
    label: "📰 mm"
    kind: section

  - type: highlight
    title: "★ 16 帖 RFC：不落盘的「内存内压缩回收」，社区先问动机"
    meta: "〔11-16 19:03 北京〕· [RFC PATCH 00/16] mm: add in-memory compression of reclaimed pages · nakixii"
    points:
      - label: 定位
        text: 回收匿名页/shmem 页现在有两条路：换出到块设备（swap），或 zram/zswap（压缩后放回内存）。memcomp 想做第三条——把回收页压缩进内存，用一个类似 swap entry 的 16 字节 token 替换 PTE。
      - label: 做法
        text: 复用内核压缩器与 zsmalloc；命中 token 触发缺页时解压并重新映射；冷页可回写 swap；memcg 记账、异步压缩、mincore 支持分帖实现；sysfs 在 /sys/kernel/mm/memcomp。
      - label: 效益
        text: 作者明确说这是基于 6.12.23 的 POC、不打算合入；KUnit 492 项通过，且与 zram/zswap 不能共存。评审第一反应是「为什么值得做」——Mike Rapoport 指出改动太大、结果部分没讲清动机。
    relevance: "和你相关：相机/视频管线的大 buffer 池在内存压力下最先被回收；压缩内存能否降低 refault 抖动，是这个 RFC 要证明的事——目前证据还不够。"
    link: "https://lore.kernel.org/linux-mm/<20261116110122.309748-1-nakixii@gmail.com>/"

  - type: divider
    label: "📰 media"
    kind: section

  - type: highlight
    title: "★ HDMI 接收器前面加一颗桥：hdmirx v4 把「谁拥有连接器」讲清楚"
    meta: "〔11-16 23:19 北京〕· [PATCH v4 0/9] media: synopsys: hdmirx: support an HDMI bridge in front of the receiver · Sascha Hauer（Pengutronix）"
    points:
      - label: 定位
        text: Synopsys HDMI RX 驱动原来假设 HDMI 连接器直接归自己——+5V 从 hpd-gpios 进来，源和接收器之间没有别的器件。
      - label: 做法
        text: 板上实际是「HDMI 桥拥有连接器，接收器在桥后面」。v4 给驱动加 media device 与 sink pad，用 OF graph endpoint 绑定桥的 source pad（v4l2 async notifier）；新增 V4L2_DEVICE_NOTIFY_RX_POWER_PRESENT 通知，让接收器从桥取 5V 事件。
      - label: 效益
        text: 没有 endpoint 的板子行为完全不变；带桥的板子可以把链路描述完整。当前树内还没有使用新 port 的 DT，桥（Lontium LT86102UXE）也还没有上游驱动。
    relevance: "和你相关：GMSL/HDMI 这类「SerDes/桥 + 接收器」链路的设备树建模，与 V4L2 async 绑定是同一套范式——这段是现成参考。"
    link: "https://lore.kernel.org/linux-media/<20261116-hdmirx-media-v4-0-7aee4a0a273e@pengutronix.de>/"

  - type: highlight
    title: "★ UVC 包头校验收敛到入口：先拒收短包，再统一用 bHeaderLength"
    meta: "〔11-17 01:52 北京〕· [PATCH v2 0/6] media: uvcvideo: Improve checks for payload header size · Ricardo Ribalda（Chromium）"
    points:
      - label: 定位
        text: UVC 驱动的 payload 头长度检查此前散落在多处、行为不一致；uvc_video_decode_meta() 干脆没检查，短包可导致越界读。
      - label: 做法
        text: v2 改为在 uvc_video_decode_start() 统一校验一次，不合规的包直接丢弃并告警；同时修掉调试信息里的非对齐/OOB 访问，stats 与 clock 解码改用 bHeaderLength，并抽出 uvc_video_parse_pts_stc_sof()。
      - label: 效益
        text: 「入口一次校验」比「每个消费者各自检查」可靠得多；这是昨天那条 UVC 元数据短包报告的续集——作者按 Laurent 的意见重构成了 v2。
    relevance: "和你相关：解析设备上报的变长数据时，长度字段永远不可信；这 6 帖是把校验点前移的标准示范。"
    link: "https://lore.kernel.org/linux-media/<20261116-uvc-shortmeta-v2-0-62d4a8176fb8@chromium.org>/"

  - type: highlight
    title: "★ IMX175 sensor 进上游：ThinkPad 10 后摄 + atomisp 桥配置"
    meta: "〔11-17 01:52 北京〕· [PATCH 0/3] media: Add Sony IMX175 sensor driver (Lenovo ThinkPad 10 rear camera) · Volodymyr Chapman"
    points:
      - label: 定位
        text: 平板/笔记本上的老 sensor 长期缺上游驱动，只能靠下游补丁维护。
      - label: 做法
        text: 3 帖加入 Sony IMX175 i2c 驱动、ipu-bridge 的 ACPI 匹配（INTCF1A）、以及 atomisp csi2-bridge 的 sensor 配置。
      - label: 效益
        text: 老设备的相机链路可以走标准 V4L2；这也是 ACPI 平台 camera bring-up 的完整示例。
    relevance: "和你相关：ACPI + ipu-bridge + atomisp 的三层配置，和 RK 平台的 DT + media 链路是同一类分层——对照看能加深对「设备发现发生在哪一层」的理解。"
    link: "https://lore.kernel.org/linux-media/<20261116175151.20150-1-volodymyrchapman@gmail.com>/"

  - type: divider
    label: "📰 arch / net / security"
    kind: section

  - type: highlight
    title: "★ arm64 的 WFET 用上了：smp_cond_load_*_timeout 第 17 版"
    meta: "〔11-16 16:25 北京〕· [PATCH v17 00/16] barrier: Add smp_cond_load_{relaxed,acquire}_timeout() · Ankur Arora（Oracle）"
    points:
      - label: 定位
        text: smp_cond_load_*() 是「边等边自旋」的底层原语；此前没有超时版本，调用者要么永远等，要么自己拼循环。
      - label: 做法
        text: v17 的 16 帖给 relaxed/acquire 两个变体加超时参数；arm64 用 WFET（Wait For Event with Timeout）实现低功耗等待；rqspinlock、cpuidle poll_state、sched 的 need-resched 等待都切到新接口。
      - label: 效益
        text: 自旋等待从「忙转」变成「可超时的等待」，对隔离核和实时性更友好；第 17 版说明接口形状已经磨了很久，接近收敛。
    relevance: "和你相关：GMSL 链路 lock 检测、I2C/DPLL 轮询这类「等状态位」的代码，都可以对照这套原语重新思考超时语义。"
    link: "https://lore.kernel.org/linux-arch/<20261116082437.66739-1-ankur.a.arora@oracle.com>/"

  - type: more
    title: "更多动态 · 存储 / 网络 / PCI"
    items:
      - link: "https://lore.kernel.org/netdev/<20261116122302.1501378-3-johannes@sipsolutions.net>/"
        text: "[GIT PULL] wireless-next-2026-11-16——无线子系统下一窗口的批量提交"
        time: "11-16 20:23"
      - link: "https://lore.kernel.org/linux-block/<cover.1794865298.git.bvanassche@acm.org>/"
        text: "[PATCH 0/8] nbd: Defer request transmission to a workqueue——把发送从 IO 路径挪到工作队列"
        time: "11-17 05:48"
      - link: "https://lore.kernel.org/linux-fsdevel/<20261116224316.11237-10-ismael@iodev.co.uk>/"
        text: "[PATCH 0/8] btrfs: assemble a multi-device root filesystem without an initrd"
        time: "11-17 06:43"
      - link: "https://lore.kernel.org/linux-pci/<9ed2d8fb-fad5-44b3-82a2-0021edb405f4@gmail.com>/"
        text: "[PATCH] PCI/portdrv: Do not advertise DPC on ports without an AER capability"
        time: "11-17 05:39"
      - link: "https://lore.kernel.org/linux-security-module/<avtbdRYtBl3fsXBF@kernel.org>/"
        text: "[PATCH v13 0/7] KEYS: Replace assoc_array with rhashtable——密钥环查找结构换新，已到 v13"
        time: "11-17 03:37"

  - type: more
    title: "更多动态 · mm / DRM / 调度"
    items:
      - link: "https://lore.kernel.org/dri-devel/<20261116-drm-reset-state-flag-v11-0-378b3f7bef32@kernel.org>/"
        text: "[PATCH v11 0/9] drm: Add DRM_MODE_ATOMIC_RESET flag——状态重置 UAPI 的第 11 版"
        time: "11-16 18:17"
      - link: "https://lore.kernel.org/linux-mm/<20261116210127.3837898-1-riel@surriel.com>/"
        text: "[PATCH v5 0/8] mm/gup: walk and batch whole PTE tables in slow GUP"
        time: "11-17 05:01"
      - link: "https://lore.kernel.org/linux-mm/<20261116-damon-sz-ops-b4-v1-0-1cffe7227e6d@uber.com>/"
        text: "[PATCH 0/6] mm/damon: add sz_ops_filter_passed_last DAMOS stat——给过滤效果一个可观测指标"
        time: "11-17 03:10"
      - link: "https://lore.kernel.org/netdev/<avsymRBSulVZfouF@google.com>/"
        text: "[PATCH 0/8] userns: per-namespace capability bounding set——作者将拆出 netns loopback 部分做 V2"
        time: "11-17 00:43"
      - link: "https://lore.kernel.org/lkml/<CANDhNCrsMh-7njT9HhiSf2nhPNCzyEOf6PmzfGw45m0wBTXVcg@mail.gmail.com>/"
        text: "[RFC PATCH v1 0/8] sched/proxy: fixes for proxy execution, with selftests"
        time: "11-17 04:27"
      - link: "https://lore.kernel.org/linux-fsdevel/<cover.1794844686.git.wen.yang@linux.dev>/"
        text: "[RFC PATCH v2 0/6] sysctl: replace overloaded extra pointers with typed bounds and core stride"
        time: "11-17 00:07"

  - type: divider
    label: "📌 机制雷达：今天值得记住的 4 条"
    kind: primary
  - type: toc
    items:
      - label: 规范与现实的先后顺序
        text: 内核 API 先存在、后描述；spec 只能对齐现状并被工具消费，不能反过来约束设计 · <a href="https://lore.kernel.org/linux-mm/<CAHk-=wg-5cWvYgmnE2WH4yys8tB5AwwRQU6kW0r5VoRYBLT7TA@mail.gmail.com>/">原文</a>
      - label: 默认值也是架构决策
        text: workqueue 从 per-CPU 翻到 unbound，能力一个没变，但调度器、功耗与隔离的可用空间都变了——改默认值的补丁要按机制补丁对待
      - label: 内存压缩的生态位
        text: memcomp 与 zram/zswap 互斥、基于 6.12 的 POC；先证明「为什么值得做」，再谈代码结构——评审顺序就是这样
      - label: 校验点前移
        text: UVC 把包头检查从各消费者收敛到入口；和 d_real() 可失败、vblank 单一析构点同一种工程取向——把分散的隐性约定收成一个显式检查点

  - type: divider
    label: "📖 本期概念速查"
    kind: primary
  - type: toc
    items:
      - label: workqueue / WQ_UNBOUND / WQ_PERCPU
        text: 内核的延迟工作执行框架；per-CPU 版本绑定 CPU，unbound 版本交给调度器按软亲和性安排——本次改动把默认值翻到后者
      - label: memcomp / zsmalloc
        text: memcomp 是本 RFC 提的内存内压缩回收机制；zsmalloc 是内核现有的压缩页存储分配器，被 memcomp 复用
      - label: VP 拼接（VOP2）
        text: 把两个显示控制器 video port 分别输出屏幕左右半，合起来突破单 VP 的 4096 像素宽度上限
      - label: vblank 事件归属
        text: DRM 原子提交里「谁负责释放 vblank 事件」的规则；本系列统一为 crtc_state 析构时释放未消费的事件
      - label: WFET
        text: arm64 的「带超时等待事件」指令，让自旋等待可以低功耗地等到超时，而不是一直忙转
      - label: v4l2 async notifier
        text: V4L2 里等待子设备（sensor、桥）异步就绪并完成绑定的机制；本例用它把前端 HDMI 桥接到接收器

  - type: closing
    tagline: "如果对你有用，点个赞，或转给需要的朋友。"
    source: "数据来源：lore.kernel.org（全内核 13 列表）· 北京时间"
---
