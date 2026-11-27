---
title: "AI 修复潮同日落地五大子系统：mm/slab 维护者亲手打磨转发，Sashiko 战报修进 Input/clk/regulator；V4L2 补上内存追踪与 perfetto 时间线"
date: "2026-11-28"
desc: "11-28 雷达：Lorenzo Stoakes 与 Vlastimil Babka 同日发出明确标注 AI 生成的修复系列，Lee Jones 把 Sashiko 报告的批量 bug 修进 Input/clk/regulator；Collabora 为 V4L2 带来 buffer 内存追踪器与 stateless codec tracing；DRM state readout v10 三十六帖、AMDGPU SVM v11 二十二帖。"
column: "daily"
tags: ["media", "DRM", "mm", "net", "PCI", "Rust", "sched", "LSM", "arch"]
blocks:
  - type: hook
    text: >-
      昨天是驱动作者在封面信自曝「Developed with Claude」，今天轮到维护者亲自下场：<strong>mm 与 slab 两位维护者同日发出明确标注 AI 生成的修复系列</strong>，Sashiko 的批量战报也修进了 Input/clk/regulator；另一边 Collabora 给 V4L2 一次补上两块可观测性拼图——<strong>buffer 内存追踪器与 codec 的 perfetto 时间线</strong>。
  - type: image
    src: "http://kernelplayer.oss-cn-beijing.aliyuncs.com/kernel-blog/2026-11-28/cover.png"
    alt: "封面 · 11月28日 · AI 修复潮与 V4L2 可观测性"
  - type: divider
    label: "🎬 今日导读"
    kind: primary
  - type: toc
    items:
      - label: 头条
        text: "mm/slab 维护者同日转发 AI 修复（Chris Mason 供稿）；V4L2 内存追踪器 + stateless codec tracing 双系列"
      - label: media
        text: "ov7251 支持非连续 MIPI 时钟与红外 strobe；camss 硬件 SOF 时间戳 v3 八帖、Titan 17x VFE-Lite 修复五帖"
      - label: DRM/mm
        text: "DRM state readout v10 三十六帖；AMDGPU SVM v11；x86 text_poke 去 IPI v10；MGLRU 锁竞争双帖"
      - label: net/Rust
        text: "IPv6-only 内核协议栈 v4 十六帖；Rust VFIO PCI 与 NVIDIA vGPU 驱动 v4；dma-fence 信号区间抽象"
      - label: PCI/sched
        text: "rcar-gen4 链路断开恢复 v6 十七帖；PCIe 异步 probe 与 PHY 死锁 RFC；SCHED_DEADLINE 带宽记账 v12"
  - type: divider
    label: "💡 今日头条"
    kind: primary
  - type: headline
    title: "维护者亲自盖章的 AI 修复潮：mm/slab 同日转发，Sashiko 战报落地三个子系统"
    meta: "〔11-28 03:45 北京〕· [PATCH 0/4] mm: AI-generated fixes for coda, madvise, mprotect and PAGEMAP_SCAN 等"
    points:
      - label: 现状
        text: "内核的 AI 辅助此前多停在「作者自己用 AI 写新代码」层面（昨天 RK3588 IEP2 驱动封面信自曝 Developed with Claude 即是一例）；存量子系统里的大量陈年小 bug——边界检查、错误路径释放——单修价值低，靠人肉清理性价比差，常年积压。"
      - label: 痛点
        text: "这类 bug 单个不致命，攒多了是系统性风险；但让资深维护者花时间去扫边角代码，机会成本又太高。AI 批量扫描恰好卡在「广度够、单点浅」的甜区——前提是有人为正确性背书。"
      - label: 方案
        text: "两条线同日落子：一是 Chris Mason（Meta）用 AI 批量生成修复、由 David 分发给各子系统，mm 维护者 Lorenzo Stoakes 发出 coda/madvise/mprotect/PAGEMAP_SCAN 四帖，slab 维护者 Vlastimil Babka 发出 slab 四帖（sheaf 的 __GFP_NOFAIL 两帖、slub_debug=O 两帖）；二是 kernel.org 自动化报告机器人 Sashiko 的批量战报，Lee Jones 修成 Input/clk/regulator 三个十帖级系列（均标注 batch 2）。"
      - label: 为什么
        text: "维护者不当二传手：Stoakes 在封面信写「glorious gifts of AI goodness transmuted into a smoother form by yours truly」（AI 的礼物经我亲手打磨成形），Babka 明说两个 sheaf 修复「相比原始提案完全重写」。AI 负责广度扫描，人负责逐行背书——分工写在了明处。"
      - label: 效益
        text: "coda 那帖修的是容器管理器犯傻时的悬空指针，需要回 stable；slab 四帖改善低内存下 sheaf 预填行为；Input/clk/regulator 二十余帖清掉一批 OOB 写、UAF、NULL 解引用。"
      - label: 下一步
        text: "Stoakes 的原话是「please check for any insanity — in the patches」，社区 review 正在验货。模式若跑通，其他子系统跟进是大概率事件——batch 2 的命名本身就暗示流水线已经转起来了。"
    verdict: "从「作者用 AI 写新驱动」到「维护者转发 AI 修的旧 bug」，只用了一天。AI 在内核的角色正从生产力工具变成正式工作流的一环——而维护者的背书方式（亲手重写、明示来源）就是这份信任的定价。"
    link: "https://lore.kernel.org/linux-mm/<20261127-mlock-madvise-mprotect-ai-fixes-v1-0-e46b2b1eb435@kernel.org>/"
  - type: headline
    title: "Collabora 给 V4L2 装上「可观测性」：buffer 内存追踪器 + codec 的 perfetto 时间线"
    meta: "〔11-28 01:16 北京〕· [PATCH v2 0/4] media: Track v4l2 buffers through an allocator · [PATCH v4 0/9] v4l2: Add tracing for stateless codecs"
    points:
      - label: 现状
        text: "V4L2 的 buffer 去哪了，现在只能看 /sys/kernel/debug/dma_buf/bufinfo 这类通用 debug 接口——只有分配信息，对不上是哪个驱动、哪个用户态进程干的；多个驱动同时跑时排查基本靠猜。"
      - label: 痛点
        text: "编解码场景的内存泄漏/异常占用没法归因：是哪个应用的哪个 fd、哪条流在吃内存？解码核的硬件占用率多高？这些问题此前在内核侧没有答案。"
      - label: 方案
        text: "Detlev Casanova 双系列：内存追踪器给 buffer 分配包一层 wrapper，按 video 设备记录创建者进程名/pid/fd/大小/标签，经 debugfs 暴露（配套 v4l2top 工具，实测 RK3588 解 HEVC 1080p 时逐 buffer 列出 gst-launch 的每一笔）；tracing 系列把 visl 的 trace 事件升格为全局事件，逐字段展开、加 tgid/fd 维度、补 stream on/off 与 HW run/done 事件——目标是生成 perfetto 时间线直观看 VPU 占用。"
      - label: 为什么
        text: "追踪挂在 video 设备层而非全局，是为了让「哪个设备、哪条流」成为一等公民；trace event 逐字段拆开而非整个 struct 一把梭，是为了让 libtracefs/libtraceevent 能枚举字段、用户态按字段过滤。"
      - label: 效益
        text: "verisilicon 与 rkvdec 已切换到追踪式分配；调试内存问题从「翻通用 dump 猜归属」变成「一行 debugfs 命令看清单」，性能分析从 printk 时代跨进 perfetto 时代。"
      - label: 下一步
        text: "内存追踪依赖 fd/pid 信息系列（ftrace v4 提供），目前基于较旧内核版本，待依赖落定后 rebase；两系列都在 review 中。"
    verdict: "V4L2 长期是「能跑就行」的子系统，可观测性欠账多年。这两系列把「内存在哪、硬件在忙什么」变成一条命令的事——嵌入式多媒体调优的工作方式要变了。"
    link: "https://lore.kernel.org/linux-media/<20261127-v4l2-add-mem-tracker-v2-0-73b0494260e7@collabora.com>/"
  - type: divider
    label: "📊 板块活跃度"
    kind: section
  - type: image
    src: "http://kernelplayer.oss-cn-beijing.aliyuncs.com/kernel-blog/2026-11-28/board-heat.png"
    alt: "板块活跃度条形图 · 11-28 近 24h"
  - type: paragraph
    text: >-
      近 24h 各板块真实计数：net 595 · DRM 469 · media 239 · mm 211 · fs 106 · PCI 98 · LSM 80 · rt 79 · Rust 70 · block 70 · arch 14 · virtio 0。
      net 与 DRM 继续双高峰；media 明显放量（ov7251/camss/Collabora 多线并发）；virtio-dev 窗口内无新帖。
  - type: divider
    label: "📰 media 视频采集"
    kind: section
  - type: highlight
    title: "★ ov7251 四帖：非连续 MIPI 时钟、runtime PM 自动挂起、红外 strobe 输出"
    meta: "〔11-28 04:30 北京〕· [PATCH 0/4] media: i2c: ov7251: runtime PM, non-continuous MIPI clock, and strobe OE"
    points:
      - label: 定位
        text: "sensor 驱动层——OmniVision OV7251（全局快门 VGA sensor，常用于红外/机器视觉）在高通 SC8180X / Surface Pro X 上可靠工作所需的四个硬件使能项。"
      - label: 做法
        text: "软复位后等 5-10ms 再动寄存器；s_ctrl/s_stream 改用 pm_runtime_put_autosuspend() 与 probe 的自动挂起配置对齐；写 CLOCK_LANE_GATE 位支持 V4L2_MBUS_CSI2_NONCONTINUOUS_CLOCK（非连续时钟模式，帧间隙关闭 MIPI 时钟线省电）；暴露 V4L2_CID_FLASH_STROBE_OE 控制硬件 STROBE 脚做同步红外补光。"
      - label: 效益
        text: "Surface Book 2 / Pro X 的红外相机（Windows Hello 同源硬件）在 Linux 下向可用再进一步；非连续时钟模式同时是低功耗与某些接收端兼容性的前提。"
    relevance: "和你相关：sensor 驱动的标准四件套——复位时序、runtime PM、MIPI 时钟模式、strobe 控制，每一项都是 camera 驱动 review 的常查点。"
    link: "https://lore.kernel.org/linux-media/<20261127-ov7251-strobe-ncont-v1-0-cefa8c6c020b@gmail.com>/"
  - type: highlight
    title: "★ camss 硬件 SOF 时间戳 v3：八帖打通三代 CSID"
    meta: "〔11-28 00:11 北京〕· [PATCH v3 0/8] media: qcom: camss: Report the hardware SOF timestamp"
    points:
      - label: 定位
        text: "高通 camss（相机子系统驱动）的 CSID（CSI-2 解码器）层——帧时间戳此前取自软件路径，与真实帧起始（SOF，Start of Frame）有抖动。"
      - label: 做法
        text: "给 CSID 加读 SOF 时间戳寄存器的操作，csid-340/gen2/gen3 三代硬件逐一实现；gen3 顺手修 Titan 690 上 RDI 时间戳控制；buffer 时间戳改在帧起始打，并向用户态明示「我们用 SOF 时间戳」。"
      - label: 效益
        text: "多摄同步、IMU 对齐、帧率分析都依赖时间戳精度——硬件 SOF 是这条链上唯一诚实的时钟源。"
    relevance: "camera 链路时间戳方案的直接参照：但凡涉及多传感器同步，时间戳取自硬件 SOF 还是软件 dequeue，差别是毫秒级的。"
    link: "https://lore.kernel.org/linux-media/<20261127-camss-hw-ts-v3-0-e4b6ad98ce9c@oss.qualcomm.com>/"
  - type: highlight
    title: "★ camss Titan 17x 修复五帖：VFE-Lite 复位、buffers 刷新与 CSID RAW10"
    meta: "〔11-28 04:26 北京〕· [PATCH 0/5] media: qcom: camss: fix Titan 17x VFE-Lite, buffer flushing, and CSID RAW10"
    points:
      - label: 定位
        text: "camss 的 Titan 17x 一代 ISP——VFE-Lite（轻量视频前端，RDI 等辅助通路用）的复位、调试与总线中断处理此前有坑。"
      - label: 做法
        text: "修 VFE-Lite 复位/调试/总线 IRQ；vfe_liteN 时钟名按编号匹配；vb2_buffer_done() 挪出 output_lock 临界区；buf_done 路径推迟 WM（write master）使能；CSID gen2 支持普通 16-bit LSB 封装的 RAW10。"
      - label: 效益
        text: "新平台相机管线稳定性修补；锁外回调避免 buffer 完成路径与输出锁纠缠出死锁。"
    relevance: "buffer done 移出锁临界区是 V4L2 驱动的经典修法和常见 review 点——中断路径里持锁回调 vb2 是踩坑重灾区。"
    link: "https://lore.kernel.org/linux-media/<20261127-camss-titan17x-fixes-v1-0-541ab39e5889@gmail.com>/"
  - type: divider
    label: "📰 DRM 显示"
    kind: section
  - type: highlight
    title: "★ DRM state readout v10：三十六帖，开机读回硬件状态的长征"
    meta: "〔11-27 17:53 北京〕· [PATCH v10 00/36] drm: Implement state readout support"
    points:
      - label: 定位
        text: "DRM 核心层——「state readout」指驱动加载时把硬件当前的显示状态（哪个 CRTC 接哪个 connector、什么模式）读回来，而不是假设一张白纸。"
      - label: 做法
        text: "36 帖 v10，迭代到第十轮的大系列：为核心与各驱动实现系统化的状态读回支持。"
      - label: 效益
        text: "引导画面无缝接管（firmware/启动logo → 登录界面不闪黑）、热修复与接管类场景的基础能力；状态读回不完整是新老驱动切换期黑屏的常见根因。"
    relevance: "显示驱动「点亮只是开始」：接管已有状态比从零配置难得多，这系列是给整个子系统补课。"
    link: "https://lore.kernel.org/dri-devel/<20261127-drm-state-readout-v10-0-0259582d45a8@kernel.org>/"
  - type: highlight
    title: "★ AMDGPU SVM v11：二十二帖，GPU 共享虚拟内存第一阶段"
    meta: "〔11-27 16:42 北京〕· [PATCH v11 00/22] drm/amdgpu: AMDGPU SVM support based on DRM (Phase 1: single GPU, XNACK on)"
    points:
      - label: 定位
        text: "amdgpu 的内存管理——SVM（Shared Virtual Memory，CPU 与 GPU 共享同一虚拟地址空间），让 GPU 直接访问 malloc 出来的内存，免显式拷贝。"
      - label: 做法
        text: "22 帖 v11：第一阶段限单 GPU 且 XNACK 开启（XNACK 是 GPU 缺页重试能力，SVM 的硬件前提）；基于 DRM 层实现而非 HMM 老路。"
      - label: 效益
        text: "ROCm 计算栈的内存模型向 CUDA unified memory 看齐——异构计算的编程模型简化一大步。"
    relevance: "GPU 内存管理是 mm↔DRM 耦合最深的地方；camera/ISP 的零拷贝共享同样受这类机制演进的辐射。"
    link: "https://lore.kernel.org/dri-devel/<20261127084149.925625-1-ray.huang@amd.com>/"
  - type: highlight
    title: "★ nova-core 双系列：GSP 固件 r000 预备四帖 + 修 PCI 位置上报"
    meta: "〔11-27 22:04 北京〕· [PATCH 0/4] gpu: nova-core: gsp: preparatory patches for the r000 firmware 等"
    points:
      - label: 定位
        text: "nova-core（NVIDIA 开源 GPU 内核驱动的 Rust 新栈）与 GSP-RM 固件的接口层。"
      - label: 做法
        text: "一组为 r000 固件做预备的四帖；另一组修发送给 GSP-RM 的 PCI 位置信息（DBD 编码错误会导致固件认不出卡）。"
      - label: 效益
        text: "新固件版本适配与硬件识别修复并行——nova 距可用又近一小步。"
    relevance: "Rust GPU 驱动栈的每次脉动都值得看：它是 Rust 驱动抽象（dma_fence/PCI/固件接口）最激进的试验场。"
    link: "https://lore.kernel.org/dri-devel/<20261127-nova-r000-staging-v1-0-4eaf6e3c0942@nvidia.com>/"
  - type: divider
    label: "📰 mm 内存管理"
    kind: section
  - type: highlight
    title: "★ x86 text_poke 去 IPI v10：改代码不再全场广播"
    meta: "〔11-28 04:13 北京〕· [PATCH v10 00/10] x86: Quiesce text_poke() IPIs"
    points:
      - label: 定位
        text: "x86 的代码自修改路径——text_poke() 改内核文本段（ftrace 挂钩、跳线补丁都用它），改完要 IPI 广播所有 CPU 刷指令缓存。"
      - label: 做法
        text: "10 帖 v10：让 text_poke 的 IPI 静默化——改代码不再需要把全场 CPU 打断。"
      - label: 效益
        text: "频繁开闭 ftrace/静态键的场景（ tracing 开关、热补丁）对其他 CPU 的干扰收敛；RT 与延迟敏感负载直接受益。"
    relevance: "指令缓存同步是「你以为免费实则全场买单」的典型——这系列把账单砍了。"
    link: "https://lore.kernel.org/linux-mm/<20261127201221.434876-1-vschneid@redhat.com>/"
  - type: highlight
    title: "★ MGLRU 双帖：扫描时缩短 lru_lock 持锁、匿名 folio 归入最老代"
    meta: "〔11-27 14:03 北京〕· [RFC PATCH 0/2] mm/mglru: shorten the lru_lock hold time in scan_folios() 等"
    points:
      - label: 定位
        text: "MGLRU（多代 LRU，按「代」组织页的回收框架）的扫描路径——scan_folios() 持 lru_lock 时间过长会放大锁竞争。"
      - label: 做法
        text: "RFC 两帖缩短 scan_folios() 的持锁窗口；另两帖 v4 把匿名 folio 降级（deactivate）到最老代，避免新旧代之间的反复横跳。"
      - label: 效益
        text: "回收路径的锁竞争与代际抖动双降——大内存高负载下的回收毛刺收敛。"
    relevance: "MGLRU 已进入默认路径的时代，它的每处锁优化都是全系统的红利。"
    link: "https://lore.kernel.org/linux-mm/<20261127060315.1119672-1-ridong.chen@linux.dev>/"
  - type: divider
    label: "📰 net / Rust"
    kind: section
  - type: highlight
    title: "★ 只编 IPv6 的内核协议栈 v4：十六帖给 IPv4 做减法"
    meta: "〔11-28 01:18 北京〕· [PATCH net-next v4 00/16] Allow compiling an IPv6-only kernel network stack"
    points:
      - label: 定位
        text: "网络栈 Kconfig 层——现在可以选 IPv6-only，但把 IPv4 真正裁掉需要全栈各处解除编译期依赖。"
      - label: 做法
        text: "16 帖 v4：把散落在协议栈各处的 IPv4 假设逐一剥离，让纯 IPv6 内核可编译可运行。"
      - label: 效益
        text: "容器/嵌入式裁剪内核体积与攻击面；也是「IPv4 还能不能从内核拿走」这一老问题的实测回答。"
    relevance: "网络栈做减法的工程量不在删代码，在找依赖——这系列就是那张依赖地图。"
    link: "https://lore.kernel.org/netdev/<20261127171824.27362-1-fmancera@suse.de>/"
  - type: highlight
    title: "★ xdp page_pool 泄漏修复 v9：六帖追讨零拷贝欠账"
    meta: "〔11-27 18:01 北京〕· [PATCH net v9 0/6] xdp: fix page_pool leaks"
    points:
      - label: 定位
        text: "XDP（eXpress Data Path，驱动层收包处理框架）的 page_pool 页池——零拷贝路径上页的借还稍有差池就漏。"
      - label: 做法
        text: "6 帖 v9（第九轮）：修复多处分页泄漏路径。"
      - label: 效益
        text: "高吞吐 XDP 场景（DDoS 清洗、负载均衡）长期运行的内存漂移收敛。"
    relevance: "零拷贝的成本不在拷贝本身，在所有权管理——page_pool 的账本是这句话的实体化。"
    link: "https://lore.kernel.org/netdev/<20261127100132.1977890-1-sst@poczta.fm>/"
  - type: highlight
    title: "★ Rust VFIO PCI 五帖 v4：NVIDIA vGPU 驱动原型落地"
    meta: "〔11-28 06:50 北京〕· [PATCH v4 0/5] Rust VFIO PCI support and NVIDIA vGPU driver"
    points:
      - label: 定位
        text: "Rust for Linux 的设备直通栈——VFIO（把 PCI 设备安全地交给虚拟机/用户态的框架）此前没有 Rust 抽象。"
      - label: 做法
        text: "5 帖 v4：先给 VFIO PCI 建 Rust 抽象层，再在其上写 NVIDIA vGPU 驱动（vGPU 是数据中心显卡虚拟化切分形态）。"
      - label: 效益
        text: "设备直通这类「错了就击穿隔离」的高危路径获得 Rust 内存安全背书；vGPU 驱动是 Rust 在企业级虚拟化的第一个实打实的用例。"
    relevance: "继 GPU（nova）之后，NVIDIA 的 vGPU 也选了 Rust——厂商对 Rust 驱动的投入正从试水变成产品线动作。"
    link: "https://lore.kernel.org/rust-for-linux/<20261127224928.1511382-1-xinmengs@nvidia.com>/"
  - type: highlight
    title: "★ dma-fence 信号区间抽象：Collabora 给 Rust 栅栏加「区段」"
    meta: "〔11-28 02:31 北京〕· [PATCH 0/2] rust: dma_buf: add dma-fence signalling sections + DmaFenceQueue"
    points:
      - label: 定位
        text: "Rust 的 dma-fence（跨设备同步栅栏：GPU/编解码器/相机流水线之间「这帧好了没有」的标准答案）抽象层。"
      - label: 做法
        text: "新增 SignallingSection 概念并强制 signal() 必须持有区间——把「信号触发上下文」从口头约定变成类型约束；配套 workqueue 上的 DmaFenceQueue/DmaFenceWork。"
      - label: 效益
        text: "栅栏在错误上下文触发（如硬中断里做不了的活）是死锁与优先级反转的高发区——类型层把这类错误挡在编译期。"
    relevance: "media 与 GPU 流水线的同步语义正被 Rust 抽象重新表述——写 Rust 驱动时，这套约束会替你守纪律。"
    link: "https://lore.kernel.org/linux-media/<20261127-dma-fence-signalling-v1-0-c44e8f4910ca@collabora.com>/"
  - type: divider
    label: "📰 PCI / sched / arch"
    kind: section
  - type: highlight
    title: "★ rcar-gen4 链路断开恢复 v6：十七帖修 Root Port 中断路由"
    meta: "〔11-27 11:12 北京〕· [PATCH v6 00/17] PCI: rcar-gen4: Recover from link down and route Root Port interrupts"
    points:
      - label: 定位
        text: "R-Car Gen4（车载 SoC）PCIe 主控的链路恢复——链路掉线后此前无法自愈，Root Port 中断路由也有问题。"
      - label: 做法
        text: "17 帖 v6：链路断开检测与恢复流程 + Root Port 中断路由修正。"
      - label: 效益
        text: "车载/边缘场景的 PCIe 链路从「掉了就死」变成「掉了能回来」。"
    relevance: "链路恢复是 PCIe 主控驱动「能点亮」与「能上车」的分水岭。"
    link: "https://lore.kernel.org/linux-pci/<20261127031145.2521228-1-den@valinux.co.jp>/"
  - type: highlight
    title: "★ PCIe 异步 probe 撞上 PHY request_module：RFC 剖析一对死锁"
    meta: "〔11-27 15:47 北京〕· [RFC] PCIe host controller async probe vs PHY request_module deadlock"
    points:
      - label: 定位
        text: "driver-core 与 PCI/PHY 的交叉——主控异步 probe 与 PHY 框架的 request_module 互相等待，形成死锁窗口。"
      - label: 做法
        text: "RFC 帖剖析死锁链条，征求解法。"
      - label: 效益
        text: "这类「只在特定时序下偶发」的启动死锁最难复现——把机制摊开是根治的第一步。"
    relevance: "probe 异步化是启动加速的大方向，但它把隐式时序依赖全部显性化——每个平台驱动作者都该读一遍这个案例。"
    link: "https://lore.kernel.org/linux-pci/<20261127074637.748411-1-18255117159@163.com>/"
  - type: highlight
    title: "★ SCHED_DEADLINE 带宽记账 v12：四十三帖系列再迭代"
    meta: "〔11-27 22:36 北京〕· [PATCH v12 00/43] sched/deadline: bandwidth accounting fixes and selftests"
    points:
      - label: 定位
        text: "deadline 调度类的带宽记账层——昨天刚报道 v11（35 个修复按主题分组、三个高危后果），今天 v12 就到。"
      - label: 做法
        text: "保持 43 帖规模与自测框架，吸收 review 意见再迭代。"
      - label: 效益
        text: "「预留多少带宽就得到多少」的承诺向可信再近一步。"
    relevance: "实时音视频管线对 SCHED_DEADLINE 的兴趣正在升温——这系列的合入进度值得持续盯。"
    link: "https://lore.kernel.org/linux-rt-devel/<cover.1795771147.git.mathieu.desnoyers@efficios.com>/"
  - type: highlight
    title: "★ membarrier 十六帖 v2：修复、自测与文档一次补齐"
    meta: "〔11-28 02:58 北京〕· [PATCH v2 00/16] membarrier: fixes, selftests and documentation"
    points:
      - label: 定位
        text: "membarrier（用户态触发全进程内存屏障的 syscall，无锁数据结构/RCU 用户态版的基础设施）的正确性层。"
      - label: 做法
        text: "Mathieu Desnoyers（membarrier 作者）16 帖 v2：修复 + selftests + 文档三件套。"
      - label: 效益
        text: "用户态 RCU、JIT、无锁内存回收（liburcu/jemalloc 类）的底层契约更稳。"
    relevance: "同日他还发了 SCHED_DEADLINE v12——efficios 的维护者今日双线作战。"
    link: "https://lore.kernel.org/linux-arch/<20261127185822.158216-1-mathieu.desnoyers@efficios.com>/"
  - type: more
    title: "更多动态 · 新驱动与新平台"
    items:
      - link: "https://lore.kernel.org/dri-devel/<20261127-meson-drm-create-hdmitx-phy-v5-0-88c43eb95468@aliel.fr>/"
        text: "[PATCH v5 00/12] Amlogic HDMI TX PHY 抽成独立 PHY 驱动"
        time: "11-27 23:28"
      - link: "https://lore.kernel.org/dri-devel/<20261127-msm-kms-destroy-fixes-v4-0-242b0a3f8e47@oss.qualcomm.com>/"
        text: "[PATCH v4 00/14] drm/msm 修 KMS 初始化错误处理"
        time: "11-28 03:45"
      - link: "https://lore.kernel.org/dri-devel/<20261127074639.277959-1-Luo.Liu@cixtech.com>/"
        text: "[PATCH v7 0/5] drm/bridge 新增 Sky1 DisplayPort 发射器"
        time: "11-27 15:47"
      - link: "https://lore.kernel.org/linux-media/<20261127134507.125513-4-hikmahgumelar@gmail.com>/"
        text: "[PATCH v5] 新增 s5k5e8 / ov12a10 图像传感器驱动（v5 获多轮 review）"
        time: "11-28 01:13"
      - link: "https://lore.kernel.org/linux-media/<CADA=zOMpnGjPuH63CdPKNMyVVmO7Rr7fB+EP=3MS4825kkgdtA@mail.gmail.com>/"
        text: "[PATCH v4] 小米 Mi A1（tissot）前后摄设备树使能推进"
        time: "11-28 00:40"
      - link: "https://lore.kernel.org/linux-security-module/<20261127-arm_cca_mr-v3-0-df3230afce8f@arm.com>/"
        text: "[PATCH RFC v3 0/8] ARM CCA Realm Guest 远程证明 provider"
        time: "11-27 23:33"
      - link: "https://lore.kernel.org/linux-security-module/<20261127055602.2357884-1-jarkko@kernel.org>/"
        text: "[PATCH v5 00/17] KEYS trusted 非对称密钥（昨天 v4 之后连夜迭代）"
        time: "11-27 13:56"
      - link: "https://lore.kernel.org/netdev/<20261127-iproute2-lisp-v1-0-df8ea175bc06@free.fr>/"
        text: "[PATCH iproute2-next 0/3] ip 命令支持 LISP（RFC 9300）隧道设备"
        time: "11-28 06:37"
  - type: more
    title: "更多动态 · 修复与清理"
    items:
      - link: "https://lore.kernel.org/linux-fsdevel/<20261127-b4-fuse-wt-eof-v1-0-e055e2af652d@exe.dev>/"
        text: "[PATCH 0/2] fuse：修 writeback 与 write-through 扩展写竞争导致的数据丢失"
        time: "11-27 12:09"
      - link: "https://lore.kernel.org/netdev/<20261127142131.3527737-1-bjorn@kernel.org>/"
        text: "[PATCH net 0/3] xsk：零拷贝 buffer 的共享信息收回内核内存"
        time: "11-27 22:21"
      - link: "https://lore.kernel.org/linux-mm/<20261127-kfence_guard_zero-v1-1-cb33d3ee653b@kernel.org>/"
        text: "[PATCH] KFENCE：用 nofault store 清零保护页"
        time: "11-27 18:04"
      - link: "https://lore.kernel.org/linux-pci/<20261127044458.2757857-1-skhawaja@google.com>/"
        text: "[PATCH] PCI：不再通过热插拔槽复位 VF"
        time: "11-27 12:45"
      - link: "https://lore.kernel.org/linux-mm/<20261127090723.741253-1-chenwandun1@gmail.com>/"
        text: "[PATCH v10 0/8] kdump：压缩 vmcore 体积与捕获耗时"
        time: "11-27 17:07"
      - link: "https://lore.kernel.org/linux-mm/<20261127061630.11290-1-baoquan.he@linux.dev>/"
        text: "[PATCH v6 0/4] aging 时用 PUD 级 Bloom 过滤器跳过空子树"
        time: "11-27 14:16"
      - link: "https://lore.kernel.org/linux-fsdevel/<20261127183351.952174-1-shaopei_1012@163.com>/"
        text: "[PATCH v12] exfat 新增 EXFAT_IOC_COMBINE 追加簇到另一文件"
        time: "11-28 02:35"
      - link: "https://lore.kernel.org/linux-mm/<20261127222719.105510-1-sj@kernel.org>/"
        text: "[RFC PATCH v3 0/7] DAMON：代码、测试与注释系列改进"
        time: "11-28 06:27"
  - type: divider
    label: "📌 机制雷达：6 条跨域大改动"
    kind: primary
  - type: toc
    items:
      - label: AI 修复工作流
        text: "AI 批量生成 + 维护者亲手打磨 + 明示来源的模式同日落地 mm/slab/Input/clk/regulator——内核修复的供应链在变（详见头条）· <a href=\"https://lore.kernel.org/linux-mm/<20261127-slab-ai-fixes-v1-0-cf13b6be6692@kernel.org>/\">原文</a>"
      - label: V4L2 可观测性
        text: "buffer 分配追踪进 debugfs、codec trace 升格全局事件接 perfetto——多媒体调试从 dump 时代进时间线时代（详见头条）· <a href=\"https://lore.kernel.org/linux-media/<20261127-v4l2-add-ftrace-v4-0-24138479002f@collabora.com>/\">原文</a>"
      - label: DRM state readout
        text: "36 帖 v10 为显示栈补「读回硬件现状」能力——无缝接管与不闪黑屏的基础设施（详见亮点）· <a href=\"https://lore.kernel.org/dri-devel/<20261127-drm-state-readout-v10-0-0259582d45a8@kernel.org>/\">原文</a>"
      - label: Rust 直通栈
        text: "VFIO PCI 抽象 + NVIDIA vGPU 驱动：Rust 从「写驱动」走向「写高危隔离路径」（详见亮点）· <a href=\"https://lore.kernel.org/rust-for-linux/<20261127224928.1511382-1-xinmengs@nvidia.com>/\">原文</a>"
      - label: IPv6-only 内核
        text: "16 帖剥离 IPv4 编译期依赖——协议栈做减法的依赖地图（详见亮点）· <a href=\"https://lore.kernel.org/netdev/<20261127171824.27362-1-fmancera@suse.de>/\">原文</a>"
      - label: probe 死锁显性化
        text: "PCIe 异步 probe 与 PHY request_module 的死锁 RFC——异步化把隐式时序依赖变成显式问题（详见亮点）· <a href=\"https://lore.kernel.org/linux-pci/<20261127074637.748411-1-18255117159@163.com>/\">原文</a>"
  - type: divider
    label: "📖 本期概念速查"
    kind: primary
  - type: toc
    items:
      - label: Sashiko
        text: "kernel.org 的自动化 bug 报告机器人：扫出 OOB/UAF/NULL 解引用类问题发到列表，维护者据此批量修复（本次 Input/clk/regulator 三个 batch 2 的来源）"
      - label: sheaf
        text: "slab 分配器的 per-CPU 批量缓存层：一次从共享层抓一把对象备着，减少跨 CPU 交互；本次修复涉及它的 __GFP_NOFAIL 预填路径"
      - label: PAGEMAP_SCAN
        text: "用户态扫描进程页表状态的接口（CRIU 等 checkpoint 工具用）：找出哪些页被写过——本次修复涉及它的边界行为"
      - label: 非连续 MIPI 时钟
        text: "MIPI CSI-2 的时钟线工作模式：帧间隙关闭时钟省电（non-continuous），与始终保活相对——sensor 与接收端必须模式一致"
      - label: SOF 时间戳
        text: "帧起始（Start of Frame）的硬件时间戳：取自 CSI 解码器寄存器，是相机多摄同步/IMU 对齐唯一可信的时钟源"
      - label: VFE-Lite
        text: "高通 ISP 里的轻量视频前端：负责 RDI（Raw Dump Interface）等辅助通路，与主 VFE 区分供电与复位"
      - label: state readout
        text: "显示驱动加载时读回硬件当前状态（连接关系、模式）而非假设空白——无缝接管引导画面的前提"
      - label: SVM / XNACK
        text: "共享虚拟内存：CPU/GPU 同用一套虚拟地址，GPU 可直接访问 malloc 内存；XNACK 是 GPU 缺页重试的硬件能力，SVM 的前提"
      - label: perfetto
        text: "Google 的系统级追踪时间线工具：把内核 trace 事件可视化成泳道图——V4L2 tracing 系列的目标后端"
      - label: dma-fence
        text: "跨设备同步栅栏：GPU/编解码器/相机流水线之间「这帧好了没有」的标准原语；Rust 抽象正给它加类型级上下文约束"
  - type: closing
    tagline: "如果对你有用，点个赞，或转给需要的朋友。"
    source: "数据来源：lore.kernel.org（全内核 13 列表）· 数据截至 11-28 06:47 北京"
---
