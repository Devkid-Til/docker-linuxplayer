---
title: "XDP 打进「内核读不到」的内存：零拷贝收包也能挂程序"
date: "2026-11-18"
desc: "XDP 首次支持 devmem/io_uring 的不可读载荷；sched/mmcid 17 帖修 6 个稳定版问题；RK3588 相机与 D128 同台。"
column: "daily"
tags: ["net", "sched", "mm", "media", "DRM", "LSM", "arch", "Rust"]
blocks:
  - type: hook
    text: >-
      今天最硬的一条在收包路径：<strong>XDP 第一次能挂在「内核读不到载荷」的零拷贝内存上</strong>——
      devmem 与 io_uring 的 RX 缓冲，从此可以跑原生 XDP 程序。同一天，
      <strong>sched/mmcid 用 17 帖修掉 6 个要回稳定版的问题</strong>，
      其中一个会让 2–3 核的小机器在失败 execve 后整机锁死。

  - type: image
    src: "http://kernelplayer.oss-cn-beijing.aliyuncs.com/kernel-blog/2026-11-18/cover.png"
    alt: "封面 · 11月18日 · XDP 打进内核读不到的内存"

  - type: divider
    label: "📊 板块活跃度"
    kind: section
  - type: image
    src: "http://kernelplayer.oss-cn-beijing.aliyuncs.com/kernel-blog/2026-11-18/board-heat.png"
    alt: "板块活跃度条形图 · 11-18 近 24h"
  - type: paragraph
    text: >-
      近 24h 各板块真实计数：net 913 · mm 432 · DRM 381 · fs 267 · LSM 175 · media 149 ·
      block 81 · PCI 79 · Rust 68 · rt 68 · arch 15 · virtio 1（合计 2629）。
      netdev 继续居首（前一日 880 → 913），mm 从 506 回落到 432，block 从 155 腰斩到 81；
      今天的两个头条正好一个落在 net、一个落在 sched/mm。

  - type: divider
    label: "🎬 今日导读"
    kind: primary
  - type: toc
    items:
      - label: 头条
        text: XDP 能挂在「内核读不到载荷」的零拷贝队列上了——头部可读、载荷不可读也能做决定
      - label: 头条
        text: sched/mmcid 17 帖：失败 execve 的坏 CID、小机器锁死、旧 mm 的 use-after-free
      - label: 板块
        text: RK3588 VICAP 的 reset 之争、dwmac4 RX 环耗尽、D128 页表、Landlock 四部曲
      - label: 机制
        text: 不可读内存的访问红线；拿掉隐式限流要补显式 stall；AI 辅助补丁的自我披露
      - label: 速查
        text: XDP frags、unreadable fragments、mm_cid、D128、page_ext、EPOLLEXCLUSIVE

  - type: divider
    label: "💡 今日头条"
    kind: primary

  - type: headline
    title: "XDP 第一次可以挂在「内核读不到」的内存上"
    meta: "〔11-18 00:47 北京〕· [PATCH net-next 0/7] XDP with io_uring zero-copy RX and devmem · Björn Töpel"
    points:
      - label: 现状
        text: XDP 在驱动最早收包点运行，前提是内核能读这个包——它要解析头部、跑 helper。但 devmem 与 io_uring 零拷贝 RX 把载荷放在内核无法通过普通包 API 读取的 provider 内存里；header split 只把头部留在普通内核内存。
      - label: 痛点
        text: 今天内核直接拒绝「XDP + 这类内存提供者」出现在同一个设备上，无论谁先挂。只想看头部做过滤与统计的程序，被迫在「拷贝载荷」和「关掉零拷贝」之间二选一。
      - label: 方案
        text: 7 帖复用内核已有的 XDP_FLAGS_FRAGS_UNREADABLE 标记：xdp_buff_add_frag() 给 net_iov 片段打标，skb 构造时带成 skb->unreadable；helper 遇到不可读片段就拒绝读写，头部访问照常；XDP_PASS 保留载荷给正常收包路径，XDP_DROP 不读直接释放，重定向与 AF_XDP 拷贝在标记存在时拒绝，XDP_TX 由驱动拒绝（provider 内存只做接收映射）。
      - label: 为什么
        text: 只有声明 xdp_unreadable 支持的驱动才接受这种组合；fbnic 是本系列里的真实驱动，netdevsim 只验证挂载规则、不验证对 provider 内存的包访问。generic XDP 仍然拒绝——它要先拷贝或 linearize 非线性 skb，正好会踩到 provider 数据。
      - label: 效益
        text: 零拷贝收包与 XDP 不再互斥：头部可读就足以做过滤、采样与丢弃决定。selftests 同时覆盖 devmem 与 io_uring RX 两条路径。
      - label: 下一步
        text: 边界规则已写进 netmem.rst；接下来是更多驱动声明支持，以及 generic XDP 是否需要单独的一套处理。
    verdict: "这条改动的本质是把「内存所有权」与「CPU 访问权」拆开——内核不需要读载荷，也能对包做决定。"
    link: "https://lore.kernel.org/netdev/<20261117164700.2157816-1-bjorn@kernel.org>/"

  - type: headline
    title: "execve 失败后整机锁死：sched/mmcid 用 17 帖钉死 6 个问题"
    meta: "〔11-18 00:17 北京〕· [PATCH 00/17] sched/mmcid: fixes for execve, mode switches and affinity · Mathieu Desnoyers"
    points:
      - label: 现状
        text: mm_cid 是 rseq 的并发 ID：每个线程在一个地址空间里拿一个紧凑编号，用来分摊 per-CPU 计数器的竞争。它随 mm 生命周期、线程加入/退出、CPU 亲和性一起变化，状态机横跨 exec、fork、exit 与调度器。
      - label: 痛点
        text: 现有测试覆盖不到的路径——线程数上下波动、exit/fork、失败的 execve、别的进程改亲和性——藏着 6 个问题：失败 execve 返回用户态时 CID 是 0x80000000；2–3 核机器在失败 execve 后锁死；io_uring/vhost worker 抢走进程的 ID；亲和性变化在 exec 期间丢失；set_cpus_allowed_common() 里旧 mm 被 use-after-free。
      - label: 方案
        text: 前 6 帖是修复（全部标 stable）：运行时加入 mm 的任务补发 CID；io_uring/vhost worker 不分配 CID；首个用户加入时清理 mm 的陈旧 per-CPU 状态；运行中的 joiner 在 fixup 完成前保持 inactive；首个用户加入时带上它的 allowed CPUs；同步 mm 销毁与亲和性更新（Weiming Shi 的补丁）。
      - label: 为什么
        text: 11 个新 selftest 放在 tools/testing/selftests/rseq，其中 4 个在缺对应修复时必然失败；作者用 Spin 模型找到第 4 帖的窗口，并在 2–64 CPU 的 x86-64 QEMU（带 lockdep）上全量跑过。
      - label: 效益
        text: 小机器锁死、坏 CID、exec 期间丢亲和性这三类问题第一次有了回归测试兜底；改动基于 tip sched/urgent，方向是直接进稳定版。
      - label: 下一步
        text: 作者点名请 Thomas/Peter 审第 3 帖（Thomas 的清理代码），并说明第 15 个测试需要注入延迟才稳定触发，问维护者是否愿意把延迟点上游化。
    verdict: "值得注意的不只是补丁数量：cover letter 写明补丁、提交信息与测试由一个 LLM 编码助手在他指导下写出、由他逐条审阅——「复现器不再失败只证明症状消失，不证明修复方式正确」。"
    link: "https://lore.kernel.org/linux-mm/<cover.1794932121.git.mathieu.desnoyers@efficios.com>/"

  - type: divider
    label: "📰 net / 网络"
    kind: section

  - type: highlight
    title: "★ Rockchip 的 dwmac4：RX 环耗尽后不能干等中断"
    meta: "〔11-17 12:28 北京〕· [PATCH net-next] net: stmmac: dwmac4: schedule RX NAPI on Receive Buffer Unavailable · David Wu（Rockchip）"
    points:
      - label: 定位
        text: dwmac4 是 RK3588 等 SoC 上的千兆 MAC。RX 环被填满后，RX DMA 进入 suspend 状态，不再产生 Receive 中断；新帧留在 MTL RX FIFO 里，FIFO 溢出就丢。
      - label: 做法
        text: 单帖在 Receive Buffer Unavailable（RBU）中断里调度 RX NAPI——NAPI poll 中的 stmmac_rx_refill() 会补环并更新 RX tail，RX DMA 才恢复。
      - label: 效益
        text: 环耗尽从「静默丢包直到应用层发现」变成「中断驱动补环」，这是中断语义与 DMA 状态机对齐的典型修法。
    relevance: "和你相关：RK3588 的 GMAC 就是 dwmac4；做以太网压力测试或 PTP 时，值得对照下游 BSP 看有没有同一处 RBU 补丁。"
    link: "https://lore.kernel.org/netdev/<20261117042754.96177-1-david.wu@rock-chips.com>/"

  - type: divider
    label: "📰 media / 相机"
    kind: section

  - type: highlight
    title: "★ RK3588 VICAP：runtime suspend 里的 reset 正在和 IOMMU 打架"
    meta: "〔11-18 00:12 北京〕· [PATCH v1 1/2] media: rockchip: rkcif: Don't reset the hardware in runtime suspend · Michael Riesch（Collabora）"
    points:
      - label: 定位
        text: rkcif 是 RK3588 的摄像头采集前端（VICAP）。它的 runtime suspend 会对硬件做 reset，而这个 reset 同时复位 VICAP 的 IOMMU。
      - label: 做法
        text: 原帖想直接删掉 reset 和随之无用的 reset control：IOMMU 驱动若在 assert/deassert 的窗口里访问寄存器（例如 rk_iommu_zap_lines() 做 IOTLB shootdown），系统会挂死。Michael 回复认同现状是「碰巧多数情况能用的 crude hack」，但认为直接删不是正解——下游有补丁把 reset 改成 shared，那才是方向。
      - label: 效益
        text: 结论尚未收敛，但问题边界清楚了：suspend 路径的 reset 与 IOMMU 的并发访问，必须有显式的所有权或共享约定。
    relevance: "和你相关：RK3588 相机链路（CSI → VICAP → IOMMU）的 suspend/resume 最容易出偶发挂死；这条讨论给出的切入点正是 reset 所有权。"
    link: "https://lore.kernel.org/linux-media/<55886a47-47a5-4f52-97d8-69b5142ecb28@collabora.com>/"

  - type: divider
    label: "📰 DRM / 显示"
    kind: section

  - type: highlight
    title: "★ DRM 原子提交：拿掉 fake_commit 的 -EBUSY，就得自己补限流"
    meta: "〔11-18 04:03 北京〕· [PATCH 0/6] drm/atomic-helper: Eliminate the fake_commit spurious -EBUSYs · Ville Syrjälä（Intel）"
    points:
      - label: 定位
        text: 没有 CRTC 的 plane/connector 走 fake_commit 路径。它此前会返回 -EBUSY，既制造假错误，也顺带限制了提交队列的深度。
      - label: 做法
        text: 6 帖消除这些 spurious -EBUSY，并显式补上 stall 处理（否则队列无界会 oops 内核）；同时把 fake_commit->flip_done 的完成点收敛到 setup_commit，并加 KUnit 覆盖。
      - label: 效益
        text: 驱动不再被假错误打断；队列深度从「靠错误码副作用」变成显式的等待策略。
    relevance: "和你相关：写 DRM 驱动时，fake commit 常出现在「plane 已更新但 CRTC 未参与」的场景；这套改动把返回值语义理顺了。"
    link: "https://lore.kernel.org/dri-devel/<20261117200253.27078-1-ville.syrjala@linux.intel.com>/"

  - type: divider
    label: "📰 mm"
    kind: section

  - type: highlight
    title: "★ KMSAN 的元数据搬出 struct page：HugeTLB 初始化不再抹掉影子内存"
    meta: "〔11-17 20:07 北京〕· [PATCH v2 0/7] KMSAN: Move per-page metadata out of struct page · Muchun Song（ByteDance）"
    points:
      - label: 定位
        text: KMSAN 用影子内存与 origin 追踪未初始化内存；每个页的 shadow/origin 指针此前存在 struct page 里。
      - label: 做法
        text: 启动时 gigantic HugeTLB 页会在 kmsan_init_shadow() 之后重新初始化页描述符，把元数据映射抹掉。v2 把指针搬进 page_ext——page_ext 独立于 struct page 内容，且在 kmsan_init_shadow() 之前就可用。
      - label: 效益
        text: 不必在 memmap 路径里塞 KMSAN 专用状态，也不必把 kmsan_init_shadow() 推到 memblock 拆除之后。
    relevance: "和你相关：调内存相关驱动时，KMSAN 报的「未初始化值」若来自被抹掉的元数据，会表现为随机噪声；这类基础设施修复能减少误报。"
    link: "https://lore.kernel.org/linux-mm/<20261117120627.50601-1-songmuchun@bytedance.com>/"

  - type: highlight
    title: "★ dma-buf 记账落到客户端 cgroup：gralloc 的账终于有人认"
    meta: "〔11-17 16:39 北京〕· [PATCH v5 0/8] memcg: dma-buf cgroup accounting and charge transfer · T.J. Mercier（Google）"
    points:
      - label: 定位
        text: gralloc 这类共享内存分配器会替不同 cgroup 的客户端进程分配 dma-buf；当前内存记在分配器自己的 cgroup 上，客户端的内存限制看不见这些 buffer。
      - label: 做法
        text: v5 引入 MEMCG_DMABUF 统计与 obj_cgroup_reserve/cancel、mem_cgroup_commit/uncharge 一组接口，并用 charge_fd 把记账转给真正使用 buffer 的进程。
      - label: 效益
        text: 客户端 cgroup 的内存限制第一次能覆盖到它实际占用的 GPU/相机 buffer。
    relevance: "和你相关：相机与显示管线大量使用 dma-buf；记账打通后，「进程把整机内存吃光但账上看不见」的情况会减少。"
    link: "https://lore.kernel.org/linux-media/<20261117-v2_20230123_tjmercier_google_com-v5-0-1ce975f2a9ad@redhat.com>/"

  - type: divider
    label: "📰 security / LSM"
    kind: section

  - type: highlight
    title: "★ Landlock 四部曲：把「能力检查」也变成 LSM 能否决的对象"
    meta: "〔11-17 18:12 北京〕· Fix Landlock mediation of commoncap's capability checks 等 4 个系列 · Mickaël Salaün"
    points:
      - label: 定位
        text: 能力检查（capable()）长期是 LSM 的盲区：AppArmor、Smack、SELinux 需要检查各自策略守护的能力，而 Landlock 的 CAPABILITY_USE（v7.4 合入）要限制这类使用。
      - label: 做法
        text: 4 个系列（6+2+6+4 帖）：commoncap 的能力检查接入 LSM；PR_SET_SECUREBITS 从 cap_capable() 改用 ns_capable()，让 LSM 能拒绝；新增 security_capable_lsm() 供三个 LSM 在检查策略守护的能力时调用；命名空间与能力拒绝记录补上类型、ID 与裁决信息。
      - label: 效益
        text: 「谁能否决一次能力使用」从隐式约定变成显式钩子；拒绝记录可以直接当审计证据。
    relevance: "和你相关：做嵌入式安全加固（lockdown / SELinux / AppArmor）时，能力检查的 LSM 介入点决定了策略能不能真正落地。"
    link: "https://lore.kernel.org/linux-security-module/<20261117101157.2520463-1-mic@digikod.net>/"

  - type: divider
    label: "📰 arch / 虚拟化"
    kind: section

  - type: highlight
    title: "★ arm64 的 128 位页表（D128）第 3 版：页表几何与描述符都齐了"
    meta: "〔11-17 15:06 北京〕· [PATCH V3 00/14] arm64/mm: Enable 128 bit page table entries · Anshuman Khandual（Arm）"
    points:
      - label: 定位
        text: arm64 的页表项一直是 64 位；FEAT_D128 把 TTBR0/1_EL1 与 PAR_EL1 扩到 128 位，描述符也随之变宽。
      - label: 做法
        text: 14 帖补齐页表几何与描述符；D128 只支持权限间接（FEAT_S1PIE），缺特性时启动 panic（新增 CPU_STUCK_REASON_NO_D128）；TTBR/PAR 更新改用 MSRR/MRRS，PA_BITS 仍限 52 位，启动时清一次完整 128 位。
      - label: 效益
        text: 这是「地址空间上限」层面的架构扩展；对驱动开发者更直接的影响是：页表项宽度不再是常量，遍历代码里的硬编码假设要开始收敛。
    relevance: "和你相关：读 arm64 页表遍历或 IOMMU 代码时，D128 会把「一个 PTE 就是一个 u64」这个隐含前提打破。"
    link: "https://lore.kernel.org/linux-mm/<20261117070613.1183243-1-anshuman.khandual@arm.com>/"

  - type: highlight
    title: "★ 一台机器跑多个 Linux 内核：mklinux 上 arm64 了"
    meta: "〔11-18 06:46 北京〕· [ANNOUNCE] mklinux v7.0-mk5: multikernel Linux, now on arm64 · Cong Wang"
    points:
      - label: 定位
        text: mklinux 是树外分支：host 内核把一部分 CPU、内存、PCI 设备划出来，用 kexec_file_load() 载入另一个内核并在这些资源上原生启动——不需要 hypervisor。
      - label: 做法
        text: v7.0-mk5 在 v7.0 上累积 330 帖（本版 114 帖）：arm64 用 PSCI 启停 CPU、host 为租户内核生成设备树、GICv3 只初始化自己的 redistributor/CPU 接口；PCI 设备 DMA 经 SMMUv3 限制在租户内存，VT-d 侧给租户分配并校验中断重映射表项。
      - label: 效益
        text: 内核升级与崩溃恢复可以做成「把整机交给新内核」；租户之间靠 IOMMU 做 DMA 隔离，设备以 lease 的形式出借。
    relevance: "和你相关：多内核共享 PCI 设备的建模（lease + DMA confinement）与 VFIO 的「设备归属」是同一类问题，值得看它怎么划边界。"
    link: "https://lore.kernel.org/lkml/<avzZLLKSZIlqAjag@pop-os.localdomain>/"

  - type: divider
    label: "📰 Rust / fs / block"
    kind: section

  - type: highlight
    title: "★ Rust 的 DamFence：所有权析构能不能替代显式 signal？"
    meta: "〔11-18 00:36 北京〕· [PATCH] rust: DamFence: Remove warning about unsignaled drop · Danilo Krummrich / Christian König"
    points:
      - label: 定位
        text: dma-fence 的语义是「由硬件事件显式 signal」；Rust 抽象里 fence 会随对象 drop。有人提议删掉「unsignaled drop」告警，讨论随即变成语义之争。
      - label: 做法
        text: Christian König 反对：signal 应该由驱动在 HW 事件时显式做，不能作为对象析构的副作用。Danilo Krummrich 反驳：HW state → jobqueue → job → driver fence 的所有权层级决定了 teardown 时 drop 顺序是明确的，在 drop 里带错误 signal 是合法收尾，而且给 HW state 对象做引用计数才是坏做法。
      - label: 效益
        text: 讨论没有直接结论，但把「Rust 所有权模型如何映射 dma-fence 语义」的边界讲清楚了。
    relevance: "和你相关：写 DRM/Rust 驱动或评审抽象层时，「语言模型 vs 子系统语义」的冲突会反复出现，这段是现成案例。"
    link: "https://lore.kernel.org/linux-media/<DMXMSIQONGUW.1RRNS7I6LACD6@kernel.org>/"

  - type: more
    title: "更多动态 · 网络 / 相机 / 存储"
    items:
      - link: "https://lore.kernel.org/linux-media/<20261117-uvc-dji-v1-0-7cb3cf3b4b5a@chromium.org>/"
        text: "[PATCH 0/2] media: uvcvideo: Fix HEVC formats for DJI cameras——sizeimage 为 0 导致 REQBUFS 失败，改为不按 0 建队列并强制 COMPRESSED 标志"
        time: "11-17 19:45"
      - link: "https://lore.kernel.org/netdev/<20261116230555.2305867-1-kuniyu@google.com>/"
        text: "[PATCH v2 net-next 0/7] tcp: Prevent tcp_collapse() from bloating queue——收敛队列膨胀，接续 sk_forward_alloc 变负的修复"
        time: "11-17 07:05"
      - link: "https://lore.kernel.org/netdev/<20261117-add-board-ok3572-c-net-v4-0-4e9da569395a@qq.com>/"
        text: "[PATCH net-next v4 0/2] net: stmmac: Add RK3572 support——RK3572 GMAC 绑定与双以太网控制器支持，OK3572-C 实测"
        time: "11-17 17:04"
      - link: "https://lore.kernel.org/netdev/<20261117123956.11981-1-ansuelsmth@gmail.com>/"
        text: "[PATCH net-next v22 00/15] net: pcs: Introduce support for fwnode PCS——PCS 从固定 PHY 描述转向 fwnode，第 22 版"
        time: "11-17 20:40"
      - link: "https://lore.kernel.org/netdev/<20261117203137.804424-1-toddfreed@meta.com>/"
        text: "[PATCH net v6 0/8] psp, tls: don't send offloaded contents in cleartext——避免卸载路径把明文当密文发出去"
        time: "11-18 04:33"
      - link: "https://lore.kernel.org/linux-media/<20261117-upstream-s5k3t2-v5-0-1f7f5fde9e2a@proton.me>/"
        text: "[PATCH v5 0/2] media: i2c: Samsung S5K3T2 image sensor——dt-bindings 与驱动同步到第 5 版"
        time: "11-18 04:20"
      - link: "https://lore.kernel.org/linux-media/<avxKOmxCBLF+7qdT@jpc00229873>/"
        text: "[REGRESSION] 5.15.y, 5.10.y: media: uvcvideo: please backport 5b9c75c794ce——旧稳定版请求回移植"
        time: "11-17 20:36"
      - link: "https://lore.kernel.org/linux-block/<20261117155739.304506-1-dlemoal@kernel.org>/"
        text: "[PATCH v12 00/13] Add support for storage element depopulation——可移除存储单元的整套支持到第 12 版"
        time: "11-17 23:57"

  - type: more
    title: "更多动态 · mm / DRM / fs / Rust"
    items:
      - link: "https://lore.kernel.org/linux-mm/<20261117-huge-pfnmap-fault-races-v2-0-276007e73bcb@kernel.org>/"
        text: "[PATCH v2 0/4] mm: fix races between huge and non-huge faults in PFN mappings——大页与普通缺页在 PFN 映射上的竞争"
        time: "11-18 02:31"
      - link: "https://lore.kernel.org/linux-mm/<20261117123716.7567-1-david@kernel.org>/"
        text: "[GIT PULL] Core MM fixes for 7.4-rc4——本周期核心 MM 修复批次已发出"
        time: "11-17 20:37"
      - link: "https://lore.kernel.org/dri-devel/<20261117-prt-explicit-sync-v2-0-bb3851cb6a0c@pixelcluster.dev>/"
        text: "[PATCH v2 00/10] drm/amdgpu: Rework VM update ops for batching and explicit sync——GPUVM 更新批量化与显式同步"
        time: "11-17 21:25"
      - link: "https://lore.kernel.org/dri-devel/<20261117145435.1629839-3-sanjay.kumar.yadav@intel.com>/"
        text: "[PATCH v5 0/1] gpu/buddy: Fix quadratic cost of range-biased allocation——剪掉耗尽子树，去掉区间分配的二次开销"
        time: "11-17 23:03"
      - link: "https://lore.kernel.org/linux-fsdevel/<20261117171958.2982801-1-dhowells@redhat.com>/"
        text: "[PATCH v18 00/17] netfs, iov_iter: Use a chain of bio_vec arrays instead of folio_queue——I/O 迭代器换底层容器"
        time: "11-18 01:20"
      - link: "https://lore.kernel.org/linux-fsdevel/<CAHk-=wjqParwoB8wb9KfGVpbwUwvKvObpLOo=XPM0GGfkn3ibw@mail.gmail.com>/"
        text: "[PATCH] pipe: keep per-write wakeups for EPOLLEXCLUSIVE consumers——Linus 亲自把 wait_event 的 exclusive 布尔换成通用 wq_flag"
        time: "11-18 03:48"
      - link: "https://lore.kernel.org/linux-fsdevel/<20261117001507.1611984-3-dakr@kernel.org>/"
        text: "[PATCH v3 2/5] rust: sync: add WaitQueue infrastructure——Rust 侧的等待队列抽象"
        time: "11-17 08:15"
      - link: "https://lore.kernel.org/rust-for-linux/<20261117125332.2293479-1-tomo@flapping.org>/"
        text: "[PATCH v10] rust: workqueue: take a Delta<Jiffy> for the enqueue delay——延迟参数改成带类型的 Delta"
        time: "11-17 20:53"

  - type: divider
    label: "📌 机制雷达：今天值得记住的 4 条"
    kind: primary
  - type: toc
    items:
      - label: 「不可读内存」的分层线
        text: XDP 的 unreadable frags 把「内存归谁所有」与「CPU 能不能读」拆成两件事，helper、redirect、XDP_TX 各自划红线——零拷贝时代的通用约束 · <a href='https://lore.kernel.org/netdev/<20261117164700.2157816-1-bjorn@kernel.org>/'>原文</a>
      - label: 隐式限流不能裸删
        text: drm fake_commit 的 -EBUSY 既是假错误，也顺带限制了队列深度；删掉它必须补显式 stall，否则 oops——移除副作用之前先找它的隐藏职责 · <a href='https://lore.kernel.org/dri-devel/<20261117200253.27078-1-ville.syrjala@linux.intel.com>/'>原文</a>
      - label: AI 辅助补丁开始自我披露
        text: mmcid 的 cover letter 写明由 LLM 助手在他指导下写全部补丁与测试；DRM fake_commit 标注 Assisted by Claude Sonnet 5.5；RK3572 的 stmmac 补丁带 AI assistance 段——评审对象正在从代码扩展到生成过程 · <a href='https://lore.kernel.org/linux-mm/<cover.1794932121.git.mathieu.desnoyers@efficios.com>/'>原文</a>
      - label: 能力检查进入 LSM 视野
        text: security_capable_lsm() 让 AppArmor/Smack/SELinux 能检查守护自身策略的能力，PR_SET_SECUREBITS 从 cap_capable 改 ns_capable——「谁能否决一次能力使用」被显式化 · <a href='https://lore.kernel.org/linux-security-module/<20261117101157.2520463-1-mic@digikod.net>/'>原文</a>

  - type: divider
    label: "📖 本期概念速查"
    kind: primary
  - type: toc
    items:
      - label: XDP / xdp.frags
        text: 在驱动最早收包点运行的 BPF 程序框架；frags 模式允许 data_end 不覆盖整包，程序只处理自己声明要看的部分
      - label: unreadable fragments / header split
        text: 载荷位于 provider 内存、内核不可读，头部仍留在普通内核内存；本系列用 XDP_FLAGS_FRAGS_UNREADABLE 标记这种片段
      - label: devmem / io_uring zero-copy RX
        text: 把收包缓冲放在设备或用户内存、内核不拷贝的零拷贝路径；此前与 XDP 互斥
      - label: mm_cid
        text: rseq 的并发 ID，给每个线程一个紧凑编号，以分摊 per-CPU 计数器竞争
      - label: D128 / FEAT_S1PIE
        text: arm64 的 128 位页表项与权限间接特性；D128 要求 S1PIE，两者缺一就启动 panic
      - label: page_ext
        text: 与 struct page 分离的扩展页元数据区，可用于存放调试/统计信息
      - label: EPOLLEXCLUSIVE
        text: epoll 的独占等待语义——多个等待者共享一个 fd 时只唤醒一个，pipe 的伪边沿触发要单独照顾它

  - type: closing
    tagline: "如果对你有用，点个赞，或转给需要的朋友。"
    source: "数据来源：lore.kernel.org（全内核 13 列表）· 北京时间"
---
