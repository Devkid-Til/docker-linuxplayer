---
title: "60 帖给加速器内存立「私有户口」；driver core 收紧强绑驱动"
date: "2026-11-21"
desc: "Google 60 帖 NUMA 私有化框架落地 buddy 分配器；driver_override 默认关闭，强绑驱动须显式 opt-in。"
column: "daily"
tags: ["mm", "driver-core", "media", "DRM", "sched", "PCI", "net", "fs", "Rust", "block"]
blocks:
  - type: hook
    text: >-
      今天两条主线都关于「划界」：<strong>Google 60 帖把 NUMA 节点拆出「私有」一族——GPU/HBM 内存能被 buddy 分配器管，但不再进公共分配池</strong>；
      <strong>driver core 默认关闭 driver_override——强绑驱动从「谁都能绑」改成「显式 opt-in」</strong>。

  - type: image
    src: "http://kernelplayer.oss-cn-beijing.aliyuncs.com/kernel-blog/2026-11-21/cover.png"
    alt: "封面 · 11月21日 · NUMA 私有节点 + driver core 收紧强绑"

  - type: divider
    label: "📊 板块活跃度"
    kind: section
  - type: image
    src: "http://kernelplayer.oss-cn-beijing.aliyuncs.com/kernel-blog/2026-11-21/board-heat.png"
    alt: "板块活跃度条形图 · 11-21 近 24h"
  - type: paragraph
    text: >-
      近 24h 各板块真实计数：net 802 · DRM 476 · mm 440 · fs 369 · media 179 · block 150 ·
      rt 139 · PCI 135 · LSM 97 · Rust 79 · arch 32 · virtio 0（合计 2898）。
      mm 冲到 440 高位，Private NUMA nodes 一个系列就贡献 60+ 帖；fs 369 里 fs-verity 双系列占主导。

  - type: divider
    label: "🎬 今日导读"
    kind: primary
  - type: toc
    items:
      - label: "头条"
        text: "Private NUMA nodes（60 帖 v6）——NUMA 拆成 common/private 两族，加速器内存立「私有户口」"
      - label: "头条"
        text: "driver core 默认关闭 driver_override（v2 10 帖）——强绑驱动改为显式 opt-in"
      - label: "板块"
        text: "rkvdec 收 RK3568 解码器 VDPU346；sched/deadline 带宽记账 v10 40 帖；fs-verity 进 XFS；PCI 桥窗口分配串行化"
      - label: "机制"
        text: "dma-buf mapping types v3；fs-verity ioctl 上提 VFS；rust xarray entry API；VKMS 运行时配置"
      - label: "速查"
        text: "N_MEMORY、zonelist、ZONE_DEVICE、driver_override、fs-verity、VDPU、VKMS、configfs"

  - type: divider
    label: "💡 今日头条"
    kind: primary

  - type: headline
    title: "NUMA 拆出「私有」一族：GPU/HBM 内存立户口，但不吃大锅饭"
    meta: "〔11-21 02:09 北京〕· [PATCH 00/60] Private NUMA nodes v6 · Gregory Price (Google)"
    points:
      - label: "现状"
        text: "NUMA 节点里的内存今天只有两种身份：普通 System RAM——buddy 分配器（内核物理页分配核心）管，任何分配都可能落上去，所有 MM 服务都管它；或 ZONE_DEVICE——设备内存，buddy 和 MM 服务全都不碰。两极之间没有中间态。"
      - label: "痛点"
        text: "HBM、GPU/加速器一致性内存、驱动自己发放的设备内存，共同诉求是「看得见是个 NUMA 节点、能被管理，但不进公共分配池」——普通分配不该落到设备内存上，MM 服务（回收、压缩、迁移）也不该自作主张去扫它。今天要么全管要么全不管，都不合适。"
      - label: "方案"
        text: "60 帖分四段：1-18 引入 N_MEMORY_COMMON，把「节点有内存」（N_MEMORY）和「可用于普通分配」两个语义拆开；19-26 让 folio 遍历类 MM 服务默认只碰 common 内存；27-44 引入 N_MEMORY_PRIVATE——私有节点不进 cpuset、mempolicy、记账和分配器常规路径；45-61 补私有节点特性：内存热插拔、dax/kmem 私有模式、selftests 与文档。"
      - label: "为什么"
        text: "隔离不做在分配器里，而做在 zonelist（每个节点的分配回退列表）上：私有节点不出现在任何 fallback zonelist，__GFP_THISNODE 列表为空，只能经自己的私有 zonelist 到达——普通分配在数据结构上就不可能被路由过去。MM 服务则按各自的节点状态位（N_MEMORY_RECLAIM 等）opt-in，服务本身不需要「知道」私有节点的存在。"
      - label: "效益"
        text: "设备内存第一次有了「被管理但不被打扰」的身份：buddy 管得着、想要的服务可以逐项打开，普通分配又永远碰不到它。前 26 帖对现有系统零行为变化，可独立评审合入。"
      - label: "下一步"
        text: "v6 继续在 linux-mm 评审；这条线是 CXL 内存、GPU 一致性内存正式上台的底层地基，值得跟踪。"
    verdict: "给设备内存从「二等公民」转正铺路的框架级改动——划界方式选在 zonelist 而非分配器热路径，是这个设计最干净的地方。"
    link: "https://lore.kernel.org/linux-mm/<20261120-private_nodes_v6-v1-0-74f5f9a115c2@gourry.net>/"

  - type: headline
    title: "driver core 收紧强绑驱动：driver_override 从默认开放改成显式 opt-in"
    meta: "〔11-20 19:11 北京〕· [PATCH v2 00/10] driver core: Disable driver overriding by default · Uwe Kleine-König (BayLibre) / Alex Williamson"
    points:
      - label: "现状"
        text: "driver_override 是 sysfs 里的一个开关：给用户态把设备强行绑到指定驱动的能力，VFIO/UIO 这类「把设备让给用户态」的框架全靠它进门。"
      - label: "痛点"
        text: "大多数驱动并没有为「被强绑到不认识的设备」做好准备——match data 为空就空指针崩溃。社区一直在逐驱动打补丁（比如让 mcp3564 拒绝无 match data 的设备），修一个算一个，修不完。"
      - label: "方案"
        text: "driver core 默认拒绝 override 绑定；真正需要的 9 处驱动（vfio 全家、uio、spidev、pci-stub 等）显式声明 .support_driver_override；其余场景想用，得加内核参数 allow_driver_override 并接受内核 taint（污点标记）。"
      - label: "为什么"
        text: "白名单比黑名单便宜：与其修几百个不耐受强绑的驱动，不如让不到十个真需要的驱动自己声明。崩在空指针上的驱动大多是「根本没打算被这样用」——默认关闭才是安全姿态。"
      - label: "效益"
        text: "直接砍掉一类「用户态写 sysfs 触发内核空指针」的攻击面；v2 已并入 Alex Williamson 的 PCI stub 与 VFIO 系列补丁，覆盖所有常用用户态驱动入口。"
      - label: "下一步"
        text: "作者建议核心改动与各驱动 opt-in 补丁一次性合入、并备好 stable 分支防漏网；正等各子系统 maintainer 的 Ack。"
    verdict: "内核攻击面治理的标准动作：把「便利调试口」从默认开改成默认关，代价只落在真正依赖它的少数驱动上。"
    link: "https://lore.kernel.org/linux-pci/<cover.1795171088.git.u.kleine-koenig@baylibre.com>/"

  - type: divider
    label: "📰 media / 相机"
    kind: section

  - type: highlight
    title: "★ rkvdec 收编 RK3568 的 VDPU346 解码器，带 Fluster 实测成绩单"
    meta: "〔11-21 01:37 北京〕· [PATCH v5 0/5] media: rockchip: rkvdec: add support for the VDPU346 variant"
    points:
      - label: "定位"
        text: "media 平台驱动层——Rockchip 视频解码驱动 rkvdec 新增硬件变体支持。"
      - label: "做法"
        text: "5 帖为 RK3566/RK3568 的 VDPU346 加 H.264 与 HEVC 解码；补丁 3 对照厂商内核 MPP 驱动补齐读缓存配置——它直接决定解码结果是否确定性。NanoPi R5C 上 Fluster 实测：HEVC 142/147、H.264 129/135，失败项多为超出 4096x2304 解码上限或位深组合不受支持。"
      - label: "效益"
        text: "RK3568 主板用主线内核即可硬解 H.264/HEVC；同族 VDPU381/382（RK3588）的评审也在并行推进。"
    relevance: "玩 RK3568/RK3588 的直接受益——主流开发板离「主线内核开箱硬解」又近一步。"
    link: "https://lore.kernel.org/linux-media/<cover.1795191822.git.daniel@makrotopia.org>/"

  - type: highlight
    title: "★ virtio-media 推进到 v11：虚拟机摄像头框架进入收尾打磨"
    meta: "〔11-21 05:59 北京〕· [PATCH v11 0/6] media: add virtio-media driver · Brian Daniels (Google)"
    points:
      - label: "定位"
        text: "media + virtio 交叉的新驱动框架——guest 内核当 V4L2 中继，把 ioctl 转发给宿主的 virtio 媒体设备。"
      - label: "做法"
        text: "v11 全是评审驱动的打磨：framevec 支持多控制、修复 poll 在 LAST buffer 后不报 CAPTURE 可读、mmap 在会话错误态返回 EIO、g_input/g_output 的 ioctl 方向与 V4L2 规范对齐。"
      - label: "效益"
        text: "从 v10 到 v11 没有结构性改动，说明设计已经立住——剩下的都是边界行为与规范对齐，合入预期在接近。"
    relevance: "虚拟化里做相机/编解码直通的方向继续定型；v10 时本报已头条过框架设计，本期看收敛节奏。"
    link: "https://lore.kernel.org/linux-media/<20261120215916.3149345-1-briandaniels@google.com>/"

  - type: divider
    label: "📰 DRM / 显示"
    kind: section

  - type: highlight
    title: "★ DRM 硬件状态回读推进到 v9：42 帖，tidss 与桥芯片补齐"
    meta: "〔11-20 20:55 北京〕· [PATCH v9 00/42] drm: Implement state readout support"
    points:
      - label: "定位"
        text: "DRM atomic 框架层——内核启动时把 bootloader/固件点亮的显示状态读回 atomic state，而不是复位重来。"
      - label: "做法"
        text: "v9 覆盖 tidss 主控与 sii902x 等桥：回读 VP 使能状态、跳过已在输出的端口、固件 framebuffer 无 GEM 对象可推导时保留硬件原 DMA 地址。"
      - label: "效益"
        text: "开机闪屏/黑屏间隔消失，是「无缝启动」（flicker-free boot）的底层能力；v9 已是第九轮，框架趋稳。"
    relevance: "做嵌入式显示的都关心开机体验——这套回读框架落地后，各平台会陆续跟进。"
    link: "https://lore.kernel.org/dri-devel/<20261120-drm-state-readout-v9-0-a67c2b45b8ec@kernel.org>/"

  - type: highlight
    title: "★ VKMS 43 帖上 configfs：虚拟显示设备运行时可装配"
    meta: "〔11-21 02:02 北京〕· [PATCH v6 00/43] VKMS: Introduce multiple configFS attributes"
    points:
      - label: "定位"
        text: "DRM 测试基建层——VKMS（虚拟 KMS 驱动，无硬件跑显示栈测试）从模块参数静态配置走向 configfs 运行时配置。"
      - label: "做法"
        text: "43 帖让 plane 的旋转/色彩编码/色彩范围/格式/zpos、connector 类型与 colorspace 等全部可在 configfs 里运行时增改，并配 KUnit 生命周期测试与 ABI 文档。"
      - label: "效益"
        text: "CI/IGT 可以按需「组装」出各种虚拟显示拓扑，测不同硬件组合的行为——显示栈回归测试的覆盖面直接扩大。"
    relevance: "写 DRM 驱动时 VKMS 是最好的对照组；运行时配置意味着测试脚本不用再反复装卸模块。"
    link: "https://lore.kernel.org/dri-devel/<20261120-vkms-all-config-v6-0-78ace90f4fc1@bootlin.com>/"

  - type: divider
    label: "📰 mm"
    kind: section

  - type: highlight
    title: "★ mGLRU 扫描再省一刀：PUD 级 Bloom filter 跳过空子树"
    meta: "〔11-20 16:58 北京〕· [PATCH 0/4] skip empty PUD subtrees during aging with a PUD-level Bloom filter"
    points:
      - label: "定位"
        text: "mm 回收路径——页表老化扫描（aging，回收前判断哪些页还热）在 PUD 层空转的问题。"
      - label: "做法"
        text: "给 PUD 子树挂 Bloom filter（布隆过滤器，一种概率型存在性判断结构），扫描前先问一句「这棵子树可能有年轻页吗」，没有就整棵跳过。"
      - label: "效益"
        text: "大地址空间进程的 aging 扫描成本随空页表项比例下降；Bloom filter 只增误判不增漏判，方向安全。"
    relevance: "内存回收是服务器长稳运行的隐形税——这类「少扫一点」的优化积少成多。"
    link: "https://lore.kernel.org/linux-mm/<20261120085806.781225-1-baoquan.he@linux.dev>/"

  - type: highlight
    title: "★ Rust xarray 补 entry API 与 sheaf 缓存：Rust null block 驱动的前置依赖"
    meta: "〔11-20 21:11 北京〕· [PATCH v6 00/12] rust: xarray: add entry API with preloading"
    points:
      - label: "定位"
        text: "Rust 内核抽象层——xarray（内核通用基数树容器）的 Rust 封装补齐关键 API。"
      - label: "做法"
        text: "12 帖加入 entry API（查改一体的容器惯用接口）、sheaf 对象缓存支持，以及预加载（preloading）机制；文档明确 Guard::store 会临时释放 xarray 锁。"
      - label: "效益"
        text: "作者明示这批是 Rust null block 驱动的依赖——Rust 驱动从「能写」走向「有完整容器生态」。"
    relevance: "跟踪 Rust-for-Linux 落地节奏的一个清晰信号：基础设施按真实驱动需求逐项补齐。"
    link: "https://lore.kernel.org/linux-mm/<20261120-xarray-entry-send-v6-0-1f69d7385f70@kernel.org>/"

  - type: divider
    label: "📰 sched / RT"
    kind: section

  - type: highlight
    title: "★ sched/deadline 带宽记账大系列冲到 v10：40 帖，一天两版"
    meta: "〔11-21 04:42 北京〕· [PATCH v10 00/40] sched/deadline: bandwidth accounting fixes and selftests · Mathieu Desnoyers (Efficios)"
    points:
      - label: "定位"
        text: "sched/deadline 调度类——SCHED_DEADLINE 的带宽记账（bandwidth accounting，保证实时任务不超配 CPU 带宽）正确性修复。"
      - label: "做法"
        text: "v8（昨天 33 帖）→ v9（33 帖）→ v10（40 帖）一天内两轮迭代，修复 + 配套 selftests 同步扩充——用测试把带宽语义钉死，防回归。"
      - label: "效益"
        text: "SCHED_DEADLINE 是音视频/工业实时负载的保底机制；记账不准会让实时任务要么饿死要么超卖。selftests 进树意味着语义从此有护栏。"
    relevance: "做相机管线的帧 deadline 保障时，SCHED_DEADLINE 是绕不开的底座——这轮修复直接关系实时性的可信度。"
    link: "https://lore.kernel.org/linux-rt-devel/<cover.1795207232.git.mathieu.desnoyers@efficios.com>/"

  - type: divider
    label: "📰 PCI / net / fs"
    kind: section

  - type: highlight
    title: "★ PCI 桥窗口大小计算与资源分配串行化"
    meta: "〔11-20 21:47 北京〕· [PATCH v2 00/16] PCI: Serialize bridge window sizing and resource assignment · Ilpo Järvinen (Intel)"
    points:
      - label: "定位"
        text: "PCI 资源分配层——桥窗口（bridge window，PCIe 桥下游地址空间）的大小计算与分配存在并发交错。"
      - label: "做法"
        text: "16 帖把窗口大小计算与资源分配串行化，避免热插拔/重分配并发时窗口尺寸与实际分配脱节。"
      - label: "效益"
        text: "PCIe 热插拔与资源重平衡场景的稳定性修复；v2 已在 linux-pci 评审。"
    relevance: "服务器/背板 PCIe 热插拔链路上的隐性竞态——串行化是最朴素也最可靠的解法。"
    link: "https://lore.kernel.org/linux-pci/<20261120134716.3027-1-ilpo.jarvinen@linux.intel.com>/"

  - type: highlight
    title: "★ net：skb 片段禁止混用不兼容内存提供者，快路径零成本"
    meta: "〔11-21 04:14 北京〕· [PATCH net-next v6 0/7] net: prevent mixing incompatible memory providers in skbs · Mina Almasry (Google)"
    points:
      - label: "定位"
        text: "net 核心数据通路——devmem-TCP、io_uring zcrx 这类「不可读」零拷贝内存与传统 page 内存混进同一个 skb 的隐患。"
      - label: "做法"
        text: "7 帖在 GRO 合并、skb 拼接、TCP 折叠等所有片段合并入口统一检查内存提供者兼容性，跨绑定/跨提供者一律拒绝；不可读检查全部移到 out-of-line 函数。"
      - label: "效益"
        text: "作者附了 cacheline 级分析：普通可读流量零额外 cacheline 加载——加固不加税；KUnit 覆盖跨绑定拒绝路径。"
    relevance: "零拷贝网络（devmem/zcrx）从「能用」走向「不炸」的必经之路。"
    link: "https://lore.kernel.org/netdev/<20261120201408.3445445-1-almasrymina@google.com>/"

  - type: highlight
    title: "★ fs-verity 登陆 XFS 到 v19，配套机制上提 VFS 层"
    meta: "〔11-20 23:58 北京〕· [PATCH v19 00/15] fs-verity support for XFS with post EOF merkle tree"
    points:
      - label: "定位"
        text: "fs 完整性层——fs-verity（文件只读完整性校验，Merkle tree 逐块哈希）从 ext4/f2fs 扩展到 XFS。"
      - label: "做法"
        text: "XFS 版把 Merkle tree 放在 EOF 之后（v19，长跑系列）；配套 v3 系列把 fsverity 的 ioctl 输入掩码与运行时 inode 标志从各文件系统私有实现上提到 VFS 通用层。"
      - label: "效益"
        text: "XFS 用户获得与 ext4 同级的文件完整性能力；VFS 化之后，下一个文件系统接入成本大降。"
    relevance: "镜像签名/系统完整性方案（dm-verity 之上的文件级粒度）在主流文件系统上继续铺开。"
    link: "https://lore.kernel.org/linux-fsdevel/<20261120155752.192025-1-aalbersh@kernel.org>/"

  - type: more
    title: "更多动态 · media / DRM"
    items:
      - link: "https://lore.kernel.org/linux-media/<20261120-rbrue-suez-upstreaming-mtk-vcodec-mdp-fixes-v1-0-877dea14c3d0@gmail.com>/"
        text: "MT8173 经 GStreamer 解码修复系列（8 帖：格式变更拒绝、crop、MT21C tile 对齐）"
        time: "11-21 03:55"
      - link: "https://lore.kernel.org/linux-media/<cover.1795196107.git.jesse.casco@gmail.com>/"
        text: "qcom camss：修 X1E80100 lite CSID 路径，CSID 与 VFE 映射关系明确化"
        time: "11-21 01:40"
      - link: "https://lore.kernel.org/linux-media/<20261120-iep2-v3-0-e94eb9f629d2@gmail.com>/"
        text: "Rockchip IEP2 去隔行器 v3：RK3568/RK3588 的 deinterlace 硬件进主线"
        time: "11-20 19:30"
      - link: "https://lore.kernel.org/dri-devel/<20261120-meson-drm-create-hdmitx-phy-v2-0-93d622d9bb07@aliel.fr>/"
        text: "amlogic HDMI TX PHY 抽成独立 phy 驱动 v2（11 帖，phy/drm 分层清理）"
        time: "11-21 02:16"
      - link: "https://lore.kernel.org/dri-devel/<20261120192050.73315-1-jesse.casco@gmail.com>/"
        text: "drm/msm/dp：修通 eDP 1.4 的 LINK_RATE_SET 路径"
        time: "11-21 03:21"
      - link: "https://lore.kernel.org/dri-devel/<CAPM=9ty1FBin9jGz8CoumpTTBOe-LB_Qs5RNn_uMJMbMGTYmyQ@mail.gmail.com>/"
        text: "[git pull] drm fixes for 7.4-rc4——本周 rc 修复批次"
        time: "11-21 06:36"
      - link: "https://lore.kernel.org/linux-media/<20261120-upstream-s5k3t2-v6-0-dd345fa4201c@proton.me>/"
        text: "三星 S5K3T2 传感器驱动 v6；索尼 IMX681 到 v10——传感器驱动常规推进"
        time: "11-20 18:04"

  - type: more
    title: "更多动态 · mm / net / fs / PCI"
    items:
      - link: "https://lore.kernel.org/linux-mm/<20261120100856.16929-1-songmuchun@bytedance.com>/"
        text: "mm：复合页 memmap 初始化统一 v3（11 帖，字节跳动）"
        time: "11-20 18:09"
      - link: "https://lore.kernel.org/linux-block/<CAFS5DSFUi28HgX8t5bRRGVqPkOZ+VqrP+LtyMiwPQhyRpTxFTg@mail.gmail.com>/"
        text: "[REGRESSION] ublk：v7.0 上派发 IO 间歇性不回 fetch completion——用 ublk 的留意"
        time: "11-21 06:55"
      - link: "https://lore.kernel.org/linux-pci/<20261120002311.394649-1-digonzal@google.com>/"
        text: "PCI/ATS：上游 ACS TB 置位时禁用 ATS v3（Google）"
        time: "11-20 08:23"
      - link: "https://lore.kernel.org/netdev/<20261120-devel-vstrassheim-soce-dsa-ml-v5-0-5de9225715e6@linutronix.de>/"
        text: "DSA 收 SoC-e 交换芯片 IP 支持 v5（9 帖）"
        time: "11-20 22:53"
      - link: "https://lore.kernel.org/netdev/<20261120214511.25934-1-kylebot@openai.com>/"
        text: "kylebot（OpenAI 机器人）在 netdev 连投 3 个修复（skmsg/skb headroom/OVS）——AI 补丁常态化"
        time: "11-21 05:45"
      - link: "https://lore.kernel.org/linux-fsdevel/<20261120011238.789758-1-slava@dubeyko.com>/"
        text: "hfsplus：修时间戳回绕，支持 2040 年之后 v4"
        time: "11-20 09:12"
      - link: "https://lore.kernel.org/linux-block/<20261120210651.580511-1-dlemoal@kernel.org>/"
        text: "存储元件 depopulation（按元件粒度下线坏容量）到 v13，13 帖"
        time: "11-21 05:06"
      - link: "https://lore.kernel.org/netdev/<20261120143953.1560229-1-vladimir@dfb.sh>/"
        text: "virtio_net：DMA sync 前校验 RX buffer 长度——6.18/6.6 stable 回移植"
        time: "11-20 22:39"

  - type: divider
    label: "📌 机制雷达：今天值得记住的 4 条"
    kind: primary
  - type: toc
    items:
      - label: "N_MEMORY 拆分"
        text: "NUMA 节点拆出 common/private 两族，隔离做在 zonelist 上——设备内存「可管理但不被打扰」的地基（见头条）"
      - label: "driver_override 默认关"
        text: "强绑驱动改白名单 opt-in，sysfs 触发空指针的攻击面被连根砍掉一类（见头条）"
      - label: "dma-buf mapping types v3"
        text: "NVIDIA 24 帖：dma-buf 映射带「类型」协商，跨设备共享 buffer 前先握手能力——v1/v2 本报已报道，v3 继续收敛 · <a href=\"https://lore.kernel.org/linux-media/<20261120-dma_mapping_type_v4-v3-0-c0183a409bdf@nvidia.com>/\">原文</a>"
      - label: "fs-verity VFS 化"
        text: "fsverity 的 ioctl 掩码与 inode 标志上提 VFS 通用层，文件系统接入 fs-verity 的门槛再降 · <a href=\"https://lore.kernel.org/linux-fsdevel/<20261120155032.187246-1-aalbersh@kernel.org>/\">原文</a>"

  - type: divider
    label: "📖 本期概念速查"
    kind: primary
  - type: toc
    items:
      - label: "N_MEMORY / zonelist"
        text: "N_MEMORY 是节点状态位「本节点有内存」；zonelist 是分配失败时的回退列表——NUMA 隔离的开关就藏在列表成员里"
      - label: "ZONE_DEVICE"
        text: "设备内存专区：不被 buddy 分配器管理，也不受 MM 服务扫描——私有 NUMA 节点出现前的唯一选择"
      - label: "driver_override"
        text: "sysfs 里的强绑开关：把设备强行绑到指定驱动，VFIO/UIO 用户态驱动框架的入口"
      - label: "fs-verity / Merkle tree"
        text: "文件级只读完整性：逐块哈希组成 Merkle 树，读时校验，篡改立现"
      - label: "VDPU / stateful decoder"
        text: "Rockchip 的视频解码硬件；stateful 指硬件自己维护码流状态，驱动只喂数据——与 stateless 相对"
      - label: "VKMS / configfs"
        text: "虚拟 KMS 驱动：无硬件跑通显示栈；configfs 是内核对象的用户态配置文件系统"

  - type: closing
    tagline: "如果对你有用，点个赞，或转给需要的朋友。"
    source: "数据来源：lore.kernel.org（全内核 13 列表）· 北京时间"
---
