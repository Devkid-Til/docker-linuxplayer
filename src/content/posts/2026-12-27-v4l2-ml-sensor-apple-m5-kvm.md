---
title: "V4L2 给传感器驱动发「官方脚手架」：mode-list helper 落地；Apple M4 Pro/M5 进 KVM 名单"
date: "2026-12-27"
desc: "12-27 雷达：Hans de Goede 5 贴落地 v4l2-ml-sensor 框架，ov2740 首个转换；Apple M4 Pro/M4 Max/M5 补齐 KVM 支持；v7.5 合并窗持续。"
column: "daily"
tags: ["media", "DRM", "block", "mm", "Rust", "arch", "sched", "PCI", "net", "fs", "LSM"]
blocks:
  - type: hook
    text: >-
      今天值得花 3 分钟看两件事：<strong>V4L2 终于有了传感器驱动的「官方脚手架」</strong>——mode-list
      helper 把各家抄来抄去的样板代码收口进核心；以及 <strong>Apple M4 Pro / M4 Max / M5 进 KVM
      支持名单</strong>，Asahi 系的虚拟化拼图再补三块。

  - type: image
    src: "http://kernelplayer.oss-cn-beijing.aliyuncs.com/kernel-blog/2026-12-27/cover.png"
    alt: "封面 · 12月27日 · V4L2 传感器官方脚手架与 Apple M5 KVM"

  - type: divider
    label: "📊 板块活跃度"
    kind: section
  - type: image
    src: "http://kernelplayer.oss-cn-beijing.aliyuncs.com/kernel-blog/2026-12-27/board-heat.png"
    alt: "板块活跃度条形图 · 12-27 近 24h"
  - type: paragraph
    text: >-
      近 24h 各板块真实计数：net 201 · DRM 78 · media 49 · fs 39 · mm 38 · block 30 ·
      PCI 12 · rt 10 · Rust 9 · arch 7 · LSM 2 · virtio 0（合计 473）。
      <strong>合并窗周末，net 继续居首，media 凭新传感器框架与新驱动冲到第三</strong>；
      virtio 连续三日 T24 零流量（数据截至 12-27 06:53 北京）。

  - type: divider
    label: "🎬 今日导读"
    kind: primary
  - type: toc
    items:
      - label: 头条
        text: V4L2 mode-list 传感器框架落地——样板代码收口核心，ov2740 首个转换
      - label: 头条
        text: Apple M4 Pro / M4 Max / M5 进 KVM 名单——arm64 三文件 28 行补齐
      - label: 板块
        text: SK 海力士 Hi-1337 新传感器驱动、vivid 修复 syzbot 报的 TPG 越界写
      - label: 板块
        text: drm/imagination v2 七贴——bind 路径三段式重构，顺手修三个 UAF 一个死循环
      - label: 板块
        text: 7.2 回归「udev 设调度器」引块层讨论、blk-crypto 换 RCU 查 keyslot
      - label: 机制
        text: v7.5 合并窗周末不停——i2c / f2fs / SCSI / Hyper-V 四路 PR 上路
      - label: 速查
        text: mode-list sensor、s_stream、GPUVM、VM_BIND、MIDR、keyslot

  - type: divider
    label: "💡 今日头条"
    kind: primary

  - type: headline
    title: "V4L2 传感器驱动迎来「官方脚手架」：mode-list helper 把样板代码收口进核心"
    meta: "〔12-26 19:41 北京〕· [PATCH 0/5] v4l2: Add v4l2 mode-list sensor helper/framework · Hans de Goede (Qualcomm)"
    points:
      - label: 现状
        text: 理想中传感器驱动应支持任意输出分辨率（binning + 裁剪窗口组合）；实际上绝大多数厂商驱动走的是「固定 mode 列表」——每个分辨率一档寄存器序列表，驱动围绕这张表写枚举、flip、selection 一整套样板。
      - label: 痛点
        text: 社区正把越来越多手机/平板/笔记本的相机驱动从厂商 out-of-tree 版本搬上游，每来一个新驱动就把同一套难写对的样板再抄一遍——抄错、用过时接口（如已废弃的 s_stream）是评审重灾区。
      - label: 方案
        text: Hans de Goede 5 贴系列新增 v4l2-ml-sensor helper（1/5），内置 flip（2/5）与 get_selection（3/5）支持；驱动只剩真正的硬件差异：mode 寄存器表和控制项。ov2740 先转 CCI 寄存器访问（4/5）再整体迁到 helper（5/5），作为首个范例。
      - label: 为什么
        text: 收口一次，多方受益：评审只看硬件相关部分；helper 内建最新 v4l2-core 用法（sd_state 加 active-state 锁、enable_streams 取代 s_stream、1 秒 autosuspend 的 runtime-pm）；将来 Common Raw Sensor Model 落地时，所有已转换驱动一次升级到位。
      - label: 效益
        text: 写新传感器驱动的人直接少写几百行样板；v2 计划再转 ov02c10、ov08x40、gc0310，imx219 也在设计考虑内。
      - label: 下一步
        text: 作者希望 helper 本体（1-3 贴）加若干转换范例在 7.5 周期进 next，之后新提交驱动将被要求直接基于 helper 编写。
    verdict: 又一处「N 个驱动各自抄样板 → 核心统一收口」——对写 sensor 驱动的人是实打实的减负，也意味着今后新驱动评审口径会变。
    link: "https://lore.kernel.org/linux-media/<20261226114140.45586-1-johannes.goede@oss.qualcomm.com>/"

  - type: headline
    title: "Apple M4 Pro / M4 Max / M5 进 KVM 名单：三文件 28 行，Asahi 虚拟化再补三块拼图"
    meta: "〔12-27 01:54 北京〕· [PATCH RFT 0/2] arm64: KVM support for Apple M4 Pro, M4 Max and M5 · Aryan Sinha"
    points:
      - label: 现状
        text: Apple Silicon 的 KVM 支持按芯片逐个登记：CPU part number 进 cputype.h，再挂进 errata 与 feature 两张表，KVM 才能对这颗 CPU 应用必需的工作区（PMUv3 陷阱、损坏的 SEIS、TDIR 检测）。
      - label: 痛点
        text: 7.4 合入了 M3、base M4、A18 Pro、M5 Pro 的 KVM 支持——但那批只覆盖作者能实测的机器；M4 Pro、M4 Max、base M5 缺席，而这三个型号的设备树已经进了 7.5。
      - label: 方案
        text: 两贴 RFT（Request For Testing）按同一套路补齐：1/2 登记三个型号的 CPU part number，2/2 把 Apple Silicon 的 CPU 工作区应用到它们身上。只动 arm64 架构代码，cputype.h / cpu_errata.c / cpufeature.c 三个文件共 28 行。
      - label: 为什么
        text: 新增支持 = 登记 ID + 挂表，风险极低；真正卡点是实测——作者没有这些硬件，标题挂 RFT 就是向持有机器的人要 Tested-by。
      - label: 效益
        text: M4 Pro/M4 Max/M5 机型（Mac mini、MacBook Pro 新档）在 Asahi Linux 下可以跑 KVM 虚拟机；同日追发的一贴又把 M5 Max 与 M6（T8152，代号 Komodo）的 part number 一并登记——M6 编号取自 xnu 源码，未实测。
      - label: 下一步
        text: 等有硬件的人给出 Tested-by 后走 arm64 维护者队列；M6 有三种核但只知两个 part number，作者在帖里公开征集实机 MIDR 读数。
    verdict: 典型的「ID 登记型」enablement 补丁——行数少、信息密度高；M6 代号 Komodo 首次出现在上游列表，值得存档。
    link: "https://lore.kernel.org/lkml/<cover.1798307360.git.sinha.aryan03@gmail.com>/"

  - type: divider
    label: "📰 media"
    kind: section

  - type: highlight
    title: "★ SK 海力士 Hi-1337 传感器驱动新进名单，高通当日给出评审"
    meta: "〔12-26 18:39 北京〕· [PATCH 0/2] media: i2c: Add SK Hynix Hi-1337 image sensor driver"
    points:
      - label: 定位
        text: V4L2 i2c 传感器层——新硬件 enablement：SK 海力士 Hi-1337 CMOS 图像传感器，1/2 贴是 dt-bindings，2/2 是驱动本体。
      - label: 做法
        text: 按常规两贴结构发出（绑定 + 驱动），当日即收到高通评审回复讨论细节。
      - label: 效益
        text: 海力士传感器在上游名单里少见，多一个型号，采用该料的终端走主线驱动成为可能。
    relevance: "和你相关：又一颗可能出现在中端机型里的 sensor——注意它未来大概率被要求改用本日头条的 ml-sensor helper 重写。"
    link: "https://lore.kernel.org/linux-media/<20261226-hi1337-v1-0-0304832682ab@dxdmail.cc>/"

  - type: highlight
    title: "★ vivid 修复 TPG 越界写：crop 放大后 stride 没跟上，syzbot 同日报告同函数"
    meta: "〔12-27 06:44 北京〕· [PATCH] media: vivid: Fix TPG stride after crop selection"
    points:
      - label: 定位
        text: vivid（V4L2 虚拟测试驱动）的测试图案生成器 TPG——crop selection 可以放大 fmt_cap_rect，但 TPG 的 bytesperline 没同步更新。
      - label: 做法
        text: crop 后确保 TPG bytesperline 至少容纳新图像宽度，同时保留用户配置的更大 stride；作者用 KASAN 版 vivid 以 YUYV/YU12/NM12 三种格式验证，v4l2-compliance 125 项全过。
      - label: 效益
        text: 修复后 tpg_fill_plane_pattern() 不再 memcpy 超出已分配的显存缓冲——与当日 syzbot 报告的「KASAN: vmalloc-out-of-bounds Write in tpg_fill_plane_pattern」是同一函数同一处。
    relevance: "和你相关：vivid 是 V4L2 的测试基线，它的修复往往预示着同类 stride/crop 问题在真实 sensor 驱动里也存在——自查自家驱动的 crop 路径。"
    link: "https://lore.kernel.org/linux-media/<20261226224413.30575-1-manuamarillo833@gmail.com>/"

  - type: divider
    label: "📰 DRM"
    kind: section

  - type: highlight
    title: "★ drm/imagination v2 七贴：bind 路径拆成 init/apply/fini 三段，修三个 UAF 和一个死循环"
    meta: "〔12-27 03:06 北京〕· [PATCH v2 0/7] drm/imagination: Fix and consolidate the VM bind paths"
    points:
      - label: 定位
        text: PowerVR GPU 驱动的 VM_BIND 路径——现状是分配、应用、释放三件事混在同一阶段，昨日 v1 讨论后当日即出 v2。
      - label: 做法
        text: 分配前置到 init、页表更新+sync+MMU flush 留在 apply、释放压到 flush 之后的 fini；2-3/7 把 GPUVM 切到 immediate mode 使 map/unmap 不再持 dma_resv；6/7 把 pvr_vm_unmap_all() 改成不分配的单操作（根治死循环 hang）。
      - label: 效益
        text: 三个 UAF（锁外页表 sync、释放后 MMU flush、flush 前摘 VA——GPU TLB 可摸到已释放页）与 unmap 死循环一次清掉；这是异步 VM_BIND 的前置，后者与稀疏映射后续单独发。
    relevance: "和你相关：GPU 虚拟地址管理「分配/应用/释放」三段式是通用范式，写任何 GPU MMU 路径都该对照这套边界自查。"
    link: "https://lore.kernel.org/linux-media/<20261227-pvr-vm-bind-v3-prep-v2-0-fb534da51a76@gmail.com>/"

  - type: highlight
    title: "★ drm/ttm v2：highmem 页在写合并/uncached 使用前必须先刷回"
    meta: "〔12-27 04:14 北京〕· [PATCH v2] drm/ttm: flush highmem pages before write-combined or uncached use"
    points:
      - label: 定位
        text: TTM（DRM 的显存翻译/管理层）——highmem 页（高端内存，无固定线性映射）要被标成 WC/uncached 给 GPU 用时，脏数据可能还在 CPU cache 里。
      - label: 做法
        text: v2 在设置写合并或 uncached 属性前先 flush highmem 页，保证 GPU 看到的是内存里的真实数据。
      - label: 效益
        text: 修掉一类「GPU 读到旧数据」的隐蔽一致性问题——32 位大内存机型与仍需 highmem 的平台是直接受益方。
    relevance: "和你相关：做显示/显存链路的人记住这条不变量——改缓存属性前先 flush，顺序反了就是随机花屏。"
    link: "https://lore.kernel.org/lkml/<20261226201247.1225231-1-arkadi@hosting.lv>/"

  - type: divider
    label: "📰 block"
    kind: section

  - type: highlight
    title: "★ 「7.2 回归：udev 设调度器」引出块层电梯切换序列化讨论"
    meta: "〔12-26 14:59 北京〕· Linux 7.2 regression - udev setting scheduler"
    points:
      - label: 定位
        text: 块层 elevator（IO 调度器）切换路径——7.2 起 udev 规则给设备换调度器的行为触发回归报告。
      - label: 做法
        text: 讨论中有人顺手贴出配套补丁「block: only serialize elevator switches of the same queue」——把调度器切换的序列化粒度从全局收窄到同一队列。
      - label: 效益
        text: 若回归定位坐实，7.2/7.3 稳定分支需要回移；序列化收窄则让多队列设备并发换调度器不再互等。
    relevance: "和你相关：存储栈回归往往先以「udev/系统行为变了」的形式冒出来——遇到升级后调度器异常，先查 elevator 切换路径。"
    link: "https://lore.kernel.org/linux-block/<e1750c77-752d-4aeb-9778-ab59f48a9655@thelounge.net>/"

  - type: highlight
    title: "★ blk-crypto 五贴：keyslot 查找换 RCU + hlist_nulls，干掉 kworker 开销"
    meta: "〔12-26 11:15 北京〕· [PATCH 0/5] blk-crypto: Avoid kworker overhead and optimize keyslot lookups"
    points:
      - label: 定位
        text: 块层内联加密（blk-crypto：把加解密下沉给硬件 crypto engine）的 keyslot（密钥槽）管理——查找路径在热 IO 上。
      - label: 做法
        text: 1/5 起把 keyslot 查找改为 RCU 保护的 hlist_nulls 遍历，读路径不再拿锁；系列同时消掉一处 kworker 调度开销。
      - label: 效益
        text: 硬件加密卷（手机 FBE、笔记本 OPAL 之外的方案）的 IO 热路径延迟下降；RCU 读侧对高并发小 IO 尤其明显。
    relevance: "和你相关：blk-crypto 是嵌入式存储加密的正路，keyslot 热路径优化的套路（RCU 化读路径）可迁移到任何高频查找场景。"
    link: "https://lore.kernel.org/linux-block/<20261226031532.71214-1-laveeshb@laveeshbansal.com>/"

  - type: divider
    label: "📰 mm"
    kind: section

  - type: highlight
    title: "★ readahead RFC：初始预读窗口直接上 large folio，标记位不再落在前一 folio"
    meta: "〔12-26 12:28 北京〕· [RFC PATCH v1 0/2] mm/readahead: use large folios for initial windows"
    points:
      - label: 定位
        text: mm 预读（readahead：顺序读时提前把后续页拉进页缓存）——初始窗口目前按小页粒度组织，async 标记还可能落在前一个 folio 里。
      - label: 做法
        text: 1/2 把 async 预读标记请出前一 folio；2/2 让初始预读窗口直接使用 large folio（大页缓存，减少页数与 LRU 管理开销）。
      - label: 效益
        text: 顺序读密集型负载（日志回放、模型加载、视频流）首次预读就少一轮小页分配；folio 化继续向 mm 各角落渗透。
    relevance: "和你相关：读大块顺序数据的应用（相机 RAW 连拍落盘回放就是一例）直接受益于预读窗口的 folio 化。"
    link: "https://lore.kernel.org/linux-mm/<20261226042743.1976694-1-chizhiling@163.com>/"

  - type: divider
    label: "📰 Rust"
    kind: section

  - type: highlight
    title: "★ Rust DRM GEM 拒绝未对齐的 object size——抽象层把 C 侧的坑提前拦住"
    meta: "〔12-27 04:36 北京〕· [PATCH] rust: drm: gem: reject unaligned object sizes"
    points:
      - label: 定位
        text: Rust for Linux 的 DRM GEM 抽象（显存对象管理）——object size 未按页对齐时 C 侧行为依赖各驱动自觉。
      - label: 做法
        text: 在 Rust 抽象的创建入口直接拒绝未对齐的 size，把错误暴露在调用方而不是留给驱动。
      - label: 效益
        text: 用 Rust 写 DRM 驱动的路径上少一类对齐 bug；抽象层「入口校验」的设计惯例又添一例。
    relevance: "和你相关：Rust 抽象的价值正在这类「把 C 里靠文档约束的事变成编译/运行期硬错误」的细节里累积。"
    link: "https://lore.kernel.org/rust-for-linux/<20261226203535.2443017-1-georgeandrout13@gmail.com>/"

  - type: divider
    label: "📌 机制雷达：合并窗周末不停 + 三笔跨域大改动"
    kind: primary
  - type: toc
    items:
      - label: v7.5 合并窗
        text: 周末四路 PR 上路——i2c 第二波〔12-27 04:13〕· <a href="https://lore.kernel.org/lkml/<azAcK1Wjt9JKc1Je@zenone.zhora.eu>/">原文</a>；f2fs〔12-27 03:53〕· <a href="https://lore.kernel.org/lkml/<azAbL-7gBnrs0lfp@google.com>/">原文</a>；SCSI〔12-27 00:51〕· <a href="https://lore.kernel.org/lkml/<4752c5e1559c67dd17e574a69055b11af39b6c6e.camel@HansenPartnership.com>/">原文</a>；Hyper-V〔12-26 20:12〕· <a href="https://lore.kernel.org/lkml/<20261226121130.1869931-1-hamza@kernel.org>/">原文</a>
      - label: sched proxy
        text: 「task 选择与 donor 提交分离」RFC v4 当日发出并获回复——代理执行（proxy execution）解决优先级继承的新一轮尝试〔12-27 02:38〕· <a href="https://lore.kernel.org/lkml/<20261227-sched-proxy-v4-1-0c32caf2e939@zohomail.com>/">原文</a>
      - label: USB Type-C
        text: UCSI/glink altmode 支持 35 贴 v2——高通把配件模式（音频/调试/雷雳）整条链路合进主线〔12-26 21:44〕· <a href="https://lore.kernel.org/lkml/<20261226-ucsi-glink-altmode-v2-0-1f61ceb72f8f@oss.qualcomm.com>/">原文</a>
      - label: printk
        text: per-console loglevels v9 获资深开发者回复——每个控制台独立日志级别的长跑系列接近终点〔12-26 20:23〕· <a href="https://lore.kernel.org/lkml/<ay-xpzxGZIHxrYce@chrisdown.name>/">原文</a>
      - label: panic
        text: 「panic 时全 CPU backtrace 重复/丢失」修复 RFC v2 讨论续热，配套 console flush 抑制与 tail pinning〔12-27 03:35〕· <a href="https://lore.kernel.org/linux-mm/<tbc7bk2ic2tnwhlfd6zflinsgbz7zwldbzc62nwdggmxlk7lpj@75mov456rm2b>/">原文</a>

  - type: more
    title: "更多动态 · 驱动与修复"
    items:
      - link: "https://lore.kernel.org/linux-media/<bcce53fb-36f3-4185-b928-55c63a98e8d3@kernel.org>/"
        text: "Sony IMX175 传感器驱动 1/3 收到评审"
        time: "12-26 23:12"
      - link: "https://lore.kernel.org/linux-media/<20261226180506.28338-1-leonid.shutov.main@gmail.com>/"
        text: "ov5693 v4：修 mode 切换、flip 与 autosuspend"
        time: "12-27 02:08"
      - link: "https://lore.kernel.org/linux-media/<CAKrjPiVZxehQy3e4dAec9QkNMBpGyr0DnrNXgdv7skUwVmErrg@mail.gmail.com>/"
        text: "OV08A10 传感器驱动评审继续"
        time: "12-26 23:25"
      - link: "https://lore.kernel.org/linux-media/<20261226-uvcvideo-clamp-probe-defaults-v1-1-fae9ebc3627b@tspmi.eu>/"
        text: "uvcvideo：SET_CUR 前先钳制 probe 默认值"
        time: "12-26 20:00"
      - link: "https://lore.kernel.org/dri-devel/<20261227-lumia-12-mdp4-irq-postinstall-v2-1-b946caa52b64@gmail.com>/"
        text: "drm/msm 三连修 v2：mdp4 中断时钟、ctx_seqno 复位、a2xx GPUMMU 运行时 PM"
        time: "12-27 02:37"
      - link: "https://lore.kernel.org/linux-block/<20261226222223.1613814-1-qwe.aldo@gmail.com>/"
        text: "aoe v2：两处内存破坏修复（拆帧列表加锁 + 限帧长）"
        time: "12-27 06:22"
      - link: "https://lore.kernel.org/linux-block/<20261226215828.2573356-1-mc@raidlab.org>/"
        text: "null_blk：overwrite 不再绕过写缓存"
        time: "12-27 05:59"
      - link: "https://lore.kernel.org/linux-block/<20261226224123.1682694-1-qwe.aldo@gmail.com>/"
        text: "drbd：拒绝 UUID 之前到达的 Negotiating 对端状态"
        time: "12-27 06:41"

  - type: more
    title: "更多动态 · 跨域"
    items:
      - link: "https://lore.kernel.org/lkml/<z9X39ZW_RD7Ta0u5QaexrUpJr56-wESoacLbT3UM3iCK2wHZxOF65ALfejyvBQrztAudXAPCdvW9NMGkKXg2hhIjhgtCSO3p1QZK64jmSWo=@proton.me>/"
        text: "Kingston NV2 在 7.4 上触发 IOMMU 页错误，dmapool_align_512 quirk 可解"
        time: "12-27 03:56"
      - link: "https://lore.kernel.org/lkml/<20261226164000.766825-1-youzih27@gmail.com>/"
        text: "KVM nVMX v4 五贴：nested VM-Enter 补齐 guest-state 检查"
        time: "12-27 00:40"
      - link: "https://lore.kernel.org/linux-pci/<20261226050249.3565-1-n482525715@163.com>/"
        text: "PCI dw-rockchip：L23 ready 超时不再让 suspend 失败"
        time: "12-26 13:03"
      - link: "https://lore.kernel.org/linux-pci/<azAgvgYnbhkSU4O6@wunner.de>/"
        text: "AMD USB4 隧道根口 D3 态 PME IRQ 禁用方案讨论多轮"
        time: "12-27 04:17"
      - link: "https://lore.kernel.org/linux-mm/<110961a5-bc9e-4be2-bed2-10c3d8895a23@app.fastmail.com>/"
        text: "RFC：把可收缩的 GPU 池页计入 MemAvailable"
        time: "12-26 12:34"
      - link: "https://lore.kernel.org/linux-mm/<20261226184613.441731-1-nenkov2004@gmail.com>/"
        text: "binfmt_elf：x86-64 原生路径批量读取 argv"
        time: "12-27 02:47"
      - link: "https://lore.kernel.org/linux-fsdevel/<790426ed-e323-457c-b8e2-4704cb74897e@clyso.com>/"
        text: "cachefiles/fscache/netfs 11 贴「缓存读回错数据」修复获讨论"
        time: "12-26 09:23"
      - link: "https://lore.kernel.org/linux-security-module/<CALgo1C8EVgicLX8asW3D44carsBQencDMJ1vsgmK6qcLJuJuhQ@mail.gmail.com>/"
        text: "Landlock 网络权限与 cgroup sock_addr BPF 改写的边界讨论"
        time: "12-26 11:30"

  - type: divider
    label: "📖 本期概念速查"
    kind: primary
  - type: toc
    items:
      - label: mode-list sensor
        text: 只支持若干固定分辨率档位（每档一张寄存器表）的图像传感器；与之相对的是支持 binning + 裁剪组合出任意分辨率的传感器
      - label: s_stream
        text: V4L2 subdev 旧的流开关回调，已被 enable_streams/disable_streams（支持多路流）取代——新驱动再用即为「deprecated」
      - label: GPUVM / VM_BIND
        text: DRM GPU 虚拟地址管理框架及其绑定 ioctl；immediate mode 指 map/unmap 在 ioctl 返回前完成，相对的是挂进 fence 的异步模式
      - label: MIDR / part number
        text: arm64 的 Main ID Register，读出 CPU 型号编码；内核按 part number 给每颗芯片挂 errata 工作区与能力位
      - label: keyslot
        text: 块层内联加密里硬件 crypto engine 的密钥槽位，IO 路径按 key 查槽——热路径数据结构
      - label: PME
        text: PCI 电源管理事件（Power Management Event），设备从 D3 低功耗态唤醒系统的信号机制

  - type: closing
    tagline: "如果对你有用，点个赞，或转给需要的朋友。"
    source: "数据来源：lore.kernel.org（全内核 13 列表）· 北京时间"
---
