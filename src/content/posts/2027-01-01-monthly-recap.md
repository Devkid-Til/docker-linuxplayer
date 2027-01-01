---
title: "12 月内核月报：v7.5 窗口收割六组系列，相机与显示链路密集上游化"
date: "2027-01-01"
desc: "2026 年 12 月内核社区：v7.5 合并窗口收走六组系列——MGLRU-FG、readdir 内核缓冲、dcache 引用计数、Rust 三子树、io_uring nowait、KVM；Arm 官方 ISP、高通 AV1 硬编码器、联发科解码加固、HDMI 2.1 FRL 同月密集送审；12 板块日均 2121.5，与上月基本持平。"
column: "monthly"
tags: ["月度盘点", "趋势观察", "数据指标"]
blocks:
  - type: hook
    text: >-
      12 月的主题是「收割」：v7.5 合并窗口 12-23 开闸，当月就有六组系列落地 mainline——
      内存的 MGLRU-FG、文件系统的 readdir 与 dcache、Rust 三个子树、io_uring nowait、KVM 大 PR。
      同时在评审队列里，相机链路与 HDMI 2.1 显示升级密集送审，为 7.6 窗口排好了队。

  - type: image
    src: "http://kernelplayer.oss-cn-beijing.aliyuncs.com/kernel-blog/2027-01-01/cover.png"
    alt: "封面 · 2026 年 12 月内核月报"

  - type: divider
    label: "📈 本月概览"
    kind: primary
  - type: toc
    items:
      - label: 合入
        text: 六组系列当月进 mainline：MGLRU-FG、readdir、dcache、Rust 三子树、io_uring nowait tty、KVM
      - label: 主题
        text: 相机与视频链路上游化爆发、HDMI 2.1 显示代际升级、拆锁与延迟卫生、内存分层三线、Rust 按窗口交付
      - label: 热度
        text: 12 板块日均 2121.5 帖，与 11 月（2078.6）基本持平；rt +28.7%、LSM −24.3% 两处过 ±15%

  - type: divider
    label: "🚂 发布列车：当月进 mainline 的六组"
    kind: primary
  - type: more
    title: "六组系列，按进入顺序"
    items:
      - text: "io_uring nowait 清扫之 tty 组（ccfdf853afec 等三个提交，12-14）——让 tty 的 fd 操作不再阻塞调用方"
      - text: "readdir 改从内核缓冲拷贝目录项（8f2877c176c8，经 vfs-7.5-rc1.readdir，12-20）"
      - text: "MGLRU-FG：给 LRU 加频率引导的晋升维度（cfd4c94362f0，随 mm-7.5-rc1 pull，12-22）"
      - text: "Rust 三个子树同日进入：xarray 与 timekeeping（rust-7.5 pull 68498c53377c）、DRM Rust（经 drm-next-2026-12-21），12-22；rust-i2c 12-24 另行进入"
      - text: "KVM 合并窗口主体 PR（fb988904e279，12-23）"
      - text: "dcache 引用计数原子化扩展（merge c4036a98a2f8 与 tag cbfa59f47d1c，12-29）——高并发路径查找的计数器瓶颈改造"

  - type: paragraph
    text: >-
      另一个兑现信号：11 月底在 linux-next 排队的 11 个系列，本月有 8 个随窗口进入 mainline
      （procfs→kernfs、Mira220 sensor、Rust PCI SR-IOV、sb_rdonly 语义统一、workqueue 默认
      unbound、NVIDIA Rust VFIO、__must_init kobj、QUIC 首批）；Squashfs、DAMON、PCI Live
      Update 三个未到。判断「什么时候落地」的可靠信号是排队位置，不是讨论热度——已在维护者树
      里的系列兑现率显著更高。

  - type: divider
    label: "🔥 在评重点：按主题归组"
    kind: section

  - type: toc
    items:
      - label: 相机与视频链路
        text: "Arm Mali-C720 ISP v2（官方 ISP 上游首秀）、高通 Glymur AV1 硬件编码器（36 帖首版）、iris 解码固件容错 v1→v2（27→26 帖）、Titan 相机 NoC 互联 v3、联发科 mt8196 v11 与解码加固 34 帖、RK3568 NPU rocket v5、RK3588 hantro 自愈 v4、V4L2 mode-list sensor 骨架（ov2740 首个迁移）、sensor/VCM 电源核心化、设备缺席可 probe、rkcif 检测 MIPI 丢行并重启采集"
      - label: 显示
        text: "HDMI 2.1 FRL 27 帖（48G 从 DRM 核心层到 RK3588 一次打通）、msm/dp DSC 双模式 v2、面板朝向 16 帖收口、intel-display.ko 拆分（i915/xe 共用显示代码独立成模块）、drm/imagination VM bind v2（修 UAF、单一 bind 路径）"
      - label: 锁与延迟卫生
        text: "block 层 52 帖锁上下文注解、pipe 83 帖清持锁睡眠、exec 大锁拆解（锁里睡觉的活搬出去）、do_wait 换 per-process wait_lock、maple_tree 45 帖大修（129 帖计划第一块）"
      - label: 内存管理
        text: "swap 虚拟槽位 v7（虚拟层 + 可插拔后端）、Private NUMA nodes v7（HBM/加速器内存三态化）、sheaves 回归报告与主线三个修复"
      - label: 安全与容器
        text: "TPMKey 内嵌策略（trusted key 解锁磁盘的标准化）、runfd 月内 v10→v12 并改名 Staged PID 1 execution、Landlock TSYNC 随窗口合入、可变域 RFC v1、lockdown v5、mseal v3"
      - label: 其他
        text: "PREEMPT_RT 进 MIPS v2（33 帖，最坏延迟 12ms→115µs）、Kexec HandOver v1→v2、块设备 SEEK_DATA/SEEK_HOLE 下沉、USB-C altmode v2（35 帖）"

  - type: divider
    label: "📊 板块热度"
    kind: section
  - type: image
    src: "http://kernelplayer.oss-cn-beijing.aliyuncs.com/kernel-blog/2027-01-01/month-heat.png"
    alt: "板块热度图 · 2026-12"
  - type: paragraph
    text: >-
      12 月 12 板块累计 57,281 帖：net 17958 · DRM 10647 · mm 8948 · fs 4531 ·
      media 3946 · PCI 3224 · LSM 1937 · rt 1751 · block 1733 · Rust 1713 · arch 888 ·
      virtio 5。日均 2121.5，与 11 月（2078.6）基本持平（+2.1%）。

  - type: divider
    label: "📈 环比与归因"
    kind: section
  - type: toc
    items:
      - label: rt +28.7%
        text: "SCHED_DEADLINE 带宽账本 v16（58 帖修 42 处错账）、PREEMPT_RT 进 MIPS v2（33 帖）、stmmac 安全 IRQ 修复月内 v9→v11 三连——两个大系列加一条高频修复线同月到访"
      - label: LSM −24.3%
        text: "高基数效应：11 月 userland 容器 v7→v8 连续评审把基线推高（11-11 单日 245、11-16 单日 213），12 月同列表没有同级持续线程，runfd 三连与 TPMKey 量级更小；圣诞周低谷进一步拖低日均"
      - label: DRM +14.3%
        text: "合并窗口 DRM 大系列密集：HDMI FRL 27 帖、CPR3 70 帖、intel-display 拆分、DSC、panel-orientation、Titan 同月到访，叠加 drm-fixes 常规流量"
      - label: virtio +29.6%
        text: "日均 0.14→0.19、月累计 4→5 封——绝对量太小，如实标注为计数噪音"

  - type: divider
    label: "🔬 三条值得单看的线"
    kind: section

  - type: highlight
    title: "lean-virtio：用 Lean 4 定理证明器写的 VIRTIO 可执行规范"
    meta: "〔12-09〕· Google keiichiw"
    points:
      - label: 定位
        text: "VIRTIO 1.4 的规范文本被写成可执行、可证明的对象——实现方拿它对照行为，而不是只读散文式标准。"
      - label: 意义
        text: "虚拟化接口的一致性验证多了一条形式化路径；对多实现共存的协议，可执行规范比评审意见更硬。本月 virtio 全月仅 5 封邮件，这一条线就占了大头——低频不等于没料。"
    relevance: "做虚拟化或协议实现时，「规范可执行化」是值得借鉴的方向。"
    link: "https://lore.kernel.org/virtio-dev/<20261209164510.4145983-1-keiichiw@google.com>/"

  - type: highlight
    title: "PREEMPT_RT 进 MIPS 与 stmmac 修复链：线程化中断范式继续推广"
    meta: "〔12-24〕· PREEMPT_RT 进 MIPS v2（33 帖）"
    points:
      - label: 定位
        text: "MIPS 架构获得实时补丁支持 v2：pinctrl ingenic 中断寄存器改 raw spinlock、ath25 AHB 错误中断标 IRQF_NO_THREAD——最坏延迟从 12ms 压到 115µs。"
      - label: 意义
        text: "RT 的「中断线程化」范式持续向新架构与新驱动推广；同期 stmmac 专用安全 IRQ 修复从 v9 到 v11 月内闭环，自动化评审机器人逐版出意见、作者按版对账——修复流程与 AI 评审的协作形态已经成熟。"
    relevance: "做实时系统或中断驱动时，这两条线是现成的对照样本。"
    link: "https://lore.kernel.org/linux-rt-devel/<20261224-rt-mips-preempt-rt-v2-0-be8ce9341ef3@bootlin.com>/"

  - type: highlight
    title: "Kexec HandOver 加固：内核在线更新走向可运维"
    meta: "〔12-24 → 12-30〕· KHO v1（7 帖）→ v2（4 帖）"
    points:
      - label: 定位
        text: "Kexec HandOver（内核在线更新时把状态交接给新内核）一周内 v1 到 v2：vmalloc 恢复页记账、失败释放、bootmem 校验、KASLR 槽位选择前验证。"
      - label: 意义
        text: "在线更新从「能换内核」走向「换得可靠」——加固内容全在失败路径与校验上，这是基础设施走向生产的典型形态。"
    relevance: "设备在线升级场景（车载、工业）对这类能力的依赖在加深。"
    link: "https://lore.kernel.org/linux-arch/<20261230173756.3150552-1-tatashin@kernel.org>/"

  - type: divider
    label: "📈 趋势观察"
    kind: section

  - type: highlight
    title: "「把重活挪出前台」：锁与延迟卫生的集中施工"
    points:
      - label: 证据
        text: "同月六组大系列同一主题：exec 大锁拆解、pipe 83 帖锁卫生、readdir 改内核缓冲、do_wait 换 per-process wait_lock、dcache 引用计数原子化、ttm/xe 高阶回收挪出前台。"
      - label: 含义
        text: "其中 readdir 与 dcache 两组当月合入——基础设施级的「拆锁、缩短临界区、后台化重活」兑现率最高；这类改动没有新功能可宣传，但直接决定长尾延迟与大核数扩展性。"
    relevance: "下月看 pipe 与 exec 两组能否跟进合入。"

  - type: highlight
    title: "相机与视频链路上游化密集爆发"
    points:
      - label: 证据
        text: "采集（CAMSS SOF v5、rkcif 丢行重启）→ ISP（Arm Mali-C720）→ 处理（多上下文操作 v3、sensor/VCM 电源核心化、缺席可 probe）→ 编解码（Glymur AV1E、iris 修复、MTK mt8196 v11 与加固、RK3588 hantro 自愈）——四段在同月同时松动。"
      - label: 含义
        text: "且厂商官方下场是主角（Arm、Qualcomm、MediaTek 均为官方邮箱），说明这是平台级上游战略而非个人试水；V4L2 核心层同时「收共性」（mode-list 骨架、电源、容错），厂商驱动与框架形成配套。"
    relevance: "对嵌入式影像链路，这是近年上游化密度最高的一个月。"

  - type: highlight
    title: "内存管理的三条分层线"
    points:
      - label: 证据
        text: "MGLRU-FG（按访问频率晋升）当月合入；swap 虚拟槽位 v7（按层级组织交换空间）继续评审；Private NUMA v7（HBM/加速器内存按归属隔离）继续评审；sheaves 合入后出现回归报告，主线月内落地三个修复。"
      - label: 含义
        text: "三条线对应「内存不再均质」：热 folio 按频率、交换空间按层级、新型内存按归属——AI 负载的内存形态正在改写 mm 的基本假设。"
    relevance: "swap 与 Private NUMA 的控制面之争（要不要暴露大小、谁来管）是下月看点。"

  - type: highlight
    title: "Rust 进入「按窗口交付」节奏"
    points:
      - label: 证据
        text: "xarray、timekeeping、DRM Rust 三个子树同日递 pull、同周随窗口进入 mainline；rust-i2c 随后单独合入；窗口内还有 rust-configfs、vfio PCI 抽象、net: phy 等多线并进。"
      - label: 含义
        text: "Rust 不再是「要不要进」的问题，而是和任何子系统一样按窗口排期交付——本月是第一次多子树同窗口批量落地，合入节奏已经可预测。"
    relevance: "上月排队的 Rust PCI SR-IOV 与 NVIDIA Rust VFIO override 本月也已兑现（见发布列车一节）。"

  - type: highlight
    title: "发布列车：排队位置比讨论热度更可靠"
    points:
      - label: 证据
        text: "11 月全程 7.4-rc，头条零合入、11 条在 next 排队；12 月窗口开闸后，排队名单 8/11 兑现，另有六组当月首发的系列当月落地（io_uring nowait、readdir、MGLRU-FG、Rust 三子树、KVM、dcache）。"
      - label: 含义
        text: "合并窗口对「已在维护者树排队」的系列兑现率高，对窗口内才首发的系列兑现率天然低——12 月中下旬送审的 HDMI FRL、pipe、mode-list、Glymur 等，目的地是 7.6。"
    relevance: "Squashfs、DAMON、PCI Live Update 三个未兑现者，值得下月追踪是否补票。"

  - type: divider
    label: "📰 与你方向的交叉点"
    kind: section
  - type: toc
    items:
      - label: rkcif 丢行重启
        text: "MIPI 丢行可检测、可重启采集——做 MIPI 相机链路的人值得逐条读，作者主动标注未测试平台是评审该要数据的地方"
      - label: V4L2 mode-list 骨架
        text: "sensor 驱动从硬编码走向数据驱动，ov2740 首个迁移；写新 sensor 驱动前先对齐这个框架"
      - label: 缺席可 probe
        text: "「一颗 camera 缺席 = 整机不可用」改成「缺席可观测、可局部降级」，与 GMSL2 车载失效模型对齐"
      - label: hantro 自愈 v4
        text: "RK3588 编码核超时与 AV1 报错的自复位流程，是 VPU 健壮性的对照实现"
      - label: HDMI 2.1 FRL
        text: "27 帖从核心层到 RK3588 一次打通 48G；虽然等 7.6，显示输出规格升级的路径已经清楚"
      - label: Mali-C720 ISP
        text: "Arm 官方 ISP 上游路径的第一版，ISP 这个最难啃的环节有了参照系"

  - type: closing
    tagline: "如果对你有用，点个赞，或转给需要的朋友。"
    source: "数据来源：lore.kernel.org（全内核 13 列表）· 北京时间"
---
