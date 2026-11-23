---
title: "内核原生 QUIC 磨到 v19：15 帖基础设施再冲 net-next；一套 DWARF 回溯器通吃 x86/arm64/riscv"
date: "2026-11-24"
desc: "11-24 雷达：QUIC 基础设施 v19 携 15 帖再冲 net-next，内核原生协议栈从 socket 到拥塞控制一次配齐；Minimal DWARF CFI 回溯器 RFC 一栈通吃 x86/arm64/riscv，.eh_frame 构建期压缩进内核；Laurent Pinchart 给复杂相机立 API 规矩；PCI/TSM 让机密计算 guest 自己验证并接纳设备。"
column: "daily"
tags: ["net", "arch", "media", "mm", "PCI", "DRM", "Rust", "fs", "LSM", "block", "driver-core"]
blocks:
  - type: hook
    text: >-
      今天两条都是「基础设施级」硬菜：<strong>内核原生 QUIC 协议栈磨到 v19</strong>（15 帖，从 socket 到拥塞控制一次配齐），和 <strong>一套 Minimal DWARF CFI 回溯器通吃 x86/arm64/riscv 三架构</strong>——外加 Laurent Pinchart 给复杂相机立 API 规矩，做 camera 的必读。
  - type: image
    src: "http://kernelplayer.oss-cn-beijing.aliyuncs.com/kernel-blog/2026-11-24/cover.png"
    alt: "封面 · 11月24日 · 内核原生 QUIC v19 与三架构 DWARF 回溯器"
  - type: divider
    label: "🎬 今日导读"
    kind: primary
  - type: toc
    items:
      - label: 头条
        text: "QUIC 基础设施 v19 再冲 net-next；Minimal DWARF CFI 回溯器 RFC 统一三架构栈回溯"
      - label: media
        text: "Laurent 给复杂相机立 API 文档规矩；camss 上报硬件 SOF 时间戳；maxim-serdes 修格式与状态处理"
      - label: mm
        text: "MGLRU 频率引导晋升 v6 十八帖；GUP 慢路径整表批量；swap 设备分配引入优先级队列"
      - label: PCI/net
        text: "PCI/TSM guest 自管机密设备；TPH 到 v22；Netfilter 十五帖更新；FDB 上报请求者 port ID"
      - label: fs/LSM/block
        text: "I_DIRTY 状态修复十三帖；Kernel Assurance Plane 新 LSM 框架；NVMe FDP 写流按 cgroup 放置"
  - type: divider
    label: "💡 今日头条"
    kind: primary
  - type: headline
    title: "内核原生 QUIC 磨到 v19：15 帖基础设施再冲 net-next"
    meta: "〔11-23 08:30 北京〕· [PATCH net-next v19 00/15] net: introduce QUIC infrastructure and core subcomponents"
    points:
      - label: 现状
        text: "QUIC（HTTP/3 的底座协议，跑在 UDP 之上、内置加密）目前在 Linux 上全靠用户态库实现——每个应用自己带一份协议栈，内核网络栈对它完全无感。"
      - label: 痛点
        text: "用户态实现各搞一套：拥塞控制、定时器、包解析重复建设；内核的 GSO/GRO、zerocopy、socket 生态一点忙帮不上，高性能场景（CDN、运营商网关）尤其想要内核态选项。"
      - label: 方案
        text: "15 帖把 QUIC 核心子系统搬进内核：内核与用户态头文件、stream 管理、连接 ID 管理、路径管理、拥塞控制、包号空间、密钥推导与安装、加解密、定时器管理、包构建与解析底座——v19 已是第十九轮完整打磨。"
      - label: 为什么
        text: "走「内核做传输底座、用户态保留握手与策略」的分工：TLS 握手留在用户态（复用现有库），内核管包收发、拥塞控制与定时器——与内核 TLS（kTLS）的切法同一思路。"
      - label: 效益
        text: "内核网络栈第一次有原生 QUIC 骨架：socket 接口、拥塞控制可插拔、与现有网卡卸载生态对齐的落点都有了。"
      - label: 下一步
        text: "v19 继续征求 review；与 SMB（quic 化的文件共享）等内核内消费者的对接、以及 ALPN/握手边界的最终形态是后续观察点。"
    verdict: "协议栈级的新基础设施，从 v1 到 v19 磨了一年多——内核对 QUIC 的态度从「用户态自便」转向「正式立项」。"
    link: "https://lore.kernel.org/netdev/<cover.1795393690.git.lucien.xin@gmail.com>/"
  - type: headline
    title: "一套回溯器通吃三架构：Minimal DWARF CFI unwinder RFC"
    meta: "〔11-23 07:57 北京〕· [RFC PATCH v1 00/11] unwind: Minimal DWARF CFI stack unwinding for x86, arm64, and riscv"
    points:
      - label: 现状
        text: "内核栈回溯各架构各搞一套：x86 用私有的 ORC 格式（构建期 objtool 生成），arm64 靠 frame pointer，riscv 更单薄；用户态栈回溯（perf 抓调用链）则基本依赖 DWARF 完整解析，又重又难进内核。"
      - label: 痛点
        text: "私有格式意味着工具链、文档、维护全是孤岛；想在内核里做轻量的用户态栈回溯（deferred user unwind），现成选项都不合适。"
      - label: 方案
        text: "11 帖 RFC：Minimal DWARF CFI 字节码解释器（含 KUnit 测试）、构建期 .eh_frame 压缩器（minifier 把调试段的调用帧信息裁到最小）、x86/arm64/riscv 三架构的内核回溯器与 unwind_user 支持，附 perf 延迟用户态回溯自测。"
      - label: 为什么
        text: "DWARF CFI 是编译器天然产出的通用标准——直接消费它，三个架构共用一套解释器，不用再维护三种私有机制；构建期压缩解决了 .eh_frame 体积进不了内核的顾虑。"
      - label: 效益
        text: "perf 的用户态调用链采集可以不再求助于 frame pointer 或巨大的完整 DWARF 解析；三架构回溯逻辑走向统一，新架构接入有现成模板。"
      - label: 下一步
        text: "RFC v1 征求意见中；与 x86 ORC 的并存/替代关系、压缩后覆盖率损失是评审焦点。"
    verdict: "调试与观测基础设施的统一战——值得注意的暗线是它发到 rust-for-linux 列表：Rust 代码同样需要可靠的栈回溯。"
    link: "https://lore.kernel.org/rust-for-linux/<20261122235757.3456048-1-irogers@google.com>/"
  - type: divider
    label: "📊 板块活跃度"
    kind: section
  - type: image
    src: "http://kernelplayer.oss-cn-beijing.aliyuncs.com/kernel-blog/2026-11-24/board-heat.png"
    alt: "板块活跃度条形图 · 11-24 近 24h"
  - type: paragraph
    text: >-
      近 24h 各板块真实计数：net 959 · mm 472 · DRM 278 · media 208 · PCI 164 · fs 161 · block 64 · arch 64 · Rust 62 · LSM 58 · rt 40 · virtio 0。
      net 大幅领跑（QUIC v19、Netfilter、Cortina CS7542 全家桶集中到货），mm 稳居第二（MGLRU-FG 与 swap 队列两个大系列）；virtio 窗口内无新帖。
  - type: divider
    label: "📰 media 视频采集"
    kind: section
  - type: highlight
    title: "★ Laurent Pinchart 立规矩：复杂相机 API 要求成文"
    meta: "〔11-23 10:00 北京〕· [PATCH] Documentation: media: Document API requirements for complex cameras"
    points:
      - label: 定位
        text: "media 子系统文档层——「复杂相机」（带 ISP、多路 pipeline、_subdev 拓扑的相机系统，区别于简单 UVC）长期靠邮件列表口口相传的惯例约束驱动写法，没有成文的 API 要求。"
      - label: 做法
        text: "Laurent Pinchart（libcamera 核心维护者）单帖补齐这块文档空白：把复杂相机在 V4L2 API 层面必须满足的要求写成正式 Documentation。"
      - label: 效益
        text: "驱动作者第一次有官方的「验收清单」可对；review 标准从个人记忆变成公开文本，新平台 bring-up 的合规路径变短。"
    relevance: "做相机驱动/ISP 链路的直接相关——这篇文档就是以后 review 你驱动时引用的条文。"
    link: "https://lore.kernel.org/linux-media/<20261123020052.2990492-1-laurent.pinchart@ideasonboard.com>/"
  - type: highlight
    title: "★ camss 上报硬件 SOF 时间戳：帧同步有了真时钟"
    meta: "〔11-24 01:16 北京〕· [PATCH 0/6] media: qcom: camss: Report the hardware SOF timestamp"
    points:
      - label: 定位
        text: "高通 CAMSS 的 CSID（CSI-2 接收前端）层——帧起始（SOF）中断一直只有软件时间戳，多摄同步与防抖算法拿不到真硬件时刻。"
      - label: 做法
        text: "6 帖：csid-gen2 与 csid-340 两代硬件分别读出 SOF 中断时的硬件计数器，换算后作为帧元数据随 buffer 上报。"
      - label: 效益
        text: "多摄像头对齐、sensor 与 IMU 的时间对齐从「软件估算」升级为「硬件实测」——计算摄影链路的基础数据可信了。"
    relevance: "做 GMSL/MIPI 多摄同步的同款需求：时间戳必须取在离 sensor 最近的硬件点上。"
    link: "https://lore.kernel.org/linux-media/<20261123-camss-hw-ts-v1-0-7b62dda6d7a9@oss.qualcomm.com>/"
  - type: highlight
    title: "★ maxim-serdes 三帖：set_fmt 解析 V4L2_FIELD_ANY、状态处理修正"
    meta: "〔11-23 09:37 北京〕· [PATCH 0/3] media: i2c: maxim-serdes: fix format and status handling"
    points:
      - label: 定位
        text: "Maxim GMSL 串行器/解串器驱动的格式协商层——set_fmt 收到 V4L2_FIELD_ANY（调用方不指定场序）时处理不当，状态上报路径也有偏差。"
      - label: 做法
        text: "三帖：修正格式与状态处理的总纲，并在 set_fmt 里把 V4L2_FIELD_ANY 解析成驱动实际支持的场序而非原样吞掉。"
      - label: 效益
        text: "用户态按 V4L2 惯例传 FIELD_ANY 不再踩坑；serdes 链路格式协商行为与 V4L2 框架语义对齐。"
    relevance: "GMSL2 链路（MAX96717/MAX96712 家族）用户直接相关——set_fmt 语义是点亮链路时最常见的摩擦点。"
    link: "https://lore.kernel.org/linux-media/<20261122234313.327866-1-vunny.sodhi@intel.com>/"
  - type: divider
    label: "📰 DRM 显示"
    kind: section
  - type: highlight
    title: "★ Rust DMA 抽象收紧：不配好设备不准发起 DMA"
    meta: "〔11-24 04:40 北京〕· [RFC PATCH 0/3] rust: dma: require device configuration before DMA"
    points:
      - label: 定位
        text: "Rust for Linux 的 DMA 抽象层——此前创建 DMA 映射不要求设备先完成 DMA 配置（mask/coherent 设置），类型系统放过了这个顺序错误。"
      - label: 做法
        text: "3 帖 RFC：把「设备已配置 DMA」编码进类型状态，未配置的设备在编译期就拿不到发起 DMA 的接口。"
      - label: 效益
        text: "又一类驱动初始化顺序 bug 被类型系统挡在编译期——Rust 抽象的价值主张再次兑现。"
    relevance: "Rust 驱动方法论样本：用类型状态机吃掉 C 里靠注释和 review 守护的顺序约定。"
    link: "https://lore.kernel.org/dri-devel/<20261123203926.1787169-1-kernel@matt3o12.de>/"
  - type: highlight
    title: "★ Amlogic HDMI TX PHY 独立成驱动：v4 十一帖抽离 meson DRM"
    meta: "〔11-24 03:38 北京〕· [PATCH v4 00/11] phy/drm: amlogic: Extract Meson HDMI TX PHY into a dedicated driver"
    points:
      - label: 定位
        text: "Amlogic 显示链路的 PHY 层——HDMI TX PHY 代码内嵌在 meson DRM 驱动里，越过 PHY 框架的边界。"
      - label: 做法
        text: "11 帖把 HDMI TX PHY 抽成 drivers/phy 下的独立驱动，DRM 侧改为经 PHY 框架消费。"
      - label: 效益
        text: "PHY 归 PHY 框架、显示归 DRM——层次归位后，后续新 SoC 的 HDMI PHY 复用不再靠复制粘贴。"
    relevance: "display 驱动分层整理的典型样本：当驱动里长出第二套框架语义，就是该抽层的信号。"
    link: "https://lore.kernel.org/dri-devel/<20261123-meson-drm-create-hdmitx-phy-v4-0-3fb94f5534ca@aliel.fr>/"
  - type: divider
    label: "📰 mm 内存管理"
    kind: section
  - type: highlight
    title: "★ MGLRU-FG v6：用访问频率引导晋升，十八帖大改版"
    meta: "〔11-24 02:53 北京〕· [PATCH v6 00/18] mm/mglru: frequency guided promotion (MGLRU-FG) and flag cleanup"
    points:
      - label: 定位
        text: "MGLRU（多代 LRU，按「代」判断页冷热的回收器）的晋升逻辑——此前晋升只看「被访问过」，访问一次与访问一百次待遇相同。"
      - label: 做法
        text: "腾讯的 18 帖 v6：核心是 frequency guided promotion（按访问频率决定晋升力度），配套把 folio 的 LRU 引用计数做成通用 API，并让 smaps/gup/damon/khugepaged/madvise 全线改走 LRU refs 语义。"
      - label: 效益
        text: "热页识别更准，workingset 保护更有力；Andrew Morton 已在封面帖回复关注，NVIDIA 工程师逐帖 review——主线关注度拉满。"
    relevance: "MGLRU 是近年 mm 最活跃的赛道，频率信号进晋升决策是一次方向性调整。"
    link: "https://lore.kernel.org/linux-mm/<20261124-mglru-fg-v6-0-8ffea39934a6@tencent.com>/"
  - type: highlight
    title: "★ GUP 慢路径学会整表批量：v6 九帖走查整张 PTE 表"
    meta: "〔11-24 03:56 北京〕· [PATCH v6 0/9] mm/gup: walk and batch whole PTE tables in slow GUP"
    points:
      - label: 定位
        text: "get_user_pages 慢路径——逐个虚拟地址走页表、逐页取引用，大映射场景（TB 级内存的数据库、VM）开销线性放大。"
      - label: 做法
        text: "Rik van Riel 的 v6：慢 GUP 一次走查整张 PTE 表（512 项）并批量收集 folio，把每页的重复页表遍历摊掉。"
      - label: 效益
        text: "大块连续映射的 GUP 成本显著下降；与 fast GUP 的批量语义对齐，慢路径不再是性能悬崖。"
    relevance: "虚拟化与大内存应用的隐形热点——GUP 是 vfio/rdma/io_uring 共同的底层。"
    link: "https://lore.kernel.org/linux-mm/<20261123195609.4115244-1-riel@surriel.com>/"
  - type: highlight
    title: "★ swap 设备分配引入优先级队列：v5 十九帖重构"
    meta: "〔11-23 22:16 北京〕· [PATCH v5 00/19] mm/swap: introduce priority queues for swap device allocation"
    points:
      - label: 定位
        text: "swap 分配层——多 swap 设备（zswap/SSD/HDD 混合）按优先级轮选，现有链表扫描在设备多时低效且分配策略粗糙。"
      - label: 做法
        text: "19 帖 v5：把 swap 设备组织成优先级队列，分配路径按队列摘取而非扫链表。"
      - label: 效益
        text: "多设备场景的分配复杂度与策略可控性同时改善——为分层交换（快设备优先、慢设备兜底）打好底座。"
    relevance: "分层内存的大图景里，swap 侧的设备分级是与 MGLRU 并列的一块拼图。"
    link: "https://lore.kernel.org/linux-mm/<cover.1795439990.git.lianux.mm@gmail.com>/"
  - type: divider
    label: "📰 PCI 总线"
    kind: section
  - type: highlight
    title: "★ PCI/TSM v1：guest 自己验证并接纳机密设备"
    meta: "〔11-23 16:33 北京〕· [PATCH v1 00/10] PCI/TSM: Support guest TSM drivers"
    points:
      - label: 定位
        text: "机密计算（confidential computing）设备分配层——TSM（TEE Security Manager，代表 guest 度量/接纳设备的可信角色）此前只有宿主机侧驱动，guest 内的设备接纳流程缺内核支持。"
      - label: 做法
        text: "10 帖：上报每 host bridge 的活动 IDE 流、TSM 类先于设备驱动注册、guest 侧发现 CMA DOE 邮箱、vDEVICE 分配推迟到设备建立完成、接纳证据的关联锁、sysfs 锁定/解锁 guest 设备、按报告构建加密 MMIO 描述符、驱动 attach 时配置设备 DMA。"
      - label: 效益
        text: "guest 内部第一次有完整的「验证证据→锁定→接纳→配置 DMA」闭环——机密虚拟机用直通设备的安全链路补齐最后一环。Greg KH 与 Leon Romanovsky 已进帖讨论。"
    relevance: "机密计算从「能用」走向「敢用」的关键设施：设备信任链延伸到 guest 边界之内。"
    link: "https://lore.kernel.org/linux-pci/<20261123083337.2731019-1-aneesh.kumar@kernel.org>/"
  - type: highlight
    title: "★ vfio/pci TPH 到 v22：TLP 处理 hints 十三年长跑"
    meta: "〔11-23 10:36 北京〕· [PATCH v22 00/13] vfio/pci: Add PCIe TPH support"
    points:
      - label: 定位
        text: "PCIe TPH（TLP Processing Hints，给 DMA 流量打缓存局部性提示）在 vfio 直通场景的暴露——guest 拿不到 TPH 能力，跨 socket DMA 白付延迟。"
      - label: 做法
        text: "13 帖 v22：把 TPH 能力经 vfio 透给 guest，含 ST 表模式与中断向量的配套处理。"
      - label: 效益
        text: "直通设备在高核心数服务器上的 DMA 缓存命中率可控——网卡/存储直通场景的尾部延迟直接受益。"
    relevance: "v22 说明两点：需求真实（值得磨），边界复杂（能力透传与隔离的每一步都要论证）。"
    link: "https://lore.kernel.org/linux-pci/<20261123023628.7728-1-fengchengwen@huawei.com>/"
  - type: divider
    label: "📰 net 网络"
    kind: section
  - type: highlight
    title: "★ Netfilter 十五帖更新：nf_tables 与 conntrack 常规强化"
    meta: "〔11-23 21:57 北京〕· [PATCH net-next,v2 00/15] Netfilter updates for net-next"
    points:
      - label: 定位
        text: "netfilter 子系统的 net-next 合入批——Pablo Neira 按窗口惯例送来的 15 帖累积更新。"
      - label: 做法
        text: "覆盖 nf_tables 与 conntrack 的清理与功能修补（v2 为重发版）。"
      - label: 效益
        text: "窗口期常规大批量——防火墙/NFT 用户随下个内核版本接收。"
    relevance: "做网关/容器网络过滤的，跟紧 Pablo 的批次就是跟紧 netfilter 的演进节奏。"
    link: "https://lore.kernel.org/netdev/<20261123135726.3940688-1-pablo@netfilter.org>/"
  - type: highlight
    title: "★ FDB 通知带上来源：谁加的转发表项，网桥现在会上报"
    meta: "〔11-24 02:00 北京〕· [PATCH net-next 00/13] net: Report requester's port ID in FDB notifications"
    points:
      - label: 定位
        text: "网桥 FDB（二层转发表）的 netlink 通知——表项变化只报「变了什么」，不报「谁让变的」，多控制面并存时无法归因。"
      - label: 做法
        text: "13 帖：FDB 通知里带上发起者的 port ID，用户态守护进程能区分表项来自哪个控制面。"
      - label: 效益
        text: "SONiC/路由套件等多控制面环境的表项审计与冲突排查有了依据。"
    relevance: "可观测性补强：转发表的「谁动的」和「动了什么」终于同时可查。"
    link: "https://lore.kernel.org/netdev/<cover.1795447450.git.petrm@nvidia.com>/"
  - type: divider
    label: "📰 fs / LSM / block"
    kind: section
  - type: highlight
    title: "★ I_DIRTY 状态修复十三帖：脏页状态机的全面清扫"
    meta: "〔11-23 17:00 北京〕· [PATCH v3 0/13] fs: Various I_DIRTY_* state handling fixes"
    points:
      - label: 定位
        text: "VFS inode 脏状态机——I_DIRTY_* 位决定 inode 何时回写，状态错位就是数据丢失或回写风暴的温床。"
      - label: 做法
        text: "Jan Kara 的 v3 十三帖，逐一修正各文件系统与写回路径里的状态处理漏洞。"
      - label: 效益
        text: "脏状态机的边界情形被系统性收敛——这类修复的价值在于「以后不再出这类 bug」。"
    relevance: "文件系统可靠性的底层工事，做存储的都该扫一眼自己依赖的状态转换。"
    link: "https://lore.kernel.org/linux-fsdevel/<20261123085601.21199-1-jack@suse.cz>/"
  - type: highlight
    title: "★ Kernel Assurance Plane RFC v4：给内核加「保证面」"
    meta: "〔11-23 19:44 北京〕· [RFC PATCH v4 0/6] security: introduce Kernel Assurance Plane"
    points:
      - label: 定位
        text: "安全子系统框架层——现有 LSM 管「策略强制」（能不能做），不管「保证」（系统处于什么可信状态、证据在哪）。"
      - label: 做法
        text: "6 帖 RFC v4：新增 Kernel Assurance Plane LSM 与设计文档，把「保证」作为独立安全平面接入 LSM 框架，含 MAINTAINERS 条目。"
      - label: 效益
        text: "运行时完整性证据的采集与暴露有框架依托——机密计算、供应链安全审计是潜在消费方。"
    relevance: "与 PCI/TSM 同一天出现不是巧合：内核安全栈正在从「访问控制」扩向「可证明的信任」。"
    link: "https://lore.kernel.org/linux-mm/<20261123114308.8103-1-harisudhan@armoriq.io>/"
  - type: highlight
    title: "★ NVMe FDP 写流按 cgroup 放置：SSD 寿命管理进 cgroup 语义"
    meta: "〔11-23 13:15 北京〕· [RFC PATCH RESEND 0/3] block: cgroup-based and explicit write stream placement for NVMe FDP"
    points:
      - label: 定位
        text: "块层与 NVMe FDP（Flexible Data Placement，让主机告诉 SSD 把哪些写流放在一起，减少写放大）的对接——放置策略此前只能按文件/进程硬编码。"
      - label: 做法
        text: "3 帖 RFC：按 cgroup 归属决定写流放置，同时支持显式指定——cgroup 变成 SSD 放置策略的管理粒度。"
      - label: 效益
        text: "容器/多租户场景的 SSD 写放大可按租户隔离优化——云厂商的存储成本杠杆。"
    relevance: "存储 QoS 的粒度之争：从设备级、文件级，现在轮到 cgroup 级。"
    link: "https://lore.kernel.org/linux-fsdevel/<20261123051521epcms2p2445107f926f3acaa2d51c5e12abea90e@epcms2p2>/"
  - type: divider
    label: "📰 Rust / arch"
    kind: section
  - type: highlight
    title: "★ kcsan 学会抓跨 CPU 的 THIS_CPU 竞态"
    meta: "〔11-23 21:51 北京〕· [PATCH] kcsan: Detect cross-CPU races on {READ,WRITE}_ONCE_THIS_CPU()"
    points:
      - label: 定位
        text: "并发调试工具 KCSAN 的检测面——READ_ONCE_THIS_CPU/WRITE_ONCE_THIS_CPU 本意是「只在本 CPU 访问」，但别的 CPU 真来碰时此前完全不报警。"
      - label: 做法
        text: "Marco Elver（Google）让 kcsan 对这两个宏的跨 CPU 访问也建观察点，出现异地访问即报竞态。"
      - label: 效益
        text: "「以为是 per-CPU 其实不是」的隐蔽 bug 有了自动抓捕手段。"
    relevance: "per-CPU 假设是内核并发 bug 的高发区——工具补位比人肉 review 可靠。"
    link: "https://lore.kernel.org/linux-arch/<20261123135148.1146372-1-elver@google.com>/"
  - type: more
    title: "更多动态 · 新驱动与硬件"
    items:
      - link: "https://lore.kernel.org/linux-media/<20261123-b4-ccs-imx376-v1-0-2b26850a6f11@gmail.com>/"
        text: "[PATCH 0/5] Sony IMX376 借通用 MIPI CCS 驱动在 SDM660 点亮（camss 链路频率改从 subdev 查）"
        time: "11-24 04:34"
      - link: "https://lore.kernel.org/linux-media/<20261123-rockchip-jpegdec-v8-0-3316cd31b043@pengutronix.de>/"
        text: "[PATCH v8 0/4] Rockchip JPEG 解码器驱动第八轮"
        time: "11-23 23:25"
      - link: "https://lore.kernel.org/linux-media/<20261123145445.66636-1-bhavin.sharma@siliconsignals.io>/"
        text: "[PATCH 0/2] 新 sensor：os05e10 相机驱动（500 万像素级 OmniVision）"
        time: "11-23 22:55"
      - link: "https://lore.kernel.org/linux-media/<20261123110805.119610-1-hikmahgumelar@gmail.com>/"
        text: "[PATCH 0/6] msm8953 xiaomi-tissot 前后摄设备树启用"
        time: "11-23 19:08"
      - link: "https://lore.kernel.org/dri-devel/<20261123223357.535424-1-festevam@gmail.com>/"
        text: "[PATCH v2] drm/mxsfb lcdif: 修 unbind 时的 use-after-free"
        time: "11-24 06:34"
      - link: "https://lore.kernel.org/dri-devel/<20260728-tyr-irq-v2-v7-0-4e172e58e28c@collabora.com>/"
        text: "[PATCH v7 0/3] drm/tyr（Arm 新 GPU 驱动）Job IRQ 处理第七轮"
        time: "11-23 22:59"
      - link: "https://lore.kernel.org/dri-devel/<20261123-nova-nouveau-gsp-v2-0-5e8c27aa8555@redhat.com>/"
        text: "[PATCH v2 0/3] nova/nouveau：用 config 与模块参数控制 GSP 驱动绑定行为"
        time: "11-23 10:50"
      - link: "https://lore.kernel.org/linux-media/<aa951ce0fd972085a4c9fb19a3c67e36ed90dc7f.camel@collabora.com>/"
        text: "rockchip IEP2 去隔行驱动 v3 获 review 推进（RK3568/RK3588）"
        time: "11-24 05:37"
  - type: more
    title: "更多动态 · 修复与工具"
    items:
      - link: "https://lore.kernel.org/linux-mm/<20261123054746.2579253-1-senozhatsky@chromium.org>/"
        text: "[PATCH v3 0/2] zram/zsmalloc：zspage 释放路径整批化提速"
        time: "11-23 13:47"
      - link: "https://lore.kernel.org/linux-mm/<20261123130509.4032642-1-pratyush@kernel.org>/"
        text: "[PATCH v3 0/2] memfd_luo：memfd 保持 frozen 直到收尾（修复竞态窗口）"
        time: "11-23 21:05"
      - link: "https://lore.kernel.org/netdev/<20261123-e1000e-tx-hang-v1-0-ecb4309942f1@beckhoff.com>/"
        text: "[PATCH iwl-net 0/5] e1000e：修 I219 开机 Tx 挂死并补挂死恢复路径"
        time: "11-23 17:55"
      - link: "https://lore.kernel.org/netdev/<20261123-add-board-ok3572-c-net-v5-0-8ec9012b578f@qq.com>/"
        text: "[PATCH net-next v5 0/2] stmmac：新增 RK3572 支持"
        time: "11-23 11:07"
      - link: "https://lore.kernel.org/linux-security-module/<20261123211959.4102708-1-jarkko@kernel.org>/"
        text: "[PATCH 0/2] KEYS：keyctl 溢出修复（Jarkko Sakkinen）"
        time: "11-24 05:20"
      - link: "https://lore.kernel.org/linux-block/<20261123181408.62972-1-laveeshb@laveeshbansal.com>/"
        text: "[PATCH v2] blk-crypto：持 profile->lock 期间改用 NOIO 作用域"
        time: "11-24 02:14"
      - link: "https://lore.kernel.org/linux-rt-devel/<4103eb7e6caea1afad16e5523ded3f2a30c40ee8.1795455101.git.cyyzero16@gmail.com>/"
        text: "[PATCH v2] softirq：BH 计数告警收窄到 RT BH 锁用户"
        time: "11-24 01:42"
      - link: "https://lore.kernel.org/rust-for-linux/<20261123-fix-schedstats-bindgen-layout-v3-1-ef7e83c32b42@gmail.com>/"
        text: "[PATCH v3] Rust bindgen：保住 sched_statistics 的对齐（布局回归修复）"
        time: "11-24 00:43"
  - type: divider
    label: "📌 机制雷达：6 条跨域大改动"
    kind: primary
  - type: toc
    items:
      - label: QUIC 基础设施
        text: "内核原生 QUIC 协议栈：socket/stream/拥塞控制/加解密全套 v19（详见头条）· <a href=\"https://lore.kernel.org/netdev/<cover.1795393690.git.lucien.xin@gmail.com>/\">原文</a>"
      - label: Minimal DWARF CFI
        text: "一套 CFI 字节码解释器统一 x86/arm64/riscv 栈回溯 + 构建期 .eh_frame 压缩（详见头条）· <a href=\"https://lore.kernel.org/rust-for-linux/<20261122235757.3456048-1-irogers@google.com>/\">原文</a>"
      - label: exec UAPI 清理
        text: "execve 的 AT_VECTOR_SIZE_ARCH 从 UAPI 移除，15 帖 v3 收敛各架构辅助向量尺寸定义· <a href=\"https://lore.kernel.org/linux-mm/<20261123-at-vector-size-arch-v3-0-d342dae9e843@linutronix.de>/\">原文</a>"
      - label: perf 覆盖率框架 v12
        text: "Arnaldo 的 perf 覆盖率 harness 到 v12：19 帖含框架本身与它抓出来的一批修复· <a href=\"https://lore.kernel.org/lkml/<20261123220024.14891-1-acme@kernel.org>/\">原文</a>"
      - label: vdso 拒绝绝对重定位
        text: "v6 十一帖：构建期直接拒收含绝对重定位的 vDSO——又一条「警告升级为错误」防线· <a href=\"https://lore.kernel.org/linux-mm/<20261123-vdso-absolute-reloc-v6-0-161e218dd217@linutronix.de>/\">原文</a>"
      - label: sched/wait 插队语义
        text: "do_wait_intr*() 里非独占等待者改排队首，v2 两帖修正交互式等待的唤醒公平· <a href=\"https://lore.kernel.org/linux-fsdevel/<20261122-b4-sched-wait-intr-head-v2-0-4a764b64e8ce@columbia.edu>/\">原文</a>"
  - type: divider
    label: "📖 本期概念速查"
    kind: primary
  - type: toc
    items:
      - label: QUIC
        text: "跑在 UDP 之上、内置加密的现代传输协议（HTTP/3 的底座）；内核态 QUIC = 把协议栈搬入内核，应用经 socket 使用"
      - label: .eh_frame / CFI
        text: "DWARF 标准里的调用帧信息段：记录每条指令如何恢复寄存器与返回地址——栈回溯器靠它逐帧爬栈"
      - label: ORC
        text: "x86 现行回溯器用的私有格式（构建期 objtool 生成）；DWARF CFI 是编译器天然产出的通用标准，这是本次 RFC 想统一的点"
      - label: TSM
        text: "TEE Security Manager——机密计算里代表 guest 验证证据、接纳设备的可信角色；PCI/TSM 系列让 guest 内核直接驱动它"
      - label: MGLRU-FG
        text: "多代 LRU 的频率引导晋升：晋升不再只看「访问过没有」，还看访问频率——热页识别更准"
      - label: PTE 表批量
        text: "一次走查整张页表项表（512 项）而非逐页：GUP 慢路径把重复的页表遍历摊掉"
      - label: SOF 时间戳
        text: "帧起始（Start of Frame）中断时刻的硬件计数——多摄同步要的就是这个「离 sensor 最近的时刻」"
      - label: MIPI CCS
        text: "MIPI 相机命令集：sensor 的标准寄存器协议，符合 CCS 的 sensor 可借通用驱动点亮（IMX376 即此路径）"
      - label: NVMe FDP
        text: "灵活数据放置：主机告诉 SSD 哪些写流放一起，降低写放大、延长寿命；本次 RFC 把策略粒度做到 cgroup 级"
  - type: closing
    tagline: "如果对你有用，点个赞，或转给需要的朋友。"
    source: "数据来源：lore.kernel.org（全内核 13 列表）· 数据截至 11-24 06:41 北京"
---
