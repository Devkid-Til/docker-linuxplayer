---
title: "imx staging 清理 v9 获维护者「basic look good」；rwsem 提权 RFC 追问「这笔账谁买单」"
date: "2026-12-03"
desc: "12-03 雷达：imx staging 清理 v9 拆成三帖，NXP 维护者 Frank Li 回「基本认可、待硬件实测」；rwsem 优先级提升 RFC 在 mm 列表讨论记账公平；ISX031 v4、VOP2 AXI 复位 v2、PSP socket-less、dma-buf 直通 NVMe 同期推进。"
column: "daily"
tags: ["media", "mm", "DRM", "net", "block", "Rust", "sched", "arch"]
blocks:
  - type: hook
    text: >-
      今天有两条值得停一下的线：<strong>imx staging 清理走到 v9</strong>——拆成三帖后，NXP
      维护者回「basic look good，找块板子实测」；<strong>rwsem 优先级提升 RFC</strong>
      在 mm 列表开吵——高优先级任务等锁时要不要给持锁者临时提权，以及这笔账到底记在谁头上。

  - type: image
    src: "http://kernelplayer.oss-cn-beijing.aliyuncs.com/kernel-blog/2026-12-03/cover.png"
    alt: "封面 · 12月3日 · imx 清理 v9 与 rwsem 提权 RFC"

  - type: divider
    label: "📊 板块活跃度"
    kind: section
  - type: image
    src: "http://kernelplayer.oss-cn-beijing.aliyuncs.com/kernel-blog/2026-12-03/board-heat.png"
    alt: "板块活跃度条形图 · 12-03 近 24h"
  - type: paragraph
    text: >-
      近 24h 各板块真实计数：net 693 · mm 615 · DRM 590 · fs 277 · media 267 · PCI 177 ·
      Rust 145 · block 142 · rt 101 · arch 65 · LSM 36 · virtio 0（合计 3108）。
      比昨日（3058）微涨 2%：<strong>PCI +38%、block +35%、DRM +28%、Rust +59%</strong>
      是主要增量；net（-21%）与 arch（-55%）回落，net 仍是第一大板块。

  - type: divider
    label: "🎬 今日导读"
    kind: primary
  - type: toc
    items:
      - label: 头条
        text: imx staging 清理 v9——拆成三帖，维护者「basic look good」，等硬件实测
      - label: 头条
        text: rwsem 优先级提升 RFC——给持锁者临时提权，评审追问记账公平
      - label: 板块
        text: ISX031 v4 进 Intel IPU bridge、it6625 补 HDMI 音频、VOP2 AXI 复位 v2、zswap 回写修复 v5、PSP socket-less、dma-buf 直通 NVMe、Rust JobQueue v3
      - label: 机制
        text: attestation 子系统 RFC v2（TDX + ARM FIRME 同日）、Sashiko AI 评审产出修复、genirq 免 flush 关中断
      - label: 速查
        text: rwsem / PI、Proxy Exec、Sashiko、MIPI CCS、FIM、AXI master

  - type: divider
    label: "💡 今日头条"
    kind: primary

  - type: headline
    title: "imx staging 清理 v9：拆成三帖后，NXP 维护者回「basic look good，找块板子实测」"
    meta: "〔12-03 01:19 北京〕· [PATCH v9 0/3] media: imx: staging cleanup · Jiaqi Shi（本站作者）"
    points:
      - label: 现状
        text: imx 是 NXP i.MX 的相机子系统——CSI、PRP、VDIC 组起一整套采集链路，多年来一直待在内核 staging 目录。它的 capture 视频节点有一套自己的控制继承规则、一套旧格式处理路径，外加一个「帧间隔监控」（FIM）机制，都是历史遗留的用户可见行为。
      - label: 痛点
        text: 这些遗留接口让 V4L2 语义变复杂：控制项在 subdev 与 video 节点之间继承、capture 格式另走一条处理路径、FIM 还带额外定时器。驱动想从 staging「毕业」，就得先把这批旧接口清干净——这也是 imx TODO 里挂着的活。
      - label: 方案
        text: v9 按维护者 Frank Li 的要求把 v8 拆成三个独立补丁：移除 capture 节点的 subdev 控制继承；删掉旧格式处理路径、统一走格式校验；移除整个 FIM（含 430 行的 imx-media-fim.c 和对应文档）。三个补丁合起来动 18 个文件、净减 1117 行，并顺手删掉了 staging 的 TODO 文件。
      - label: 为什么
        text: 拆成三帖是为了让每块改动能独立评审——这是 v9 相对 v8 的唯一变化。同时明确一点：capture 设备相关代码的删除是「去掉 per-video 控制处理器」的后果，不是单独的 bug 修复——原错误路径本来就不漏。
      - label: 效益
        text: v9 在 media-committers next 上编译通过、git am 干净应用、checkpatch --strict 无告警。Frank Li 回复：「Basic look good, I need some time to find a board to run a test for it. I hope more peoples can join review.」——方向认可，等硬件实测与更多评审。
      - label: 下一步
        text: 作者注明 i.MX 寄存器级与硬件 DMA 路径尚未实测；等板级验证通过，这个系列就有机会走完 staging 清理的最后一步。
    verdict: 从 v1 磨到 v9，把「清理」拆成评审能一口吃掉的三步——这本身就是给上游的说明书：小而清晰的补丁，比大而全的重写更容易被接受。
    link: "https://lore.kernel.org/linux-media/<20261202171827.867089-1-shijiaqi_develop@163.com>/"

  - type: headline
    title: "rwsem 优先级提升 RFC：高优先级任务等锁，给持锁者临时「提权」——评审追问这笔账谁买单"
    meta: "〔12-03 04:04 北京〕· [RFC PATCH v2 0/6] rwsem: priority boost for holders blocking high-priority waiters · Peng Huang (Google)"
    points:
      - label: 现状
        text: 内核的读写信号量（rwsem）保护大量共享元数据——mmap_lock、inode 的 i_rwsem 等。和 mutex 不同，rwsem 没有优先级继承（PI）：低优先级任务持锁、高优先级任务排队时，后者只能干等，等待时间取决于持锁者何时被调度上 CPU。
      - label: 痛点
        text: 在混合优先级负载里（RT，或 cgroup 权重差很大的混部），这把锁会把高优先级任务的延迟拖长。Proxy Execution 这类调度器级方案也救不了部分窗口——尤其是持锁者还没在跑的短暂持有期。
      - label: 方案
        text: RFC v2 共 6 帖：当高优先级任务阻塞在 rwsem 上时，把持有者（写者，或读者们）的调度权重临时提升到等待者水平，释放后恢复。短期持有相当于「持锁者先跑完自己的临界区，解锁后再还欠下的权重」；长持有则在持有期内一直按更高权重运行。
      - label: 为什么
        text: 讨论集中在两个设计缺口。其一，多读者没有单一 owner：只记一个读者会漏掉后来者；维护读者列表又给每次 down_read()/up_read() 增加竞争。其二，记账公平：提升出来的权重，应该算在谁的时间预算上。
      - label: 效益
        text: 若成立，mmap_lock、i_rwsem 这类热点锁在混部场景下的等待更可预测；语义上与 RT 的优先级继承对齐，但覆盖的是通用（非 RT）负载。
      - label: 下一步
        text: 评审尚未收敛。Kayra Cizmeci 的反对很直接：这是「TA 得利、TB 买单」——高优先级任务要求提速，账单却记在持锁者头上，主张复用 Proxy Execution；作者回应 PE 目前对读者无能为力（没有单一 owner 可捐赠），欢迎更干净的记账方案。方向待共识，系列仍是 RFC。
    verdict: 「给锁提权」本身不新鲜，难的是多读者语义与记账——把一个调度问题变成会计问题，正是这类机制补丁的典型命运。
    link: "https://lore.kernel.org/linux-mm/<20261202200435.1156855-1-penghuang@google.com>/"

  - type: divider
    label: "📰 media"
    kind: section

  - type: highlight
    title: "★ ISX031 车载 sensor 到 v4：Intel 给 IPU bridge 补 ACPI ID，接上索尼 3MP 相机"
    meta: "〔12-02 17:36 北京〕· [PATCH v4 0/2] media: Add ISX031 sensor support · Vunny Sodhi (Intel)"
    points:
      - label: 定位
        text: ipu-bridge 是 Intel IPU（图像处理单元）的「ACPI ↔ V4L2」胶水层：把平台固件里描述的相机实例化成 V4L2 subdev 图，新 sensor 要先登记进这张表，驱动才能被枚举。
      - label: 做法
        text: v4 两帖：给 ipu-bridge 增加 INTC113C（ISX031 模组的 ACPI ID），并新增 isx031 sensor 驱动（I2C + V4L2 subdev）。
      - label: 效益或下一步
        text: 索尼 ISX031 是车载/机器视觉常见的 3MP sensor，常配 GMSL2 串行器使用；进入 ipu-bridge 意味着它在 Intel 平台上走标准枚举路径，v4 进入细节评审。
    relevance: "和你相关：GMSL2 相机链路的 sensor 侧新样本——它的 link-freq、lane 配置与 subdev 写法可直接对照自己的板级驱动。"
    link: "https://lore.kernel.org/linux-media/<20261202074143.3830501-1-vunny.sodhi@intel.com>/"

  - type: highlight
    title: "★ it6625 到 v3：HDMI→CSI 桥补上 I2S 音频采集，还顺手统一了 V4L2 音频控件"
    meta: "〔12-02 11:19 北京〕· [PATCH v3 0/9] media: i2c: it6625: add HDMI audio capture over I2S · ITE"
    points:
      - label: 定位
        text: it6625 是 HDMI 转 MIPI CSI 的桥芯片——视频进 CSI-2，音频走 I2S 进 SoC；此前驱动只处理视频，音频通道缺失。
      - label: 做法
        text: v3 九帖：新增 I2S 音频 DAI、支持压缩/HBR 音频捕获；同时把音频采样率与存在性控件推进 v4l2-ctrls 标准（新增 DV RX 音频控件），并让同为 HDMI 桥的 tc358743 一起改用标准控件。
      - label: 效益或下一步
        text: HDMI 输入桥的音频路径标准化后，用户态拿到一致的控件语义；对 HDMI-in 采集板（视频 + 音频一起收）直接可用。
    relevance: "和你相关：HDMI-in 桥接是相机/显示之外的第三条采集链路；把私有控件收编进 v4l2-ctrls 的做法值得借鉴。"
    link: "https://lore.kernel.org/linux-media/<20261202-upstream-it6625-alsa-i2s-v3-0-4747dd34b30c@ite.com.tw>/"

  - type: divider
    label: "📰 DRM / GPU"
    kind: section

  - type: highlight
    title: "★ RK3588 VOP2 硬挂死修复 v2：AXI master 复位必须挪到「摘掉 IOMMU 之后」"
    meta: "〔12-03 04:00 北京〕· [PATCH v2] drm/rockchip: vop2: Reset the AXI master after detaching the IOMMU · Tim Surber"
    points:
      - label: 定位
        text: VOP2 是 Rockchip 的显示控制器（RK3588/RK3576 等），作为 AXI master 往内存读帧；vop2_disable() 里会复位 AXI master。而 VOP 的 IOMMU 域同时还在被驱动映射/解映射帧缓冲。
      - label: 做法
        text: 问题在于顺序：vop2_disable() 先复位 AXI master、后摘 IOMMU。只要有并发的映射/解映射（例如 KMS 客户端退出、fbcon 接管显示），复位就会与 IOMMU 操作竞争，把 RK3588 硬挂死。v2 把复位挪到 rockchip_drm_dma_detach_device() 之后——复位时缓冲区已不走 VOP 的 IOMMU，不可能再竞争；位置仍留在 disable 里（v1 曾想挪去 enable，评审后改回）。Fixes 67a391e50271（Reset AXI and DCLK to improve robustness）。
      - label: 效益或下一步
        text: 作者在 FriendlyElec CM3588 上给了复现：fbcon 反复 blank + 并发创建/销毁 dumb buffer，不打补丁约一分钟挂死；打上后 300 次 blank 循环无挂死。等 Rockchip 维护者复核。
    relevance: "和你相关：RK3588 显示关闭路径的 AXI/IOMMU 顺序问题——做多屏产品、fbcon 切换、服务重启时会撞到同一类时序竞争。"
    link: "https://lore.kernel.org/lkml/<20261202200037.309413-1-me@timsurber.de>/"

  - type: highlight
    title: "★ IT6162 到 v6：MIPI DSI→HDMI 桥驱动继续磨，AI 评审机器人也来查了一遍"
    meta: "〔12-02 10:19 北京〕· [PATCH v6 0/2] Add ITE IT6162 MIPI DSI to HDMI bridge driver · ITE"
    points:
      - label: 定位
        text: drm_bridge 是 DRM 里连接 encoder 与面板/接口芯片的抽象；IT6162 把 MIPI DSI 转成 HDMI 输出，是便携屏、扩展坞这类 DSI→HDMI 板卡的核心芯片。
      - label: 做法
        text: v6 两帖：dt-bindings 加设备描述，driver 侧实现 bridge 操作；同期收到 Sashiko（列表上的 AI 评审机器人）的自动评审回帖。
      - label: 效益或下一步
        text: 又多一颗可上游支持的 DSI→HDMI 桥；v6 说明接口细节在收敛，剩下评审与实测。
    relevance: "和你相关：DSI→HDMI 桥是显示链路的常见末段，bridge 驱动的写法与 bindings 结构可直接复用。"
    link: "https://lore.kernel.org/dri-devel/<20261202-upstream-6162-v6-0-508a142766a2@ite.com.tw>/"

  - type: divider
    label: "📰 mm"
    kind: section

  - type: highlight
    title: "★ zswap 写回路径的 refault 记账修到 v5：一行行核对，线程今天 8 帖往来"
    meta: "〔12-03 02:56 北京〕· [PATCH v5 0/3] mm: fix workingset refaults in the zswap writeback path"
    points:
      - label: 定位
        text: zswap 是 swap 前面的压缩缓存层；页从 zswap 写回到真实 swap、再被读回时，workingset 的 refault 统计会决定 LRU 把它当「热页」还是「错过的旧页」。
      - label: 做法
        text: v5 三帖修这条写回路径上的 refault 记账，让统计与实际访问历史对齐，避免冷热误判。thread 今天有 8 条往来，评审在逐条抠细节。
      - label: 效益或下一步
        text: 记账修对后，启用 zswap 的机器在内存压力下的回收决策更准；这条线是近期 mm 列表的活跃评审点之一。
    relevance: "和你相关：相机/视频这类大内存负载会同时压到 zswap 与 LRU 判定，回收误判直接影响帧缓冲的驻留。"
    link: "https://lore.kernel.org/linux-mm/<CACePvbWhyeromPDiyy6dL=O0P7RyY-sg+eTXTrstBt4fpdQHOg@mail.gmail.com>/"

  - type: divider
    label: "📰 net"
    kind: section

  - type: highlight
    title: "★ PSP 想摆脱 socket：v3 引入 socket-less 关联，给 IPsec 式用法铺路"
    meta: "〔12-03 04:47 北京〕· [PATCH net-next v3 00/12] psp: introduce socket-less associations"
    points:
      - label: 定位
        text: PSP（PSP Security Protocol）是内核里的网卡安全协议族——以 generic netlink「psp」暴露，配 HDR0 AES-GCM/GMAC 版本，让网卡硬件对报文做链路加密/校验。
      - label: 做法
        text: v3 十二帖引入不绑定 socket 的 PSP 关联（socket-less associations），让关联可以按地址/策略建立，而不是只能挂在某个 socket 上；并加 act_psp 支持传输（transport）模式。
      - label: 效益或下一步
        text: 关联脱离 socket 后，IPsec 网关、代理这类非 socket 直连的数据路径也能用网卡加密 offload；v3 仍在评审中。
    relevance: "和你相关：数据面卸载的思路与 XDP/TSO 同源——先看它怎么定义关联与策略边界，再谈硬件能不能接。"
    link: "https://lore.kernel.org/netdev/<fa6f8511-ce1b-42f1-b057-a5d60a767290@corp.free.fr>/"

  - type: divider
    label: "📰 block"
    kind: section

  - type: highlight
    title: "★ dma-buf 直通 NVMe 到 v5：设备共享帧不经中转，直接当 passthrough I/O 缓冲"
    meta: "〔12-02 17:38 北京〕· [PATCH v5 0/4] dma-buf backed NVMe passthrough I/O · Samsung"
    points:
      - label: 定位
        text: NVMe passthrough 让用户态直接给设备下命令；而相机/显示/GPU 的帧通常在 dma-buf 里。两边对接时，传统做法要先把数据搬到普通用户缓冲，多一次中转。
      - label: 做法
        text: v5 四帖让 passthrough I/O 的缓冲可以直接由 dma-buf 支撑——把导出者的缓冲区映射成 NVMe 命令的传输缓冲，省掉中转拷贝。
      - label: 效益或下一步
        text: 若成立，相机 RAW/视频帧从采集到落盘（或从盘回放到显示）的路径更短；v5 仍在评审，边界（映射权限、生命周期）是重点。
    relevance: "和你相关：这正是「采集帧直接落 NVMe」的零拷贝拼图——dma-buf 作为通用货币的又一次延伸。"
    link: "https://lore.kernel.org/linux-block/<20261202085106.2566419-1-anuj20.g@samsung.com>/"

  - type: divider
    label: "📰 Rust"
    kind: section

  - type: highlight
    title: "★ Rust 侧补 GPU 提交抽象：drm::JobQueue v3 九帖，给命令队列与依赖管理做安全封装"
    meta: "〔12-02 19:39 北京〕· [PATCH v3 0/9] rust: Add drm::JobQueue · Philipp Stanner"
    points:
      - label: 定位
        text: GPU 驱动的核心是把一批命令（job）连同依赖关系投给硬件；Rust 驱动要把这套机制安全复用，就需要在 DRM 层之上有一层受控抽象。
      - label: 做法
        text: v3 九帖在 Rust 侧引入 drm::JobQueue——用所有权/生命周期把队列与提交语义包起来，让上层驱动只管投递，不直接碰不安全的并发细节。
      - label: 效益或下一步
        text: 系列同时投了 linux-media 与 dri-devel；若收敛，nova/tyr 这类 Rust GPU 驱动就不用各自重造提交路径。
    relevance: "和你相关：Rust 驱动框架从「能写简单驱动」走向「管复杂硬件队列」，这一步的抽象边界值得跟。"
    link: "https://lore.kernel.org/linux-media/<20261202113914.1660411-2-phasta@kernel.org>/"

  - type: divider
    label: "📰 sched / arch"
    kind: section

  - type: highlight
    title: "★ sched/deadline 带宽记账 36 帖到 v13：离开的任务、root domain 重建都要算对账"
    meta: "〔12-03 02:02 北京〕· [PATCH v13 00/36] sched/deadline: bandwidth accounting fixes and selftests · Mathieu Desnoyers"
    points:
      - label: 定位
        text: deadline（SCHED_DEADLINE）调度按预留带宽记账：每个 root domain 跟踪已用的运行时间。任务离开、热插拔、boost 等场景里，记账一错，「剩余带宽」就会失真。
      - label: 做法
        text: v13 三十六帖系统性修正这些边角：任务离开后保持到下一个周期的带宽、root domain 重建时的计数、cgroup/cpuset 交互，并配套 deadline_bw_test 自测。
      - label: 效益或下一步
        text: 今日 Juri Lelli 与作者 Mathieu Desnoyers 在列表多轮往来；记账收敛后，deadline 任务的准入检查更可靠。
    relevance: "和你相关：RT/deadline 的带宽规则会影响高吞吐驱动线程（如相机中断线程化）的准入；自测套件也是模板。"
    link: "https://lore.kernel.org/linux-rt-devel/<9430f4cd-bdb6-4003-98a2-740296aed499@efficios.com>/"

  - type: highlight
    title: "★ notrace 迁移继续磨 v3：22 帖把标记从 inline 收到 __always_inline，Rostedt 参与讨论"
    meta: "〔12-03 06:56 北京〕· [PATCH v3 00/22] Move notrace from inline to __always_inline"
    points:
      - label: 定位
        text: inline 与 notrace 是两套语义：前者影响编译器内联决策，后者要求函数不要被 ftrace 插桩。两者叠在一起时，跨架构行为容易分叉。
      - label: 做法
        text: v3 二十二帖跨多个架构，把 notrace 的落点从 inline 统一收敛到 __always_inline，保证「被标记的函数一定单实例、可被 tracing 机制正确识别」。
      - label: 效益或下一步
        text: 语义统一后 tracing 与内联不再互相打架；今日线程 6 帖往来，讨论仍在收敛，说明这处触碰了 tracing 与内联的敏感边界。
    relevance: "和你相关：调相机/中断路径时若开 ftrace，notrace 语义错位会直接表现为符号缺失或断点漂移。"
    link: "https://lore.kernel.org/linux-arch/<20261202225643.0004cfb1@pumpkin>/"

  - type: more
    title: "更多动态"
    items:
      - link: "https://lore.kernel.org/linux-media/<LLbdZnDpR_Ocos6pPUNxeA@collabora.com>/"
        text: "[RFC PATCH 0/6] media: rockchip: RKVENC v1 H.264/HEVC encoder for the RV1126（Collabora 评审回复）"
        time: "12-03 02:35"
      - link: "https://lore.kernel.org/linux-media/<20261202021533.GA414180@killaraus.ideasonboard.com>/"
        text: "[GIT PULL FOR v7.5] Changes to Renesas media drivers（Renesas 媒体驱动 v7.5 拉取）"
        time: "12-02 10:15"
      - link: "https://lore.kernel.org/linux-media/<20261202173106.4068338-1-Frank.Li@oss.nxp.com>/"
        text: "[GIT PULL FOR v7.5] i.MX NXP driver for changes（i.MX 媒体驱动 v7.5 拉取）"
        time: "12-03 01:31"
      - link: "https://lore.kernel.org/linux-media/<20261202011349.24f97ac0@foz.lan>/"
        text: "[GIT PULL for v7.4-rc6] media fixes（v7.4-rc6 媒体修复拉取）"
        time: "12-02 08:13"
      - link: "https://lore.kernel.org/lkml/<cover.1796251498.git.morf3089@gmail.com>/"
        text: "[PATCH v2 0/5] media: qcom: camss, ccs: Sony IMX376 on SDM660 using the MIPI CCS driver（用 CCS 标准驱动带起 IMX376）"
        time: "12-03 07:03"
      - link: "https://lore.kernel.org/linux-media/<20261202-panhtor-dep-skip-v4-0-f84482d7a49c@collabora.com>/"
        text: "[PATCH v4 0/3] drm/panthor: Improve job pipelining（job 依赖粒度优化）"
        time: "12-02 19:34"
      - link: "https://lore.kernel.org/dri-devel/<DNAJJ36A1DGA.1NG018837Z919@bootlin.com>/"
        text: "[PATCH 6.18] Revert dw_hdmi_qp 的 encoder attach 清理（6.18 稳定分支回滚讨论）"
        time: "12-03 04:48"

  - type: more
    title: "更多动态（续）"
    items:
      - link: "https://lore.kernel.org/lkml/<CANDhNCpRW3YVa3r3ZiBO0wMZ+7ahkYsLNzMhLi-JSp8b34dW-w@mail.gmail.com>/"
        text: "[PATCH v34 08/14] sched/proxy: Invoke migrate_task_rq() on proxy-migration（代理执行系列继续推进）"
        time: "12-03 05:51"
      - link: "https://lore.kernel.org/lkml/<axCRQUmx4Y1_g88s@google.com>/"
        text: "[PATCH v8 04/18] iommupt: Implement preserve/unpreserve/restore callbacks（IOMMU 页表系列评审）"
        time: "12-03 05:51"
      - link: "https://lore.kernel.org/linux-mm/<cover.1796126791.git.chris@chrisdown.name>/"
        text: "[PATCH v2 0/2] kho: handle failures to reserve preserved memory（内核热交接保留内存的错误处理）"
        time: "12-02 14:32"
      - link: "https://lore.kernel.org/linux-mm/<aw97PxiftNHJG413@chrisdown.name>/"
        text: "[PATCH v2 0/8] mseal sysmap: Choose system mapping sealing at boot（启动期选择系统映射封印）"
        time: "12-02 09:58"
      - link: "https://lore.kernel.org/lkml/<cover.1796234065.git.daniel@makrotopia.org>/"
        text: "[PATCH 0/6] x86: Initial support for MaxLinear Lightning Mountain（x86 新 SoC 平台初支持）"
        time: "12-03 04:56"
      - link: "https://lore.kernel.org/lkml/<179624792144.94024.11185562601429753102.ns2009-v5-resend-0@crepuse.com>/"
        text: "[PATCH v5 RESEND 0/3] Add Nsiway NS2009 resistive touchscreen support（电阻触摸屏驱动）"
        time: "12-03 05:52"
      - link: "https://lore.kernel.org/rust-for-linux/<20261202010150.1202355-1-tomo@flapping.org>/"
        text: "[PATCH v2 0/2] rust: bug: support WARN_ON_ONCE()（Rust 侧告警原语）"
        time: "12-02 09:02"
      - link: "https://lore.kernel.org/linux-mm/<20261202071723.120957-1-vitaly.wool@konsulko.se>/"
        text: "[PATCH v2 0/2] rust: block: add rbrd, a RAM backed block driver（Rust RAM 块设备驱动）"
        time: "12-02 15:17"

  - type: divider
    label: "📌 机制雷达：今天值得记住的 3 条"
    kind: primary
  - type: toc
    items:
      - label: attestation 子系统
        text: RFC v2 九帖为 TEE 证明新增「attestation」子系统与 TDX 家族规范；同一天 ARM 侧 FIRME host attestation RFC v2 也在推进——内核的「证明/度量」抽象正在成形 · <a href="https://lore.kernel.org/lkml/<axCOTHnGiBPYWppc@kernel.org>/">原文</a>
      - label: Sashiko AI 评审
        text: iio v3 直接修 Sashiko 报的 Critical/High（除零、溢出、空 reg 属性），IT6162、genirq、Rust EDU PCI 也收到 sashiko-outbox 评审——AI 评审正变成日常流程的一部分 · <a href="https://lore.kernel.org/lkml/<cover.1796242847.git.lee@kernel.org>/">原文</a>
      - label: genirq 免 flush
        text: v4 三帖引入 disable_irq_noflush()，并让 MSI-X 支持「不 flush 的 mask」与配套的向量控制写入帮手——高频 mask/unmask 场景（如实时网卡）少一次同步等待 · <a href="https://lore.kernel.org/lkml/<20261202211611.1523977-2-kbusch@meta.com>/">原文</a>

  - type: divider
    label: "📖 本期概念速查"
    kind: primary
  - type: toc
    items:
      - label: rwsem / PI
        text: rwsem 是读写信号量；PI（优先级继承）让低优先级持锁者临时继承等待者的优先级，避免优先级反转
      - label: Proxy Execution
        text: 调度器让被阻塞的任务借一个「代理」继续运行（sched/proxy 系列，今日仍在 v34）
      - label: Sashiko
        text: 内核邮件列表上的 AI 代码评审机器人，以 sashiko-outbox-*@kernel.org 自动回帖指出缺陷
      - label: MIPI CCS
        text: MIPI Camera Command Set——用统一寄存器协议驱动多家 sensor 的标准；IMX376 走的就是这条路
      - label: FIM
        text: frame interval monitor，imx 采集驱动里的帧间隔监控机制（本次 v9 移除的对象）
      - label: AXI master
        text: AMBA 总线上的主设备接口；VOP2 通过它往内存读帧，复位时机与 IOMMU 顺序相关

  - type: closing
    tagline: "如果对你有用，点个赞，或转给需要的朋友。"
    source: "数据来源：lore.kernel.org（全内核 13 列表）· 数据截至 12-03 07:15 北京 · 北京时间"
---
