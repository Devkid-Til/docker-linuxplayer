---
title: "dma-buf 要和 sg_table 说再见：16 帖 RFC 拆出新抽象；MGLRU-FG v7 携 10–50% 收益归来"
date: "2026-12-02"
desc: "12-02 雷达：NVIDIA 的 dma_shared_buf RFC 要把 sg_table 从 dma-buf 里移除；Kairui Song 的 MGLRU-FG v7 用「代际 + 引用计数」重定义冷热；PCI v7.3 的 EPYC Rome 启动挂死同日浮出。"
column: "daily"
tags: ["DRM", "mm", "media", "PCI", "net", "fs", "arch", "block", "Rust", "LSM"]
blocks:
  - type: hook
    text: >-
      今天两条主线：<strong>dma-buf 想把沿用了多年的 sg_table 换掉</strong>——NVIDIA 的 16 帖 RFC
      把「导出者怎么描述缓冲区」和「导入者怎么拿 DMA 地址」拆成两层；mm 侧 <strong>MGLRU-FG v7</strong>
      给 LRU 加上「频率」维度，宣称 10–50% 的性能或 IO 收益，顺带解开 Kubernetes working set
      统计不准的老结。

  - type: image
    src: "http://kernelplayer.oss-cn-beijing.aliyuncs.com/kernel-blog/2026-12-02/cover.png"
    alt: "封面 · 12月2日 · dma-buf 去 sg_table 化与 MGLRU-FG v7"

  - type: divider
    label: "📊 板块活跃度"
    kind: section
  - type: image
    src: "http://kernelplayer.oss-cn-beijing.aliyuncs.com/kernel-blog/2026-12-02/board-heat.png"
    alt: "板块活跃度条形图 · 12-02 近 24h"
  - type: paragraph
    text: >-
      近 24h 各板块真实计数：net 879 · mm 572 · DRM 462 · fs 251 · media 248 · arch 143 ·
      PCI 128 · rt 119 · block 105 · Rust 91 · LSM 60 · virtio 0（合计 3058）。
      比昨天（2467）涨约 24%：<strong>mm 333→572、arch 52→143、rt 52→119</strong>
      是主要增量；net 仍是第一大板块。

  - type: divider
    label: "🎬 今日导读"
    kind: primary
  - type: toc
    items:
      - label: 头条
        text: dma-buf 去 sg_table 化——dma_shared_buf + dma_addr_list 两个新抽象，16 帖 RFC 打样
      - label: 头条
        text: MGLRU-FG v7——代际 + 引用计数重定义冷热，10–50% 收益并修 K8s working set
      - label: 板块
        text: RK3588 VOP2 每端口独占 cluster、panthor 拆容器 fence、HVO arm64 v4、EPYC Rome 回归、enic XDP、文件直读 dma-buf
      - label: 机制
        text: pXd_get 语义统一、notrace 迁 __always_inline、checkpatch 提速
      - label: 速查
        text: sg_table、dma_shared_buf、P2PDMA、iommufd、HVO、MGLRU-FG

  - type: divider
    label: "💡 今日头条"
    kind: primary

  - type: headline
    title: "dma-buf 要和 sg_table 说再见：NVIDIA 16 帖 RFC 拆出 dma_shared_buf 与 dma_addr_list"
    meta: "〔12-01 15:07 北京〕· [PATCH RFC 00/16] dma-buf: Introduce dma_shared_buf and dma_addr_list to replace sg_table · Alistair Popple (NVIDIA)"
    points:
      - label: 现状
        text: dma-buf 是跨设备共享缓冲区的通用层——GPU、摄像头、VFIO、RDMA 都靠它传 buffer。今天导出者（exporter）描述缓冲区、导入者（importer）拿映射，共用同一种「通用货币」：sg_table（分散/聚集表，把一段内存描述成物理页片段列表）。
      - label: 痛点
        text: sg_table 把「物理页片段」当成唯一表达：设备显存、PCIe MMIO（P2PDMA）这类非系统 RAM 的缓冲区不好表达；导入者也不该直接看到导出者的物理布局。为此 iommufd 里还留了一段私有映射 hack——这个 RFC 的目标就是一并清掉。
      - label: 方案
        text: 引入 dma_shared_buf（导出者的缓冲区描述：物理位置列表 + 可选 P2PDMA provider）和 dma_addr_list（导入者需要的 DMA 区间列表）；新增 map/unmap_dma_shared_buf 两个 dma_buf_ops；并提供 dma_addr_list 与 sg_table 的双向互转助手，让新旧代码可以增量迁移。
      - label: 为什么
        text: 两条评审约束直接塑造了设计——Christian König 不希望导入者拿到物理地址，Jason Gunthorpe 不希望导出者看到导入者的上下文。于是单独建一层 dma-shared-buf，成为唯一同时接触两侧数据的层，把导出者与导入者互相隔离。
      - label: 效益
        text: 首批转换覆盖 vfio/pci、RDMA/uverbs、Intel Xe（导出端）与 Xe（导入端），iommufd 改为经 dma_buf_iommu_map() 映射。作者说：等所有转换完成，sg_table 就可以从 dma-buf 中彻底移除。
      - label: 下一步
        text: 这是 RFC 原型——作者明确说没充分测试，先要方向上的共识，再打磨细节。对相机/媒体侧的意义：dma-buf 是 V4L2 与 GPU/显示共享帧的底座，这层若去掉 sg_table，未来 camera→ISP→display 零拷贝链路的映射路径也会跟着变。
    verdict: 一次「换底层抽象」的尝试：不急着堆功能，先把数据类型和隔离边界摆对——这类改动通常要磨好几版，值得从第一版跟起。
    link: "https://lore.kernel.org/linux-media/<20261201-dmabuf_shared_buf_v1_xe_rc5-v1-0-b672717c7fc9@nvidia.com>/"

  - type: headline
    title: "MGLRU-FG v7：给 LRU 加「频率」维度，10–50% 收益顺带解开 K8s working set 老结"
    meta: "〔12-02 04:19 北京〕· [PATCH v7 00/19] mm/mglru: frequency guided promotion (MGLRU-FG) and flag cleanup · Kairui Song (Tencent)"
    points:
      - label: 现状
        text: MGLRU（多代 LRU）按「代」回收：访问过的页升到更新的一代，回收从最老的一代开始。它只看页在哪一代，不看被访问得多频繁。
      - label: 痛点
        text: 同一代里的热页和温页分不开，冷热判定精度有限；更麻烦的是 Active workingset 指标算不准——PSI 被低估，Kubernetes 依据 pod working set 做驱逐决策时拿到不稳定的数，用户干脆关掉 MGLRU 绕开。作者说这也是 MGLRU 大规模部署的主要障碍。
      - label: 方案
        text: 给「代」加一个「逻辑引用计数」：访问累加 refs，达到阈值就晋升到更新的一代，同时把 refs 封顶；代际老化只调计数基准，不用逐页更新。统一访问频率把「页表访问」和「文件描述符访问」放到同一把尺子上。
      - label: 为什么
        text: 设计上接近 LFU，但回收仍按代进行——等于在现有 MGLRU 机制上重新接线，不引入新结构，顺带删掉一个 page flag。比推倒重来风险小，也更容易被现有用户接受；与 Barry 的 swappiness 重构配合得更好。
      - label: 效益
        text: 桌面、大型服务器、Android 手机、x86_64/arm64 虚拟机多平台实测：按负载不同，性能提升或 IO 减少约 10%～50%；修复 PSI 与 Active workingset 统计后，K8s 的 pod working set 才有望稳定。
      - label: 下一步
        text: v7 已 rebase 到 mm-new 并补齐测试报告，接下来是评审与更多实测。如果落地，MGLRU 的部署障碍会少一大块。
    verdict: 「现有机制重新接线」往往比新发明更有生命力——没有新数据结构，只把代际和频率接对，就同时换来了性能和可观测性。
    link: "https://lore.kernel.org/linux-mm/<20261202-mglru-fg-v7-0-5965a96d86d0@tencent.com>/"

  - type: divider
    label: "📰 media"
    kind: section

  - type: highlight
    title: "★ virtio-media 磨到 v13：6 帖打通 ioctl 转发、扩展控制、MMAP 与事件"
    meta: "〔12-02 03:30 北京〕· [PATCH v13 0/6] media: add virtio-media driver · Brian Daniels (Google)"
    points:
      - label: 定位
        text: virtio-media 是 V4L2 设备的虚拟化前端——guest 里的 V4L2 应用通过 virtio 把请求发给 host 的媒体设备。v13 六帖把核心驱动与会话管理、ioctl 转发、扩展控制、缓冲流式与事件/poll、MMAP 映射一次带齐。
      - label: 做法
        text: 按功能分层推进：先核心与会话，再 ioctl 转发与扩展控制，然后 buffer streaming 与事件，最后 MMAP；同时清理栈上构造的遗留控制尺寸。
      - label: 效益或下一步
        text: 云手机、Android Cuttlefish、VM 里的相机，都能用标准 V4L2 接口拿到底层设备能力；v13 说明接口已基本收敛，剩下的是评审与细节。
    relevance: "和你相关：相机虚拟化与 V4L2 免驱化的关键一环——guest/host 的接口边界设计值得跟。"
    link: "https://lore.kernel.org/linux-media/<20261201192957.790894-1-briandaniels@google.com>/"

  - type: highlight
    title: "★ 高通 CSI-2 D-PHY v4：拆 core/dphy-regs，覆盖 sa8775p、qcs8300、sc7280"
    meta: "〔12-02 05:02 北京〕· [PATCH v4 0/5] phy: qcom-mipi-csi2: Add D-PHY support for sa8775p, qcs8300 and sc7280"
    points:
      - label: 定位
        text: CSI-2 D-PHY 是 MIPI 相机链路的物理层——时钟/数据 lane、HS/LP 切换、时序参数都在这一层；高通平台此前各 SoC 各自为战。
      - label: 做法
        text: v4 把驱动重构成 core.c + dphy-regs.h 的公共骨架，同系列补 sa8775p、qcs8300、sc7280 三个平台的 D-PHY provider，并让 OPP table 变成可选。
      - label: 效益或下一步
        text: 更多高通 SoC 能用统一的上游 D-PHY 驱动接相机；「公共 core + 平台寄存器头」的拆法也让后续新增 SoC 更省事。
    relevance: "和你相关：高通平台 MIPI CSI-2 相机移植的直接对口改动；这套拆分方式可直接对照到自己的板级 PHY 代码。"
    link: "https://lore.kernel.org/linux-media/<20261201210207.1049452-1-anusha.nandi@oss.qualcomm.com>/"

  - type: divider
    label: "📰 DRM / GPU"
    kind: section

  - type: highlight
    title: "★ RK3588 VOP2 v2：每个视频端口独占 AXI cluster，4K120+4K60 坏帧 7207→0"
    meta: "〔12-01 18:28 北京〕· [PATCH v2 0/2] drm/rockchip: vop2: Give each RK3588 video port its own cluster · Arun Iyengar"
    points:
      - label: 定位
        text: RK3588 的 VOP2 把图层按 video port（VP）分组，多个 VP 共享 AXI 端口 cluster；高负载双屏场景下互相抢带宽，出现 underrun 坏帧。
      - label: 做法
        text: v2 让每个 RK3588 VP 的主平面默认拿到自己的 cluster，VP0 保留 Cluster0/Cluster1（与 Chaoyi Chen 的 8K 系列配合）；另加一帖清理 vop2_create_crtcs() 失败路径。
      - label: 效益或下一步
        text: Orange Pi 5 上（v7.3 + 本地 HDMI FRL 与 750MHz aclk 补丁）实测 4K120 HDMI + 4K60 DP：60 秒坏帧 7207 → 0；overlay 平面行为不变。
    relevance: "和你相关：RK3588 显示链路（VOP2/AXI 带宽分配）的直接改动，做多屏/高刷产品会撞到同一类 underrun。"
    link: "https://lore.kernel.org/dri-devel/<20261201-vop2-axi-primary-v2-0-e111a8c05883@gmail.com>/"

  - type: highlight
    title: "★ panthor：拆开容器 fence，依赖粒度变细换流水线并行"
    meta: "〔12-02 00:35 北京〕· [PATCH v2] drm/panthor: Explode container fences to optimize pipelining"
    points:
      - label: 定位
        text: Mali 开源驱动 panthor 把一次提交里的多个 job fence 打包成一个容器 fence——上层只能等整包完成，掩盖了 job 之间的真实依赖。
      - label: 做法
        text: v2 把容器 fence 拆开，按 job 粒度暴露依赖；同日另有 v1「能跳过就跳过 job 依赖」同方向推进。
      - label: 效益或下一步
        text: 等待更精准，GPU 流水线更容易填满；对以提交为单位调度的 GPU 驱动，这是通用的优化思路。
    relevance: "和你相关：「依赖粒度 vs 调度开销」是所有加速器驱动（GPU/ISP/NPU）共通的取舍。"
    link: "https://lore.kernel.org/linux-media/<20261201-panhtor-dep-skip-v2-1-1b38efda8a0d@collabora.com>/"

  - type: divider
    label: "📰 mm"
    kind: section

  - type: highlight
    title: "★ HVO 再攻 arm64：18 帖到 v4，带压力测试；同日 6.18.y 回归提醒「腾出的页要能还原」"
    meta: "〔12-01 23:08 北京〕· [PATCH v4 00/18] Another attempt at HVO support on arm64 · James Houghton (Google)"
    points:
      - label: 定位
        text: HVO（HugeTLB vmemmap optimization）把 2MB 大页对应的 struct page 数组省掉，需要时再重新填充；x86 早已支持，arm64 因页表布局与 vmemmap 连续性限制屡次受阻。
      - label: 做法
        text: v4 携 18 帖第四次尝试 arm64，并新增 vmemmap 优化压力测试；同日另有「泛化 HVO vmemmap 填充」（7 帖，Muchun Song）与「简化 HVO 代码」（6 帖）两组系列在排队。
      - label: 效益或下一步
        text: 若 arm64 落地，大页部署可省下可观内存；但同日 6.18.y 的回归报告指出「vmemmap 还原后残留陈旧 struct page」——省内存的前提是还原正确，这条修复线同样要盯。
    relevance: "和你相关：arm64 + 大页场景（大内存相机缓冲池）直接受益；回归也提醒还原路径是 HVO 的风险点。"
    link: "https://lore.kernel.org/linux-mm/<20261201150801.2239894-1-jthoughton@google.com>/"

  - type: divider
    label: "📰 PCI"
    kind: section

  - type: highlight
    title: "★ v7.3 回归：EPYC Rome 开 pcie_ports=native 枚举时整机挂死，疑似 ANFE 掩码"
    meta: "〔12-01 09:26 北京〕· [REGRESSION] v7.3: boot hang in PCI enumeration on AMD EPYC Rome, with pcie_ports=native (ANFE unmask on 1022:148a?)"
    points:
      - label: 定位
        text: PCI 枚举/热插拔在 pcie_ports=native 下由内核接管 AER。v7.3 在 EPYC Rome 平台枚举 root bus 时挂死：无 panic、earlycon 停在 c9:00.0（1022:148a，Starship/Matisse 的 PCIe Dummy Function）启用 Extended Tags 之后。
      - label: 做法
        text: 报告对比 7.2.9 与 7.3.6 的同一段日志，怀疑 eddba19b8b5f（PCI/AER：Support Advisory Non-Fatal Errors）解除 ANFE 掩码所致；尚未 bisect，线程里已有跟进讨论。
      - label: 效益或下一步
        text: 若确认，修复方向是只在端点真正支持 ANFE 时解掩码；在此之前，7.3 用户可先不用 pcie_ports=native 规避。
    relevance: "和你相关：PCIe 枚举挂死是最难查的一类硬件问题——无 panic、只能看 earlycon；这份报告把硬件、命令行、日志与可疑 commit 都列全了。"
    link: "https://lore.kernel.org/linux-pci/<a138596b-9ff2-4484-abd1-9c4784f0a106@belway.ca>/"

  - type: highlight
    title: "★ PCI 资源释放 15 帖：把「拆资源树」的边界理干净"
    meta: "〔12-01 23:59 北京〕· [PATCH 00/15] PCI: Resource release fixes and improvements · Ilpo Järvinen"
    points:
      - label: 定位
        text: PCI 资源（BAR、桥窗口）的释放散落在热插拔、probe 失败、移除设备等多条错误路径上，语义不统一容易泄漏或误释放。
      - label: 做法
        text: 15 帖统一释放规则——释放资源树时只释放 PCI 资源，并改进相关释放辅助函数。
      - label: 效益或下一步
        text: 热插拔/错误路径更可预测；对带 PCIe 采集卡、加速卡的场景是稳定性收益。
    relevance: "和你相关：PCIe 采集卡热插拔与驱动 probe 失败路径，正是这类资源释放规则的消费者。"
    link: "https://lore.kernel.org/dri-devel/<20261201155844.2278-1-ilpo.jarvinen@linux.intel.com>/"

  - type: divider
    label: "📰 net"
    kind: section

  - type: highlight
    title: "★ enic 原生 XDP/AF_XDP 12 帖 RFC：Cisco 老牌网卡补上 eBPF 快路径"
    meta: "〔12-01 09:16 北京〕· [PATCH RFC net-next 00/12] enic: add native XDP and AF_XDP support · Cisco"
    points:
      - label: 定位
        text: enic 是 Cisco 的企业级以太网驱动，此前没有 XDP 快路径，跑不了驱动层 eBPF 程序与 AF_XDP 零拷贝。
      - label: 做法
        text: RFC 12 帖加原生 XDP 与 AF_XDP 支持，其中按 pool 批量回收 TX 完成等细节单独成帖。
      - label: 效益或下一步
        text: 老网卡也能进 XDP 生态（DDoS 过滤、负载均衡、抓包）；RFC 阶段先征求方向意见。
    relevance: "和你相关：XDP 是 net 数据面的标准入口，看驱动如何接入，对自研 DMA 数据路径有参考价值。"
    link: "https://lore.kernel.org/netdev/<20261130-enic-xdp-rfc-p1-20261130-v1-0-3be5458c9118@cisco.com>/"

  - type: highlight
    title: "★ IPv6 缓存 dst 加「路由代际」校验：13 帖 v3 治 stale dst"
    meta: "〔12-02 01:40 北京〕· [PATCH net-next v3 00/13] ipv6: validate cached dsts against the netns route generation · David Ahern"
    points:
      - label: 定位
        text: IPv6 会把路由查找结果缓存在 dst 里；netns 路由表变化后，旧缓存可能继续被使用，带来错误转发或黑洞。
      - label: 做法
        text: v3 给缓存的 dst 加网络命名空间「路由代际」校验——路由变更后旧缓存能被识别并作废，13 帖覆盖协议栈多条路径。
      - label: 效益或下一步
        text: 容器/网络命名空间频繁改路由的场景更稳；v3 已收敛格式与拆分，进入常规评审。
    relevance: "和你相关：多 netns 场景（容器、虚拟化）里的路由一致性，是云原生网络的基础设施问题。"
    link: "https://lore.kernel.org/netdev/<20261201174021.7211-1-dsahern@kernel.org>/"

  - type: divider
    label: "📰 fs"
    kind: section

  - type: highlight
    title: "★ 文件直读写进 dma-buf：XFS/ext4 的 direct I/O 想少一次中转拷贝"
    meta: "〔12-02 00:53 北京〕· [RFC PATCH v3 00/13] fs: dma-buf direct I/O for XFS and ext4 · Samsung"
    points:
      - label: 定位
        text: 设备（GPU/相机/显示）消费文件数据时，通常要先读到用户态、再导入 dma-buf——多一次中转拷贝。
      - label: 做法
        text: v3 用 tag 把 dma-buf-io 上下文与文件绑定，要求 O_DIRECT；io_uring 切到 tag 文件过滤，iomap 加守卫，dax 与 blk-crypto 的回退路径明确拒绝，最后由 XFS/ext4 实现 dma-buf 注册缓冲区的 direct I/O。
      - label: 效益或下一步
        text: 若成立，文件→设备的数据流可省掉中转，对视频/RAW 的落盘与回放都有意义；RFC 阶段仍在讨边界。
    relevance: "和你相关：相机 RAW/视频帧的落盘与回放，正是「文件 ↔ dma-buf」的典型消费者。"
    link: "https://lore.kernel.org/linux-media/<20261201155938.3028275-1-nj.shetty@samsung.com>/"

  - type: more
    title: "更多动态"
    items:
      - link: "https://lore.kernel.org/linux-rt-devel/<cover.1796146461.git.mathieu.desnoyers@efficios.com>/"
        text: "[PATCH v13 00/36] sched/deadline: bandwidth accounting fixes and selftests（36 帖，deadline 带宽记账修复 + 自测）"
        time: "12-02 01:44"
      - link: "https://lore.kernel.org/linux-mm/<20261201105733.18997-1-jack@suse.cz>/"
        text: "[PATCH v5 0/8] fs: Deferred inode reclaim（8 帖，把 inode 回收挪到后台）"
        time: "12-01 22:35"
      - link: "https://lore.kernel.org/linux-mm/<20261201-cleanup-inactive-mm-maintainers-v1-0-a20c7610600e@kernel.org>/"
        text: "[PATCH 00/17] MAINTAINERS: remove inactive mm maintainers and reviewers（17 帖，mm 维护者名单清理）"
        time: "12-02 02:59"
      - link: "https://lore.kernel.org/rust-for-linux/<20261201-rust-fault-inject-v4-1-ebe48c72cc34@kernel.org>/"
        text: "[PATCH v4] fault-inject: rust: add a Rust API for fault-injection（Rust 故障注入 API）"
        time: "12-02 00:12"
      - link: "https://lore.kernel.org/linux-block/<cover.1796147092.git.bvanassche@acm.org>/"
        text: "[PATCH v2 0/3] mtip32xx: fix surprise removal handling（3 帖，热拔插处理修复）"
        time: "12-02 01:56"
      - link: "https://lore.kernel.org/netdev/<66327153423e98bd10778bac1f29c26ba633e02a.1796163071.git.mst@redhat.com>/"
        text: "[PATCH] vhost: reject used ring batches larger than the ring（vhost 越界批次加固）"
        time: "12-02 06:19"
      - link: "https://lore.kernel.org/linux-media/<20261201090934.2921462-1-vunny.sodhi@intel.com>/"
        text: "[PATCH v3 0/2] media: Add ISX031 sensor support（2 帖，Intel 车载相机 sensor）"
        time: "12-01 19:04"
      - link: "https://lore.kernel.org/linux-media/<CAD++jLmr=NRkjQnzzdZrkg6XWBGAyiUG2FwMntyAgJihermBFA@mail.gmail.com>/"
        text: "[PATCH 13/24] media: mali-c720: Add Mali-C720 ISP driver（24 帖 ISP 驱动评审进行中）"
        time: "12-02 06:21"

  - type: divider
    label: "📌 机制雷达：今天值得记住的 3 条"
    kind: primary
  - type: toc
    items:
      - label: pXd 语义统一
        text: 20 帖让 pXd_get()/pXd_page() 在「编译期折叠页表」下行为一致，减少架构间页表操作分叉 · <a href="https://lore.kernel.org/linux-mm/<20261201-dummy_ptxp3-v4-0-9dec1da6a49a@arm.com>/">原文</a>
      - label: notrace 迁 __always_inline
        text: 22 帖跨多架构，把 notrace 的落点从 inline 收敛到 __always_inline——内联与 tracing 标记的语义要一致 · <a href="https://lore.kernel.org/linux-arch/<20261201042201.3199928-1-song@kernel.org>/">原文</a>
      - label: checkpatch 提速
        text: 10 帖用廉价预检查挡住昂贵的逐行正则，checkpatch 是每个贡献者的日常工具 · <a href="https://lore.kernel.org/lkml/<cover.1796165270.git.bvanassche@acm.org>/">原文</a>

  - type: divider
    label: "📖 本期概念速查"
    kind: primary
  - type: toc
    items:
      - label: sg_table
        text: 分散/聚集表：用物理页片段列表描述一段缓冲区，是 dma-buf 长期以来的通用交换格式
      - label: dma_shared_buf / dma_addr_list
        text: RFC 提出的新一对类型——导出者只描述物理位置，导入者只拿 DMA 区间，中间由 dma-shared-buf 层隔离
      - label: P2PDMA
        text: PCIe 设备之间直接 DMA（不经过系统 RAM）的机制，dma_shared_buf 里作为可选 provider 表达
      - label: iommufd
        text: IOMMU 的用户态管理接口，VFIO 新一代底座；本 RFC 顺带清掉它的私有映射 hack
      - label: HVO
        text: HugeTLB vmemmap optimization：省掉 2MB 大页的 struct page 数组，需要时再重新填充
      - label: MGLRU-FG
        text: 多代 LRU + 频率引导晋升：用代际与有界引用计数构成「逻辑引用计数」来判定冷热

  - type: closing
    tagline: "如果对你有用，点个赞，或转给需要的朋友。"
    source: "数据来源：lore.kernel.org（全内核 13 列表）· 北京时间"
---
