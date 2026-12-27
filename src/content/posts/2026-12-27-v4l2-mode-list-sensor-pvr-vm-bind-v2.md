---
title: "V4L2 迎来「模式清单」传感器公共框架；PowerVR VM bind 修复 24 小时内迭代 v2"
date: "2026-12-27"
desc: "12-27 雷达：V4L2 新增 mode-list 传感器公共框架 5 贴；PowerVR VM bind 修复系列一天内出 v2；v7.5 合并窗 f2fs/i2c PR 上路。"
column: "daily"
tags: ["media", "DRM", "mm", "PCI", "net", "fs", "block", "arch", "Rust", "LSM", "sched"]
blocks:
  - type: hook
    text: >-
      今天值得花 3 分钟看两件事：<strong>V4L2 终于有了 mode-list 传感器公共框架</strong>——mode/flip/selection
      三件套收进核心 helper，传感器驱动可以砍掉一大块样板代码；以及 <strong>PowerVR VM bind 修复系列
      24 小时内从讨论迭代到 v2</strong>，UAF、挂死、锁序一口气修了七贴。

  - type: image
    src: "http://kernelplayer.oss-cn-beijing.aliyuncs.com/kernel-blog/2026-12-27/cover.png"
    alt: "封面 · 12月27日 · V4L2 模式清单框架与 PowerVR VM bind v2"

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
      <strong>合并窗周末，流量继续回落</strong>——net 与 DRM 仍是主力，media 被 v4l2-ml-sensor
      新框架与一串 sensor 驱动顶到第三，virtio 连续三日 T24 零流量。

  - type: divider
    label: "🎬 今日导读"
    kind: primary
  - type: toc
    items:
      - label: 头条
        text: V4L2 mode-list 传感器公共框架 5 贴——mode/flip/selection 收进核心 helper
      - label: 头条
        text: PowerVR VM bind 修复系列 v2——UAF、挂死、锁序七贴，昨日讨论今日成稿
      - label: 板块
        text: SK Hynix Hi-1337 新传感器驱动当日获评审、vivid TPG stride 修复呼应 syzbot 报告
      - label: 板块
        text: AMD VRR 翻页节流恢复两贴、fb-helper 熄屏状态跨恢复保持 v7、MSM MDSS 复位 v9
      - label: 板块
        text: nvmet-tcp 安全拆除 TLS 握手、PTP 采样时间戳初始化三贴、AMD USB4 PME 讨论升温
      - label: 机制
        text: sched proxy 任务选择与提交分离 v4、KVM 嵌套 NPT 的 PAE PDPTE 修复、RWF_WRITEBACK 提案
      - label: 合并窗
        text: v7.5 窗口持续——f2fs for 7.5-rc1、i2c part 2 两个 PR 上路
      - label: 速查
        text: mode-list sensor、VM bind/GPUVM、VRR/BTR、PAE PDPTE、RWF_WRITEBACK、Landlock

  - type: divider
    label: "💡 今日头条"
    kind: primary

  - type: headline
    title: "V4L2 迎来「模式清单」传感器公共框架：mode/flip/selection 三件套收进核心"
    meta: "〔12-26 19:41 北京〕· [PATCH 0/5] v4l2: Add v4l2 mode-list sensor helper/framework · Qualcomm"
    points:
      - label: 现状
        text: 市面上大量传感器驱动是「模式清单」式——寄存器表按分辨率/帧率列好几组，驱动在 mode 之间切换。这类驱动的 mode 枚举、flip（镜像/翻转）、selection（裁剪）回调写法高度雷同，却各写各的。
      - label: 痛点
        text: 同一份样板逻辑在几十上百个 sensor 驱动里复制粘贴，行为细节参差不齐；修一个公共 bug 要满树改，新驱动作者又把同样的坑踩一遍。
      - label: 方案
        text: Qualcomm 5 贴：新增 v4l2-ml-sensor 公共 helper（1/5），内置 flip 支持（2/5）与 get_selection 支持（3/5）；ov2740 作为首个用户，先转 CCI 寄存器访问 helper（4/5）再整体迁到 v4l2-ml-sensor（5/5）。
      - label: 为什么
        text: 选一个真实驱动同步迁移，而不是先空降框架再找用户——ov2740 的迁移 diff 就是框架价值的直接证据：驱动只声明能力表，回调实现全删。
      - label: 效益
        text: 以后写 mode-list 类传感器驱动，mode/flip/selection 不再需要手写回调；维护者审这类驱动时只看数据表，不看样板逻辑。
      - label: 下一步
        text: 首发版本，当日已获评审机器人回应；能否进 media-next 取决于维护者对 helper API 边界的认可，后续会有更多传感器迁移跟进。
    verdict: V4L2 子系统「识别样板、沉淀 helper」的又一次标准动作——对写 sensor 驱动的人是实打实的减负，值得照抄模式。
    link: "https://lore.kernel.org/linux-media/<20261226114140.45586-1-johannes.goede@oss.qualcomm.com>/"

  - type: headline
    title: "PowerVR VM bind 修复 24 小时出 v2：UAF、挂死、锁序一口气七贴"
    meta: "〔12-27 03:06 北京〕· [PATCH v2 0/7] drm/imagination: Fix and consolidate the VM bind paths"
    points:
      - label: 现状
        text: Imagination PowerVR 驱动的 VM bind（把 GPU 缓冲区绑进显存虚拟地址空间）走 GPUVM 框架，map/unmap 各自成路径。昨日 v1 七贴刚引发维护者讨论，今天 v2 就整系列重发。
      - label: 痛点
        text: 三条真实缺陷叠加：MMU flush 之前 GEM 对象可能已被释放（use-after-free）；unmap 失败时 pvr_vm_unmap_all() 会挂死；map/unmap 路径外围还捏着 reservation 锁，锁序复杂且易错。
      - label: 方案
        text: v2 七贴：释放 bind 资源前先同步并 flush MMU（1/7）；GPUVM 切到 immediate 模式（2/7）；map/unmap 不再外围锁 reservation（3/7）；修 MMU flush 前的 GEM UAF（4/7）；MMU op 上下文的 init/fini 与分配解耦（5/7）；修 unmap 失败挂死（6/7）；最后把 map/unmap 归并进同一条 bind 路径（7/7）。
      - label: 为什么
        text: 顺序就是依赖链：先把并发正确性修好（1-6），第七贴才敢把两条路径合并——合并是目的，修复是前提，倒过来做就是把 bug 固化进新结构。
      - label: 效益
        text: 驱动成型期就把 bind 语义与锁序定干净，避免进主线后为兼容旧行为背债；GPUVM immediate 模式让失效时机可预期。
      - label: 下一步
        text: v2 已获评审回应（当日 dri-devel 有逐贴回复）；这是 vm_bind v3 的预备系列，后面还有正主。
    verdict: 新驱动入主线前的「语义定型期」是最值得看的时候——bug 修在 uAPI 冻结之前，每一贴都是以后不用还的债。
    link: "https://lore.kernel.org/linux-media/<20261227-pvr-vm-bind-v3-prep-v2-0-fb534da51a76@gmail.com>/"

  - type: divider
    label: "📰 media"
    kind: section

  - type: highlight
    title: "★ SK Hynix Hi-1337 图像传感器新驱动，当日获 Qualcomm 评审"
    meta: "〔12-26 18:39 北京〕· [PATCH 0/2] media: i2c: Add SK Hynix Hi-1337 image sensor driver"
    points:
      - label: 定位
        text: V4L2 sensor 驱动层——SK Hynix Hi-1337 的首次主线投递，含 dt-bindings 与驱动两贴。
      - label: 做法
        text: 首发两贴上路，当日即收到 Qualcomm 方面两轮评审回复，就寄存器与模式配置细节往返。
      - label: 效益
        text: 又一款主流厂传感器进入主线候选；首贴当日有评审，说明该驱动在厂商间有真实使用者。
    relevance: "和你相关：新 sensor 驱动首投 + 当日评审，是观察「新驱动怎么过 media 评审关」的现行样本。"
    link: "https://lore.kernel.org/linux-media/<20261226-hi1337-v1-0-0304832682ab@dxdmail.cc>/"

  - type: highlight
    title: "★ vivid TPG stride 修复：与当日 syzbot 越界写报告同源"
    meta: "〔12-27 06:44 北京〕· [PATCH] media: vivid: Fix TPG stride after crop selection"
    points:
      - label: 定位
        text: vivid（V4L2 虚拟测试驱动）的 TPG（测试图案发生器）——crop selection 改变后 stride（行字节数）未同步更新。
      - label: 做法
        text: 单贴在 crop 变更后重算 stride；同日另有「capture crop 时更新 bytesperline」一贴，而 syzbot 白天刚报出 tpg_fill_plane_pattern 的 vmalloc 越界写——三者指向同一块区域。
      - label: 效益
        text: vivid 是 V4L2 的回归测试基座，它自身的内存安全直接关系到整个子系统的测试可信度。
    relevance: "和你相关：syzbot 报告 → 当天出修复，是「模糊测试闭环」的教科书节奏；做 V4L2 的可以用 vivid 复现同类 stride 问题。"
    link: "https://lore.kernel.org/linux-media/<20261226224413.30575-1-manuamarillo833@gmail.com>/"

  - type: divider
    label: "📰 DRM"
    kind: section

  - type: highlight
    title: "★ AMD VRR 翻页节流恢复：等最长帧，也允许提前结束"
    meta: "〔12-27 01:04 北京〕· [PATCH 0/2] drm/amd/display: Flips that wait for the longest frame with VRR"
    points:
      - label: 定位
        text: AMD 显示控制器 DCN 的 VRR（可变刷新率）路径——翻页（flip）提交节流在 VRR 下被绕过，帧 pacing 失控。
      - label: 做法
        text: 两贴：恢复 DCN 上 VRR 场景的 flip 节流（1/2）；同时允许一次 flip 提前结束当前 BTR（below-the-range，低帧率补偿）帧（2/2），不卡死在最长帧上。
      - label: 效益
        text: 游戏/VRR 场景下帧节奏重新可预期，同时保留低帧率补偿的响应性。
    relevance: "和你相关：做显示或游戏栈性能分析的，VRR + flip 节流的交互是帧率抖动的高发区。"
    link: "https://lore.kernel.org/dri-devel/<20261226-amdgpu-vrr-flips-v1-0-7e801f9b0810@gmail.com>/"

  - type: highlight
    title: "★ fb-helper v7：被熄屏的输出，恢复与平移后保持熄灭"
    meta: "〔12-26 19:16 北京〕· [PATCH v7 0/3] drm/fb-helper: Keep blanked outputs off across restores and pans"
    points:
      - label: 定位
        text: fbcon/fb-helper 层——用户熄屏（blank）后，一次模式恢复或控制台平移就把屏幕重新点亮，状态被悄悄吃掉。
      - label: 做法
        text: v7 三贴：fbcon 让 framebuffer 的 blank 状态跟随控制台（1/3），fb-helper 在恢复（2/3）与平移（3/3）路径上保持熄屏输出不点亮。迭代到第七版，维护者当日继续逐贴评审。
      - label: 效益
        text: 省电策略与无人值守场景的屏幕状态终于「说到做到」，不再被框架内部动作破坏。
    relevance: "和你相关：做终端/工控显示整机的，blank 状态持久性是用户能直接感知的正确性。"
    link: "https://lore.kernel.org/dri-devel/<cover.1798282399.git.j@gnu.org>/"

  - type: highlight
    title: "★ MSM MDSS v9：DT 里描述的所有块复位都要执行"
    meta: "〔12-26 11:20 北京〕· [PATCH v9 0/3] drm/msm/mdss: reset all block resets described in DT"
    points:
      - label: 定位
        text: 高通显示子系统 MDSS 的复位路径——驱动只复位了部分块，DT 里描述的第二个块复位被忽略。
      - label: 做法
        text: v9 三贴：mdss-common bindings 描述附加块复位（1/3）、驱动改为复位 DT 描述的全部块（2/3）、sm8750 补上第二个 MDSS 块复位描述（3/3）。迭代到第九版。
      - label: 效益
        text: 新平台（sm8750）显示复位的硬件语义与 DT 描述对齐，消除「半复位」带来的状态残留。
    relevance: "和你相关：做高通平台显示 bring-up 的，MDSS 复位个数不对是花屏/挂死的经典根因之一。"
    link: "https://lore.kernel.org/dri-devel/<20261226032022.2058653-1-xiaqinghuan@mail.ustc.edu.cn>/"

  - type: divider
    label: "📰 mm"
    kind: section

  - type: highlight
    title: "★ readahead 初始窗口改用大 folio"
    meta: "〔12-26 12:28 北京〕· [RFC PATCH v1 0/2] mm/readahead: use large folios for initial windows"
    points:
      - label: 定位
        text: 页缓存预读路径——首次预读窗口仍按小页拼装，大 folio 化的红利没吃到「冷启动」这一段。
      - label: 做法
        text: RFC 两贴：异步预读标记不再落在前一个 folio 里（1/2），初始预读窗口直接用大 folio（2/2）。
      - label: 效益
        text: 顺序读的首段延迟与页表/缺页开销同步下降，文件首读场景（冷启动、媒体打开）直接受益。
    relevance: "和你相关：做大 folio 迁移或关注 IO 延迟的，预读窗口是 folio 化版图上值得盯的一块。"
    link: "https://lore.kernel.org/linux-mm/<20261226042743.1976694-1-chizhiling@163.com>/"

  - type: highlight
    title: "★ zswap：LRU_STOP 时不再拖其他节点一起收缩"
    meta: "〔12-26 09:40 北京〕· [PATCH v1 -next] mm: zswap: stop shrinking other nodes on LRU_STOP"
    points:
      - label: 定位
        text: zswap（压缩换出缓存）的回收路径——某个节点 LRU 扫到停止标记时，回收循环仍在收缩其他节点。
      - label: 做法
        text: 单贴：遇到 LRU_STOP 即停，不把收缩动作蔓延到别的 NUMA 节点。
      - label: 效益
        text: NUMA 机器上 zswap 回收的作用域回到本节点，避免跨节点无谓回收引发的抖动。
    relevance: "和你相关：跑 NUMA + zswap 的服务器，这条修的是「回收越界」这一类隐蔽抖动源。"
    link: "https://lore.kernel.org/linux-mm/<20261226021001.3034727-1-caixinchen1@huawei.com>/"

  - type: divider
    label: "📰 net"
    kind: section

  - type: highlight
    title: "★ nvmet-tcp：拆除时安全取消进行中的 TLS 握手"
    meta: "〔12-26 19:41 北京〕· [PATCH v2 0/2] nvmet-tcp: cancel pending TLS handshakes safely on teardown"
    points:
      - label: 定位
        text: NVMe over TCP 的拆除路径——连接 teardown 时，挂起的 TLS 握手回调可能踩着已释放的结构。
      - label: 做法
        text: v2 两贴：net/handshake 层在握手回调期间 pin 住消费者模块（1/2），nvmet-tcp 拆除时取消未完成的握手（2/2）。
      - label: 效益
        text: 存储 Target 端热拔/重建连接场景消除一类 use-after-free 窗口。
    relevance: "和你相关：做 NVMe-oF 或内核 TLS 的，handshake 与消费者模块的生命周期契约是这次改动的核心。"
    link: "https://lore.kernel.org/netdev/<179828528297.375.18240648583500908070.nvmet-tcp-tls-teardown-v2-0@b4>/"

  - type: highlight
    title: "★ PTP_SYS_OFFSET_EXTENDED：每个采样的时间戳数组终于初始化"
    meta: "〔12-26 19:47 北京〕· [PATCH 0/3] ptp: fix uninitialized sts in PTP_SYS_OFFSET_EXTENDED"
    points:
      - label: 定位
        text: PTP（精确时间协议）系统偏移采样接口——返回给用户态的 sts 数组存在未初始化字段，信息泄漏类隐患。
      - label: 做法
        text: 三贴：核心 ptp_sys_offset_extended() 逐采样初始化（1/3），hns3 与 nxp-c45-tja11xx 两个驱动在 gettimex 路径补系统时间戳（2-3/3）。
      - label: 效益
        text: 时间同步栈的 ABI 输出不再有未定义字段，两个网卡驱动的时间戳语义同步补齐。
    relevance: "和你相关：做车载/工业时间同步（gPTP/802.1AS）的，这条直接动你调的 ioctl。"
    link: "https://lore.kernel.org/netdev/<20261226114652.3854815-1-saeedb@amazon.com>/"

  - type: divider
    label: "📰 PCI"
    kind: section

  - type: highlight
    title: "★ AMD USB4 隧道根口的 PME IRQ 之辩：维护者下场四轮"
    meta: "〔12-27 04:17 北京〕· [PATCH 0/2] PCI: Disable PME IRQ in D3 on AMD USB4 tunneled Root Ports"
    points:
      - label: 定位
        text: PCI 电源管理——AMD USB4 隧道根口在 D3 状态下 PME（电源管理事件）IRQ 的处理，两贴补丁引发密集讨论。
      - label: 做法
        text: 当日四轮往返，PCI 维护者 Lukas Wunner 亲自下场，争论点是「在 D3 关 PME IRQ」是否掩盖了更上层的唤醒语义问题。
      - label: 效益
        text: 结论将影响 USB4/雷电扩展坞睡眠唤醒这一类长尾问题的修法方向。
    relevance: "和你相关：做 PCIe 电源管理或扩展坞兼容性的，这串讨论是理解 PME 语义边界的好材料。"
    link: "https://lore.kernel.org/linux-pci/<azAgvgYnbhkSU4O6@wunner.de>/"

  - type: divider
    label: "📰 block"
    kind: section

  - type: highlight
    title: "★ aoe 一日两版：按住锁拆帧链 + 限制写帧分片"
    meta: "〔12-27 06:22 北京〕· [PATCH v2 0/2] aoe: two fixes for memory corruption"
    points:
      - label: 定位
        text: aoe（ATA over Ethernet，局域网块设备协议）驱动的两条内存腐蚀路径：拆除设备时帧链表并发访问、写帧分片数超上限。
      - label: 做法
        text: 当天从 v1 迭代到 v2：aoedev_downdev() 拆帧链全程持 d->lock（1/2）；写帧分片限制到 MAX_SKB_FRAGS 以内（2/2）。
      - label: 效益
        text: 修掉两类真实内存腐蚀；小众但长寿的协议驱动仍在接收质量修复。
    relevance: "和你相关：写网络块设备驱动的，「拆除路径持锁」与「分片上限」这两条自查清单直接可用。"
    link: "https://lore.kernel.org/linux-block/<20261226222223.1613814-1-qwe.aldo@gmail.com>/"

  - type: highlight
    title: "★ null_blk：覆写不再绕过写缓存"
    meta: "〔12-27 05:59 北京〕· [PATCH] null_blk: don't let overwrites bypass the write cache"
    points:
      - label: 定位
        text: null_blk（块层测试假设备）的写路径——覆写（overwrite）请求绕过写缓存语义，与真实设备行为不一致。
      - label: 做法
        text: 单贴修正，让覆写同样经过写缓存路径。
      - label: 效益
        text: 用 null_blk 做缓存/flush 行为测试时，结果不再掺假。
    relevance: "和你相关：拿 null_blk 当测试床的，这条修正意味着旧测试结果可能需要复测。"
    link: "https://lore.kernel.org/linux-block/<20261226215828.2573356-1-mc@raidlab.org>/"

  - type: divider
    label: "📰 Rust"
    kind: section

  - type: highlight
    title: "★ rust: drm gem 拒绝对象尺寸不对齐"
    meta: "〔12-27 04:36 北京〕· [PATCH] rust: drm: gem: reject unaligned object sizes"
    points:
      - label: 定位
        text: Rust DRM 抽象的 GEM（显存对象）创建路径——未对齐的尺寸此前能漏过检查。
      - label: 做法
        text: 单贴在创建入口拒绝对齐不符的尺寸。
      - label: 效益
        text: 把尺寸约束提前到 API 边界，错误用法在编译期之后的运行时也被堵死。
    relevance: "和你相关：跟 Rust GPU 驱动栈的，抽象层的不变量收紧是常态，跟踪这类小贴能摸到 API 定型的节奏。"
    link: "https://lore.kernel.org/rust-for-linux/<20261226203535.2443017-1-georgeandrout13@gmail.com>/"

  - type: divider
    label: "📰 LSM"
    kind: section

  - type: highlight
    title: "★ Landlock 网络权限 vs cgroup sock_addr BPF 改写之争"
    meta: "〔12-26 11:30 北京〕· Landlock network rights and cgroup sock_addr BPF rewrites"
    points:
      - label: 定位
        text: LSM 与 BPF 的权限语义交界——cgroup sock_addr 程序可以改写连接目标地址，Landlock 的网络访问裁决应在改写前还是改写后生效？
      - label: 做法
        text: 讨论帖提出语义冲突：改写后裁决更安全但可能破坏现有 BPF 用法，改写前裁决则留下绕过窗口。
      - label: 效益
        text: 结论将决定两套安全机制叠加使用时的可预期性——容器沙箱场景两边都常用。
    relevance: "和你相关：做容器安全沙箱的，LSM + BPF 叠用的裁决顺序是策略设计的前提。"
    link: "https://lore.kernel.org/linux-security-module/<CALgo1C8EVgicLX8asW3D44carsBQencDMJ1vsgmK6qcLJuJuhQ@mail.gmail.com>/"

  - type: divider
    label: "📌 机制雷达：4 条跨域大改动"
    kind: primary
  - type: toc
    items:
      - label: sched proxy 拆分 v4
        text: 调度核心把「任务选择」与「donor 提交」解耦（proxy execution 路线），v4 重构上路 · <a href="https://lore.kernel.org/lkml/<20261227-sched-proxy-v4-1-0c32caf2e939@zohomail.com>/">原文</a>
      - label: KVM 嵌套 NPT 修复
        text: x86 MMU 修复嵌套 NPT 下 PAE PDPTE 的影子处理：保留位直接 fault、PDPTE 变更时重载根页表 · <a href="https://lore.kernel.org/lkml/<20261226211924.49393-1-guido.iaquinti@gmail.com>/">原文</a>
      - label: RWF_WRITEBACK 提案
        text: 新 preadv2 标志：提前发起回写但不驱逐页缓存，读多写少场景的延迟削峰 · <a href="https://lore.kernel.org/linux-mm/<20261226023008.542985-1-farukozderim@gmail.com>/">原文</a>
      - label: 链接脚本对齐收紧
        text: vmlinux.lds.h 的 BOUNDED_SECTION 宏强制 ALIGN(8) 并重构进独立头文件，修 i386 段对齐 v3 · <a href="https://lore.kernel.org/linux-arch/<20261226-vmlinux-lds-v3-0-245fba1c80de@gmail.com>/">原文</a>

  - type: more
    title: 更多动态
    items:
      - text: "f2fs for 7.5-rc1 与 i2c v7.5 part 2 两个 PR 上路（合并窗持续）"
        time: "12-27 03:53"
        link: "https://lore.kernel.org/lkml/<azAbL-7gBnrs0lfp@google.com>/"
      - text: "fs：open 截断前先断 lease（租约语义修正）"
        time: "12-26 16:52"
        link: "https://lore.kernel.org/linux-fsdevel/<20261226085211.2926933-1-yifeichu24@gmail.com>/"
      - text: "virtiofs：每个请求方向改用单条 scatterlist"
        time: "12-27 02:49"
        link: "https://lore.kernel.org/linux-fsdevel/<20261226184906.441754-1-nenkov2004@gmail.com>/"
      - text: "arm64：KVM 新增 Apple M5 Max / M6 CPU ID（RFT）"
        time: "12-27 02:23"
        link: "https://lore.kernel.org/lkml/<20261226182253.20231-1-sinha.aryan03@gmail.com>/"
      - text: "ovpn：禁止在 ovpn socket 上叠加 TCP ULP"
        time: "12-26 19:27"
        link: "https://lore.kernel.org/netdev/<179828446712.377.14245712116673847307.ovpn-tcp-ulp-v1@b4>/"
      - text: "DSA mv88e6xxx：多 CPU 口与 LAG 场景修复三贴"
        time: "12-26 06:50"
        link: "https://lore.kernel.org/netdev/<20261225225030.435296-1-rosenp@gmail.com>/"
      - text: "etnaviv：拒绝原生 GEM 对象的写时复制映射"
        time: "12-26 15:11"
        link: "https://lore.kernel.org/dri-devel/<20261226-etnaviv-cow-v1-1-0d4474ddeeb0@gmail.com>/"
      - text: "blk-mq：hctx cpumask 为空时把 kworker 派发到 housekeeping CPU（v6）"
        time: "12-27 01:27"
        link: "https://lore.kernel.org/linux-block/<20261226172701.1185552-1-atomlin@atomlin.com>/"

  - type: divider
    label: "📖 本期概念速查"
    kind: primary
  - type: toc
    items:
      - label: mode-list sensor
        text: 模式清单式传感器：寄存器配置按分辨率/帧率列成几张静态表，驱动只做「选表下发」——本期 V4L2 为这类驱动沉淀了公共框架。
      - label: VM bind / GPUVM
        text: GPU 侧的「页表管理」：VM bind 把缓冲区绑进 GPU 虚拟地址空间，GPUVM 是 DRM 提供的通用框架——PowerVR 正在把它的语义定干净。
      - label: VRR / BTR
        text: 可变刷新率：显示器跟随内容帧率；BTR（below-the-range）是低帧率补偿——帧率掉到下限以下时重复插帧，本期 AMD 修了它与翻页节流的交互。
      - label: PAE PDPTE
        text: x86 PAE 分页模式下页表根部的四个表项指针；嵌套虚拟化里二级页表（NPT）的 PDPTE 处理不当会导致客户机地址翻译错乱。
      - label: RWF_WRITEBACK
        text: 提案中的 preadv2 新标志：让内核提前开始回写脏页但不驱逐页缓存——读路径不被回写卡顿，写延迟被摊平。
      - label: Landlock
        text: 非特权进程的沙箱 LSM：进程给自己套规则（能访问哪些文件/网络资源），不需要 root——本期讨论它与 BPF 改写地址的裁决顺序。

  - type: closing
    tagline: 如果对你有用，点个赞，或转给需要的朋友。
    source: 数据来源：lore.kernel.org（全内核 13 列表）· 数据截至 12-27 06:44 北京时间
---
