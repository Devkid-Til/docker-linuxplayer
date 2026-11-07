---
title: "客户机内存换「供方」，deadline 调度重算账本"
date: "2026-11-08"
desc: "guest_memfd 引入替代供方抽象（88 补丁 RFC）；sched/deadline 带宽核算大修到 v4；高通 camss 帧同步与 dma-buf CPU 访问同步齐更新。"
column: "daily"
tags: ["mm", "sched", "media", "DRM", "Rust", "fs"]
blocks:
  - type: hook
    text: >-
      今天两条主线都值得花 3 分钟：<strong>guest_memfd 要开放「替代供方」</strong>——KVM 客户机内存底座 88 补丁大改；以及 <strong>sched/deadline 带宽核算修到 v4</strong>，rtmutex 优先级继承同步开刀。
  - type: image
    src: "http://kernelplayer.oss-cn-beijing.aliyuncs.com/kernel-blog/2026-11-08/cover.png"
    alt: "封面 · 11月8日 · 内核日报"
  - type: divider
    label: "🎬 今日导读"
    kind: primary
  - type: toc
    items:
      - label: "头条"
        text: "guest_memfd 替代供方 RFC v3（88 补丁，mm × KVM 底座解耦）；sched/deadline 带宽核算 v4 26 补丁 + rtmutex PI 修复"
      - label: "media"
        text: "高通 camss 引入 SOF 序号跟踪（v3，帧同步）；videobuf2 给导入 dma-buf 加 CPU 访问同步"
      - label: "DRM"
        text: "DRM core 文件私有数据生命周期参数化（v2）；msm a5xx 修 GPU 卡顿（v3）"
      - label: "mm"
        text: "pagecache folio 引用计数设上限（v2）；arm64 MTE 与 KASAN 解耦（24 补丁）"
      - label: "sched"
        text: "KCOV 学会在调度路径暂停采样（v5），模糊测试覆盖率不再被调度噪声污染"
      - label: "Rust / fs"
        text: "nova-core r000 固件引导 v2；netfs 读路径改用 bio_vec 链（v16）"
      - label: "机制雷达"
        text: "dma-buf 导出方自选映射类型、RV 运行时验证盯上 IRQ 上下文、kconfig-checker 新工具、KEYS 换 rhashtable"
  - type: divider
    label: "💡 今日头条"
    kind: primary
  - type: headline
    title: "客户机内存不一定非得 KVM 自己供：guest_memfd 引入「替代供方」"
    meta: "〔11-07 08:37 北京〕· [PATCH RFC v3 00/88] guest_memfd alternative providers（linux-mm，Google）"
    points:
      - label: 现状
        text: "guest_memfd（客户机内存文件）是机密计算时代 KVM 的内存底座：客户机私有内存以 fd 形式分配、不落进宿主机用户态映射，宿主机看不到明文。这套分配与管理目前由 KVM 独占。"
      - label: 痛点
        text: "实现与 KVM 紧耦合：其他 hypervisor、以及虚拟化之外想要同一套「fd 语义的私有内存」的场景（如可信执行环境、设备私有内存），都无法复用，只能各造轮子。"
      - label: 方案
        text: "88 补丁的 RFC v3 提出 alternative providers：把 guest_memfd 的内存供给方抽象成可替换接口，KVM 只是默认供方，第三方实现可以按同一语义接入。"
      - label: 为什么
        text: "选「供方抽象」而不是直接开放内部 API——接口边界清晰，KVM 内部的页表/属性机实现细节不外泄，替代供方不必理解 KVM 全貌。"
      - label: 效益
        text: "Android pKVM 等受保护虚拟机、非 KVM hypervisor、乃至 GPU/加速器的私有内存路径，都有机会复用同一套 fd 语义与工具链，机密计算生态不再绑死在 KVM 一家。"
      - label: 下一步
        text: "仍是 RFC，重点看 mm 与 KVM 维护者对供方接口边界的意见；88 补丁的体量意味着会拆成多批落地，跟踪 v4 的分拆方式。"
    verdict: "方向性改动：guest_memfd 正从「KVM 的内部机制」长成「通用私有内存底座」，这和 dma-buf 当年的路径很像——先解决一家的刚需，再抽象成全生态的基础设施。"
    link: "https://lore.kernel.org/linux-mm/<20261106-gmem-alternative-providers-v3-0-8484dde66a7e@google.com>/"
  - type: headline
    title: "deadline 调度器的带宽账本重算：v4 扩到 26 补丁，连 rtmutex 一起修"
    meta: "〔11-07 09:44 北京〕· [PATCH v4 00/26] sched/deadline: bandwidth accounting fixes and selftests（linux-rt-devel，EfficiOS）"
    points:
      - label: 现状
        text: "SCHED_DEADLINE 用 CBS（恒定带宽服务器）给每个任务记带宽账：跑多少、补多少、超了就 throttle。账按 runqueue 和 root domain 记，cpuset 一变就要重建。"
      - label: 痛点
        text: "账本在边界场景出错：任务睡梦中离开调度类带宽不释放、root domain 重建时账对不上、按零 CPU 除——本周早些时候报道过的前一版（21 连修，3 处崩溃级）就是同一批问题。"
      - label: 方案
        text: "v4 扩到 26 补丁：带宽记账挂到任务记录的 root domain 上、参数变更时同步重置 deadline/runtime、重建时从任务清单整体重算，并自带两组 selftests 复现原 bug。"
      - label: 为什么
        text: "在记账层修而不是放宽准入控制——准入放宽只是掩盖错账，重算才对齐「账随任务走」的不变量。"
      - label: 效益
        text: "用 cpuset 动态调整 CPU 集的实时场景（车载、工业控制）不再丢带宽或超卖；配套的 rtmutex PI 修复（waiter 被唤醒后停止空转 owner）同日获 Peter Zijlstra 逐条讨论。"
      - label: 下一步
        text: "自动评审（sashiko）已逐补丁扫过一轮；等调度维护者对 v4 的整体结论，这个系列体量已接近可合入形态。"
    verdict: "同一作者、同一天、调度域两条线（deadline 账 + rtmutex PI）同时推进到深水区，linux-rt-devel 今天 70 多封邮件一半是这事——RT 域近期少有的高密度。"
    link: "https://lore.kernel.org/linux-rt-devel/<20261107014451.1487825-1-mathieu.desnoyers@efficios.com>/"
  - type: divider
    label: "📰 media"
    kind: section
  - type: highlight
    title: "★ 高通 camss 引入 SOF 序号跟踪：帧同步有了统一基准"
    meta: "〔11-07 09:01 北京〕· [PATCH v3 00/11] Add SOF sequence logic"
    points:
      - label: 定位
        text: "media 控制器层，高通相机子系统驱动 camss：多路 CSI 采集时 vb.sequence（缓冲帧序号）此前没有和 SOF（帧起始）事件对齐，丢帧难检测。"
      - label: 做法
        text: "11 补丁 v3：CSID 各代次（gen2/gen3/340/680）开启 RDI SOF 跟踪，vb.sequence 改用 SOF 序号，并在 x1e/x2e 上打开 frame_sync_en；顺带引入流期间的 CPU 延迟 QoS。"
      - label: 效益
        text: "多传感器/多路并发场景帧对得上号，丢帧从「静默」变「可数」；v3 已到按代次逐一开功能的落地阶段。"
    relevance: "做相机链路的都知道 sequence 错乱是排障噩梦——这套 SOF 基准思路对任何多路采集驱动都有参考价值。"
    link: "https://lore.kernel.org/linux-media/<20261107-v4l2-frame-sync-v3-0-e5bf7073a35d@kernel.org>/"
  - type: highlight
    title: "★ videobuf2 给导入的 dma-buf 加 CPU 访问同步"
    meta: "〔11-07 18:47 北京〕· [PATCH v2 0/3] media: synchronize CPU access to imported DMA-BUFs"
    points:
      - label: 定位
        text: "vb2 缓冲层 + dma-buf 接口：相机 zero-copy 管线里，导入的 dma-buf 被 CPU 直接读写时缺 begin/end cpu access 同步，可能和 DMA 并发踩数据。"
      - label: 做法
        text: "3 补丁 v2：videobuf2 新增可选的 DMA-BUF CPU access 路径（opt-in，不影响现有驱动），uvcvideo 与 vivid 率先接入验证。"
      - label: 效益
        text: "导入方 CPU 端处理（软件算法、缩略图、AI 前处理）拿到正确的 cache 同步语义，不再靠运气不出事。"
    relevance: "采集卡/ISP 输出接 CPU 后处理的管线正踩这个坑——opt-in 设计意味着老驱动不强制改，新代码建议直接用。"
    link: "https://lore.kernel.org/linux-media/<20261107104703.44111-1-kmehltretter@gmail.com>/"
  - type: divider
    label: "📰 DRM"
    kind: section
  - type: highlight
    title: "★ DRM core 文件私有数据引入「生命周期参数化」"
    meta: "〔11-07 10:20 北京〕· [PATCH v2 0/7] lifetime-parameterized DRM File private data"
    points:
      - label: 定位
        text: "DRM core 层：驱动的 file private data（每个打开文件的私有结构）释放时机各自为政，use-after-free 风险埋在 release 回调顺序里。"
      - label: 做法
        text: "7 补丁 v2：把私有数据的生命周期做成 core 可声明的参数，由框架按声明保证释放顺序，子驱动不再各自 hack。"
      - label: 效益
        text: "一类反复出现的释放顺序 bug 有了框架级解；新驱动照着声明写即可，少踩一个暗坑。"
    relevance: "写 DRM 驱动时 fpriv 释放顺序是每个新驱动都会踩的坑，值得跟。"
    link: "https://lore.kernel.org/dri-devel/<20261107021427.2105374-1-dakr@kernel.org>/"
  - type: highlight
    title: "★ msm a5xx 修 GPU 卡顿：resume 时重置 GPU"
    meta: "〔11-08 04:26 北京〕· [PATCH v3 0/4] drm/msm/a5xx: Fix GPU stalls on A508, A509 and A512"
    points:
      - label: 定位
        text: "drm/msm 驱动电源管理路径：A508/A509/A512 挂起恢复后 GPU 偶发 stall，devfreq 恢复时机也不对。"
      - label: 做法
        text: "4 补丁 v3：resume 回调里重置 GPU、devfreq 改到各 GPU 自己的 resume 里恢复、GPU 上电期间持有 CPU 延迟 QoS 请求。"
      - label: 效益
        text: "手机/掌机熄屏唤醒后的图形卡顿消失；闲置超时改用下游版本（A508/509/512 专属）。"
    relevance: "「resume 后外设状态不干净」是所有 SoC 驱动的通病，这套「resume 重置 + QoS 持锁」组合拳可直接借鉴。"
    link: "https://lore.kernel.org/dri-devel/<20261107-a5xx-gpu-pm-v3-0-e2480408abea@gmail.com>/"
  - type: divider
    label: "📰 mm"
    kind: section
  - type: highlight
    title: "★ pagecache folio 引用计数设上限"
    meta: "〔11-08 06:24 北京〕· [PATCH v2 0/5] mm: limit pagecache folio refcount"
    points:
      - label: 定位
        text: "mm 页缓存层：folio 引用计数理论上可被无限 pin，溢出后回绕成 0 会被当成空闲页——典型的计数器溢出安全隐患。"
      - label: 做法
        text: "5 补丁 v2：给 pagecache folio 的 refcount 设上限，接近上限时拒绝再加引用。"
      - label: 效益
        text: "把一类「需要天文数字引用才触发」的理论风险在 v2 就收口，稳定性与安全双受益。"
    relevance: "做 dma-buf/pin 大量页路径的驱动（相机长 pipeline 就是）应关注上限值定在哪。"
    link: "https://lore.kernel.org/linux-mm/<20261107-refcount_overflow_stable-v2-0-c38f6809b106@kernel.org>/"
  - type: highlight
    title: "★ arm64 MTE 与 KASAN 解耦：两套内存检测各走各路"
    meta: "〔11-07 23:37 北京〕· [PATCH 00/24] arm64: Decouple MTE code from KASAN support"
    points:
      - label: 定位
        text: "arch/arm64 内存检测层：MTE（硬件内存标记）代码历史上长在 KASAN（软件检测）的编译选项里，想单开 MTE 必须拖着 KASAN。"
      - label: 做法
        text: "24 补丁把 MTE 代码从 KASAN 支持中拆出，编译与初始化路径各自独立。"
      - label: 效益
        text: "线上产品可以只开硬件 MTE 检测而不背 KASAN 的性能开销——内存安全检测向「可上生产」再进一步。"
    relevance: "arm64 平台调内存问题多一个可上线选项；解耦本身也是「选项依赖怎么拆」的范本。"
    link: "https://lore.kernel.org/linux-mm/<20261107-mte-kasan-split-v1-0-d84ea5f30f94@google.com>/"
  - type: divider
    label: "📰 sched"
    kind: section
  - type: highlight
    title: "★ KCOV 学会在调度路径暂停采样"
    meta: "〔11-07 21:17 北京〕· [PATCH v5 0/6] kcov: Keep timer and scheduler noise out of task coverage"
    points:
      - label: 定位
        text: "KCOV（内核覆盖率反馈，fuzzing 的基础设施）：hrtimer 延迟重装与 __schedule/wake_up 路径的采样算进了任务覆盖率，淹没了真正想测的代码。"
      - label: 做法
        text: "6 补丁 v5：新增 kcov_pause 守卫，在 __schedule、try_to_wake_up、wake_up_new_task 与 hrtimer 延迟重装期间暂停采样。"
      - label: 效益
        text: "syzkaller 这类覆盖率引导的 fuzzer 拿到更干净的信号，调度/timer 噪声不再淹没目标路径。"
    relevance: "跑 syzkaller 测自己驱动的，覆盖率位图质量直接受益。"
    link: "https://lore.kernel.org/linux-rt-devel/<20261107131710.89264-1-kmehltretter@gmail.com>/"
  - type: divider
    label: "📰 Rust"
    kind: section
  - type: highlight
    title: "★ nova-core r000：通用固件引导器 + falcon DMA 调整"
    meta: "〔11-07 17:48 北京〕· [PATCH v2 00/12] gpu: nova-core: generic bootloader and falcon DMA changes for r000"
    points:
      - label: 定位
        text: "NVIDIA 开源 Rust GPU 驱动 nova-core 的固件加载层：r000 固件引导此前写死路径，换一代就要改一片。"
      - label: 做法
        text: "12 补丁 v2：引导器抽象成通用流程，falcon（GPU 上的固件处理器）DMA 配置同步调整。"
      - label: 效益
        text: "nova-core 向「支持更多 GPU 代次」铺路；也是 Rust 驱动里「硬件代次差异怎么抽象」的实战样本。"
    relevance: "关注 Rust for Linux 落地节奏的必读——nova 是 Rust 驱动里最接近实用的一个。"
    link: "https://lore.kernel.org/rust-for-linux/<20261107-r000-fw-v2-0-fb37cc5b20cd@nvidia.com>/"
  - type: divider
    label: "📰 fs"
    kind: section
  - type: highlight
    title: "★ netfs 读路径重构：bio_vec 数组链取代 folio_queue"
    meta: "〔11-08 00:08 北京〕· [PATCH v16 00/15] netfs, iov_iter: Use a chain of bio_vec arrays instead of folio_queue"
    points:
      - label: 定位
        text: "网络文件系统读路径底层（netfs 库 + iov_iter）：folio_queue 抽象在大 I/O 下辗转多手，层层搬运。"
      - label: 做法
        text: "15 补丁 v16（David Howells）：改用 bio_vec 数组链承载读数据，iov_iter 配套改造。"
      - label: 效益
        text: "网络读路径少一层抽象，向与块层同一套 bio_vec 语义靠拢；v16 说明维护者在接口形态上磨了很久。"
    relevance: "纯 fs 底层，但「拿块层的成熟抽象替换自造轮子」的思路对所有子系统都成立。"
    link: "https://lore.kernel.org/linux-fsdevel/<20261107160823.1465553-1-dhowells@redhat.com>/"
  - type: more
    title: "更多动态 · 图形与相机"
    items:
      - link: "https://lore.kernel.org/linux-media/<596F6C9E-4A5D-4AE8-8D26-7A7247050D7D@gmail.com>/"
        text: "rockchip JPEG 解码器驱动 v7 讨论继续（栅格格式与对齐细节）"
        time: "11-07 21:39"
      - link: "https://lore.kernel.org/linux-media/<179404774285.169490.9329436104235338936@gmail.com>/"
        text: "Apple FaceTime HD 相机驱动进 staging 的系列收到维护者回复"
        time: "11-07 18:35"
      - link: "https://lore.kernel.org/linux-media/<20261107-0d0c29e10a-media-imx8-isi-1@mail.sdu.edu.cn>/"
        text: "同批脚本修复：imx8-isi 移除路径 pipe 泄漏（coda/mdp3 各一枚同类 UAF/泄漏修复）"
        time: "11-07 14:54"
      - link: "https://lore.kernel.org/dri-devel/<20261106232220.47602-1-robin.clark@oss.qualcomm.com>/"
        text: "drm/msm a8xx GPU 状态抓取支持 v7（15 补丁，崩溃现场取证）"
        time: "11-07 07:22"
      - link: "https://lore.kernel.org/dri-devel/<20261106104735.1651267-1-cunyuan.liu@cixtech.com>/"
        text: "CIX Sky1 SoC 初始 GPU 支持"
        time: "11-07 22:28"
      - link: "https://lore.kernel.org/dri-devel/<20261107-b4-ana38407-v1-0-c8b33147110a@dxdmail.cc>/"
        text: "新面板：Anapass ANA38407 DDIC"
        time: "11-08 03:47"
  - type: more
    title: "更多动态 · 综合"
    items:
      - link: "https://lore.kernel.org/linux-mm/<20261107134953.748622-1-jiangwenxiaomi@gmail.com>/"
        text: "vmalloc 连续内存加速 v12：ioremap/vmalloc/vmap 共用快路径"
        time: "11-07 21:50"
      - link: "https://lore.kernel.org/linux-mm/<20261107-bug-mm-ksm-smart-scan-align-skips-v3-0-16d5ce8b5fd6@gmail.com>/"
        text: "KSM smart scan v3：修对齐跳过导致重复页漏扫"
        time: "11-08 00:57"
      - link: "https://lore.kernel.org/lkml/<20261107224733.1104094-2-Jeremy.Jean@oss.cyber.gouv.fr>/"
        text: "TCP 修复：不支持的认证选项可绕过认证（法国网安部门 oss.cyber.gouv.fr 提交）"
        time: "11-08 06:49"
      - link: "https://lore.kernel.org/linux-security-module/<20261107194909.1061154-2-Jeremy.Jean@oss.cyber.gouv.fr>/"
        text: "EVM 修复受保护 xattr 读取的 TOCTOU 堆越界"
        time: "11-08 03:49"
      - link: "https://lore.kernel.org/linux-security-module/<20261107195605.3929659-1-jarkko@kernel.org>/"
        text: "KEYS：assoc_array 换成 rhashtable（v6，密钥子系统底层换数据结构）"
        time: "11-08 03:56"
      - link: "https://lore.kernel.org/netdev/<20261107125723.33547-1-yanhaishuang@cmss.chinamobile.com>/"
        text: "virtio_net：AF_XDP zero-copy 在 arm64 与挂起路径的两处修复"
        time: "11-07 12:58"
      - link: "https://lore.kernel.org/linux-pci/<20261107-shutdown-v8-0-bf607c6429b0@oss.qualcomm.com>/"
        text: "PCI qcom：实现 shutdown() 避免重启时 SMMU/NoC 报错（v8）"
        time: "11-07 09:45"
      - link: "https://lore.kernel.org/linux-block/<20261107064629.4093489-1-yangerkun@huawei.com>/"
        text: "nbd RFC：允许 genetlink 操作并行（5 补丁）"
        time: "11-07 14:54"
  - type: divider
    label: "📌 机制雷达：4 条跨域大改动"
    kind: primary
  - type: toc
    items:
      - label: "dma-buf 映射类型"
        text: "导出方在 pin/map 时自选映射类型（v2，23 补丁，NVIDIA）——异构内存（显存/CXL）映射语义松动，今日讨论继续 · <a href=\"https://lore.kernel.org/linux-media/<au7mBMbRC8q6NILj@gmail.com>/\">讨论</a>"
      - label: "RV 运行时验证"
        text: "RV 子系统盯上 IRQ 上下文切换：新增 IRQ 边界 tracepoint + 两个监控器 + KUnit 覆盖（RFC v2，9 补丁）——把「中断里调度所有权」变成可验证模型 · <a href=\"https://lore.kernel.org/linux-rt-devel/<20261107171252.25090-1-kmehltretter@gmail.com>/\">原文</a>"
      - label: "kconfig-checker"
        text: "新工具：kconfig 引入 checkconfig 目标与 PREEMPT_RT 配置规则，配置错误在构建期就被拦，自动评审已逐条扫过 · <a href=\"https://lore.kernel.org/linux-rt-devel/<sashiko-outbox-202757@kernel.org>/\">讨论</a>"
      - label: "KEYS 换数据结构"
        text: "密钥子系统底层 assoc_array → rhashtable（v6），配套 GC 清理系列 v4 同日推进——安全域少有的机制级重构 · <a href=\"https://lore.kernel.org/linux-security-module/<20261107195605.3929659-1-jarkko@kernel.org>/\">原文</a>"
  - type: divider
    label: "📖 本期概念速查"
    kind: primary
  - type: toc
    items:
      - label: "guest_memfd"
        text: "KVM 的客户机内存文件机制：私有内存以 fd 分配、不进宿主机用户态映射，机密计算的内存底座"
      - label: "CBS 带宽核算"
        text: "SCHED_DEADLINE 的恒定带宽服务器算法：按 period/runtime 记账，超支就 throttle，账记错整个实时性崩"
      - label: "rtmutex PI"
        text: "实时互斥锁的优先级继承：低优先级持锁者临时借用等待者优先级，防优先级反转"
      - label: "dma-buf CPU 访问同步"
        text: "CPU 读写 dma-buf 前后必须 begin/end cpu access，让 cache 与 DMA 一致性有明确边界"
      - label: "folio 引用计数"
        text: "folio（成组页）的被引用次数；溢出回绕会被误判为空闲页，属计数器安全问题"
      - label: "RV 运行时验证"
        text: "Runtime Verification：把系统行为建成自动机模型，运行时比对实际 trace 是否违反规范"
  - type: closing
    tagline: "如果对你有用，点个赞，或转给需要的朋友。"
    source: "数据来源：lore.kernel.org（全内核 13 列表）· 数据截至 11-08 06:48 北京"
---
