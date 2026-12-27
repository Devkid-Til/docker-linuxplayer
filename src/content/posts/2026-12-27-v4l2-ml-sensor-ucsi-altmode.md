---
title: "V4L2 迎来「模式列表传感器」公共框架：高通把重复代码收口；USB-C altmode 35 贴落地 ucsi glink"
date: "2026-12-27"
desc: "12-27 雷达：高通 5 贴给 V4L2 加 mode-list sensor helper；USB-C altmode 35 贴 v2 落地 ucsi glink；PVR VM bind 7 贴收口。"
column: "daily"
tags: ["media", "DRM", "mm", "PCI", "net", "block", "arch", "driver-core"]
blocks:
  - type: hook
    text: >-
      今天值得花 3 分钟看两件事：<strong>V4L2 给「模式列表传感器」造了公共框架</strong>——高通把散在几十个 sensor
      驱动里的重复代码收口成 helper；以及 <strong>USB-C altmode 35 贴大改造</strong>，让 ucsi glink
      完整接管 DisplayPort/Thunderbolt 等非 USB 协议的协商。

  - type: image
    src: "http://kernelplayer.oss-cn-beijing.aliyuncs.com/kernel-blog/2026-12-27/cover.png"
    alt: "封面 · 12月27日 · V4L2 模式列表传感器框架与 USB-C altmode 改造"

  - type: divider
    label: "📊 板块活跃度"
    kind: section
  - type: image
    src: "http://kernelplayer.oss-cn-beijing.aliyuncs.com/kernel-blog/2026-12-27/board-heat.png"
    alt: "板块活跃度条形图 · 12-27 近 24h"
  - type: paragraph
    text: >-
      近 24h 各板块真实计数：net 156 · DRM 110 · media 48 · fs 33 · mm 27 · block 27 ·
      PCI 20 · rt 10 · arch 7 · Rust 6 · LSM 5 · virtio 0（合计 449）。
      <strong>合并窗第五天，热度继续回落但 net 与 DRM 仍是主力</strong>——media 因 v4l2-ml-sensor
      新框架与多款新 sensor 驱动回温，virtio 连续三日 T24 零流量。

  - type: divider
    label: "🎬 今日导读"
    kind: primary
  - type: toc
    items:
      - label: 头条
        text: V4L2 mode-list sensor helper 落地——高通把 sensor 驱动重复代码收口成公共框架
      - label: 头条
        text: USB-C altmode 35 贴 v2——DisplayPort/Thunderbolt 等非 USB 协议协商完整并入 ucsi glink
      - label: 板块
        text: SK Hynix Hi-1337 传感器驱动上路、uvcvideo probe 默认值先钳制再 SET_CUR
      - label: 板块
        text: amdgpu VRR flip 节奏修复、dw-rockchip L23 挂起超时不 fail
      - label: 板块
        text: net/sched 拒绝跨队列 re-grafting、nvmet-tcp TLS 握手安全取消 v2
      - label: 板块
        text: aoe 内存腐蚀两修、Apple M4 Pro/Max/M5 KVM 支持 RFT 阶段亮相
      - label: 机制
        text: mm readahead 大 folio RFC、PVR VM bind 7 贴收口（含 UAF 修复）
      - label: 速查
        text: mode-list sensor、CCI、altmode、UCSI、large folio、RFT

  - type: divider
    label: "💡 今日头条"
    kind: primary

  - type: headline
    title: "V4L2 给「模式列表传感器」造了公共框架：把散在几十个驱动里的重复代码收口"
    meta: "〔12-26 19:41 北京〕· [PATCH 0/5] v4l2: Add v4l2 mode-list sensor helper/framework · Johannes Goede (Qualcomm)"
    points:
      - label: 现状
        text: V4L2 摄像头 sensor 驱动大致分两派——「mode-list 型」预先声明所有支持的分辨率/lane/帧率组合，「自定义计算型」按参数现场算寄存器。前者占绝大多数（ov、imx、gc 系列都是），每来一个 sensor 就复制前一个驱动的骨架。
      - label: 痛点
        text: 模式切换、flip（镜像/翻转）、get_selection（裁剪信息）这些回调在 mode-list 驱动里高度雷同，但每个驱动都自己写一份——bug 一起复制，修一个共性问题要改几十个驱动，review 也重复消耗维护者时间。
      - label: 方案
        text: 高通 5 贴：1/5 定义 v4l2-ml-sensor 抽象（声明模式表即可注册）；2/5 加 flip 支持；3/5 加 get_selection；4/5 先把 ov2740 迁到 CCI 寄存器访问 helper；5/5 把 ov2740 完整迁到 v4l2-ml-sensor 作示范。
      - label: 为什么
        text: 把「数据与代码分离」做进框架层——mode 表是数据，驱动只声明数据，模式切换/flip/裁剪的通用控制流由框架处理；OV2740 当首个迁移对象，是为了用真实驱动证明抽象够用。
      - label: 效益
        text: 之后新 mode-list sensor 只需写「数据表 + 极少自定义逻辑」，代码量预期减半；修框架一个 bug 等于修所有 sensor，驱动 review 聚焦在数据表本身。
      - label: 下一步
        text: 5/5 当日已获 Intel 评审回复，讨论细节；关键是抽象边界——哪些 sensor 适合迁移、哪些必须自定义，会在 review 中定型。
    verdict: 这是 V4L2 子系统多年未见的「驱动范式」级改动——以后写 sensor 驱动的姿势要变，camera 方向的人值得照着 ov2740 的迁移路径学一遍。
    link: "https://lore.kernel.org/linux-media/<20261226114140.45586-1-johannes.goede@oss.qualcomm.com>/"

  - type: headline
    title: "USB-C altmode 35 贴大改造：DisplayPort/Thunderbolt 协商完整并入 ucsi glink"
    meta: "〔12-26 21:44 北京〕· [PATCH v2 00/35] usb: typec: ucsi: glink: merge in altmode support · Qualcomm"
    points:
      - label: 现状
        text: USB-C 口跑的不只是 USB——DisplayPort 视频、Thunderbolt 数据、HDMI 都靠 alternate mode（altmode）协商在同一根线上切换。Linux 侧 UCSI（USB Type-C 系统接口标准）是策略层，glink 是高通平台的传输层，两者组合一直没把 altmode 状态机完整并进来。
      - label: 痛点
        text: altmode 涉及 retimer（信号重定时芯片）、线缆 plug、USB4 端口配置、PPM（平台策略管理）退出后回 USB 等多条路径，各平台驱动各写各的——新平台接入等于重造一遍轮子，且与 UCSI 2.0 之前旧固件的兼容口径不一。
      - label: 方案
        text: 高通 v2 35 贴把 altmode 完整 merge 进 ucsi glink：typec 层处理 retimer（13/35）；ucsi 层确认线缆 plug 模式（21/35）、配置 USB4 端口（29/35）、加 ucsi_registered() 回调（31/35）、给 UCSI 2.0 之前的 altmode 状态加 quirk（32/35）；glink 层简化通知处理（33/35）；cros_ec_typec 改用 typec_enter_usb() 处理 USB4（26/35）。
      - label: 为什么
        text: 把 altmode 状态机从「各平台驱动各自实现」收口到 ucsi 框架——USB-C 上跑非 USB 协议已是常态，框架层一次到位，比让每家平台重复踩坑省得多。
      - label: 效益
        text: 笔记本扩展坞、Type-C 显示器、Thunderbolt 外设都是受益方；新平台接入成本下降，UCSI 旧固件兼容也有了统一处理点。
      - label: 下一步
        text: v2 已发出，USB/typec 与各平台 maintainer 评审是下一关；35 贴跨 usb/typec/platform/chrome 数个子系统，合并需要跨 maintainer 协调。
    verdict: USB-C 的「万能口」承诺要靠这类框架级改造兑现——35 贴看着多，但每一贴对应 altmode 状态机里一条具体路径，属于「不得不做的大系列」。
    link: "https://lore.kernel.org/lkml/<20261226-ucsi-glink-altmode-v2-0-1f61ceb72f8f@oss.qualcomm.com>/"

  - type: divider
    label: "📰 media"
    kind: section

  - type: highlight
    title: "★ SK Hynix Hi-1337 图像传感器驱动首次上路"
    meta: "〔12-26 18:39 北京〕· [PATCH 0/2] media: i2c: Add SK Hynix Hi-1337 image sensor driver"
    points:
      - label: 定位
        text: V4L2 sensor 驱动层——SK Hynix Hi-1337 是海力士的一款 CMOS 图像传感器，这是它首次向上游提交驱动。
      - label: 做法
        text: 0/2 系列：DT binding + 驱动本体；当日已获 Qualcomm 工程师两轮回复，讨论寄存器配置细节。
      - label: 效益
        text: 新 sensor 上游化让平台集成省去各厂商私有 patch；也是观察「新驱动该按什么范式写」的样本——未来会被建议迁移到 v4l2-ml-sensor。
    relevance: "和你相关：写 sensor 驱动的人直接相关——Hi-1337 是新驱动范例，且大概率会被 reviewer 建议改用刚落地的 mode-list 框架。"
    link: "https://lore.kernel.org/linux-media/<20261226-hi1337-v1-0-0304832682ab@dxdmail.cc>/"

  - type: highlight
    title: "★ uvcvideo：probe 默认值先钳制再 SET_CUR"
    meta: "〔12-26 20:00 北京〕· [PATCH] media: uvcvideo: clamp probe defaults before SET_CUR"
    points:
      - label: 定位
        text: UVC（USB Video Class，USB 摄像头通用协议）驱动 probe 路径——设备上报的默认值若超出协议允许范围，直接 SET_CUR 会被设备拒绝或行为异常。
      - label: 做法
        text: 单贴在 SET_CUR 之前先把 probe 拿到的默认值钳制（clamp）到合法区间。
      - label: 效益
        text: 修一类「摄像头插上报错或不工作」的兼容性问题；写法上给同类「先校验再下发」提供参考。
    relevance: "和你相关：调 UVC 摄像头的，这是排查「probe 就失败」类问题时要想到的检查点。"
    link: "https://lore.kernel.org/linux-media/<20261226-uvcvideo-clamp-probe-defaults-v1-1-fae9ebc3627b@tspmi.eu>/"

  - type: divider
    label: "📰 DRM"
    kind: section

  - type: highlight
    title: "★ PVR GPU VM bind 7 贴收口：修 UAF 并把 map/unmap 合成一条路径"
    meta: "〔12-27 03:06 北京〕· [PATCH v2 0/7] drm/imagination: Fix and consolidate the VM bind paths"
    points:
      - label: 定位
        text: Imagination PowerVR GPU 驱动的 VM bind（虚拟地址空间绑定）路径——drm/imagination 是较新的 PowerVR 开源驱动，bind 路径在成型期就要把语义定干净。
      - label: 做法
        text: v2 七贴：1/7 释放 bind 资源前 sync+flush MMU；2/7 GPUVM 切到 immediate mode；3/7 不再对 map/unmap 加 reservations 锁；4/7 修 MMU flush 之前释放 GEM 导致的 UAF；5/7 把 MMU op context 的 init/fini 从 allocation 拆出；6/7 修 unmap 失败时 pvr_vm_unmap_all() 死锁；7/7 把 map 与 unmap 合并为单一 bind 路径。
      - label: 效益
        text: 修掉一个真实 UAF 与一个真实死锁；bind 语义收敛到单一路径，比事后兼容旧行为省一大截债。
    relevance: "和你相关：做 GPU/加速器驱动的，这是新驱动在入主线前把 uAPI 语义定干净的样本——7 贴的顺序（先修 bug、再重构、后合并路径）值得对照。"
    link: "https://lore.kernel.org/linux-media/<20261227-pvr-vm-bind-v3-prep-v2-0-fb534da51a76@gmail.com>/"

  - type: highlight
    title: "★ amdgpu VRR：flip 等待节奏修复两贴"
    meta: "〔12-27 01:04 北京〕· [PATCH 0/2] drm/amd/display: Flips that wait for the longest frame with VRR"
    points:
      - label: 定位
        text: AMD DCN（Display Core Next）VRR（可变刷新率）路径——开启 VRR 时 flip（帧提交）节奏被拉长到等待最长帧，画面卡顿。
      - label: 做法
        text: 两贴：1/2 恢复 DCN 上的 flip 节流；2/2 允许 flip 提前结束 BTR（Below-The-Range）帧。当日已获评审机器人两轮回应。
      - label: 效益
        text: VRR 下的帧节奏回到设计意图，游戏/视频播放的流畅度恢复。
    relevance: "和你相关：做显示/图形栈的，VRR 与 flip 节奏的交互是显示 pipeline 里容易踩的边角。"
    link: "https://lore.kernel.org/dri-devel/<20261226-amdgpu-vrr-flips-v1-0-7e801f9b0810@gmail.com>/"

  - type: divider
    label: "📰 PCI"
    kind: section

  - type: highlight
    title: "★ dw-rockchip：L23 就绪超时不再让挂起失败"
    meta: "〔12-26 13:03 北京〕· [PATCH] PCI: dw-rockchip: Don't fail suspend if L23 ready times out"
    points:
      - label: 定位
        text: Rockchip 平台的 DesignWare PCIe 控制器驱动——挂起时等待对端进入 L2/L3 Ready 状态，超时后此前会让整个挂起失败。
      - label: 做法
        text: 单贴把 L23 Ready 超时从「致命错误」降级为「警告并继续」——对端不响应不代表链路一定异常，强制失败反而让系统无法休眠。
      - label: 效益
        text: RK 平台笔记本/平板的 suspend 成功率提升；消费级 PCIe 外设兼容性更宽容。
    relevance: "和你相关：做 RK3588 的直接相关——L23 超时是 RK PCIe 链路常见的兼容性边角，这贴是「如何优雅降级」的参考写法。"
    link: "https://lore.kernel.org/linux-pci/<20261226050249.3565-1-n482525715@163.com>/"

  - type: divider
    label: "📰 net"
    kind: section

  - type: highlight
    title: "★ net/sched：拒绝把已存在的 qdisc 重新挂到别的 TX 队列"
    meta: "〔12-27 01:25 北京〕· [PATCH] net/sched: reject re-grafting existing qdiscs onto another TX queue"
    points:
      - label: 定位
        text: 内核流量控制（tc）qdisc 挂载路径——qdisc（排队规则）一旦挂到某个 TX 队列，此前允许被 re-graft 到另一个队列，状态错乱。
      - label: 做法
        text: 单贴在 re-graft 路径上直接拒绝——已挂载的 qdisc 不允许被换队列，必须先卸下再挂。
      - label: 效益
        text: 堵住一类 tc 配置错误导致的状态错乱；语义更清晰，用户态工具行为更可预期。
    relevance: "和你相关：用 tc 做流量整形/隔离的，这是规则边界被收紧——旧脚本若依赖 re-graft 行为需要调整。"
    link: "https://lore.kernel.org/netdev/<7A-L0Vts7lD_c6_kIqAQGoW8RGKzQuxep8SUXWWuK09qoRSjTYP5xUEJ1MXu4r2g5pjlQlepGd_voPVshvTt4YrIlkDbPXfRDnI679Hiw5s=@proton.me>/"

  - type: highlight
    title: "★ nvmet-tcp：teardown 时安全取消挂起的 TLS 握手"
    meta: "〔12-26 19:41 北京〕· [PATCH v2 0/2] nvmet-tcp: cancel pending TLS handshakes safely on teardown"
    points:
      - label: 定位
        text: NVMe over Fabrics TCP target（nvmet）在 teardown 时的 TLS 握手处理——连接拆除过程中挂起的 TLS 握手若被取消不当，会泄漏资源或 panic。
      - label: 做法
        text: v2 两贴把 teardown 路径上的挂起 TLS 握手改为可安全取消——用取消语义而不是强行释放。
      - label: 效益
        text: 修一类存储 target 高并发 teardown 下的稳定性问题；数据中心 NVMe/TCP 部署直接受益。
    relevance: "和你相关：跑 NVMe/TCP 的存储工程师值得关注——TLS+teardown 是高并发存储的常见踩坑点。"
    link: "https://lore.kernel.org/netdev/<179828528297.375.18240648583500908070.nvmet-tcp-tls-teardown-v2-0@b4>/"

  - type: divider
    label: "📰 block"
    kind: section

  - type: highlight
    title: "★ aoe：两处内存腐蚀修复同日迭代到 v2"
    meta: "〔12-27 06:22 北京〕· [PATCH v2 0/2] aoe: two fixes for memory corruption"
    points:
      - label: 定位
        text: aoe（ATA over Ethernet，网络块设备协议）驱动——两处内存腐蚀问题同日修。
      - label: 做法
        text: v2 两贴：分别修两处独立路径上的内存访问错误；当日从 v1 迭代到 v2，说明评审在快速推进。
      - label: 效益
        text: 内存腐蚀是难定位的偶发崩溃源，修一处少一处；aoe 在数据中心/教育网仍有部署。
    relevance: "和你相关：写内核驱动的，这类「内存腐蚀两连修」是 code review 时要警惕的典型模式。"
    link: "https://lore.kernel.org/linux-block/<20261226222223.1613814-1-qwe.aldo@gmail.com>/"

  - type: divider
    label: "📰 arch"
    kind: section

  - type: highlight
    title: "★ Apple M4 Pro/M4 Max/M5 KVM 支持首次上路（RFT 阶段）"
    meta: "〔12-27 01:54 北京〕· [PATCH RFT 0/2] arm64: KVM support for Apple M4 Pro, M4 Max and M5"
    points:
      - label: 定位
        text: arm64 KVM（内核虚拟机）对 Apple Silicon 的支持——M4 系列是最新一代，此前 KVM 不识别这些 CPU part number。
      - label: 做法
        text: RFT 两贴：1/2 把 M4 Pro/M4 Max/M5 的 CPU part number 加进内核；2/2 把已有的 Apple Silicon CPU workaround 应用到这些新型号。RFT（Request For Test）意味着「代码有了，请有硬件的人帮忙测」。
      - label: 效益
        text: Apple Silicon 上游化又进一步——M4 系列 Mac 上跑 Linux 虚拟化（含 Asahi Linux 项目）有了入口。
    relevance: "和你相关：跟踪 ARM 虚拟化或 Apple Silicon 上游化的，这是新平台接入的标准第一步——加 part number + 应用已有 workaround。"
    link: "https://lore.kernel.org/lkml/<cover.1798307360.git.sinha.aryan03@gmail.com>/"

  - type: divider
    label: "📌 机制雷达：3 条跨域大改动"
    kind: primary
  - type: toc
    items:
      - label: mm readahead 大 folio RFC
        text: 把初始 readahead 窗口改用 large folio（多页合并单元），减少 page 元数据开销并提升顺序读吞吐 · <a href="https://lore.kernel.org/linux-mm/<20261226042743.1976694-1-chizhiling@163.com>/">原文</a>
      - label: KVM nested NPT PAE PDPTE shadowing 修复
        text: x86 MMU 嵌套虚拟化在 PAE 模式下 PDPTE 影子页处理修正，修一类 L1/L2 嵌套 guest 内存访问错乱 · <a href="https://lore.kernel.org/lkml/<20261226211924.49393-1-guido.iaquinti@gmail.com>/">原文</a>
      - label: NXP PCA9641 I2C 总线仲裁器 v5
        text: 新增 I2C 总线 master arbiter（多主仲裁器）驱动，让两个 I2C master 能安全共享同一条总线，迭代到 v5 · <a href="https://lore.kernel.org/lkml/<20261226221038.4069835-1-shivprakash.gupta@nxp.com>/">原文</a>

  - type: more
    title: 更多动态
    items:
      - text: "Rust DRM GEM：拒绝未对齐的对象大小"
        time: "12-27 04:36"
        link: "https://lore.kernel.org/rust-for-linux/<20261226203535.2443017-1-georgeandrout13@gmail.com>/"
      - text: "Rust device：修父设备生命周期假设"
        time: "12-27 02:05"
        link: "https://lore.kernel.org/rust-for-linux/<20261226180315.879739-1-georgeandrout13@gmail.com>/"
      - text: "virtiofs：每个请求方向用单个 scatterlist"
        time: "12-27 02:49"
        link: "https://lore.kernel.org/linux-fsdevel/<20261226184906.441754-1-nenkov2004@gmail.com>/"
      - text: "binfmt_elf：x86-64 原生路径批量访问 argv"
        time: "12-27 02:47"
        link: "https://lore.kernel.org/linux-mm/<20261226184613.441731-1-nenkov2004@gmail.com>/"
      - text: "vivid：修 crop selection 后 TPG stride"
        time: "12-27 06:44"
        link: "https://lore.kernel.org/linux-media/<20261226224413.30575-1-manuamarillo833@gmail.com>/"
      - text: "MIPS Alchemy：USB 块控制加 mutex 串行化"
        time: "12-27 00:29"
        link: "https://lore.kernel.org/linux-rt-devel/<20261226162935.2673378-1-f.fainelli@gmail.com>/"
      - text: "MIPS Cobalt：直连设备改用 level IRQ 处理"
        time: "12-27 00:27"
        link: "https://lore.kernel.org/linux-rt-devel/<20261226162747.2673267-1-f.fainelli@gmail.com>/"
      - text: "cifs：修 parse_reparse_native_symlink() 越界读"
        time: "12-27 06:28"
        link: "https://lore.kernel.org/lkml/<20261226222743.150682-1-kj2864@nyu.edu>/"

  - type: divider
    label: "📖 本期概念速查"
    kind: primary
  - type: toc
    items:
      - label: mode-list sensor
        text: 摄像头 sensor 的一种——预先声明所有支持的分辨率/lane/帧率组合成「模式表」，区别于按参数现场计算寄存器的「自定义计算型」。本期 V4L2 给这类传感器造了公共框架。
      - label: CCI
        text: Camera Control Interface——V4L2 里的寄存器访问 helper，基于 I2C 封装 sensor 常见的寄存器读写序列，免去各驱动重复实现。
      - label: altmode
        text: USB-C 的 alternate mode——让同一根 USB-C 线跑 DisplayPort/Thunderbolt/HDMI 等非 USB 协议的协商机制，是「万能口」的底层支柱。
      - label: UCSI
        text: USB Type-C Connector System Interface——OS 与 USB-C 端口控制器之间的标准接口，让策略层（用什么协议、给谁供电）与硬件解耦。
      - label: large folio
        text: 内核内存管理把多个连续物理页合并管理的单元（替代单页 page），减少元数据开销并提升大粒度操作效率——本期 mm 把它用在初始 readahead 窗口。
      - label: RFT
        text: Request For Test——内核补丁的一种状态标记：「代码写完了但作者没有完整测试环境，请有硬件/场景的人帮忙测」。本期 Apple M4 KVM 就是 RFT。

  - type: closing
    tagline: 如果对你有用，点个赞，或转给需要的朋友。
    source: "数据来源：lore.kernel.org（全内核 13 列表）· 数据截至 12-27 06:53 北京时间"
---
