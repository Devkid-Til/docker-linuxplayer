---
title: "私有 NUMA 节点 v7：HBM 显存进 buddy 却不进通用分配池；dma-buf 17 补丁想拆掉 sg_table"
date: "2026-12-12"
desc: "私有 NUMA 节点 v7 隔离 HBM/加速器内存；dma-buf 用 dma_shared_buf 替换 sg_table；RK3588 rkvdec 多核 v3。"
column: "daily"
tags: ["mm", "media", "DRM", "net", "fs", "block", "PCI", "Rust", "sched", "arch"]
blocks:
  - type: hook
    text: >-
      今天两条主线：<strong>「私有 NUMA 节点」走到 v7（65 个补丁）</strong>——HBM、GPU/加速器一致性内存第一次能交给 buddy 分配器管，却永远不会被普通分配落到；
      以及 <strong>dma-buf 要用 17 个补丁拆掉 sg_table</strong>——新的 dma_shared_buf 把「为谁映射、映射成什么类型」变成一等公民，iommufd 的私有互连后门随之删除。

  - type: image
    src: "http://kernelplayer.oss-cn-beijing.aliyuncs.com/kernel-blog/2026-12-12/cover.png"
    alt: "封面 · 12月12日 · 私有 NUMA 节点与 dma-buf 去 sg_table"

  - type: divider
    label: "📊 板块活跃度"
    kind: section
  - type: image
    src: "http://kernelplayer.oss-cn-beijing.aliyuncs.com/kernel-blog/2026-12-12/board-heat.png"
    alt: "板块活跃度条形图 · 12-12 近 24h"
  - type: paragraph
    text: >-
      近 24h 各板块真实计数：net 842 · DRM 561 · mm 456 · fs 287 · media 168 · PCI 149 · rt 136 · Rust 121 · block 112 · LSM 60 · arch 38 · virtio 1（合计 2931；数据截至 12-12 06:50 北京）。
      与昨日相比：DRM 425→561、fs 186→287、media 102→168、rt 31→136 明显回升，net 954→842、mm 516→456 回落。
      7.4-rc7 的修复合集（DRM / PCI / block 三个 pull request）与 7.5 的 Rust configfs PR 同日到达——仍是合并窗口前的节奏。

  - type: divider
    label: "🎬 今日导读"
    kind: primary
  - type: toc
    items:
      - label: 头条
        text: 私有 NUMA 节点 v7——N_MEMORY 一分为二，HBM/加速器内存有独立归属
      - label: 头条
        text: dma-buf 的 dma_shared_buf——17 补丁要把 sg_table 从 dma-buf 里拆掉
      - label: mm
        text: zswap 批量释放；arm64 MTE 随数据清 tag；KASAN vmalloc 修复
      - label: media
        text: RK3588 rkvdec 双核透明调度 v3；高通 Hawi CSI-2 PHY v7
      - label: DRM
        text: 硬件状态读回 v11（30 补丁）；panthor GPU 分区 v1
      - label: net
        text: XDP 多程序挂载；kTLS 会话标签交给 NFSD；IPv6 路由头递归设上限
      - label: fs
        text: 失效名字按删除处理；ntfs3 延迟分配修复 v9
      - label: block / PCI / Rust / sched
        text: virtio_blk FUA；PCI 12 补丁收敛拆除顺序；Rust workqueue v5；deadline 带宽核算 v15
      - label: 机制
        text: IRQ 初始化顺序修复潮；irqdomain 拆装契约；DRBD 9 rework；lean-virtio

  - type: divider
    label: "💡 今日头条"
    kind: primary
  - type: headline
    title: "HBM 和加速器内存终于有自己的 NUMA 节点：进 buddy，但不进普通分配池"
    meta: "〔12-11 15:05 北京〕· [PATCH v7 00/65] Private NUMA nodes"
    points:
      - label: 现状
        text: >-
          NUMA 模型里，N_MEMORY 一个状态位同时表示「这个节点有内存」和「mm 管理这块内存」。
          HBM、GPU/加速器一致性内存、驱动自己发放的设备内存，今天只有两条路：当普通 System RAM
          （任何分配都可能 fallback 上来，所有 MM 服务都来管），或进 ZONE_DEVICE
          （buddy 分配器和大部分 MM 服务完全不可用）。
      - label: 痛点
        text: >-
          这类内存既想要 buddy 的分配与复用能力，又不希望普通进程的分配落进来、
          不希望迁移/回收/统计等通用服务随意碰它。现有模型只能二选一，没有中间态。
      - label: 方案
        text: >-
          65 个补丁分四段：1–18 引入 N_MEMORY_COMMON；19–27 把接触既有内存的 MM 服务限制到 common 内存；
          28–45 引入 N_MEMORY_PRIVATE，把私有节点从 cpuset、mempolicy、统计和 page allocator 的常规路径里排除；
          46–65 补私有节点特性、私有内存热插拔、dax/kmem 私有模式、selftest 与文档。前 27 个补丁可独立评审合并。
      - label: 为什么
        text: >-
          不发明新的内存类型、也不扩 ZONE_DEVICE，而是把 N_MEMORY 拆成两个状态位——
          私有节点的内存仍归 buddy 管，但「普通分配永不落上去」，通用 MM 服务除非节点显式 opt-in 否则绕开。
      - label: 效益
        text: >-
          HBM、加速器显存、FW 预留内存可以进通用内存管理框架（统计、热插拔），同时保持隔离；
          驱动发放的设备内存不必再自造一套分配器。
      - label: 下一步
        text: >-
          v7 收件人覆盖 cgroup/cpuset/damon/nvdimm 等多条子线，评审面很宽；
          路线是先合前 27 个「保持现有行为」的补丁，再收敛私有节点语义。
    verdict: >-
      从两态到三态：普通 RAM、ZONE_DEVICE、私有节点。改动横跨分配器、cpuset、mempolicy、统计与热插拔，
      是今天全内核最重的一笔。
    link: "https://lore.kernel.org/linux-mm/<20261211-private-numa-nodes-v7-0-1be29f58c80f@gourry.net>/"

  - type: headline
    title: "dma-buf 想拆掉 sg_table：给导入方一个不透明的 dma_shared_buf"
    meta: "〔12-11 16:32 北京〕· [PATCH 00/17] dma-buf: Introduce dma_shared_buf and dma_addr_list to replace sg_table"
    points:
      - label: 现状
        text: >-
          dma-buf 是跨设备共享缓冲区的标准机制。导出方把缓冲区映射成 sg_table（分散/聚集页表）交给导入方；
          iommufd 为了映射 dma-buf，还保留了一条私有的互连捷径。
      - label: 痛点
        text: >-
          sg_table 只描述「物理页在哪」，装不下导入方真正需要的信息——这份映射是给设备 DMA、iommufd 还是 P2P 的。
          不同类型的导入方需要不同映射类型，sg_table 无法表达，于是 iommufd 只能走后门，其他导入方也被卡住。
      - label: 方案
        text: >-
          17 个补丁（v1）：引入 struct dma_shared_buf，表示「为某个导入方映射好的缓冲区」，
          对导入/导出双方都不透明；导入方用 bitmask 声明能接受的映射类型；dma_buf_ops 新增 map()/unmap()，
          导出方用新 API 建立映射；iommufd 改走 dma_buf_map_shared_buf() 公共路径，私有接口删除；
          vfio/pci、RDMA/uverbs、Xe 作为示例被转换，dma_buf_map_sgt() 兼容未转换的导入方。
      - label: 为什么
        text: >-
          不加中间层——导出方仍负责为导入方建映射、拆映射（Christian König 和 Dave Airlie 的要求），
          只把「映射结果」从 sg_table 换成能携带类型的对象；先解决数据类型与使用模型，
          buffer placement（互连协商）留到后续系列。
      - label: 效益
        text: >-
          导入方与导出方互相看不见对方的私有字段；iommufd 与其他导入方走同一条路；
          最终目标是把 sg_table 从 dma-buf 里彻底移除。
      - label: 下一步
        text: >-
          v1 明确是设计方向征求；Thomas Hellström 已在问互连协商是否后续叠在这个接口之上。
          转换全部完成前，sg_table 兼容路径一直在。
    verdict: >-
      sg_table 在 dma-buf 里待了十几年，这次是从数据类型下手拆。
      对 V4L2/DRM 的导出方和 iommufd、VFIO 这类导入方，都是地基级变化，值得跟。
    link: "https://lore.kernel.org/linux-media/<20261211-dmabuf_shared_buf-v1-0-7bb2331c1de5@nvidia.com>/"

  - type: divider
    label: "📰 mm"
    kind: section
  - type: highlight
    title: "zswap 失效改批量：munmap/exit/swapoff 不再一条条拆 entry"
    meta: "〔12-12 00:40 北京〕· [RFC PATCH 00/10] mm: zswap: batch entry freeing"
    points:
      - label: 定位
        text: >-
          zswap 的失效路径——munmap、进程退出、swapoff 会按连续 swap slot 范围调用 zswap_invalidate()，
          今天却逐条释放 zswap_entry。
      - label: 做法
        text: >-
          拆出 __zswap_invalidate() 按范围擦除 xarray 中的 slot，同一 zswap_pool 的连续 entry 批量释放；
          单条走单槽路径，多条按 SWAP_CLUSTER_MAX 分块，批量数组标 noinline 避免污染单条路径的栈。
      - label: 效益或下一步
        text: >-
          48 vCPU Sapphire Rapids VM 上，16 类 munmap 微基准的释放开销下降；init_on_free 场景也避免逐条遍历。RFC 阶段。
    relevance: >-
      zswap 是内存紧张设备（手机、瘦终端）的默认交换后端，失效路径的常数开销直接落在退出与 munmap 上。
    link: "https://lore.kernel.org/linux-mm/<20261211163954.2782889-1-yosry@kernel.org>/"

  - type: highlight
    title: "arm64 大页缺页少扫一遍：数据与 MTE tag 一起清零"
    meta: "〔12-12 03:45 北京〕· [PATCH 0/4] mm: Zero anon THP tags together with data on fault"
    points:
      - label: 定位
        text: >-
          arm64 MTE 的匿名 THP 缺页路径——大页今天先由通用代码清零数据，
          再在页表锁内跑一遍 mte_sync_tags() 清 tag。
      - label: 做法
        text: >-
          MTE ISA 能同时清数据与 tag；系列把 tag 清零委托给分配器（分配时带 __GFP_ZEROTAGS），
          与 order-0 匿名缺页已有的做法对齐，跳过第二次全页遍历。
      - label: 效益或下一步
        text: >-
          去掉持页表锁期间的大页扫描，降低并发访问与抢占的延迟尖刺；基于「init_on_free=1 跳过用户页清零」系列。
    relevance: >-
      大页 + MTE 是 arm64 移动/车机的常见组合；这个改的是缺页延迟，不是吞吐，体感更直接。
    link: "https://lore.kernel.org/linux-mm/<20261211-mm-zero-thp-tags-with-data-v1-0-7503207c0d31@google.com>/"

  - type: highlight
    title: "kasan.vmalloc=off 时 vmalloc 的页没人清零：5 个补丁理顺委托关系"
    meta: "〔12-12 03:05 北京〕· [PATCH 0/5] mm/vmalloc: fix reliance on KASAN when kasan.vmalloc=off"
    points:
      - label: 定位
        text: >-
          vmalloc 分配路径与 KASAN 的初始化分工——开 HW_TAGS 时 vmalloc 让页分配器跳过清零，
          把工作交给 kasan_unpoison_vmalloc()。
      - label: 做法
        text: >-
          但该指令在 !CONFIG_KASAN_VMALLOC 或 kasan.vmalloc=off 时也照发：前者让页永不清零，
          后者漏掉大页 slack 的清零；改为只在 kasan.vmalloc=on 时委托，否则回退到页分配器初始化。
      - label: 效益或下一步
        text: >-
          关闭 vmalloc tagging 不再偷偷改变内存初始化语义，映射也不再无谓地打 tag。
    relevance: >-
      这是「优化假设在没有生效的场景下仍然生效」的典型 bug——init_on_alloc 与 KASAN 组合的坑。
    link: "https://lore.kernel.org/linux-mm/<20261211-kasan-fix-unpoison-vmalloc-v1-0-ed7a0adbd1cd@google.com>/"

  - type: divider
    label: "📰 media"
    kind: section
  - type: highlight
    title: "RK3588 的两颗解码核只暴露一个设备：rkvdec 多核 v3 透明调度"
    meta: "〔12-11 22:26 北京〕· [PATCH v3 0/6] media: rkvdec: Enable multi-core support"
    points:
      - label: 定位
        text: >-
          Rockchip rkvdec（RK3588 视频解码器）——SoC 里有 2 颗相同的解码核，驱动此前只用一颗。
      - label: 做法
        text: >-
          仍只暴露 1 个 v4l2 设备，内核透明管理两颗核；并行只发生在不同 context（不同码流）之间，
          同一码流因参考帧依赖仍固定单核；复用 v4l2-core 的 maximum parallel jobs 与 RGA 多核系列的分量探测机制；
          顺带修 RCB 尺寸计算，并用 DMA API 映射 SRAM RCB 缓冲。
      - label: 效益或下一步
        text: >-
          实测 6 路并发 gstreamer 才开始掉帧（单核时 4 路就掉）；v3 已拆分多核/IOMMU 提交。
    relevance: >-
      RK3588 板子上的硬解并发能力直接翻倍——这是板端媒体栈最实用的一类改动。
    link: "https://lore.kernel.org/linux-media/<20261211-rkvdec-multicore-v3-0-4046795546a1@collabora.com>/"

  - type: highlight
    title: "高通 Hawi/Maili 的相机入口：CCI 绑定与 CSI-2 PHY v7 就位"
    meta: "〔12-11 20:36 北京〕· [PATCH v7 0/3] Add Qualcomm Hawi I2C CCI and Hawi/Maili CSI-2 PHY support"
    points:
      - label: 定位
        text: >-
          Qualcomm CAMSS 链路的入口层——I2C CCI（Camera Control Interface，相机控制总线）与 MIPI CSI-2 PHY。
      - label: 做法
        text: >-
          给 i2c-cci 加 Hawi compatible；给 qcom MIPI CSI-2 PHY 加 Hawi/Maili compatible 与对应初始化；
          CAMSS/media 部分因依赖 Kaanapali 补丁另发。
      - label: 效益或下一步
        text: >-
          新 Snapdragon 8 Elite Gen 6 平台的相机链路有 DT 与 PHY 基础；v7 已按子系统拆分，PHY 部分可先行合入。
    relevance: >-
      新 SoC 的 camera bring-up 总是从 CCI + PHY 开始——这是整条链路的地基，先合 PHY 是务实做法。
    link: "https://lore.kernel.org/linux-media/<20261211-hawi-maili-camss-v7-0-708d817d7e59@oss.qualcomm.com>/"

  - type: more
    title: "更多动态"
    items:
      - link: "https://lore.kernel.org/linux-media/<20261211-dvb-attach-v1-0-56d466a96351@gmail.com>/"
        text: "media：DVB 前端 attach 失败时注销 I2C client（5 个驱动）"
        time: "12-11 22:13"
      - link: "https://lore.kernel.org/linux-media/<20261211-v4l2-add-ftrace-v6-0-6204ba8e0db8@collabora.com>/"
        text: "media：无状态编解码器加 ftrace 跟踪 v6"
        time: "12-11 21:52"
      - link: "https://lore.kernel.org/linux-media/<20261211164847.1091869-1-johnocallaghan@gmail.com>/"
        text: "media：RTL-SDR Blog V4L 加 DVB-T 支持（R828S tuner）"
        time: "12-12 00:49"
      - link: "https://lore.kernel.org/linux-media/<20261211192648.2249975-1-yuanfuxie@stu.pku.edu.cn>/"
        text: "media：tegra-vde 在申请 IRQ 前初始化 completion"
        time: "12-12 03:26"

  - type: divider
    label: "📰 DRM"
    kind: section
  - type: highlight
    title: "DRM 要把硬件状态读回来：30 个补丁的 state readout 走到 v11"
    meta: "〔12-11 23:36 北京〕· [PATCH v11 00/30] drm: Implement state readout support"
    points:
      - label: 定位
        text: >-
          DRM atomic 状态是软件侧的「期望配置」，但硬件里实际生效的值没有统一通道读回来。
      - label: 做法
        text: >-
          给 DRM 各对象补 readout 钩子，把硬件寄存器里的实际状态重建为 atomic state；
          30 个补丁覆盖 core 与多个对象类型，v11 已迭代 11 轮。
      - label: 效益或下一步
        text: >-
          交接（如 fbdev→DRM、bootloader→DRM）、挂起恢复、状态调试都能用同一套读回路径；v11 评审中。
    relevance: >-
      显示驱动 bring-up 与恢复路径的通用工具——能少写一堆 per-driver 的 dump 代码。
    link: "https://lore.kernel.org/dri-devel/<20261211-drm-state-readout-v11-0-7f0b26824fa4@kernel.org>/"

  - type: highlight
    title: "Mali v15-AE 要把一块 GPU 切成多份：panthor GPU 分区 v1"
    meta: "〔12-12 00:08 北京〕· [PATCH v1 00/13] drm/panthor: Add GPU partitioning for Mali v15-AE"
    points:
      - label: 定位
        text: >-
          panthor 是新一代 Mali（v10+）的 DRM 驱动；GPU 分区是 v15-AE 的硬件特性——
          把 GPU 资源切给不同软件栈隔离使用。
      - label: 做法
        text: >-
          13 个补丁为分区提供驱动侧支持（分区描述、固件交互与调度约束）；v1 首发。
      - label: 效益或下一步
        text: >-
          虚拟化/多租户场景可以让不同 VM 或容器各占一份 GPU 而不互相拖垮；同日还有 FW2.0 固件接口 RFC（0/5）。
    relevance: >-
      Arm 平台的 GPU 隔离是车机/虚拟化 SoC 的刚需；panthor 是新驱动，早期跟设计比后期啃代码省力。
    link: "https://lore.kernel.org/dri-devel/<20261211160642.652431-1-karunika.choo@arm.com>/"

  - type: divider
    label: "📰 net"
    kind: section
  - type: highlight
    title: "XDP 从「一设备一程序」走向多程序并存：15 补丁系列"
    meta: "〔12-11 20:35 北京〕· [PATCH bpf-next 00/15] bpf, xdp: multi-program XDP attachment"
    points:
      - label: 定位
        text: >-
          XDP 挂载模型——今天同一网卡的一个挂载点只能有一个 XDP 程序，新程序会顶掉旧程序。
      - label: 做法
        text: >-
          15 个补丁让同一挂载点可以并存多个 XDP 程序，由核心统一组织执行。
      - label: 效益或下一步
        text: >-
          想同时做转发、采样、监控时，不必把所有逻辑合并进一个巨型程序，可以按职责拆分；
          具体执行顺序与优先级语义看后续评审。
    relevance: >-
      XDP 程序组合式部署的前提，云网络与 DDoS 清洗链会受益。
    link: "https://lore.kernel.org/netdev/<20261211123044.4037985-1-razor@blackwall.org>/"

  - type: highlight
    title: "kTLS 把会话标签交给上层：NFSD 可以按 TLS 连接区分请求"
    meta: "〔12-11 22:48 北京〕· [PATCH net-next v4 00/10] Deliver TLS session tags to upper-layer consumers (NFSD)"
    points:
      - label: 定位
        text: >-
          kTLS 与上层协议消费者的衔接——TLS 记录里的 session tag 由内核解析，但今天不往上交。
      - label: 做法
        text: >-
          10 个补丁把 session tag 传给上层消费者，NFSD 作为第一个用户接入；走到 v4。
      - label: 效益或下一步
        text: >-
          NFS over TLS 的服务端能按连接标签做请求归属与路由，不用重新解析记录；v4 评审中。
    relevance: >-
      内核 TLS 从「只做加解密」变成「带上下文交付」，存储与安全交汇的地方。
    link: "https://lore.kernel.org/netdev/<20261211-tls-session-tags-v4-0-849356f6c73c@kernel.org>/"

  - type: highlight
    title: "IPv6 路由头递归设上限：v4 修复直接进 net"
    meta: "〔12-12 01:06 北京〕· [PATCH net v4] ipv6: bound routing header recursion"
    points:
      - label: 定位
        text: >-
          IPv6 路由头（Routing Header）解析的递归深度控制。
      - label: 做法
        text: >-
          给路由头处理加递归上限，防止特制包触发深递归；v4 走 net 修复通道。
      - label: 效益
        text: >-
          减少内核栈被恶意/异常报文打爆的风险。
    relevance: >-
      网络栈的防御性修复，服务端与嵌入式都该跟。
    link: "https://lore.kernel.org/netdev/<20261211-ipv6-rthdr-bound-v4-1-fe0e0d233aff@certik.com>/"

  - type: divider
    label: "📰 fs"
    kind: section
  - type: highlight
    title: "失效的名字当删除处理：d_invalidate 与挂载点的语义补丁"
    meta: "〔12-11 22:22 北京〕· [PATCH 0/5] namespace: treat invalidated names like removed ones"
    points:
      - label: 定位
        text: >-
          VFS 名字缓存与挂载命名空间的交界——d_invalidate() 让名字失效，但可能先于 __detach_mounts() 执行。
      - label: 做法
        text: >-
          失效路径上，DCACHE_UNCOVERED 只覆盖 dont_mount() 先跑的情况；网络文件系统 ->d_revalidate() 失败、
          FUSE_NOTIFY_DELETE、btrfs 子卷删除、debugfs/tracefs 删文件时都会让 d_invalidate 抢先。
          系列改为在 __detach_mounts() 里给每个 unhash 的名字打标，失效名视同删除；竞态行走用 LOOKUP_REVAL 重试，
          bind-mount 的挂载点保留。前置两个 fs 补丁：btrfs 拒绝已删除子卷里的查找、fuse 去掉 FUSE_NOTIFY_DELETE 的挂载点检查。
      - label: 效益或下一步
        text: >-
          行走不再踩到已被挂载覆盖的名字，bind-mount 语义一致；作者权衡了三种替代方案
          （都标记但清掉失效挂载、要求文件系统先调 dont_mount、彻底卸载）后选了当前路径。
    relevance: >-
      网络文件系统与容器挂载场景的边角语义——dentry 与 mount 的一致性 bug 往往最难复现，这套 selftest 比补丁本身更有价值。
    link: "https://lore.kernel.org/linux-fsdevel/<20261211-work-mount-trap-invalidate-v1-0-09daaefa03f1@kernel.org>/"

  - type: highlight
    title: "ntfs3 的延迟分配记账与陈旧数据修复走到 v9"
    meta: "〔12-12 06:02 北京〕· [PATCH v9 00/18] ntfs: delayed allocation accounting and stale data fixes"
    points:
      - label: 定位
        text: >-
          ntfs3 写路径——延迟分配（delayed allocation）的记账与失败回滚。
      - label: 做法
        text: >-
          18 个补丁修延迟分配的记账与陈旧数据问题；v9 持续迭代。
      - label: 效益或下一步
        text: >-
          双系统用户（Windows + Linux）的 NTFS 数据一致性更稳。
    relevance: >-
      外接盘/双系统场景的真实痛点；v9 说明这是个硬骨头。
    link: "https://lore.kernel.org/linux-fsdevel/<20261211-b4-ntfs-delalloc-fixes-v9-0-989a44664d2d@proton.me>/"

  - type: divider
    label: "📰 block"
    kind: section
  - type: highlight
    title: "virtio-blk 支持 FUA 写：不再为了一个屏障 flush 整个队列"
    meta: "〔12-11 15:07 北京〕· [PATCH v4 0/2] virtio_blk: add FUA write support"
    points:
      - label: 定位
        text: >-
          virtio-blk 的写请求语义——块层下发带 FUA（Force Unit Access）的写时，guest 需要让数据真正落盘。
      - label: 做法
        text: >-
          v4 两个补丁给 virtio-blk 增加 FUA 写支持，把该语义透传给后端，而不是用整队列 flush 模拟。
      - label: 效益或下一步
        text: >-
          数据库、O_DIRECT 场景的屏障开销下降；v4 评审中。
    relevance: >-
      虚拟机里的块设备屏障成本，每个事务都付。
    link: "https://lore.kernel.org/linux-block/<20261211070740.318433-1-afaria@redhat.com>/"

  - type: highlight
    title: "值得注意的 bug 报告：WD SN7100 上 CQE 代际校验失败，随后 ext4 损坏并 panic"
    meta: "〔12-12 01:30 北京〕· [BUG] nvme-pci: invalid CQEs (genctr mismatch) ... (WD SN7100, 7.4-rc4)"
    points:
      - label: 定位
        text: >-
          nvme-pci 完成队列（CQ）处理——控制器写回 CQE 时带 generation counter（相位位）校验。
      - label: 现象
        text: >-
          7.4-rc4 上 WD SN7100 出现 genctr mismatch 的无效 CQE，随后 ext4 报告损坏，
          最终 panic 在 blk_mq_complete_request_remote。
      - label: 效益或下一步
        text: >-
          目前是报告线程，等 NVMe 维护者定位；如果你在跑 7.4-rc，注意这块盘。
    relevance: >-
      数据损坏级别的报告，值得盯着结论——SSD 固件/驱动边界的 bug 往往波及面很大。
    link: "https://lore.kernel.org/linux-block/<179700979056.283835.5358367543506082107@gribouille.eu>/"

  - type: divider
    label: "📰 PCI"
    kind: section
  - type: highlight
    title: "PCI 12 补丁收敛 endpoint 与 IRQ 拆除、边界检查"
    meta: "〔12-12 00:27 北京〕· [PATCH 00/12] PCI: Fix endpoint, IRQ teardown, and bounds issues"
    points:
      - label: 定位
        text: >-
          PCI endpoint 框架与 IRQ 资源拆除路径。
      - label: 做法
        text: >-
          12 个补丁集中修 endpoint 资源释放顺序、IRQ teardown 与若干边界检查。
      - label: 效益或下一步
        text: >-
          减少 remove/unbind 路径上的泄漏与越界；同日的 [GIT PULL] PCI fixes for v7.4 是 7.4-rc7 的常规修复合集。
    relevance: >-
      热插拔与 unbind 测试是嵌入式 PCIe（含 RK3588 host）的常考题。
    link: "https://lore.kernel.org/linux-pci/<20261211162734.32596-1-lee@kernel.org>/"

  - type: divider
    label: "📰 Rust"
    kind: section
  - type: highlight
    title: "Rust 的 workqueue 抽象 v5：OwnedQueue 与 ScopedWork"
    meta: "〔12-11 21:27 北京〕· [PATCH v5 0/5] workqueue: OwnedQueue and ScopedWork"
    points:
      - label: 定位
        text: >-
          Rust 对内核 workqueue 的安全抽象层。
      - label: 做法
        text: >-
          OwnedQueue（拥有型队列）与 ScopedWork（保证在作用域结束前完成的工作）两个抽象，
          5 个补丁走到 v5；同日 rust_binder 还有成串的修复补丁投递。
      - label: 效益或下一步
        text: >-
          Rust 驱动能在编译期约束 work 的生命周期，不用手写 unsafe 胶水；v5 评审中。
    relevance: >-
      Rust 驱动从「能写」走向「好用」的一步——工作队列是驱动里最常见的基础设施。
    link: "https://lore.kernel.org/rust-for-linux/<20261211-rust-workqueue-v5-0-c9f03cb01d5b@google.com>/"

  - type: divider
    label: "📰 sched"
    kind: section
  - type: highlight
    title: "SCHED_DEADLINE 的带宽核算修到 v15：58 个补丁"
    meta: "〔12-12 01:03 北京〕· [PATCH v15 00/58] sched/deadline: bandwidth accounting fixes and selftests"
    points:
      - label: 定位
        text: >-
          deadline 调度的带宽核算与准入控制（admission control）。
      - label: 做法
        text: >-
          58 个补丁修复记账错误并补齐 selftests；已迭代 15 轮。
      - label: 效益或下一步
        text: >-
          RT 任务组的带宽不再被错误超卖或欠账；15 轮的体量说明问题复杂、评审严格。
    relevance: >-
      实时任务的可预测性靠带宽准入兜底——RT 用户直接受益。
    link: "https://lore.kernel.org/linux-rt-devel/<cover.1797008330.git.mathieu.desnoyers@efficios.com>/"

  - type: more
    title: "更多动态"
    items:
      - link: "https://lore.kernel.org/dri-devel/<20261211065042.961733-1-matthew.brost@intel.com>/"
        text: "DRM：ttm/xe 前台高阶回收与 BO 碎片整理重构 v8（29 补丁）"
        time: "12-11 14:51"
      - link: "https://lore.kernel.org/dri-devel/<20261211-b4-r000-switch-v2-0-0b869dcbefec@nvidia.com>/"
        text: "DRM：nova-core 切到 r000 GSP 固件 v2（17 补丁）"
        time: "12-11 14:09"
      - link: "https://lore.kernel.org/dri-devel/<20261211173508.259296-1-liviu.dudau@arm.com>/"
        text: "DRM：panthor 固件接口 FW2.0 RFC"
        time: "12-12 01:35"
      - link: "https://lore.kernel.org/linux-fsdevel/<20261211010633.502503-1-slava@dubeyko.com>/"
        text: "fs：hfsplus/hfs 常规文件 I/O 转 iomap v6（11 补丁）"
        time: "12-11 09:06"
      - link: "https://lore.kernel.org/linux-fsdevel/<20261211-inode-budget-send-v1-0-9558180a3c8e@gmail.com>/"
        text: "fs：fuse/virtiofs 按连接水位回收闲置 inode RFC"
        time: "12-12 03:42"
      - link: "https://lore.kernel.org/netdev/<20261211-stmmac-rx-mb-v15-0-ab1c157583c7@oss.qualcomm.com>/"
        text: "net：stmmac XDP RX 多缓冲支持 v15"
        time: "12-11 18:27"
      - link: "https://lore.kernel.org/rust-for-linux/<20261211-binder-review-24-v1-1-e6503ff49167@gmail.com>/"
        text: "Rust：rust_binder 错误上报修复成串投递（BR_FAILED_REPLY 等）"
        time: "12-11 21:07"
      - link: "https://lore.kernel.org/linux-pci/<20261211-b4-rockchip-pcie-hib-v2-1-22ec8411a23b@iav.lv>/"
        text: "PCI：rockchip-host 修复 endpoint 处于 D0 时的休眠 v2"
        time: "12-11 11:51"

  - type: divider
    label: "📌 机制雷达：4 条跨域大改动"
    kind: primary
  - type: toc
    items:
      - label: IRQ 初始化顺序修复潮
        text: >-
          同一天 20+ 封邮件、跨 net/media/iio/dmaengine/drm/fbdev 六个子系统：
          把 request_irq() 挪到锁/completion/定时器/驱动状态初始化之后，避免中断先于状态就绪到达；
          多数来自同一位贡献者的树内巡检。
          · <a href="https://lore.kernel.org/netdev/<20261211192045.2237063-1-yuanfuxie@stu.pku.edu.cn>/">ravb</a>
          · <a href="https://lore.kernel.org/linux-media/<20261211192648.2249975-1-yuanfuxie@stu.pku.edu.cn>/">tegra-vde</a>
          · <a href="https://lore.kernel.org/lkml/<20261211192729.2254076-1-yuanfuxie@stu.pku.edu.cn>/">opt4060</a>
      - label: genirq/irqdomain 拆装契约
        text: >-
          redirect 中断上禁止安装 chained handler；irq_domain_info 增加 store_domain；
          并补上 map/unmap/alloc/free 的串行化与拆装顺序文档——IRQ 核心的拆装契约第一次写清楚。
          · <a href="https://lore.kernel.org/linux-arch/<20261211162752.390735087@kernel.org>/">原文</a>
      - label: DRBD 9 rework v6
        text: >-
          分布式块设备 DRBD 的 9.x 重构走到 v6（21 补丁）；存储传输层的大改，仍在 netdev 评审。
          · <a href="https://lore.kernel.org/netdev/<20261211175147.688458-1-christoph.boehmwalder@linbit.com>/">原文</a>
      - label: lean-virtio 可执行规范
        text: >-
          VIRTIO 1.4 出现可执行的 Lean 4 规范（ANNOUNCE）——规范从文字走向可验证模型，
          对虚拟化驱动开发者是长期利好。
          · <a href="https://lore.kernel.org/virtio-dev/<20261209164510.4145983-1-keiichiw@google.com>/">原文</a>

  - type: divider
    label: "📖 本期概念速查"
    kind: primary
  - type: toc
    items:
      - label: 私有 NUMA 节点
        text: >-
          NUMA 节点的一种新归属——内存归 buddy 管，但普通分配不会落上去，通用 MM 服务除非节点 opt-in 否则绕开。
      - label: N_MEMORY_COMMON / N_MEMORY_PRIVATE
        text: 把原 N_MEMORY 状态位拆成「mm 管理的普通内存」与「节点私有内存」两态。
      - label: ZONE_DEVICE
        text: 设备内存所在的 zone；有 struct page，但不在 buddy 的常规分配路径里。
      - label: dma_shared_buf
        text: dma-buf 新引入的不透明对象，表示「为某个导入方映射好的缓冲区」，携带映射类型。
      - label: sg_table
        text: scatter-gather 表，dma-buf 沿用至今的映射载体，本系列要把它替换掉。
      - label: state readout
        text: 从硬件寄存器读回实际生效的配置，重建成 DRM atomic state。
      - label: rkvdec / RCB
        text: Rockchip 视频解码器；RCB（Row and Cols Buffer）是它解码所需的内部行/列缓冲。
      - label: CCI
        text: Camera Control Interface，I2C 上的相机控制总线；Hawi 系列给它加新 compatible。

  - type: closing
    tagline: "如果对你有用，点个赞，或转给需要的朋友。"
    source: "数据来源：lore.kernel.org（全内核 13 列表）· 北京时间"
---
