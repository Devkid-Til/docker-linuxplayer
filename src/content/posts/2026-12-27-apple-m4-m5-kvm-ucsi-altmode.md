---
title: "苹果 M4 Pro/M4 Max/M5/M6 上 KVM 要成了：arm64 虚拟化版图扩到 Apple Silicon；USB-C altmode 35 贴把 DP 交替模式收进高通 UCSI"
date: "2026-12-27"
desc: "12-27 雷达：Apple M4/M5/M6 KVM RFT 上路，Asahi 之外的虚拟化通道打开；高通 35 贴把 USB-C DisplayPort altmode 合并进 UCSI GLINK 主驱动；v7.5 合并窗尾声。"
column: "daily"
tags: ["arch", "driver-core", "media", "DRM", "mm", "block", "net", "fs", "Rust", "PCI"]
blocks:
  - type: hook
    text: >-
      今天值得花 3 分钟看两件事：<strong>苹果 M4 Pro/M4 Max/M5/M6 的 KVM 支持 RFT 上路</strong>——ARM64
      虚拟化版图扩到 Apple Silicon，Linux 虚拟机在 Mac 上跑的最后一公里；以及 <strong>高通 35 贴把
      USB-C DisplayPort altmode 合并进 UCSI GLINK 主驱动</strong>—— DP 交替模式从独立驱动收进
      typec 核心。

  - type: image
    src: "http://kernelplayer.oss-cn-beijing.aliyuncs.com/kernel-blog/2026-12-27/cover.png"
    alt: "封面 · 12月27日 · Apple M4/M5/M6 KVM 上路与 USB-C altmode 35 贴"

  - type: divider
    label: "📊 板块活跃度"
    kind: section
  - type: image
    src: "http://kernelplayer.oss-cn-beijing.aliyuncs.com/kernel-blog/2026-12-27/board-heat.png"
    alt: "板块活跃度条形图 · 12-27 近 24h"
  - type: paragraph
    text: >-
      近 24h 各板块真实计数：lkml 297 · netdev 156 · dri-devel 99 · linux-media 48 · linux-mm 27 ·
      linux-block 26 · linux-fsdevel 24 · virtio-dev 20 · linux-pci 18 · linux-arch 7 ·
      rust-for-linux 6 · linux-rt-devel 6 · linux-security-module 4（合计 738）。
      <strong>合并窗尾声，流量以 lkml/netdev/DRM 为主力</strong>——lkml 接收各子系统散落补丁，
      virtio-dev 仍走低频兜底。

  - type: divider
    label: "🎬 今日导读"
    kind: primary
  - type: toc
    items:
      - label: 头条
        text: Apple M4 Pro/M4 Max/M5/M6 KVM RFT——arm64 虚拟化版图扩到 Apple Silicon
      - label: 头条
        text: USB-C altmode 35 贴 v2——DP 交替模式收进高通 UCSI GLINK 主驱动
      - label: 板块
        text: V4L2 mode-list sensor helper 框架上路、SK Hynix Hi-1337 传感器驱动进场
      - label: 板块
        text: msm/dp 三系列同日迭代（HPD/链路训练/非 aux-bus eDP）、amd VRR flip 恢复节流
      - label: 板块
        text: binfmt_elf 批量 argv、readahead 初始窗用大 folio、GPU 池页计入 MemAvailable
      - label: 板块
        text: aoe 两贴内存破坏、null_blk 写绕过缓存、blk-mq 空 cpumask 派 kworker 到管家 CPU
      - label: 机制
        text: KVM nVMX 嵌套 VM-Enter 客户态检查 v4、objtool/klp arm64 ftrace 调用点 v3
      - label: 速查
        text: KVM/arm64、UCSI GLINK、altmode、v4l2-ml-sensor、MemAvailable、blk-mq housekeeping

  - type: divider
    label: "💡 今日头条"
    kind: primary

  - type: headline
    title: "Apple M4 Pro/M4 Max/M5/M6 上 KVM 要成了：ARM64 虚拟化版图扩到 Apple Silicon"
    meta: "〔12-27 01:54 北京〕· [PATCH RFT 0/2] arm64: KVM support for Apple M4 Pro, M4 Max and M5 · Aryan Sinha"
    points:
      - label: 现状
        text: Apple Silicon（M1 起）上跑 Linux 虚拟机的路线，主线一直靠 Asahi Linux 的下游补丁——上游 KVM/arm64 没有 Apple CPU 的 part number，hypervisor 代码路径走不到这些芯片。
      - label: 痛点
        text: 每次 Apple 发新 M 系列，KVM 都要等社区逆向后逐个把 part number 与对应 workaround 加进 ARM64 CPU 表，用户拿新硬件跑虚拟化要等一两个版本。
      - label: 方案
        text: 两贴 RFT：1/2 把 Apple M4 Pro、M4 Max、M5 的 CPU part number 加进 ARM64 内核；2/2 接进 KVM 的 CPU 支持列表。同日另一贴 RFT 跟进把 M5 Max 和 M6 也补上。
      - label: 为什么
        text: 选在 KVM/arm64 通用框架里加 part number，而不是像 Asahi 那样做 SoC 级 workaround——Apple M 系列的虚拟化扩展足够接近 ARM 标准，不需要单独驱动，直接注册到既有 CPU 表即可。
      - label: 效益
        text: 装新 Mac 的用户在 Linux 下能直接跑 KVM 虚拟机，开发机/CI 场景的 ARM 主机选择面扩大；Asahi 下游可以少维护一批补丁。
      - label: 下一步
        text: RFT（Request For Test）阶段意味着作者手里没有全部硬件，等社区在 M4 Pro/Max/M5 上实测确认；之后还要走 kvmarm 维护者评审。
    verdict: Apple Silicon 在主线 Linux 上的虚拟化能力正在一芯片一芯片地补全——这个节奏本身就值得记录。
    link: "https://lore.kernel.org/lkml/<cover.1798307360.git.sinha.aryan03@gmail.com>/"

  - type: headline
    title: "USB-C altmode 35 贴 v2：DisplayPort 交替模式从独立驱动收进高通 UCSI GLINK"
    meta: "〔12-26 21:44 北京〕· [PATCH v2 00/35] usb: typec: ucsi: glink: merge in altmode support · Qualcomm"
    points:
      - label: 现状
        text: USB-C 接口跑 DisplayPort 视频，需要协议栈走「altmode」（交替模式）协商：先确认对端支持 DP、再切引脚、再点 HPD。高通平台的 altmode 一直由独立的 pmic_glink_altmode 驱动处理。
      - label: 痛点
        text: 独立驱动意味着 typec 核心（UCSI/GLINK）和 altmode 引擎是两套状态机——PPM（Platform Policy Manager，固件侧的 USB-C 策略管理器）切了模式，Linux 侧要靠事件对齐，retimer、线材 VDO、USB4 进入/退出全在两个驱动里各自处理一遍。
      - label: 方案
        text: 高通 35 贴 v2：前半段修 typec 核心与 DP/TBT altmode 的状态细节（1-5/35）、处理 mux 的音频/调试配件模式（6-11/35）、让 chrome/platform 走新的 typec_enter_usb()（12-26/35）；后半段把 GLINK 的 altmode 真正并进 UCSI（13-21/35）、加 USB4 partner flag 与 cable 重读（22-30/35）、给 UCSI 加注册回调与 quirk（31-32/35）、简化通知（33/35）、并入 pmic_glink_altmode（34/35）、删掉独立驱动（35/35）。
      - label: 为什么
        text: 「合并进主驱动」而不是「再加一个适配层」——UCSI 已经是固件抽象层，altmode 是它的天然职责；独立驱动是历史遗留（早期 GLINK 不支持），现在把边界划回正确位置。
      - label: 效益
        text: 高通 X Elite/8 Gen 平台的 USB-C 接 DP 显示器、走雷雳/USB4 底座，行为从此只有一份状态机可依赖；retimer 与线材兼容性的修复路径缩短。
      - label: 下一步
        text: v2 已是第二轮迭代，规模 35 贴跨 usb/typec/platform/soc 四个子系统，合并要靠 usb 与 qcom 两边维护者协同，预计要再过一两轮评审。
    verdict: USB-C altmode 是「协议简单、状态机最难」的典型——高通这次把状态机从两份并成一份，方向是对的，工程量也配得上 35 贴。
    link: "https://lore.kernel.org/lkml/<20261226-ucsi-glink-altmode-v2-0-1f61ceb72f8f@oss.qualcomm.com>/"

  - type: divider
    label: "📰 media"
    kind: section

  - type: highlight
    title: "★ V4L2 加 mode-list sensor helper：传感器驱动样板代码再下沉"
    meta: "〔12-26 19:41 北京〕· [PATCH 0/5] v4l2: Add v4l2 mode-list sensor helper/framework · Qualcomm"
    points:
      - label: 定位
        text: V4L2 传感器驱动框架——现代 image sensor 驱动里「支持哪些 mode、每个 mode 的寄存器表、flip/selection 怎么算」的样板代码占到一半以上，各家各写一遍。
      - label: 做法
        text: 5 贴系列：核心 helper 落地 mode-list 抽象（1-2/5）、加 flip 支持（3/5）、加 get_selection 支持（4/5）、ov2740 首个落地转换（5/5）。
      - label: 效益
        text: 新传感器驱动从「抄 ov5670 改一改」变成「声明 mode 表 + 注册 helper」，作者的精力能聚焦到真正硬件差异。
    relevance: "和你相关：写 sensor 驱动的人直接相关——这就是相机 sensor 驱动未来几年的标准写法，第一批 helper 用户里有 ov2740。"
    link: "https://lore.kernel.org/linux-media/<20261226114140.45586-1-johannes.goede@oss.qualcomm.com>/"

  - type: highlight
    title: "★ SK Hynix Hi-1337 传感器驱动进场，DT binding 与驱动同系列"
    meta: "〔12-26 18:39 北京〕· [PATCH 0/2] media: i2c: Add SK Hynix Hi-1337 image sensor driver"
    points:
      - label: 定位
        text: 新传感器支持——SK Hynix Hi-1337，图像传感器厂商里 SK Hynix 在主线相对少见。
      - label: 做法
        text: 两贴系列：DT binding（1/2）+ 驱动本体（2/2），当日已收到多轮评审回复。
      - label: 效益
        text: 移动设备相机选型多一个上游可用选项；与昨日进场的 HM2051/OV08A10 一起，新传感器进主线的节奏在加快。
    relevance: "和你相关：做 sensor bringup 的值得跟一下 Hi-1337 与 v4l2-ml-sensor helper 是不是用同一套写法——这决定 helper 框架的推广速度。"
    link: "https://lore.kernel.org/linux-media/<20261226-hi1337-v1-0-0304832682ab@dxdmail.cc>/"

  - type: divider
    label: "📰 DRM"
    kind: section

  - type: highlight
    title: "★ msm/dp 三系列同日迭代：HPD 状态跟踪、链路训练、非 aux-bus eDP"
    meta: "〔12-26 07:29 北京〕· [PATCH v4 0/6] drm/msm/dp: fix HPD state tracking, PHY lifecycle, and external/IRQ HPD（等三系列）"
    points:
      - label: 定位
        text: Qualcomm Snapdragon 显示 DP 控制器——HPD（热插拔检测）状态机在 v3 系列里被多个 bug 缠上：PHY 生命周期、外部 HPD 与 IRQ HPD 的边界、链路训练死锁。
      - label: 做法
        text: 三系列同日迭代：v4 6 贴修 HPD 状态跟踪与 PHY 生命周期；v4 5 贴修 link training 与 HPD IRQ 死锁；另起两贴支持非 aux-bus 的 eDP 面板/桥。
      - label: 效益
        text: msm/dp 在高端 Android/ARM 笔记本上是主流 DP 控制器，这三组修复落地后 eDP 面板兼容面与 HPD 稳定性会明显改观。
    relevance: "和你相关：做 display 链路的，HPD 状态机是 DP 控制器最难调的部分——这三个系列的 fix pattern 值得对照自查。"
    link: "https://lore.kernel.org/dri-devel/<20261225232936.23323-1-gianfranco.mariotti94@gmail.com>/"

  - type: highlight
    title: "★ amd/display VRR 下恢复 flip 节流，允许 flip 提前结束 BTR 帧"
    meta: "〔12-27 01:04 北京〕· [PATCH 0/2] drm/amd/display: Flips that wait for the longest frame with VRR"
    points:
      - label: 定位
        text: AMD GPU DCN 显示核心的 VRR（可变刷新率）路径——开了 VRR 后 flip（帧提交）节流被关掉，帧率会被推到面板最大值，引起功耗与抖动的副作用。
      - label: 做法
        text: 两贴：1/2 在 VRR 开启时恢复 flip 节流；2/2 允许一次 flip 提前结束 BTR（Below-The-Range，低于 VRR 下限的帧）帧，把 flip 时机拿回到合理范围。
      - label: 效益
        text: 游戏/视频场景的功耗与帧 pacing 同时改善；为后续 DCN VRR 行为统一做准备。
    relevance: "和你相关：跟踪 DRM 显示栈演进的人，这条反映 VRR 在 mainline 的真实形态——不是开了就完，帧调度仍要显式管理。"
    link: "https://lore.kernel.org/dri-devel/<20261226-amdgpu-vrr-flips-v1-0-7e801f9b0810@gmail.com>/"

  - type: divider
    label: "📰 mm"
    kind: section

  - type: highlight
    title: "★ binfmt_elf：x86-64 原生路径批量读 argv，减少 per-byte 用户拷贝"
    meta: "〔12-27 02:47 北京〕· [PATCH] binfmt_elf: Batch argv accesses on native x86-64"
    points:
      - label: 定位
        text: ELF 加载器——创建进程时内核要把 argv 字符串从用户态拷到内核栈，传统实现是 per-byte 访问（get_user() 逐字节）。
      - label: 做法
        text: 单贴在 x86-64 原生路径上把 argv 读取改成批量拷贝，绕开 per-byte get_user 的开销。
      - label: 效益
        text: shell 脚本/构建系统大量 fork+exec 场景微幅受益；本质是 hot path 上一个老开销的清理。
    relevance: "和你相关：关注进程创建路径性能的，这是 binfmt_elf 近年来少有的微优化。"
    link: "https://lore.kernel.org/linux-mm/<20261226184613.441731-1-nenkov2004@gmail.com>/"

  - type: highlight
    title: "★ readahead 初始窗口改用大 folio，与昨日大 folio 热潮呼应"
    meta: "〔12-26 12:28 北京〕· [RFC PATCH v1 0/2] mm/readahead: use large folios for initial windows"
    points:
      - label: 定位
        text: 页缓存预读路径——readahead 给「刚打开的文件」建初始预读窗口，传统用 4K folio，IO 请求碎、初始化开销高。
      - label: 做法
        text: RFC 两贴：让初始 readahead 窗口直接使用大 folio，与近一周 blk-mm 大 folio 的推进方向一致。
      - label: 效益
        text: 大文件首读（冷启动）IO 效率提高，与 folio 化整体演进保持同步。
    relevance: "和你相关：做存储或关注 IO 路径的，readahead 大 folio 化是 folio 转换浪潮的下一站。"
    link: "https://lore.kernel.org/linux-mm/<20261226042743.1976694-1-chizhiling@163.com>/"

  - type: highlight
    title: "★ GPU 池页计入 MemAvailable：给 OOM 决策多一只眼睛"
    meta: "〔12-26 12:34 北京〕· [RFC PATCH] mm: include shrinkable GPU pool pages in MemAvailable"
    points:
      - label: 定位
        text: MemAvailable 是 OOM 决策与容器内存压力估算的关键指标，但 GPU 驱动内部的 shrinkable 池页（可被回收的显存镜像）此前不在口径里。
      - label: 做法
        text: RFC 提议把可收缩的 GPU 池页计入 MemAvailable，让内核在评估「还能不能分配」时看见这部分可用资源。
      - label: 效益
        text: 跑 GPU 工作负载的机器在内存紧张时不易被误判为「即将 OOM」，避免不必要的进程被杀。
    relevance: "和你相关：跑 GPU 推理/训练、或对 OOM 决策准确性敏感的场景（如 K8s 节点压力估算）值得跟踪。"
    link: "https://lore.kernel.org/linux-mm/<110961a5-bc9e-4be2-bed2-10c3d8895a23@app.fastmail.com>/"

  - type: highlight
    title: "★ RWF_WRITEBACK：让 page cache 提前回写但不被逐出"
    meta: "〔12-26 10:32 北京〕· [RFC PATCH] fs: add RWF_WRITEBACK for early writeback without eviction"
    points:
      - label: 定位
        text: read/write 标志位族（RWF_*）——目前用户写完数据后要么 fsync（同步等落盘）、要么让 pdflush 后台惰性回写；想让数据「尽快开始写回但页仍留在 cache」没有对应原语。
      - label: 做法
        text: RFC 提出新 RWF_WRITEBACK 标志：write() 触发该 folio 的早期回写，但保留在 page cache 中供后续读复用。
      - label: 效益
        text: 日志型/流式写入场景（数据库 WAL、消息队列）能压低 fsync 的尾延迟尖峰。
    relevance: "和你相关：做存储栈或写密集应用的，这个新 flag 一旦落地，会成为「不 fsync 也要低延迟」的新选择。"
    link: "https://lore.kernel.org/linux-mm/<20261226023008.542985-1-farukozderim@gmail.com>/"

  - type: divider
    label: "📰 block"
    kind: section

  - type: highlight
    title: "★ aoe 驱动两贴修内存破坏：ATA over Ethernet 老协议的新伤"
    meta: "〔12-27 06:22 北京〕· [PATCH v2 0/2] aoe: two fixes for memory corruption"
    points:
      - label: 定位
        text: aoe（ATA over Ethernet，数据中心早期 SAN 协议）驱动——v2 迭代，两贴分别修内存破坏路径。
      - label: 做法
        text: 同日先发 v1 再补 v2，说明作者在跑测试时还在持续暴露问题。
      - label: 效益
        text: 老协议驱动在主线里被持续关注，数据中心还在用 AoE 的环境可松一口气。
    relevance: "和你相关：跑老旧存储协议的环境值得关注——aoe 在主线里仍有维护，但迭代节奏明显放缓。"
    link: "https://lore.kernel.org/linux-block/<20261226222223.1613814-1-qwe.aldo@gmail.com>/"

  - type: highlight
    title: "★ null_blk：overwrite 不再绕过写缓存"
    meta: "〔12-27 05:59 北京〕· [PATCH] null_blk: don't let overwrites bypass the write cache"
    points:
      - label: 定位
        text: null_blk（内核虚拟块设备，基准测试与功能验证常用）——overwrite 路径此前直接跳过写缓存语义，与真实设备行为不一致。
      - label: 做法
        text: 单贴修复，让 overwrite 也走写缓存路径。
      - label: 效益
        text: 用 null_blk 做基准/验证的用户拿到的行为更接近真实 SSD；昨日 null_blk 报未写块的 SEEK_DATA 修复与这条是一组。
    relevance: "和你相关：用 null_blk 做存储栈验证的，这个改动会让你的测试结果更贴近真实硬件。"
    link: "https://lore.kernel.org/linux-block/<20261226215828.2573356-1-mc@raidlab.org>/"

  - type: highlight
    title: "★ blk-mq：hctx cpumask 为空时把 kworker 派到 housekeeping CPU"
    meta: "〔12-27 01:27 北京〕· [PATCH v6] blk-mq: dispatch kworker to housekeeping CPU when hctx cpumask is empty"
    points:
      - label: 定位
        text: blk-mq（多队列块层）——硬件队列（hctx）与 CPU 亲和性的绑定，某些隔离场景下 hctx 的 cpumask 可能为空。
      - label: 做法
        text: v6 六轮迭代：cpumask 为空时把 kworker 派到 housekeeping CPU（不受隔离影响、留给内核自身用的 CPU），当日收到 Jens Axboe 评审。
      - label: 效益
        text: CPU 隔离（isolcpus/nohz_full）环境下块 IO 不再因 kworker 无处调度而停滞。
    relevance: "和你相关：跑低延迟/实时系统、做 CPU 隔离的，blk-mq 这一处边界条件需要知道。"
    link: "https://lore.kernel.org/linux-block/<20261226172701.1185552-1-atomlin@atomlin.com>/"

  - type: divider
    label: "📰 net"
    kind: section

  - type: highlight
    title: "★ hinic3：修关闭路径资源泄漏与 port 状态锁"
    meta: "〔12-26 18:16 北京〕· [PATCH net-next v02 0/3] net: hinic3: Fix resource leak on close and port state locking · Huawei"
    points:
      - label: 定位
        text: 华为海思 hinic3 网卡驱动——关闭路径上 vport 资源泄漏与 port_state_mutex 缺失。
      - label: 做法
        text: 三贴：close 时释放残留资源、用 port_state_mutex 保护 vport 上下线、修 txrxqs 分配失败的消息。
      - label: 效益
        text: hinic3 是华为高端智能网卡（200G/400G），资源泄漏与状态竞争是长跑场景稳定性问题。
    relevance: "和你相关：跑华为智能网卡的，这是 close/open 反复场景的稳定性修复。"
    link: "https://lore.kernel.org/netdev/<cover.1798280541.git.gongfan1@huawei.com>/"

  - type: highlight
    title: "★ bpf sockmap：迭代器不再重复返回桶内元素"
    meta: "〔12-26 22:34 北京〕· [PATCH bpf 0/2] bpf, sockmap: Don't repeat elements in the sockhash iterator"
    points:
      - label: 定位
        text: BPF sockmap/sockhash 迭代器——resume 到桶内某位置时会重复返回已访问元素。
      - label: 做法
        text: 两贴：1/2 修迭代器在桶内恢复时的偏移计算；2/2 自测覆盖。
      - label: 效益
        text: 依赖 sockmap 遍历的工具（观测、负载均衡）结果不再重复，迭代语义与文档一致。
    relevance: "和你相关：用 sockmap/sockhash 做负载均衡或观测的，这个迭代器 bug 直接影响遍历正确性。"
    link: "https://lore.kernel.org/netdev/<20261226143342.277184-1-aaron.ilift@gmail.com>/"

  - type: highlight
    title: "★ vxcan 跨网络命名空间路由修复：CAN 网关 v4 三贴"
    meta: "〔12-27 05:35 北京〕· [PATCH can v4 0/3] can: vxcan: fix can-gw routing across network namespaces"
    points:
      - label: 定位
        text: vxcan（虚拟 CAN 接口对，容器/虚拟化里的 CAN 通信）+ can-gw（CAN 网关）跨 namespace 路由——can_iif 与 hop counter 的处理在多 namespace 场景出错。
      - label: 做法
        text: v4 三贴：跨 namespace 才设 can_iif 并复位 hop counter；补 selftests 覆盖。
      - label: 效益
        text: 容器化的车载/工控 CAN 通信在跨 namespace 路由时不再丢包/环回。
    relevance: "和你相关：做车载 CAN 或工控 CAN 容器化的，这条是边缘但真实的 fix。"
    link: "https://lore.kernel.org/netdev/<20261226213526.238269-1-benjamin.aregger@kognetwork.ch>/"

  - type: divider
    label: "📰 fs"
    kind: section

  - type: highlight
    title: "★ virtiofs：每个请求方向用一条 scatterlist"
    meta: "〔12-27 02:49 北京〕· [PATCH] virtiofs: Use one scatterlist per request direction"
    points:
      - label: 定位
        text: virtiofs（虚拟化场景主机与 guest 共享文件系统）——FUSE 请求的 in/out 此前共用 scatterlist，方向边界靠偏移算。
      - label: 做法
        text: 单贴改成每个方向一条 scatterlist，结构边界与 IO 方向一致。
      - label: 效益
        text: virtiofs 代码路径更直观，为后续多 queue / 异步扩展铺垫。
    relevance: "和你相关：做虚拟化文件系统的，这是 virtiofs 内部清理，但指向更明确的 in/out 边界。"
    link: "https://lore.kernel.org/linux-fsdevel/<20261226184906.441754-1-nenkov2004@gmail.com>/"

  - type: highlight
    title: "★ fs：open() 截断前先 break leases"
    meta: "〔12-26 16:52 北京〕· [PATCH] fs: break leases before truncating files on open"
    points:
      - label: 定位
        text: 文件 lease（文件锁的一种，NFS/SMB 客户端用来缓存文件状态）——O_TRUNC 打开时如果先截断再 break lease，持有 lease 的客户端会看到不一致的中间状态。
      - label: 做法
        text: 单贴把 break lease 挪到 truncate 之前，保证 lease 持有者先被通知、再发生截断。
      - label: 效益
        text: NFS/SMB 客户端看到的文件状态一致性提高，避免 lease 回调拿到旧 i_size。
    relevance: "和你相关：跑 NFS/SMB 服务、关注并发文件一致性的，这条是边角但语义重要的修复。"
    link: "https://lore.kernel.org/linux-fsdevel/<20261226085211.2926933-1-yifeichu24@gmail.com>/"

  - type: divider
    label: "📰 Rust"
    kind: section

  - type: highlight
    title: "★ rust: drm: gem 拒绝非对齐对象尺寸"
    meta: "〔12-27 04:36 北京〕· [PATCH] rust: drm: gem: reject unaligned object sizes"
    points:
      - label: 定位
        text: Rust DRM GEM（GPU 显存对象）绑定——创建 GEM 对象时如果尺寸未按页对齐，某些驱动路径会产生隐性问题。
      - label: 做法
        text: 单贴在 Rust 绑定侧直接拒绝非对齐尺寸，把校验前移到类型边界。
      - label: 效益
        text: Rust 侧类型系统替 C 侧防御——错误用法在编译期/构造期就报错。
    relevance: "和你相关：跟踪 Rust for Linux 落地的，这是「用类型系统强制约束」的典型例子。"
    link: "https://lore.kernel.org/rust-for-linux/<20261226203535.2443017-1-georgeandrout13@gmail.com>/"

  - type: highlight
    title: "★ rust: device 修父设备生命周期假设"
    meta: "〔12-27 02:05 北京〕· [PATCH] rust: device: fix parent device lifetime assumption"
    points:
      - label: 定位
        text: Rust device 抽象——子设备对父设备引用的生命周期此前被假设为「永不失效」，与 C 侧实际行为不符。
      - label: 做法
        text: 单贴修引用生命周期，让 Rust 类型如实反映 C 侧的引用计数规则。
      - label: 效益
        text: Rust 驱动作者拿到的类型承诺与实际行为一致，避免 unsafe 假设。
    relevance: "和你相关：写 Rust 驱动的，这是「Rust 类型如实反映 C 语义」的又一例修正。"
    link: "https://lore.kernel.org/rust-for-linux/<20261226180315.879739-1-georgeandrout13@gmail.com>/"

  - type: divider
    label: "📰 driver-core"
    kind: section

  - type: highlight
    title: "★ driver core：加 device_shutdown 跟踪点 v3"
    meta: "〔12-26 20:18 北京〕· [PATCH v3] driver core: add device_shutdown tracepoints · Samsung"
    points:
      - label: 定位
        text: driver core 设备关闭路径——shutdown 时各驱动按 bus 顺序调 device_shutdown，出了问题（hang、超时）缺乏现成观测手段。
      - label: 做法
        text: v3 单贴：在 device_shutdown 进入/退出加 tracepoint，可配合 ftrace/perf 跟踪关机路径。
      - label: 效益
        text: 调试「关机慢/关机 hang」类问题第一次有了现成工具，不用给驱动手动加打印。
    relevance: "和你相关：调过 shutdown 路径问题的人会立刻用到——关机 hang 是嵌入式与服务器共同的痛点。"
    link: "https://lore.kernel.org/lkml/<20261226121806.2713670-1-sangmoon.kim@samsung.com>/"

  - type: divider
    label: "📌 机制雷达：3 条跨域大改动"
    kind: primary
  - type: toc
    items:
      - label: KVM nVMX 嵌套 VM-Enter 客户态检查 v4
        text: 嵌套虚拟化安全：VM-Enter 时补全 guest-state 检查，堵嵌套 hypervisor 的边角 · <a href="https://lore.kernel.org/lkml/<20261226164000.766825-1-youzih27@gmail.com>/">原文</a>
      - label: objtool/klp arm64 ftrace 调用点 v3
        text: arm64 动态打补丁基础设施：objtool 帮 livepatch 找 ftrace 调用点 · <a href="https://lore.kernel.org/lkml/<20261226115523.224712-1-dongtai.guo@linux.dev>/">原文</a>
      - label: PCI brcmstb 让 BCM4908 上 DMA/MSI 可用
        text: 老平台补新能力：BCM4908 SoC 的 PCIe 控制器 DMA 与 MSI 中断首次可用 · <a href="https://lore.kernel.org/linux-pci/<20261226003226.2560732-1-kudzo51@gmail.com>/">原文</a>

  - type: more
    title: 更多动态
    items:
      - text: "dma-buf/sw_sync：signal timeline 时用 dma_fence_get_rcu"
        time: "12-26 07:00"
        link: "https://lore.kernel.org/dri-devel/<20261225230005.13541-1-muniquefeitoz4@gmail.com>/"
      - text: "drm/panfrost：hw_features 之后再初始化一致性特性"
        time: "12-26 16:28"
        link: "https://lore.kernel.org/dri-devel/<20261226082828.74531-1-iasnezhkov@gmail.com>/"
      - text: "drm/etnaviv：拒绝 native GEM 对象的 copy-on-write 映射"
        time: "12-26 15:11"
        link: "https://lore.kernel.org/dri-devel/<20261226-etnaviv-cow-v1-1-0d4474ddeeb0@gmail.com>/"
      - text: "drm/fb-helper：restore/pan 全过程保持 blanked 输出关闭 v7"
        time: "12-26 19:16"
        link: "https://lore.kernel.org/dri-devel/<cover.1798282399.git.j@gnu.org>/"
      - text: "drm/vkms：加 packed RGB 格式转换的 KUnit 测试 v3"
        time: "12-26 07:17"
        link: "https://lore.kernel.org/dri-devel/<20261225-rgb565-test-v3-0-9415d61c3173@gmail.com>/"
      - text: "drm/panel: st7703 新增 Aislpc R36Max 面板"
        time: "12-27 01:33"
        link: "https://lore.kernel.org/dri-devel/<20261226-r36max-st7703-v1-0-cf923fe4b369@gaarai.com>/"
      - text: "drm/msm/mdss：按 DT 描述重置所有 block 复位 v9"
        time: "12-26 11:20"
        link: "https://lore.kernel.org/dri-devel/<20261226032022.2058653-1-xiaqinghuan@mail.ustc.edu.cn>/"
      - text: "Landlock 网络权限与 cgroup sock_addr BPF 重写讨论"
        time: "12-26 11:30"
        link: "https://lore.kernel.org/linux-security-module/<CALgo1C8EVgicLX8asW3D44carsBQencDMJ1vsgmK6qcLJuJuhQ@mail.gmail.com>/"

  - type: divider
    label: "📖 本期概念速查"
    kind: primary
  - type: toc
    items:
      - label: KVM/arm64
        text: ARM64 上的内核虚拟机——在 ARM 主机上跑 Linux 虚拟机的标准方式。本期扩展到 Apple M4 Pro/Max/M5/M6。
      - label: UCSI GLINK
        text: 高通平台上 UCSI（USB Type-C 系统接口）通过 GLINK 总线传到 Linux 的通道——USB-C 策略由固件 PPM 管，Linux 走 UCSI 收事件。
      - label: altmode
        text: USB-C 交替模式：同一条 USB-C 线可以承载 DisplayPort/Thunderbolt/HDMI 等非 USB 信号，由协议栈协商切换。
      - label: v4l2-ml-sensor
        text: V4L2 的 mode-list 传感器 helper——把「支持哪些 mode + 每个 mode 的寄存器表」抽象成数据驱动，新传感器驱动只需声明表。
      - label: MemAvailable
        text: 内核估算「实际可分配内存」的指标，OOM 决策、K8s 节点压力、容器限额都看它。本期 RFC 提议把 GPU 可收缩池页计入。
      - label: housekeeping CPU
        text: 在 CPU 隔离（isolcpus/nohz_full）场景下，留给内核自身用的非隔离 CPU——内核线程/工作队列的兜底去处。
      - label: RWF_WRITEBACK
        text: 本期 RFC 提议的新 write() 标志：让 page cache 提前回写但不逐出，目标是压低 fsync 尾延迟。

  - type: closing
    tagline: 如果对你有用，点个赞，或转给需要的朋友。
    source: 数据来源：lore.kernel.org（全内核 13 列表）· 数据截至 12-27 08:00 北京时间
---
