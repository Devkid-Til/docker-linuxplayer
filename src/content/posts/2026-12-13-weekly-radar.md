---
title: "内核周报：dma-buf 拆掉 sg_table；Private NUMA 把 HBM 划出公共内存池"
date: "2026-12-13"
desc: "dma-buf 17 帖重构、Private NUMA 65 帖；page_pool 上 2 MiB RX；18 个重点系列三镜像反查均未合入。"
column: "weekly"
tags: ["内存管理", "架构动向", "PCI/总线", "版本/发布"]
blocks:
  - type: hook
    text: >-
      本周两条主线：一是 <strong>dma-buf 用 dma_shared_buf 和 dma_addr_list 把 sg_table 请出历史舞台</strong>；
      二是 <strong>Private NUMA 把 HBM/加速器内存交回 buddy，却不许普通分配碰</strong>。背景板是 v7.5 合并窗口前的 Rust pull 潮，以及 7.4-rc7 的修复收尾。

  - type: image
    src: "http://kernelplayer.oss-cn-beijing.aliyuncs.com/kernel-blog/2026-12-13/cover-week.png"
    alt: "封面 · 12月13日 · 每周全局雷达"

  - type: divider
    label: "📌 本周导读"
    kind: primary
  - type: toc
    items:
      - label: "窗口"
        text: "12-07（周一）~ 12-13（周日）· 板块热度 7 天累计；补丁窗口 T168h，高频列表按最近 400 条截断（net/lkml/DRM 实际只覆盖近一两天）"
      - label: "头条"
        text: "dma-buf 17 帖重构导入/导出契约；Private NUMA v7 65 帖拆分 N_MEMORY 语义"
      - label: "最活跃"
        text: "net 5127 · mm 2821 · DRM 2669；12 板块合计 16160，较上周的 17065 回落约 5%"
      - label: "趋势"
        text: "数据结构换代（sg_table → dma_addr_list）、内存分层（private NUMA / page_pool 大页）、Rust 基础设施成建制进 7.5"

  - type: divider
    label: "💡 本周头条"
    kind: primary

  - type: headline
    title: "dma-buf 开始拆掉 sg_table：导出方和导入方改谈 dma_shared_buf"
    meta: "〔12-11 16:32 北京〕· [PATCH 00/17] dma-buf: Introduce dma_shared_buf and dma_addr_list to replace sg_table · Alistair Popple（NVIDIA）"
    points:
      - label: "现状"
        text: "dma-buf 的导入方（V4L2、DRM、VFIO、RDMA）长期把 sg_table 当通用搬运单：导出方把 buffer 拆成物理页散列表，导入方再自己拼 DMA 映射；P2PDMA、iommufd 等特殊路径各自在这张表上打补丁。"
      - label: "痛点"
        text: "物理页布局泄漏给导入方，双方数据类型耦合；iommufd 和 vfio 还维护着私有的互连映射接口；sg_table 本身成了 dma-buf 继续演进的瓶颈。同周 LWN 的《A step toward scatterlist removal》讲的正是这条线。"
      - label: "方案"
        text: "17 帖引入 dma_shared_buf：一个对导入方和导出方都不透明的句柄，由导出方创建、映射、释放；导入方传「我能接受哪些映射类型」的位图，再用 dma_addr_list 读地址。dma_buf_ops 新增 map()/unmap()，同时保留 dma_buf_map_sgt() 兼容未转换的导入方。首批转换 vfio/pci、RDMA/uverbs、Xe 与 iommufd。"
      - label: "为什么"
        text: "继续保留「导出方负责映射、导入方只读地址」的旧契约（Christian König 与 Dave Airlie 的要求），不引入中间层；PCIe P2P 拆成独立映射类型；iommufd 改走和其他导入方相同的路径，私有接口随之删除。"
      - label: "效益"
        text: "导入/导出双方的数据类型被隔离，设备只拿到自己声明支持的地址形式；sg_table 从 dma-buf 全面退场成为可达目标。本系列还顺带改动 videobuf2、io_uring zcrx、net devmem、NVMe 等使用点。"
      - label: "下一步"
        text: "v1 刚发出，已有 Intel 侧评审回复；buffer placement 明确留给后续系列。方向性改动，短期不会合入，评审过程本身值得跟。"
    verdict: "sg_table 是 DMA 生态二十年的地基之一，这次不是修修补补，而是重画导入/导出契约。"
    link: "https://lore.kernel.org/linux-media/<20261211-dmabuf_shared_buf-v1-0-7bb2331c1de5@nvidia.com>/"

  - type: headline
    title: "Private NUMA nodes：HBM 和加速器内存进 buddy，但普通分配永远落不上去"
    meta: "〔12-11 15:05 北京〕· [PATCH v7 00/65] Private NUMA nodes"
    points:
      - label: "现状"
        text: "HBM、GPU/加速器一致内存、驱动自管的设备内存，今天只有两条路：当普通 System RAM，任何分配都可能回落到它上面；或者走 ZONE_DEVICE，buddy 分配器和 MM 服务完全不可用。"
      - label: "痛点"
        text: "两端都不合适——普通 RAM 会被通用分配污染，ZONE_DEVICE 又失去回收、迁移、compaction 这些现成机制，驱动只能自己造轮子。"
      - label: "方案"
        text: "把 N_MEMORY 拆成 N_MEMORY_COMMON 与 N_MEMORY_PRIVATE：私有节点的内存仍由 buddy 管理，但不在任何 fallback zonelist 上，只能经显式 placement 的私有 zonelist 分配；MM 服务遍历 folio 时用 folio_is_common_memory() 跳过，类似今天跳过 ZONE_DEVICE。后续补 N_MEMORY_RECLAIM/COMPACTION/MEMPOLICY 特性位，让节点所有者按服务 opt-in。"
      - label: "为什么"
        text: "不是再造一种 ZONE_DEVICE，而是复用 buddy + MM 的成熟服务；用 zonelist 做隔离，普通分配在机制上就无法误入私有内存。"
      - label: "效益"
        text: "HBM/CXL/加速器可以把内存暴露成 NUMA 节点而不污染通用分配池；回收、迁移、compaction 等服务可按需逐个启用。"
      - label: "下一步"
        text: "v7 共 65 帖，前 27 帖可独立评审合并；其余是私有节点特性、私有内存热插拔、dax/kmem 私有模式与 selftests。"
    verdict: "把「节点有内存」和「mm 管这块内存」拆开，是 NUMA 模型近几年少见的底层语义改动。"
    link: "https://lore.kernel.org/linux-fsdevel/<20261211-private-numa-nodes-v7-0-1be29f58c80f@gourry.net>/"

  - type: divider
    label: "📊 板块热度"
    kind: section
  - type: image
    src: "http://kernelplayer.oss-cn-beijing.aliyuncs.com/kernel-blog/2026-12-13/board-heat-week.png"
    alt: "板块热度条形图 · 本周（周一~今日）"
  - type: paragraph
    text: >-
      本周 7 天累计：net 5127、mm 2821、DRM 2669、fs 1290、media 1012、PCI 1007、LSM 567、block 500、Rust 491、rt 351、arch 322、virtio 3，合计 16160。net 继续领跑（较上周 4875 涨 5%），mm 从 3200 回落到 2821，DRM 基本持平。高频列表受 400 条截断限制，net/lkml/DRM 只代表最近一两天；中低频板块（arch/rt/virtio）覆盖整周。

  - type: divider
    label: "📰 media 视频采集"
    kind: section
  - type: toc
    items:
      - label: "rkcif 丢行恢复 v2"
        text: "Rockchip 采集驱动 6 帖：修 MIPI 停止路径与中断锁、按流写使能掩码、统计 VICAP 错误、连续两帧行号偏移就重启流、抬高 DMA 写优先级；Synopsys CSI-2 RX 同时开始统计 err1/err2。RK3568 上的停止死锁已被实测修复 · <a href=\"https://lore.kernel.org/linux-media/<cover.1797085955.git.daniel@makrotopia.org>/\">原文</a>"
      - label: "Fault-Tolerant V4L2 RFC v3"
        text: "V4L2 假定 pipeline 实体永远在场——汽车摄像头损坏或断连时，一个缺失传感器就能让整条链路建不起来。RFC 让 v4l2-async 容忍缺失实体；示例拓扑正是 imx219 + ds90ub953/960 的 GMSL2 链路 · <a href=\"https://lore.kernel.org/linux-media/<xhkdbpkv9ntdx.fsf@mkorpers-koolstof.csb>/\">原文</a>"
      - label: "rkvdec 多核 v3"
        text: "双解码核只暴露一个 v4l2 设备，不同 stream 并行、同一 stream 仍只用一核；顺带修 RCB 尺寸、SRAM 改用 DMA API、所有核共享全局 IOMMU 域。RK3588 这类双核 VPU 直接受益 · <a href=\"https://lore.kernel.org/linux-media/<20261211-rkvdec-multicore-v3-0-4046795546a1@collabora.com>/\">原文</a>"
      - label: "v4l2 fdinfo v7"
        text: "把每个 v4l2 实例的队列与在途 buffer 信息暴露到 fdinfo，便于排查摄像头 pipeline 占用 · <a href=\"https://lore.kernel.org/linux-media/<20261209-v4l2-add-fdinfo-v7-0-ae4a290985b7@collabora.com>/\">原文</a>"
      - label: "LC89821x VCM"
        text: "新增 ON Semiconductor 音圈马达驱动及 DT bindings（2 帖） · <a href=\"https://lore.kernel.org/linux-media/<20261212-lc89821x-v1-0-6cf5f1e1f5e0@altlinux.org>/\">原文</a>"

  - type: divider
    label: "📰 DRM 显示与 GPU"
    kind: section
  - type: toc
    items:
      - label: "KMS state readout v11"
        text: "把 i915 的 fastboot 思路做成 KMS 通用基础设施（30 帖）：驱动提供 readout hook，开机从硬件读回初始 atomic state，跳过首次 modeset；同一套 hook 还能在非阻塞 commit 后回读比对。TIDSS + SK-AM62 实测，覆盖 bridge、panel、connector · <a href=\"https://lore.kernel.org/dri-devel/<20261211-drm-state-readout-v11-0-7f0b26824fa4@kernel.org>/\">原文</a>"
      - label: "dw-dp v13（Rockchip）"
        text: "Synopsys DisplayPort 控制器为 Rockchip 平台做的一轮系统性改进（23 帖）：AUX 与资源生命周期修复、runtime/system PM、带外 HPD、音频、热插拔重训练 · <a href=\"https://lore.kernel.org/dri-devel/<20261212-synopsys-dw-dp-improvements-v13-0-0570a9844237@collabora.com>/\">原文</a>"
      - label: "panthor 分区 + FW2.0"
        text: "一面是 Mali v15-AE 的 GPU 分区支持（资源组发现/分配、AMBA/L2 按组配置、runtime 仲裁 sysfs），一面是 FW2.0 RFC（动态固件段、ASID、groups/streams 动态分配） · <a href=\"https://lore.kernel.org/dri-devel/<20261211160642.652431-1-karunika.choo@arm.com>/\">分区</a> · <a href=\"https://lore.kernel.org/dri-devel/<20261211173508.259296-1-liviu.dudau@arm.com>/\">FW2.0</a>"
      - label: "msm VM_BIND v8"
        text: "修复 VM_BIND 的 job/queue/entity 生命周期：unmap 出错标记 VM 不可用、被杀 job 的 pin 与 ops 释放、阻止跨 VM 映射 _NO_SHARE 对象、排队中的 unmap 对象保 pin、先销毁实体再停 scheduler · <a href=\"https://lore.kernel.org/dri-devel/<20261212101152.1472-1-arpe1618@gmail.com>/\">原文</a>"
      - label: "meson HDMI PLL 上 CCF v2"
        text: "RFC/RFT 18 帖：让 common clock framework 接管 GXBB/GXL/G12A 的 HDMI PLL 与 VPU VCLK 树，替代 drm/meson 内部时钟代码 · <a href=\"https://lore.kernel.org/dri-devel/<20261212-aml_pll_clock-v2-0-e23b60e8a3d8@aliel.fr>/\">原文</a>"

  - type: divider
    label: "📰 mm 内存管理"
    kind: section
  - type: toc
    items:
      - label: "zram/zsmalloc 大 folio 压缩 RFC v6"
        text: "为 large folio 做多页压缩，zram 不再逐 4K 处理，减少元数据与压缩次数（4 帖） · <a href=\"https://lore.kernel.org/linux-mm/<20261212110548.2540976-1-nzzhao.sigma@gmail.com>/\">原文</a>"
      - label: "zswap 批量释放 RFC"
        text: "invalidation 路径改成批量释放 zswap entry（10 帖），压低逐条释放的管理开销 · <a href=\"https://lore.kernel.org/linux-mm/<20261211163954.2782889-1-yosry@kernel.org>/\">原文</a>"
      - label: "page_counter stock v10"
        text: "把 per-CPU stock 从 mem_cgroup 移到 page_counter（7 帖），memcg 计费路径继续瘦身 · <a href=\"https://lore.kernel.org/linux-mm/<20261211163455.2088401-1-joshua.hahnjy@gmail.com>/\">原文</a>"
      - label: "mempolicy / memory-tier 修复"
        text: "修 mempolicy 位图与 memory-tier 状态处理（6 帖） · <a href=\"https://lore.kernel.org/linux-mm/<20261211-mempolicy-fixes-v1-0-25d5529aa0d6@gourry.net>/\">原文</a>"
      - label: "MADV_UNFREE RFC"
        text: "给 MADV_FREE 增加反向操作：把尚未回收的页保留下来，避免下一步操作前被悄悄丢掉（5 帖） · <a href=\"https://lore.kernel.org/linux-arch/<20261209183228.1312235-1-liam@infradead.org>/\">原文</a>"
      - label: "THP 标签随数据清零"
        text: "匿名 THP 缺页时让 MTE 标签与数据一起清零，不再分两步初始化（4 帖） · <a href=\"https://lore.kernel.org/linux-mm/<20261211-mm-zero-thp-tags-with-data-v1-0-7503207c0d31@google.com>/\">原文</a>"

  - type: divider
    label: "📰 PCI / 总线"
    kind: section
  - type: toc
    items:
      - label: "rcar-gen4 链路恢复 v7"
        text: "17 帖把 Root Port 的链路故障处理补齐：link down 检测与复位、AER/PME/带宽通知路由到虚拟 RP IRQ、Gen5 PHY 初始化失败时的复位时序 · <a href=\"https://lore.kernel.org/linux-pci/<20261210072951.3662349-1-den@valinux.co.jp>/\">原文</a>"
      - label: "endpoint / IRQ 拆除修复"
        text: "12 帖集中修 endpoint 与 IRQ teardown 的边界问题，属于 7.4/7.5 修复窗口的收尾 · <a href=\"https://lore.kernel.org/linux-pci/<20261211162734.32596-1-lee@kernel.org>/\">原文</a>"
      - label: "ASPM 桥移除释放链路"
        text: "桥设备移除时释放它的 ASPM 链路状态，避免残留状态影响后续链路管理 · <a href=\"https://lore.kernel.org/linux-pci/<20261210122521.17130-1-jorge.barnaby@gmail.com>/\">原文</a>"
      - label: "mvebu PERST# 复位"
        text: "用 PERST# 复位 mvebu Root Port（v3，3 帖） · <a href=\"https://lore.kernel.org/linux-pci/<20261210234128.373447-1-rosenp@gmail.com>/\">原文</a>"
      - label: "Cortina CS7542 host v5"
        text: "CS7542 PCIe host 与 PHY 支持推进到 v5（7 帖） · <a href=\"https://lore.kernel.org/linux-pci/<20261212-b4-cs7542-pcie-v5-0-896fa694d6f6@gmail.com>/\">原文</a>"

  - type: divider
    label: "📰 net 网络"
    kind: section
  - type: toc
    items:
      - label: "page_pool 2 MiB RX 块 RFC"
        text: "IOMMU 隔离下 4K 逐页 map/unmap 造成 IOTLB 抖动。netdev_dma provider 用 2 MiB DMA 映射大页供给 page_pool；2×200G IDPF + SMMUv3 实测 RX 双 NIC 388 Gbps/12.4 核（4K 方案 370/16.0），IOTLB miss 从 14.0M/s 降到 0.95M/s。TX 路径留给下一系列 · <a href=\"https://lore.kernel.org/netdev/<20261212010810.3436586-1-namangulati@google.com>/\">原文</a>"
      - label: "mt7530 MT7620 内置交换机 RFC v4"
        text: "让 DSA 的 mt7530 驱动支持 MT7620A/N 片内交换机（8 帖） · <a href=\"https://lore.kernel.org/netdev/<20261212-mt7620-dsa-rfc-draft-20261208-v4-0-a2e0513944e9@gmail.com>/\">原文</a>"
      - label: "CS7542 网络引擎 v15"
        text: "Cortina CS7542 网络引擎支持推进到 v15（3 帖），与同周 PCIe host 系列配套 · <a href=\"https://lore.kernel.org/netdev/<20261212-b4-cs7542-ethernet-v15-0-97afd80ff2b3@gmail.com>/\">原文</a>"
      - label: "RTL8367S-VB v23"
        text: "realtek rtl8365mb 驱动补 RTL8367S-VB 支持，已经迭代到第 23 版（15 帖） · <a href=\"https://lore.kernel.org/netdev/<c445d2af-893b-4249-ae28-765837afb33f@yahoo.com>/\">原文</a>"
      - label: "bridge switchdev hwdom 修复"
        text: "端口停止 offload 时修正 switchdev 的 hwdom 状态（v5，4 帖） · <a href=\"https://lore.kernel.org/netdev/<20261212010142.3570196-1-koralilgun@gmail.com>/\">原文</a>"
      - label: "virtio_net resume 修复"
        text: "resume 后恢复 RX filters 与 XDP（v2，3 帖） · <a href=\"https://lore.kernel.org/netdev/<20261212140643.47640-1-yanhaishuang@cmss.chinamobile.com>/\">原文</a>"

  - type: divider
    label: "📰 fs 文件系统"
    kind: section
  - type: toc
    items:
      - label: "fs-verity for XFS v22"
        text: "XFS 的 fs-verity 支持，采用 post-EOF Merkle 树，已推进到 v22（26 帖） · <a href=\"https://lore.kernel.org/linux-fsdevel/<20261211233232.76047-1-aalbersh@kernel.org>/\">原文</a>"
      - label: "hfsplus/hfs 转 iomap v6"
        text: "两个老文件系统把常规文件 I/O 迁到 iomap（11 帖） · <a href=\"https://lore.kernel.org/linux-fsdevel/<20261211010633.502503-1-slava@dubeyko.com>/\">原文</a>"
      - label: "ntfs 延迟分配修复 v9"
        text: "NTFS 延迟分配记账与 stale data 修复推进到 v9（18 帖） · <a href=\"https://lore.kernel.org/linux-fsdevel/<20261211-b4-ntfs-delalloc-fixes-v9-0-989a44664d2d@proton.me>/\">原文</a>"
      - label: "iomap 致命信号停止清零 RFC v4"
        text: "重新讨论致命信号下 iomap 是否应停止清零，避免留下部分初始化的页（3 帖） · <a href=\"https://lore.kernel.org/linux-fsdevel/<20261212-b4-ext4-eintr-v4-0-08bf52277046@northecho.dev>/\">原文</a>"
      - label: "fs/dax PMD 降级修复 v4"
        text: "修 PTE CoW 与共享读缺页时的 PMD 降级问题（2 帖） · <a href=\"https://lore.kernel.org/linux-fsdevel/<20261212-dax-shared-read-v2-v4-0-3de41170dc3a@echophase.com>/\">原文</a>"

  - type: divider
    label: "📰 virtio"
    kind: section
  - type: toc
    items:
      - label: "lean-virtio 发布"
        text: "Google 发布 VIRTIO 1.4 CS01 的可执行 Lean 4 规范：覆盖 Split/Packed virtqueue、PCI/MMIO 传输、Console/Entropy；形式化过程中找出 26 处歧义/疏漏/规范 bug（例如 Split used-ring 消费端伪代码缺读屏障），并计划用 Aeneas 验证 virtio-drivers 与 crosvm、把规范当差分测试 oracle · <a href=\"https://lore.kernel.org/virtio-dev/<20261209164510.4145983-1-keiichiw@google.com>/\">原文</a>"
      - label: "跨界 virtio 动态"
        text: "virtio_blk 增加 FUA 写支持（v4，见 block 章） · <a href=\"https://lore.kernel.org/linux-block/<20261211070740.318433-1-afaria@redhat.com>/\">原文</a>"

  - type: divider
    label: "📰 Rust"
    kind: section
  - type: toc
    items:
      - label: "v7.5-rc1 Rust pull 潮"
        text: "合并窗口前，configfs、pin-init、DRM Rust、xarray、timekeeping、synchronization 六个方向先后发出 v7.5-rc1 pull，Rust 基础设施开始按子系统成建制进入主线 · <a href=\"https://lore.kernel.org/rust-for-linux/<DNFNA07IE3X4.HSZ83HQJBK5D@kernel.org>/\">原文</a>"
      - label: "Rust VFIO PCI v6"
        text: "7 帖 Rust VFIO 抽象：通用 VFIO device 处理 + PCI 设备支持 · <a href=\"https://lore.kernel.org/rust-for-linux/<20261210154611.2648364-1-xinmengs@nvidia.com>/\">原文</a>"
      - label: "nova-core 换 r000 固件 v2"
        text: "Rust nouveau 驱动切到 r000 GSP 固件（17 帖） · <a href=\"https://lore.kernel.org/rust-for-linux/<20261211-b4-r000-switch-v2-0-0b869dcbefec@nvidia.com>/\">原文</a>"
      - label: "Ownable v23"
        text: "rust: Ownable trait 与 Owned 类型推进到 v23（5 帖） · <a href=\"https://lore.kernel.org/rust-for-linux/<20261209-unique-ref-v23-0-e0aaf7edc1b5@kernel.org>/\">原文</a>"
      - label: "SPI / workqueue / binder"
        text: "SPI 驱动抽象 v9（4 帖）、OwnedQueue 与 ScopedWork v5（5 帖）、rust_binder 线程组检查修复（2 帖） · <a href=\"https://lore.kernel.org/rust-for-linux/<tencent_2480D8EDC49EBB843429CBBD3C58D309AE06@qq.com>/\">SPI</a> · <a href=\"https://lore.kernel.org/rust-for-linux/<20261211-rust-workqueue-v5-0-c9f03cb01d5b@google.com>/\">workqueue</a>"

  - type: divider
    label: "📰 LSM 安全"
    kind: section
  - type: toc
    items:
      - label: "KEYS 删除 key_type_dead v8"
        text: "让 key 与 keyring restriction 直接 pin 住提供 key type 的模块直到 GC 释放，从而删掉 key_type_dead 和多轮 teardown（14 帖）；用户可见变化是 key 还 pin 着模块时 rmmod 会失败，NVMe PSK 等需要拆成独立模块 · <a href=\"https://lore.kernel.org/linux-security-module/<20261212225653.4053928-1-jarkko@kernel.org>/\">原文</a>"
      - label: "exec_update_lock 减负 RFC v3"
        text: "把会睡眠的工作移出 exec_update_lock（26 帖），exec 路径的锁窗口继续收窄 · <a href=\"https://lore.kernel.org/linux-security-module/<20261209-work-exec-update_lock-v3-0-c581732d7247@kernel.org>/\">原文</a>"
      - label: "landlock 根目录修复"
        text: "修 reparenting 检查忽略根目录规则的漏洞（2 帖）；同周还有 TSYNC 不再依赖 exec_update_lock 的序列化方案 · <a href=\"https://lore.kernel.org/linux-security-module/<20261212010238.1210-1-zcgao@amazon.com>/\">原文</a>"
      - label: "mseal sysmap v4"
        text: "系统映射封存策略改为可在启动时选择（4 帖），讨论持续多轮 · <a href=\"https://lore.kernel.org/linux-security-module/<cover.1796862702.git.chris@chrisdown.name>/\">原文</a>"
      - label: "网络命名空间委派 RFC"
        text: "无 CAP_SYS_ADMIN 也能委派进入网络命名空间 · <a href=\"https://lore.kernel.org/linux-security-module/<010201a25f722c90-0c396e17-2e43-48ac-b124-6c640f9a71fc-000000@eu-west-1.amazonses.com>/\">原文</a>"
      - label: "TLS 会话标签 v4"
        text: "把 TLS session tag 传给上层消费者，供 NFSD 使用（10 帖） · <a href=\"https://lore.kernel.org/linux-security-module/<20261211-tls-session-tags-v4-0-849356f6c73c@kernel.org>/\">原文</a>"

  - type: divider
    label: "📰 block 块层"
    kind: section
  - type: toc
    items:
      - label: "DRBD 9 rework v6"
        text: "把树内 DRBD 8.4 直接升级到 DRBD 9（21 帖）：多对等复制、传输抽象 + TCP、新状态机与元数据格式、可选 8.4 兼容层。现有 userspace 不用改——drbd netlink 家族仍是 v1，新工具走 YNL 定义的 drbd2；改造期间驱动先标 BROKEN · <a href=\"https://lore.kernel.org/linux-block/<20261211175147.688458-1-christoph.boehmwalder@linbit.com>/\">原文</a>"
      - label: "virtio_blk FUA v4"
        text: "virtio_blk 增加 FUA 写支持（2 帖） · <a href=\"https://lore.kernel.org/linux-block/<20261211070740.318433-1-afaria@redhat.com>/\">原文</a>"
      - label: "ublk 大逻辑块 V2"
        text: "ublk 支持大于 PAGE_SIZE 的逻辑块大小（4 帖） · <a href=\"https://lore.kernel.org/linux-block/<20261209044821.1293652-1-tom.leiming@gmail.com>/\">原文</a>"
      - label: "blk-cgroup 降本"
        text: "把 blkcg 存进 bio 以准备 blkcg_mutex 转换（v5，4 帖），另一路把 BLK_CGROUP=y 的 per-bio 成本继续压低（v2，4 帖） · <a href=\"https://lore.kernel.org/linux-block/<20261210160412.1005619-1-yukuai@kernel.org>/\">原文</a>"
      - label: "zsmalloc 延迟压缩 RFC v4"
        text: "用延迟 compaction 取代 shrinker（5 帖），zsmalloc 回收路径重构 · <a href=\"https://lore.kernel.org/linux-block/<20261209064551.1637354-1-senozhatsky@chromium.org>/\">原文</a>"

  - type: divider
    label: "📰 arch 架构"
    kind: section
  - type: toc
    items:
      - label: "riscv percpu 优化 v13"
        text: "RISC-V 的 percpu 访问优化推进到 v13（10 帖） · <a href=\"https://lore.kernel.org/linux-arch/<20261207023553.4591-1-cuiyunhui@bytedance.com>/\">原文</a>"
      - label: "串口原子帧发送 v2"
        text: "8250 DMA + io_uring 实现串口原子帧发送（8 帖），把 io_uring 推进到字符设备 · <a href=\"https://lore.kernel.org/linux-arch/<20261210-submit-serial-framed-tx-v1-v2-0-60c1edb6974d@gmail.com>/\">原文</a>"
      - label: "runfd v12"
        text: "staged PID 1 execution 推进到 v12（30 帖）：命名空间与根文件系统先用 fd 搭好，再启动第一个进程 · <a href=\"https://lore.kernel.org/linux-arch/<20261208144501.1176622-1-jarkko@kernel.org>/\">原文</a>"
      - label: "kprobes optprobe 修复 v6"
        text: "修 optprobe 冷却、复用以及 disarm 后的 enable_kprobe()（5 帖） · <a href=\"https://lore.kernel.org/linux-arch/<20261212110432.59937-1-mhiramat@kernel.org>/\">原文</a>"
      - label: "arm64 fixmap TLB 批量失效"
        text: "PTE fixmap 映射的 TLB 失效改为批量执行（2 帖） · <a href=\"https://lore.kernel.org/linux-arch/<20261212031551.3120295-1-linu.cherian@arm.com>/\">原文</a>"

  - type: divider
    label: "📰 rt 实时调度"
    kind: section
  - type: toc
    items:
      - label: "sched/deadline 记账修复 v15"
        text: "58 帖、42 个 SCHED_DEADLINE 修复：total_bw 错误会让根域超容量接纳或拒绝本可容纳的任务；running_bw/this_bw/extra_bw 错误会让 RECLAIM 任务多拿/少拿带宽、schedutil 卡在高频；部分 bug 可让任务超出预留运行时甚至永远跑不到，rt_mutex 还出现过 deadline donor 的 UAF（KASAN 报告）。v15 新增 7 帖、拆分 7 帖，并附带 selftests · <a href=\"https://lore.kernel.org/linux-rt-devel/<cover.1797008330.git.mathieu.desnoyers@efficios.com>/\">原文</a>"
      - label: "rtmutex 优先级继承修复 v3"
        text: "priority inheritance 修复与测试（8 帖） · <a href=\"https://lore.kernel.org/linux-rt-devel/<20261209165638.570115-1-mathieu.desnoyers@efficios.com>/\">原文</a>"
      - label: "PREEMPT_RT 活锁 RFC"
        text: "无锁 page cache 查找与 folio 冻结→移除窗口之间可能活锁 · <a href=\"https://lore.kernel.org/linux-rt-devel/<5e2579d3df16445ca38456ee5093cd12@xiaomi.com>/\">原文</a>"
      - label: "stmmac safety IRQ 回归 v3"
        text: "修 dedicated safety IRQ 支持引入的回归（2 帖） · <a href=\"https://lore.kernel.org/linux-rt-devel/<20261211-safety_fix-v3-0-b083bfdba935@oss.qualcomm.com>/\">原文</a>"

  - type: divider
    label: "📰 LWN / 本周综述"
    kind: section
  - type: paragraph
    text: >-
      本周 LWN 覆盖了与头条直接呼应的《A step toward scatterlist removal》，以及《Better response time on heterogeneous systems》《More debate around the hierarchical bandwidth server》两篇调度话题、《Progress in the slow removal of high memory》的内存横向、《Hardening system-call dispatch》的系统调用入口加固、《Added indirection allows for larger BPF programs》、《A new generation of futexes》、《Tainting (or not) on manual driver binding》、《Locking down hibernation for the winter》，还有一篇产业新闻《Synaptics patent claims stop work on DisplayLink drivers》。LWN 部分文章有订阅墙：标题可抓，正文可能需订阅，以上仅按标题归纳。

  - type: divider
    label: "🧭 合入状态"
    kind: section
  - type: toc
    items:
      - label: "反查口径"
        text: "对 18 个重点系列逐条执行 mirror-lookup.sh query：mainline 全历史 + linux-next + stable 三镜像，按 Message-Id 引用匹配"
      - label: "结论"
        text: "18 个系列全部 ⬜ mainline · ⬜ next · 🩹 stable 未回移植 —— 本周新帖尚未走完 review→维护者树→next→merge window，未命中是预期状态"
      - label: "头条两组"
        text: "dma-buf 17 帖、page_pool 2 MiB RX 8 帖：均未合入"
      - label: "显示三组"
        text: "KMS state readout v11、dw-dp v13、panthor 分区/FW2.0：均未合入"
      - label: "内存三组"
        text: "Private NUMA v7、page_counter v10、zram 大 folio v6：均未合入"
      - label: "其余"
        text: "rcar-gen4 v7、Rust VFIO v6、DRBD 9 v6、KEYS v8、exec_update_lock v3、fs-verity XFS v22、rkcif v2、rkvdec v3、FT V4L2 RFC、lean-virtio、landlock 修复：均未合入"
      - label: "注意"
        text: "反查是 mid 引用级匹配——补丁重发改了 Message-Id 会漏；发布几天的系列本来就该未命中，这里只作为「还没进队列」的事实记录"

  - type: divider
    label: "📰 架构动向"
    kind: section
  - type: toc
    items:
      - label: "数据结构换代"
        text: "sg_table 在 dma-buf 被 dma_shared_buf/dma_addr_list 取代，说明「把物理页布局暴露给上层」的老接口正在系统性退场"
      - label: "内存分层加深"
        text: "Private NUMA 拆分 N_MEMORY 语义、page_pool 用 2 MiB 大页喂 RX、zram 面向 large folio——三条线都在把内存按用途分域，而不是一锅大页池"
      - label: "硬件状态上移"
        text: "KMS state readout 把固件已设好的显示状态读回 KMS；dw-dp、panthor FW2.0、rcar-gen4 都在补运行时电源与固件/链路状态管理"
      - label: "Rust 成建制"
        text: "6 个子系统 pull 同向 7.5-rc1 汇聚，Rust 从「单点抽象」转为按子系统批量落地的节奏"
      - label: "容错成为需求"
        text: "Fault-Tolerant V4L2 直指汽车摄像头：pipeline 允许缺实体，这与 rkcif 的丢行恢复是同一类诉求的两个层级"

  - type: divider
    label: "📰 与你方向的交叉点"
    kind: section
  - type: toc
    items:
      - label: "GMSL2 链路"
        text: "Fault-Tolerant V4L2 的示例拓扑就是 imx219 → ds90ub953 → ds90ub960 → CSI-2 RX：做 GMSL2 摄像头的人会直接遇到「某个 sensor/串行器缺失导致整条 pipeline 建不起来」的问题"
      - label: "Rockchip camera"
        text: "rkcif 丢行恢复明确标注：RK3568/RK3588 的错误位和行计数布局取自 vendor kernel、尚未在主线硬件验证——这是可以接手的验证空档；v1 还修掉了 RK3568 上的停止死锁"
      - label: "dma-buf 影响面"
        text: "dma-buf 重构首批就改到 videobuf2 的 dma-sg/dma-contig 路径，V4L2 采集的 buffer 导入导出契约会跟着变，值得提前读"
      - label: "显示与编解码"
        text: "dw-dp v13 面向 Rockchip 平台的 DP 控制器（PM/音频/OOB HPD），rkvdec v3 把双核编解码器透明化，都是 RK3588 上能直接感知的改动"

  - type: divider
    label: "📖 本期概念速查"
    kind: primary
  - type: toc
    items:
      - label: "sg_table / scatterlist"
        text: "描述 buffer 物理页散列表的传统结构，dma-buf 长期以来导入导出的通用载体"
      - label: "dma_shared_buf / dma_addr_list"
        text: "前者是导出方创建、双方都不透明的映射句柄；后者是导入方读取的 DMA 地址列表"
      - label: "N_MEMORY_COMMON / N_MEMORY_PRIVATE"
        text: "Private NUMA 把「节点有内存」与「mm 管理这块内存」拆成两种状态，前者是公共池，后者只接受显式分配"
      - label: "zonelist"
        text: "分配器按节点优先级排列的候选列表；私有节点不在任何 fallback zonelist 上，普通分配无法落入"
      - label: "KMS state readout"
        text: "从硬件寄存器读回当前显示状态，构造初始 atomic state，跳过开机首次 modeset（i915 称之为 fastboot）"
      - label: "page_pool / IOTLB"
        text: "page_pool 是网卡收包页缓存；IOTLB 是 IOMMU 的地址转换缓存，逐页 map/unmap 会把它打爆"
      - label: "RCB"
        text: "rkvdec 的 Row and Cols Buffer，解码器内部 SRAM 缓冲；多核场景下尺寸与共享方式都要重算"
      - label: "key_type_dead"
        text: "KEYS 子系统为卸载模块保留的「死类型」过渡机制，本次系列的目标是把它删掉"
      - label: "DRBD 9"
        text: "DRBD 的现代版本：多对等复制、传输抽象、新状态机与元数据格式，树内一直停留在 8.4"
      - label: "Lean 4"
        text: "可执行的定理证明语言；lean-virtio 用它对 VIRTIO 规范做形式化并可当测试 oracle"

  - type: closing
    tagline: "如果对你有用，点个赞，或转给需要的朋友。"
    source: "数据来源：lore.kernel.org（全内核 13 列表）· 三镜像合入反查（mainline / next / stable）· 北京时间"
---
