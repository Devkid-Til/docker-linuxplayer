---
title: "badblocks 32 贴大修：一个「单位误会」修出新 maintainer；AI 参与的 VP9 解码修复做到 bit-exact"
date: "2027-01-02"
desc: "01-02 雷达：badblocks v2 32 贴修单位换算并补 MAINTAINERS；meson VP9 10 贴（AI 辅助）bit-exact 通关；PCI ASPM D3cold 三连修；Rust 进 power_supply。"
column: "daily"
tags: ["media", "DRM", "mm", "PCI", "net", "fs", "Rust", "LSM", "block", "arch", "sched", "driver-core"]
blocks:
  - type: hook
    text: >-
      新年第一天的内核圈交出两份「耐心活」：<strong>badblocks 坏块表 32 贴大修</strong>——作者承认三年前重写时误解了一个单位，
      可能影响已写盘的 MD 阵列；以及 <strong>meson VP9 解码器 10 贴修复</strong>——分析、补丁、说明都由 AI 助手参与，
      真人拿软解码逐帧比对做到 bit-exact。

  - type: image
    src: "http://kernelplayer.oss-cn-beijing.aliyuncs.com/kernel-blog/2027-01-02/cover.png"
    alt: "封面 · 1月2日 · badblocks 32 贴大修与 AI 参与的 VP9 修复"

  - type: divider
    label: "📊 板块活跃度"
    kind: section
  - type: image
    src: "http://kernelplayer.oss-cn-beijing.aliyuncs.com/kernel-blog/2027-01-02/board-heat.png"
    alt: "板块活跃度条形图 · 01-02 近 24h"
  - type: paragraph
    text: >-
      数据窗口 01-01 06:52 ~ 01-02 06:48 北京（最近 24h）。各板块真实计数：net 236 · DRM 75 · media 58 · block 44 ·
      fs 30 · mm 24 · PCI 20 · LSM 7 · Rust 5 · arch 2 · rt 2 · virtio 0（合计 503）。
      <strong>block 从个位数冲到 44，几乎全靠 badblocks 32 贴大系列一己之力</strong>；net 依旧流量第一，多为节前积压修复。

  - type: divider
    label: "🎬 今日导读"
    kind: primary
  - type: toc
    items:
      - label: 头条
        text: badblocks v2 32 贴——坏块表单位换算全面修正，作者补进 MAINTAINERS
      - label: 头条
        text: meson VP9 10 贴——AI 助手参与分析写作，软解码逐帧比对 bit-exact
      - label: 板块
        text: media——venus HFI 3xx 内容保护 IOVA 修复、iris 错误恢复死锁消除
      - label: 板块
        text: DRM——amdgpu GPU 重置失败后的状态清理 RFC v3、mtk_hdmi 读 ELD 空指针竞态
      - label: 板块
        text: mm/PCI——KHO 交接状态进 sysfs 讨论、ASPM 在 D3cold 下保存状态三连修
      - label: 板块
        text: net/fs——网桥 MDB 按 cookie 记账 v4、ext4/xfs 同修 EOF 之后直接写的脏数据
      - label: 板块
        text: Rust/LSM/sched——power_supply 首个 Rust 抽象 RFC、apparmor 两连修、fair 推任务机制讨论
      - label: 机制
        text: KVM 嵌套影子栈 v3、libceph EC 直读 30 贴、kbuild 模块 BTF 跟随链接命令重生成
      - label: 速查
        text: bb->shift、show_existing_frame、D3cold/L1SS、MDB、CP IOVA、EOF folio

  - type: divider
    label: "💡 今日头条"
    kind: primary

  - type: headline
    title: "坏块表单位错了三年：badblocks 32 贴大修，作者把自己写进 MAINTAINERS"
    meta: "〔01-02 02:11 北京〕· [PATCH v2 00/32] badblocks: fixes and improvements · Coly Li"
    points:
      - label: 现状
        text: badblocks 是块层的坏块记录 API（MD RAID、nvdimm/pmem 等使用方）：对外接口按 sector（扇区）收发范围，内部表按 block（块）存偏移和长度；块大小由 bb->shift 定义（1ULL << shift 个扇区为一块）。
      - label: 痛点
        text: 作者 2023 年重写范围处理算法时，把 bb->shift 只当对齐要求，漏看了「它就是块大小」——set/clear/check 三条路径的扇区↔块换算全错。带非零坏块日志 shift 的 MD 阵列，可能已经把错误的块偏移和长度写进磁盘。
      - label: 方案
        text: v2 共 32 贴分五组：0001-0017 恢复三条路径的单位换算、补溢出与范围校验、修 MD data_offset/shift 处理并写清文档；0018-0019 清理合并逻辑；0020-0028 修状态标志与 IRQ 状态保存；0029-0030 修 null_blk configfs 读取与 pmem DAX 恢复步长；0031-0032 更新版权并把作者补进 MAINTAINERS。
      - label: 为什么
        text: 每个问题单独一贴、评论里给例子，方便逐贴评审；同时坦承本系列修不了历史遗留——已写盘的错误记录不做识别和修复，RAID1/RAID10 错误恢复等 4 类未解决问题如实列出留给后续。
      - label: 效益
        text: MD RAID1/RAID10 阵列的坏块标记与重同步长度计算回到正确轨道（含一个 v6.15 引入的截断、一个 v3.1 就存在的老 bug）；使用方拿到写清单位与返回值的 API 文档。
      - label: 下一步
        text: 系列带 stable 回移植建议（相关修复需打包回移，commit message 标注老内核前置依赖）；作者计划把 badblocks_set() 返回值从 bool 改 int、并评估用 RCU 重做同步。
    verdict: 「我的旧代码理解错了」写到这个颗粒度，再顺手把维护责任揽下——这是内核社区最标准的自我修正姿势；用 MD 软 RAID 的读者值得跟一下回移植结论。
    link: "https://lore.kernel.org/linux-block/<20270101181141.463524-1-colyli@fygo.io>/"

  - type: headline
    title: "AI 助手写的补丁修好了真解码器：meson VP9 十连修，逐帧比对 bit-exact"
    meta: "〔01-02 01:47 北京〕· [PATCH 00/10] media: meson: vdec: vp9: fix hidden frames, stalls and lost pictures"
    points:
      - label: 现状
        text: meson-vdec 是 Amlogic SoC 的 V4L2 stateless 视频解码驱动（staging），VP9 解码路径跑在固件上。VP9 有 show_existing_frame（隐藏帧/重复显示已有参考帧，常用于压缩重复画面）语法，固件对紧跟其后的包头处理有缺陷。
      - label: 痛点
        text: 在 X96 Mini（S905W）上，含隐藏帧的 VP9 流会解码出错、播放器冻结甚至整板卡死；丢图总发生在 show_existing_frame 包之后——固件会漏掉紧随的头部。
      - label: 方案
        text: 10 贴：patch 1 不再清 HEVC 核隔离（修整板冻结）、patch 2/3 修 CAPTURE buffer 已够时的死锁与起播停滞、patch 4-6 归还未用隐藏帧并处理 show_existing_frame、patch 7-9 等 CAPTURE buffer/等关键帧/解完整最后一帧、patch 10 绕开固件直接由驱动显示已有帧。
      - label: 为什么
        text: 验证方式值得抄作业：ffmpeg v4l2m2m 解码后与软解码逐帧比对——720p 600 帧含 279 个 show_existing_frame 连跑 14 次全部 bit-exact，H.264 与 VP9 混播 12 次无冻结；同时如实列出未测项（分辨率切换、10-bit、其他 SoC）与已知限制。
      - label: 效益
        text: 廉价 Amlogic 盒子的 VP9 播放从「随缘」变「可验证正确」；封面明确披露「分析、补丁与本文均由 AI 助手（Claude Code）完成」——真人负责提出现象、验证与拍板。
      - label: 下一步
        text: patch 10 的固件 workaround 为什么有效仍无官方解释（作者也不知道固件为何丢头），评审预计会盯这一点；同类「AI 产出+人工验证」的贡献模式正撞上 LSF/MM/BPF 在讨论的准入规则话题。
    verdict: AI 写补丁不新鲜，新鲜的是这份诚实：验证方法、未测项、AI 参与度全摊开——这恰好是社区正在成型的「工具产出准入」标准想要的样子。
    link: "https://lore.kernel.org/linux-media/<20270101174659.883-1-sancelot88@gmail.com>/"

  - type: divider
    label: "📰 media"
    kind: section

  - type: highlight
    title: "★ venus HFI 3xx 三连修：内容保护 IOVA 没留全，编码器 buffer 双提交"
    meta: "〔01-02 03:25 北京〕· [PATCH 0/3] media: venus: HFI 3xx CP IOVA, encoder buffer, and EOS fixes"
    points:
      - label: 定位
        text: 高通 venus 视频编解码驱动，HFI 3xx 固件接口（Venus 4.4）——SDM630（Moto X4）bring-up 中暴露的三连问题：内容保护（CP，给受保护视频留的隔离内存区）IOVA 区域没整块保留、编码器 capture buffer 管理与 m2m 双提交、流结束 EOS 事件丢失。
      - label: 做法
        text: 3 贴：核心层在 HFI 3xx 上保留完整 CP IOVA 区域；编码器改用静态 capture buffer 并修 m2m 双提交；处理未带标签的 EOS FBD 回包并向上抛 V4L2_EVENT_EOS。
      - label: 效益
        text: 老骁龙平台（SDM630/636/660 一代）的 venus 编解码向主线可用再补一块；EOS 修复让所有 v4l2 编码使用方的流收尾更稳。
    relevance: "和你相关：做 camera/编解码链路的人——CP IOVA 预留不足是典型的「安全世界内存布局」坑，值得对照自家平台的 reserved-memory 配置看一遍。"
    link: "https://lore.kernel.org/linux-media/<20270101-venus-hfi3xx-v1-0-9d1590128219@gmail.com>/"

  - type: highlight
    title: "★ iris 修错误恢复死锁：disable_irq 撞上自锁，core_init 状态也丢了"
    meta: "〔01-02 02:43 北京〕· [PATCH 0/2] media: iris: fix sys_error recovery and disable_irq() deadlock"
    points:
      - label: 定位
        text: 高通 iris 视频驱动（venus 的后继）错误恢复路径——固件报 sys_error 后，驱动在持锁状态下调 disable_irq()，而 IRQ 处理函数也要拿同一把锁，经典 A→B / B→A 自锁。
      - label: 做法
        text: 2 贴：重建 core_init_done 状态并在恢复期间持有 runtime PM 引用；disable_irq 移到锁外调用，同时保住 IRIS_CORE_ERROR 状态不被 core_init 覆盖。
      - label: 效益
        text: 固件崩溃后的自动恢复不再把整机挂死——「出错路径能走通」比「正常路径快」更影响口碑。
    relevance: "和你相关：做驱动的人对「持锁调 disable_irq」都该有条件反射——同步等 IRQ 处理函数退出，而对方要拿你的锁，这就是教科书死锁。"
    link: "https://lore.kernel.org/linux-media/<20270101184306.42173-1-nicola084@gmail.com>/"

  - type: more
    title: "更多动态"
    items:
      - link: "https://lore.kernel.org/linux-media/<20270101175802.59107-1-hujt25@mail2.sysu.edu.cn>/"
        text: "[PATCH v2 0/2] media: mediatek: vcodec: harden IPI instance validation and lifetime"
        time: "01-02 01:58"
      - link: "https://lore.kernel.org/linux-media/<20270101-ak7371-vcm-v1-0-cbd2bfee7e70@gmail.com>/"
        text: "[PATCH 0/2] media: i2c: ak7375: 新增 AK7371 VCM（音圈马达，驱动镜头对焦）支持"
        time: "01-02 03:25"
      - link: "https://lore.kernel.org/linux-media/<20270101134237.167203-1-surajsonawane0215@gmail.com>/"
        text: "[PATCH v2 0/3] media: i2c: 新增 SmartSens SC2336 图像传感器驱动"
        time: "01-01 21:43"
      - link: "https://lore.kernel.org/linux-media/<20270101-camss-tpg-1-0-v1-1-e953ae1c9fcb@oss.qualcomm.com>/"
        text: "[PATCH] media: qcom: camss: 新增 QCM2290 测试图案发生器（TPG，无传感器也可验证管线）"
        time: "01-01 09:07"
      - link: "https://lore.kernel.org/linux-media/<CAJn-UjXmw2giYW_7x5PwZoWC6ZskMx4jcNkywx6Qri2RGJ_e7g@mail.gmail.com>/"
        text: "GC5035/GC8034 传感器驱动（Chuwi Hi10 X1 平板）公开寻找接手维护者"
        time: "01-01 17:26"
      - link: "https://lore.kernel.org/linux-media/<20270101-hantro-hevc-tile-bufs-v1-0-d4670d050f40@gmail.com>/"
        text: "[PATCH 0/4] media: verisilicon: G2 解码器 buffer 尺寸校验（tile buffer 过小要重分配）"
        time: "01-01 08:20"
      - link: "https://lore.kernel.org/linux-media/<20270101-hevc-ref-idx-dpb-v1-0-4e0a5c5e8604@gmail.com>/"
        text: "[PATCH 0/2] media: HEVC: 参考帧缺失时不许拿它索引 DPB（cedrus/rkvdec 同修）"
        time: "01-01 08:17"
      - link: "https://lore.kernel.org/linux-media/<38771f16-8d63-4b67-9920-de15174055b9@alexanderwallau.de>/"
        text: "[BUG] ov2740: ThinkPad X1 Yoga Gen 7 上 LJCA I2C START 开机失败"
        time: "01-02 06:10"

  - type: divider
    label: "📰 DRM"
    kind: section

  - type: highlight
    title: "★ amdgpu：GPU 重置失败后的「烂摊子」清理 RFC v3"
    meta: "〔01-01 08:00 北京〕· [RFC PATCH v3 0/5] drm/amdgpu: fix the state left behind by a failed GPU recovery"
    points:
      - label: 定位
        text: amdgpu 的 GPU recovery（显卡挂死后的重置恢复）路径——恢复失败时，asic_reset_res 标志、display 锁、调度器状态全留在半成品状态，用户任务还继续往死卡上提交。
      - label: 做法
        text: 5 贴：重置失败先清 asic_reset_res；释放 display 锁；把用户 work 拦在恢复失败的卡之外；重启失败 GPU 的调度器；clear 跑不动时退回用 CPU 清 VRAM。
      - label: 效益
        text: 「恢复失败」从黑盒死态变成有定义的状态机出口——数据中心多卡场景（一张卡挂死不该拖死整机）直接受益。
    relevance: "和你相关：做显示/GPU 的人——错误路径状态机是驱动成熟度分水岭，这 5 贴是现成的对照清单。"
    link: "https://lore.kernel.org/dri-devel/<20270101000016.2000279-1-aaron.p.dyck@gmail.com>/"

  - type: highlight
    title: "★ mtk_hdmi：读 ELD 撞上拔线，空指针竞态两连修"
    meta: "〔01-02 06:06 北京〕· [PATCH 1/2] drm/mediatek: mtk_hdmi: Fix NULL pointer race when reading the ELD"
    points:
      - label: 定位
        text: mtk_hdmi 音频通路——ELD（EDID-Like Data，显示器音频能力描述）读取与热插拔并发：线刚拔掉，ELD 缓冲已释放，读取方拿到空指针。
      - label: 做法
        text: 2 贴：读 ELD 前校验指针有效性堵住竞态；桥使能后重新发出 plug-in 信号，保证状态机一致。
      - label: 效益
        text: 热插拔瞬间不再有机会触发 oops——消费类设备上这类竞态是返修率隐形杀手。
    relevance: "和你相关：做 HDMI/DSI 链路的人——「资源生命周期跟着插拔走」的代码，访问点都要问一句：此刻它还活着吗。"
    link: "https://lore.kernel.org/dri-devel/<20270101220602.159297-1-pmenzel@molgen.mpg.de>/"

  - type: more
    title: "更多动态"
    items:
      - link: "https://lore.kernel.org/dri-devel/<0eeb0cb6-4117-4cbd-9ba3-aa3faf7ec709@rock-chips.com>/"
        text: "[PATCH v13 00/23] Synopsys DisplayPort 控制器 Rockchip 平台改进（迭代到 v13）"
        time: "01-01 09:45"
      - link: "https://lore.kernel.org/dri-devel/<CAPM=9tw16ka9eCQxqXx7_8ZFZJudd3DcBV18WHi=U91c6ka_Wg@mail.gmail.com>/"
        text: "[git pull] drm fixes for 7.5-rc1（rc1 修复流持续，7.6 窗口物料同步排队）"
        time: "01-01 06:52"
      - link: "https://lore.kernel.org/dri-devel/<20270101140459.GA13251@linux.fritz.box>/"
        text: "[PULL] drm-misc-fixes 批量上路"
        time: "01-01 22:05"
      - link: "https://lore.kernel.org/dri-devel/<20270101134641.GA383686@ravnborg.org>/"
        text: "[PATCH] drm/etnaviv: MMUv1 上刷新纹理 TLB"
        time: "01-01 22:03"
      - link: "https://lore.kernel.org/lkml/<20270101190707.4299-1-socketcan@hartkopp.net>/"
        text: "[PATCH] Revert \"drm/amd/display: Enable Replay timing sync by default\"（默认开启被回退）"
        time: "01-02 03:07"
      - link: "https://lore.kernel.org/dri-devel/<20261231224332.55844-1-tsbol@icloud.com>/"
        text: "[PATCH v2 0/5] drm/vc4: 异步翻页（async page flip）生命周期与校验修复"
        time: "01-01 06:59"

  - type: divider
    label: "📰 mm"
    kind: section

  - type: highlight
    title: "★ KHO（kexec 交接）状态进 sysfs：v4 讨论聚焦 ABI 边界"
    meta: "〔01-01 13:56 北京〕· [PATCH v4 5/8] kho: expose handover status in sysfs"
    points:
      - label: 定位
        text: KHO（Kexec HandOver，内核热切换时把内存/状态交给新内核的机制）——v4 第 5 贴把交接状态暴露到 sysfs，评审讨论哪些该进 ABI、哪些只是调试信息。
      - label: 做法
        text: 通过 sysfs 节点报告交接状态；同时 v2 系列修 64 位子树属性读取（get_unaligned）与无 KHO 支持时的陈旧属性清理。
      - label: 效益
        text: 运维能直接看到「这次 kexec 交接带没带状态」——热升级可观测性补一块。
    relevance: "和你相关： sysfs 一旦进 ABI 就改不掉了——围观「什么该暴露」的讨论比看代码更能学内核决策方式。"
    link: "https://lore.kernel.org/linux-mm/<azc_6tdYxOyTBCbz@chrisdown.name>/"

  - type: highlight
    title: "★ khugepaged：collapse 回滚时把「没挂 buffer 的 folio」落下了"
    meta: "〔01-01 18:13 北京〕· [PATCH v2] mm/khugepaged: fix bufferless folio left behind on collapse rollback"
    points:
      - label: 定位
        text: khugepaged（透明大页后台合并线程）collapse 失败回滚路径——不带 buffer_head 的 folio（页缓存大页）在回滚时被遗漏，遗留在错误状态。
      - label: 做法
        text: v2：回滚时显式处理 bufferless folio，补上遗漏的清理。
      - label: 效益
        text: THP collapse 失败路径不再泄漏页状态——大页在高频合并/回滚场景下更稳。
    relevance: "和你相关：做内存相关调试的人——「失败回滚要覆盖所有分支」是 mm 代码最常见的坑型之一。"
    link: "https://lore.kernel.org/linux-mm/<tencent_B0B9599744017303A1706652EA3613ED6709@qq.com>/"

  - type: more
    title: "更多动态"
    items:
      - link: "https://lore.kernel.org/linux-mm/<20270101180132.2483710-1-bradley.morgan@linux.dev>/"
        text: "[PATCH 1/2] fork: 移除 max_threads_suggested 参数（死参数清理）"
        time: "01-02 02:01"
      - link: "https://lore.kernel.org/linux-mm/<20270101133109.748899-1-vineet789thakran@gmail.com>/"
        text: "[PATCH 1/5] mm: kmemleak: 拆分对象时忽略 KASAN 标签（5 贴系列讨论推进）"
        time: "01-01 21:31"
      - link: "https://lore.kernel.org/linux-mm/<20270102-mm-damon-pgidle-set-score-v1-1-f4fdd2ef3bf3@linux.dev>/"
        text: "[PATCH] mm/damon: pgidle_set 命中按冷页计分（页面空闲度评估更准）"
        time: "01-02 03:27"

  - type: divider
    label: "📰 PCI"
    kind: section

  - type: highlight
    title: "★ ASPM 三连修：设备在 D3cold 时读出来的 L1SS 状态别再存"
    meta: "〔01-01 08:10 北京〕· [PATCH v2 0/3] PCI/ASPM: fix the saved state when the configuration changes"
    points:
      - label: 定位
        text: PCI ASPM（链路电源管理）状态保存逻辑——设备进 D3cold（深度掉电，配置空间可能读回垃圾值）时读到的 L1SS（L1 子状态）寄存器值会被误存为「正常状态」，恢复时写回错误配置。
      - label: 做法
        text: v2 三贴：ASPM 配置变化时不保存 Link Disable；D3cold 中的设备不保存其 L1SS 读值；配置变化时更新所有 function 的已存状态。
      - label: 效益
        text: 现代笔记本/桌面挂起-恢复链路少一类「醒来链路训练失败」；USB4/雷电等热插拔隧道场景同样受益。
    relevance: "和你相关：调过 suspend/resume 链路问题的人都懂——「睡着时读寄存器」的返回值是不可信的，这次把这条纪律写进了 ASPM 核心。"
    link: "https://lore.kernel.org/linux-pci/<20270101001008.28142-1-rosenp@gmail.com>/"

  - type: more
    title: "更多动态"
    items:
      - link: "https://lore.kernel.org/linux-pci/<20270101223702.2292953-2-rathodpriyank@google.com>/"
        text: "[PATCH] PCI/portdrv: 移除/关机时把 RCiEP 从 RCEC 上解链"
        time: "01-02 06:37"
      - link: "https://lore.kernel.org/linux-pci/<azgRSk8DMX1fopMk@wunner.de>/"
        text: "[PATCH] PCI: pciehp: 端口挂起期间不要添新设备（竞态讨论推进）"
        time: "01-02 04:49"
      - link: "https://lore.kernel.org/linux-pci/<20270101095043.51419-1-oliver+list@schinagl.nl>/"
        text: "[PATCH v3] PCI/PM: 平台上电前恢复桥的总线号"
        time: "01-01 17:50"

  - type: divider
    label: "📰 net"
    kind: section

  - type: highlight
    title: "★ 网桥 MDB 按 cookie 记账：同一个组播成员，桥与 DSA 各算各的"
    meta: "〔01-02 06:12 北京〕· [PATCH net-next v4 0/3] net: bridge, dsa: track MDB memberships by cookie"
    points:
      - label: 定位
        text: 网桥 MDB（组播转发表）与 DSA（交换机驱动框架）的成员记账——同一组播组经多条路径加入时，引用计数口径不一致，删掉一条路径会把组也删没。
      - label: 做法
        text: v4 三贴：MDB 成员按 cookie（来源标识）记账，桥层与 DSA 各自跟踪自己那份成员关系，删除时只动自己的账。
      - label: 效益
        text: 复杂拓扑（桥套桥、DSA 级联）下组播成员增删不再互相误伤——家用路由/交换类设备直接受益。
    relevance: "和你相关：做网络设备的人——「同一资源多方引用」的标准解法就是按来源记账，这套模式在内核里反复出现。"
    link: "https://lore.kernel.org/netdev/<20270101-mdb-pair-v4-0-d83b0911ad3f@wizle.tech>/"

  - type: highlight
    title: "★ XDP 之后 skb 元数据没清：旧标记跟着新包跑"
    meta: "〔01-01 21:51 北京〕· [PATCH net 0/2] net: clear stale skb metadata after XDP"
    points:
      - label: 定位
        text: XDP（eXpress Data Path，驱动层快速包处理）转发/重定向路径——skb 从 XDP 回到协议栈时，部分元数据（如校验、隧道标记）残留旧值，影响后续处理。
      - label: 做法
        text: 2 贴：XDP 处理后统一清理 skb 残留元数据，避免旧标记污染新生命周期。
      - label: 效益
        text: XDP 与协议栈混用场景少一类「偶发怪包」——这类 bug 难复现，修在框架层一劳永逸。
    relevance: "和你相关：写过 XDP 程序的人值得自查——有没有假设过 skb 元数据是干净的。"
    link: "https://lore.kernel.org/netdev/<20270101135056.525311-1-omermetekaya0@gmail.com>/"

  - type: more
    title: "更多动态"
    items:
      - link: "https://lore.kernel.org/netdev/<2373938.1798842683@dhowells-thinkpadp1gen8.rmtgb.csb>/"
        text: "[PATCH net 0/7] rxrpc: RACK-TLP 修复（David Howells 持续推进）"
        time: "01-02 06:31"
      - link: "https://lore.kernel.org/netdev/<20270101202841.17175-1-kernel@fyffe.ca>/"
        text: "[PATCH net v3 0/2] r8169: 修系统挂起后链路恢复慢"
        time: "01-02 04:28"
      - link: "https://lore.kernel.org/netdev/<20270101120406.77840-1-nick.hainke@posteo.de>/"
        text: "[PATCH iwl-net 0/2] igb: i210 复位期间保住时钟"
        time: "01-01 20:04"

  - type: divider
    label: "📰 fs"
    kind: section

  - type: highlight
    title: "★ ext4 / xfs 同修一个病：直接写越过 EOF，脏数据和丢 mmap 写一起来"
    meta: "〔01-02 00:43 北京〕· [PATCH 0/2] ext4: stale data and lost mmap writes when a file grows past a mapped EOF folio"
    points:
      - label: 定位
        text: 页缓存与直接 I/O 交界——文件被 mmap 映射到 EOF folio 之后，一次 O_DIRECT 写越过 EOF 把文件拉长，页缓存里留下旧数据（stale data），随后的 mmap 写还可能丢失。
      - label: 做法
        text: 同一作者给 ext4、xfs 各发 2 贴：ext4 直接写越过 EOF 后清掉 EOF 块的残留页缓存数据并修 mmap 写丢失；xfs 对称地在越过 EOF 直接写后调用 pagecache_isize_extended()、先回写 EOF folio 再清零。
      - label: 效益
        text: 「mmap + O_DIRECT 混用」的数据库/存储类负载少一类静默数据错误——两个主流文件系统同一语义对齐。
    relevance: "和你相关：数据正确性 bug 不看热闹——混用 mmap 与直接 I/O 的应用（数据库、自研存储引擎）都该确认自己不在受影响序列上。"
    link: "https://lore.kernel.org/linux-fsdevel/<20270101164304.472307-1-karimjobeily@gmail.com>/"

  - type: more
    title: "更多动态"
    items:
      - link: "https://lore.kernel.org/lkml/<20270101-xfs-pnfs-delalloc-eof-v4-0-60e8e2cb3dcf@samsung.com>/"
        text: "[PATCH v4 0/2] xfs: 修 delalloc 与在途直接 I/O 上的 pNFS layout"
        time: "01-01 22:05"
      - link: "https://lore.kernel.org/lkml/<20270101114111.455182-1-karimjobeily@gmail.com>/"
        text: "[PATCH 0/2] f2fs: 修 i_size 处及越界的打洞（hole punching）"
        time: "01-01 19:41"
      - link: "https://lore.kernel.org/linux-fsdevel/<20270101092940.89283-1-wuchiachih@gmail.com>/"
        text: "[PATCH 0/2] hfsplus: 卷满时 rename 失败会丢目标文件"
        time: "01-01 17:29"

  - type: divider
    label: "📰 block"
    kind: section

  - type: more
    title: "更多动态"
    items:
      - link: "https://lore.kernel.org/linux-block/<20270101-ublk-batch-cancel-uaf-v1-1-7edf6de478a9@gmail.com>/"
        text: "[PATCH] ublk: 拿 evts_lock 之前不许遍历 splice 批量取列表（UAF 修复）"
        time: "01-01 08:16"
      - link: "https://lore.kernel.org/linux-block/<2e5ca3de.14140.1a2d1cb33bb.Coremail.klc666@csu.edu.cn>/"
        text: "[BUG] blk-mq: hctx 重分配失败时 blk_mq_map_swqueue() 空指针解引用"
        time: "01-01 23:08"
      - link: "https://lore.kernel.org/linux-block/<20270101080842.180698-1-manbing3@gmail.com>/"
        text: "[PATCH] nbd: 重连时在 tx_lock 外调 sk_set_memalloc()"
        time: "01-01 16:08"

  - type: divider
    label: "📰 Rust"
    kind: section

  - type: highlight
    title: "★ Rust 拿下又一个子系统：power_supply 抽象 + SMB347 充电器驱动 RFC"
    meta: "〔01-01 22:50 北京〕· [RFC PATCH 0/3] rust: power_supply class abstraction and SMB347 charger driver"
    points:
      - label: 定位
        text: Rust for Linux 的设备驱动版图扩张——这次是电源子系统：power_supply class（电池/充电器上报电量、状态的统一框架）的 Rust 抽象层。
      - label: 做法
        text: RFC 3 贴：先建 power_supply 的 Rust 抽象，再用它写出 SMB347 充电器驱动作为第一个真实消费者——「抽象+真实驱动」配套提交，避免空对空。
      - label: 效益
        text: 电池/充电器驱动作者多一条 Rust 路径；抽象层接受真实硬件检验后再谈推广。
    relevance: "和你相关：观察 Rust 进内核的方法论——每次都带一个真实驱动当「试婚对象」，这个节奏值得写驱动的人学。"
    link: "https://lore.kernel.org/rust-for-linux/<53318ccd-a8ce-4281-82aa-be54de156f71@ixit.cz>/"

  - type: divider
    label: "📰 LSM"
    kind: section

  - type: highlight
    title: "★ apparmor 两连修：策略更新期的 RCU UAF + 命名空间摘除前再校验"
    meta: "〔01-01 23:42 北京〕· [PATCH] apparmor: avoid RCU UAF in find_attach() during policy updates"
    points:
      - label: 定位
        text: apparmor 策略热更新路径——find_attach() 在 RCU 读侧拿到的对象可能已被并发策略替换释放（UAF）；另一条命名空间摘除路径缺少摘除前的链接关系再校验。
      - label: 做法
        text: 两贴：find_attach() 修正引用获取时序避开 UAF 窗口；命名空间移除前重新校验链接关系。
      - label: 效益
        text: 容器/沙箱高频换策略的场景（systemd-nspawn、snap 更新）少一类内核态崩溃面。
    relevance: "和你相关： RCU 读侧「拿到≠拥有」——引用计数与读侧锁的配合是内核并发的基本功。"
    link: "https://lore.kernel.org/linux-security-module/<179881814714.715276.2530017612498808078@otcaix.iscas.ac.cn>/"

  - type: divider
    label: "📰 sched / driver-core"
    kind: section

  - type: highlight
    title: "★ 自动化找 bug 大军压境：一天十余条死锁报告，社区开始讨论「准入规则」"
    meta: "〔01-01 23:48 北京〕· [BUG] thermal/drivers/imx: tz->lock deadlock 等十余条 + LSF/MM/BPF 准入议题"
    points:
      - label: 定位
        text: lkml 同日出现成批死锁报告（thermal/ASoC/wifi/iio/HID/RDMA 等十余条，同一清华邮箱发出）——静态并发分析工具初筛、人工复核、QEMU 复现，部分直接附修复补丁；Intel lkp 与 Inria 的锁注解报告同日也在刷屏。
      - label: 做法
        text: 报告按统一格式给出根因与锁循环链（如 thermal：mode_store() 持 tz->lock → disable_irq() 等线程化 handler → handler 也要拿 tz->lock）；社区侧，LSF/MM/BPF 2027 已立「工具发现的 bug 报告准入规则」议题，本窗口内有回应。
      - label: 效益
        text: 子系统维护者收到的是「可行动」的报告而非噪音；准入规则若成形，工具产出将从「泥沙俱下」进入「持证上岗」。
    relevance: "和你相关：如果你也在用 AI/静态分析辅助内核开发——今天这两条 meson/badblocks 正面案例与这批报告的格式，就是未来社区期待的模板。"
    link: "https://lore.kernel.org/lkml/<20270101154849.6278-1-wang-p23@mails.tsinghua.edu.cn>/"

  - type: more
    title: "更多动态"
    items:
      - link: "https://lore.kernel.org/lkml/<20270101123409.900929-1-ptilopsis@cuc.edu.cn>/"
        text: "[PATCH] sched/deadline: dl_server_timer() 别转发已重置的定时器"
        time: "01-01 20:34"
      - link: "https://lore.kernel.org/lkml/<azeBqIjZb9N1pz8U@scheduler.schedules>/"
        text: "[PATCH 11/20 v4] sched/fair: 公平调度推任务（push task）机制讨论推进"
        time: "01-01 20:39"
      - link: "https://lore.kernel.org/lkml/<20270101181340.570582-1-renich@evalinux.com>/"
        text: "[PATCH] selftests/sched: cs_forceidle_test 安装检查后再定计划"
        time: "01-02 02:13"

  - type: divider
    label: "📌 机制雷达：8 条跨域大改动"
    kind: primary
  - type: toc
    items:
      - label: badblocks 单位重构
        text: bb->shift 从「对齐要求」正名为「块大小」，三条路径换算全修 · <a href="https://lore.kernel.org/linux-block/<20270101181141.463524-1-colyli@fygo.io>/">原文</a>
      - label: VP9 固件绕行
        text: show_existing_frame 不再交给有缺陷的固件，驱动直接显示已有帧 · <a href="https://lore.kernel.org/linux-media/<20270101174659.883-1-sancelot88@gmail.com>/">原文</a>
      - label: PCI ASPM 状态纪律
        text: D3cold 下读到的 L1SS 不保存——「睡着时读寄存器不可信」写进核心 · <a href="https://lore.kernel.org/linux-pci/<20270101001008.28142-1-rosenp@gmail.com>/">原文</a>
      - label: KVM 嵌套影子栈
        text: v3 12 贴：EPT 违规上报影子栈访问（PFERR_SS），嵌套虚拟化 CET 支持推进 · <a href="https://lore.kernel.org/lkml/<20270101-nested-sss-v3-5-ec62e7267cd1@reusswig.codes>/">原文</a>
      - label: libceph EC 直读
        text: v4 30 贴：纠删码池直读与跨 zone 池迁移支持 · <a href="https://lore.kernel.org/lkml/<20270101-libceph-ec-direct-reads-pool-migration-v4-19-21712ffd582b@uk.ibm.com>/">原文</a>
      - label: kbuild BTF 重生成
        text: v3：链接命令变化时模块 BTF 跟着重生成，修增量构建陈旧 · <a href="https://lore.kernel.org/lkml/<20270101224022.804008-1-sashal@kernel.org>/">原文</a>
      - label: list 加固扩 hlist
        text: CONFIG_LIST_HARDENED 从 list 扩展到 hlist，完整性检查覆盖面扩大 · <a href="https://lore.kernel.org/lkml/<20270101182245.1976-1-sactransport2000@gmail.com>/">原文</a>
      - label: 趣闻：三进制移植
        text: arch/k3 RFC——探讨把 Linux 移植到 27-trit 平衡三进制架构（纯研究讨论，不求进主线） · <a href="https://lore.kernel.org/linux-arch/<CACtQf+5fRz3d7z4PBchPpT79jga0OAi4EXhcjGnr1r_yHG_8Tw@mail.gmail.com>/">原文</a>

  - type: divider
    label: "📖 本期概念速查"
    kind: primary
  - type: toc
    items:
      - label: bb->shift
        text: badblocks 表里「块」的大小指数——1<<shift 个扇区为一块；接口按扇区、存储按块，换算是本系列 bug 源头
      - label: show_existing_frame
        text: VP9 语法：不解新图、把已有参考帧再显示一次（压缩重复画面）；meson 固件对它后面的包头处理有缺陷
      - label: D3cold / L1SS
        text: PCI 电源状态：D3cold = 深度掉电（寄存器读值不可信）；L1SS = 链路 L1 低功耗子状态，恢复时要正确写回
      - label: MDB
        text: 网桥组播转发表——决定组播帧往哪些端口转发；多来源成员关系需按 cookie 分开记账
      - label: CP IOVA
        text: 内容保护内存的 I/O 虚拟地址区——给受保护视频（DRM 内容）留的隔离区，必须整块预留防越界
      - label: EOF folio
        text: 覆盖文件末尾的页缓存大页——直接 I/O 越过它写长文件时，页缓存旧数据与 mmap 写一致性是本期 ext4/xfs 同修的病

  - type: closing
    tagline: "如果对你有用，点个赞，或转给需要的朋友。"
    source: "数据来源：lore.kernel.org（全内核 13 列表）· 北京时间"
---
