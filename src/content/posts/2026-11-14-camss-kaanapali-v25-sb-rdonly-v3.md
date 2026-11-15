---
title: "CAMSS Kaanapali 磨到第 25 版；fs 只读重挂 v3 引 68 条讨论"
date: "2026-11-14"
desc: "11-14 雷达：高通新一代相机子系统 CAMSS Kaanapali 系列第 25 版送审（VFE/CSID 1080、TPG v2.4、DT overlay）；fs 紧急只读语义统一 v3 扩到 33 帖、68 条讨论；另有 PowerVR SGX5xx 新 DRM 驱动 RFC 与 Rust SPI 抽象 v7。"
column: "daily"
tags: ["media", "fs", "DRM", "net", "mm", "Rust"]
blocks:
  - type: hook
    text: >-
      两个「长期主义」样本同框：高通 CAMSS 的 Kaanapali 平台支持磨到<strong>第 25 版</strong>——
      从 PHY 到 DTS 的完整相机链路逐版收敛；文件系统的<strong>紧急只读语义统一</strong>扩到 v3、33 帖，
      单日 68 条讨论。另有怀旧向的 PowerVR SGX5xx 新驱动 RFC 与 Rust SPI 抽象。

  - type: image
    src: "http://kernelplayer.oss-cn-beijing.aliyuncs.com/kernel-blog/2026-11-14/cover.png"
    alt: "封面 · 11月14日 · Kaanapali 与只读语义统一"

  - type: divider
    label: "📊 板块活跃度"
    kind: section
  - type: image
    src: "http://kernelplayer.oss-cn-beijing.aliyuncs.com/kernel-blog/2026-11-14/board-heat.png"
    alt: "板块活跃度条形图 · 11-14 近 24h"
  - type: paragraph
    text: >-
      近 24h 各板块真实计数：net 730 · mm 486 · DRM 429 · fs 233 · media 171 · PCI 99 ·
      LSM 89 · block 89 · rt 53 · arch 52 · Rust 44 · virtio 0（合计 2475）。
      fs 只有 233 条，但讨论浓度最高——一条只读语义系列就吃掉 68 条回复。

  - type: divider
    label: "🎬 今日导读"
    kind: primary
  - type: toc
    items:
      - label: 头条
        text: CAMSS Kaanapali v25——新一代高通相机的完整链路磨到第 25 版
      - label: 头条
        text: fs 紧急只读 v3——33 帖统一「出错后怎么只读」，68 条讨论
      - label: 板块
        text: PowerVR SGX5xx RFC、Rust SPI 抽象 v7、ov7251 红外补光、AMD FreeSync >255Hz 修复
      - label: 机制
        text: 长系列收敛的节奏、跨 fs 语义统一、老硬件的上游驱动
      - label: 速查
        text: Kaanapali、VFE/CSID 1080、TPG、SB_RDONLY、PowerVR SGX

  - type: divider
    label: "💡 今日头条"
    kind: primary

  - type: headline
    title: "CAMSS Kaanapali 第 25 版：新旗舰相机链路从 PHY 到 DTS 完整收敛"
    meta: "〔11-13 13:33 北京〕· [PATCH v25 00/15] media: qcom: camss: Add Kaanapali support · Qualcomm"
    points:
      - label: 定位
        text: Kaanapali 是高通新一代旗舰平台；15 帖把它的相机子系统完整接进CAMSS：MIPI CSI2 PHY（参数化状态寄存器、Kaanapali 支持）、CAMSS 兼容串与 PM 时钟、CSID 1080 与 VFE 1080（新一代 ISP 硬件版本）、TPG v2.4.0（测试图样发生器），加上 CCI 控制器、CSIPHY 块、MCLK pinctrl 与 s5kjn5 的 DT overlay。
      - label: 数字
        text: <strong>v25</strong>——25 个版本，与 rocket NPU 的 v15、CAMSS OPE 的 v14 同属「长跑梯队」。能磨到这个数字，说明设计已被接受、剩下的是逐条评审意见的消磨；对相机这种跨 PHY/CSID/VFE/DTS 四层的链路，这个节奏是常态。
      - label: 意义
        text: 新一代旗舰相机上游化，意味着设备厂商未来接手时有一层稳定的公共地基——BSP 里最重的相机栈终于有上游对应物。
    relevance: "和你相关：Kaanapali 的 CSID/VFE 1080 命名体系与此前平台不同，做新平台移植时这份 15 帖就是分层参照（PHY→CSID→VFE→DTS）。"
    link: "https://lore.kernel.org/linux-media/<20261112-kaanapali-camss-v25-0-1d709f57f370@oss.qualcomm.com>/"

  - type: headline
    title: "fs 紧急只读语义统一 v3：33 帖覆盖 xfs/ext4/btrfs/gfs2/ubifs，68 条讨论"
    meta: "〔11-13 20:03 北京〕· [PATCH v3 33/33] xfs: allow remounting read-only after a shutdown（系列 v3 共 33 帖）· kernel.org"
    points:
      - label: 现状
        text: 文件系统出错后「怎么进只读」历来各行其是：有的直接置 SB_RDONLY，有的允许重挂，有的干脆摆烂。语义不一让用户态（监控、容器、存储管理）无法统一应对。
      - label: 方案
        text: v3 扩到 33 帖：xfs 允许 shutdown 后重挂只读、ext4 接入通用紧急只读状态并允许重挂、btrfs/ubifs/gfs2 不再在错误后直接置 SB_RDONLY、efivarfs 停用 SB_RDONLY、gfs2 等 pending withdraw 结束再重挂。
      - label: 为什么
        text: 跨 fs 语义统一通常是「新公共 API 的前置动作」——11-01 的周报判断过这点，v3 的推进印证：先把各 fs 的行为对齐，才谈得上统一的错误处理接口。
      - label: 讨论
        text: 单日 68 条——大系列里评审最较真的类型：每个 fs 的历史行为都有拥趸。
    verdict: 「出错后怎么办」看似小事，却是存储栈可靠性的地基——33 帖换一个所有 fs 一致的答案。
    link: "https://lore.kernel.org/linux-mm/<20261113-work-fs-sb_rdonly-v3-33-0be92bb73709@kernel.org>/"

  - type: divider
    label: "📰 DRM / media"
    kind: section

  - type: highlight
    title: "★ PowerVR SGX5xx 新 DRM 驱动 RFC：给老 GPU 补上游门票"
    meta: "〔11-13 06:59 北京〕· [PATCH RFC 00/13] drm/powervr_sgx: Add a DRM driver for PowerVR SGX5xx GPUs"
    points:
      - label: 定位
        text: PowerVR SGX5xx 是十多年前移动 SoC（OMAP、Atom 等）里的 GPU 系列；13 帖 RFC 为它立一个新的 DRM 驱动。
      - label: 意义
        text: 老硬件的上游驱动意味着这些设备能在新内核上继续用 GPU——对复古计算社区与工业存量设备都是实打实的价值。
    relevance: "和你相关：老 GPU 上游化的难点在于逆向（无文档）；这类 RFC 的架构选择（UAPI 怎么定）值得围观。"
    link: "https://lore.kernel.org/dri-devel/<20261112-powervr-sgx-v1-0-c69b84bac011@telaak.dev>/"

  - type: highlight
    title: "★ ov7251 修整 + Surface Book 2 红外补光，v3"
    meta: "〔11-13 10:41 北京〕· [PATCH v3 0/9] media: i2c: ov7251: fixes and infrared strobe for Surface Book 2"
    points:
      - label: 定位
        text: OV7251 是常见的全局快门红外 sensor；9 帖修整驱动并为 Surface Book 2 接通红外补光（IR strobe）——Windows Hello 人脸解锁在 Linux 上的硬件基础。
      - label: 意义
        text: 红外相机链路（sensor + 补光同步）是生物识别场景的必备件，这组补丁让它在上游能完整工作。
    relevance: "和你相关：IR strobe 的时序同步（补光与曝光对齐）是红外链路调试的常见坑，这系列给了上游写法。"
    link: "https://lore.kernel.org/linux-media/<20261113024059.1087031-1-antoine.pichot@gmail.com>/"

  - type: highlight
    title: "★ AMD FreeSync 修 255Hz 以上刷新率，v2"
    meta: "〔11-13 09:06 北京〕· [PATCH v2 0/2] drm/amd/display: Fix FreeSync infopacket refresh rates above 255 Hz"
    points:
      - label: 定位
        text: FreeSync 信息包里的刷新率字段是 8 位——超过 255Hz 的高刷屏会被截断/错报。2 帖修正这个编码。
      - label: 意义
        text: 高刷显示器（300Hz+）普及后的现实问题；小补丁，但直接影响高刷屏的自适应同步正确性。
    relevance: "和你相关：显示器时序字段的位宽限制是调高刷时的经典坑，值得记一笔。"
    link: "https://lore.kernel.org/dri-devel/<20261113010529.11514-1-ext-github@cwooper.dev>/"

  - type: divider
    label: "📰 Rust / mm / net"
    kind: section

  - type: highlight
    title: "★ Rust SPI 驱动抽象 v7：又一个总线的 Rust 化"
    meta: "〔11-13 10:05 北京〕· [PATCH v7 0/3] rust: spi: add SPI driver abstractions"
    points:
      - label: 定位
        text: 3 帖给 Rust 加 SPI 总线的驱动抽象——嵌入式最常用的外设总线之一。
      - label: 意义
        text: Rust for Linux 的总线覆盖（PCI/I2C/SPI/平台设备）在逐个补齐；对嵌入式 Rust 驱动开发是直接利好。
    relevance: "和你相关：如果你的板子上有 SPI 外设（IMU、EEPROM、显示小屏），Rust 驱动的基础设施已经就绪。"
    link: "https://lore.kernel.org/rust-for-linux/<tencent_097BA6F40A0B8FBC4C130C6EBF58F8048006@qq.com>/"

  - type: highlight
    title: "★ 页缓存 folio 引用计数限幅 v4：防溢出攻击面"
    meta: "〔11-13 06:53 北京〕· [PATCH v4 0/9] mm: limit pagecache folio refcount"
    points:
      - label: 定位
        text: 9 帖给 pagecache folio 的引用计数加上限——引用计数溢出是内核里经典的可利用原语（refcount overflow → UAF）。
      - label: 意义
        text: 44 条讨论说明评审在权衡「限幅会不会误伤正常路径」；这类防御性补丁的价值在于把攻击面关小。
    relevance: "和你相关：引用计数防护是驱动审计的必查项，内核的限幅写法值得抄。"
    link: "https://lore.kernel.org/linux-mm/<20261112-refcount_overflow_stable-v4-0-ad3deef0bd23@kernel.org>/"

  - type: more
    title: "更多动态"
    items:
      - link: "https://lore.kernel.org/linux-mm/<20261113051711.89274-1-sj@kernel.org>/"
        text: "[PATCH 0/4] mm/damon: add lru-active probe filter type"
        time: "11-13 13:17"
      - link: "https://lore.kernel.org/netdev/<20261113044355.2932029-1-achender@kernel.org>/"
        text: "[PATCH net-next v12 00/12] net/rds: make connection lifetime reference-counted"
        time: "11-13 12:43"
      - link: "https://lore.kernel.org/linux-pci/<20261112-vfct-regression-v7-0-69b1e0cf45c2@amd.com>/"
        text: "[PATCH v7 0/3] Fix VFCT matching after PCI bus renumbering"
        time: "11-13 07:42"
      - link: "https://lore.kernel.org/netdev/<20261112235027.4072149-1-kuba@kernel.org>/"
        text: "[PATCH net-next 0/5] net: make xdp config checks effective vs netif_xdp_propagate()"
        time: "11-13 07:50"
      - link: "https://lore.kernel.org/netdev/<20261112235932.23836-1-liamsmith827@grapheneos.org>/"
        text: "[PATCH net-next v3 0/4] ipv4: restrict on-link fallback to lookup misses"
        time: "11-13 07:59"
      - link: "https://lore.kernel.org/netdev/<20261113-b4-skb-segment-clone-fixes-v1-0-f777fb06f3e7@toxicpanda.com>/"
        text: "[PATCH net-next 0/4] net: skbuff: skb_segment() fixes for frag_lists without SG"
        time: "11-13 08:21"
      - link: "https://lore.kernel.org/netdev/<20261113031251.2437074-1-pablo@netfilter.org>/"
        text: "[PATCH net-next 00/15] Netfilter updates for net-next"
        time: "11-13 11:12"
      - link: "https://lore.kernel.org/linux-mm/<20261113033442.62970-1-songmuchun@bytedance.com>/"
        text: "[PATCH v2 00/14] mm: Unify memmap initialization for compound pages"
        time: "11-13 11:35"

  - type: divider
    label: "📌 机制雷达：今天值得记住的 3 条跨域改动"
    kind: primary
  - type: toc
    items:
      - label: 长系列收敛的节奏感
        text: Kaanapali v25、rocket v15、OPE v14——跨层硬件链路的上游化动辄二三十版；版本号高不是坏消息，是「方向已定、细节在磨」的信号
      - label: 跨 fs 语义统一
        text: 只读重挂系列把各 fs 的错误行为对齐——统一语义往往是公共 API 的先行工程
      - label: 老硬件的上游价值
        text: PowerVR SGX5xx 的 RFC 提醒：上游驱动不只服务新硬件，也让存量设备留在可维护的生态里

  - type: divider
    label: "📖 本期概念速查"
    kind: primary
  - type: toc
    items:
      - label: Kaanapali
        text: 高通新一代旗舰平台；其相机链路包含 CSI2 PHY、CSID 1080、VFE 1080、TPG v2.4.0 等硬件组件
      - label: TPG（Test Pattern Generator）
        text: 相机子系统内置的测试图样发生器，不接 sensor 也能验证 CSID/VFE 通路
      - label: SB_RDONLY / 紧急只读
        text: 超级块只读标志；本系列统一各 fs「出错后如何进入只读、能否重挂」的语义
      - label: PowerVR SGX5xx
        text: Imagination 的老移动 GPU 系列；新 RFC 为其建立 DRM 驱动
      - label: refcount 限幅
        text: 给引用计数设上限防止溢出——溢出成负数是 UAF 类漏洞的经典入口

  - type: closing
    tagline: "如果对你有用，点个赞，或转给需要的朋友。"
    source: "数据来源：lore.kernel.org（全内核 13 列表）· 北京时间"
---
