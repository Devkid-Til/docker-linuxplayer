---
title: "内核 QUIC 把数据路径与 socket API 摆上桌；NIC 驱动该不该用 BPF 写，吵到框架层"
date: "2026-12-14"
desc: "QUIC 15 补丁补齐帧、队列与 socket API；NIC-in-BPF 正面对线；camss 缓冲策略回退止损；DW-DP v13 带上 Rockchip 系统休眠。"
column: "daily"
tags: ["net", "media", "DRM", "mm", "PCI", "fs", "LSM", "Rust", "block", "sched", "virtio", "arch"]
blocks:
  - type: hook
    text: >-
      今天内核网络栈最重的两件事：<strong>QUIC 协议栈的第 3–5 部分上桌——帧、队列、socket API 全齐了</strong>；
      以及 <strong>「NIC 驱动用 BPF 写」从提案吵到框架层</strong>。相机侧，<strong>camss 给老平台的缓冲性能回退踩了刹车</strong>。

  - type: image
    src: "http://kernelplayer.oss-cn-beijing.aliyuncs.com/kernel-blog/2026-12-14/cover.png"
    alt: "封面 · 12月14日 · QUIC 数据路径与 NIC-in-BPF"

  - type: divider
    label: "📊 板块活跃度"
    kind: section
  - type: image
    src: "http://kernelplayer.oss-cn-beijing.aliyuncs.com/kernel-blog/2026-12-14/board-heat.png"
    alt: "板块活跃度条形图 · 12-14 近 24h"
  - type: paragraph
    text: >-
      近 24h 各板块真实计数：net 577 · DRM 168 · mm 136 · media 96 · rt 61 · LSM 60 · PCI 50 · block 25 · fs 24 · Rust 22 · arch 4 · virtio 0（合计 1223；数据截至 12-14 06:23 北京）。
      与昨日相比：net 435→577、rt 26→61、LSM 29→60 上行；DRM 201→168、mm 165→136、fs 115→24 回落。
      周末过后第一天，网络与实时两个板块先热起来。

  - type: divider
    label: "🎬 今日导读"
    kind: primary
  - type: toc
    items:
      - label: "头条"
        text: "内核 QUIC 数据路径与 socket API 15 补丁——协议栈第 3–5 部分一次补齐"
      - label: "头条"
        text: "「NIC 驱动用 BPF 写」吵到框架层：Alexei 拿缺陷统计回击 Andrew Lunn"
      - label: "media"
        text: "camss 回退 contiguous 缓冲，老平台性能止血；MT6983 相机套件开箱"
      - label: "DRM"
        text: "DW-DP Runtime PM v13 走进 Rockchip 系统休眠；msm VM_BIND 生命周期收口"
      - label: "mm / PCI / fs"
        text: "HVO 文档重新定义；liveupdate 补 PCI 自测；VFS 重构打开路径"

  - type: divider
    label: "💡 今日头条"
    kind: primary

  - type: headline
    title: "内核要长出 QUIC：帧、队列、socket API 一次补齐，协议栈第 3–5 部分上桌"
    meta: "〔12-13 08:05 北京〕· [PATCH net-next 00/15] net: implement QUIC data path, socket APIs, and documentation · Xin Long"
    points:
      - label: "现状"
        text: "QUIC（跑在 UDP 之上的加密传输协议，HTTP/3 的底座）目前主要活在用户态库里，内核网络栈只管 UDP/IP 这一层。"
      - label: "痛点"
        text: "用户态实现每个包都要跨一次 syscall 搬运，复用不到内核的 GSO/GRO、拥塞控制与定时器基础设施；服务端规模越大，这层搬运成本越显眼。"
      - label: "方案"
        text: "Xin Long 发出 15 补丁：帧编解码、发送/接收队列与流控、SACK 与重传、packet 构建/解析，加上 bind/listen/connect/accept/close、sendmsg/recvmsg、三组 socket option 与 ioctl/procfs 导出，并附 quic.rst 文档；net/quic 下新增约 7000 行（frame.c 约 3578 行、outqueue.c 1640 行、inqueue.c 744 行）。"
      - label: "为什么"
        text: "整个实现按五部分拆分审阅：本批是第 3–5 部分，第 1–2 部分（IPPROTO_QUIC 常量、socket 基础设施与加密/拥塞等子组件）此前已发；selftests 留到单独一批。接口选择标准 socket API，内核消费者与用户态走同一套门。"
      - label: "效益"
        text: "若被接受，QUIC 就像 TCP 一样成为内核协议栈的一等公民：数据路径走内核，应用侧仍是熟悉的 socket 接口。"
      - label: "下一步"
        text: "社区接下来要回答的还是老问题：加密与协议状态放内核值不值、API 能否稳定、维护成本多大；这一批先让「数据路径长什么样」有了实物。"
    verdict: "十几年的「QUIC 到底该不该进内核」争论，这次第一次把完整数据路径和 socket API 一起摆上桌。"
    link: "https://lore.kernel.org/netdev/<cover.1797120240.git.lucien.xin@gmail.com>/"

  - type: headline
    title: "「NIC 驱动用 BPF 写」吵成框架之争：Alexei 拿缺陷统计回击 Andrew Lunn"
    meta: "〔12-14 02:17 北京〕· [PATCH bpf-next 00/12] net: NIC drivers in BPF · Alexei Starovoitov 回复 Andrew Lunn"
    points:
      - label: "现状"
        text: "NIC 驱动历来用 C 写、跑在内核态，mlx5、ice、idpf 这些数据中心网卡驱动是内核里 bug 最密集的代码之一。"
      - label: "痛点"
        text: "驱动里的描述符环、DMA 地址、内存生命周期全靠人手写、手 review；一个越界写就能打穿整个内核。"
      - label: "方案"
        text: "bpf-next 上出现 12 补丁的 NIC drivers in BPF 系列：把网卡驱动的主体逻辑写成 BPF 程序（bpf_nic 框架），先有 igb 版本，mlx5 补上队列支持。"
      - label: "为什么"
        text: "Alexei 的反击是数据：过去两年 mlx5 有 47 个提到内存 bug 的修复、ice 22、idpf 16，而 stmmac 只有 6；他认为把驱动搬进 BPF，verifier 能在加载时就把「错误地址」这类问题挡掉。"
      - label: "效益"
        text: "Andrew Lunn 的质疑同样具体：bpf_nic 目前没有运行时换 buffer 的接口、stmmac 这类嵌入式主力驱动未必通用、没有 IOMMU 时硬件照样能写坏内存——BPF 不是万能安全网。"
      - label: "下一步"
        text: "这已经不是单个补丁的去留，而是「驱动的正确性交给 verifier，还是继续靠 review + IOMMU 兜底」的路线之争；结论会决定一大批网卡驱动怎么写。"
    verdict: "双方都在讲证据：一边是缺陷统计，一边是嵌入式现实。短期不会有结论，但讨论质量很高。"
    link: "https://lore.kernel.org/linux-pci/<DNJT7F7P195Y.2582RPGV96IVG@gmail.com>/"

  - type: divider
    label: "📰 net"
    kind: section

  - type: highlight
    title: "XDP 多程序挂载 v2：libbpf、bpftool、自测与文档全套跟上"
    meta: "〔12-14 05:13 北京〕· [PATCH bpf-next v2 00/12] bpf, xdp: multi-program XDP attachment"
    points:
      - label: "定位"
        text: "net 核心的 XDP 挂载点：一个网卡此前只能挂一个 XDP 程序，多租户/SDN 场景想拆多个 BPF 程序时只能自己套 dispatcher。"
      - label: "做法"
        text: "v2 在 v1 的多 links 基础上补齐用户态：libbpf 支持多链接、bpftool 展示、selftests 覆盖、文档说明；内核侧把旧式单程序排在 multi links 之后运行。"
      - label: "效益"
        text: "多程序挂载有了查询与工具链闭环，昨天报道的性能路线之争（JIT 映像 vs dispatcher 循环）可以在真实 API 上继续验证。"
    relevance: "XDP 与 page_pool/NAPI 是网络数据面性能的主战场，也是 net 板块最活跃的机制线。"
    link: "https://lore.kernel.org/netdev/<20261213211334.3483437-1-razor@blackwall.org>/"

  - type: highlight
    title: "IPv6-only 内核 v5：16 补丁把网络栈拆成可裁剪的模块"
    meta: "〔12-13 22:25 北京〕· [PATCH net-next v5 00/16] Allow compiling an IPv6-only kernel network stack"
    points:
      - label: "定位"
        text: "net 的协议编译配置层：传统内核总把 IPv4 与 IPv6 编在一起，专用设备想省内存也去不掉 IPv4。"
      - label: "做法"
        text: "v5 用 16 补丁把 IPv4 依赖从 IPv6 路径上剥开，允许配置层面只编 IPv6 网络栈。"
      - label: "效益"
        text: "纯 IPv6 网络的设备可以裁掉 IPv4 代码与表项，内存占用与攻击面同时下降。"
    relevance: "裁剪内核对嵌入式镜像大小是实打实的收益。"
    link: "https://lore.kernel.org/netdev/<20261213142444.4623-1-fmancera@suse.de>/"

  - type: divider
    label: "📰 media"
    kind: section

  - type: highlight
    title: "camss 踩刹车：contiguous 缓冲性能崩塌，有 IOMMU 时回退 sg"
    meta: "〔12-14 01:11 北京〕· [PATCH v2] media: qcom: camss: Revert to using sg buffers when IOMMU is available · Bryan O'Donoghue"
    points:
      - label: "定位"
        text: "V4L2 驱动的 videobuf2 DMA 层：camss（高通相机采集前端）此前一个提交把全部 buffer 改成 vb2_dma_contig 连续缓冲，为的是没有 IOMMU 的 SoC 上保证物理连续。"
      - label: "做法"
        text: "v2 改为：有 IOMMU 的系统回退 sg 缓冲（IOMMU 负责把散页映射成连续 IOVA），没有 IOMMU 的系统保留 contiguous，越界问题照修。"
      - label: "效益"
        text: "vb2_dma_contig 的缓冲是 uncached 的，老平台性能大幅崩塌（David Heidelberg 报告）；回退后有缓存、有 IOMMU 兜底。v2 也承认 IOVA 连续性目前靠既有假设，下个周期补 sgt IOVA contig 检查。"
    relevance: "camera 链路（V4L2 → vb2 → DMA）里 buffer 分配策略的经典取舍：cache 与 contiguity 谁优先，和你调 CSI/ISP 时关心的带宽、延迟直接相关。"
    link: "https://lore.kernel.org/linux-media/<20261213-contig-buf-fix-v2-1-cf293a717e6e@kernel.org>/"

  - type: highlight
    title: "MT6983 相机套件开箱：SENINF/CAMSV + HI1336 + AW36515 闪光灯一次到位"
    meta: "〔12-13 16:35 北京〕· [PATCH 0/6] Add raw camera capture for the MediaTek MT6983"
    points:
      - label: "定位"
        text: "MediaTek 平台相机链路：SENINF（接 sensor 的采集前端）与 CAMSV（相机子设备）是这条链路的入口，外加 SK Hynix HI1336 sensor 与 Awinic AW36515 闪光灯两个外围。"
      - label: "做法"
        text: "6 补丁 = 两个器件驱动（HI1336、AW36515）+ 三个 dt-binding + MT6983 raw capture 支持；配套还有 [0/7] VCP 视频编解码系列与 [0/6] GPU 系列，一起把 MT6983 接进主线。"
      - label: "效益"
        text: "天玑 9000 手机跑主线内核的相机链路有了起点；对做手机相机 bring-up 的人，dt-binding 与 SENINF/CAMSV 节点是最直接的参考。"
    relevance: "与你的 camera subdev/CSI 方向同层，MTK SENINF 是除 Rockchip、高通之外另一条常见的手机相机主线。"
    link: "https://lore.kernel.org/linux-media/<20261213-aries-camera-v1-0-88d84cb310dc@yahoo.com>/"

  - type: divider
    label: "📰 DRM"
    kind: section

  - type: highlight
    title: "DW-DP 补上 Runtime PM 并带上 Rockchip 系统休眠：DP 控制器终于能睡了"
    meta: "〔12-13 22:03 北京〕· [PATCH v13 14/23] drm/bridge: synopsys: dw-dp: Add Runtime PM support（v13 系列）"
    points:
      - label: "定位"
        text: "DRM bridge 层：Synopsys DesignWare DisplayPort 控制器是 RK3588 等 SoC 的 DP 输出核心，驱动在 dw-dp 里；此前没有 Runtime PM 与系统 PM。"
      - label: "做法"
        text: "v13 系列 23 补丁给 dw-dp 加 Runtime PM，并让 drm/rockchip 的 dw_dp 支持系统休眠；同系列还包括 DW-DP 的 AUX 传输超时竞争修复。"
      - label: "效益"
        text: "对 RK3588 设备，DP 外接屏在 suspend/resume 与空闲省电上会少一堆特判，是主线让 Rockchip 显示链路走向完整 PM 的一步。"
    relevance: "RK3588 DRM 方向直接相关：你调 DSI/DP 时的 clock/power 序列，和这套 PM 补丁是同一片战场。"
    link: "https://lore.kernel.org/dri-devel/<dd9fd831-ba89-4284-ace6-0cfa2b350573@web.de>/"

  - type: highlight
    title: "msm 的 VM_BIND 生命周期收口：v9 把排队、pin 与实体销毁顺序理顺"
    meta: "〔12-13 20:31 北京〕· [PATCH v9 0/7] drm/msm: Fix VM_BIND job, queue and entity lifetimes"
    points:
      - label: "定位"
        text: "DRM GPU 驱动的内存映射层：VM_BIND 是 msm（高通 Adreno）GPU 的异步地址空间绑定 ioctl，与 drm_gpu_scheduler 的 job/entity 生命周期纠缠。"
      - label: "做法"
        text: "7 补丁：unmap 出错时标记 VM 不可用、释放被杀 job 的 pin 与 ops、拒绝跨 VM 的 NO_SHARE 映射、先 push job 再建 fence、保持排队 unmap 的对象 pin、job 结束前不释放 queue、销毁顺序先 entity 后 scheduler。"
      - label: "效益"
        text: "GPU 驱动最难的 use-after-free 面收窄；对跑 msm 的 Android/PostmarketOS 设备是稳定性修复。"
    relevance: "虽然不是你主攻的显示控制器，但 dma-fence、GPUVM 与 KMS 同属 DRM 核心概念，这一串是很好的生命周期教材。"
    link: "https://lore.kernel.org/dri-devel/<20261213123131.1149-1-arpe1618@gmail.com>/"

  - type: divider
    label: "📰 mm"
    kind: section

  - type: highlight
    title: "HVO 改名为「Hugepage Vmemmap Optimization」：文档 v2 把优化讲清"
    meta: "〔12-13 16:54 北京〕· [PATCH v2 0/3] mm: Vmemmap optimization documentation updates · Song Muchun"
    points:
      - label: "定位"
        text: "mm 的 vmemmap 层：struct page 数组在内存热插拔、大页与虚拟化场景下开销可观，HVO 通过折叠 vmemmap 页表把这块内存压回去。"
      - label: "做法"
        text: "v2 三补丁：把 HVO 重新定义为 Hugepage Vmemmap Optimization（不再局限于 hugetlb），删掉 powerpc 的 vmemmap_dedup.rst，文档统一收进 mm 目录。"
      - label: "效益"
        text: "术语统一后，通用 HVO vmemmap 填充（powerpc 复用、s390 重新启用）的系列有了共同词汇，读代码不必先猜 H 指的是谁。"
    relevance: "内存开销是相机/显示 buffer 密集场景的底层成本，HVO 这类 vmemmap 优化最终影响整机可用内存。"
    link: "https://lore.kernel.org/linux-mm/<20261213085404.18807-1-songmuchun@bytedance.com>/"

  - type: divider
    label: "📰 PCI"
    kind: section

  - type: highlight
    title: "liveupdate 补进 PCI 自测：18 补丁给内核热更新搭测试台"
    meta: "〔12-14 02:08 北京〕· [PATCH 00/18] selftests/liveupdate: Add PCI Live Update selftests"
    points:
      - label: "定位"
        text: "内核热更新（live update）机制：换内核时保留运行状态，PCI 设备状态（BAR、bus 号、ACS、ARI）是能否无缝接管的关键。"
      - label: "做法"
        text: "18 补丁在 vmtest.sh 上搭 selftest 框架：测试驱动 + 多个 QEMU 拓扑（root bus、root port 下 endpoint、switch 下 endpoint），用 QEMU tracing 校验 PCI 配置写入、bus 号、ARI 与 ACS 策略。"
      - label: "效益"
        text: "live update 从「机制能跑」走向「有可回归的测试」，自动化 review 已经在逐条审。"
    relevance: "PCIe 设备状态托管对你的采集卡/显示外设场景是长期问题，这套测试定义了下游驱动要遵守的边界。"
    link: "https://lore.kernel.org/linux-pci/<179718527470.320979.9119341305168201435.b4-review@b4>/"

  - type: divider
    label: "📰 fs"
    kind: section

  - type: highlight
    title: "VFS 重构 v3：atomic_open 与 vfs_lookup_open 的职责重新划线"
    meta: "〔12-13 08:49 北京〕· [PATCH v3 9 补丁] vfs: vfs_lookup_open() 与 atomic_open 重构"
    points:
      - label: "定位"
        text: "VFS 的路径查找与打开层：lookup_open 负责「查 + 开」，atomic_open 让文件系统在查不到时原子地创建；两者在 O_CREAT、目录委托等组合下的约定含糊。"
      - label: "做法"
        text: "v3 重划接口：新增 d_is_negative_acquire()、只在 O_CREAT 时设 op.mode、不再把 -ENODEV 从 vfs_lookup_open() 返回、非 O_CREAT 不调用 atomic_open、文档补全。"
      - label: "效益"
        text: "NFS 目录委托等场景少一次不必要的等待，VFS 打开路径的语义更可推导。"
    relevance: "文件 I/O 的基础路径，和任何驱动/子系统的 debugfs/procfs 打开行为都有间接关系。"
    link: "https://lore.kernel.org/linux-fsdevel/<179712293433.1594668.282310485776745229.b4-review@b4>/"

  - type: more
    title: "更多动态"
    items:
      - link: "https://lore.kernel.org/linux-pci/<20261213162627.3282537-1-lee@kernel.org>/"
        text: "PCI v2 收 11 个生命周期与越界修复：IRQ domain、endpoint、VMD 清理顺序"
        time: "12-14 00:26"
      - link: "https://lore.kernel.org/linux-pci/<20261214-b4-sg2042-pcie-cto-v1-0-2135fb251015@iscas.ac.cn>/"
        text: "SG2042 根端口禁用 Completion Timeout：RISC-V 板的第一批 PCIe 实际适配"
        time: "12-14 04:06"
      - link: "https://lore.kernel.org/linux-block/<20261213154052.eebd759fb7418dfc@gmail.com>/"
        text: "ublk 共享内存零拷贝修正：清掉 UBLK_F_NEED_GET_DATA 并补自测"
        time: "12-13 23:52"
      - link: "https://lore.kernel.org/rust-for-linux/<20261213020849.311013-1-tomo@flapping.org>/"
        text: "Rust arm 解锁：core_builtins 实现 __aeabi_uldivmod()，32 位 ARM 可编 Rust 模块"
        time: "12-13 10:09"
      - link: "https://lore.kernel.org/linux-security-module/<20261212232652.4115402-1-jarkko@kernel.org>/"
        text: "KEYS 把 PKEY 后端做成可选 CONFIG；TPM 完整性会话改运行时开关"
        time: "12-13 07:29"
      - link: "https://lore.kernel.org/linux-security-module/<20261213184004.1571290-1-fabrice.derepas@canonical.com>/"
        text: "AppArmor 收紧命名空间权限：写全局参数与 sysctl 要 root ns admin"
        time: "12-14 02:40"
      - link: "https://lore.kernel.org/linux-rt-devel/<20261213093103.176418-1-shanshanzhang711@gmail.com>/"
        text: "PREEMPT_RT 清扫：serial/mmc/gpio/watchdog 一批驱动把锁换成 raw spinlock"
        time: "12-13 17:31"
      - link: "https://lore.kernel.org/linux-rt-devel/<20261213100043.741587-1-justin.he@arm.com>/"
        text: "KVM arm64 GICv5 修 timer lockdep 与 WFI doorbell（v3）"
        time: "12-13 18:04"

  - type: more
    title: "更多动态（续）"
    items:
      - link: "https://lore.kernel.org/linux-mm/<e3ea44ff-6e4f-4ccc-a3e8-79e4f2a6315d@kernel.org>/"
        text: "7.5 合并窗口材料：page allocator 与 slab 的 GIT PULL 同日发出"
        time: "12-14 02:37"
      - link: "https://lore.kernel.org/linux-mm/<20261213223658.36553-1-baohua@kernel.org>/"
        text: "MGLRU 父 memcg reparent 不再做老化（v2）"
        time: "12-14 06:37"
      - link: "https://lore.kernel.org/linux-mm/<20261213-zswap-pools-xa-irq-v3-1-ae34b0074e4f@gmail.com>/"
        text: "zswap_pools xarray 锁改为 IRQ-safe（v3）"
        time: "12-13 14:13"
      - link: "https://lore.kernel.org/linux-fsdevel/<20261213-dax-shared-read-v2-v5-0-07b735608522@echophase.com>/"
        text: "fs/dax 修 PMD CoW 降级、CoW 缺页回滚与共享读（v5）"
        time: "12-13 20:04"
      - link: "https://lore.kernel.org/linux-media/<20261213-iris-vp8-v3-0-5ad9bb1e08a8@oss.qualcomm.com>/"
        text: "Qualcomm iris 补 VP8/MPEG-1/2 与隔行解码，Gen1 固件支持补齐（v3，15 补丁）"
        time: "12-13 09:54"
      - link: "https://lore.kernel.org/linux-media/<20261213-venus-bounds-v1-0-3e2c1921ffad@gmail.com>/"
        text: "venus 修三处越界访问：SFR 消息、HFI parser 计数、payload 循环"
        time: "12-13 14:45"
      - link: "https://lore.kernel.org/linux-arch/<20261213072819.2694518-1-shingekinocore@gmail.com>/"
        text: "m68k/xtensa bitops 改用编译器 builtin（__ffs/__fls）"
        time: "12-13 15:28"
      - link: "https://lore.kernel.org/virtio-dev/<20261209164510.4145983-1-keiichiw@google.com>/"
        text: "lean-virtio：VIRTIO 1.4 的可执行 Lean 4 规范（低频列表最近 20 条窗口）"
        time: "12-10 00:45"

  - type: divider
    label: "📌 机制雷达：8 条跨域大改动"
    kind: primary
  - type: toc
    items:
      - label: "QUIC 协议栈"
        text: "内核内实现进入数据路径与 socket API 阶段 · <a href=\"https://lore.kernel.org/netdev/<cover.1797120240.git.lucien.xin@gmail.com>/\">原文</a>"
      - label: "NIC-in-BPF"
        text: "驱动主体写进 BPF，verifier 当内存安全网——框架之争进行中 · <a href=\"https://lore.kernel.org/linux-pci/<DNJT7F7P195Y.2582RPGV96IVG@gmail.com>/\">原文</a>"
      - label: "XDP 多程序挂载"
        text: "multi links v2 补齐工具链，单程序兼容路径明确 · <a href=\"https://lore.kernel.org/netdev/<20261213211334.3483437-1-razor@blackwall.org>/\">原文</a>"
      - label: "live update"
        text: "PCI 状态托管有了 18 补丁的回归测试台 · <a href=\"https://lore.kernel.org/linux-pci/<179718527470.320979.9119341305168201435.b4-review@b4>/\">原文</a>"
      - label: "VFS 打开路径"
        text: "vfs_lookup_open 与 atomic_open 的契约重划（v3） · <a href=\"https://lore.kernel.org/linux-fsdevel/<179712293433.1594668.282310485776745229.b4-review@b4>/\">原文</a>"
      - label: "HVO 术语统一"
        text: "HVO 从 HugeTLB 扩展到 Hugepage Vmemmap Optimization · <a href=\"https://lore.kernel.org/linux-mm/<20261213085404.18807-1-songmuchun@bytedance.com>/\">原文</a>"
      - label: "DRM 锁断言"
        text: "遍历 connector->modes 统一走迭代器并断言 mode_config.mutex · <a href=\"https://lore.kernel.org/dri-devel/<20261213-drm-connector-modes-lockdep-v1-0-3d30b2915dfa@hsal.es>/\">原文</a>"
      - label: "PREEMPT_RT 锁清扫"
        text: "中断上下文的 spinlock 批量换 raw spinlock · <a href=\"https://lore.kernel.org/linux-rt-devel/<20261213093103.176418-1-shanshanzhang711@gmail.com>/\">原文</a>"

  - type: divider
    label: "📖 本期概念速查"
    kind: primary
  - type: toc
    items:
      - label: "QUIC"
        text: "基于 UDP 的加密传输协议，HTTP/3 的底座；0-RTT、多路复用、连接迁移是它的招牌。"
      - label: "socket API"
        text: "应用与网络协议栈之间的标准接口（socket/bind/listen/sendmsg…）；内核 QUIC 选择以它对外暴露。"
      - label: "bpf_nic"
        text: "把网卡驱动逻辑写成 BPF 程序的框架提案；加载时由 verifier 检查内存安全。"
      - label: "XDP multi-attach"
        text: "同一网卡挂多个 XDP 程序的机制；旧式单程序排在 multi links 之后执行。"
      - label: "VM_BIND / GPUVM"
        text: "GPU 的异步地址空间绑定接口；job/entity 生命周期与 dma-fence 必须严格配对。"
      - label: "HVO"
        text: "Hugepage Vmemmap Optimization：折叠 vmemmap 页表，减少大页对应的 struct page 开销。"
      - label: "vb2_dma_contig"
        text: "videobuf2 的连续 DMA 缓冲分配器；通常映射为 uncached，换取物理连续。"
      - label: "raw spinlock"
        text: "PREEMPT_RT 下不会被转成可睡眠 rtmutex 的自旋锁，中断上下文必须用它。"

  - type: closing
    tagline: "如果对你有用，点个赞，或转给需要的朋友。"
    source: "数据来源：lore.kernel.org（全内核 13 列表）· 北京时间"
---
