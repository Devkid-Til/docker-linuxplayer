---
title: "maple tree 45 帖大修打底 129 帖大计；do_wait 告别 tasklist_lock"
date: "2026-12-23"
desc: "12-23 雷达：maple tree 45 帖修复+快路径，fork 快 11%；do_wait 换 per-process 锁告别全局 tasklist_lock；高通 CAMSS OPE v15 离线 ISP 临近合入。"
column: "daily"
tags: ["mm", "fs", "media", "DRM", "net", "Rust"]
blocks:
  - type: hook
    text: >-
      今天的两条主线都在给「祖传瓶颈」动刀：<strong>maple tree</strong> 一次 45 帖大修——修 bug、
      加固测试、给 VMA 查找铺上快路径，只是 129 帖大计的第一块；<strong>do_wait</strong> 告别
      全局 tasklist_lock，换上一把 per-process 的 wait_lock——fork/exit 密集负载的扩展性老账，
      从 io_uring 的 waitid 需求里长出了通用解法。

  - type: image
    src: "http://kernelplayer.oss-cn-beijing.aliyuncs.com/kernel-blog/2026-12-23/cover.png"
    alt: "封面 · 12月23日 · maple tree 45 帖大修与 do_wait 解锁"

  - type: divider
    label: "📊 板块活跃度"
    kind: section
  - type: image
    src: "http://kernelplayer.oss-cn-beijing.aliyuncs.com/kernel-blog/2026-12-23/board-heat.png"
    alt: "板块活跃度条形图 · 12-23 近 24h"
  - type: paragraph
    text: >-
      近 24h 各板块真实计数：net 563 · DRM 443 · mm 225 · fs 181 · media 171 ·
      PCI 101 · LSM 55 · block 45 · Rust 44 · rt 44 · arch 20 · virtio 0（合计 1892）。
      <strong>mm 225 是本月的 mm 单日高位</strong>——maple tree 45 帖与 swap 重构两个大系列同时在场。

  - type: divider
    label: "🎬 今日导读"
    kind: primary
  - type: toc
    items:
      - label: 头条
        text: maple tree 45 帖大修——129 帖大计 Block 1，fork 快 11%、dup_mmap 快 19%
      - label: 头条
        text: do_wait 告别 tasklist_lock——per-process wait_lock 13 帖
      - label: 板块
        text: CAMSS OPE v15 离线 ISP、swap 分配器重构 v6、Cadence Torrent PHY 22 帖重写
      - label: 机制
        text: 全局锁细化、分配器的设备优先级、核心数据结构的快路径
      - label: 速查
        text: maple tree、tasklist_lock、OPE、swap 优先级、PCS

  - type: divider
    label: "💡 今日头条"
    kind: primary

  - type: headline
    title: "maple tree 45 帖大修：129 帖大计的第一块，先把查找走快"
    meta: "〔12-22 11:17 北京〕· [PATCH 00/45] maple_tree: bug fixes, test hardening, and lookup fast paths"
    points:
      - label: 现状
        text: maple tree 是 6.1 起替代 rbtree+链表管理 VMA（虚拟内存区域）的核心数据结构——每次 mmap、page fault、fork 都要在它的节点里做区间查找。
      - label: 痛点
        text: 替换 rbtree 后功能上对了，但查找路径还有余量可榨；同时 fuzzing 与审计攒下一批节点边界 bug（越界读、off-by-one、低槽位复用后的重扫缺失）。
      - label: 方案
        text: 45 帖三管齐下：修树与迭代器的一批真实 bug；把测试工装加固（32 位构建、fork 语义、泄漏追踪）；再引入寄存器驻留的 mtree_load() 与迭代器入口快路径。
      - label: 为什么
        text: 作者明确说这是 129 帖大计的 Block 1——先把 .text 缩 9.9%、把地基打稳，为后续新节点类型腾空间；先修复再加固再提速，顺序就是风险控制。
      - label: 效益
        text: fork 稀疏 VMA 场景快 10~13%，dup_mmap sparse 快 19%，pf_write 快 11%——全是进程生命周期里的热路径，规模越大收益越明显。
      - label: 下一步
        text: Block 1 过 review 后，后续 Block 会带来新节点类型；maple fuzzer 已在系列内做全量验证，合入节奏看 mm 维护者排期。
    verdict: 核心数据结构的维护范式：先用 45 帖把地基修到无可指摘，再谈性能——这比直接甩优化补丁更有说服力。
    link: "https://lore.kernel.org/linux-mm/<20261222031645.121343-1-liam@infradead.org>/"

  - type: headline
    title: "do_wait 告别 tasklist_lock：一把 per-process 的 wait_lock"
    meta: "〔12-23 04:53 北京〕· [PATCHSET 0/13] wait without tasklist_lock · Jens Axboe"
    points:
      - label: 现状
        text: wait4/waitid 看子进程状态时，要拿全局 tasklist_lock 的读锁；而每次 fork、exit、回收僵尸进程，都要拿它的写锁。
      - label: 痛点
        text: CPU 多的机器上，「不停造进程再回收」的负载（构建系统、容器运行时、io_uring 的 waitid）有大把时间耗在这同一把锁上。
      - label: 方案
        text: 13 帖在 signal_struct 里加一把 per-process 的 wait_lock：waiter 只拿这把锁看子进程状态；写者（fork/exit/reparent/回收）照拿 tasklist_lock 写锁，但改动前要额外拿上相关进程的 wait_lock。
      - label: 为什么
        text: 读写双方不再共用一把全局锁：waiter 之间的读路径彻底散开，写路径的额外成本只在「真正改子进程状态」时支付。
      - label: 效益
        text: fork/exit 密集负载的 wait 路径扩展性直接提升；这是 io_uring waitid_batch() 需求的副产品，但 prep 部分独立成立、普惠全内核。
      - label: 下一步
        text: 系列以 prep 形态先送，review 重点是锁规则的正确性；落地后 io_uring 的 waitid 批量化才有地基。
    verdict: 内核锁细化的教科书案例：从业务需求（io_uring）里提炼出通用机制，全局锁又少一把。
    link: "https://lore.kernel.org/linux-fsdevel/<20261222205311.269442-1-axboe@kernel.dk>/"

  - type: divider
    label: "📰 media"
    kind: section

  - type: highlight
    title: "★ CAMSS OPE v15：高通离线 ISP 处理引擎，8 帖长征接近尾声"
    meta: "〔12-22 23:48 北京〕· [PATCH v15 0/8] media: qcom: camss: CAMSS Offline Processing Engine support"
    points:
      - label: 定位
        text: OPE（Offline Processing Engine）是高通 Agatti 平台的离线 ISP——不吃实时 sensor 流，而是从内存取帧、处理完写回内存，与 CAMSS 主设备完全解耦、自管时钟与电源域。
      - label: 做法
        text: v15 带完整 UAPI（ISP 参数元数据格式）+ 驱动 + 设备树；硬件能力 580Mpix/s——可处理 4K 60fps 单流或四路 1080p 60fps；libcamera 侧实现已由 Hans 提交。
      - label: 效益
        text: 离线处理让「已抓帧的后处理」不再占用实时管线；v15 的打磨（PM、IRQ、错误恢复、scaler 限制）说明在收敛，合入在望。
    relevance: "和你相关：camera 链路的离线 ISP 是移动 SoC 的趋势——v15 的 UAPI 形态（参数元数据格式）值得对照自家 ISP 的接口设计看一遍。"
    link: "https://lore.kernel.org/linux-media/<20261222-camss-isp-ope-v15-0-ad8c9aa52cef@oss.qualcomm.com>/"

  - type: highlight
    title: "★ MSM8952 CAMSS 支持一天两版：v2 10 帖修完初评"
    meta: "〔12-23 05:10 北京〕· [PATCH v2 00/10] Add Initial support for MSM8952 camss"
    points:
      - label: 定位
        text: 给 MSM8952（骁龙 625 系）补 CAMSS（高通相机子系统）支持：VFE 4.1 的 Danger/Safe 写、data-lane 检查修复、CCI 的 OPP 表。
      - label: 做法
        text: v1 当天发出后数小时 v2 跟上——修初评意见；含设备树（generalmobile-shamrock 后置相机启用）。
      - label: 效益
        text: 老平台 mainlining 持续推进，lineage 系设备受益；v1→v2 当天迭代说明作者响应快、review 通畅。
    relevance: "和你相关：CCI（相机控制接口）与 VFE 的 DT 绑定写法，是高通系 camera 移植的活教材。"
    link: "https://lore.kernel.org/linux-media/<20261223-msm8952-camss-support-v2-0-840b98d8183a@mainlining.org>/"

  - type: divider
    label: "📰 mm"
    kind: section

  - type: highlight
    title: "★ swap 分配器重构 v6：先选设备再找槽，去掉共享链表旋转"
    meta: "〔12-22 10:51 北京〕· [PATCH v6 00/15] mm/swap: introduce a priority queue for swap device allocation"
    points:
      - label: 定位
        text: swap 分配器现状：多设备场景下所有 CPU 在 swap_avail_lock 下旋转一条共享优先级链表选设备——锁争用 + 缓存行弹跳。
      - label: 做法
        text: v6 改为扁平数组 + 单字 availability mask：先按优先级选设备，每个 CPU 在同优先级设备组内记自己的位置与页预算，再在位图里找槽——共享链表旋转彻底退出分配路径；语义（优先级、memcg 计费）不变，无新用户态接口。
      - label: 效益
        text: v5→v6 从 19 帖精简到 15 帖（Chris Li 出手合并）；大 folio 重试时锁定同优先级，便于先拆分再降级。
    relevance: "和你相关：内存吃紧的嵌入式设备上 swap/zram 是常态——分配路径的锁开销缩小，直接影响高压力下的抖动表现。"
    link: "https://lore.kernel.org/linux-mm/<20261222102026.16f384397572-1-lianux.mm@gmail.com>/"

  - type: highlight
    title: "★ SLUB「容错读陈旧空闲指针」回移植到全部 stable 分支"
    meta: "〔12-22 16:39 北京〕· [PATCH 6.1.y/6.6.y/6.12.y/6.18.y] mm/slub: tolerate faults when reading a stale free pointer"
    points:
      - label: 定位
        text: SLUB lockless freelist 读到陈旧空闲指针时的容错处理——主线修复一次性回移植到 6.1/6.6/6.12/6.18 四个 stable。
      - label: 效益
        text: 四个长期支持分支同步受益；stable 用户（绝大多数设备）不用等下个版本。
    relevance: "和你相关：跑 stable 内核的设备被动受益——这种「全分支同步回移植」是稳定版机制的典型节奏。"
    link: "https://lore.kernel.org/linux-mm/<20261222083924.1848018-1-kaleshsingh@google.com>/"

  - type: divider
    label: "📰 DRM"
    kind: section

  - type: highlight
    title: "★ Cadence Torrent PHY 驱动 22 帖重写 v4"
    meta: "〔12-23 00:45 北京〕· [PATCH v4 00/22] phy: cadence-torrent: rewrite Torrent PHY driver"
    points:
      - label: 定位
        text: Cadence Torrent 是多用图 SerDes PHY（DP/HDMI/USB/PCIe 共用）；驱动从「能用」走向「重写」。
      - label: 做法
        text: 22 帖 v4 重写——SerDes 类 PHY 的配置复杂度逼出来的结构性重构。
      - label: 效益
        text: 为后续多协议共用与可靠性打底；bootlin 主导，迭代到 v4 说明方向被认可。
    relevance: "和你相关：SerDes 是你链路日常——Torrent 这种「一颗 PHY 多种协议」的抽象方式，和 GMSL 链路的配置模型有对照价值。"
    link: "https://lore.kernel.org/dri-devel/<20261222-phy-cadence-torrent-ng-v4-0-5319a401a2e0@bootlin.com>/"

  - type: highlight
    title: "★ drm/meson 视频时钟切到 CCF（RFT 7 帖）+ clk meson v4 13 帖"
    meta: "〔12-23 06:32 北京〕· [PATCH RFT 0/7] drm/meson: convert video clock handling to CCF"
    points:
      - label: 定位
        text: Amlogic meson 显示驱动的时钟处理从私有逻辑切到 CCF（Common Clock Framework）——驱动不再自己算 PLL。
      - label: 做法
        text: 同作者同天双系列：DRM 侧 7 帖（RFT 求测）+ clk 侧 13 帖 v4 让 CCF 接管 HDMI PLL 与 VPU VCLK 树。
      - label: 效益
        text: 时钟逻辑归位到它该在的层；显示驱动变薄，时钟问题有统一排查入口。
    relevance: "和你相关：显示链路的时钟归属划分——「驱动自己算 vs CCF 统一管」的边界，值得对照 RK 平台的时钟组织看。"
    link: "https://lore.kernel.org/dri-devel/<20261222-aml-drm-to-ccf-v1-0-da0a6effd5ab@aliel.fr>/"

  - type: divider
    label: "📰 net"
    kind: section

  - type: highlight
    title: "★ fwnode PCS 支持 v27：phylink 的设备树抽象长征"
    meta: "〔12-23 00:18 北京〕· [PATCH net-next v27 00/15] net: pcs: Introduce support for fwnode PCS"
    points:
      - label: 定位
        text: PCS（物理编码子层）驱动用 fwnode 描述——让 phylink 不依赖具体 DT/ACPI 形态拿到 PCS 实例。
      - label: 信号
        text: v27 的版本号本身说明这类「框架级抽象」的磨合成本；每版都在收敛维护者意见。
    relevance: "和你相关：网络 MAC/PHY 分层里 PCS 的位置，类似 camera 链路里 ISP 与 sensor 之间的抽象层——分层思路跨域通用。"
    link: "https://lore.kernel.org/netdev/<20261222-phylink-generic-pcs-v27-0-b8ad23a7bcc1@gmail.com>/"

  - type: highlight
    title: "★ Hyper-V VMBus/netvsc 热移除修复 v2（9 帖）"
    meta: "〔12-22 20:59 北京〕· [PATCH v2 0/9] Hyper-V: VMBus and netvsc hot-remove fixes"
    points:
      - label: 定位
        text: Hyper-V 环境下 VMBus 与 netvsc 网卡的热移除竞态——虚拟化网卡拔插的收尾路径。
      - label: 做法
        text: 9 帖 v2 修移除路径的并发问题；微软维护者出品。
    relevance: "和你相关：虚拟化网卡的移除竞态修法，对所有「设备突然消失」场景（含 PCIe 热拔）都有参照价值。"
    link: "https://lore.kernel.org/netdev/<20261222125904.95118-1-ernis@linux.microsoft.com>/"

  - type: more
    title: "更多动态"
    items:
      - link: "https://lore.kernel.org/linux-media/<20261222-imx8-isi-fixes-v1-0-37dda656b8e9@emfend.at>/"
        text: "[PATCH 0/7] media: nxp: imx8-isi: fix various issues（ISI 桥芯片修复系列）"
        time: "12-22 23:03"
      - link: "https://lore.kernel.org/linux-media/<20261222-venus-venc-v1-0-4ead6eabb812@oss.qualcomm.com>/"
        text: "[PATCH 0/3] media: venus: fix video encoding on HFI 1xx and 3xx（老固件编码修复）"
        time: "12-22 20:36"
      - link: "https://lore.kernel.org/linux-media/<20261222101534.620641-2-phasta@kernel.org>/"
        text: "[PATCH v4 0/9] rust: Add drm::JobQueue（Rust DRM 作业队列抽象）"
        time: "12-22 18:16"
      - link: "https://lore.kernel.org/linux-mm/<20261222161059.2390225-1-catalin.marinas@arm.com>/"
        text: "[PATCH 0/5] mm: kmemleak: assorted fixes（Sashiko 报告驱动的 kmemleak 修复）"
        time: "12-23 00:11"
      - link: "https://lore.kernel.org/linux-mm/<20261222023932.2685672-1-wangyang.guo@intel.com>/"
        text: "[PATCH 0/2] mm/compaction: reduce zone cacheline contention（规整路径缓存行争用）"
        time: "12-22 10:46"
      - link: "https://lore.kernel.org/linux-fsdevel/<20261222-b4-ntfs-delalloc-fixes-v14-0-bd44bfa84fa7@proton.me>/"
        text: "[PATCH v14 00/23] ntfs: delayed allocation accounting and stale data fixes"
        time: "12-23 00:40"
      - link: "https://lore.kernel.org/linux-pci/<20261222-amd-usb4-rp-no-msi-v1-0-2edac94e0a1d@amd.com>/"
        text: "[PATCH 0/3] PCI: Disable native PME on AMD USB4 tunneled Root Ports"
        time: "12-23 01:07"
      - link: "https://lore.kernel.org/linux-block/<20261222102733.261762-1-dlemoal@kernel.org>/"
        text: "[PATCH v2] block: prevent merging of zone management commands（ZNS 命令禁止合并）"
        time: "12-22 18:27"

  - type: divider
    label: "📌 机制雷达：今天值得记住的 4 条"
    kind: primary
  - type: toc
    items:
      - label: 全局锁细化
        text: "do_wait 弃 tasklist_lock 改 per-process wait_lock——内核全局锁又少一把，模式与近年 mmap_lock 拆分一脉相承 · <a href=\"https://lore.kernel.org/linux-fsdevel/<20261222205311.269442-1-axboe@kernel.dk>/\">原文</a>"
      - label: 分配器的设备优先级
        text: "swap 分配从「共享链表旋转」到「扁平数组+单字 mask」：先选设备再找槽，锁退出热路径 · <a href=\"https://lore.kernel.org/linux-mm/<20261222102026.16f384397572-1-lianux.mm@gmail.com>/\">原文</a>"
      - label: 核心结构先修后快
        text: "maple tree 45 帖是 129 帖 Block 1：bug 修复→测试加固→快路径，.text 反缩 9.9% · <a href=\"https://lore.kernel.org/linux-mm/<20261222031645.121343-1-liam@infradead.org>/\">原文</a>"
      - label: Rust DRM 抽象推进
        text: "rust: Add drm::JobQueue v4——Rust DRM 驱动的基础设施又补一块 · <a href=\"https://lore.kernel.org/linux-media/<20261222101534.620641-2-phasta@kernel.org>/\">原文</a>"

  - type: divider
    label: "📖 本期概念速查"
    kind: primary
  - type: toc
    items:
      - label: maple tree
        text: "6.1 起管理 VMA 的核心数据结构（替代 rbtree+链表）；区间查找为主的 B 树变种，mmap/page fault 都经过它"
      - label: tasklist_lock
        text: "保护任务列表的全局读写锁；fork/exit/wait 都涉及——高并发进程负载的扩展性瓶颈"
      - label: OPE
        text: "高通 CAMSS 的离线处理引擎：从内存取帧做 ISP 处理写回内存，不绑实时采集管线，580Mpix/s"
      - label: swap 优先级
        text: "多个 swap 设备间的选择顺序；本系列把按优先级的设备选择与槽位查找解耦"
      - label: PCS
        text: "物理编码子层：MAC 与 PHY 之间的编码/解码层；fwnode PCS 让 phylink 跨固件形态复用"

  - type: closing
    tagline: "如果对你有用，点个赞，或转给需要的朋友。"
    source: "数据来源：lore.kernel.org（全内核 13 列表）· 北京时间"
---
