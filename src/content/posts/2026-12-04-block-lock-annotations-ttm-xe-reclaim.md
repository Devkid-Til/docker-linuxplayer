---
title: "块层 52 帖补锁上下文注解；GPU 显存把高阶回收挪出前台——v5→v6 同日两版"
date: "2026-12-04"
desc: "12-04 雷达：block 子系统 52 帖加 lock context 注解，让 lockdep 能机器校验持锁；drm/ttm + xe 把高阶内存回收从应用路径挪走，v5→v6 同日连发；sched/deadline 带宽记账到 v14；device trust v5、xswap 二到四期同场。"
column: "daily"
tags: ["block", "mm", "DRM", "media", "PCI", "sched"]
blocks:
  - type: hook
    text: >-
      今天是个大日子：全板块合计近 <strong>3000 帖</strong>。两条主线——块层补
      <strong>52 帖</strong>的锁上下文注解（让 lockdep 能机器校验持锁），GPU 显存侧
      ttm/xe 把<strong>高阶内存回收</strong>从应用线程的前台路径挪走，v5 早上发、v6 晚上到。
      sched/deadline 的带宽记账磨到第 14 版。

  - type: image
    src: "http://kernelplayer.oss-cn-beijing.aliyuncs.com/kernel-blog/2026-12-04/cover.png"
    alt: "封面 · 12月04日 · 块层锁注解与显存回收改造"

  - type: divider
    label: "📊 板块活跃度"
    kind: section
  - type: image
    src: "http://kernelplayer.oss-cn-beijing.aliyuncs.com/kernel-blog/2026-12-04/board-heat.png"
    alt: "板块活跃度条形图 · 12-04 近 24h"
  - type: paragraph
    text: >-
      近 24h 各板块真实计数：net 814 · mm 591 · DRM 535 · PCI 212 · media 181 ·
      fs 180 · block 142 · Rust 111 · rt 70 · LSM 44 · arch 37 · virtio 0（合计 2917）。
      合并窗口期的典型高峰：net/mm/DRM 三线都在 500 以上，block 142 里那套 52 帖的
      锁注解系列占了大头。

  - type: divider
    label: "🎬 今日导读"
    kind: primary
  - type: toc
    items:
      - label: 头条
        text: block 52 帖锁上下文注解——把持锁约定变成机器可查
      - label: 头条
        text: ttm/xe 高阶回收挪出前台——v5→v6 同日两版
      - label: 板块
        text: deadline v14、device trust v5、xswap 二至四期、CAMSS 硬件 SOF v4
      - label: 机制
        text: 锁约定的机器验证、前台延迟的来源、AI 报告修复的常态化
      - label: 速查
        text: lockdep、BO、高阶回收、SOF 时间戳、device trust

  - type: divider
    label: "💡 今日头条"
    kind: primary

  - type: headline
    title: "block 层补 52 帖锁上下文注解：持锁约定从口头变成机器可查"
    meta: "〔12-03 10:00 北京〕· [PATCH 00/52] block: Add lock context annotations · Bart Van Assche"
    points:
      - label: 现状
        text: 块层内部的持锁约定大量靠注释和评审人记忆——哪个函数必须在持锁状态下调用、哪个锁保护哪个字段，静态检查工具无从知晓。
      - label: 痛点
        text: 约定只在人脑里，就会在重构中悄悄破坏；块层是存储栈的咽喉，持锁错误的代价是数据损坏级别的。
      - label: 方案
        text: 52 帖系统地补上 lock context 注解（lockdep 能识别的断言/标注），把「这里必须持锁」这类约定写进代码本身。
      - label: 意义
        text: lockdep 从此能在运行时校验这些约定——锁错在测试阶段爆炸，而不是在客户现场以数据损坏的形式爆炸。
    verdict: 基础设施级的大扫除：不引入新功能，但把整个块层的锁正确性从「靠人盯」升级成「靠机器盯」。
    link: "https://lore.kernel.org/linux-block/<cover.1796261587.git.bvanassche@acm.org>/"

  - type: headline
    title: "ttm/xe 把高阶回收挪出前台：分配显存不再让应用线程干重活，同日 v5→v6"
    meta: "〔12-04 04:24 北京〕· [PATCH v6 00/35] drm/ttm, drm/xe: Avoid foreground high-order reclaim and defragment sub-optimally backed BOs · Intel"
    points:
      - label: 现状
        text: GPU 分配显存对象（BO）时若内存不足，当前执行分配的应用线程会被拉去做高阶内存回收——应用的渲染/计算线程卡在回收上。
      - label: 痛点
        text: 前台回收的代价直接体现在帧率卡顿上：游戏/AI 推理线程为别人的内存压力买单。
      - label: 方案
        text: 35 帖让 ttm（DRM 的显存管理器）和 xe 驱动避免前台高阶回收，并对「存放位置不理想」的 BO 做后台碎片整理——回收挪到不挡路的地方。
      - label: 节奏
        text: v5（12-03 07:33 北京，36 帖）与 v6（12-04 04:24 北京，35 帖）同日连发——评审反馈在被逐小时吸收。
      - label: 意义
        text: 对游戏本/AI PC 这类显存紧张场景是实打实的流畅度修复；对内核是「延迟归属」的正确化。
    verdict: 内存管理的经典主题换了新战场：把昂贵操作从请求路径上挪走——这思路在显存、页缓存、网络缓冲里通用。
    link: "https://lore.kernel.org/dri-devel/<20261203202352.4153159-1-matthew.brost@intel.com>/"

  - type: divider
    label: "📰 sched / PCI / mm"
    kind: section

  - type: highlight
    title: "★ sched/deadline 带宽记账到 v14：39 帖，这个系列已经磨了整整两周"
    meta: "〔12-03 22:59 北京〕· [PATCH v14 00/39] sched/deadline: bandwidth accounting fixes and selftests · Mathieu Desnoyers"
    points:
      - label: 脉络
        text: 从 11 月底的 v11/v12 到现在 v14，这个实时调度带宽记账系列每周都在推进——43 帖收敛到 39 帖，自测始终齐备。
      - label: 意义
        text: 版本数上天但补丁数下降，是典型的「评审驱动的收敛」——每版都在回应具体评审意见。
    relevance: "和你相关：实时任务的带宽记账错不得——机器人/车载的控制环路都靠它吃饭。"
    link: "https://lore.kernel.org/linux-rt-devel/<cover.1796296313.git.mathieu.desnoyers@efficios.com>/"

  - type: highlight
    title: "★ device trust v5：33 帖，「绑定前先授权」继续打磨"
    meta: "〔12-03 20:04 北京〕· [PATCH v5 00/33] driver core: Authorize device trust before driver binding · NVIDIA"
    points:
      - label: 脉络
        text: 上月底的 v4（33 帖、把 USB 拉进框架）之后一周出 v5——PCI/USB 设备的绑定前授权框架持续迭代。
      - label: 意义
        text: 第五版仍保持 33 帖规模，说明框架形态已定、在磨细节；离合入更近一步。
    relevance: "和你相关：做安全敏感设备（车载相机、工业采集卡）时，这个框架决定了不可信外设的接入边界。"
    link: "https://lore.kernel.org/linux-pci/<20261203-device-trust-core-v5-0-485cc6eddd46@nvidia.com>/"

  - type: highlight
    title: "★ xswap 推进到二至四期：32 帖，可扩展 swap 设备继续铺开"
    meta: "〔12-04 02:13 北京〕· [PATCH v2 00/32] mm, swap: extendable swap devices (xswap phases II-IV)"
    points:
      - label: 定位
        text: xswap（可扩展 swap 设备）一期解决动态扩容，这次 32 帖把二、三、四期一起端出来——系列从「证明可行」进入「功能铺开」阶段。
      - label: 意义
        text: swap 容量管理从静态分区走向运行时可扩，对内存紧张设备（嵌入式、容器高密度部署）有直接价值。
    relevance: "和你相关：相机设备的多路高分辨率场景，swap 弹性是 OOM 防线的一部分。"
    link: "https://lore.kernel.org/linux-mm/<20261203181319.901844-1-baoquan.he@linux.dev>/"

  - type: divider
    label: "📰 media"
    kind: section

  - type: highlight
    title: "★ CAMSS 硬件 SOF 时间戳到 v4：帧时间戳从软件打点换成硬件打点"
    meta: "〔12-04 00:53 北京〕· [PATCH v4 00/14] media: qcom: camss: Report the hardware SOF timestamp · Qualcomm"
    points:
      - label: 定位
        text: 帧的 SOF（Start of Frame）时间戳过去由驱动在软中断里打点，有调度抖动；v4 改为上报硬件直接产生的时间戳。
      - label: 意义
        text: 多摄同步、传感器融合（IMU 对齐）都吃时间戳精度——硬件打点是毫秒级抖动的正解。
    relevance: "和你相关：做多摄同步或 VIO 时，这条链路的时间戳精度直接决定对齐质量。"
    link: "https://lore.kernel.org/linux-media/<20261203-camss-hw-ts-v4-0-c271022b4b0d@oss.qualcomm.com>/"

  - type: highlight
    title: "★ i2c 子系统一次收 10 帖修复：全部由 Sashiko 报告的 Critical/High 问题"
    meta: "〔12-04 02:32 北京〕· [PATCH 00/10] i2c: Fix Critical and High issues reported by Sashiko"
    points:
      - label: 定位
        text: i2c 核心与控制器的 10 处 Critical/High 级问题修复，报告者全部是 AI 审查机器人 Sashiko，修复由维护者（lee@kernel.org）整理发出。
      - label: 意义
        text: 「AI 报告 → 人修复」已经是正式流水线：机器扫描找隐患，维护者确认后批量修——子系统维护的新分工。
    relevance: "和你相关：自己写 i2c 驱动时，这 10 处就是现成的反面教材清单。"
    link: "https://lore.kernel.org/linux-media/<20261203183214.1939736-1-lee@kernel.org>/"

  - type: more
    title: "更多动态"
    items:
      - link: "https://lore.kernel.org/linux-mm/<37c0d76f-7fc4-4244-9fca-bc55d2b5cc88@kernel.org>/"
        text: "Re: [PATCH 00/21] mm/hugetlb: various fixes (2)（大页修复第二批，评审进行中）"
        time: "12-03 16:09"
      - link: "https://lore.kernel.org/linux-pci/<20261203-topics-ahmtib01-ras_ffh_arm_internal_review-v8-0-157aac88560b@arm.com>/"
        text: "[PATCH v8 00/22] ACPI: APEI: share GHES CPER helpers and add DT FFH provider（RAS 错误上报，Arm）"
        time: "12-03 21:40"
      - link: "https://lore.kernel.org/linux-media/<20261203141258.37538-1-ahmetbilalyazicioglu@gmail.com>/"
        text: "[PATCH] media: rtl28xxu: require both TDA18272 ID bytes when probing（USB 电视棒探测收紧）"
        time: "12-03 22:13"
      - link: "https://lore.kernel.org/linux-media/<179629814789.16896.15718250883599448511@gmail.com>/"
        text: "[PATCH] media: raspberrypi: cfe: guard against empty dma_queue when scheduling（树莓派 CFE 空队列防护）"
        time: "12-03 19:42"
      - link: "https://lore.kernel.org/linux-media/<20261203085319.2392838-1-shunsheng1218@gmail.com>/"
        text: "[PATCH] media: renesas: rzv2h-ivc: stop interrupt before disabling clocks on suspend（挂起顺序修正）"
        time: "12-03 16:53"
      - link: "https://lore.kernel.org/linux-media/<20261202-kbug-l1928-v1-1-29f5428e8cd4@illinois.edu>/"
        text: "[PATCH] media: stm32: csi: add missing SBGGR 10/12/14 bit formats（STM32 CSI 补 Bayer 高位格式）"
        time: "12-03 14:58"

  - type: divider
    label: "📌 机制雷达：今天值得记住的 3 条"
    kind: primary
  - type: toc
    items:
      - label: 锁约定的机器验证化
        text: block 52 帖注解的本质是把「持锁约定」从文档/口头搬进代码——lockdep 可校验的约定才是真约定
      - label: 前台延迟的归属
        text: ttm/xe 把高阶回收挪出分配路径——「昂贵操作不该由请求线程买单」是内核延迟工程的通用原则
      - label: AI 报告修复常态化
        text: i2c 的 10 帖全部来自 Sashiko 报告——「AI 扫描 + 人确认修复」已是子系统维护的正式一环

  - type: divider
    label: "📖 本期概念速查"
    kind: primary
  - type: toc
    items:
      - label: lockdep
        text: "内核的运行时锁正确性校验器；本系列把块层的持锁约定注解进去，让 lockdep 能检查"
      - label: BO
        text: "Buffer Object，DRM/GPU 的显存对象；分配、迁移、回收都由 ttm 管理"
      - label: 高阶回收
        text: "内存不足时为凑出连续大块而做的回收/整理；耗时高，不应发生在应用请求路径上"
      - label: SOF 时间戳
        text: "帧开始时刻的时间戳；硬件打点消除了软中断调度带来的抖动，多摄同步依赖它"
      - label: device trust
        text: "驱动绑定前先判定设备可信度的框架；v5 已把 PCI 和 USB 都纳入统一授权"

  - type: closing
    tagline: "如果对你有用，点个赞，或转给需要的朋友。"
    source: "数据来源：lore.kernel.org（全内核 13 列表）· 北京时间"
---
