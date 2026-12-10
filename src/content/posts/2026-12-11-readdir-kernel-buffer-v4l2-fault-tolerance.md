---
title: "readdir 改用内核缓冲：Linus 交棒，大目录快 10–29%；V4L2 学会容忍掉线的相机"
date: "2026-12-11"
desc: "readdir 32 补丁重构目录读取；V4L2 容错 RFC 直面 GMSL2 掉线；LT6911GXD 桥驱动 v3。"
column: "daily"
tags: ["fs", "media", "DRM", "mm", "net", "Rust", "block", "PCI"]
blocks:
  - type: hook
    text: >-
      今天两条主线：<strong>getdents 不再拿着目录锁往用户缓冲里写</strong>——先把目录项收进内核缓冲、解锁后再一次拷出，Linus 自己写了 7 个补丁，Christian Brauner 在此基础上补到 32 个，大目录列举快 10–29%；
      以及 <strong>V4L2 拟引入容错模式</strong>：相机没上线，驱动也能 probe，实体状态变成可查询、可订阅的事件——RFC 里的示例管线，正是 imx219 → ds90ub953 → ds90ub960 这条 GMSL2 链路。

  - type: image
    src: "http://kernelplayer.oss-cn-beijing.aliyuncs.com/kernel-blog/2026-12-11/cover.png"
    alt: "封面 · 12月11日 · readdir 内核缓冲重构与 V4L2 容错"

  - type: divider
    label: "📊 板块活跃度"
    kind: section
  - type: image
    src: "http://kernelplayer.oss-cn-beijing.aliyuncs.com/kernel-blog/2026-12-11/board-heat.png"
    alt: "板块活跃度条形图 · 12-11 近 24h"
  - type: paragraph
    text: >-
      近 24h 各板块真实计数：net 954 · mm 516 · DRM 425 · fs 186 · PCI 152 · media 102 ·
      LSM 95 · block 91 · Rust 78 · arch 37 · rt 31 · virtio 1（合计 2668；数据截至 12-11 06:46 北京）。
      net 893→954、DRM 351→425 延续涨势，两者加 mm 占去全量近七成；media 150→102、rt 51→31 回落。
      7.4-rc7 的修复合集（net / media / MM）与 7.5 的 pull request（KEYS、pin-init、memblock、RISC-V）同日到达——
      典型的 merge window 前节奏。

  - type: divider
    label: "🎬 今日导读"
    kind: primary
  - type: toc
    items:
      - label: 头条
        text: readdir——Linus 7 个 + Brauner 25 个补丁，目录读取先收内核缓冲
      - label: 头条
        text: Fault-Tolerant V4L2——相机掉线可查询、可订阅，整条管线不再陪葬
      - label: media
        text: LT6911GXD HDMI→MIPI CSI-2 桥驱动 v3
      - label: DRM
        text: Rockchip VOP 迁入 IOMMU 默认域（RK3588 实测）；dev_type v3 点名 Rust
      - label: mm
        text: LZ4 停止分叉改 vendor；FF-A 借出内存从 direct map 撤走
      - label: net
        text: vsock 让宿主经 BPF 追踪 guest 内核；TLS 卸载的明文泄漏修复
      - label: Rust / block / PCI
        text: Rust VFIO PCI v6；blk-cgroup 削每 I/O 成本；rcar-gen4 链路恢复
      - label: 机制
        text: serial + io_uring 帧传输；mount tree 单锁发布；TLS 1.3 KeyUpdate

  - type: divider
    label: "💡 今日头条"
    kind: primary
  - type: headline
    title: "目录读一半卡在用户坏页上：readdir 改成「内核缓冲收集，解锁后一次拷出」"
    meta: "〔12-10 22:02 北京〕· [PATCH 00/32] readdir: copy directory entries from a kernel buffer"
    points:
      - label: 现状
        text: >-
          getdents 族在持有目录锁的情况下，直接把目录项逐条写进调用者的用户缓冲。
          写用户内存随时可能触发缺页，缺页处理期间，这把目录锁一直被握着。
      - label: 痛点
        text: >-
          用户缓冲里的坏页、慢页会把同目录上的其他读操作一起拖住；一次 getdents 被截到一页，
          32k 的读取要拆成多次系统调用；FUSE 的 READDIR 请求也随之变碎。
          系列里还捎带修了一个 mainline 问题：/proc 从中间位置读会提前结束、看不到 pids。
      - label: 方案
        text: >-
          32 个补丁：Linus 先写 7 个（getdents64/getdents/compat/old_readdir/alpha/fat 改为先填内核缓冲再拷出），
          Brauner 在此基础上补 25 个——32k 缓冲 + 循环取代「截到一页」；对不睡眠的 actor，
          btrfs/kernfs/proc 持锁直接发；读完的目录停在固定位置，再读直接返回 0、不分配不加锁；
          32 位目录位置规则收进 VFS 统一的 dir_pos_is_32bit()（ext4/NFS 共用）。
          附两套 selftest：坏页不阻塞他人、EOF 定位与 rewind。
      - label: 为什么
        text: >-
          把「可能缺页的拷贝」挪出临界区，而不是给目录锁加更多补丁。
          内核缓冲只活在本目录的一次读操作里，系统调用语义不变，旧用户态无感。
          Linus 认可方向，只对 32k 提了意见：它正好是 PAGE_ALLOC_COSTLY_ORDER 的边界，更小的缓冲 + 循环更稳。
      - label: 效益
        text: >-
          大目录列举快 10–29%，100 条目场景 19%；坏页 readdir 不再拖住同目录的其他人；
          FUSE 的 READDIR 请求数与原来持平。
      - label: 下一步
        text: >-
          v1 已发，Linus 删掉了自己保留的 review/readdir-kernel-buffer 分支——「since this is all on you now...」，
          Brauner 回「I feel threatened...」。接下来看 32k 是否缩水，以及 FUSE 与网络文件系统的实测反馈。
    verdict: >-
      getdents 的实现细节存在了二十多年，被「坏页」这个边角场景重新翻上台面——这次连原作者都把方向盘交了出来。
    link: "https://lore.kernel.org/linux-fsdevel/<20261210-work-readdir-kbuf-eofpos-v1-0-966b75e45e57@kernel.org>/"

  - type: headline
    title: "相机掉线不再拖垮整条管线：V4L2 想让驱动「设备不在也能 probe」"
    meta: "〔12-10 21:43 北京〕· [RFC v3] media: Fault-Tolerant V4L2"
    points:
      - label: 现状
        text: >-
          media controller 假设管线里每个实体——sensor、serdes、CSI-2 host——开机时都在线；
          v4l2-async 要等所有 notifier 到齐才建图。
      - label: 痛点
        text: >-
          车载后视/环视相机是会坏、会掉线的。RFC 的示例管线就是 GMSL2：
          imx219 → ds90ub953 → ds90ub960 → cdns_csi2rx → ticsi2rx。
          只要一颗 imx219 probe 失败，media-ctl -p 里 cdns_csi2rx 与 ticsi2rx 之间的 link 就消失；
          ds90ub953 probe 失败时，show 出来的拓扑只剩 host 侧——一颗相机缺席，整条管线不可用。
      - label: 方案
        text: >-
          允许驱动在设备不在时 probe 并上报初始状态：media_v2_entity 增加 status（CONNECTED/DISCONNECTED）；
          新增 MEDIA_IOC_G_ENTITY_STATUS 查询、/dev/media* 上的 MEDIA_IOC_DQEVENT 订阅与
          MEDIA_EVENT_ENTITY_STATUS_CHANGE 事件；开始 streaming 时 media core 启动轮询线程调用各实体的 .detect()，
          断链返回 -ENOLINK。整体由 mc.fault_tolerance 模块参数控制——默认关闭、仅加载时可设。
      - label: 为什么
        text: >-
          媒体图保持静态（与 DT 描述一致），不做动态增删实体；内核只负责报告硬件状态，
          怎么反应交给用户态；默认关闭保证旧用户态行为完全不变。
          选择模块级参数而非逐驱动开关，是因为「唯一的顶层桥」这个假设在现代硬件上已不成立。
      - label: 效益
        text: >-
          掉线相机从「probe 失败、整个 media 节点不完整」变成可查询、可订阅的状态事件；
          用户态可以只对相关实体做出反应——中断那一路的流，其他相机照常工作。
      - label: 下一步
        text: >-
          v3 是纯设计 RFC（无代码），源自 Linux Plumbers Prague 2026 的共识讨论，v2 曾带实现。
          接下来看 UAPI 细节（status 与事件语义、流式路径的轮询开销）能否收敛。
    verdict: >-
      对 GMSL2 链路来说，这是把「一颗 camera 缺席 = 整机不可用」改成「缺席可观测、可局部降级」——与车规系统的实际失效模型对齐。
    link: "https://lore.kernel.org/linux-media/<xhkdbpkv9ntdx.fsf@mkorpers-koolstof.csb>/"

  - type: divider
    label: "📰 media"
    kind: section
  - type: highlight
    title: "HDMI 2.0 转 MIPI CSI-2：LT6911GXD 桥驱动走到 v3"
    meta: "〔12-10 15:20 北京〕· [PATCH v3] media: i2c: Add support for Lontium LT6911GXD bridge"
    points:
      - label: 定位
        text: >-
          media 的 i2c 桥驱动层——把外部 HDMI 源接进 CSI-2 采集链路，
          与 serdes 一样属于「外部视频源」入口。
      - label: 做法
        text: >-
          859 行新驱动：V4L2 subdev + media controller；DV timings 全套 ops；
          用 ACPI 提供的 hpd GPIO 做线程化中断检测视频状态；V4L2 CCI 做寄存器访问；
          注册 Intel IPU bridge 的 ACPI ID INTC1124。
      - label: 效益或下一步
        text: >-
          Intel IPU 平台能枚举这块桥；v3 把掉源的 EOS 事件改成 V4L2_EVENT_SOURCE_CHANGE，
          并对重复断连去重。
    relevance: >-
      桥驱动处理「源热插拔」的代码结构，和 serdes 链路里的 link loss/HPD 是同一类问题，可直接借鉴。
    link: "https://lore.kernel.org/linux-media/<20261210071800.2696055-1-linx.yang@intel.com>/"

  - type: more
    title: "更多动态"
    items:
      - link: "https://lore.kernel.org/linux-media/<20261210221918.58930-1-z2ad0nam@gmail.com>/"
        text: "media：dma-buf/sync_file 一天内 v3→v6 四连发，fence info 数组不再被截断"
        time: "12-11 06:19"
      - link: "https://lore.kernel.org/linux-media/<20261210-ipu-bridge-940xfg-v1-1-ba1d13853bf7@gmail.com>/"
        text: "media：ipu-bridge 给 Samsung 940XFG 加倒装 sensor 的 DMI quirk"
        time: "12-11 00:29"
      - link: "https://lore.kernel.org/linux-media/<20261210-vc-mipi-ctrl-v2-0-3c9b6ee2c497@linux.dev>/"
        text: "media：Vision Components MIPI 相机模组控制器 v2"
        time: "12-11 00:16"
      - link: "https://lore.kernel.org/dri-devel/<20261210-phy-cadence-torrent-ng-v3-0-2ccdd4be45dd@bootlin.com>/"
        text: "DRM：cadence-torrent PHY 驱动重写 v3（21 补丁，DP 链路重配与挂起恢复）"
        time: "12-10 22:58"
      - link: "https://lore.kernel.org/dri-devel/<20261210-topic-a6xx_ifpc-v2-0-84b7f1c14eef@oss.qualcomm.com>/"
        text: "DRM：msm Adreno A6xx 的 IFPC 支持 v2，16 个补丁覆盖 GMU 低功耗进入"
        time: "12-11 01:45"
      - link: "https://lore.kernel.org/dri-devel/<20261210-efi-earlycon-v3-0-126a3425417c@yandex-team.ru>/"
        text: "DRM：EFI earlycon 帧缓冲交接 v3"
        time: "12-11 01:41"

  - type: divider
    label: "📰 DRM"
    kind: section
  - type: highlight
    title: "gpu_type 更名 dev_type 进 v3：DRM 统一报告设备类型，Rust 驱动被点名补课"
    meta: "〔12-11 03:36 北京〕· [PATCH v3 0/7] drm: add a generic dev_type sysfs attribute"
    points:
      - label: 定位
        text: >-
          DRM core 的 sysfs 导出层：card、render、accel 节点上的设备类型属性。
      - label: 做法
        text: >-
          dev_type 读「integrated」或「discrete」；amdgpu、i915、xe、radeon、nouveau、amdxdna
          六个驱动上报，驱动不设置就不出现该文件。
      - label: 效益或下一步
        text: >-
          v3 评审里 Danilo Krummrich 指出 Rust DRM core 与 nova/tyr 未被覆盖，
          要求作为 drm::Registration::new() 的参数补上；Mario 用 LLM 核对后确认
          「nova 全是独显、tyr 全是核显」，双方同意 Rust 改动可以后续跟进、C 侧先合。
    relevance: >-
      用户态电源与调度策略的标准输入项又添一个，Rust 驱动的元数据接口也要跟着长。
    link: "https://lore.kernel.org/dri-devel/<20261210-amd-staging-drm-next-v3-0-455f9141ea0b@amd.com>/"

  - type: highlight
    title: "RK3588 的 VOP 要搬进 IOMMU 默认域：删自研 GEM，换通用 GEM DMA helper"
    meta: "〔12-10 10:21 北京〕· [RFC PATCH 0/3] drm/rockchip: Move the VOPs to the IOMMU default domain"
    points:
      - label: 定位
        text: >-
          drm/rockchip 的 GEM 分配与 IOMMU 绑定层；VOP（显示控制器）此前用私有 IOMMU domain
          和一套自研 GEM 代码。
      - label: 做法
        text: >-
          3 个补丁：VOP 改用 core 持有的 IOMMU 默认域（drm_dev_set_dma_dev 指定分配设备，
          其余 VOP 用 iommu_attach_device 挂同一域），并切到 GEM DMA helper；
          删掉 VOP1 里不再需要的 attach/detach 调用；VOP2 的 AXI reset 会连 MMU 一起复位，
          用空 domain 切换强制 rk_iommu_enable/disable 在 reset 前后到位。
      - label: 效益或下一步
        text: >-
          RK3588 上过了 bind/unbind、enable/disable 压测、suspend/resume，
          以及 Panfrost GEM 互导与 dumb-buffer mmap；arm32 还需补充补丁。
          作者自评空 domain 的写法「有点丑」，但暂未找到更好的办法。
    relevance: >-
      RK3588 板子上显示与 GPU 的共享内存路径，正是这块改动直接影响的地方。
    link: "https://lore.kernel.org/dri-devel/<20261210020651.167-1-kernel@airkyi.com>/"

  - type: divider
    label: "📰 mm"
    kind: section
  - type: highlight
    title: "内核里的 LZ4 不再自己分叉：18 个补丁把上游源码整包 vendor 进来"
    meta: "〔12-11 05:04 北京〕· [PATCH v4 00/18] lib/lz4: stop forking upstream LZ4, vendor it instead"
    points:
      - label: 定位
        text: >-
          lib/lz4——zram、f2fs 与内核解压器共用的压缩库，内核里一直是上游的旧分叉。
      - label: 做法
        text: >-
          按上游源码原样 vendor：压缩器、HC、解压器分步切换；
          删掉不再维护的 LZ4_decompress_fast 变体；启动解压改用 safe 接口；
          加 KUnit 覆盖压缩与解压；f2fs、zram 的缓冲区尺寸改为跟随库常量。
      - label: 效益或下一步
        text: >-
          从此与上游同步、不再维护分叉；解压路径行为统一。v4 评审中。
    relevance: >-
      zram 是内存紧张设备的核心组件，启动解压又直接关系开机时间——库版本落后是实打实的维护债。
    link: "https://lore.kernel.org/linux-mm/<20261210-lz4-vendor-upstream-v4-0-3e06db958eee@samsung.com>/"

  - type: highlight
    title: "借给安全世界的内存，从 direct map 里撤掉：arm64 的 zap_direct_map 进 v4"
    meta: "〔12-11 01:52 北京〕· [PATCH v4 0/9] arm64: Unmap FF-A lent memory from direct map"
    points:
      - label: 定位
        text: >-
          arm64 direct map 与 FF-A/OP-TEE 的内存借用路径。内存借给 Secure world 之后，
          若 NS 侧还留着 cacheable 映射，CPU 的投机访问仍可能碰到借出的页。
      - label: 做法
        text: >-
          9 个补丁：memblock 新增 MEMBLOCK_PTEMAP，让指定区间强制页表级映射；
          新增 lendable-dma-pool CMA 预留池；arm64 提供 zap_direct_map()/restore_direct_map()，
          在借出/归还时撤销/恢复映射（含休眠保护）；OP-TEE 的动态保护内存分配接上这两个钩子。
      - label: 效益或下一步
        text: >-
          不必把整个 direct map 降到页粒度（那有全局性能代价），只对借用区间做定向 PTE 映射；
          借出的内存仍可用，投机访问窗口被消除。QEMU + OP-TEE（SMC 与 FF-A 两种传输）实测通过。
    relevance: >-
      OP-TEE + DMA 池的设备（带安全世界的 SoC）都会走这条路径——安全与性能不必二选一。
    link: "https://lore.kernel.org/linux-mm/<20261210175209.224169-1-vdonnefort@google.com>/"

  - type: more
    title: "更多动态"
    items:
      - link: "https://lore.kernel.org/linux-mm/<20261210022805.3519876-1-gourry@gourry.net>/"
        text: "mm：sched/numa v6，VMA 扫描过滤不再挡 promotion"
        time: "12-10 10:28"
      - link: "https://lore.kernel.org/linux-mm/<cover.1796862702.git.chris@chrisdown.name>/"
        text: "mm：mseal sysmap v4，系统映射封口改为启动时选择"
        time: "12-10 08:33"
      - link: "https://lore.kernel.org/linux-fsdevel/<20261210-b4-fuse-wt-eof-v2-0-9d4e15c43dae@exe.dev>/"
        text: "fs：FUSE writeback 与 write-through 扩展写竞争导致数据丢失的修复 v2"
        time: "12-10 14:21"
      - link: "https://lore.kernel.org/linux-fsdevel/<20261210190441.31702-2-mason@kernel.org>/"
        text: "fs：xfs 在 -EAGAIN 之后的 direct I/O 不再盲目重试"
        time: "12-11 03:19"

  - type: divider
    label: "📰 net"
    kind: section
  - type: highlight
    title: "让宿主经 vsock 往 guest 内核里装 BPF：追踪不再依赖 guest 用户态"
    meta: "〔12-11 02:53 北京〕· [RFC PATCH 0/2] vsock: Let the host load BPF programs into the guest"
    points:
      - label: 定位
        text: >-
          虚拟化观测路径：VMM 从宿主侧追踪 guest 内核。
      - label: 做法
        text: >-
          guest 内核内置一个 loader 线程（bpf_loader.enable=1 时启用），启动后连宿主 vsock 端口 191；
          宿主把 bpf() 命令通过 vsock 发进来，loader 调 kern_sys_bpf() 执行；
          ring buffer 的页地址直接交宿主读取，事件不产生 VM exit、不拷贝。
          协议定义在 include/uapi/linux/vsock_bpf.h。
      - label: 效益或下一步
        text: >-
          guest 不需要任何用户态配合，trace 成本只剩程序本身；RFC 阶段，实验性。
    relevance: >-
      云厂商的 guest 可观测性一直是黑盒——把 BPF 装进 guest 内核且事件零退出，是很有想象力的切口。
    link: "https://lore.kernel.org/netdev/<20261210185254.555018-1-stjepan.poljak@gmail.com>/"

  - type: highlight
    title: "TLS 硬件卸载的明文可能直接上线：bond/macvlan 上的标记修复 v5"
    meta: "〔12-11 02:48 北京〕· [PATCH net v5 0/8] tls: device: don't put offload plaintext on the wire"
    points:
      - label: 定位
        text: >-
          kTLS + 网卡硬件卸载的 TX 路径；skb->decrypted 标记「这段数据仍需硬件加密」。
      - label: 做法
        text: >-
          三条主线：send() 与 setsockopt(TLS_TX) 竞态时，不把 TLS 记录塞进未标记的 skb；
          软件 fallback 只加密带标记的 skb，并清除输出上的标记；网卡卸载必须看到标记才加密。
          附 bond/macvlan 回归测试与竞态测试。
      - label: 效益或下一步
        text: >-
          bond 或 macvlan 上层再走一次 fallback 时，密文不会被二次处理、明文也不会漏出；
          作者要求把前置提交与该系列一起 backport。竞态由 Chris Mason 的 review bot 发现并复现。
    relevance: >-
      「加密卸载 + 上层设备」的组合会把 bug 放大成明文泄漏——这是数据泄露级的修复。
    link: "https://lore.kernel.org/netdev/<20261210184843.1791918-1-rjethwani@purestorage.com>/"

  - type: divider
    label: "📰 Rust"
    kind: section
  - type: highlight
    title: "Rust 写 VFIO variant 驱动的抽象走到 v6：NVIDIA vGPU 是第一个消费者"
    meta: "〔12-10 23:47 北京〕· [PATCH v6 0/7] Rust VFIO PCI support"
    points:
      - label: 定位
        text: >-
          Rust 抽象层——VFIO PCI variant 驱动（把一块物理设备交给 VM）的通用框架。
      - label: 做法
        text: >-
          7 个补丁：公共 VFIO 设备处理、PCI variant 抽象、BAR 长度查询、uaccess 有界前向拷贝、
          pci_ers_result_t→ErsResult 转换、绑定驱动检查、VmaRef::size()/pgoff()。
          依赖 Rust PCI 前置与「variant 驱动上报 BAR 大小」。
      - label: 效益或下一步
        text: >-
          NVIDIA 的 vGPU variant 驱动另行投递、直接消费这些抽象；runtime PM 明确留到后续，
          等通用 Rust PM 抽象就绪。
    relevance: >-
      VFIO 是设备直通的地基；Rust 化路径「先抽象、再真实驱动」，这里两者都齐了。
    link: "https://lore.kernel.org/dri-devel/<20261210154611.2648364-1-xinmengs@nvidia.com>/"

  - type: divider
    label: "📰 block"
    kind: section
  - type: highlight
    title: "BLK_CGROUP=y 的每次 I/O 开销要削掉：blk-cgroup 两条系列同日推进"
    meta: "〔12-11 00:04 北京〕· [PATCH v5 0/4] blk-cgroup: store blkcg in bio before blkcg_mutex conversion"
    points:
      - label: 定位
        text: >-
          block 层的 bio→blkg（cgroup 关联）查找路径——每次 I/O 都要走一遍。
      - label: 做法
        text: >-
          同日两条系列：v2 四补丁削「每 bio 成本」（未创建非 root blkcg 前跳过关联、
          bio blkg 查找收成单次 RCU 路径、从 I/O 路径更新 lookup hint、merge 前先检查 request 相邻性）；
          v5 四补丁为 blkcg_mutex 转换铺路（disk rebind 前等旧 blkg 离开、request_queue 用 rhashtable、
          bio 直接存 blkcg 代替 blkg、async bio punt 状态移到 blkcg）。
      - label: 效益或下一步
        text: >-
          前者直接降低每 I/O 的常数开销，后者先换掉全局锁前的数据结构；两条线都在评审中。
    relevance: >-
      容器密集或 IO 限速场景下（cgroup v2 常开），这是每个 I/O 都付的成本。
    link: "https://lore.kernel.org/linux-block/<20261210160412.1005619-1-yukuai@kernel.org>/"

  - type: divider
    label: "📰 PCI"
    kind: section
  - type: highlight
    title: "PCIe Root Port 掉链路要能自己回来：R-Car Gen4 的 v7 十七连发"
    meta: "〔12-10 15:30 北京〕· [PATCH v7 00/17] PCI: rcar-gen4: Recover from link down and route Root Port interrupts"
    points:
      - label: 定位
        text: >-
          DWC PCIe 控制器 + Renesas rcar-gen4 host 驱动的错误恢复（链路 down、AER、PME、带宽通知）。
      - label: 做法
        text: >-
          17 个补丁：DWC 侧补链路检查、导出 MSI 处理、修 host .deinit() 后的 MSI domain 释放；
          rcar-gen4 侧加 Root Port reset 与链路 down 恢复，把 AER/PME/带宽通知路由到虚拟 Root Port IRQ；
          三颗 Gen4 SoC 的 DT 描述 AER 中断。
      - label: 效益或下一步
        text: >-
          嵌入式 PCIe 的链路错误走标准 AER 路径，而不是静默失联；v7 评审中。
    relevance: >-
      嵌入式 PCIe 的链路恢复与错误上报是共性问题，R-Car 这套做法对其他 SoC 的 host 驱动有参考价值。
    link: "https://lore.kernel.org/linux-pci/<20261210072951.3662349-1-den@valinux.co.jp>/"

  - type: divider
    label: "📌 机制雷达：3 条跨域大改动"
    kind: primary
  - type: toc
    items:
      - label: serial + io_uring 帧传输 v2
        text: >-
          tty 新增整帧发送 ioctl，tty 层把 io_uring 设备命令转给驱动，8250 用 DMA 发整帧、
          命令可走 unbound worker——串口协议帧第一次能在环里原子提交。
          · <a href="https://lore.kernel.org/linux-fsdevel/<20261210-submit-serial-framed-tx-v1-v2-0-60c1edb6974d@gmail.com>/">原文</a>
      - label: mount tree 单锁发布 RFC
        text: >-
          复制出的挂载树改为在一个 mount_lock 临界区里整体发布，读者不再看到逐步挂接的中间状态，
          切换根/挂载命名空间的读者路径少了几次锁往返。
          · <a href="https://lore.kernel.org/linux-fsdevel/<20261210022844.525159-1-tianyou.li@intel.com>/">原文</a>
      - label: kTLS 的 TLS 1.3 KeyUpdate RFC
        text: >-
          kTLS 消费者需要更新密钥时，握手层在核内处理 post-handshake 消息并完成 KeyUpdate，
          不用把连接交回用户态。
          · <a href="https://lore.kernel.org/netdev/<20261210-keyupdate-handshake-rfc-v1-0-42c927f5b26c@gmail.com>/">原文</a>

  - type: divider
    label: "📖 本期概念速查"
    kind: primary
  - type: toc
    items:
      - label: getdents / 内核缓冲
        text: 目录项读取 syscall 族；本次改为先在核内缓冲收集、释放目录锁后再拷给用户，缺页不再发生在持锁区。
      - label: entity status
        text: media_v2_entity 新增的在线状态字段（CONNECTED / DISCONNECTED），由驱动在 probe 与查询时上报。
      - label: .detect()
        text: 驱动提供的「硬件是否在线」回调；开始 streaming 时由 media core 轮询，断链返回 -ENOLINK。
      - label: mc.fault_tolerance
        text: media controller 的容错模块参数，默认关闭、仅加载时可设。
      - label: IOMMU default domain
        text: 内核为设备维护的默认 DMA 域；Rockchip 的方案让多个 VOP 挂进同一个域。
      - label: GEM DMA helper
        text: DRM 通用的 GEM 分配/映射 helper，用来替代驱动自研的 GEM 代码。
      - label: MEMBLOCK_PTEMAP / zap_direct_map
        text: 把指定物理区间强制为页表级映射，并在借出时从 direct map 撤销、归还时恢复。
      - label: lendable-dma-pool
        text: 可借给安全世界的 CMA 预留内存池，配合 zap/restore direct map 使用。
      - label: skb->decrypted
        text: skb 上「这段数据仍需硬件加密」的标记；bond/macvlan 修复的核心判据。
      - label: vsock BPF loader
        text: guest 内核里通过 vsock 端口 191 接受宿主 bpf() 命令的线程，事件经 ring buffer 直读。

  - type: closing
    tagline: "如果对你有用，点个赞，或转给需要的朋友。"
    source: "数据来源：lore.kernel.org（全内核 13 列表）· 北京时间"
---
