---
title: "sensor 驱动迎来「收口件」：V4L2 mode-list 框架 5 贴首发；UCSI 35 贴把 altmode 并进 GLINK"
date: "2026-12-27"
desc: "12-27 雷达：高通 5 贴给 V4L2 加 mode-list sensor 框架、ov2740 首个迁移；UCSI 35 贴 v2 把独立 altmode 驱动并进 GLINK；v7.5 合并窗 PR 持续上路。"
column: "daily"
tags: ["media", "DRM", "mm", "net", "fs", "block", "Rust", "LSM", "sched"]
blocks:
  - type: hook
    text: >-
      今天值得花 3 分钟看两件事：<strong>V4L2 有了 mode-list sensor 框架</strong>——高通 5 贴把
      sensor 驱动复制了十几年的样板逻辑收口成公共 helper，ov2740 第一个迁移；以及
      <strong>UCSI 35 贴 v2</strong>，把独立的 altmode 驱动整个并进 GLINK。

  - type: image
    src: "http://kernelplayer.oss-cn-beijing.aliyuncs.com/kernel-blog/2026-12-27/cover.png"
    alt: "封面 · 12月27日 · V4L2 mode-list 框架与 UCSI altmode 合并"

  - type: divider
    label: "📊 板块活跃度"
    kind: section
  - type: image
    src: "http://kernelplayer.oss-cn-beijing.aliyuncs.com/kernel-blog/2026-12-27/board-heat.png"
    alt: "板块活跃度条形图 · 12-27 近 24h"
  - type: paragraph
    text: >-
      近 24h 各板块真实计数：net 201 · DRM 78 · media 49 · fs 39 · mm 38 · block 30 ·
      PCI 12 · rt 10 · Rust 9 · arch 7 · LSM 2 · virtio 0（合计 475）。
      <strong>net 连续第三日领跑，DRM 热度回落近半（144→78），media 升到第三</strong>——sensor
      框架与三条 sensor 线程同日活跃；virtio 连续三日 T24 零流量。

  - type: divider
    label: "🎬 今日导读"
    kind: primary
  - type: toc
    items:
      - label: 头条
        text: V4L2 mode-list sensor 框架 5 贴首发——sensor 样板逻辑收口成公共 helper
      - label: 头条
        text: UCSI GLINK 35 贴 v2——独立 altmode 驱动合并进主驱动，typec core 同步补语义
      - label: 板块
        text: SK Hynix Hi-1337 新 sensor 驱动获评审、vivid crop 双修、ov5693 评审续热
      - label: 板块
        text: msm/dp 三系列齐发 v4（HPD 状态/链路训练/non-aux eDP）、exynos 生命周期三连修
      - label: 板块
        text: MemAvailable 纳入可收缩 GPU 池页 RFC、readahead 起始窗口上大 folio
      - label: 机制
        text: RWF_WRITEBACK 新 flag、sched_proxy v4、device_shutdown tracepoints
      - label: 合并窗
        text: v7.5 窗口持续——i2c part 2、f2fs、SCSI、Hyper-V PR 上路
      - label: 速查
        text: mode-list、UCSI/altmode、RWF_WRITEBACK、MemAvailable、vxcan、housekeeping CPU

  - type: divider
    label: "💡 今日头条"
    kind: primary

  - type: headline
    title: "V4L2 迎来 mode-list sensor 框架：传感器样板逻辑第一次收口成公共 helper"
    meta: "〔12-26 19:41 北京〕· [PATCH 0/5] v4l2: Add v4l2 mode-list sensor helper/framework · Johannes Goede (Qualcomm)"
    points:
      - label: 现状
        text: 每个 camera sensor 驱动都带一张 mode 表（分辨率/帧率/lane 配置的排列组合），围绕它的 get_selection（报告裁剪/原生分辨率）与 flip（镜像/翻转）逻辑大同小异，十几年来每个驱动各写一遍。
      - label: 痛点
        text: 样板代码靠复制传播：同样的 crop 高度计算错误会在 s5k3m5、s5kjn1 里各修一遍（这两条修复今天还在列表里转），review 精力耗在与硬件无关的模板上。
      - label: 方案
        text: 高通 5 贴：1/5 建 v4l2-ml-sensor helper 核心（mode 表驱动通用行为）；2/5 加 flip 支持；3/5 加 get_selection；4/5 先把 ov2740 迁到 CCI 寄存器访问 helper；5/5 让 ov2740 成为首个 mode-list 框架用户。
      - label: 为什么
        text: 先建 helper、再拿一个真实驱动示范迁移路径，比一次性重写所有 sensor 驱动阻力小得多；ov2740 的转换同时回答了「老驱动怎么搬」。
      - label: 效益
        text: 新 sensor 驱动按模板写即可，review 焦点从样板回到硬件特性；同日发出的 SK Hynix Hi-1337 新驱动当天就收到 Johannes 的评审，框架与评审节奏正在对齐。
      - label: 下一步
        text: ov2740 是样板，若被接收，更多 sensor 会跟进迁移；做 sensor 驱动的人现在就可以对照 5/5 评估自己的驱动能省多少行。
    verdict: 传感器驱动「复制粘贴税」的第一次系统性收口；先 helper 后迁移的节奏，是低阻力的正确打法。
    link: "https://lore.kernel.org/linux-media/<20261226114140.45586-1-johannes.goede@oss.qualcomm.com>/"

  - type: headline
    title: "UCSI GLINK 35 贴 v2：独立的 altmode 驱动被整个并进主驱动"
    meta: "〔12-26 21:44 北京〕· [PATCH v2 00/35] usb: typec: ucsi: glink: merge in altmode support · Qualcomm"
    points:
      - label: 现状
        text: Type-C altmode（让 USB-C 口切到 DisplayPort/雷电模式）在 Qualcomm 平台上由独立的 pmic_glink_altmode 驱动处理，与 UCSI GLINK 主驱动分离，typec core 也只提供最基本的模式注册。
      - label: 痛点
        text: 两个驱动管同一条链路，模式进入/退出的状态对不齐；core 没有「已在模式里就别再进」的防护，mux（引脚复用切换）与 HPD 信号的时序也各驱动自理。
      - label: 方案
        text: 35 贴 v2 分三段：typec core 先补语义——已激活模式不重复进入、thunderbolt 给已激活模式补设 mux、模块引用计数平衡、新增 typec_enter_usb() 与 retimer 处理；UCSI 层跟随 PPM（平台策略管理器）的模式进出、把 USB/safe 状态归还 core；最后 34-35/35 把 pmic_glink_altmode 整个合并进 glink 并删除独立驱动。
      - label: 为什么
        text: altmode 状态机只有一份时，模式切换竞态才能根除；core 先补语义再搬家，cros_ec_typec、tipd 等其他 UCSI 实现同步受益。
      - label: 效益
        text: X1E/骁龙笔记本的 Type-C DP 输出与雷电对接统一走 UCSI core；状态一致性从「两个驱动对表」变成「一份状态机」。
      - label: 下一步
        text: v2 已发，USB/typec 维护者评审是下一关；35 贴的体量意味着合并窗内大概率还要再迭代一轮。
    verdict: 又一场「独立驱动收口进核心」——与昨天 DRM 面板朝向同一主题；35 贴里一半在还 core 的旧账，说明作者清楚合并的前提是语义先干净。
    link: "https://lore.kernel.org/lkml/<20261226-ucsi-glink-altmode-v2-0-1f61ceb72f8f@oss.qualcomm.com>/"

  - type: divider
    label: "📰 media"
    kind: section

  - type: highlight
    title: "★ SK Hynix Hi-1337 新 sensor 驱动首发，当日获评审"
    meta: "〔12-26 18:39 北京〕· [PATCH 0/2] media: i2c: Add SK Hynix Hi-1337 image sensor driver"
    points:
      - label: 定位
        text: V4L2 sensor 驱动层——SK Hynix Hi-1337 图像传感器的首版驱动（dt-bindings + 驱动两贴）。
      - label: 做法
        text: 首发当日，Qualcomm 的 Johannes Goede（mode-list 框架作者）即给出评审回复，讨论寄存器与模式表细节。
      - label: 效益
        text: 新 sensor 进主线的标准流程样本；恰逢 mode-list 框架首发，后续版本是直接参照还是继续手写样板，值得观察。
    relevance: "和你相关：写 sensor 驱动的，这条线程加 mode-list 系列就是当前最新的「驱动写法基线」。"
    link: "https://lore.kernel.org/linux-media/<20261226-hi1337-v1-0-0304832682ab@dxdmail.cc>/"

  - type: highlight
    title: "★ vivid 测试驱动 crop 双修：syzbot 报出 TPG 越界写"
    meta: "〔12-27 06:44 北京〕· [PATCH] media: vivid: Fix TPG stride after crop selection"
    points:
      - label: 定位
        text: vivid（虚拟视频设备，V4L2 的测试驱动）——crop 选择改变后 TPG（测试图案生成器）的行距没有同步，syzbot 报出 vmalloc 越界写。
      - label: 做法
        text: 修复 crop 后重算 TPG stride；同日另一贴修正 capture crop 时的 bytesperline 更新。
      - label: 效益
        text: vivid 是 V4L2 回归测试的基座，它的状态正确性直接影响整个子系统的可测性。
    relevance: "和你相关：用 vivid 做 V4L2 自测的，升一下再跑——crop 路径的旧版本会污染测试结果。"
    link: "https://lore.kernel.org/linux-media/<20261226224413.30575-1-manuamarillo833@gmail.com>/"

  - type: highlight
    title: "★ ov5693 模式切换/flip/autosuspend 系列评审续热"
    meta: "〔12-27 02:08 北京〕· [PATCH v4 0/5] media: i2c: ov5693: Fix mode changes, flips and autosuspend"
    points:
      - label: 定位
        text: ov5693 传感器驱动 v4——运行中改模式与 flip 的行为修正，叠加 runtime PM autosuspend 时机。
      - label: 做法
        text: 当日两轮新回复继续推敲 autosuspend 与 stream stop 的顺序，作者在逐条回应。
      - label: 效益
        text: 模式切换是 sensor 驱动最易出隐藏 bug 的路径，v4 把语义逐条钉死。
    relevance: "和你相关：做 sensor 模式切换的，这轮评审对话就是现成的边界条件清单。"
    link: "https://lore.kernel.org/linux-media/<20261226180506.28338-1-leonid.shutov.main@gmail.com>/"

  - type: divider
    label: "📰 DRM"
    kind: section

  - type: highlight
    title: "★ msm/dp 三系列齐发 v4：HPD 状态、链路训练、non-aux eDP"
    meta: "〔12-26 07:29 北京〕· [PATCH v4 0/6] drm/msm/dp: fix HPD state tracking, PHY lifecycle, and external/IRQ HPD（等三系列）"
    points:
      - label: 定位
        text: Qualcomm MSM DisplayPort 驱动——热插拔检测（HPD）状态机与 PHY 生命周期的系统性修复。
      - label: 做法
        text: 同一作者三系列齐发：v4 六贴修 HPD 状态追踪与 PHY 生命周期；v4 五贴修链路训练、stream 状态与 HPD IRQ 死锁；另两贴支持不走 aux-bus 的 eDP 面板与桥。
      - label: 效益
        text: HPD 是显示链路「拔插即崩」类 bug 的头号来源，状态机钉死后整套 DP/eDP 路径更稳。
    relevance: "和你相关：做显示链路的，HPD 状态机与 PHY 上下电顺序是同一类问题，这三系列可当对照手册。"
    link: "https://lore.kernel.org/dri-devel/<20261225232936.23323-1-gianfranco.mariotti94@gmail.com>/"

  - type: highlight
    title: "★ exynos 三连修：decon7/fimd/dpi 拆解顺序与引用生命周期"
    meta: "〔12-26 19:48 北京〕· [PATCH 0/3] drm/exynos: Fix decon7 teardown and bind error handling（等三系列）"
    points:
      - label: 定位
        text: 三星 exynos 显示驱动的设备拆解与绑定错误路径——decon7 teardown、fimd remove 顺序、dpi 的 panel_node 引用泄漏。
      - label: 做法
        text: 三系列同日发出，统一把 remove/bind 错误处理的对象生命周期钉正确。
      - label: 效益
        text: 反复 probe/remove 不再泄漏引用，错误路径不再留半截状态。
    relevance: "和你相关：remove 顺序与引用计数是所有 platform 驱动的通考题，exynos 这套是现成答案。"
    link: "https://lore.kernel.org/dri-devel/<20261226-drm-exynos-decon7-fixes-v1-0-96addf831c89@gmail.com>/"

  - type: highlight
    title: "★ fb-helper v7：被 blank 的输出在 restore/pan 后保持关闭"
    meta: "〔12-26 19:16 北京〕· [PATCH v7 0/3] drm/fb-helper: Keep blanked outputs off across restores and pans"
    points:
      - label: 定位
        text: DRM fb-helper 层——用户 blank（关屏）过的输出，在模式 restore 或 pan（画面平移）后被意外重新点亮。
      - label: 做法
        text: v7 三贴在状态恢复路径上保留 blank 标记，迭代到第七轮。
      - label: 效益
        text: 关屏语义跨操作一致，省电场景不再被 restore 打破。
    relevance: "和你相关：做显示电源管理的，blank 状态跨操作时的一致性这条系列给了完整修法。"
    link: "https://lore.kernel.org/dri-devel/<cover.1798282399.git.j@gnu.org>/"

  - type: divider
    label: "📰 mm"
    kind: section

  - type: highlight
    title: "★ MemAvailable 拟把可收缩 GPU 池页算进来"
    meta: "〔12-26 12:34 北京〕· [RFC PATCH] mm: include shrinkable GPU pool pages in MemAvailable"
    points:
      - label: 定位
        text: mm 与 GPU 子系统交界——MemAvailable（系统「还能拿出多少内存」的估值）不统计 GPU 内存池里可收缩的页。
      - label: 做法
        text: RFC 单贴提议把 shrinkable GPU pool pages 计入 MemAvailable，让估值反映真实可回收量。
      - label: 效益
        text: 跑图形/计算负载的系统，OOM 前的可用内存判断更准，减少误杀。
    relevance: "和你相关：做 GPU 内存管理的，这条 RFC 一旦走通，GPU 池的收缩接口就变成全系统可见的回收来源。"
    link: "https://lore.kernel.org/linux-mm/<110961a5-bc9e-4be2-bed2-10c3d8895a23@app.fastmail.com>/"

  - type: highlight
    title: "★ readahead 起始窗口拟直接上大 folio"
    meta: "〔12-26 12:28 北京〕· [RFC PATCH v1 0/2] mm/readahead: use large folios for initial windows"
    points:
      - label: 定位
        text: 页预读（readahead）——顺序读的预取窗口传统上从小页起步，再逐步放大。
      - label: 做法
        text: RFC 两贴让起始窗口直接使用 large folio，跳过小页爬升阶段。
      - label: 效益
        text: 大文件顺序读更早达到满带宽；folio 数量减少也降低 LRU/回收侧的管理开销。
    relevance: "和你相关：跑存储/多媒体顺序读负载的，这条 RFC 决定未来内核预读的起步档位。"
    link: "https://lore.kernel.org/linux-mm/<20261226042743.1976694-1-chizhiling@163.com>/"

  - type: highlight
    title: "★ zswap：LRU_STOP 时不再收缩其他节点"
    meta: "〔12-26 09:40 北京〕· [PATCH v1 -next] mm: zswap: stop shrinking other nodes on LRU_STOP"
    points:
      - label: 定位
        text: zswap（压缩交换缓存）的回收路径——单节点触发 LRU_STOP 时，回收动作会外溢到其他 NUMA 节点。
      - label: 做法
        text: 单贴把收缩范围限定在本节点。
      - label: 效益
        text: NUMA 机器上回收行为节点本地化，避免跨节点抖动。
    relevance: "和你相关：NUMA + zswap 组合的机器（大内存服务器），这条直接影响回收的确定性。"
    link: "https://lore.kernel.org/linux-mm/<20261226021001.3034727-1-caixinchen1@huawei.com>/"

  - type: divider
    label: "📰 net"
    kind: section

  - type: highlight
    title: "★ vxcan：跨命名空间的 can-gw 路由修复 v4"
    meta: "〔12-27 05:35 北京〕· [PATCH can v4 0/3] can: vxcan: fix can-gw routing across network namespaces"
    points:
      - label: 定位
        text: CAN 虚拟设备 vxcan 与 can-gw（CAN 网关）——帧跨网络命名空间转发时，接口索引与 hop 计数语义出错。
      - label: 做法
        text: v4 三贴：仅在跨命名空间时设置 can_iif 并重置 hop 计数，附带自测；v3 当日已获 CAN 维护者 Oliver Hartkopp 回复。
      - label: 效益
        text: 容器化 CAN 测试/车载网关场景下，跨 ns 路由行为可预期。
    relevance: "和你相关：车载/工业 CAN 用容器隔离测试环境的，这条修的就是网关转发的边界语义。"
    link: "https://lore.kernel.org/netdev/<20261226213526.238269-1-benjamin.aregger@kognetwork.ch>/"

  - type: highlight
    title: "★ PTP_SYS_OFFSET_EXTENDED 未初始化采样修复三贴"
    meta: "〔12-26 19:47 北京〕· [PATCH net 0/3] ptp: fix uninitialized sts in PTP_SYS_OFFSET_EXTENDED"
    points:
      - label: 定位
        text: PTP（精确时间协议）系统偏移采样路径——PTP_SYS_OFFSET_EXTENDED 返回的结构里有未初始化字段。
      - label: 做法
        text: 三贴修复采样结构初始化，Amazon 工程师发出。
      - label: 效益
        text: 用户态读到的偏移数据不再有随机残留，时延测量可信度回升。
    relevance: "和你相关：做时间同步/测量链路的，未初始化字段这类问题直接进 data path，值得对照自查。"
    link: "https://lore.kernel.org/netdev/<20261226114652.3854815-1-saeedb@amazon.com>/"

  - type: highlight
    title: "★ nvmet-tcp：拆解时安全取消挂起的 TLS 握手 v2"
    meta: "〔12-26 19:41 北京〕· [PATCH v2 0/2] nvmet-tcp: cancel pending TLS handshakes safely on teardown"
    points:
      - label: 定位
        text: NVMe over TCP 目标端——连接拆解时仍有挂起的 TLS 握手，存在释放后使用的窗口。
      - label: 做法
        text: v2 两贴把握手取消与拆解路径串行化。
      - label: 效益
        text: 存储目标端在高并发建拆连接时消掉一类崩溃面。
    relevance: "和你相关：跑 NVMe-oF 的，这条是 teardown 路径的标准修法样本。"
    link: "https://lore.kernel.org/netdev/<179828528297.375.18240648583500908070.nvmet-tcp-tls-teardown-v2-0@b4>/"

  - type: divider
    label: "📰 fs"
    kind: section

  - type: highlight
    title: "★ open 截断文件前先 break leases"
    meta: "〔12-26 16:52 北京〕· [PATCH] fs: break leases before truncating files on open"
    points:
      - label: 定位
        text: VFS open 路径——以截断方式 open 文件时，文件租约（lease，防其他进程读到半截状态的锁）没有先断开。
      - label: 做法
        text: 单贴把 break lease 提到截断之前。
      - label: 效益
        text: 依赖 lease 的一致性场景（NFS/SMB 服务端语义）少一个竞态窗口。
    relevance: "和你相关：做文件服务器或分布式存储语义的，open-截断-lease 的先后顺序这条给定了。"
    link: "https://lore.kernel.org/linux-fsdevel/<20261226085211.2926933-1-yifeichu24@gmail.com>/"

  - type: highlight
    title: "★ virtiofs：每个请求方向改用一条 scatterlist"
    meta: "〔12-27 02:49 北京〕· [PATCH] virtiofs: Use one scatterlist per request direction"
    points:
      - label: 定位
        text: virtiofs（虚拟机共享文件系统）请求路径——收发方向的 scatterlist（分散-聚集表）混用，增加管理复杂度。
      - label: 做法
        text: 单贴把请求的两个方向各自独立成一条 scatterlist。
      - label: 效益
        text: 请求路径数据结构简化，为后续性能优化铺路。
    relevance: "和你相关：跟踪 virtio 系列文件系统的，这条是请求路径简化的基础性改动。"
    link: "https://lore.kernel.org/linux-fsdevel/<20261226184906.441754-1-nenkov2004@gmail.com>/"

  - type: divider
    label: "📰 block"
    kind: section

  - type: highlight
    title: "★ aoe：内存腐蚀双修 v2"
    meta: "〔12-27 06:22 北京〕· [PATCH v2 0/2] aoe: two fixes for memory corruption"
    points:
      - label: 定位
        text: aoe（ATA over Ethernet）驱动——两处内存腐蚀问题。
      - label: 做法
        text: v2 两贴快速迭代（首版同日早些时候发出）。
      - label: 效益
        text: 老旧但仍在用的网络块设备协议消掉腐蚀面。
    relevance: "和你相关：维护遗留存储栈的，内存腐蚀类修复永远是最高优先级。"
    link: "https://lore.kernel.org/linux-block/<20261226222223.1613814-1-qwe.aldo@gmail.com>/"

  - type: highlight
    title: "★ null_blk：overwrite 不得绕过写缓存"
    meta: "〔12-27 05:59 北京〕· [PATCH] null_blk: don't let overwrites bypass the write cache"
    points:
      - label: 定位
        text: null_blk（块层测试设备）——overwrite 场景绕过了写缓存模拟，测试语义与真实设备不一致。
      - label: 做法
        text: 单贴修正 overwrite 路径走写缓存。
      - label: 效益
        text: 用 null_blk 测缓存行为的用例结果恢复可信。
    relevance: "和你相关：拿 null_blk 做块层测试的，这条修正直接影响你的测试有效性。"
    link: "https://lore.kernel.org/linux-block/<20261226215828.2573356-1-mc@raidlab.org>/"

  - type: divider
    label: "📰 Rust"
    kind: section

  - type: highlight
    title: "★ Rust DRM GEM：拒绝未对齐的 object size"
    meta: "〔12-27 04:36 北京〕· [PATCH] rust: drm: gem: reject unaligned object sizes"
    points:
      - label: 定位
        text: Rust DRM 绑定的 GEM（显存对象管理）——对象大小未对齐时的输入校验缺口。
      - label: 做法
        text: 单贴在创建路径拒绝未对齐尺寸。
      - label: 效益
        text: 把对齐约束前移到类型边界，错误用法在创建时即失败。
    relevance: "和你相关：写 Rust DRM 代码的，这是「约束进类型系统」的典型手法。"
    link: "https://lore.kernel.org/rust-for-linux/<20261226203535.2443017-1-georgeandrout13@gmail.com>/"

  - type: highlight
    title: "★ Rust device：修正 parent 设备的生命周期假设"
    meta: "〔12-27 02:05 北京〕· [PATCH] rust: device: fix parent device lifetime assumption"
    points:
      - label: 定位
        text: Rust device 核心抽象——对 parent 设备生命周期的假设与实际不符。
      - label: 做法
        text: 单贴修正引用关系；同作者同日还发出 cpufreq TableIndex→TableEntry 与 alloc 保留 ZST 对齐两贴。
      - label: 效益
        text: unsafe 边界上的生命周期错误是 Rust 内核代码最要命的缺陷类，修一处是一处。
    relevance: "和你相关：跟踪 Rust for Linux 的，这类生命周期修正就是读 unsafe 边界的活教材。"
    link: "https://lore.kernel.org/rust-for-linux/<20261226180315.879739-1-georgeandrout13@gmail.com>/"

  - type: divider
    label: "📰 LSM"
    kind: section

  - type: highlight
    title: "★ Landlock 网络权限与 cgroup sock_addr BPF 改写的边界讨论"
    meta: "〔12-26 11:30 北京〕· Landlock network rights and cgroup sock_addr BPF rewrites"
    points:
      - label: 定位
        text: Landlock（非特权沙箱 LSM）的网络权限与 cgroup sock_addr 挂点的 BPF 程序——两层网络管控叠加时语义谁说了算。
      - label: 做法
        text: 讨论串梳理 BPF 改写地址后 Landlock 规则的适用边界。
      - label: 效益
        text: 容器沙箱叠网络策略的场景，行为边界先吵清楚再写代码。
    relevance: "和你相关：做容器安全的，这类「两层策略叠加」的语义讨论比代码本身更值钱。"
    link: "https://lore.kernel.org/linux-security-module/<CALgo1C8EVgicLX8asW3D44carsBQencDMJ1vsgmK6qcLJuJuhQ@mail.gmail.com>/"

  - type: divider
    label: "📌 机制雷达：4 条跨域大改动"
    kind: primary
  - type: toc
    items:
      - label: RWF_WRITEBACK
        text: 新 RWF flag：提前启动回写但不驱逐页缓存（「写完还留着读」场景），当日已获一轮回复 · <a href="https://lore.kernel.org/linux-mm/<20261226023008.542985-1-farukozderim@gmail.com>/">原文</a>
      - label: sched_proxy v4
        text: 调度核心把「选中任务」与「donor 提交」分离，proxy 调度语义再进一步（RFC 第四轮） · <a href="https://lore.kernel.org/lkml/<20261227-sched-proxy-v4-1-0c32caf2e939@zohomail.com>/">原文</a>
      - label: device_shutdown tracepoints
        text: driver core 加设备关机 tracepoint（v3），关机路径首次可观测 · <a href="https://lore.kernel.org/lkml/<20261226121806.2713670-1-sangmoon.kim@samsung.com>/">原文</a>
      - label: arm64 livepatch 基础
        text: objtool/klp 在 arm64 上找 ftrace 调用点 v3 六贴——arm64 内核热补丁的地基工程 · <a href="https://lore.kernel.org/lkml/<20261226115523.224712-1-dongtai.guo@linux.dev>/">原文</a>

  - type: more
    title: 更多动态
    items:
      - text: "KVM nVMX 补嵌套 VM-Enter 客户态检查 v4 五贴"
        time: "12-27 00:40"
        link: "https://lore.kernel.org/lkml/<20261226164000.766825-1-youzih27@gmail.com>/"
      - text: "KVM x86/mmu 修嵌套 NPT PAE PDPTE 遮蔽两贴"
        time: "12-27 05:19"
        link: "https://lore.kernel.org/lkml/<20261226211924.49393-1-guido.iaquinti@gmail.com>/"
      - text: "arm64 KVM 支持 Apple M4 Pro/M4 Max/M5（RFT）"
        time: "12-27 01:54"
        link: "https://lore.kernel.org/lkml/<cover.1798307360.git.sinha.aryan03@gmail.com>/"
      - text: "pinctrl samsung 新增 zumapro SoC 支持五贴"
        time: "12-27 00:58"
        link: "https://lore.kernel.org/lkml/<20261226165841.95848-1-trijalsaha2012@gmail.com>/"
      - text: "i2c 子系统 v7.5 第二批 PR 上路（含 NXP PCA9641 总线仲裁器 v5）"
        time: "12-27 04:13"
        link: "https://lore.kernel.org/lkml/<azAcK1Wjt9JKc1Je@zenone.zhora.eu>/"
      - text: "f2fs for 7.5-rc1 PR 上路"
        time: "12-27 03:53"
        link: "https://lore.kernel.org/lkml/<azAbL-7gBnrs0lfp@google.com>/"
      - text: "blk-mq：hctx cpumask 为空时派发 kworker 到 housekeeping CPU v6"
        time: "12-27 01:27"
        link: "https://lore.kernel.org/linux-block/<20261226172701.1185552-1-atomlin@atomlin.com>/"
      - text: "binfmt_elf：x86-64 原生路径批量读取 argv"
        time: "12-27 02:47"
        link: "https://lore.kernel.org/linux-mm/<20261226184613.441731-1-nenkov2004@gmail.com>/"

  - type: divider
    label: "📖 本期概念速查"
    kind: primary
  - type: toc
    items:
      - label: mode-list sensor
        text: camera sensor 驱动里「支持哪些分辨率/帧率模式」的表——本期 V4L2 新框架把它从各驱动的私有实现收口成公共 helper。
      - label: UCSI / altmode
        text: UCSI 是操作系统与 Type-C 接口固件（PPM）通话的标准协议；altmode 是让 USB-C 口切到 DisplayPort/雷电等备选模式的机制。
      - label: RWF_WRITEBACK
        text: 本期 RFC 提议的新 read/write flag：提前启动页缓存回写但不驱逐页面，服务「写完还要继续读」的负载。
      - label: MemAvailable
        text: /proc/meminfo 里「估计还能拿出多少内存」的值，OOM 判断与负载调度都看它——本期有 RFC 要把可收缩 GPU 池页算进来。
      - label: vxcan
        text: 虚拟 CAN 设备对，成对出现、互相转发 CAN 帧，容器里做 CAN 协议测试的标配。
      - label: housekeeping CPU
        text: 内核里专门跑后台杂务的 CPU（与跑实时/专核任务的 CPU 隔离），块层这次把无人认领的 kworker 派给它。

  - type: closing
    tagline: 如果对你有用，点个赞，或转给需要的朋友。
    source: 数据来源：lore.kernel.org（全内核 13 列表）· 数据截至 12-27 06:53 北京时间
---
