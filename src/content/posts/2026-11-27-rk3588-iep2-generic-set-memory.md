---
title: "RK3588 硬件去隔行迎来主线驱动 v5：封面信明言 Claude 写码、人逐行审；54 帖 RFC 要把 set_memory 收进 mm/"
date: "2026-11-27"
desc: "11-27 雷达：RK3568/RK3588 的 IEP2 硬件去隔行器迎来主线 V4L2 mem2mem 驱动 v5，封面信注明 Developed with Claude、作者逐行审校；54 帖 RFC v2 以 x86 CPA 为蓝本建通用 set_memory 核心，七大架构页表属性管理走向统一；SCHED_DEADLINE 43 帖修带宽记账；PCI 桥窗口 sizing 与资源分配串行化。"
column: "daily"
tags: ["media", "DRM", "mm", "PCI", "net", "sched", "Rust", "LSM", "arch"]
blocks:
  - type: hook
    text: >-
      今天两件都值得停留：<strong>RK3588 的硬件去隔行器终于等来主线驱动</strong>——封面信最后一行写着「Developed with Claude, I reviewed every change」；以及 <strong>x86 的 set_memory 要长成全架构通用核心</strong>，54 帖 RFC 一次性转换七大架构。
  - type: image
    src: "http://kernelplayer.oss-cn-beijing.aliyuncs.com/kernel-blog/2026-11-27/cover.png"
    alt: "封面 · 11月27日 · RK3588 去隔行驱动 v5 与 set_memory 统一战"
  - type: divider
    label: "🎬 今日导读"
    kind: primary
  - type: toc
    items:
      - label: 头条
        text: "RK3588/RK3568 IEP2 去隔行驱动 v5（AI 写码人审样本）；generic set_memory 54 帖 RFC 统一七架构"
      - label: media
        text: "LT6911GXD HDMI→MIPI 桥新驱动；verisilicon JPEG 编码器格式处理 v3；iris 补共享内存包校验"
      - label: DRM/mm
        text: "全志 H616 显示管线十一帖；panfrost 长任务改恢复不重置；PFN 映射大小页竞争修复 v4"
      - label: PCI/net/sched
        text: "PCI 桥窗口 sizing 与资源分配串行化 v3；skbuff 限制 pagecache folio 引用计数；SCHED_DEADLINE 43 帖修带宽记账"
      - label: Rust/LSM
        text: "Rust 新增 reset 控制抽象七帖；KEYS trusted 支持非对称密钥 v4"
  - type: divider
    label: "💡 今日头条"
    kind: primary
  - type: headline
    title: "RK3588 硬件去隔行迎来主线驱动 v5：AI 写码、人逐行审的样本来了"
    meta: "〔11-27 03:51 北京〕· [PATCH v5 0/4] media: rockchip: Add the IEP2 deinterlacer of RK3568/RK3588"
    points:
      - label: 现状
        text: "RK3568/RK3588 SoC 里内置 IEP2 硬件去隔行器（deinterlacer，把隔行扫描视频还原成逐行的专用 IP），但主线内核一直没有它的驱动——能参考的只有 Alex Bee 早年写的上一代 IEP 驱动。想用去隔行，只能走 GStreamer 软件算法，或厂商 BSP 里的私有驱动。"
      - label: 痛点
        text: "隔行源（老摄像机、广电信号）在 RK3588 上是真实需求；软件去隔行吃 CPU、延迟高，硬件 IEP2 却闲置。BSP 驱动不上主线，每次升级内核都要自己移植一遍。"
      - label: 方案
        text: "4 帖 v5：dt-bindings 绑定、iommu/rockchip 新增 rockchip_iommu_restore()（IOMMU 复位后恢复的 helper，单独成帖等 iommu 维护者 ack）、V4L2 mem2mem 形态的 IEP2 驱动本体、RK3588 设备树节点。V4L2 侧沿用 Alex Bee 的 IEP 驱动框架。"
      - label: 为什么
        text: "去隔行本质是「进一帧、出一帧」的内存到内存转换，V4L2 mem2mem（内核给这类转换器的标准框架）是正解，而不是发明私有接口；IOMMU helper 拆出去走 iommu 树，是让驱动本能干净地走 media 树合入。"
      - label: 效益
        text: "Orange Pi 5（RK3588S）实测：v4l2-compliance 59/59 全过，FFmpeg 去隔行可用（本地补丁，上游应用尚未接入），suspend/unbind/看门狗/IOMMU 故障复位都压测过，KASAN+lockdep 开刀跑。"
      - label: 下一步
        text: "等 iommu 维护者 ack 2/4 后走 media 树。已知坑：强制 1ms 看门狗切断传输时，IOMMU 的 stall/reset 命令会超时，任务失败直到 PD_VDPU 断电恢复；RK3568 尚未实测。"
    verdict: "封面信末尾那行「Developed with Claude (Anthropic), which wrote the code and the commit messages. I reviewed every change」可能是比驱动本身更大的新闻——AI 写码、人类审校的协作模式，第一次这样明晃晃地写进内核补丁封面。"
    link: "https://lore.kernel.org/linux-media/<20261126-iep2-v5-0-3deac0976f10@gmail.com>/"
  - type: headline
    title: "54 帖 RFC：x86 的 set_memory 要长成全架构通用核心"
    meta: "〔11-26 19:14 北京〕· [PATCH RFC v2 00/54] arch, mm: create a generic set_memory/change_page_attr core"
    points:
      - label: 现状
        text: "set_memory_*()（改内核页表属性：可执行/可写/缓存策略）与 set_direct_map_*() 目前由七大架构各自实现一套，全内核共 7 份独立代码。"
      - label: 痛点
        text: "需求在快速上涨：guest_memfd 要移除 direct map、ASI 要管理 direct map，都绕不开页表属性操作；今年早些时候修一个 UAF bug，同样的逻辑不得不在各架构用微妙不同的方式各修一遍，核心逻辑无法一处修复。"
      - label: 方案
        text: "Mike Rapoport 的 54 帖 RFC v2：以最久经考验的 x86 CPA（change_page_attr）实现为蓝本，在 mm/ 建通用核心——核心负责走页表、串行化请求、决定大映射如何处理、提供 direct map 计数与 debugfs 统计；各架构只管页表格式、能拆什么、别名映射定义和 TLB 刷新。"
      - label: 为什么
        text: "x86 实现最能打：能保大映射就保、必须拆才拆、处理 direct map 别名、自我串行化、做完还做 sanity check——其他架构在「一次一个 bug 地追赶」。v2 一次性转换所有实现 set_memory 的架构，就是为了证明合并没有概念缺口。"
      - label: 效益
        text: "保护更新可以做到 all-or-nothing（现在改一半失败，已改的页留半截，调用方无法恢复）；debug_pagealloc 与 KFENCE 能在所有架构以同样方式工作；arm64（BBML3）与 s390 可合并大映射、用上 EXECMEM_ROX_CACHE；未来甚至可以合并 direct map 本身。"
      - label: 下一步
        text: "RFC v2 征求意见中，各架构转换帖的 changelog 逐一列明变化——各 arch 维护者的 ack 是合入前提。"
    verdict: "「一处修核心」对「七处各修一遍」的复仇。guest_memfd 与 ASI 这类新需求，终于把页表属性管理推到了必须统一的临界点。"
    link: "https://lore.kernel.org/linux-mm/<20261126-generic-set-memory-v0-1-v2-0-723f1e33c3d8@kernel.org>/"
  - type: divider
    label: "📊 板块活跃度"
    kind: section
  - type: image
    src: "http://kernelplayer.oss-cn-beijing.aliyuncs.com/kernel-blog/2026-11-27/board-heat.png"
    alt: "板块活跃度条形图 · 11-27 近 24h"
  - type: paragraph
    text: >-
      近 24h 各板块真实计数：net 657 · DRM 543 · mm 301 · fs 142 · media 140 · Rust 125 · PCI 99 · rt 75 · block 70 · arch 67 · LSM 58 · virtio 0。
      net 与 DRM 双高峰（net 侧 mlx5/XSC/dpll 密集到货，DRM 侧 sun4i/msm/panfrost 多线并发）；virtio 窗口内无新帖。
  - type: divider
    label: "📰 media 视频采集"
    kind: section
  - type: highlight
    title: "★ LT6911GXD：HDMI 2.0 转 MIPI CSI-2 桥芯片新驱动，4K@60 经 C-PHY 输出"
    meta: "〔11-26 17:41 北京〕· [PATCH] media: i2c: Add driver for Lontium LT6911GXD HDMI to MIPI CSI-2 bridge"
    points:
      - label: 定位
        text: "media 的桥接芯片层——HDMI 源（游戏机、机顶盒、相机）要进 SoC 的 CSI-2 接收端，中间需要 LT6911GXD 这类协议转换桥。"
      - label: 做法
        text: "845 行新驱动：标准 V4L2 subdev + media controller 接口，完整 DV timings 操作集（s/g/query/enum），热插拔走线程化中断，寄存器访问用 V4L2 CCI 框架（寄存器读写抽象层）；同时在 Intel IPU bridge 列表注册 ACPI ID（INTC1124），让 Intel IPU 平台能枚举它。"
      - label: 效益
        text: "最高 4K@60fps 经 MIPI C-PHY 输出；任何带 CSI-2 接收的 SoC 平台理论上都能用这颗桥采 HDMI 源。"
    relevance: "和你相关：这正是 serdes/bridge 家族的另一种形态（HDMI→MIPI 方向），DV timings + subdev 的写法与 GMSL2 解串器驱动同一套语言。"
    link: "https://lore.kernel.org/linux-media/<20261126093908.471446-1-linx.yang@intel.com>/"
  - type: highlight
    title: "★ verisilicon JPEG 编码器格式处理 v3：OUTPUT 变了，CAPTURE 不许跟着乱"
    meta: "〔11-27 01:00 北京〕· [PATCH v3 0/5] media: verisilicon: Fix the JPEG encoder format handling"
    points:
      - label: 定位
        text: "verisilicon（hantro 系）JPEG 编码器的格式状态机——编码器有 OUTPUT（原始图进）与 CAPTURE（JPEG 出）两侧，buffer 存活期间改格式会埋下状态错位。"
      - label: 做法
        text: "5 帖 v3：buffer 存在期间保持 CAPTURE 格式不变、coded size 与 OUTPUT 侧同步、编码器上报固定 JPEG 色彩学、reset 失败时恢复 raw 格式、rockchip 平台 JPEG 编码限制到 8176x8176；同一天的 RFC 文档帖把「CAPTURE sizeimage 跨 OUTPUT 变更」的语义写进 dev-encoder 文档。"
      - label: 效益
        text: "状态机边界收严，用户态在流传输中改格式的行为有了明确语义——编码器驱动与应用双方的契约第一次成文。"
    relevance: "做 V4L2 编码器/mem2mem 驱动的直接参考：格式协商的状态边界是 review 必查项。"
    link: "https://lore.kernel.org/linux-media/<20261126-hantro-jpeg-enc-fixes-v3-0-07357d84a64b@gmail.com>/"
  - type: highlight
    title: "★ iris 补三道包大小校验：固件共享内存，信之前先量长度"
    meta: "〔11-27 05:30 北京〕· [PATCH v2 0/3] media: iris: add missing packet size checks"
    points:
      - label: 定位
        text: "高通 iris 视频编解码驱动与固件的共享内存接口——从共享内存读出的「包」自带长度字段，驱动此前直接信任，越界读在 gen1 序列变更事件里已被抓包。"
      - label: 做法
        text: "3 帖 v2：拒绝比 size 字段还小的包、从共享内存读完先校验包大小、修 gen1 sequence change 事件的越界读。"
      - label: 效益
        text: "固件侧数据不可信 → 驱动侧逐包校验，一类「固件被攻破/出 bug 就拖内核下水」的路径被堵上。"
    relevance: "所有与固件共享内存的驱动（camera ISP、vcodec、NPU）都该对照自查：长度字段一律按不可信输入处理。"
    link: "https://lore.kernel.org/linux-media/<20261126212904.27207-1-dennylin0707@gmail.com>/"
  - type: divider
    label: "📰 DRM 显示"
    kind: section
  - type: highlight
    title: "★ 全志 H616 显示管线十一帖：sun4i 家族再添一块拼图"
    meta: "〔11-27 05:44 北京〕· [PATCH 00/11] drm/sun4i: Add H616 display pipeline support"
    points:
      - label: 定位
        text: "sun4i DRM 驱动的平台支持层——全志 H616（电视盒子/开发板常见 SoC）的显示管线此前未进主线。"
      - label: 做法
        text: "11 帖补齐 H616 的显示管线支持（DE33 显示引擎一代），沿用 sun4i 既有框架扩展。"
      - label: 效益
        text: "H616 设备（Orange Pi Zero 2 等）显示输出向主线开箱可用迈进一步。"
    relevance: "做 ARM 开发板显示的同行：新平台接入 sun4i 是「顺着既有框架加 SoC 数据」的标准姿势。"
    link: "https://lore.kernel.org/dri-devel/<20261126214433.3562326-1-jernej.skrabec@gmail.com>/"
  - type: highlight
    title: "★ panfrost 长任务改「恢复」不「重置」：v4 十七帖修映射错误路径"
    meta: "〔11-26 17:37 北京〕· [PATCH v4 00/17] drm/panfrost: Resume long jobs instead of resetting, and mapping error path fixes"
    points:
      - label: 定位
        text: "panfrost（Arm Mali GPU 开源驱动）的调度错误处理——长任务超时的传统做法是整 GPU 重置，所有上下文跟着陪葬。"
      - label: 做法
        text: "17 帖 v4：长任务改为挂起后恢复执行而非直接重置，配套修掉一批映射（mapping）错误路径问题。"
      - label: 效益
        text: "长计算任务（CL/推理负载）不再被一刀切重置误伤；映射错误路径的清理让故障注入下的行为可预期。"
    relevance: "GPU 调度从「出事就重来」到「能续就续」，是桌面与嵌入式 GPU 共同的成熟化方向。"
    link: "https://lore.kernel.org/dri-devel/<20261126-panfrost-long-jobs-v4-0-23579629ceca@gmail.com>/"
  - type: divider
    label: "📰 mm 内存管理"
    kind: section
  - type: highlight
    title: "★ PFN 映射的大小页竞争修复 v4：huge 与非 huge fault 同图竞逐"
    meta: "〔11-26 22:36 北京〕· [PATCH v4 0/4] mm: fix races between huge and non-huge faults in PFN mappings"
    points:
      - label: 定位
        text: "mm 的 PFN 映射层（驱动把设备物理页直接映进用户态的路径，vfio/graphics 常用）——同一片 PFN 区域上，大页 fault 与普通页 fault 并发时此前存在竞争窗口。"
      - label: 做法
        text: "4 帖 v4 修正两类 fault 在 PFN 映射上的并发交互。"
      - label: 效益
        text: "设备直通/大页混用场景的偶发映射错乱被收敛——这类 bug 的症状通常是「压力下一周一次」级别的难查。"
    relevance: "做 vfio/设备映射的直接相关；也是「大页化改造别忘了回头看小页路径」的又一样本。"
    link: "https://lore.kernel.org/linux-mm/<20261126-huge-pfnmap-fault-races-v4-0-feecd58bb14f@kernel.org>/"
  - type: highlight
    title: "★ 迁移时批量解映射大 folio：rmap 走查 v3"
    meta: "〔11-26 17:53 北京〕· [PATCH v3 0/3] mm/rmap: batch the unmap of large folios during migration"
    points:
      - label: 定位
        text: "页迁移路径上的 rmap（反向映射：从物理页找回所有映射它的页表项）——大 folio 迁移要逐个页表项解除映射，folio 越大越贵。"
      - label: 做法
        text: "3 帖 v3：迁移过程中对大 folio 的解映射做批量化处理。"
      - label: 效益
        text: "大 folio 迁移成本下降——分层内存/NUMA 平衡这类重度迁移用户的隐性开销收敛。"
    relevance: "大 folio 渗透进每条 mm 子路径的又一例：分配之后，迁移、回收、解映射都在逐个适配。"
    link: "https://lore.kernel.org/linux-mm/<20261126-migrate-rmap-batch-v3-0-4112998fb472@amd.com>/"
  - type: divider
    label: "📰 PCI / net / sched"
    kind: section
  - type: highlight
    title: "★ PCI 桥窗口 sizing 与资源分配串行化 v3：十七帖收敛竞态入口"
    meta: "〔11-26 07:09 北京〕· [PATCH v3 00/17] PCI: Serialize bridge window sizing and resource assignment"
    points:
      - label: 定位
        text: "PCI 资源分配核心——桥窗口（bridge window，决定下游设备 BAR 落在哪段地址）的测量（sizing）与资源分配是两个步骤，此前各调用方自行进入，竞态与重复分配防不胜防。"
      - label: 做法
        text: "17 帖 v3：新增 pci_bus_size_and_assign_resources() 一步到位的入口，pci_bus_sem 全程持锁；acpiphp/EDAC/asus-wmi/hyperv/parisc 等 9 处调用方统一切换；最后删掉旧的 pci_bus_assign_resources()。"
      - label: 效益
        text: "热插拔与 resize 路径的竞态窗口被结构性消除——锁边界从「各调用方自觉」变成「入口即持锁」。"
    relevance: "「加一个新入口并把旧入口删除」的内核清理范式：不留两条路，才不会有人走错路。"
    link: "https://lore.kernel.org/linux-pci/<20261125230925.2441-1-ilpo.jarvinen@linux.intel.com>/"
  - type: highlight
    title: "★ skbuff 给 pagecache folio 引用计数设上限：v2 四帖"
    meta: "〔11-27 05:19 北京〕· [PATCH net v2 0/4] net: skbuff: limit pagecache folio refcount"
    points:
      - label: 定位
        text: "net↔mm 耦合点——skb 分片（frags）可以直接引用 pagecache 的 folio（sendfile/splice 零拷贝路径），每个引用都抬 folio 的引用计数；引用计数有上限，被网络路径钉爆会让 pagecache 页无法回收。"
      - label: 做法
        text: "4 帖 v2：在拷贝 frag 引用、重排 frags、splice 页进 skb、从 socket splice 四条路径上，统一给 pagecache folio 的引用计数设限。"
      - label: 效益
        text: "零拷贝狂飙时 pagecache 不再被网络栈长期绑架——内存回收行为回到 mm 的掌控之中。"
    relevance: "零拷贝不是免费的：它把「谁拥有这页」的问题推给了引用计数，而计数是会满的。"
    link: "https://lore.kernel.org/linux-mm/<20261126-skb_refcount_overflow-v2-0-a6f600a5634a@kernel.org>/"
  - type: highlight
    title: "★ SCHED_DEADLINE 43 帖 v11：带宽记账 bug 一次大清仓"
    meta: "〔11-26 09:08 北京〕· [PATCH v11 00/43] sched/deadline: bandwidth accounting fixes and selftests"
    points:
      - label: 定位
        text: "SCHED_DEADLINE（硬实时调度类，按「预留带宽」接纳任务）的记账层——total_bw/this_bw 记错，root domain 就会超卖容量放进不该放的任务，或拒绝本来放得下的任务。"
      - label: 做法
        text: "35 个修复按主题分组（root domain 重建、cpuset attach、策略变更……），每组配 deadline_bw_test 自测用例，合计 43 帖；纯代码阅读揪出的三个更狠的后果：rebuild 触发 BUG_ON、rt_mutex 的 deadline 捐献者已退出导致下次 refill 读已释放内存、任务永远不再运行。"
      - label: 效益
        text: "deadline 任务的「预留多少就得到多少」重新可信；配套自测框架让这类记账回归以后能自动抓。"
    relevance: "做实时音视频管线的注意：SCHED_DEADLINE 的带宽承诺，过去在 cpuset 变动时可能并不兑现。"
    link: "https://lore.kernel.org/linux-rt-devel/<cover.1795646914.git.mathieu.desnoyers@efficios.com>/"
  - type: divider
    label: "📰 Rust / LSM"
    kind: section
  - type: highlight
    title: "★ Rust reset 控制抽象七帖：驱动基础原语再补一块"
    meta: "〔11-27 00:05 北京〕· [PATCH 0/7] rust: reset: add reset control abstractions"
    points:
      - label: 定位
        text: "Rust for Linux 的 kernel crate 抽象层——reset controller（SoC 里给各 IP 块统一发复位信号的框架）此前没有安全 Rust 封装。"
      - label: 做法
        text: "7 帖：把 C 的 reset_control API 包成安全 Rust 抽象。"
      - label: 效益
        text: "Rust 驱动（尤其 nova/tyr 这批 GPU 驱动）操作复位信号不再需要手写 unsafe——平台驱动的常用原语又齐一件。"
    relevance: "SoC 驱动几乎每个都要碰 reset——Rust 抽象的覆盖面正在逼近「能写完整平台驱动」的临界点。"
    link: "https://lore.kernel.org/dri-devel/<20261126-b4-rust-reset-v1-0-9c4c3d029080@collabora.com>/"
  - type: highlight
    title: "★ KEYS trusted 支持非对称密钥 v4：TPM 信任根延伸到公钥场景"
    meta: "〔11-27 04:50 北京〕· [PATCH v4 00/11] KEYS: trusted: asymmetric keys"
    points:
      - label: 定位
        text: "内核密钥环的 trusted keys（密钥材料封存在 TPM 等硬件信任根里）——此前只支持对称密钥，非对称场景（签名验签）要另想办法。"
      - label: 做法
        text: "11 帖 v4：trusted 密钥类型扩展到非对称密钥。"
      - label: 效益
        text: "验签密钥也能获得硬件信任根保护——安全启动链、模块签名验证等场景的密钥保管多一个选项。"
    relevance: "密钥管理是安全链最不起眼却最要命的一环；trusted keys 的边界在哪，值得安全方向的读者跟一轮 review。"
    link: "https://lore.kernel.org/linux-security-module/<20261126205021.2200819-1-jarkko@kernel.org>/"
  - type: more
    title: "更多动态 · 新驱动与平台"
    items:
      - link: "https://lore.kernel.org/linux-media/<1757ee89-1c08-49d6-9a85-e9b516c889df@arm.com>/"
        text: "[PATCH 13/24] Arm Mali-C720 ISP 驱动系列获 Arm 内部 review 推进"
        time: "11-26 23:53"
      - link: "https://lore.kernel.org/linux-media/<20261126-purwa_camss-v6-0-5ab97aea3832@oss.qualcomm.com>/"
        text: "[PATCH v6 0/3] 高通 camss 新增 purwa 平台支持"
        time: "11-26 19:17"
      - link: "https://lore.kernel.org/linux-media/<20261126-jshekhar-v3-dcp-v3-0-f1e9d7505039@oss.qualcomm.com>/"
        text: "[PATCH v3 00/21] drm/msm 新增高通 DCP 显示支持"
        time: "11-26 14:29"
      - link: "https://lore.kernel.org/dri-devel/<20261126-panthor-performance-counters-v8-0-6e7db0ec33f5@arm.com>/"
        text: "[PATCH v8 0/3] drm/panthor 性能计数器（单手动客户端）第八轮"
        time: "11-27 04:58"
      - link: "https://lore.kernel.org/dri-devel/<20261126213652.3716162-1-dakr@kernel.org>/"
        text: "[PATCH 0/4] nova-core：GpuMm 准备支持共享访问"
        time: "11-27 05:37"
      - link: "https://lore.kernel.org/linux-mm/<20261125233020.1380594-1-vitorhg20080@gmail.com>/"
        text: "[PATCH RFC 00/19] riscv 新增乐鑫 ESP32-P4 初步支持"
        time: "11-26 07:30"
      - link: "https://lore.kernel.org/lkml/<20261126-a733-cubie-a7s-dt-v6-0@gmail.com>/"
        text: "[PATCH v6 0/5] 全志 A733 与 Radxa Cubie A7 设备树"
        time: "11-27 04:35"
      - link: "https://lore.kernel.org/netdev/<20261126145711.70868-1-tianx@yunsilicon.com>/"
        text: "[PATCH v2 00/11] 云硅 XSC 以太网驱动第二轮"
        time: "11-26 22:57"
  - type: more
    title: "更多动态 · 修复与清理"
    items:
      - link: "https://lore.kernel.org/linux-media/<c0fc91738531352473bb7c830c4a1b6fb928bf60.camel@ndufresne.ca>/"
        text: "[PATCH] media: mediatek mdp3 修 SCP 移除时的潜在 use-after-free"
        time: "11-27 06:33"
      - link: "https://lore.kernel.org/dri-devel/<20261126170535.361985-1-vz@kernel.org>/"
        text: "[PATCH 0/2] drm/msm fbdev：修 framebuffer 销毁时的 pin 泄漏"
        time: "11-27 01:05"
      - link: "https://lore.kernel.org/netdev/<20261126164150.8838-1-mdshahid03@gmail.com>/"
        text: "[PATCH net v2] tcp：修 tcp_cong_avoid_ai() 除零"
        time: "11-27 00:42"
      - link: "https://lore.kernel.org/netdev/<20261126094722.73025-1-apasichnik9@gmail.com>/"
        text: "[PATCH net v2 0/2] wireguard：peer 移除时释放排队报文并补测试"
        time: "11-26 17:47"
      - link: "https://lore.kernel.org/netdev/<CAEh2-qxSFdNBCeCn4k-J4ivtZs2hx1SZOv=UiPZtm+KcBiA6nw@mail.gmail.com>/"
        text: "[BUG] r8169：RTL8126A 开 TSO 后 TX 吞吐从 2.5Gbps 崩到约 3Mbps"
        time: "11-26 22:56"
      - link: "https://lore.kernel.org/linux-security-module/<179566442733.1993761.8053687674090289362@163.com>/"
        text: "[PATCH] landlock：限制打开命名空间文件描述符"
        time: "11-26 11:42"
      - link: "https://lore.kernel.org/linux-mm/<20261126014518.1318583-1-senozhatsky@chromium.org>/"
        text: "[PATCH] zram：不再原地修改 cont sysfs 的 store 缓冲区"
        time: "11-26 09:59"
      - link: "https://lore.kernel.org/lkml/<20261126-rwsem-dont-steal-from-queued-writer-v2-1-9772914de49e@kernel.org>/"
        text: "[PATCH v2] rwsem：有 writer 排队时，reader 不得续持锁"
        time: "11-27 06:14"
  - type: divider
    label: "📌 机制雷达：6 条跨域大改动"
    kind: primary
  - type: toc
    items:
      - label: generic set_memory
        text: "以 x86 CPA 为蓝本在 mm/ 建通用页表属性核心，54 帖转换七架构（详见头条）· <a href=\"https://lore.kernel.org/linux-mm/<20261126-generic-set-memory-v0-1-v2-0-723f1e33c3d8@kernel.org>/\">原文</a>"
      - label: IEP2 mem2mem 驱动
        text: "RK3588 硬件去隔行进 V4L2 mem2mem 框架，IOMMU 恢复 helper 拆帖走 iommu 树（详见头条）· <a href=\"https://lore.kernel.org/linux-media/<20261126-iep2-v5-0-3deac0976f10@gmail.com>/\">原文</a>"
      - label: dma-fence 时间戳
        text: "时间戳乱序热修三连：dma-fence 本体、drm/sched、amdgpu 三层同补，稳定版先行、根治版随后· <a href=\"https://lore.kernel.org/linux-media/<20261126172046.2473303-2-phasta@kernel.org>/\">原文</a>"
      - label: PCI 资源串行化
        text: "桥窗口 sizing 与资源分配合并为单一持锁入口，9 处调用方切换、旧入口删除（详见亮点）· <a href=\"https://lore.kernel.org/linux-pci/<20261125230925.2441-1-ilpo.jarvinen@linux.intel.com>/\">原文</a>"
      - label: sysctl overlay 注册
        text: "RFC 九帖：sysctl 命名空间注册从 ARRAY kmemdup 改为 overlay 机制，注册路径省一次全量拷贝· <a href=\"https://lore.kernel.org/netdev/<20261126-lklm-sysctl-ctx-flatarray-v1-0-d7fc9cc9b03e@kernel.org>/\">原文</a>"
      - label: VKMS configFS v7
        text: "43 帖：虚拟显示测试基建 VKMS 引入批量 configFS 属性，测试面从硬编码走向运行时可配· <a href=\"https://lore.kernel.org/dri-devel/<20261126-vkms-all-config-v7-0-21194cda2468@bootlin.com>/\">原文</a>"
  - type: divider
    label: "📖 本期概念速查"
    kind: primary
  - type: toc
    items:
      - label: 去隔行（deinterlace）
        text: "把隔行扫描（奇偶场分时传输的老视频格式）还原成逐行画面的处理；IEP2 是 RK3568/RK3588 内置的专用硬件"
      - label: V4L2 mem2mem
        text: "内存到内存的 V4L2 设备框架：输入 buffer 进、输出 buffer 出——编解码器、缩放器、去隔行器都长这个形态"
      - label: CCI 框架
        text: "V4L2 的寄存器读写抽象（Camera Command Interface）：subdev 驱动不用再手写 i2c regmap 样板代码"
      - label: DV timings
        text: "数字视频时序标准（V4L2 DV Timings API）：桥芯片用它来检测/上报输入源的分辨率与刷新率"
      - label: set_memory / CPA
        text: "修改内核页表属性的 API 族（x86 内部叫 change_page_attr）：改可执行位、可写位、缓存策略——模块加载、调试、机密计算都靠它"
      - label: direct map
        text: "内核把全部物理内存线性映射到固定虚拟地址区的机制；guest_memfd/ASI 想动它，正是本次 set_memory 统一战的导火索"
      - label: SCHED_DEADLINE 带宽记账
        text: "deadline 调度类按「运行时间/周期」给任务预留 CPU 带宽，root domain 记账决定接纳或拒绝——记错账 = 超卖或饿死"
      - label: 桥窗口（bridge window）
        text: "PCI 桥下游设备可见的地址区间：测量（sizing）+ 分配（assignment）两步走，本次系列把两步并进一个持锁入口"
      - label: trusted keys
        text: "密钥材料封存在 TPM 等硬件信任根里的内核密钥类型；v4 系列把它从对称密钥扩展到非对称密钥"
  - type: closing
    tagline: "如果对你有用，点个赞，或转给需要的朋友。"
    source: "数据来源：lore.kernel.org（全内核 13 列表）· 数据截至 11-27 06:47 北京"
---
