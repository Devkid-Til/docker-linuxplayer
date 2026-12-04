---
title: "swap 要甩掉物理槽位；GPU 显存开始后台整理碎片"
date: "2026-12-05"
desc: "v7 虚拟 swap 要成默认层；xswap 扩无文件设备；xe 页碎片转后台；V4L2 容错 RFC 被要求先交设计。"
column: "daily"
tags: ["mm", "DRM", "media", "net", "PCI", "fs", "Rust", "arch"]
blocks:
  - type: hook
    text: >-
      今天 mm 和 DRM 各动了一次地基：<strong>swap 要把物理槽位从页表语义里拆出去</strong>，
      让压缩后端和磁盘后端挂在同一个虚拟层下面；<strong>GPU 显存则把高 order 页的回收从用户路径挪到后台</strong>，
      前台 IOCTL 不再替内存碎片买单。

  - type: image
    src: "http://kernelplayer.oss-cn-beijing.aliyuncs.com/kernel-blog/2026-12-05/cover.png"
    alt: "封面 · 12月5日 · swap 虚拟化与 GPU 页碎片整理"

  - type: divider
    label: "📊 板块活跃度"
    kind: section
  - type: image
    src: "http://kernelplayer.oss-cn-beijing.aliyuncs.com/kernel-blog/2026-12-05/board-heat.png"
    alt: "板块活跃度条形图 · 12-05 近 24h"
  - type: paragraph
    text: >-
      近 24h 各板块真实计数：net 809 · mm 498 · DRM 417 · fs 200 · media 184 · PCI 178 ·
      Rust 147 · rt 80 · LSM 77 · block 58 · arch 20 · virtio 0（合计 2668）。
      比昨日（2917）回落 8.5%：<strong>LSM +75%、Rust +32%、rt +14%</strong>
      是主要增量；<strong>block -59%、arch -46%、DRM -22%</strong> 回落，net 仍是第一大板块。

  - type: divider
    label: "🎬 今日导读"
    kind: primary
  - type: toc
    items:
      - label: 头条
        text: swap 虚拟化 v7——虚拟槽位要变成普通 swap 的公共层，xswap 走另一条实现路线
      - label: 头条
        text: xe/TTM 页碎片整理 v6——高 order 回收挪到后台，前台只做机会性尝试
      - label: 板块
        text: V4L2 容错 RFC 被要求先交设计、Generic PLB、AF_XDP 显式归还 chunk、device trust 获 Greg 回应
      - label: 机制
        text: notrace 改 __always_inline、kernfs 无锁列目录、driver_override 默认禁用
      - label: 速查
        text: vswap / xswap、TTM defrag、UMEM chunk、PLB、NMI-safe

  - type: divider
    label: "💡 今日头条"
    kind: primary

  - type: headline
    title: "swap 抽掉物理地基：v7 要让虚拟槽位成为所有 swap 的公共层"
    meta: "〔12-05 03:44 北京〕· [PATCH v7 00/20] mm: mandatory virtual swap（同日设计讨论）"
    points:
      - label: 现状
        text: 匿名页和 shmem 换出时，swap 层先在物理 swap 设备里分配一个槽位，槽号直接写进 PTE；swap cache 和 cgroup 记账都拿这个槽号做索引。
      - label: 痛点
        text: zswap 压缩页、零页、以及 zswap 回写关闭时被拒的页从不上盘，却仍占着磁盘槽位；没有磁盘的移动/嵌入式设备因此用不了 zswap，只能另做 zram；zswap 池大小还被 swapfile 静态钉死，运维得按最坏情况预留。
      - label: 方案
        text: v7 的 20 个补丁：前 15 个建可选 vswap——每个换出页先拿虚拟槽位，之后按需绑定后端（zswap 条目或物理 swap 槽位）；后 5 个把 vswap 变成普通 swap 的公共层。集群按需分配、用 xarray 管理，每个虚拟集群带一张 virtual_table 记录各槽的后端。
      - label: 为什么
        text: 后端解耦后，zswap 不再需要磁盘 swapfile；swap 空间可按需增长；后端转移（zswap→磁盘）不引入 PTE/rmap 遍历。同日的 xswap v8 走另一条实现路线：无文件设备 + VM_SPARSE 集群数组，用量到 85% 时映射新 chunk、目标回到 65%，目前是五阶段的 phase I。
      - label: 效益
        text: zswap 用户不必再为最坏情况预留 swapfile；无盘设备也能直接吃 zswap；swap 空间随负载伸缩，而不是开机前拍脑袋定死。
      - label: 下一步
        text: v7 仍在讨论，xswap 只完成设备骨架（物理后端、记账、runtime shrink 在后四个阶段）。同日 Virtual Swap Sync 线程里，swap 大小这个接口本身也还在争——Johannes Weiner 主张底层透明虚拟化、上层可选控制面，Rik van Riel 附议它不该成为 vswap 的合并前置。
    verdict: "方向已收敛到「虚拟层 + 可插拔后端」；剩下吵的是控制面要不要暴露 swap 大小。今天没有结论。"
    link: "https://lore.kernel.org/linux-mm/<axMYDd1BrX41s_H1@cmpxchg.org>/"

  - type: headline
    title: "GPU 显存也做碎片整理：前台不再为高 order 页停顿，回收全交给后台 worker"
    meta: "〔12-05 05:24 北京〕· [PATCH v6 00/35] drm/ttm, drm/xe: defragment sub-optimally backed BOs（评审中）"
    points:
      - label: 现状
        text: GPU 的 BO（buffer object）由 TTM 页池分配，尽量用高 order 页（大页）来提高 TLB 效率；Xe 在 gem_create、BO move/validation、exec、fault 这些前台路径上，会为拿到高 order 页进入 direct reclaim/compaction。
      - label: 痛点
        text: 内存碎片化时，这些回收/压缩可能让用户路径长时间停顿，直接推迟 page flip；而且页分配和 DMA 映射都在 dma-resv 锁内做，本来独立的客户端被串行化。
      - label: 方案
        text: v6 35 个补丁：前台只机会性尝试 beneficial order，拿不到就退回低 order、不进回收；把激进回收推到后台 defrag worker，在 dma-resv 锁外回收高 order 页，再短暂持锁在 GPU 上把 BO 原地重映射；TTM 增加 order 失败记录、defrag move 和故障注入。
      - label: 为什么
        text: 把最重的回收从用户路径挪走，同时把 dma-resv 的持锁时间压到最短——锁内只做结果转移，不做分配和映射。
      - label: 效益
        text: 作者给的 3D benchmark：先人为制造碎片，BO 以次优 order 起步、分数下降；后台 defrag 完成后分数回到未碎片化基线；前台 IOCTL 在内存压力下也能快速返回。
      - label: 下一步
        text: v6 已按 Sashiko 评审改过，今天仍有 Intel 与外部 reviewer 的逐补丁回帖（page defrag worker、out-of-lock 预分配等），还在评审收敛阶段。
    verdict: "前台快返回、后台慢慢整理，是 GPU 内存管理里少见的清晰拆法；代价是后台 worker 的 CPU/带宽预算要控制好。"
    link: "https://lore.kernel.org/dri-devel/<axMvHeJqEMneH98E@nvishwa1-desk>/"

  - type: divider
    label: "📰 media"
    kind: section
  - type: highlight
    title: "V4L2 容错框架被按下暂停键：维护者要的是设计文档，不是补丁系列"
    meta: "〔12-04 22:02 北京〕· [RFC v2 00/16] media: Fault-Tolerant V4L2（Hans Verkuil 回帖）"
    points:
      - label: 定位
        text: V4L2 与 media controller 假设整条 pipeline 在开机时就静态存在；汽车后视/环视相机损坏或掉线时，一个缺失的 sensor 就可能让整条 pipeline 起不来。RFC 举的例子正是 GMSL2：imx219 → ds90ub953 → ds90ub960 → cdns_csi2rx。
      - label: 做法
        text: RFC v2 16 个补丁：在 media device 层加事件，给 entity 加连接状态 ioctl（MEDIA_IOC_G_ENTITY_STATUS），流式期间轮询并在状态变化时发事件；用 mc.fault_tolerant 模块参数 opt-in，imx219 做首个原型；当前只覆盖 leaf entity。
      - label: 效益或下一步
        text: 今天维护者 Hans Verkuil 回帖：先别发补丁系列，先交一份高层设计 RFC，讲清设计取舍，并覆盖 CSI bridge、闪光灯、镜头、FPGA pipeline 卸载/重载等失败场景；同时反对全局 mc 模块参数，建议按顶层 bridge 驱动提供。另一封回帖继续讨论。
    relevance: "你做的 GMSL2 链路（ds90ub953/960）就是它举的例子；这套容错语义会决定相机驱动断链时用户态能看到什么。"
    link: "https://lore.kernel.org/linux-media/<13f3e977-ebcf-4713-991d-a1eb09c8ce75@kernel.org>/"

  - type: highlight
    title: "Qualcomm iris 把编解码能力表塞进固件数据，老 Gen1 固件也能多解几种格式"
    meta: "〔12-05 02:25 北京〕· [PATCH v2 00/13] media: iris: enable VP8, MPEG1/MPEG2 and interlaced MPEG2"
    points:
      - label: 定位
        text: Qualcomm iris 是 V4L2 视频编解码加速驱动，要同时养 Gen1/Gen2 固件与不同 VPU 代际。
      - label: 做法
        text: v2 13 个补丁把编解码格式表挪进固件数据、按 vpu2 SoC 拆分 Gen2 数据；补 Gen1 固件的 VP8 编码、VP8/MPEG1/MPEG2 解码、隔行 MPEG2，以及只读控件。
      - label: 效益
        text: 老 Gen1 固件平台能用上更多格式，格式能力由固件数据描述，驱动里少写死分支。
    relevance: "做 SoC 多媒体驱动时，「能力表跟固件走」的分层比在驱动里堆 if/else 更好维护。"
    link: "https://lore.kernel.org/linux-media/<20261204-iris-vp8-v2-0-462f9b48d246@oss.qualcomm.com>/"

  - type: divider
    label: "📰 net"
    kind: section
  - type: highlight
    title: "TCP 换路径不再非 ECN 不可：Generic PLB 用丢包和低交付速率触发"
    meta: "〔12-04 16:56 北京〕· [PATCH v1 net-next 00/10] tcp: Introduce Generic PLB"
    points:
      - label: 定位
        text: 数据中心里同一条 TCP 流可能一直压在一条 ECMP 路径上；PLB（Protective Load Balancing）通过换路径避开拥塞，但旧实现依赖 ECN，只挂在 DCTCP 上。
      - label: 做法
        text: 这版把通用 PLB 从 ECN-PLB 里抽出来，用「丢包 + 低交付速率」触发 rehash；每次 Fast Recovery 的第 5 次按 sysctl tcp_plb_loss_rehash_prob 计算概率换路径；附 packetdrill 测试。
      - label: 效益
        text: CUBIC/BBR 在无 ECN 的云 VM、虚拟网络里也能用 PLB；换路径的激进度可用 sysctl 调。
    relevance: "做 virtio-net 或云网络时 ECN 往往不可用；这类「不用 ECN 也能疏导」的机制值得跟。"
    link: "https://lore.kernel.org/netdev/<20261204085551.1518105-1-kuniyu@google.com>/"

  - type: highlight
    title: "AF_XDP 把缓冲区布局还给驱动：一个 chunk 可以装多个 buffer，显式归还"
    meta: "〔12-05 00:27 北京〕· [PATCH net-next v2 00/15] xsk: Return UMEM chunks explicitly"
    points:
      - label: 定位
        text: AF_XDP zero-copy 目前一个 UMEM chunk 只放一个 buffer，RX 描述符按 chunk 归还；驱动得为这种布局维护第二条 RX 路径，不能用自家 buffer 大小，也难把多个小包塞进一页。
      - label: 做法
        text: v2 加 XDP_UMEM_EXPLICIT_RETURN：设备按 chunk（同页）排布 buffer，一个 chunk 可放多个 buffer，包可跨 chunk；chunk 通过 XDP_RX_CHUNK_RETURNED 显式归还；chunk 通过 AF_XDP memory provider 支撑队列的 RX page pool，fbnic 与 mlx5 各加少量适配代码。
      - label: 效益或下一步
        text: 驱动保住自己的 buffer 布局、不必写 AF_XDP 专用代码；代价是当前显式归还的小帧 Mpps 低于 classic zero-copy，且暂不支持 XDP_PASS/XDP_TX（后续补拷贝路径）。
    relevance: "做网卡驱动或 XDP 数据面时，buffer 所有权和回收点就是性能与复杂度的分水岭。"
    link: "https://lore.kernel.org/netdev/<20261204162723.755897-1-bjorn@kernel.org>/"

  - type: divider
    label: "📰 PCI / driver-core"
    kind: section
  - type: highlight
    title: "设备信任要提前到驱动的 probe 之前：device trust v5 获 Greg 分流处理"
    meta: "〔12-05 04:34 北京〕· [PATCH v5 00/33] driver core: Authorize device trust before driver binding（Greg KH 回帖）"
    points:
      - label: 定位
        text: driver core 里设备一 probe 就绑定驱动；设备信任策略散在 USB authorized、PCI 的 ACPI/拓扑限制里，没有一个统一的「先授权、再绑定」点。
      - label: 做法
        text: v5 33 个补丁引入 device trust policy、authorization 与生命周期承诺；内核参数 device_trust.default=bus/blocked/adversarial/unrestricted 决定初始策略，授权前不绑定驱动；明确本系列不改 ATS、不替换发现阶段选好的 IOMMU 域。
      - label: 效益或下一步
        text: 用户空间能够在设备真正工作前授权；Greg KH 回帖愿意先把系列里跟 USB 锁相关的补丁走 USB tree 进 7.5-rc1，其余策略和命名继续讨论。
    relevance: "对做设备驱动的人来说，这会在 probe 之前加一道策略门；USB/PCI 热插拔与安全启动场景都要跟着调整。"
    link: "https://lore.kernel.org/linux-pci/<2026120528-unsigned-carnage-fa75@gregkh>/"

  - type: divider
    label: "📰 mm"
    kind: section
  - type: highlight
    title: "percpu_ref 要在 NMI 里也能 get/put：最后一次 put 落在 NMI 时把 release 延后"
    meta: "〔12-05 06:40 北京〕· [PATCH 0/2] percpu_ref: make gets, puts and releases NMI safe"
    points:
      - label: 定位
        text: percpu_ref 的 get/put 依赖 per-CPU 操作，在 NMI 上下文里并不安全；memcg 统计也有同样的 NMI 更新问题。
      - label: 做法
        text: 0/2 补丁让 get/put 在 per-CPU 操作不可用时也 NMI 安全；若最后一次 put 发生在 NMI，把 release 延后；配套 2 个补丁先在标记 css updated 前累加 NMI stat delta。
      - label: 效益
        text: NMI 路径下的引用计数与 memcg 统计不再丢更新或提前释放。
    relevance: "写中断/NMI 相关驱动、或碰 per-CPU 计数时，这类「上下文安全」的接口边界值得记住。"
    link: "https://lore.kernel.org/linux-mm/<20261204224016.325944-1-shakeel.butt@linux.dev>/"

  - type: divider
    label: "📰 fs"
    kind: section
  - type: highlight
    title: "NTFS 延迟分配 v5：截断、逐出、失败写各自把预留还回去"
    meta: "〔12-05 02:40 北京〕· [PATCH v5 00/13] ntfs: delayed allocation accounting and stale data fixes, part 1"
    points:
      - label: 定位
        text: NTFS 的 delayed allocation 路径要同时处理预留记账、截断/逐出和回写，历史实现里 stale data 与预留泄漏都出现过。
      - label: 做法
        text: v5 13 个补丁先在 iomap 加两个 helper（一次清一段 clean block、标记 folio 范围 dirty），再修 ntfs：truncate 裁掉预留、逐出释放预留、失败写清除预留、部分写补零、回写只为 dirty folio 分配 cluster，并在 runlist 可见前清零新 cluster。
      - label: 效益
        text: 减少预留泄漏，避免未初始化数据通过新分配 cluster 暴露给用户。
    relevance: "文件系统 delalloc 的「预留—分配—回写」记账模板，对任何写路径都有参考价值。"
    link: "https://lore.kernel.org/linux-fsdevel/<20261204-b4-ntfs-delalloc-fixes-v5-0-1cd0267df2cd@proton.me>/"

  - type: divider
    label: "📰 Rust / kbuild"
    kind: section
  - type: highlight
    title: "kbuild v7：用 depcheck 和批处理模块收尾，把编译时间砍下来"
    meta: "〔12-05 04:27 北京〕· [PATCH v7 0/7] kbuild: significantly speed up kernel builds"
    points:
      - label: 定位
        text: 内核构建的串行瓶颈集中在 modpost、模块收尾、依赖时间戳检查，以及 Rust crate 构建。
      - label: 做法
        text: v7 7 个补丁：depcheck 直接比依赖时间戳、按对象计算 list/composite 状态、modpost 缓存 section 重定位状态并以汇编发模块描述符、批处理模块收尾、Rust crate 与其他构建并行、exports.o 依赖生成头。
      - label: 效益
        text: 构建时间显著下降（系列目标），改动集中在大规模编译而非功能。
    relevance: "每天编内核的人直接受益；做内核开发环境时值得跟。"
    link: "https://lore.kernel.org/rust-for-linux/<20261204-build-speedup-v7-0-19a89034d8d1@kernel.org>/"

  - type: divider
    label: "📌 机制雷达：今天值得记住的 3 条"
    kind: primary
  - type: toc
    items:
      - label: notrace → __always_inline
        text: v3 22 补丁统一各架构对「不可跟踪的内联函数」的声明方式，避免跟踪插桩落进本应内联的函数 · <a href="https://lore.kernel.org/linux-arch/<CAPhsuW5koAvvdkf7PYhos1FD3skOXUX0UMM4yeMBqwy+myWsKw@mail.gmail.com>/">原文</a>
      - label: kernfs 无锁列目录
        text: 给目录加 sequence count，列目录不再拿 kernfs_rwsem（0/3） · <a href="https://lore.kernel.org/linux-fsdevel/<20261204211034.3436390-1-shakeel.butt@linux.dev>/">原文</a>
      - label: driver_override 默认禁用
        text: 默认不允许用户空间用 driver_override 强行覆盖驱动绑定，需显式开启（v3 11 补丁） · <a href="https://lore.kernel.org/linux-pci/<cover.1796376468.git.u.kleine-koenig@baylibre.com>/">原文</a>

  - type: divider
    label: "📖 本期概念速查"
    kind: primary
  - type: toc
    items:
      - label: vswap / xswap
        text: vswap 把 swap entry 从物理设备槽位改成虚拟槽位，按需再绑后端；xswap 是无后备文件的 swap 设备，集群数组按需映射和增长。
      - label: TTM defrag
        text: 在后台把 GPU BO 的散页搬迁/重映射成高 order 页，避免前台回收停顿。
      - label: UMEM chunk
        text: AF_XDP 用户态收包内存的分配单位；显式归还允许一个 chunk 装多个 buffer。
      - label: PLB
        text: Protective Load Balancing，按丢包和低交付率给流换 ECMP 路径。
      - label: NMI-safe
        text: 在不可屏蔽中断上下文里也正确的操作（不能依赖不安全的 per-CPU 假设）。

  - type: more
    title: "更多动态"
    items:
      - link: "https://lore.kernel.org/linux-media/<20261204075339.4077387-1-atanas.filipov@oss.qualcomm.com>/"
        text: "Qualcomm Titan 相机 NoC 互连 provider v2（10 补丁），给相机链路加带宽/时钟控制"
        time: "12-04 15:53"
      - link: "https://lore.kernel.org/linux-media/<20261204175926.1269080-1-huynhtuankiet33@gmail.com>/"
        text: "Samsung S5K5E8 图像传感器 v4：继续讨论驱动与绑定"
        time: "12-05 01:59"
      - link: "https://lore.kernel.org/linux-media/<axLpFTIh3D7dkYwb@zed>/"
        text: "ARM Mali-C55 ISP：suspend 期间保持 IRQ 请求的 v4 讨论"
        time: "12-05 00:24"
      - link: "https://lore.kernel.org/dri-devel/<20261204-sn65dsi83-revert-v1-1-8c20f86fa254@toradex.com>/"
        text: "DSI-LVDS 桥 SN65DSI83：稳定 LVDS 输出的修复与一版 revert 同日出现"
        time: "12-04 23:24"
      - link: "https://lore.kernel.org/dri-devel/<CAPaKu7T_ZNexAkt+9QgqgMZ_6S-1sGyeSH6_rE-CfK7zYFQ7Gg@mail.gmail.com>/"
        text: "drm_master_check_perm 权限检查绕过：修复方案讨论"
        time: "12-05 03:31"
      - link: "https://lore.kernel.org/netdev/<20261204110622.1106492-1-maxime.chevallier@bootlin.com>/"
        text: "net: phy 引入 MII 多路复用器抽象（12 补丁）"
        time: "12-04 19:06"
      - link: "https://lore.kernel.org/netdev/<20261204204400.87468-1-technoboy85@gmail.com>/"
        text: "e1000e 加 XDP 支持 v5（6 补丁）"
        time: "12-05 04:44"
      - link: "https://lore.kernel.org/netdev/<20261204-net-next-mptcp-misc-feat-7-5-v1-0-1449de51adae@kernel.org>/"
        text: "MPTCP 面向 v7.5 的杂项改进（10 补丁）"
        time: "12-05 05:44"

  - type: more
    title: "更多动态（续）"
    items:
      - link: "https://lore.kernel.org/linux-mm/<20261204184041.1489976-1-shakeel.butt@linux.dev>/"
        text: "cgroup.kill/cgroup.freeze 不再持 cgroup_mutex（v3 12 补丁）"
        time: "12-05 02:40"
      - link: "https://lore.kernel.org/linux-mm/<20261204173929.2355221-1-hannes@cmpxchg.org>/"
        text: "mm: list_lru 按 memcg 记账，并修复 XArray 节点销毁泄漏"
        time: "12-05 01:39"
      - link: "https://lore.kernel.org/linux-fsdevel/<20261204091101.2533591-1-hch@lst.de>/"
        text: "iomap：简化 simple dio 读路径 v2"
        time: "12-04 17:11"
      - link: "https://lore.kernel.org/linux-pci/<cover.1796376468.git.u.kleine-koenig@baylibre.com>/"
        text: "driver core：默认禁止 driver_override 覆盖驱动绑定（v3 11 补丁）"
        time: "12-04 18:47"
      - link: "https://lore.kernel.org/linux-rt-devel/<20261204182305.mcwMVU1F@linutronix.de>/"
        text: "sched/deadline v14 39 补丁继续讨论：boosted task 的 donor 引用"
        time: "12-05 02:23"
      - link: "https://lore.kernel.org/linux-rt-devel/<sashiko-outbox-250774@kernel.org>/"
        text: "kconfig-audit v2：给 PREEMPT_RT 做配置策略审计（11 补丁）"
        time: "12-05 06:50"
      - link: "https://lore.kernel.org/linux-security-module/<axM8fxalR7EhAnMC@kernel.org>/"
        text: "KEYS: trusted 非对称密钥 v6 讨论继续"
        time: "12-05 06:19"
      - link: "https://lore.kernel.org/linux-block/<988593f8f1fd0936d145895ed06b2de34f63225c.camel@redhat.com>/"
        text: "Intel H97 SATA 因 BLK_DEF_MAX_SECTORS_CAP 增大触发 DMAR fault：回归讨论"
        time: "12-04 22:05"

  - type: closing
    tagline: "如果对你有用，点个赞，或转给需要的朋友。"
    source: "数据来源：lore.kernel.org（全内核 13 列表）· 北京时间"
---
