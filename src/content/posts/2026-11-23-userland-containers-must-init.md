---
title: "给 AI 智能体造「内核户口」：userland 容器 26 帖到 v7；kobject 释放防线进 driver-core-testing"
date: "2026-11-23"
desc: "11-23 雷达：userland 容器 RFC v7 把容器做成匿名 inode 对象、两个新系统调用，动机直指 LLM 智能体隔离；__must_init 让 kobject 漏写 release 升级为编译期错误，已进 driver-core-testing；tc flower 隧道键加掩码，5G UPF 一条规则 steer 一段 TEID。"
column: "daily"
tags: ["driver-core", "LSM", "mm", "net", "media", "DRM", "sched", "Rust", "fs"]
blocks:
  - type: hook
    text: >-
      今天值得花 3 分钟看两件事：<strong>给 AI 智能体造「内核户口」的 userland 容器到了 v7</strong>（26 帖、两个新系统调用），和 <strong>kobject 漏写 release 从运行期警告升级为编译期错误</strong>——已进入 driver-core-testing。
  - type: image
    src: "http://kernelplayer.oss-cn-beijing.aliyuncs.com/kernel-blog/2026-11-23/cover.png"
    alt: "封面 · 11月23日 · 给 AI 智能体上「内核户口」"
  - type: divider
    label: "🎬 今日导读"
    kind: primary
  - type: toc
    items:
      - label: 头条
        text: "userland 容器 v7——fd 化容器生命周期，动机是隔离 LLM 智能体；__must_init 进 driver-core-testing"
      - label: mm
        text: "Private NUMA 后续：NVIDIA 工程师用 AI 起草替代方案，60 帖瘦到 52；udmabuf 学会大页映射"
      - label: net
        text: "tc flower 隧道键掩码让 5G UPF 一条规则 steer 一段 TEID；IPv6 路由代际校验 RFC"
      - label: media/DRM/sched/Rust
        text: "camss 五帖 bring-up 实录；panfrost 拒导出 WB_MMAP BO；tip 收 5 帖 core-sched 修复；Rust WMI 抽象 MVP"
  - type: divider
    label: "💡 今日头条"
    kind: primary
  - type: headline
    title: "给 AI 智能体造「内核户口」：userland 容器 26 帖 RFC 到 v7"
    meta: "〔11-23 03:36 北京〕· [RFC PATCH v7 00/26] userland: Userland containers"
    points:
      - label: 现状
        text: "起容器靠 OCI runtime 在 helper 进程里现场拼装——挂载、凭据、命名空间都在半成品状态下配置，活配置面就是攻击面。"
      - label: 痛点
        text: "跑不受信的 LLM 智能体负载时，这套「边跑边配」模式格外扎眼。作者 Jarkko Sakkinen 明说：动机来自隔离 LLM agent，OCI runtime 必须最小化活配置面。"
      - label: 方案
        text: "把容器做成匿名 inode 控制对象 userland：build/live 两相分离；两个新系统调用 userland_open/userland_create；空挂载命名空间（CLONE_EMPTY_MNTNS）直接在目标 userns 里装配；clone3 加 CLONE_INTO_USERLAND 把进程生进去，首个进入者即 PID 1。"
      - label: 为什么
        text: "阶梯初始化借鉴 SGX 驱动：不要胚胎任务态、不做平行的 namespace syscall API；策略无关实现 + allow-list 安全模型，挂专用 LSM hooks 管住分配、拆解、命名空间共享、进程进入与信号投递。"
      - label: 效益
        text: "无特权调用者不需 CAP_SYS_ADMIN 即可装配挂载（fsopen + FSCONFIG_SET_USERLAND，tmpfs/proc/devpts 等已 opt-in）；fd 可经 SCM_RIGHTS 委托给特权 mapping 守护进程；PID 1 退出后 poll 报 EPOLLHUP，waitid(P_USERLAND) 直接取退出码。"
      - label: 下一步
        text: "v7 征求意见中；各 LSM 模块接入与 FS_USERLAND_MOUNT 文件系统白名单扩展是后续观察点。"
    verdict: "容器原语多年未有的大改动再次正面推进——这次的推力是 AI 智能体沙箱，与上周 rootns 的 fd 化进程闭包同一条暗线。"
    link: "https://lore.kernel.org/linux-mm/<20261122193539.3334213-1-jarkko@kernel.org>/"
  - type: headline
    title: "kobject 漏写 release＝编译期错误：__must_init 防线进 driver-core-testing"
    meta: "〔11-23 06:02 北京〕· [PATCH v4 0/9] Add __must_init and require explicit kobj_type::release"
    points:
      - label: 现状
        text: "kobject 的释放靠 kobj_type::release 回调，内核长期对 release 为 NULL 只警告不报错。"
      - label: 痛点
        text: "忘写 release 就是一类 UAF/泄漏的温床——这系列一次修掉 powerpc/secvar、sh/sq、cpufreq、dlm、xen、ubifs、amdkfd 七个现存违规者，说明踩坑面有多广。"
      - label: 方案
        text: "9 帖 = 新增 __must_init 编译期宏 + 7 个违规者修复 + 最后一帖强制要求显式初始化 kobj_type::release。"
      - label: 为什么
        text: "运行期警告只能祈祷有人看日志；编译期错误让问题在 build 时就爆炸，漏写者无处可逃。"
      - label: 效益
        text: "一类 kobject 释放 bug 在编译期被堵死，驱动作者漏写立即报错，不再流到运行期。"
      - label: 下一步
        text: "Danilo Krummrich 已收进 driver-core-testing 分支，再观察数日升 driver-core-next，将出现在下一次 linux-next 集成。"
    verdict: "又一处「警告升级为错误」——内核在把历史欠账一条条改成编译期防线。"
    link: "https://lore.kernel.org/dri-devel/<DN22U90WCTGB.1REAOP1PQUMIQ@kernel.org>/"
  - type: divider
    label: "📊 板块活跃度"
    kind: section
  - type: image
    src: "http://kernelplayer.oss-cn-beijing.aliyuncs.com/kernel-blog/2026-11-23/board-heat.png"
    alt: "板块活跃度条形图 · 11-23 近 24h"
  - type: paragraph
    text: >-
      近 24h 各板块真实计数：net 386 · mm 284 · DRM 163 · fs 116 · LSM 95 · arch 88 · media 77 · Rust 55 · PCI 43 · block 9 · rt 3 · virtio 0。
      net 与 mm 继续领跑，fs/arch/LSM 较平日明显放量——userland 容器与 v7.4 修复窗口带动跨域讨论；virtio 窗口内无新帖。
  - type: divider
    label: "📰 mm 内存管理"
    kind: section
  - type: highlight
    title: "★ Private NUMA 后续：NVIDIA 工程师用 AI 起草替代方案，60 帖瘦到 52"
    meta: "〔11-23 05:12 北京〕· Re: [PATCH 00/60] Private NUMA nodes"
    points:
      - label: 定位
        text: "mm 节点状态层——11-21 头条的 Private NUMA nodes 系列引入 N_MEMORY_COMMON 区分普通/私有内存节点，补丁数高达 60。"
      - label: 做法
        text: "Yury Norov（NVIDIA）用 codex 起草替代路线：保持 N_MEMORY 语义不变、新增互斥的 N_MEMORY_NOALLOC，迁移/分层/DAMON/调度器等处的既有检查因而无需转换，附完整分支与逐帖瘦身清单。"
      - label: 效益
        text: "补丁数 60→52（约 -13%），且两个状态互斥、语义比重叠的 COMMON 更清晰；作者 Gregory Price 回应「名字可以再议」，设计讨论继续。"
    relevance: "加速器私有内存进主线是长赛道，节点状态设计是这个系列的胜负手——值得跟踪双方怎么收敛。"
    link: "https://lore.kernel.org/linux-mm/<awNavE8dAGr-amfQ@yury>/"
  - type: highlight
    title: "★ udmabuf 学会大页映射：4GiB 缓冲区映射提速 87–90%"
    meta: "〔11-22 15:37 北京〕· [PATCH 0/3] udmabuf: speed up mmap() of huge page backed buffers"
    points:
      - label: 定位
        text: "dma-buf 映射层——QEMU/crosvm 把 guest 内存导出为 udmabuf 给宿主机 renderer mmap()；guest 内存常背 2MiB 大页，udmabuf 却按 4KiB 逐页映射。"
      - label: 做法
        text: "第一帖让 dma-buf mmap 的大映射按 PMD 边界对齐（VFIO dma-buf mmap 提案同样需要）；第二帖让 udmabuf 的大页范围直接按 PMD 映射；第三帖补自测。"
      - label: 效益
        text: "4GiB 缓冲区「映射+触碰」从 200ms 以上砍掉 87–90%——省掉的是百万级 PTE 插入。"
    relevance: "virtio-gpu blob 资源的宿主机渲染路径直接受益，GPU 虚拟化栈都该看一眼。"
    link: "https://lore.kernel.org/linux-media/<20261122-feat-udmabuf-huge-pfnmap-v1-0-dcba888940c2@linux.dev>/"
  - type: divider
    label: "📰 net 网络"
    kind: section
  - type: highlight
    title: "★ tc flower 隧道键加掩码：5G UPF 一条规则 steer 一段 TEID"
    meta: "〔11-23 05:32 北京〕· [PATCH net-next v3 00/11] tc flower: tunnel key partitioning for RX queue steering"
    points:
      - label: 定位
        text: "tc flower 分类器 + 驱动卸载层——RSS 哈希不动 GTP-U 的 TEID（外层头几乎不变、网卡不算 TEID），一个 TEID 一条 flower 规则又不扩展。"
      - label: 做法
        text: "给 flower 的 enc_key_id 加掩码，mlx5e NIC flows 卸载 skbedit queue_mapping：一条规则把一整段隧道键 steer 到指定 RX 队列；同法覆盖 GRE/VXLAN/GENEVE，前 5 帖让各家驱动拒绝兑现不了的掩码。"
      - label: 效益
        text: "UPF 从正确的块分配 TEID 即可把会话放到指定 CPU，任意调度算法接棒；ConnectX-7 实测通过，含软件自测。"
    relevance: "做网卡卸载或 tc 的注意：enc_key_id 从精确匹配变成块匹配，过滤语义变了。"
    link: "https://lore.kernel.org/netdev/<20261122213200.3207385-1-acassen@corp.free.fr>/"
  - type: highlight
    title: "★ IPv6 路由代际校验：dst 失效范围收窄到受影响的 nexthop"
    meta: "〔11-23 06:27 北京〕· [RFC net-next 0/6] ipv6: validate dsts against the netns route generation"
    points:
      - label: "定位"
        text: "IPv6 路由子系统——dst 缓存的失效校验过粗，路由代际（generation）一变就牵连整个 netns 的缓存。"
      - label: "做法"
        text: "6 帖 RFC：dst 对照 netns 路由代际校验、链路失败时只失效失败 dst、nexthop 组变化才 bump 代际、异常失效收窄到受影响 nexthop，最后把 rt_genid_bump_ipv6() 退化成纯计数器递增。"
      - label: "效益"
        text: "路由抖动时不再全 namespace 缓存失效，高并发场景的转发面更稳。"
    relevance: "nexthop 对象化之后的又一步精细化——路由子系统的「代际」设计值得读。"
    link: "https://lore.kernel.org/netdev/<20261122222717.126333-2-dsahern@kernel.org>/"
  - type: divider
    label: "📰 media 视频采集"
    kind: section
  - type: highlight
    title: "★ 高通 camss 五帖修复：SC8180X 相机 bring-up 挖出的真 bug"
    meta: "〔11-22 21:35 北京〕· [PATCH 0/5] media: qcom: camss: fix VFE/CSID/video error handling and register bugs"
    points:
      - label: 定位
        text: "高通 CAMSS 驱动的 VFE/CSID/video 三层——作者在 Titan 175（SC8180X）相机 bring-up 与代码审查中连挖五个独立 bug。"
      - label: 做法
        text: "RDI SOF 中断看错状态寄存器 bank（status0→status1）；RDI enable 位改用 BIT() 消有符号移位溢出；电源失败路径补 parent device 引用释放；mutex 销毁挪到实体注销之后；s_stream(1) 半路失败时回滚已启动的上游 subdev。"
      - label: 效益
        text: "全是寄存器语义与错误路径回滚类问题——每个都是 bring-up 现场教学。"
    relevance: "相机链路错误路径处理的范式样本：中断状态位、RDI 流开关、s_stream 回滚，做 sensor 点亮时同款的坑。"
    link: "https://lore.kernel.org/linux-media/<20261122-camss-fixes-v1-0-9df4deb87ea2@gmail.com>/"
  - type: divider
    label: "📰 DRM 显示"
    kind: section
  - type: highlight
    title: "★ panfrost/panthor 拒导出 WB_MMAP BO：先补 shmem 同步助手"
    meta: "〔11-23 06:15 北京〕· [PATCH v2 0/4] drm/panfrost,panthor: Refuse to export WB_MMAP BOs"
    points:
      - label: 定位
        text: "GEM shmem 层——write-back mmap 的 BO 一旦被导出成 dma-buf，CPU 写与 GPU 读之间没有同步点，数据不一致是隐蔽炸弹。"
      - label: 做法
        text: "先给 drm-shmem 加公共助手 drm_gem_shmem_sync()，再让 panfrost 与 panthor 直接拒绝导出 WB_MMAP BO。"
      - label: 效益
        text: "堵掉一类跨设备共享时的数据不一致；同步助手进公共层，其他 shmem 驱动可复用。"
    relevance: "做 Mali GPU 或 dma-buf 共享链路的都相关——WB_MMAP 的导出语义变了。"
    link: "https://lore.kernel.org/dri-devel/<20261122-pan-drop-dma-buf-hooks-v2-0-2ed42dce9db6@igalia.com>/"
  - type: divider
    label: "📰 sched 调度"
    kind: section
  - type: highlight
    title: "★ tip 收 5 帖 core-sched 修复：强制空闲不该计入 deadline server"
    meta: "〔11-23 06:49 北京〕· [tip: sched/urgent] sched/deadline: Don't charge core-sched forced idle to the DL servers"
    points:
      - label: 定位
        text: "调度器 core scheduling 与 deadline server 的交界——core-sched 强制空闲被错误计入 DL server 带宽。"
      - label: 做法
        text: "清 stale 的 rq->dl_server 与 rq->core_pick、修 sched_non_preferred_cpu_push_stop() 的 TOCTOU、强制空闲时不走 idle 快速路径，并附 core-sched forced-idle 的 selftest。"
      - label: 效益
        text: "已进 tip:sched/urgent 分支，将随 v7.4 修复窗口合入主线——SMT 安全隔离场景的计费更准确。"
    relevance: "用 core scheduling 做 SMT 侧信道缓解的平台直接受益。"
    link: "https://lore.kernel.org/lkml/<179538776739.92412.2067882575359995790.tip-bot2@tip-bot2>/"
  - type: divider
    label: "📰 Rust"
    kind: section
  - type: highlight
    title: "★ Rust WMI 抽象 MVP：平台驱动第一条 Rust 完整链路"
    meta: "〔11-22 12:28 北京〕· [PATCH 0/4] rust: wmi: add MVP of WMI abstractions"
    points:
      - label: 定位
        text: "Rust for Linux 的平台驱动支持层——WMI（Windows Management Instrumentation，笔记本厂商暴露 EC 功能的固件接口）此前没有 Rust 抽象。"
      - label: 做法
        text: "MVP 四帖：Device 抽象、DeviceId 与 wmi_device_table! 宏、Driver trait 与注册、Buffer 与 invoke_method()；配套 clevo-laptop 四帖用 Rust 写 Clevo 键盘背光驱动（EC WMI 查询 + 5 档白光检测）。另有独立的 rust DMI 匹配抽象同日报到。"
      - label: 效益
        text: "platform/x86 驱动第一次有 Rust 全链路样板——从抽象层到真实驱动。"
    relevance: "Rust 驱动从「核心抽象」走向「平台杂类设备」，笔记本/ec 类驱动是下一个开垦地。"
    link: "https://lore.kernel.org/rust-for-linux/<20261122-rust-wmi-v1-0-63111d9e824c@gmail.com>/"
  - type: more
    title: "更多动态 · 新驱动与工具"
    items:
      - link: "https://lore.kernel.org/linux-media/<20261122222325.41868-3-arbabhaider649@gmail.com>/"
        text: "[PATCH v2] media: em28xx: 修断连后解引用 dev->intf 的 UAF（清理延后到 em28xx_free_device）"
        time: "11-23 06:24"
      - link: "https://lore.kernel.org/linux-media/<20261122060309.105714-1-parmjotsinghrobot@gmail.com>/"
        text: "[PATCH 0/2] media: uvcvideo: 修 HP True Vision 5MP 彩色出流（跳过 GET_DEF(PROBE) + 延迟等时启动）"
        time: "11-22 14:04"
      - link: "https://lore.kernel.org/linux-media/<cda06da6-e7e0-4522-b1ab-ec542d4703d2@molgen.mpg.de>/"
        text: "Amlogic S4（S805X2）视频解码固件提交 linux-firmware"
        time: "11-22 17:18"
      - link: "https://lore.kernel.org/lkml/<20261122200239.1481088-1-jolsa@kernel.org>/"
        text: "[PATCHv2 0/2] kprobes: 注册查找提速（加大哈希表 + ftrace_location_range）"
        time: "11-23 04:02"
      - link: "https://lore.kernel.org/lkml/<bd7a852b721534fc09564587697d5b8727e7916a.1795374925.git.david.e.box@linux.intel.com>/"
        text: "[PATCH v2 01/12] tools/arch/x86/pmtctl: Intel PMT 遥测命令行工具骨架"
        time: "11-23 03:34"
      - link: "https://lore.kernel.org/lkml/<20261122221755.88160-1-dev@chrispinetinega.com>/"
        text: "[PATCH v3 0/2] remoteproc: k3: 远程核崩溃恢复（上报 remoteproc core + k3-m4 启用）"
        time: "11-23 06:18"
      - link: "https://lore.kernel.org/lkml/<20261122201407.23742-1-clamor95@gmail.com>/"
        text: "[PATCH v1 00/18] [WIP] ARM: tegra: Tegra Note 7 设备树 18 帖大更新"
        time: "11-23 04:14"
      - link: "https://lore.kernel.org/lkml/<68def4e1-3429-45eb-b025-dd0fa10cb58c@broadcom.com>/"
        text: "wifi: brcmfmac: AWDL（Apple 无线直连）支持讨论继续——目标 AirDrop on Apple T2 Macs"
        time: "11-23 04:09"
  - type: more
    title: "更多动态 · 修复与回归"
    items:
      - link: "https://lore.kernel.org/dri-devel/<20261121101350.bab69dff11a2@gmail.com>/"
        text: "[REGRESSION] nouveau: GM108 开机挂起——6.18.64 的 vbios 脚本去重补丁所致，已定位"
        time: "11-23 01:13"
      - link: "https://lore.kernel.org/lkml/<179538424838.2896923.3237950934209281172@gmail.com>/"
        text: "[PATCH wireless] wifi: cfg80211: CSA 切到隐藏 SSID 组时解除合并 BSS 的隐藏成员（修配套 BUG 报告）"
        time: "11-23 06:11"
      - link: "https://lore.kernel.org/linux-fsdevel/<637456056.2253868.1795382423235@kpc.webmail.kpnmail.nl>/"
        text: "[PATCH v8 00/12] vfs: add O_CREAT 讨论继续——open*(2) 语义扩展第 8 版"
        time: "11-23 05:20"
      - link: "https://lore.kernel.org/netdev/<179535729502.2645501.5219010464870440@gmail.com>/"
        text: "[PATCH net v3 0/2] bonding: 把非以太网 slave 挡在 802.3ad 聚合之外"
        time: "11-22 22:59"
      - link: "https://lore.kernel.org/netdev/<20261122183951.73210-1-aviralyash27@gmail.com>/"
        text: "[PATCH net] udp: gro: 隧道处理过的包与普通包不得相互匹配"
        time: "11-23 02:39"
      - link: "https://lore.kernel.org/linux-block/<20261122213120.20974-1-laveeshb@laveeshbansal.com>/"
        text: "[PATCH] blk-crypto: fallback 路径避免在 profile->lock 下触发 fs reclaim"
        time: "11-23 05:31"
      - link: "https://lore.kernel.org/linux-security-module/<awMn0L7RaQO_6qUc@redhat.com>/"
        text: "landlock: TSYNC 等待期间不再持有 exec_update_lock"
        time: "11-23 01:35"
      - link: "https://lore.kernel.org/virtio-dev/<df871f4d-5c56-41b9-83a7-d5831f2b23e1@oss.qualcomm.com>/"
        text: "virtio-blk: inline encryption v6 安全考量讨论延续（低频板块信号，窗口内无新帖）"
        time: "11-17 21:12"
  - type: divider
    label: "📌 机制雷达：6 条跨域大改动"
    kind: primary
  - type: toc
    items:
      - label: userland_open/create
        text: "容器生命周期 fd 化：build/live 两相 + 专用 LSM hooks，动机是 LLM 智能体隔离（详见头条）· <a href=\"https://lore.kernel.org/linux-mm/<20261122193539.3334213-1-jarkko@kernel.org>/\">原文</a>"
      - label: __must_init
        text: "编译期强制 kobj_type::release 显式初始化——一类 UAF 从运行期警告升级为 build 错误（详见头条）· <a href=\"https://lore.kernel.org/dri-devel/<DN22U90WCTGB.1REAOP1PQUMIQ@kernel.org>/\">原文</a>"
      - label: flower enc_key_id 掩码
        text: "隧道键从精确匹配到块匹配，tc 分类语义扩展 + mlx5e 卸载（详见 net）· <a href=\"https://lore.kernel.org/netdev/<20261122213200.3207385-1-acassen@corp.free.fr>/\">原文</a>"
      - label: perf 覆盖率框架
        text: "clang 源码级覆盖率首次量出 perf 测试触及面：全树 47.53% 行覆盖；框架本身与 7 个它抓到的修复同到 v11（AI 助手参与开发）· <a href=\"https://lore.kernel.org/lkml/<20261122214025.16769-1-acme@kernel.org>/\">原文</a>"
      - label: dma-buf PMD 对齐
        text: "dma-buf mmap 层学会大页对齐，为 VFIO dma-buf mmap 铺路（详见 mm）· <a href=\"https://lore.kernel.org/linux-media/<20261122-feat-udmabuf-huge-pfnmap-v1-0-dcba888940c2@linux.dev>/\">原文</a>"
      - label: fileattr xflags 掩码
        text: "VFS fileattr API 增加 f*_xflags_{rw,ro}_mask 读写掩码，ntfs 率先切换· <a href=\"https://lore.kernel.org/linux-fsdevel/<20261122000856.536902-3-koray.fra@gmail.com>/\">原文</a>"
  - type: divider
    label: "📖 本期概念速查"
    kind: primary
  - type: toc
    items:
      - label: userland
        text: "本系列新造的内核对象：匿名 inode -backed 的容器控制对象，fd 即句柄，build/live 两相生命周期"
      - label: CLONE_EMPTY_MNTNS
        text: "本系列新标志：创建「空」挂载命名空间，不继承宿主机任何挂载，由调用者逐棵树装配"
      - label: kobj_type::release
        text: "kobject 的释放回调——忘了它就是 UAF/泄漏；__must_init 让编译器替你记着"
      - label: TEID / GTP-U / UPF
        text: "TEID 是 GTP-U 隧道里标识 5G 会话的 ID；UPF（用户面功能）是 5G 核心网里转发用户数据的网元"
      - label: RSS
        text: "网卡接收侧缩放：按流哈希把包分散到多个 RX 队列；外层头不变的隧道流量它散不开"
      - label: WB_MMAP BO
        text: "write-back 映射的显存缓冲对象：CPU 写不保证对 GPU 立即可见，导出给别的设备前必须有同步"
      - label: PMD
        text: "页中间目录——按 PMD 映射 = 一次映射 2MiB 大页，省掉逐 4KiB 插 PTE"
      - label: core scheduling 强制空闲
        text: "SMT 安全隔离机制：配对核强制空闲时不该算作 deadline server 消耗的带宽"
      - label: N_MEMORY
        text: "mm 的节点状态位：标记「普通可用内存」节点；Private NUMA 系列想把它拆出私有内存语义，讨论焦点是怎么拆最少"
  - type: closing
    tagline: "如果对你有用，点个赞，或转给需要的朋友。"
    source: "数据来源：lore.kernel.org（全内核 13 列表）· 数据截至 11-23 06:50 北京"
---
