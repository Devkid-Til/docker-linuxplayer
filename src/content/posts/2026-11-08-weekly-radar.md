---
title: "guest_memfd 甩出 88 帖 RFC 拆墙内存后端；7.4 进 rc 修复周，PCI 维护者连收四个系列"
date: "2026-11-08"
desc: "本周内核雷达：Google 用 88 个补丁把 guest_memfd 的内存来源抽象成可插拔 provider；7.4 合并窗关闭进入 rc 修复节奏；PCI 维护者一口气收下 VMD、rockchip suspend、dwc 清理四个系列；mm、DRM、netfs 多处机制级推进。"
column: "weekly"
tags: ["内存管理", "架构动向", "版本/发布"]
blocks:
  - type: hook
    text: >-
      本周两条主线：<strong>7.4 合并窗关闭、进入 rc 修复节奏</strong>——lkml 上全是「fixes for v7.4-rc1/rc2」的
      pull 请求；以及 <strong>Google 甩出 88 帖 RFC「guest_memfd alternative providers」</strong>，
      要把 KVM 客机私有内存的「从哪来」做成可插拔后端——这是本周体量最大、也最机制向的改动。
  - type: image
    src: "http://kernelplayer.oss-cn-beijing.aliyuncs.com/kernel-blog/2026-11-08/cover.png"
    alt: 封面 · 11月8日 · 每周全局雷达
  - type: divider
    label: "📊 板块热度"
    kind: section
  - type: image
    src: "http://kernelplayer.oss-cn-beijing.aliyuncs.com/kernel-blog/2026-11-08/board-heat.png"
    alt: 板块热度条形图 · 本周累计（6 天，11-05 缺数据）
  - type: paragraph
    text: >-
      本周 <strong>6 天数据</strong>（11-05 无落盘记录）：net 3460 · mm 2542 · DRM 2438 ·
      PCI 1292 · fs 1271 · media 1086 · LSM 412 · Rust 365 · rt 326 · block 231 · arch 147 · virtio 0。
      net 继续居首；<strong>mm 冲到第二</strong>，靠的是 guest_memfd 88 帖 RFC 与一众机制系列；
      virtio 整周静默，不开章节。
  - type: divider
    label: "🏆 本周头条：guest_memfd 的 88 帖「拆墙」RFC"
    kind: section
  - type: paragraph
    text: >-
      <code>[PATCH RFC v3 00/88] guest_memfd alternative providers</code>（Google，11-07 08:36 北京）——
      88 个补丁，横跨 KVM 与 mm 边界。<strong>这不是功能补丁，是一次边界重划</strong>。
    source: ""
  - type: toc
    items:
      - label: "现状"
        text: "guest_memfd 是 KVM 客机的私有内存抽象：客机内存由内核直接从普通页分配器划出，用户态不持有映射。机密计算（SEV-SNP / TDX）兴起后，这条「内核直接分配」的路径成了唯一选项。"
      - label: "痛点"
        text: "内存来源被绑死：想换成 hugetlbfs 大页、设备内存、CXL 内存池或厂商自定义背衬，就得改 KVM 核心。<strong>每加一种后端，KVM 就要长一块特例代码</strong>。"
      - label: "方案"
        text: "v3 把内存来源抽象成 <strong>alternative providers</strong>——guest_memfd 的页从哪个后端来变成可插拔接口，KVM 核心不再感知后端差异。88 帖的体量说明动的是 KVM×mm 的接缝。"
      - label: "为什么"
        text: "用 provider 接口而不是在 guest_memfd 里堆特例：后端各自实现自己的分配/释放语义，KVM 只认统一契约。<strong>开放接口优于封闭实现</strong>——这和上周 fs 只读重挂统一语义是同一个治理思路。"
      - label: "效益"
        text: "CoCo 背衬、CXL 内存分层、设备直通内存都能挂在同一抽象下；对虚拟化厂商，客机内存策略第一次有了上游可扩展的挂点。"
      - label: "下一步"
        text: "仍是 RFC v3，review 集中在接口边界；乐观估计赶 7.6 窗口。<strong>想切入 KVM/mm 方向的，这 88 帖的 cover letter 就是最好的设计文档</strong>。<a href=\"https://lore.kernel.org/linux-mm/&lt;20261106-gmem-alternative-providers-v3-0-8484dde66a7e@google.com&gt;/\">原文</a>"
  - type: divider
    label: "📰 本周其它重点"
    kind: section
  - type: toc
    items:
      - label: "7.4 进 rc 修复周"
        text: "合并窗关闭，lkml 被「fixes for v7.4-rc1/rc2」刷屏：drm、sound、SPI、regulator、SCSI、Btrfs、Devicetree、MIPS 的修复 pull 陆续被收。<strong>接下来两周是修 bug 节奏</strong>，新系列都瞄准 7.5。<a href=\"https://lore.kernel.org/lkml/&lt;179408006914.1301131.1164662599894737407.pr-tracker-bot@kernel.org&gt;/\">示例</a>"
      - label: "mm：vma_flags_t 收敛继续"
        text: "<code>[PATCH 00/13] mm: continue vma_flags_t conversion</code>（11-06 05:31）——把 vma->vm_flags 的直接位操作收敛到类型化 API 的长线工程又推进一段，讨论热度不低。<a href=\"https://lore.kernel.org/linux-fsdevel/&lt;20261105-late-2026-vma-flags-v1-0-0d3cd15ab75f@kernel.org&gt;/\">原文</a>"
      - label: "mm：memcg 收口剩余内核分配"
        text: "<code>[PATCH 0/7] memcg: account the remaining uncharged kernel allocations</code>（11-06 21:19）——sg/udmabuf/vhost/tracing/iommufd/io_uring 的内核分配全部记账，memcg 的覆盖面补最后一块。<a href=\"https://lore.kernel.org/linux-media/&lt;20261106131829.3228926-1-cui.tao@linux.dev&gt;/\">原文</a>"
      - label: "mm：pagecache folio 引用计数封顶"
        text: "<code>[PATCH v2 0/5] mm: limit pagecache folio refcount</code>（11-08 06:24）——给 pagecache folio 的 refcount 设上限，防溢出类攻击面。<a href=\"https://lore.kernel.org/linux-mm/&lt;20261107-refcount_overflow_stable-v2-0-c38f6809b106@kernel.org&gt;/\">原文</a>"
      - label: "mm：uffd poison marker 防丢"
        text: "<code>[PATCH 0/2] mm/userfaultfd: prevent poison marker loss</code>（11-07 07:51）——userfaultfd 的 poison 标记在特定路径会丢失，两帖修复。<a href=\"https://lore.kernel.org/linux-mm/&lt;20261107-b4-uffd_marker_loss-v1-0-82926b22704c@kernel.org&gt;/\">原文</a>"
      - label: "DRM：state readout v8（39 帖）"
        text: "<code>[PATCH v8 00/39] drm: Implement state readout support</code>（11-06 21:14）——启动时把硬件真实的显示状态读回来，而不是假设一个初始态。<strong>39 帖的机制级系列</strong>，解决固件/bootloader 已点亮屏幕时的接管问题。<a href=\"https://lore.kernel.org/dri-devel/&lt;20261106-drm-state-readout-v8-0-cbe78624e1bc@kernel.org&gt;/\">原文</a>"
      - label: "DRM：ATOMIC_RESET flag v8"
        text: "<code>[PATCH v8 0/7] drm: Add DRM_MODE_ATOMIC_RESET flag</code>（11-06 23:12）——允许用户态把 pipeline 重置回初始状态，v8 迭代。<a href=\"https://lore.kernel.org/dri-devel/&lt;20261106-drm-reset-state-flag-v8-0-50fd046b705f@kernel.org&gt;/\">原文</a>"
      - label: "DRM×Rust：JobQueue 抽象"
        text: "<code>[PATCH 0/8] rust: Add drm::JobQueue</code>（11-06 22:09）——drm_sched 的 Rust 绑定，nova-core 等 Rust 驱动的基础设施。<a href=\"https://lore.kernel.org/dri-devel/&lt;20261106140752.520386-2-phasta@kernel.org&gt;/\">原文</a>"
      - label: "PCI：维护者连收四系列"
        text: "VMD 第二根总线 v10、dw-rockchip 系统 suspend v9、dwc RAS-DES 清理 v3、dwc capability offset 缓存 v5——b4-ty 机器人回执确认四个系列都被 PCI 维护者收下（11-08 01:06 起）。<strong>这是本周唯一的「已进维护者树」信号</strong>。<a href=\"https://lore.kernel.org/linux-pci/&lt;179407117125.87472.9079167905703065780.b4-ty@b4&gt;/\">VMD 回执</a>"
      - label: "PCI：P2PDMA 按 TLP 类型路由 v13"
        text: "<code>[PATCH v13 00/19] PCI/P2PDMA: Route peer-to-peer DMA by TLP class</code>（NVIDIA，11-05 18:05）——按 PCIe 事务层包类型决定 P2P DMA 走哪条路，解决 ACS 重定向下的兼容性。v13 还在打磨。<a href=\"https://lore.kernel.org/linux-media/&lt;20261105-fix-p2p-acs-v4-0-v13-0-3dd065907c3b@nvidia.com&gt;/\">原文</a>"
      - label: "PCI：NVIDIA vGPU manager v4（32 帖）"
        text: "<code>[PATCH v4 00/32] Introduce NVIDIA vGPU manager</code>（11-06 13:41）——基于 nova-core 的 SR-IOV vGPU 管理器，通道 ID 池、GSP 同步事务、PF API 一整套。<a href=\"https://lore.kernel.org/linux-pci/&lt;cover.1793906667.git.alkumar@nvidia.com&gt;/\">原文</a>"
      - label: "PCI：资源摆放算法修复 v5（14 帖）"
        text: "<code>[PATCH v5 00/14] PCI: Resource placement algorithm fixes</code>（11-06 21:43）——BAR 资源分配算法的系统性修复。<a href=\"https://lore.kernel.org/linux-pci/&lt;20261106134341.39493-1-ilpo.jarvinen@linux.intel.com&gt;/\">原文</a>"
      - label: "net：本地出方向可配 TX headroom"
        text: "<code>[PATCH net-next 0/8] net: configurable extra TX headroom for local egress</code>（Cloudflare，11-07 11:34）——给本地发出的 skb 预留可配置的头部空间，服务隧道/封装场景。<a href=\"https://lore.kernel.org/netdev/&lt;cover.1794020868.git.tianyi@cloudflare.com&gt;/\">原文</a>"
      - label: "net：onsemi S2500 车载以太网 v10"
        text: "<code>[PATCH net-next v10 00/11] Support for onsemi's S2500 10Base-T1S MAC-PHY</code>（11-07 07:18）——车载 10Base-T1S 总线型以太网控制器，迭代到 v10。<a href=\"https://lore.kernel.org/netdev/&lt;20261106-s2500-mac-phy-support-v10-0-31b5a69b85b7@onsemi.com&gt;/\">原文</a>"
      - label: "net：virtio_net AF_XDP 零拷贝修复"
        text: "<code>[PATCH net 0/2] virtio_net: AF_XDP zero-copy fixes for arm64 and suspend</code>（中国移动，11-07 12:58）——修 arm64 与 suspend 两条零拷贝路径。<a href=\"https://lore.kernel.org/netdev/&lt;20261107125723.33547-1-yanhaishuang@cmss.chinamobile.com&gt;/\">原文</a>"
      - label: "fs：netfs 数据结构换代 v16"
        text: "<code>[PATCH v16 00/15] netfs, iov_iter: Use a chain of bio_vec arrays instead of folio_queue</code>（dhowells，11-08 00:08）——netfs 的 IO 载体从 folio_queue 换成 bio_vec 数组链，迭代 16 版，影响所有走 netfs 的网络文件系统。<a href=\"https://lore.kernel.org/linux-fsdevel/&lt;20261107160823.1465553-1-dhowells@redhat.com&gt;/\">原文</a>"
      - label: "fs：overlayfs 只同步写入部分 v5"
        text: "<code>[PATCH v5 0/8] ovl: only sync what was written through the overlay</code>（11-08 03:19）——容器镜像场景下 sync 开销的针对性优化。<a href=\"https://lore.kernel.org/linux-fsdevel/&lt;20261107-b4-ovl-containerized-sync-v5-0-d34b4ae57fdf@toxicpanda.com&gt;/\">原文</a>"
      - label: "fs：dma-buf direct I/O RFC 讨论中"
        text: "<code>[RFC 0/4] fs: support dma-buf backed direct I/O</code>——直接 IO 落进 dma-buf 的 RFC 引发讨论，Christian Brauner 参与（11-06 17:50）。<strong>若成，GPU/相机 buffer 与文件 IO 的边界要重画</strong>。<a href=\"https://lore.kernel.org/linux-fsdevel/&lt;20261106-schalldicht-acker-fiskalisch-d53d55495e5e@brauner&gt;/\">讨论</a>"
      - label: "fs：writeback 卡慢报告更可操作"
        text: "<code>[PATCH 0/4] writeback: make slow writeback report more actionable</code>（11-06 20:27）——慢回写告警从「报现象」升级为「给线索」。<a href=\"https://lore.kernel.org/linux-fsdevel/&lt;20261106-writeback_stall_report-v1-0-bf0c3b9023a5@debian.org&gt;/\">原文</a>"
      - label: "Rust：kbuild 提速 v5（11 帖）"
        text: "<code>[PATCH v5 00/11] kbuild: significantly speed up kernel builds</code>（11-05 02:20）——modpost 缓存、objtool 并行解码、Rust crate 与其余构建并行。<strong>全内核开发者都能感知的改动</strong>。<a href=\"https://lore.kernel.org/rust-for-linux/&lt;20261104-build-speedup-v5-0-0f6018be8dae@kernel.org&gt;/\">原文</a>"
      - label: "Rust：input/serio 抽象一周 11 版"
        text: "rust input/serio 抽象 + Gravis Stinger 摇杆驱动，从 v1 到 v11 只用一周（11-07 23:12 发 v11）——<strong>罕见的迭代速度</strong>，review 反馈基本当天响应。<a href=\"https://lore.kernel.org/rust-for-linux/&lt;20261107151238.607451-1-harepro29@gmail.com&gt;/\">原文</a>"
      - label: "Rust：WaitQueue 基础设施 v2"
        text: "<code>[PATCH v2 0/5] rust: sync: add WaitQueue infrastructure</code>（11-05 08:59）——Rust 侧的等待队列原语，阻塞型驱动的地基。<a href=\"https://lore.kernel.org/rust-for-linux/&lt;20261105005951.756157-1-dakr@kernel.org&gt;/\">原文</a>"
      - label: "LSM：KEYS 子系统大扫除"
        text: "Jarkko 双系列并进：<code>[PATCH v4 00/11] KEYS: Sanitize the garbage collector</code>（11-07 21:15）整治 key 垃圾回收；<code>[PATCH v6 0/3] KEYS: Replace assoc_array with rhashtable</code>（11-08 03:56）把底层数据结构从 assoc_array 换成 rhashtable。<strong>安全子系统的核心容器在换引擎</strong>。<a href=\"https://lore.kernel.org/linux-security-module/&lt;20261107131512.3603168-1-jarkko@kernel.org&gt;/\">GC</a> · <a href=\"https://lore.kernel.org/linux-security-module/&lt;20261107195605.3929659-1-jarkko@kernel.org&gt;/\">rhashtable</a>"
      - label: "block：LZ4 改为 vendor 模式"
        text: "<code>[PATCH v2 00/15] lib/lz4: stop forking upstream LZ4, vendor it instead</code>（三星，11-06 22:42）——内核不再追 LZ4 上游，直接 vendor 一份自己维护。<strong>压缩库治理模式的转向</strong>。<a href=\"https://lore.kernel.org/linux-block/&lt;20261106-lz4-vendor-upstream-v2-0-ee04c3f0d7dc@samsung.com&gt;/\">原文</a>"
      - label: "block：blk-iocost 引入 BPF 成本模型"
        text: "<code>[RFC PATCH v13 0/4] blk-iocost: BPF struct_ops cost model</code>（11-06 20:24）——IO 成本模型用 BPF struct_ops 实现，可运行时替换。<a href=\"https://lore.kernel.org/linux-block/&lt;20261106122356.3224638-1-cui.tao@linux.dev&gt;/\">原文</a>"
      - label: "block：zsmalloc 重设计分配 API"
        text: "<code>[PATCH 0/7] zsmalloc: redesign object alloc API</code>（11-05 12:48）——zsmalloc 对象分配接口的重设计，zram/zswap 的底层。<a href=\"https://lore.kernel.org/linux-block/&lt;20261105044752.1997895-1-senozhatsky@chromium.org&gt;/\">原文</a>"
      - label: "arch：arm64 MTE 与 KASAN 解耦（24 帖）"
        text: "<code>[PATCH 00/24] arm64: Decouple MTE code from KASAN support</code>（Google，11-07 23:37）——MTE（内存标记）代码从 KASAN 里拆出来独立演进。<strong>两个内存安全机制从此可以单独开</strong>。<a href=\"https://lore.kernel.org/linux-mm/&lt;20261107-mte-kasan-split-v1-0-d84ea5f30f94@google.com&gt;/\">原文</a>"
      - label: "arch：riscv 硬件断点/观察点 v8"
        text: "<code>[PATCH v8 0/8] riscv: Introduce support for hardware break/watchpoints</code>（高通，11-07 10:39）——riscv 调试能力的底座。<a href=\"https://lore.kernel.org/linux-mm/&lt;20261107023917.40606-1-himanshu.chauhan@oss.qualcomm.com&gt;/\">原文</a>"
      - label: "sched/rt：DEADLINE 带宽核算大修 v4（26 帖）"
        text: "<code>[PATCH v4 00/26] sched/deadline: bandwidth accounting fixes and selftests</code>（Mathieu Desnoyers，11-07 09:44）——一周内 v1→v2→v3→v4 四连发，DL 带宽核算的批量修复加自测。<strong>实时调度语义级的改动</strong>。<a href=\"https://lore.kernel.org/linux-rt-devel/&lt;20261107014451.1487825-1-mathieu.desnoyers@efficios.com&gt;/\">原文</a>"
      - label: "rt：rtmutex PI 修复+测试"
        text: "<code>[PATCH 0/5] locking/rtmutex: priority inheritance fixes and tests</code>（同作者，11-07 07:59）——优先级继承的修复与测试补齐。<a href=\"https://lore.kernel.org/linux-rt-devel/&lt;20261106235931.1478800-1-mathieu.desnoyers@efficios.com&gt;/\">原文</a>"
      - label: "media：SOF 帧同步序列逻辑 v3（11 帖）"
        text: "<code>[PATCH v3 00/11] Add SOF sequence logic</code>（11-07 09:01）——V4L2 帧同步框架：多 sensor 的 Start of Frame 对齐序列逻辑。<strong>多摄同步的框架级补丁</strong>。<a href=\"https://lore.kernel.org/linux-media/&lt;20261107-v4l2-frame-sync-v3-0-e5bf7073a35d@kernel.org&gt;/\">原文</a>"
      - label: "media：高通相机栈三线并进"
        text: "camss SM8150 支持 v3（11-07 02:36）、CAMSS 离线处理引擎 OPE v14（11-06 21:55）、UBWC buffer 布局文档化 v2（11-06 21:44）——三条线同时推进。<a href=\"https://lore.kernel.org/linux-media/&lt;20261106-sm8150-v7.4-rc1-camss-v3-0-0103e8a0bbcd@andrewgigena.dev&gt;/\">SM8150</a> · <a href=\"https://lore.kernel.org/linux-media/&lt;20261106-camss-isp-ope-v14-0-49c426cd2715@oss.qualcomm.com&gt;/\">OPE</a> · <a href=\"https://lore.kernel.org/linux-media/&lt;20261106-ubwc-format-docs-v2-0-82949f88f030@oss.qualcomm.com&gt;/\">UBWC</a>"
      - label: "media：dma-buf CPU 访问同步 v2"
        text: "<code>[PATCH v2 0/3] media: synchronize CPU access to imported DMA-BUFs</code>（11-07 18:47）——CPU 访问导入的 dma-buf 前后的同步语义，userspace 映射 buffer 的正确性补丁。<a href=\"https://lore.kernel.org/linux-media/&lt;20261107104703.44111-1-kmehltretter@gmail.com&gt;/\">原文</a>"
      - label: "media：MIPI D-PHY 与 sensor"
        text: "qcom-mipi-csi2 为 sa8775p/qcs8300/sc7280 补 D-PHY 支持 v3（11-06 07:51）；索尼 IMX681 sensor 驱动 v10（11-06 20:45）。<a href=\"https://lore.kernel.org/linux-media/&lt;20261105235137.2635442-1-anusha.nandi@oss.qualcomm.com&gt;/\">D-PHY</a> · <a href=\"https://lore.kernel.org/linux-media/&lt;20261106124505.71429-1-lsa.uz@pm.me&gt;/\">IMX681</a>"
      - label: "media：新驱动两则"
        text: "Apple FaceTime HD 相机驱动进 staging（11-07 04:43）；ov9734 支持 Surface Laptop 1 前摄（11-06 07:03）。<a href=\"https://lore.kernel.org/linux-media/&lt;20261106204329.2176266-1-carlosalberto4ti@gmail.com&gt;/\">facetimehd</a> · <a href=\"https://lore.kernel.org/linux-media/&lt;20261105230327.10852-1-afonso.figuinha@gmail.com&gt;/\">ov9734</a>"
      - label: "KVM：gfn→pfn 缓存换原子 SRCU"
        text: "<code>[PATCH v2 00/20] KVM: Use atomic SRCU for gfn-to-pfn cache, reinstate guest mode for x86 nesting</code>（11-05 10:01）——KVM 地址翻译缓存的锁机制升级，x86 嵌套客机模式恢复。<a href=\"https://lore.kernel.org/linux-rt-devel/&lt;20261105020104.2507083-1-dwmw2@infradead.org&gt;/\">原文</a>"
  - type: divider
    label: "📚 LWN 本周"
    kind: section
  - type: paragraph
    text: >-
      <a href="https://lwn.net/Articles/1103190/">Locking down hibernation for the winter</a> ·
      <a href="https://lwn.net/Articles/1103429/">User namespaces + file capabilities = trouble</a> ·
      <a href="https://lwn.net/Articles/1102739/">The second part of the 7.4 merge window</a> ·
      <a href="https://lwn.net/Articles/1100894/">Managing the kernel CVE flood</a> ·
      <a href="https://lwn.net/Articles/1102982/">Removing binder.c</a> ·
      <a href="https://lwn.net/Articles/1102593/">Containers as a recognized kernel object</a> ·
      <a href="https://lwn.net/Articles/1100873/">Guidelines for panics in kernel code</a> ·
      <a href="https://lwn.net/Articles/1101211/">The first part of the 7.4 merge window</a> ·
      <a href="https://lwn.net/Articles/1100271/">Seeking smaller kernel stacks</a> ·
      <a href="https://lwn.net/Articles/1102061/">The end of __get_user() and __put_user()</a>
  - type: divider
    label: "🧭 合入状态"
    kind: section
  - type: toc
    items:
      - label: "本周重点系列：全部未合入"
        text: "对本周 24 个重点系列的封面/首补丁做本地三镜像反查（mainline / linux-next / stable）：<strong>24 条全部未命中</strong>——7.4 在 rc 期只收修复，这批新系列最早也要等 7.5 窗口，属正常节奏，不是漏报。"
      - label: "唯一的前进信号在 PCI"
        text: "VMD 第二根总线 v10、dw-rockchip suspend v9、dwc RAS-DES 清理 v3、dwc capability offset 缓存 v5 四个系列<strong>已被 PCI 维护者收下</strong>（b4-ty 回执为证），将随 pci 树进入 linux-next、再进 mainline。<a href=\"https://lore.kernel.org/linux-pci/&lt;179407115382.87267.12160393716568806842.b4-ty@b4&gt;/\">rockchip 回执</a> · <a href=\"https://lore.kernel.org/linux-pci/&lt;179407114962.87221.11691094749481167318.b4-ty@b4&gt;/\">RAS-DES 回执</a> · <a href=\"https://lore.kernel.org/linux-pci/&lt;179409150473.143243.11323239293809371653.b4-ty@b4&gt;/\">cap-offset 回执</a>"
      - label: "下周看什么"
        text: "guest_memfd v3（88 帖）与 sched/deadline v4（26 帖）的 review 走向；netfs v16 是否被 dhowells 自己标记 ready。<strong>真正的命运追踪要等 7.5 窗口开启</strong>。"
  - type: divider
    label: "⚙️ 机制雷达"
    kind: section
  - type: toc
    items:
      - label: "KVM×mm 边界开放"
        text: "guest_memfd alternative providers 把客机内存后端做成接口——虚拟化内存管理从「内核包干」走向「可插拔」，与 CXL 内存分层、CoCo 背衬的趋势同向。"
      - label: "DRM 启动语义补全"
        text: "state readout（39 帖）+ ATOMIC_RESET flag（7 帖）都在解决同一件事：<strong>显示 pipeline 的初始状态不再靠假设</strong>。对嵌入式/固件链路上的显示接管尤其关键。"
      - label: "netfs IO 载体换代"
        text: "folio_queue 换成 bio_vec 数组链——v16 的迭代数说明这事远比看起来难，网络文件系统的内部数据结构正在换底。"
      - label: "安全基础设施清理"
        text: "KEYS 的 GC 整治 + 底层容器换 rhashtable：安全子系统在还历史债，为后续功能铺路。"
      - label: "依赖治理：LZ4 vendor 化"
        text: "内核放弃追 LZ4 上游改为 vendor——「引入第三方代码」的策略从「跟随」转向「自维护副本」，值得留意是否推广到其他 lib。"
  - type: divider
    label: "📰 与你方向的交叉点"
    kind: section
  - type: toc
    items:
      - label: "SOF 帧同步序列逻辑"
        text: "做多摄/双目同步的，这套 V4L2 帧同步框架是直接对口——SOF 对齐序列逻辑上框架层，v3 值得通读 cover letter。"
      - label: "高通相机栈三连"
        text: "camss SM8150 v3、OPE 离线处理 v14、UBWC 布局文档 v2——做高通平台相机的，这三条线是本周必跟。"
      - label: "dma-buf CPU 同步 + direct I/O 讨论"
        text: "前者管 userspace 访问导入 buffer 的正确性，后者可能让 dma-buf 直接成为文件 IO 的目标——<strong>相机 buffer 通路的两个方向都在动</strong>。"
      - label: "qcom-mipi-csi2 D-PHY v3"
        text: "MIPI 链路调试可直接对照 sa8775p/qcs8300/sc7280 三平台的 D-PHY 配置。"
      - label: "Rust DRM JobQueue"
        text: "DRM scheduler 的 Rust 抽象——如果后续 nova-core 系驱动起来，调度层的 Rust 接口就是这套。"
  - type: divider
    label: "📖 本期概念速查"
    kind: primary
  - type: toc
    items:
      - label: "guest_memfd"
        text: "KVM 客机的私有内存抽象：内存归客机所有、用户态不映射。本周的 88 帖 RFC 要把它的「内存来源」做成可插拔 provider。"
      - label: "TLP"
        text: "PCIe 事务层包（Transaction Layer Packet）。P2P DMA 的路由决策按 TLP 类型（翻译/未翻译）区分，涉及 ACS 重定向语义。"
      - label: "vma_flags_t"
        text: "vm_area_struct 标志位的类型化封装。全内核正把直接的位操作收敛到专用 API，防止标志误用。"
      - label: "MTE / KASAN"
        text: "arm64 的两种内存安全机制：MTE 是硬件内存标记，KASAN 是软件插桩检测。本周 24 帖把 MTE 代码从 KASAN 里解耦出来。"
      - label: "b4-ty"
        text: "子系统维护者用 b4 工具收补丁后，机器人自动发的「已收下」回执邮件——看到它 = 系列进了维护者树。"
      - label: "SOF（Start of Frame）"
        text: "图像传感器一帧开始的同步信号。多摄系统里各 sensor 的 SOF 对齐决定了帧级同步精度。"
      - label: "netfs / folio_queue"
        text: "netfs 是网络文件系统的公共层；folio_queue 是它原来的 IO 载体队列，本周 v16 系列要换成 bio_vec 数组链。"
  - type: closing
    tagline: "如果对你有用，点个赞，或转给需要的朋友。"
    source: ""
---
