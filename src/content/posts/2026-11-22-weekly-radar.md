---
title: "内核周报：AI 智能体逼出隔离新对象，PCI 热升级排队进 next"
date: "2026-11-22"
desc: "rootns 把容器隔离做成 fd 对象（动机直指 AI 智能体沙箱），PCI Live Update 已进 linux-next；sched/deadline 三天 8 版修 32 个 bug；12 板块热度全周累计。"
column: "weekly"
tags: ["内存管理", "进程调度", "PCI/总线", "架构动向"]
blocks:
  - type: hook
    text: >-
      本周内核主线最硬的两件事：<strong>rootns 把「跑 AI 智能体」逼成了内核新对象</strong>，以及 <strong>PCI Live Update 率先挤进 linux-next</strong>——换内核不再重启设备。
  - type: image
    src: "http://kernelplayer.oss-cn-beijing.aliyuncs.com/kernel-blog/2026-11-22/cover.png"
    alt: "封面 · 11月22日 · 每周全局雷达"
  - type: divider
    label: "📌 本周导读"
    kind: primary
  - type: toc
    items:
      - label: "窗口"
        text: "抓取窗口 11-16~11-22（北京），高流量列表限最新 400 条——netdev 实际覆盖最近约 1 天、lkml 约 6 小时，低频列表覆盖全周；数据截至 11-22 09:00 北京"
      - label: "头条"
        text: "rootns v5：为隔离 LLM 智能体而生的 fd 化命名空间对象；PCI Live Update v11 已进 linux-next"
      - label: "最活跃"
        text: "sched/deadline 带宽核算修复：三天从 v2 冲到 v10，共修 32 个 bug"
      - label: "趋势"
        text: "Sashiko AI 评审本周在至少 5 个系列里抓到真 bug，维护者按单迭代——AI 评审已进入内核工作流"
  - type: divider
    label: "💡 今日头条"
    kind: primary
  - type: headline
    title: "给 AI 智能体造笼子：rootns 把容器隔离做成一个 fd 对象"
    meta: "〔11-21 08:08 北京〕· [RFC PATCH v5 00/25] rootns: fd-bound process closures · Jarkko Sakkinen"
    points:
      - label: "现状"
        text: "容器隔离靠 namespace 拼装：OCI runtime 得先起 helper 进程，在「半成品容器」里边跑边挂 mount、配 user namespace——配置过程本身就是活的暴露面。"
      - label: "痛点"
        text: "作者原话：跑不可信的 LLM 智能体负载后，才发现 OCI runtime 必须最小化「活配置面」。同期 LWN 也在连发 userns 权限过宽的讨论，方向一致。"
      - label: "方案"
        text: "rootns 是一个匿名 inode 控制对象：一次创建就绑死一整套 detached namespace（空 mount、PID、UTS、IPC、net、cgroup、time），先建成、后上线，fd 可 poll、可 ioctl 取成员 ns。"
      - label: "为什么"
        text: "把「配置」与「运行」拆成两阶段：配套新系统调用 userns_set_idmap() 可在 nsfs fd 上原子配置 idmap，fd 还能用 SCM_RIGHTS 委托给特权 daemon——非特权创建者也能安全用。"
      - label: "效益"
        text: "OCI runtime 的活配置面被压到最小；AI agent 沙箱第一次有了内核级抓手，而不是在用户态绕。"
      - label: "下一步"
        text: "仍是 RFC v5，Sashiko 已抓到 syscall 表符号写错（sys_sys_ 双前缀）；它从 David Howells 2025 年的 container object 提案演化而来，LWN 本周专文《Containers as a recognized kernel object》同期讨论。"
    verdict: "AI 负载第一次反向塑造内核隔离原语——这个系列的走向值得每周盯。"
    link: "https://lore.kernel.org/linux-security-module/<20261121000844.1863324-1-jarkko@kernel.org>/"
  - type: headline
    title: "换内核不重启设备：PCI Live Update 已排队进 linux-next"
    meta: "〔11-19 06:37 北京〕· [PATCH v11 00/13] PCI: liveupdate: PCI core support for Live Update · David Matlack (Google)"
    points:
      - label: "现状"
        text: "云厂商升级宿主机内核，要么重启、要么迁 VM；VFIO 直通给虚拟机的设备在 kexec 换内核时必然中断。"
      - label: "痛点"
        text: "机群规模下「升级内核 = 全网 VM 抖动」，直通设备是热升级最后一块绊脚石。"
      - label: "方案"
        text: "PCI core 支持 Live Update：借 Kexec Handover（KHO）把 PCI 状态（含上游桥、总线号、ACS 寄存器）随 kexec 交接给新内核，设备全程不中断 DMA。"
      - label: "为什么"
        text: "走 FLB（File-Lifecycle-Bound）handler 挂进通用 liveupdate 框架，而不是 PCI 私造一套——复用同一套 handover 基础设施。"
      - label: "效益"
        text: "VFIO 直通的 VM 跨宿主内核升级持续运行；系列 11-19 已合入 linux-next，内核还为此新立了 liveupdate.git 树与 MAINTAINERS 条目。"
      - label: "下一步"
        text: "v12 在准备（AI 评审小修）；VF 与 P2P 设备的 preservation 留给后续系列，目标下一个合并窗口。"
    verdict: "机群热升级从「演示」走向「排队合入」——这是本周最实的进展。"
    link: "https://lore.kernel.org/linux-pci/<20261118223704.3286085-1-dmatlack@google.com>/"
  - type: divider
    label: "📊 板块热度"
    kind: section
  - type: image
    src: "http://kernelplayer.oss-cn-beijing.aliyuncs.com/kernel-blog/2026-11-22/board-heat.png"
    alt: "板块热度条形图 · 本周（11-16~11-22）累计"
  - type: paragraph
    text: >-
      本周 7 天累计（每日 24h 计数逐日求和）：net 5191 · DRM 2848 · mm 2780 · fs 1652 · media 1313 · LSM 982 · PCI 925 · block 710 · rt 600 · Rust 498 · arch 154 · virtio 1。net 一骑绝尘（合并窗口刚过、net-next 积压集中出清），virtio 全周仅 1 封——低频不等于没料（见下文 virtio-blk 加密讨论）。
  - type: divider
    label: "📰 rt 实时调度"
    kind: section
  - type: highlight
    title: "三天 8 个版本：sched/deadline 一口气修 32 个带宽核算 bug"
    meta: "〔11-21 04:42 北京〕· [PATCH v10 00/40] sched/deadline: bandwidth accounting fixes and selftests · Mathieu Desnoyers"
    points:
      - label: "定位"
        text: "调度器 deadline 类的准入控制层：root domain 的 total_bw / runqueue 的 this_bw 记错，就会超收 deadline 任务或全部拒收。"
      - label: "做法"
        text: "按主题分组修复（root domain 重建、cpuset attach、rtmutex 链），每组配套 deadline_bw_test 自测；其中一个 bug 直接搞死内核，三个是 rtmutex 链上读已释放内存。"
      - label: "效益"
        text: "修复全部带 Cc: stable；11-18 v2 → 11-21 v10，v10 专门清掉 Sashiko AI 评审在 v9 里抓出的问题。"
    relevance: "做实时/截止期调度的读者：这组修复会回移植 stable，值得跟踪自己内核版本是否命中。"
    link: "https://lore.kernel.org/linux-rt-devel/<cover.1795207232.git.mathieu.desnoyers@efficios.com>/"
  - type: divider
    label: "📰 mm 内存管理"
    kind: section
  - type: highlight
    title: "Private NUMA nodes：把一类内存划出内核的「常规管理面」"
    meta: "〔11-21 02:09 北京〕· [PATCH 00/60] Private NUMA nodes · Gregory Price (Meta)"
    points:
      - label: "定位"
        text: "mm 的节点抽象层：现有 NUMA 节点上的内存统统进 page allocator、cpuset、mempolicy、统计记账——想给「特殊内存」开个例外没有门路。"
      - label: "做法"
        text: "分四段共 61 个补丁：先引入 N_MEMORY_COMMON 概念，再把 folio 遍历类服务限制到 common 内存，然后定义 N_MEMORY_PRIVATE（不进 cpusets/mempolicy/记账/常规分配路径），最后接上热插拔与 dax/kmem 私有模式。"
      - label: "效益"
        text: "前 26 个补丁零行为变化、可独立合入——典型的「先铺平地、再盖楼」推法，评审压力被刻意拆小。"
    relevance: "CXL 内存、安全/隔离内存的落地路径都指向这类「私有节点」抽象。"
    link: "https://lore.kernel.org/linux-mm/<20261120-private_nodes_v6-v1-0-74f5f9a115c2@gourry.net>/"
  - type: toc
    items:
      - label: "DAMON"
        text: "〔11-22 05:00 北京〕[PATCH 00/27] DAMON 开放「数据属性发现」上报通道，让外部实体把观测结论喂给 DAMON；v1 已被 Sashiko 抓到一处问题，v2 在路上 · <a href=\"https://lore.kernel.org/linux-mm/<20261121210013.130397-1-sj@kernel.org>/\">原文</a>"
  - type: divider
    label: "📰 media 视频采集"
    kind: section
  - type: highlight
    title: "Lenovo Yoga Book 双摄像头支持叠到 v11：AtomISP 老树开新花"
    meta: "〔11-21 21:32 北京〕· [PATCH v11 00/14] media: Add Lenovo Yoga Book camera support"
    points:
      - label: "定位"
        text: "设备使能层：Yoga Book X91L 前置 OV2740 + 后置 OV8858（配 WV517S 对焦马达），挂在 AtomISP ISP2401（Cherry Trail）上。"
      - label: "做法"
        text: "v11 砍掉 ACPI initializer 改动、复用已有 IPU bridge 入口；CSI-2 时序改 div64_s64()，RAW 协商跟随 sensor 广告格式；依赖一个 V4L2 subdev release 修复先行。"
      - label: "效益"
        text: "双摄像头 RAW Bayer 采集打通；迭代到 v11 说明维护者在逐条过寄存器表来源与白平衡控件这类细节。"
    relevance: "做 sensor 使能的读者：这是「老 ISP + 新 sensor」组合的完整踩坑样本，ACPI/CSI-2/执行器依赖三件套齐活。"
    link: "https://lore.kernel.org/linux-media/<cover.1795267528.git.mauriziocasciano7@gmail.com>/"
  - type: toc
    items:
      - label: "os05b10"
        text: "〔11-21 15:01 北京〕[PATCH v6 00/15] os05b10 sensor 驱动重构并加新特性 · <a href=\"https://lore.kernel.org/linux-media/<20261121070107.1768-1-tarang.raval@siliconsignals.io>/\">原文</a>"
      - label: "iris"
        text: "〔11-20 19:11 北京〕[PATCH v7 00/12] 高通 iris 视频驱动把 iommu 迁到子节点（IOVA 处理重构） · <a href=\"https://lore.kernel.org/linux-media/<20261120-vpu_iommu_iova_handling-v7-0-25a771235a7f@oss.qualcomm.com>/\">原文</a>"
  - type: divider
    label: "📰 DRM 显示"
    kind: section
  - type: highlight
    title: "DRM state readout v9：把 i915 的 fastboot 经验抽象成 KMS 公共基础设施"
    meta: "〔11-20 20:55 北京〕· [PATCH v9 00/42] drm: Implement state readout support"
    points:
      - label: "定位"
        text: "KMS 初始化层：开机时若固件已点亮屏幕，内核应直接读出硬件状态接管、跳过第一次 modeset（i915 叫 fastboot），此前各驱动各写各的。"
      - label: "做法"
        text: "在 KMS 建读回基础设施 + 驱动钩子；非阻塞提交时还能把刚提交的状态读回来比对，验证读回逻辑本身；首个落地驱动是 TIDSS（TI AM62 实测，走 drm_bridge_connector）。"
      - label: "效益"
        text: "嵌入式显示「开机无闪屏」有了公共路径；比对机制让读回代码可被持续测试，不是一次性摆设。"
    relevance: "嵌入式显示读者：AM62 + DPI→HDMI bridge 是最贴近量产板的参考组合。"
    link: "https://lore.kernel.org/dri-devel/<20261120-drm-state-readout-v9-0-a67c2b45b8ec@kernel.org>/"
  - type: toc
    items:
      - label: "VKMS"
        text: "〔11-21 02:16 北京〕[PATCH v6 00/43] VKMS 引入一批 configFS 属性，虚拟显示可在线改配置（测试基础设施强化） · <a href=\"https://lore.kernel.org/dri-devel/<20261120-vkms-all-config-v6-0-78ace90f4fc1@bootlin.com>/\">原文</a>"
      - label: "K3 显示"
        text: "〔11-21 15:41 北京〕[PATCH v3 00/17] SpacemiT K3（RISC-V）显示支持 · <a href=\"https://lore.kernel.org/dri-devel/<20261121-k3-display-v3-0-ec419e8e96b8@gmail.com>/\">原文</a>"
  - type: divider
    label: "📰 PCI 总线"
    kind: section
  - type: highlight
    title: "桥窗口并发分配出真问题：有人把窗口配到了内存条上"
    meta: "〔11-20 21:47 北京〕· [PATCH v2 00/16] PCI: Serialize bridge window sizing and resource assignment · Ilpo Järvinen (Intel)"
    points:
      - label: "定位"
        text: "PCI 资源分配层：rescan/hotplug 与 sysfs BAR resize 两条入口并发跑「量尺寸 + 分资源」，锁各管一段、合起来没人管全程。"
      - label: "做法"
        text: "QEMU 合成桥实测复现：虚假 resize 失败、pci_dev_res_restore() WARN、__release_resource() 空指针、桥窗口被配到 RAM 上；新增 pci_res_setup_lock 把两阶段串行化，入口统一持 pci_bus_sem。"
      - label: "效益"
        text: "复现脚本下全部症状消失；资源分配的正确性从「祈祷不撞车」变成显式串行。"
    relevance: "玩 PCIe 热插拔/BAR resize 的读者（如 resizable BAR 场景）直接相关。"
    link: "https://lore.kernel.org/linux-pci/<20261120134716.3027-1-ilpo.jarvinen@linux.intel.com>/"
  - type: toc
    items:
      - label: "driver core"
        text: "〔11-20 19:11 北京〕[PATCH v2 00/10] driver_override 改为默认拒绝：强制绑定未准备的驱动常踩空指针，改为显式 opt-in（.support_driver_override），内核参数可开回 · <a href=\"https://lore.kernel.org/linux-pci/<cover.1795171088.git.u.kleine-koenig@baylibre.com>/\">原文</a>"
  - type: divider
    label: "📰 net 网络"
    kind: section
  - type: toc
    items:
      - label: "netns 搬家"
        text: "〔11-22 07:21 北京〕[PATCH net-next v5 0/4] 让设备跨 netns 移动更便宜：rt_genid/fib6_sernum 改全 netns 共享序号，__dev_change_net_namespace() 摘掉 rcu_barrier() · <a href=\"https://lore.kernel.org/netdev/<20261121-bug-net-netns-move-rcu-barrier-v5-0-100a3b5d9090@linux.dev>/\">原文</a>"
      - label: "XLVF"
        text: "〔11-22 07:01 北京〕[PATCH net-next v7 00/15] Intel 给 iavf 加大 VF：ice 支持最多 256 VF 队列，devlink 增资源表达 · <a href=\"https://lore.kernel.org/netdev/<20261121230123.316391-1-przemyslaw.kitszel@intel.com>/\">原文</a>"
      - label: "本周基调"
        text: "net 板块 5191 条居首但多为窗口后修复洪流，机制级亮点偏少——热度不等于分量。"
  - type: divider
    label: "📰 fs 文件系统"
    kind: section
  - type: highlight
    title: "fs-verity for XFS 叠到 v19：离进门只差一层窗户纸"
    meta: "〔11-20 23:58 北京〕· [PATCH v19 00/15] fs-verity support for XFS with post EOF merkle tree"
    points:
      - label: "定位"
        text: "文件系统完整性层：fs-verity 给文件做 Merkle 树校验，XFS 一直缺支持（ext4/f2fs/btrfs 早有）。"
      - label: "做法"
        text: "v19 继续补边界：禁 Zoned 设备、禁 LBS 复合页、禁 DAX 同时使能；IOMAP_F_FSVERITY 挪进 bmbt 转换；scrub 学会修 verity 标志不一致的 inode。"
      - label: "效益"
        text: "19 个版本说明评审在收尾阶段抠的是兼容矩阵而非架构；XFS 用户离原生文件级完整性校验不远了。"
    relevance: "做存储/固件签名校验链路的读者可关注合入时点。"
    link: "https://lore.kernel.org/linux-fsdevel/<20261120155752.192025-1-aalbersh@kernel.org>/"
  - type: divider
    label: "📰 Rust"
    kind: section
  - type: highlight
    title: "Rust xarray 补 entry API：往「能写真驱动」再挪一格"
    meta: "〔11-20 21:11 北京〕· [PATCH v6 00/12] rust: xarray: add entry API with preloading"
    points:
      - label: "定位"
        text: "Rust-for-Linux 抽象层：xarray 是内核最常用的索引容器之一，Rust 侧此前只有基础 load/store。"
      - label: "做法"
        text: "先抽象 C 的 xa_state（顺带去掉一次多余 rcu 锁），再加 entry API 与 preloading（分配在锁外做，防锁内分配失败）。"
      - label: "效益"
        text: "Rust 驱动写「查不到就插」这类常规路径不再需要 unsafe 绕行。"
    relevance: "关注 Rust 驱动生态的读者：抽象完备度决定真驱动什么时候能量产。"
    link: "https://lore.kernel.org/rust-for-linux/<20261120-xarray-entry-send-v6-0-1f69d7385f70@kernel.org>/"
  - type: divider
    label: "📰 LSM 安全"
    kind: section
  - type: toc
    items:
      - label: "本周主线"
        text: "rootns 系列（见头条）——安全域本周的中心事件就是命名空间对象化"
      - label: "KEYS"
        text: "〔11-21 20:50 北京〕[PATCH v2] 修 construct_key 类型解引用缺信号量保护；另有 keyctl_pkey 缓冲区溢出与 PKCS#1 空消息解密修复 · <a href=\"https://lore.kernel.org/linux-security-module/<20261121125039.2532663-1-tristmd@gmail.com>/\">原文</a>"
      - label: "landlock"
        text: "〔11-20 23:16 北京〕[PATCH] exec_update_lock 不再横跨 TSYNC 等待（降锁持有时间） · <a href=\"https://lore.kernel.org/linux-security-module/<20261120151554.2651743-1-mic@digikod.net>/\">原文</a>"
  - type: divider
    label: "📰 block 块层"
    kind: section
  - type: highlight
    title: "存储元件去填充进块层通用 API：zoned 设备可在线「减配」"
    meta: "〔11-21 05:06 北京〕· [PATCH v13 00/13] Add support for storage element depopulation · Damien Le Moal"
    points:
      - label: "定位"
        text: "块层操作集：zoned 设备支持把坏/多余的存储元件（zone 组）下线，此前只能靠厂商私有命令。"
      - label: "做法"
        text: "定义通用块设备操作，SCSI disk 驱动落地、zloop 提供仿真；对上给文件系统（zonefs、XFS）块层 API，对用户态给 ioctl。"
      - label: "效益"
        text: "一周内 v12→v13 连发（AI 评审意见清零），大容量 zoned 盘的运维闭环（坏块下线→容量重算）有了标准接口。"
    relevance: "玩 ZNS/SMR 的读者：这是文件系统侧即将可用的管理面。"
    link: "https://lore.kernel.org/linux-block/<20261120210651.580511-1-dlemoal@kernel.org>/"
  - type: divider
    label: "📰 arch / virtio"
    kind: section
  - type: toc
    items:
      - label: "arch"
        text: "〔11-16 16:25 北京〕[PATCH v17 00/16] 新增 smp_cond_load_{relaxed,acquire}_timeout() 等待原语（Oracle，解决轮询等待无超时的老问题） · <a href=\"https://lore.kernel.org/linux-arch/<20261116082437.66739-1-ankur.a.arora@oracle.com>/\">原文</a>"
      - label: "virtio"
        text: "〔11-17 21:12 北京〕virtio-blk inline 加密的 security considerations 讨论（v6 4/4 线程）——全周仅此 1 封，规范措辞仍在拉锯 · <a href=\"https://lore.kernel.org/virtio-dev/<df871f4d-5c56-41b9-83a7-d5831f2b23e1@oss.qualcomm.com>/\">原文</a>"
  - type: divider
    label: "📰 LWN 本周综述"
    kind: section
  - type: toc
    items:
      - label: "容器对象化"
        text: "《Containers as a recognized kernel object》——与 rootns 同一命题的社区大讨论 · <a href=\"https://lwn.net/Articles/1102593/\">LWN</a>"
      - label: "userns 争议"
        text: "《User namespaces + file capabilities = trouble》——rootns 想解的另一半问题 · <a href=\"https://lwn.net/Articles/1103429/\">LWN</a>"
      - label: "7.4 窗口"
        text: "《The second part of the 7.4 merge window》——7.4 已进 rc 阶段，本周新系列实际瞄准 7.5 · <a href=\"https://lwn.net/Articles/1102739/\">LWN</a>"
      - label: "其他"
        text: "《A new generation of futexes》《Managing the kernel CVE flood》《Synaptics patent claims stop work on DisplayLink drivers》等；部分文章有订阅墙，标题可抓、正文需订阅"
  - type: divider
    label: "🧭 合入状态"
    kind: section
  - type: toc
    items:
      - label: "已排队"
        text: "🔜 PCI Live Update v11 —— 11-19 合入 linux-next（liveupdate.git  lu-pci-preservation 分支），瞄准下个合并窗口"
      - label: "在审"
        text: "⬜ 其余 15 个重点系列（rootns / sched-deadline / Private NUMA / DMA-buf mapping / 桥串行化 / driver-override / fs-verity XFS / depopulation / state readout / VKMS / Yoga Book camera / DAMON / xarray / netns / XLVF）mainline 与 next 均未命中"
      - label: "判读"
        text: "全部在近 6 天内发布，7.4 已进 rc——此刻「未合入」是正常滞后而非负面信号；v13/v19 这类高版本系列（depopulation、fs-verity XFS）更值得盯下个窗口"
  - type: divider
    label: "📰 架构动向"
    kind: section
  - type: toc
    items:
      - label: "隔离对象化"
        text: "rootns + LWN 容器对象专文 + userns 争议三线同指：内核正在把「容器」从用户态拼装变成一等内核对象，AI 智能体是直接推手"
      - label: "热升级基建"
        text: "Kexec Handover 从框架落到具体子系统（PCI 先行），liveupdate.git 独立树出现——机群无感升级进入排队合入阶段"
      - label: "内存分层"
        text: "Private NUMA 把「非常规内存」从 page allocator 的默认路径里摘出来，与 CXL/安全内存的落地路线合流"
      - label: "AI 评审进流程"
        text: "Sashiko 本周在 rootns、sched-deadline、liveupdate、DAMON、depopulation 五个系列抓到真问题并被作者按单修复——不再是辅助，是流程一环"
  - type: divider
    label: "📰 与你方向的交叉点"
    kind: section
  - type: toc
    items:
      - label: "camera"
        text: "Yoga Book 双摄（AtomISP 老平台新 sensor 全踩坑样本）、os05b10 重构、高通 iris iommu 子节点化——三条都是 sensor/视频链路实操参考"
      - label: "显示"
        text: "DRM state readout 首个落地在 TI AM62 嵌入式平台；SpacemiT K3（RISC-V）显示驱动 v3——两条都是嵌入式显示直接相关"
      - label: "buffer"
        text: "〔11-20 13:56 北京〕[PATCH v3 00/24] DMA-buf mapping types（NVIDIA）：importer/exporter 在 attach 时协商映射格式，不再只有 scatterlist 一种——camera↔display 共享buffer的底层规则在松动 · <a href=\"https://lore.kernel.org/linux-media/<20261120-dma_mapping_type_v4-v3-0-c0183a409bdf@nvidia.com>/\">原文</a>"
  - type: divider
    label: "📖 本期概念速查"
    kind: primary
  - type: toc
    items:
      - label: "rootns"
        text: "匿名 inode 控制对象：一个 fd 绑定一整套新建 namespace，先配置后上线，为隔离不可信负载（如 LLM 智能体）而生"
      - label: "KHO"
        text: "Kexec Handover：kexec 换内核时把选定状态交接给新内核的机制，PCI Live Update 靠它保住设备不中断"
      - label: "N_MEMORY_PRIVATE"
        text: "Private NUMA 系列新引入的节点属性：该节点内存不进 cpuset/mempolicy/记账与常规分配路径"
      - label: "DMA-buf mapping type"
        text: "DMA-buf attach 时导入/导出双方协商的映射格式，打破 scatterlist 一统天下的现状"
      - label: "SCHED_DEADLINE 带宽核算"
        text: "deadline 调度类的准入账本（root domain total_bw / runqueue this_bw），记错就会超收或拒收任务"
      - label: "fs-verity"
        text: "文件级只读完整性校验（Merkle 树），XFS 支持本周叠到 v19"
      - label: "depopulation"
        text: "zoned 存储设备把部分存储元件下线的能力，本周进入块层通用 API v13"
  - type: closing
    tagline: "如果对你有用，点个赞，或转给需要的朋友。"
    source: ""
---
