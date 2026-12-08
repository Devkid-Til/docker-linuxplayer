---
title: "subdev 核心收编 sensor 与 VCM 的电源管理；Rust 三棵子树同日冲刺 7.5-rc1"
date: "2026-12-09"
desc: "v4l2-subdev 新增 PM_RUNTIME 标志；Rust xarray/timekeeping/DRM 三连 pull；MGLRU-FG 到 v9。"
column: "daily"
tags: ["media", "Rust", "mm", "DRM", "net", "fs", "block"]
blocks:
  - type: hook
    text: >-
      今天两条主线：<strong>v4l2-subdev 核心开始收编 sensor 与 VCM 的 runtime PM</strong>——电源管理从每个驱动搬进 v4l2-core；
      合并窗口里 <strong>Rust 三棵子树同日递 pull</strong>——xarray、timekeeping、DRM Rust 全部瞄准 7.5-rc1。
      另外 MGLRU-FG 走到 v9，objcg map RFC 想把 memcg 的 64K 上限拆掉。

  - type: image
    src: "http://kernelplayer.oss-cn-beijing.aliyuncs.com/kernel-blog/2026-12-09/cover.png"
    alt: "封面 · 12月9日 · subdev 收编电源管理与 Rust 三连 pull"

  - type: divider
    label: "📊 板块活跃度"
    kind: section
  - type: image
    src: "http://kernelplayer.oss-cn-beijing.aliyuncs.com/kernel-blog/2026-12-09/board-heat.png"
    alt: "板块活跃度条形图 · 12-09 近 24h"
  - type: paragraph
    text: >-
      近 24h 各板块真实计数：net 722 · mm 494 · DRM 472 · fs 242 · media 189 · PCI 183 · arch 103 ·
      LSM 81 · Rust 63 · block 46 · rt 32 · virtio 0（合计 2627；数据截至 12-09 06:31 北京）。
      比昨日（3157）回落约 17%：LSM 211→81、Rust 120→63、PCI 276→183 是主要降幅，
      昨天的跨列表大系列投递退潮；fs 213→242、arch 84→103 逆势上涨；DRM 微涨到 472，仍是第二大板块；
      virtio-dev 继续静默。

  - type: divider
    label: "🎬 今日导读"
    kind: primary
  - type: toc
    items:
      - label: 头条
        text: v4l2-subdev 核心 runtime PM——sensor 与 VCM 的电源管理搬进 v4l2-core
      - label: 头条
        text: Rust 三棵子树 pull——xarray、timekeeping、DRM Rust 瞄准 7.5-rc1
      - label: media
        text: V4L2 fdinfo 指标接口 v6；无状态编解码器 ftrace v5
      - label: DRM
        text: Rockchip 保留 bootloader framebuffer RFC v2；RK3308 补显示
      - label: mm
        text: MGLRU-FG v9；objcg map 挑战 64K memcg 上限
      - label: net
        text: veth 的 BQL v8——暗缓冲交给 qdisc
      - label: fs
        text: NTFS 延迟分配记账 17 连发
      - label: 机制
        text: 运行时 IRQ 隔离、BPF 读 SIMD、serial 原子帧发送

  - type: divider
    label: "💡 今日头条"
    kind: primary
  - type: headline
    title: "相机 sensor 和 VCM 的电源管理，要从每个驱动搬进 v4l2 核心"
    meta: "〔12-09 03:34 北京〕· [PATCH 0/5] media: v4l2-subdev: Add core runtime-pm support for sensors and VCM"
    points:
      - label: 现状
        text: >-
          V4L2 subdev 框架里，sensor 和 VCM（音圈马达，负责自动对焦）驱动各自管 runtime PM：
          在 s_stream() 里 pm_runtime_get_sync()，流启动失败再手工回滚。VCM 与 sensor 的上电顺序，
          在 x86 上靠一条 runtime-pm link 维持。
      - label: 痛点
        text: >-
          这套样板代码每个驱动重复一遍；stream on 失败的回滚容易漏；VCM 先上电还是 sensor 先上电，
          各平台做法不一，新驱动稍不注意就写错顺序。
      - label: 方案
        text: >-
          新增 V4L2_SUBDEV_FL_PM_RUNTIME 标志，由 v4l2-core 在 stream on/off 前后统一做 pm_runtime get/sync，
          并把标志扩展到 VCM；privacy LED 提前到 stream on 之前点亮；在 v4l2-async 里接好这条路径；
          同时转换 ov02c10 与 dw9719 两个驱动作示例。
      - label: 为什么
        text: >-
          统一收编，而不是继续在每个驱动里复制。覆盖范围设计得很克制——不转换 sensor 驱动也能工作：
          只转 VCM，x86 上已有的 runtime-pm link 会在 s_stream() 之前自动拉起 sensor。
      - label: 效益
        text: >-
          5 个补丁，+97/−59；sensor 驱动删掉一堆样板与错误回滚路径，VCM 电源顺序由核心统一。
          作者在 Acer Iconia W4-820（ov5693 + ad5823）上实测过。
      - label: 下一步
        text: >-
          评审中。作者还提议把 x86 上「VCM→sensor」的 runtime-pm link 也移进 v4l2-core，
          让所有平台自动获得同样的上电顺序。
    verdict: >-
      相机驱动栈越复杂，越需要这种「把共性从驱动收进核心」的动作——这比再加一个 sensor 驱动更有价值。
    link: "https://lore.kernel.org/linux-media/<20261208193448.28807-1-johannes.goede@oss.qualcomm.com>/"

  - type: headline
    title: "Rust 三棵子树同日递 pull：xarray、timekeeping、DRM Rust 瞄准 7.5-rc1"
    meta: "〔12-09 03:48 北京〕· [GIT PULL] Rust xarray / Rust timekeeping / DRM Rust changes for v7.5-rc1"
    points:
      - label: 现状
        text: >-
          Rust for Linux 的基础设施按子树独立维护，每个合并窗口由各维护者向 Miguel Ojeda
          （DRM 侧向 Dave Airlie 与 Simona Vetter）发 [GIT PULL]。
      - label: 痛点
        text: >-
          Rust 驱动要真正写起来，缺的不是语法，而是核心容器与时间 API 的一等抽象——
          XArray、hrtimer、DRM 文件私有数据都在这个清单上。
      - label: 方案
        text: >-
          Andreas Hindborg 递上 Rust xarray（3 个提交，+72/−11：XArray::new 接受名字与 LockClassKey，
          用 new_xarray! 宏给每个调用点独立 lock class，修掉所有 XArray 共用一个锁类导致的 lockdep 误报）
          与 Rust timekeeping（11 个提交，+409/−76：Instant 按时间单位泛型化并新增 Sec；Delta 除法/取余
          跨 32/64 位一致 panic 并带 track_caller；新增 active()；核心是给 C 侧 hrtimer 加
          hrtimer_forward_safe_from_callback()，关闭与并发 start 的竞态）。Danilo Krummrich 递上 DRM Rust：
          lifetime 参数化的 DRM file private data、nova-core 的 r000 GSP 固件准备（类型化 NVKV codec、
          Falcon 固件加载与 DMA 改进、PRAMIN/TLB 锁改进）、Tyr 的 VM unmap/remap 修复。
      - label: 为什么
        text: >-
          xarray 是内核通用索引容器，Rust 驱动需要它以一等公民身份可用；timekeeping 这个 pull 里
          甚至带了 C 核心补丁——Thomas Gleixner 评审后同意它走 rust 树，这是 Rust 子树反向修改核心的清晰信号。
      - label: 效益
        text: >-
          若被接收，7.5 里 Rust 驱动可以用 XArray、更完整的 hrtimer 语义与 DRM 私有数据抽象；
          DRM Rust 还依赖 alloc 树的 in-place Vec/ArrayVec 与 driver-core 的 PCI SR-IOV 共享签名 tag。
      - label: 下一步
        text: >-
          三个 pull 都在 7.5-rc1 窗口里；DRM Rust 的外部依赖需要 driver-core 提前发一个 PR。
    verdict: >-
      合并窗口里的三连 pull，比任何 RFC 都更能说明 Rust 在内核已经进入「按窗口交付」的节奏。
    link: "https://lore.kernel.org/rust-for-linux/<20261208204414.81a0c506c8904ad4@kernel.org>/"

  - type: divider
    label: "📰 media"
    kind: section
  - type: highlight
    title: "V4L2 也要有 fdinfo：每个解码上下文用了多少硬件时间，可轮询了"
    meta: "〔12-09 04:55〕· [PATCH v6 0/6] media: Add fdinfo support for v4l2 drivers"
    points:
      - label: 定位
        text: >-
          v4l2 核心与 mem2mem 驱动（Hantro、rkvdec）。用户态目前只能靠 ftrace 抓驱动状态变化，
          要自己拼事件才能得到「这个流用了多久硬件」。
      - label: 做法
        text: >-
          新增 v4l2_metrics 结构与标准 fdinfo 输出；在 v4l2_fh 上分配 client-id，fork/dup 后也能识别同一个流；
          Hantro/rkvdec 先实现主时钟频率与硬件使用时间，Hantro 另加硬件周期计数；多核驱动预留 -<core_id> 字段；
          用户态示例是 v4l2top。
      - label: 效益或下一步
        text: >-
          工具可以按自己的节奏读快照，做功耗与利用率监控；v6 已把 client-id 纳入核心，仍在评审。
    relevance: >-
      相机/编解码驱动的可观测性，从「ftrace 追事件」升级为「像 GPU 一样读 fdinfo」。
    link: "https://lore.kernel.org/linux-media/<20261208-v4l2-add-fdinfo-v6-0-f73e7cd756ba@collabora.com>/"

  - type: highlight
    title: "v4l2 的 ftrace v5：把无状态编解码器的控制项写进 trace"
    meta: "〔12-09 05:08〕· [PATCH v5 0/8] v4l2: Add tracing for stateless codecs"
    points:
      - label: 定位
        text: >-
          v4l2-core 的 trace 层。无状态编解码器每一帧都要重新下发控制项，出错时很难看出是哪一帧、哪一组参数出的问题。
      - label: 做法
        text: >-
          把 visl 的私有 trace 提升到 v4l2-core；每个 struct 字段映射为独立的 trace field；
          v4l2_ctrl_ptr 补上缺失类型；trace 里带 client id；新增 HW run/done 事件，hantro 驱动接入。
      - label: 效益或下一步
        text: >-
          编解码流水线可以按帧追踪硬件运行区间；v5 继续评审。
    relevance: >-
      和 fdinfo 是同一个方向——把「黑盒硬件」变成可观测对象。
    link: "https://lore.kernel.org/linux-media/<20261208-v4l2-add-ftrace-v5-0-4ae586a6635a@collabora.com>/"

  - type: more
    title: "更多动态"
    items:
      - link: "https://lore.kernel.org/linux-media/<20261208184253.3579777-1-ramonjesusmiranda@gmail.com>/"
        text: "media：Qualcomm iris 解码器的状态与 teardown 修复 7 连发"
        time: "12-09 02:43"
      - link: "https://lore.kernel.org/linux-media/<20261208095342.67877-1-pavone.lawyer@gmail.com>/"
        text: "media：rkvdec 解绑时的时钟泄漏修复走到 v6"
        time: "12-08 17:53"
      - link: "https://lore.kernel.org/linux-media/<20261208-wave5-fw-values-v1-0-95e26d68152b@gmail.com>/"
        text: "media：wave5 校验固件返回的三个关键值"
        time: "12-08 20:44"
      - link: "https://lore.kernel.org/linux-media/<20261208160213.2223176-1-zihengw03@163.com>/"
        text: "media：saa7134-go7007 修 hpi_context 的 UAF 与模块引用，v2"
        time: "12-09 00:02"

  - type: divider
    label: "📰 DRM"
    kind: section
  - type: highlight
    title: "Rockchip 想保住开机 logo：把 bootloader 的 framebuffer 映射进 VOP IOMMU"
    meta: "〔12-08 23:44〕· [RFC PATCH v2 0/3] rockchip: keep the bootloader framebuffer mapped behind the VOP IOMMU"
    points:
      - label: 定位
        text: >-
          Rockchip 显示栈的 VOP2 与 IOMMU 层。kernel 接管显示时，bootloader 留在屏上的 framebuffer
          不在 DRM 的 IOMMU 域里，画面无法无缝延续。
      - label: 做法
        text: >-
          3 个补丁：rockchip-iommu 从设备树报告保留区（reserved-memory + iommu-addresses）；
          VOP2 节点允许 memory-region；DRM 在自己的 IOMMU 域里把保留区 1:1 映射，并让这些区间避开 drm_mm。
          v2 处理了 32 位 IOVA 放不下的区域、跨 4GiB 裁剪、重叠区间合并与 prot 冲突。
      - label: 效益或下一步
        text: >-
          作者在 ROCK 5B+（RK3588）+ EDK2 上实测：带节点时 2/2、3/3 次启动没有 rk_iommu 报错，
          logo → 控制台 → 桌面全程不断屏。VOP1 不支持 memory-region，16K/64K 页只做了编译测试。
    relevance: >-
      RK3588 开机 logo 闪烁/黑屏这类问题，根因常在这段「bootloader 画面交给 kernel」的窗口里。
    link: "https://lore.kernel.org/dri-devel/<20261204102757.47697-1-pavone.lawyer@gmail.com>/"

  - type: highlight
    title: "老 SoC 补显示：RK3308 的 VOP 与 RGB LCDC 走到 v2"
    meta: "〔12-08 11:55〕· [PATCH v2 0/3] Add Rockchip RK3308 VOP and RGB LCDC display support"
    points:
      - label: 定位
        text: >-
          Rockchip RK3308 的显示子系统，本轮补的是 VOP 与 RGB LCDC 这两块。
      - label: 做法
        text: >-
          v2 的 3 个补丁增加 VOP 与 RGB LCDC 的驱动/绑定支持。
      - label: 效益或下一步
        text: >-
          这类低功耗 SoC 上的 RGB 屏可以点起来；v2 仍在评审。
    relevance: >-
      Rockchip 平台的老 SoC 支持，往往决定存量板子能不能跑新内核。
    link: "https://lore.kernel.org/dri-devel/<20261208-b4-rk3308-vop-v2-0-7697e1ae05c0@sakurapi.org>/"

  - type: divider
    label: "📰 mm"
    kind: section
  - type: highlight
    title: "MGLRU-FG 到 v9：给回收器装一套「逻辑引用计数」"
    meta: "〔12-09 04:25〕· [PATCH v9 00/19] mm/mglru: frequency guided promotion (MGLRU-FG) and flag cleanup"
    points:
      - label: 定位
        text: >-
          mm/mglru 的页回收器。多代 LRU 用 generation 分代，但「多热才算热」一直靠单次访问标志
          与代际位置近似，冷热区分能力有限。
      - label: 做法
        text: >-
          把「代际 + 有界引用计数」合成逻辑引用数：访问增加 refs，达到阈值就提升到更新一代并把 refs
          压到较低阈值；代际老化让所有逻辑引用整体变冷，不需要逐页更新。系列还修了 MGLRU 的
          Active workingset 指标与 PSI 低估，并删掉一个 page flag。
      - label: 效益或下一步
        text: >-
          cover 给出 10% 到 50%+ 的性能/IO 改善（依负载而定），在桌面、大型服务器、Android 手机
          与 x86_64/arm64 虚机上测过；v9 已 rebase 到 Barry Song 的 swappiness 重构上。
    relevance: >-
      Kubernetes 用 workingset 指标做驱逐判断，MGLRU 此前在这里读数不稳——这条直接决定它能否大范围部署。
    link: "https://lore.kernel.org/linux-mm/<20261209-mglru-fg-v9-0-9a20fce0c70d@tencent.com>/"

  - type: highlight
    title: "objcg map RFC：把 memcg 的 64K 上限和 swap 元数据一起砍"
    meta: "〔12-09 03:25〕· [PATCH RFC 0/9] mm: introduce objcg map to lift the 64K memcg limit and shrink swap metadata"
    points:
      - label: 定位
        text: >-
          memcg 的对象 cgroup（objcg）记账与 swap 元数据。swap cluster 每槽用 memcg id 表标记归属，
          机器上 memcg 超过 64K 后 id 空间会被耗尽。
      - label: 做法
        text: >-
          引入 per-container 的 objcg 归属图，swap cluster 里只存紧凑的 objcg_map；
          xarray 按槽记录 objcg 所有者；把私有的 memcg ID 空间删掉。
      - label: 效益或下一步
        text: >-
          swap 元数据从 10 字节/槽降到约 8.20 字节，swap slab 的 SUnreclaim 降 55.5%；
          memcg 数超过 64K 不再撞 -EBUSY 死路。
    relevance: >-
      大规模容器的 swap 与内存记账，第一次看起来有希望同时变便宜和无上限。
    link: "https://lore.kernel.org/linux-mm/<20261209-b4-objcg-map-v1-0-a896dc7ca970@tencent.com>/"

  - type: divider
    label: "📰 net"
    kind: section
  - type: highlight
    title: "veth 的「暗缓冲」要交给 BQL 管：排队延迟搬回 qdisc 里可丢"
    meta: "〔12-09 03:06〕· [PATCH net-next v8 0/4] veth: add Byte Queue Limits (BQL) support"
    points:
      - label: 定位
        text: >-
          veth 驱动的发送路径。256 项 ptr_ring 是 qdisc 看不见的暗缓冲，满载时先堆 256 个包，
          fq_codel 等 AQM 看不到拥塞。
      - label: 做法
        text: >-
          给 veth 加 BQL：队列将满前停下，把多余包推回 qdisc 让 sojourn-based AQM 处理；
          因为 veth 逐个完成包会让 DQL 把上限压到两个包，v8 给软件接口加了完成合并——按队列窗口
          （byte_queue_limits/coal_usecs，veth 默认 100µs）收集完成再交给 dql_completed()，
          不改动硬件驱动。
      - label: 效益或下一步
        text: >-
          容器/虚机网络里的排队延迟从「暗缓冲」变成 AQM 可见、可丢；v8 已发到 net-next。
    relevance: >-
      云主机与容器网络大量走 veth，这条直接改变同主机东西向流量的延迟形状。
    link: "https://lore.kernel.org/netdev/<20261208190531.72492-1-simon.schippers@tu-dortmund.de>/"

  - type: divider
    label: "📰 fs"
    kind: section
  - type: highlight
    title: "NTFS 的延迟分配记账漏洞：80 秒把 79MB 空闲空间吃成 0"
    meta: "〔12-09 03:02〕· [PATCH v7 00/17] ntfs: delayed allocation accounting and stale data fixes"
    points:
      - label: 定位
        text: >-
          NTFS 驱动的 delayed allocation 预留（vol->dirty_clusters）与 iomap 写路径。
      - label: 做法
        text: >-
          17 个补丁补齐多条「不归还预留」的路径：truncate 截断的预留要释放；fallocate/直接 I/O/page_mkwrite
          填洞不消耗预留；簇分配失败保留预留；inode 被驱逐或流被删除时释放；并为 iomap 增加
          「一次 punch 一段干净块」和 iomap_dirty_folio_range() 两个助手。
      - label: 效益或下一步
        text: >-
          作者的压力测试里，128 MiB 卷在写/截断/punch-hole 混合负载下，statfs 空闲从 79MB 掉到 0
          只花 80 秒，$Bitmap 却是对的；同一批路径还会把洞里的旧盘数据写出去。系列带 Cc stable。
    relevance: >-
      「元数据看起来都对、空闲空间却没了」是延迟分配最阴的故障形态，这份 17 连发是按路径逐个堵。
    link: "https://lore.kernel.org/linux-fsdevel/<20261208-b4-ntfs-delalloc-fixes-v7-0-10746df5a0fa@proton.me>/"

  - type: divider
    label: "📰 Rust"
    kind: section
  - type: highlight
    title: "Rust 驱动模型继续长：ACPI WMI 总线抽象到 v3"
    meta: "〔12-08 18:14〕· [PATCH v3 0/5] rust: wmi: add ACPI WMI bus abstractions"
    points:
      - label: 定位
        text: >-
          Rust for Linux 的设备抽象层。WMI 是 x86 平台驱动常用的 ACPI 扩展总线（亮度、热键、传感器等）。
      - label: 做法
        text: >-
          v3 的 5 个补丁提供基于 buffer API 的 WMI 总线 Rust 抽象。
      - label: 效益或下一步
        text: >-
          x86 平台驱动可以开始用 Rust 写 WMI 客户端；仍在评审。
    relevance: >-
      platform 驱动是 Rust 化的下一个大目标，WMI 是绕不开的总线抽象。
    link: "https://lore.kernel.org/rust-for-linux/<20261208-rust-wmi-v3-0-d9a4439612ed@gmail.com>/"

  - type: more
    title: "更多动态"
    items:
      - link: "https://lore.kernel.org/rust-for-linux/<20261208204414.cb0bf59d305025f2@kernel.org>/"
        text: "Rust：timekeeping 子树 pull——Instant 按单位泛型、hrtimer 竞态修复（含一个 C 补丁）"
        time: "12-09 03:48"
      - link: "https://lore.kernel.org/dri-devel/<DNFNA07IE3X4.HSZ83HQJBK5D@kernel.org>/"
        text: "Rust：DRM Rust pull——file private data 生命周期参数化、nova-core 的 GSP 准备"
        time: "12-09 04:47"
      - link: "https://lore.kernel.org/linux-mm/<20261208212023.2149318-1-song@kernel.org>/"
        text: "mm：[PATCH v4 00/31] 把 notrace 从 inline 移到 __always_inline，treewide 31 封"
        time: "12-09 05:20"
      - link: "https://lore.kernel.org/linux-mm/<20261208-page_alloc-sashiko-fixes-v1-0-ee7f3bb197d4@kernel.org>/"
        text: "mm：page allocator 的 Sashiko 评审边角修复 4 连发"
        time: "12-09 02:12"
      - link: "https://lore.kernel.org/linux-fsdevel/<20261208174557.468649-1-koray.fra@gmail.com>/"
        text: "fs：fileattr API 增加读写 xflags 掩码，v7 12 封，NTFS 先行"
        time: "12-09 01:46"
      - link: "https://lore.kernel.org/linux-fsdevel/<cover.1796766946.git.wqu@suse.com>/"
        text: "fs：btrfs 对带数据校验和的 inode 一律 bounce 直接读，v2"
        time: "12-09 06:20"
      - link: "https://lore.kernel.org/linux-block/<20261208102350.744321-1-tom.leiming@gmail.com>/"
        text: "block：ublk 支持大于 PAGE_SIZE 的逻辑块大小"
        time: "12-08 18:23"
      - link: "https://lore.kernel.org/linux-mm/<20261208151554.96430-1-sj@kernel.org>/"
        text: "mm：DAMON 修 PHYS_PFN() 丢信息导致的无限 folio walk，hotfixes RFC v3"
        time: "12-08 23:16"

  - type: divider
    label: "📌 机制雷达：5 条跨域大改动"
    kind: primary
  - type: toc
    items:
      - label: genirq/cpuset 运行时 IRQ 隔离 RFC
        text: >-
          cpuset.cpus.partition=isolated 会移除 CPU 的调度与 housekeeping 状态，但 genirq 不消费它——
          之后新申请的 IRQ 仍可能落到隔离核上。8 连发给未管理的 IRQ 放置加「避开 runtime-isolated CPU」
          约束，含 x86 APIC 与 KUnit 测试；明确是 best-effort，不是硬契约。
          · <a href="https://lore.kernel.org/netdev/<20261208064413.1613273-1-kris.pan@intel.com>/">原文</a>
      - label: block 的 tag_set_list 去掉 RCU v3
        text: >-
          访问 set->tag_list 已由 set->quiesce_lock 串行化，RCU 保护成为多余；v3 顺带给遍历与修改
          加上上下文标注。 · <a href="https://lore.kernel.org/linux-block/<20261208072646.3132859-6-nilay@linux.ibm.com>/">原文</a>
      - label: BPF uprobes 读用户 SIMD 寄存器 RFC
        text: >-
          新增 kfunc bpf_get_user_simd_reg()：x86-64 上可读 XMM0–15 的低 8/16 字节，AVX/AVX-512 高位不返回；
          不改变 TIF_NEED_FPU_LOAD，读不安全就返回 -EAGAIN，内核 probe 调用直接拒绝。arm64 留作后续。
          · <a href="https://lore.kernel.org/lkml/<20261208213000.2441599-1-deparker@redhat.com>/">原文</a>
      - label: seq_file 起始缓冲固定 4K
        text: >-
          64K 页机器上读 /proc 文件会先分配并清零 64K，而实测 99.4% 的 seq 文件不到 4K。
          3 个补丁让默认首缓冲固定 4K（sysfs 例外），/proc/self/stat 打开读关快 15%，省下的几乎全是清零。
          · <a href="https://lore.kernel.org/netdev/<20261208222408.67218-1-usama.arif@linux.dev>/">原文</a>
      - label: serial 原子帧发送
        text: >-
          新增 TIOCSERMSGCAPS / TIOCSERWRITEMSG，把「帧」作为不透明数组一次提交：每帧带 post-TEMT guard
          与可选最小帧间隔，可走 ioctl 或 io_uring 的 URING_CMD；串口核心负责校验、排空与在帧边界报告进度。
          · <a href="https://lore.kernel.org/linux-arch/<20261208-submit-serial-framed-tx-v1-v1-0-07c7754dbdee@gmail.com>/">原文</a>

  - type: divider
    label: "📖 本期概念速查"
    kind: primary
  - type: toc
    items:
      - label: VCM
        text: 音圈马达（voice coil motor），相机模组的自动对焦执行器；在 V4L2 里是独立的 subdev 驱动。
      - label: runtime PM link
        text: 设备间的 runtime-pm 依赖：子设备活跃时自动拉起父设备；x86 上 VCM→sensor 的上电顺序就靠它。
      - label: V4L2_SUBDEV_FL_PM_RUNTIME
        text: 新的 subdev 标志，声明「电源管理交给 v4l2-core」，由核心在 stream on/off 时统一 get/sync。
      - label: fdinfo
        text: /proc/<pid>/fdinfo/<fd> 里的每文件描述符统计；GPU 用它报显存与引擎占用，V4L2 本轮想用它报硬件使用时间。
      - label: MGLRU-FG 与逻辑引用计数
        text: 多代 LRU 的频率引导提升；代际 + 有界 refs 合成逻辑引用数，比单次访问标志更能区分冷热。
      - label: objcg
        text: object cgroup，memcg 对内核对象（页表、swap 槽等）的记账单位；objcg map 是它新的紧凑归属表。
      - label: BQL / DQL
        text: Byte Queue Limits / Dynamic Queue Limits，驱动侧限制在途字节数，把排队推给 qdisc 的 AQM。
      - label: post-TEMT guard
        text: 串口发送器完全空（TEMT）之后再等一段保护间隔；用空闲时间做帧分隔的协议依赖它。

  - type: closing
    tagline: "如果对你有用，点个赞，或转给需要的朋友。"
    source: "数据来源：lore.kernel.org（全内核 13 列表）· 北京时间"
---
