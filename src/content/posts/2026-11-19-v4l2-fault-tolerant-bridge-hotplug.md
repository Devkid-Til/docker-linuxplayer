---
title: "采集链和显示链，同一天学会「设备会来也会走」"
date: "2026-11-19"
desc: "V4L2 容错让 sensor 可缺可回，DRM bridge 学会热插拔；driver core 加设备信任授权，deadline 修带宽记账。"
column: "daily"
tags: ["media", "DRM", "driver-core", "PCI", "mm", "sched", "LSM", "fs", "Rust", "block", "net"]
blocks:
  - type: hook
    text: >-
      今天最值得看的两条是同一枚硬币的两面：<strong>V4L2 开始学容错——sensor 可以晚到、掉线、再回来</strong>；
      <strong>DRM bridge 开始学热插拔——显示链中间的桥可以拔、可以插</strong>。
      采集链与显示链，都在从「一次静态组装」走向「动态生命周期」。

  - type: image
    src: "http://kernelplayer.oss-cn-beijing.aliyuncs.com/kernel-blog/2026-11-19/cover.png"
    alt: "封面 · 11月19日 · 采集链和显示链同一天学会动态生命周期"

  - type: divider
    label: "📊 板块活跃度"
    kind: section
  - type: image
    src: "http://kernelplayer.oss-cn-beijing.aliyuncs.com/kernel-blog/2026-11-19/board-heat.png"
    alt: "板块活跃度条形图 · 11-19 近 24h"
  - type: paragraph
    text: >-
      近 24h 各板块真实计数：net 809 · DRM 521 · mm 453 · fs 297 · media 238 · PCI 207 ·
      LSM 157 · Rust 126 · rt 100 · block 87 · arch 8 · virtio 0（合计 3003）。
      DRM 从前一日 381 涨到 521（bridge hotplug 31 帖贡献最大）、PCI 从 79 涨到 207
      （device trust 31 帖与 TPH v21）、media 从 149 涨到 238（容错框架与 72 帖行元数据）——
      三个涨幅最明显的板块正好装下今天的两条头条。

  - type: divider
    label: "🎬 今日导读"
    kind: primary
  - type: toc
    items:
      - label: 头条
        text: Fault-Tolerant V4L2（RFC v2 16 帖）——sensor 可缺可回，entity 状态成为 media controller 一等公民
      - label: 头条
        text: drm bridge hotplug（RFC v3 31 帖）——显示桥链从静态组装到动态增删，lcdif 首个启用
      - label: 板块
        text: driver core 设备信任授权 31 帖；MGLRU-FG 频率晋升；deadline 带宽记账 16 帖；Landlock 迭代
      - label: 机制
        text: 静态组装→动态生命周期；绑定前先授权；MGLRU 从访问位到频率计数；修复配 selftest 的方法论
      - label: 速查
        text: media controller、entity detect、bridge chain、device trust、带宽准入、workingset、folio LRU refs

  - type: divider
    label: "💡 今日头条"
    kind: primary

  - type: headline
    title: "V4L2 容错框架：sensor 可以晚到、掉线、再回来"
    meta: "〔11-18 20:43 北京〕· [PATCH RFC v2 00/16] media: Fault-Tolerant V4L2"
    points:
      - label: 现状
        text: V4L2 驱动的「存在性确认」是 probe 时的一次性动作——sensor 驱动经 I2C 读 chip ID，确认在线就注册进 media graph，此后框架没有标准方式表达「它现在不在了」。用户态只有等 read/ioctl 失败才能发现。
      - label: 痛点
        text: 真实系统里 sensor 并不恒常在线：独立电源域让它可能晚于 SoC 上电；热插拔模组、长电缆 serdes 链路瞬断让它可能运行时掉线。驱动要么 probe 失败拖垮整个相机子系统，要么假装在线直到爆炸。
      - label: 方案
        text: 16 帖把「entity 状态」上收为 media controller 的一等公民：mc 层加 per-file-handle 数据（1-2）；把 V4L2 event 框架拆成通用层与 V4L2 层（3-5）；media device 维护打开的 file handle 列表、自己也能发 MEDIA_IOC_DQEVENT 事件（6-8）；定义 entity 连接状态、.detect() 操作、MEDIA_IOC_G_ENTITY_STATUS ioctl 与 ENTITY_STATUS_CHANGE 事件（10-13）；给驱动 detect 轮询 helper（14）；imx219 做示范——missing sensor 也能 probe（15），并实现 .detect()（16）。
      - label: 为什么
        text: 探测不该是每个驱动的私事。事件机制复用 V4L2 已有的订阅通道，用户态（camera HAL）订阅 entity 状态变化，而不是轮询等失败；RFC v2 说明 API 形状还在征求意见。
      - label: 效益
        text: sensor 掉线从「驱动崩溃或吊死」变成「可通知、可恢复的状态事件」；相机栈可以优雅降级——比如明确告诉用户检查摄像头排线，而不是整个应用卡死。
      - label: 下一步
        text: RFC 阶段收集 API 反馈；imx219 之外，更多 sensor 与桥驱动接入 .detect()；用户态 HAL 需要学会订阅新事件。
    verdict: "相机链路的「设备会消失」第一次有了框架级答案——这和今天 DRM 侧的 bridge hotplug 是同一件事的两面。"
    link: "https://lore.kernel.org/linux-media/<20261118-v4l2-sensor-detect-v2-0-1bb1a445b556@kernel.org>/"

  - type: headline
    title: "DRM bridge hotplug：显示链中间的桥，可以拔也可以插"
    meta: "〔11-19 00:50 北京〕· [PATCH RFC v3 00/31] drm bridge hotplug · Bootlin"
    points:
      - label: 现状
        text: DRM 显示链是 encoder → bridge → … → panel 的静态链，probe 时一次组装、终身不变。bridge 由静态数组串起，connector 是静态对象。
      - label: 痛点
        text: USB-C/DP alt mode、可热复位的外接桥（DSI→LVDS 之类）、模块化显示——中间 bridge 会在运行时消失与重现。静态模型下拔掉一座桥，意味着整条链吊死。
      - label: 方案
        text: 31 帖分四组：动态 connector（drmm_connector_hdmi_init 拆三份、新增 drm_connector_hdmi_dynamic_init()、bridge-connector 支持动态增删，5-10）；通知机制（event-notifier、bridge 增删通知、DSI attach 通知，16-18）；链的动态遍历与摘除（drm_bridge_get_next() 与各桥实现、drm_bridge_detach_from()、drm_atomic_shutdown_encoder() 配 KUnit，19-27）；拔除清理（detach 清 encoder、unplug 时 shutdown encoder 并 detach 下游、新 drm_hotplug_helper，28-30）；mxsfb/lcdif 首个启用（31）。
      - label: 为什么
        text: bridge 是链式结构，单点摘除需要全链协议：get_next_bridge 让遍历不依赖静态数组，shutdown_encoder 给原子侧一个标准收尾点，helper 收敛各驱动重复的拔插样板。
      - label: 效益
        text: 外接显示桥的拔插从「oops 或吊死」变成标准事件流；对 USB-C 显示输出与嵌入式可换屏方案都是地基。
      - label: 下一步
        text: RFC v3 继续收敛 API；更多 bridge 驱动实现 .get_next_bridge，上游平台跟进启用。
    verdict: "bridge 从「焊死的链条」变成「可插拔的链路」，这是显示子系统骨架级的一步。"
    link: "https://lore.kernel.org/dri-devel/<20261118-drm-bridge-hotplug-v3-0-44bb3b4a828f@bootlin.com>/"

  - type: divider
    label: "📰 media / 相机"
    kind: section

  - type: highlight
    title: "★ RK3588 rkcif：格式枚举与 bytesperline 两处准确性修复"
    meta: "〔11-19 04:33 北京〕· [PATCH v2 0/2] media: rockchip: rkcif: ENUM_FMT and bytesperline fixes"
    points:
      - label: 定位
        text: rkcif 是 RK3588 的摄像头采集前端（VICAP）。ENUM_FMT 不按 media bus code 过滤会枚举出不属于当前链路的格式；bytesperline 不尊重用户请求会造成行对齐错位。
      - label: 做法
        text: 2 帖：枚举格式时按 media bus code 过滤；bytesperline 按请求值对齐。
      - label: 效益
        text: 格式协商结果与期望一致，自定义分辨率/行对齐的采集管线不再踩到隐错。
    relevance: "RK3588 相机链路的日常调试点，格式协商问题在自定义 sensor 接入时最常遇到。"
    link: "https://lore.kernel.org/linux-media/<20261118203134.315591-1-faizel.kb@gmail.com>/"

  - type: highlight
    title: "★ 通用行元数据 v13：72 帖的长跑巨型系列"
    meta: "〔11-18 21:28 北京〕· [PATCH v13 00/72] Generic line based metadata support, internal pads · Sakari Ailus（Intel）"
    points:
      - label: 定位
        text: sensor 每行图像可附带统计行、嵌入数据行（embedded data）；这些行元数据目前由各 sensor 驱动私藏处理，框架层没有统一通道。internal pads（内部焊盘）配合表达数据流向。
      - label: 做法
        text: 72 帖、第 13 版——机制层大系列持续迭代。
      - label: 效益
        text: 行元数据从驱动私事变成框架能力；统计行、相位检测行统一进用户态。
    relevance: "做 sensor 驱动绕不开 metadata 通道；这套框架落地后，新 sensor 的 embedded data 接入会有标准路径。"
    link: "https://lore.kernel.org/linux-media/<20261118132819.213473-1-sakari.ailus@linux.intel.com>/"

  - type: divider
    label: "📰 DRM / 显示"
    kind: section

  - type: highlight
    title: "★ panthor 加 Mali v15 初始支持"
    meta: "〔11-19 01:54 北京〕· [PATCH v3 00/10] drm/panthor: Add initial Mali v15 support · Karunika Choo（Arm）"
    points:
      - label: 定位
        text: panthor 是 Arm 新 Mali GPU 的开源内核驱动（承接 Midgard/Bifrost 之后的 CSF 架构）。
      - label: 做法
        text: 10 帖 v3，落地 Mali v15 的初始支持。
      - label: 效益
        text: 新一代 Mali 平台的显示/GPU 支持持续推进。
    relevance: "RK 后续平台与新一代 Arm SoC 的 GPU 驱动走向，值得跟踪。"
    link: "https://lore.kernel.org/dri-devel/<20261118175332.519657-1-karunika.choo@arm.com>/"

  - type: divider
    label: "📰 PCI / driver-core"
    kind: section

  - type: highlight
    title: "★ driver core 加「设备信任」：先授权，再绑定"
    meta: "〔11-19 03:27 北京〕· [PATCH v3 00/31] driver core: Authorize device trust before driver binding · NVIDIA"
    points:
      - label: 定位
        text: 过去「设备出现」与「驱动绑定」之间没有裁决点——只要驱动匹配就绑。机密计算与平台安全要求「未授权设备不能 DMA」。
      - label: 做法
        text: 31 帖 v3：策略从 kernel 命令行与按驱动名传入（21-22）、暴露已提交的信任级别（23）、KUnit 覆盖（24）、文档（25）；PCI 用它实现平台限制（26）、IOMMU 用它实现 DMA 限制（27）、持锁绑定（28）；USB 侧授权接口与设备（29-31）。
      - label: 效益
        text: USB/PCI 设备的授权语义统一上收到 driver core，不再各总线各写一套；IOMMU 的 DMA 限制有了标准挂点。
    relevance: "driver core 的绑定路径是所有驱动的公共地基——trust 检查点未来可能出现在你的 probe 之前。"
    link: "https://lore.kernel.org/linux-pci/<20261118-device-trust-core-v3-0-d655875c4bfb@nvidia.com>/"

  - type: divider
    label: "📰 mm"
    kind: section

  - type: highlight
    title: "★ MGLRU-FG：从「访问位」到「频率计数」"
    meta: "〔11-19 05:04 北京〕· [PATCH v5 00/17] mm/mglru: frequency guided promotion (MGLRU-FG) and flag cleanup · 腾讯"
    points:
      - label: 定位
        text: MGLRU 目前靠访问位（accessed bit）判断冷热——只有「碰过/没碰过」两档。workingset 晋升缺少频率维度，容易误伤。
      - label: 做法
        text: 17 帖 v5：给 folio 引入 LRU refs 计数，用引用次数近似访问频率，做频率引导的 workingset 晋升（核心 06）；DAMON、madvise、huge split 全适配；计数做到 lruvec lockless（16）。
      - label: 效益
        text: 冷热判定更准，回收误伤更少；DAMON 等外部策略有了统一的操作接口。
    relevance: "内存紧张场景（相机大缓冲、显示多平面）下，回收策略的准确度直接决定掉帧与否。"
    link: "https://lore.kernel.org/linux-mm/<20261119-mglru-fg-v5-0-9eee2fe97a2d@tencent.com>/"

  - type: divider
    label: "📰 sched"
    kind: section

  - type: highlight
    title: "★ SCHED_DEADLINE 带宽记账：16 帖修复 + selftest"
    meta: "〔11-19 05:25 北京〕· [PATCH v2 00/16] sched/deadline: first bandwidth accounting fixes and selftests · Mathieu Desnoyers"
    points:
      - label: 定位
        text: SCHED_DEADLINE 的准入带宽（admission bandwidth）在多条路径上算错：KEEP_PARAMS 变相换策略、远端唤醒时 this_bw 算错、任务带着带宽离开 class 不释放、throttled 任务切出切回就丢。
      - label: 做法
        text: 继昨天 mmcid 17 帖之后同一作者的第二批「修复 + selftest」：13 帖修复（含 root domain 除零、affinity 检查补 rq 锁）+ sched/debug 展示各 runqueue 带宽 + 2 个 selftest（policy round trips、带宽记账）。
      - label: 效益
        text: deadline 带宽记账第一次有回归测试兜底。
    relevance: "RT 场景（视频帧处理、实时采集）依赖 SCHED_DEADLINE 的带宽保证；记账错误的直接表现是偶发错过 deadline。"
    link: "https://lore.kernel.org/linux-rt-devel/<cover.1795037078.git.mathieu.desnoyers@efficios.com>/"

  - type: divider
    label: "📰 security / LSM"
    kind: section

  - type: highlight
    title: "★ Landlock 能力检查系列：昨日四部曲，今日三轮迭代"
    meta: "〔11-19 00:33 北京〕· [PATCH v2 0/4] Landlock: Fix namespace and capability denials 等 · Mickaël Salaün"
    points:
      - label: 定位
        text: 昨天报道的「能力检查 LSM 化」四部曲当日继续迭代：namespace 与 capability 拒绝记录（v2 4 帖）、commoncap 检查接入（v3 6 帖）、PR_SET_SECUREBITS（v3 2 帖）。
      - label: 做法
        text: 拒绝记录补上命名空间类型、ID 与裁决信息——「谁能否决一次能力使用」的钩子逐项补齐。
      - label: 效益
        text: 能力拒绝从隐式行为变成可审计事件。
    relevance: "嵌入式安全加固时，能力检查的可观测性决定策略能不能真正落地。"
    link: "https://lore.kernel.org/linux-security-module/<20261118163254.2554413-1-mic@digikod.net>/"

  - type: divider
    label: "📰 fs"
    kind: section

  - type: highlight
    title: "★ kernfs：mkdir/rmdir 写路径不再拿 iattr 读写锁"
    meta: "〔11-19 06:02 北京〕· [PATCH 0/6] kernfs: stop taking kernfs_iattr_rwsem for writing in mkdir/rmdir · Shakeel Butt"
    points:
      - label: 定位
        text: kernfs 是 sysfs 的底层实现；mkdir/rmdir 此前要拿 kernfs_iattr_rwsem 写锁，高并发建删节点时成为瓶颈。
      - label: 做法
        text: 6 帖收窄锁范围，写路径不再经过这把读写锁。
      - label: 效益
        text: sysfs 节点高并发创建/删除的伸缩性提升——容器与大量设备的场景直接受益。
    relevance: "设备密集的平台（多相机、多桥）sysfs 节点数量大，这类底层锁优化是隐形收益。"
    link: "https://lore.kernel.org/linux-fsdevel/<20261118220154.2965621-1-shakeel.butt@linux.dev>/"

  - type: divider
    label: "📰 Rust / block"
    kind: section

  - type: highlight
    title: "★ Rust 的 page kinds：struct page 的类型化「种类」抽象"
    meta: "〔11-19 00:19 北京〕· [PATCH v22 0/6] rust: page: add page kinds"
    points:
      - label: 定位
        text: Rust 侧把 struct page 的不同用途（slab、page cache、device private 等）建成类型化的「种类」，让借用规则的检查落在类型系统上。
      - label: 做法
        text: 6 帖，第 22 版——长期迭代的 Rust 基础设施。
      - label: 效益
        text: Rust 驱动持有页引用时，用途错误在编译期被拦下。
    relevance: "写 Rust 驱动（如 DRM/Rust 抽象）时，页生命周期是最易出 UB 的地方之一。"
    link: "https://lore.kernel.org/linux-mm/<20261118-page-ownable-v22-0-d63ff73f4075@kernel.org>/"

  - type: highlight
    title: "★ blk-iocost：IO 成本控制模型交给 BPF struct_ops"
    meta: "〔11-18 21:10 北京〕· [RFC PATCH v14 0/4] blk-iocost: BPF struct_ops cost model"
    points:
      - label: 定位
        text: blk-iocost 用内置的成本模型给 IO 定价做 cgroup 控制；模型参数固化在内核里。
      - label: 做法
        text: 4 帖 v14：成本模型改为 BPF struct_ops 可插拔——运维可以按设备实测曲线换模型。
      - label: 效益
        text: IO 成本控制从「一种模型走天下」变成「按盘定制」。
    relevance: "存储路径的 QoS 控制；视频 RAW 落盘与日志写盘抢带宽时，iocost 是常用手段。"
    link: "https://lore.kernel.org/linux-block/<20261118131029.797007-1-cui.tao@linux.dev>/"

  - type: more
    title: "更多动态 · 网络 / 回归"
    items:
      - link: "https://lore.kernel.org/netdev/<20261118195525.3449546-1-kuba@kernel.org>/"
        text: "[PATCH net] MAINTAINERS: add Willem de Bruijn to networking maintainers——网络子系统新增一位维护者"
        time: "11-19 03:55"
      - link: "https://lore.kernel.org/linux-media/<ec1ffcbb-1625-4925-ae6b-f2b04dca1e1a@gmail.com>/"
        text: "[REGRESSION] media: em28xx: disconnect/unload 时 em28xx_close_extension() 空指针——USB 视频采集卡回归报告"
        time: "11-19 05:56"
      - link: "https://lore.kernel.org/linux-pci/<08cc96c5171fc969b074371692e6d95d46eba60b.camel@gentoo.org>/"
        text: "PCI: dw-rockchip: Quartz64 Model B 自 reset 改动后无法从 NVMe 启动——RK 平台 PCIe 回归"
        time: "11-19 00:03"
      - link: "https://lore.kernel.org/netdev/<20261118173227.1957670-1-tariqt@nvidia.com>/"
        text: "[PATCH net V2 0/2] net/mlx5: Fix HWS and DR steering memory safety bugs——mlx5 流表内存安全修复"
        time: "11-19 01:33"
      - link: "https://lore.kernel.org/netdev/<20261118210933.2477423-1-thaisonphan@google.com>/"
        text: "[PATCH net v4 0/2] tcp: initialize missing request_sock fields in syncookie path——syncookie 路径补全 request_sock 字段"
        time: "11-19 05:09"
      - link: "https://lore.kernel.org/netdev/<20261118-psp-v5-0-b9ec840e0296@gmail.com>/"
        text: "[PATCH net-next v5 0/6] psp: support rekeying psp protected tcp connections——PSP 加密 TCP 连接支持 rekey"
        time: "11-18 22:09"
      - link: "https://lore.kernel.org/netdev/<20261118-nb-genet-mtu-nn-v2-v8-0-68f75eadf3e2@tipi-net.de>/"
        text: "[PATCH net-next v8 0/9] net: bcmgenet: support larger MTUs——bcmgenet 大 MTU 支持第 8 版"
        time: "11-18 23:04"
      - link: "https://lore.kernel.org/linux-pci/<20261118091238.45992-1-fengchengwen@huawei.com>/"
        text: "[PATCH v21 00/13] vfio/pci: Add PCIe TPH support——TLP Processing Hints 第 21 版"
        time: "11-18 17:12"

  - type: more
    title: "更多动态 · mm / fs / block / arch"
    items:
      - link: "https://lore.kernel.org/linux-mm/<20261118213458.377258-1-sw.prabhu6@gmail.com>/"
        text: "[RFC PATCH 0/5] gup: introduce folio-range interface for pinning user memory——GUP 新增 folio 区间 pin 接口"
        time: "11-19 05:36"
      - link: "https://lore.kernel.org/linux-mm/<20261118193539.240065-1-jarkko@kernel.org>/"
        text: "[RFC PATCH v3 00/13] Namespace for namespace roots——命名空间之根也有了命名空间"
        time: "11-19 03:35"
      - link: "https://lore.kernel.org/linux-mm/<20261118-samridh-shmem-send-v2-1-f2ea01bfc178@modal.com>/"
        text: "[PATCH v2] mm/shmem: init_on_alloc=1 时避免新 folio 被清零两次"
        time: "11-19 04:29"
      - link: "https://lore.kernel.org/linux-fsdevel/<20261118020150.1023865-1-matheus.aalmeida@inf.ufrgs.br>/"
        text: "[RFC PATCH v2 0/8] fat: convert to iomap——FAT 文件系统转向 iomap 框架"
        time: "11-18 10:02"
      - link: "https://lore.kernel.org/linux-fsdevel/<20261118004844.3849979-1-slava@dubeyko.com>/"
        text: "[PATCH v5 0/5] hfsplus: convert regular file I/O to iomap——hfsplus 常规文件 I/O 转 iomap"
        time: "11-18 08:48"
      - link: "https://lore.kernel.org/linux-fsdevel/<tencent_0CFF1B64C4CB09D8F436EAC6272D8A215505@qq.com>/"
        text: "[PATCH] ufs: bound the cluster summary index in ufs_clusteracct()——UFS 簇汇总索引越界防护"
        time: "11-18 15:32"
      - link: "https://lore.kernel.org/linux-block/<20261119-fix-blk-mq-null-ptr-deref-v1-1-9bcbcfcfaff8@csail.mit.edu>/"
        text: "[PATCH] block: Fix NULL pointer dereference in blk_mq_complete_request_remote——blk-mq 远端完成路径空指针修复"
        time: "11-19 03:29"
      - link: "https://lore.kernel.org/dri-devel/<20261118-b4-arm32-iommu-dma-cookie-v4-0-0c5561288e22@nvidia.com>/"
        text: "[PATCH v4 00/12] Make the 32-bit ARM DMA API work with normal IOMMU DMA default domains（+Tegra PoC）——32 位 ARM DMA 路径向 IOMMU 默认域收敛"
        time: "11-18 08:36"

  - type: divider
    label: "📌 机制雷达：今天值得记住的 5 条"
    kind: primary
  - type: toc
    items:
      - label: 静态组装 → 动态生命周期
        text: V4L2 的 entity detect 与 DRM 的 bridge hotplug 是同一件事的两面——框架开始为「设备会消失」做准备：采集链允许 sensor 晚到与恢复，显示链允许桥拔除与重现 · <a href="https://lore.kernel.org/linux-media/<20261118-v4l2-sensor-detect-v2-0-1bb1a445b556@kernel.org>/">原文</a>
      - label: 绑定之前先授权
        text: device trust 把「这设备能不能用」的裁决点上收到 driver core，IOMMU 紧跟实现 DMA 限制——安全语义从各总线私设变为框架统一 · <a href="https://lore.kernel.org/linux-pci/<20261118-device-trust-core-v3-0-d655875c4bfb@nvidia.com>/">原文</a>
      - label: MGLRU 从访问位到频率计数
        text: folio LRU refs 让冷热判定从「碰过没有」升级为「碰了几次」，workingset 晋升有了频率维度——回收启发式继续精细化 · <a href="https://lore.kernel.org/linux-mm/<20261119-mglru-fg-v5-0-9eee2fe97a2d@tencent.com>/">原文</a>
      - label: 修复必须配 selftest
        text: Mathieu Desnoyers 连续第二天：昨天 mmcid 17 帖 11 个测试、今天 deadline 16 帖带带宽记账测试——回归测试与修复同包提交正在变成可见的工作方式 · <a href="https://lore.kernel.org/linux-rt-devel/<cover.1795037078.git.mathieu.desnoyers@efficios.com>/">原文</a>
      - label: 32 位 ARM 向 IOMMU 默认域收敛
        text: 12 帖让 32 位 ARM DMA API 走普通 IOMMU DMA 默认域（Tegra 做 PoC）——老架构的 DMA 路径与现代 IOMMU 框架对齐 · <a href="https://lore.kernel.org/dri-devel/<20261118-b4-arm32-iommu-dma-cookie-v4-0-0c5561288e22@nvidia.com>/">原文</a>

  - type: divider
    label: "📖 本期概念速查"
    kind: primary
  - type: toc
    items:
      - label: media controller / entity
        text: V4L2 描述采集管线拓扑的框架；entity 是图中的一个节点（sensor、桥、ISP），link 是节点间的数据通路
      - label: .detect() / entity status
        text: 本系列为 media entity 新增的探测操作与连接状态——框架可以询问「这个节点现在还在吗」并广播变化
      - label: drm_bridge / bridge chain
        text: DRM 显示链里 encoder 与 panel 之间的协议转换桥段，链式串接；过去静态组装，hotplug 系列让它可动态增删
      - label: drm_atomic_shutdown_encoder()
        text: 本系列新增的原子侧收尾点——bridge 拔除时按原子提交语义关闭 encoder，替代各驱动的临时清理
      - label: device trust
        text: driver core 在设备与驱动绑定之间新增的信任裁决层；未授权设备不绑定驱动，IOMMU 据此限制其 DMA
      - label: SCHED_DEADLINE 带宽准入
        text: deadline 调度类按 runtime/period 收「带宽税」，全系统超额就拒绝新任务——记账错误会让保证失效
      - label: workingset / MGLRU-FG
        text: workingset 是进程真正在用的页集合；MGLRU-FG 用频率（LRU refs 计数）引导哪些页算进 workingset
      - label: kernfs
        text: sysfs 的底层文件系统实现；设备、驱动的属性节点都长在这层
      - label: struct_ops
        text: BPF 的一种挂接方式——把一组内核操作回调（如 iocost 的成本模型）换成 BPF 程序实现

  - type: closing
    tagline: "如果对你有用，点个赞，或转给需要的朋友。"
    source: "数据来源：lore.kernel.org（全内核 13 列表）· 北京时间"
---
