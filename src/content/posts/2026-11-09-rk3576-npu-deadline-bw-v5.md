---
title: "RK3576 NPU 真机跑通 LLM，deadline 账本 25 连修"
date: "2026-11-09"
desc: "accel/rocket v16 让 RK3576 的 NPU（RKNN）上线，双核跑通 Llama-3.2-1B；sched/deadline 带宽核算 v5 修 25 个 bug、自带 65 个 selftest；V4L2 TRY state 之争维护者定论「转 MC」。"
column: "daily"
tags: ["DRM", "sched", "media", "driver-core", "mm", "PCI", "net", "LSM"]
blocks:
  - type: hook
    text: >-
      今天两条主线都值得花 3 分钟：<strong>RK3576 的 NPU 有驱动了</strong>——accel/rocket 第 16 版，真机双核跑通 Llama-3.2-1B 推理；以及 <strong>sched/deadline 带宽核算修到 v5</strong>，25 个 bug 连修、第一次配上回归测试网。
  - type: image
    src: "http://kernelplayer.oss-cn-beijing.aliyuncs.com/kernel-blog/2026-11-09/cover.png"
    alt: "封面 · 11月9日 · 内核日报"
  - type: divider
    label: "🎬 今日导读"
    kind: primary
  - type: toc
    items:
      - label: "头条"
        text: "accel/rocket v16：RK3576 NPU（RKNN）enablement，真机跑通 LLM；sched/deadline 带宽核算 v5（29 补丁修 25 bug + 65 selftest 用例）"
      - label: "media"
        text: "bridge 驱动怎么拿 TRY state？维护者定论：不造新 helper，转 media controller；Laurent 补充 staging 禁止 LLM 参与"
      - label: "driver-core"
        text: "kobject 新增 __must_init 编译期强制：kobj_type::release 必须显式初始化（v3，整系列走 driver-core 树）"
      - label: "mm"
        text: "DAMON 新增「活跃 LRU」过滤器 RFC（4 补丁），回收策略可按页活跃度筛选"
      - label: "PCI"
        text: "五个主桥驱动同患 ECAM 配置窗口 UAF，3 补丁批量收口（纯代码评审发现）"
      - label: "net / LSM"
        text: "virtio_net AF_XDP zero-copy 三连修（arm64 + 挂起）；KEYS 垃圾回收大扫除 v5（12 补丁）；landlock 修 REFER 层叠错误"
      - label: "机制雷达"
        text: "__must_init 进编译器属性、Rockchip pmdomain 通用化（上电延时 + 复位翻转）、DAMON active filter、KEYS 模块 pinning"
  - type: divider
    label: "💡 今日头条"
    kind: primary
  - type: headline
    title: "RK3576 的 NPU 醒来：accel/rocket 第 16 版，真机跑通 LLM 推理"
    meta: "〔11-08 15:07 北京〕· [PATCH v16 00/16] accel/rocket: RK3576 NPU (RKNN) enablement（dri-devel，Jiaxing Hu）"
    points:
      - label: "现状"
        text: "accel 是从 DRM 旁长出来的加速器子系统（/dev/accel 设备节点），rocket 是 Rockchip NPU 的主线驱动——RK3588 的 NPU 支持已在主线，用户态经 UAPI 直接提交推理任务，不需要厂商运行时。"
      - label: "痛点"
        text: "RK3576 的 NPU 与 RK3588 同族（RKNN）但细节不同：每核的时钟/复位数量不一样、电源域划分到每个核、IOMMU 时钟从五个减到四个——v15 之前驱动里没有表达这套差异的机制。"
      - label: "方案"
        text: "16 补丁 v16：per-core 时钟/复位数量改由 match data 按型号选择；Rockchip pmdomain 新增可选的「上电稳定延时」与「上电翻转复位」；新增 GET_PARAM ioctl 让用户态识别硬件版本（RK3588=1、RK3576=2，枚举值待评审）；dt-bindings 与 rk3576.dtsi 补齐 NPU 节点。"
      - label: "为什么"
        text: "芯片差异抽进 match data 而不是 if 型号判断——下一颗 Rockchip NPU 只需加一行匹配表项；电源域的延时与复位做成通用可选属性，其他 Rockchip IP 块同样受益。"
      - label: "效益"
        text: "ROCK 4D 与 ArmSoM CM5-IO 两块板子上双核齐跑 Llama-3.2-1B（Q4_0）结果正确，困惑度与上一版一致；开源运行时 charsiu 不经 Mesa、不经厂商栈直驱 /dev/accel。Armbian 已基于 v14 合入构建支持。"
      - label: "下一步"
        text: "已知问题：2ms 超时反复复位后 IOMMU 不恢复（MMU_DTE_ADDR 报错），作者暂未深入；Heiko 的 Reviewed-by 与 Conor 的 Acked-by 因代码再改动待重新确认——v16 已接近可合入形态。"
    verdict: "封面信用整段披露 LLM 参与（中文起草再翻译、部分代码 LLM 起草、真人评审 + 真机验证），是同批补丁里少见的透明写法；而同一天 media 列表上 Laurent Pinchart 重申「staging 目录禁止 LLM 参与」——LLM 贡献政策正在各子系统间分化，值得持续跟踪。"
    link: "https://lore.kernel.org/dri-devel/<20261108065917.135194-1-gahing@gahingwoo.com>/"
  - type: headline
    title: "deadline 带宽账本 v5：25 个 bug 修完，自带 65 个测试用例"
    meta: "〔11-09 02:54 北京〕· [PATCH v5 00/29] sched/deadline: bandwidth accounting fixes and selftests（linux-rt-devel，Mathieu Desnoyers）"
    points:
      - label: "现状"
        text: "SCHED_DEADLINE 用 CBS（恒定带宽服务器）记账：每个 runqueue 记 this_bw、每个 root domain 记 total_bw，准入测试按账决定收不收新任务；cpuset 变化、任务迁移、deadline boost 都要重算这本账。"
      - label: "痛点"
        text: "账本在边界场景全面漏水：系列共修 25 个 bug——3 个直接宕机（5/8/22 号补丁）、2 个让 cpuset_mutex 永远锁死、其余把 total_bw/this_bw 记错，root domain 要么超卖带宽要么拒绝一切任务。Juri Lelli 的 4 个修复此前因热插拔崩溃被 Ingo 从 sched/urgent 撤下，也以修正形态回本系列。"
      - label: "方案"
        text: "v5 共 29 补丁，修复全部前置（1-25）方便 stable 直接收：给每个任务记录其带宽挂在哪个 root domain，重建、attach、迁移路径照此修正；26 号让 sched_debug 显示各 runqueue 的 deadline 带宽；27-29 新增三个 selftests 共 65 用例。"
      - label: "为什么"
        text: "先修后测、修复集中在前——stable 只需要 1-25，不必背调试与测试补丁；「账随任务走」用记录 root domain 的不变量来保证，而不是事后对账。"
      - label: "效益"
        text: "21 个 QEMU 客户机（含 PREEMPT_RT、isolcpus 隔离、无 CPUSETS 配置）全部通过且 lockdep 无警告；v4 的测试用例在未修复的 v7.4-rc1 上会失败，证明测试确实咬得住 bug。"
      - label: "下一步"
        text: "系列叠在同日发布的 locking/rtmutex PI 修复 v2 之上（patch 8 需要其 patch 3）；patch 8 让 rt_mutex_waiter 结构体涨 48 字节，等 Peter Zijlstra 与 Thomas Gleixner 表态。"
    verdict: "昨天 v4（26 补丁）、今天 v5（29 补丁）——以一天一版的速度收敛，stable 收货窗口应该不远；65 个 selftest 用例意味着 SCHED_DEADLINE 第一次有了带宽核算的回归测试网。"
    link: "https://lore.kernel.org/linux-rt-devel/<20261108185406.1549770-1-mathieu.desnoyers@efficios.com>/"
  - type: divider
    label: "📰 media"
    kind: section
  - type: highlight
    title: "★ bridge 驱动怎么拿 TRY state？维护者定论：不造新 helper，转 MC"
    meta: "〔11-08 09:31 北京〕· What should bridge drivers use instead of __v4l2_subdev_state_alloc()?（linux-media，Laurent Pinchart / Tomi Valkeinen 回帖）"
    points:
      - label: "定位"
        text: "V4L2 子设备状态层：tegra-video（staging）需要在 video 节点 ioctl 上下文里拿一份 scratch TRY state 与 sensor 子设备协商格式，但 __v4l2_subdev_state_alloc() 自 2022 年改名起就标着「驱动不该用」，树内 vsp1、atomisp、stm32-dcmi 各有同款 FIXME，三年零转换。"
      - label: "做法"
        text: "提问者提议新增 core helper，Laurent 直接否定（〔18:26〕）；Tomi 给出方向：staging 驱动应转向 media controller 框架（〔11-09 00:05〕）。Laurent 随后补充 staging 目录禁止 LLM 参与（〔00:14〕）。"
      - label: "效益"
        text: "悬置三年的 API 空洞有了官方口径：不为旧模式造新接口，bridge 驱动的格式协商应走 MC 的 pipeline 语义。"
    relevance: "写相机 bridge/ISP 驱动的都会撞上 TRY state 这个问题——结论虽不是新 helper，但「转 MC」本身就是答案；LLM 政策注脚对用 AI 辅助写 staging 补丁的人是硬约束。"
    link: "https://lore.kernel.org/linux-media/<20261108013106.1162346-1-DelaySystem@tubot.lat>/"
  - type: divider
    label: "📰 driver-core"
    kind: section
  - type: highlight
    title: "★ kobject 补上「必须显式初始化 release」：一类 UAF 变编译期错误"
    meta: "〔11-09 06:39 北京〕· [PATCH v3 0/9] Add __must_init and require explicit kobj_type::release（dri-devel，Ian Rogers）"
    points:
      - label: "定位"
        text: "driver-core 的 kobject 层：kobj_type::release 是引用计数归零时释放内存的回调，漏写就是泄漏或 UAF——但内核从未强制，树内 powerpc/secvar、sh/sq、xen、cpufreq、dlm、ubifs、amdkfd 都有缺失实例。"
      - label: "做法"
        text: "9 补丁 v3：编译器属性新增 __must_init 宏（结构体未初始化即告警），逐子系统补齐 release 回调，最后 kobject 核心强制 kobj_type::release 必须显式初始化——即使故意置 NULL 也要明写。"
      - label: "效益"
        text: "「引用归零后没人释放」这类慢性 bug 变成编译期告警；Danilo 已答应整系列走 driver-core 树，还差 powerpc/sh/xen 三个子系统的 Acked-by。"
    relevance: "任何自定义 ktype 的驱动都在射程内——合入后旧代码不补 release 会直接吃到编译告警。"
    link: "https://lore.kernel.org/dri-devel/<20261108223913.3624571-1-irogers@google.com>/"
  - type: divider
    label: "📰 mm"
    kind: section
  - type: highlight
    title: "★ DAMON 新增「活跃 LRU」过滤器：回收策略能按页活跃度筛选"
    meta: "〔11-09 03:16 北京〕· [RFC PATCH 0/4] mm/damon: add lru-active probe filter type（linux-mm，SJ Park）"
    points:
      - label: "定位"
        text: "mm 回收观测层：DAMON 的 DAMOS（访问模式驱动的操作方案）此前只能按地址、大小、访问频率过滤目标页，无法区分「这页在活跃还是非活跃 LRU 链表」。"
      - label: "做法"
        text: "4 补丁 RFC：核心 API 定义 DAMON_FILTER_TYPE_ACTIVE，vaddr/paddr 两套操作集都实现，sysfs 新增 active 关键字，设计文档同步——合计仅 14 行新增。"
      - label: "效益"
        text: "冷内存回收（proactive reclaim 一类）可以只盯非活跃页，避免误伤工作集；同一作者当日还为 6.1/6.6/6.12/6.18 四个稳定树手工移植了 DAMON 修复批（cherry-pick 失败的那批）。"
    relevance: "做内存压力管理与冷页回收策略的可以直接用——filter 维度从「访问特征」扩到「LRU 状态」，表达力明显增强。"
    link: "https://lore.kernel.org/linux-mm/<20261108191615.113362-1-sj@kernel.org>/"
  - type: divider
    label: "📰 PCI"
    kind: section
  - type: highlight
    title: "★ 五个 PCI 主桥驱动同患 ECAM 配置窗口 UAF：代码评审抓出"
    meta: "〔11-08 18:56 北京〕· [PATCH 0/3] PCI: Fix ECAM config window use-after-free in five drivers（linux-pci，Hongyan Xu）"
    points:
      - label: "定位"
        text: "PCI 主桥驱动的移除路径：ECAM（增强配置访问机制，把 PCIe 配置空间映射进内存）窗口释放后，总线侧仍可能访问到它——apple、microchip、thunder-pem、hisi、thunder-ecam 五个驱动同病。"
      - label: "做法"
        text: "3 补丁、每驱动一行收口移除路径上 ECAM 窗口的释放时序；作者声明缺陷由代码评审发现，触发步骤写在各补丁内，无 oops 或 KASAN 实测报告。"
      - label: "效益"
        text: "主桥热移除/错误恢复路径的一类隐蔽 UAF 批量收口；同模式的其他主桥驱动可对照自查。"
    relevance: "写 PCIe host bridge 驱动的值得对照检查 remove 顺序——「先停总线，后释放映射」这类时序错误，评审 tooling 越来越擅长抓。"
    link: "https://lore.kernel.org/linux-pci/<20261108105640.875-1-getshell@seu.edu.cn>/"
  - type: divider
    label: "📰 net"
    kind: section
  - type: highlight
    title: "★ virtio_net 修 AF_XDP zero-copy 三连：arm64 DMA 误映射、挂起丢绑定"
    meta: "〔11-08 19:39 北京〕· [PATCH net v2 0/3] virtio_net: AF_XDP zero-copy fixes for arm64 and suspend（netdev，yanhaishuang）"
    points:
      - label: "定位"
        text: "virtio_net 的 AF_XDP zero-copy 路径：TX 头落在内核镜像的线性映射区，arm64 上对其做 DMA map 是无效操作；队列数动态缩减后高位队列的 zero-copy 池仍然挂着；挂起/恢复会丢池绑定。"
      - label: "做法"
        text: "3 补丁 v2：不再对内核镜像区的 TX 头做 DMA map；禁用超出 curr_queue_pairs 的队列池；挂起期间保持 zero-copy 池绑定。"
      - label: "效益"
        text: "arm64 虚拟化 + AF_XDP 高速包处理场景（云网卡、DPU）的隐性错误被消除；一天一版（昨天 v1 已进「更多动态」），修栈在快速收敛。"
    relevance: "做虚机网络性能路径或 AF_XDP 的值得跟 v2 的三处语义——都是「能力开了但边界没封死」的典型。"
    link: "https://lore.kernel.org/netdev/<20261108193845.73621-1-yanhaishuang@cmss.chinamobile.com>/"
  - type: divider
    label: "📰 LSM"
    kind: section
  - type: highlight
    title: "★ KEYS 垃圾回收大扫除 v5：模块钉住、RCU 排空、分块处理"
    meta: "〔11-09 06:27 北京〕· [PATCH v5 00/12] KEYS: Sanitize the garbage collector（netdev 等多列表交叉，Jarkko Sakkinen）"
    points:
      - label: "定位"
        text: "内核密钥子系统（KEYS，DNS 解析、NFS/SMB 认证凭据的钥匙环）的垃圾回收器：key 类型由可卸载模块提供，而 GC 异步运行——模块卸载与 GC 并发就是 UAF 温床。"
      - label: "做法"
        text: "12 补丁 v5：新增 key_gc_flush() 排空 RCU 回调；dns_resolver 与 rxrpc 的 key 类型拆成独立模块；NFSv4/smb 在最后一个客户端卸载时清缓存；key 类型钉住所属模块；移除 key_type_dead 中间态；GC 改分块处理。"
      - label: "效益"
        text: "密钥子系统与网络文件系统、认证客户端之间的生命周期竞态被系统性清理；v2→v5 四天四版，作者明说 v1 是放给自动评审（sashiko）的探针。"
    relevance: "安全域少有的机制级重构连续推进（昨天是 assoc_array→rhashtable v6 加 GC v4）——KEYS 底层正在换血。"
    link: "https://lore.kernel.org/netdev/<20261108222719.304712-1-jarkko@kernel.org>/"
  - type: highlight
    title: "★ landlock 修 layered 域里 REFER 权限的叠加错误"
    meta: "〔11-09 04:24 北京〕· [PATCH v2 0/4] landlock: Fix REFER in layered domains（linux-security-module）"
    points:
      - label: "定位"
        text: "landlock（无特权文件系统沙箱）多层域叠加时，REFER（文件重命名/链接的跨越权限）的访问掩码组合出错——多层策略下该拒的没拒。"
      - label: "做法"
        text: "4 补丁 v2：修 REFER 的层组合逻辑、简化 landlock_get_fs_access_mask()、selftests 补「叠加不破坏 REFER」用例、文档澄清隐式处理。"
      - label: "效益"
        text: "容器/服务叠多层 landlock 策略的场景（systemd 服务 + 应用自沙箱）权限语义恢复正确。"
    relevance: "用 landlock 做应用沙箱的发行版组件（systemd 等）直接相关。"
    link: "https://lore.kernel.org/linux-security-module/<20261108-b4-landlock-refer-nonfs-layer-v2-0-2b405fc1b3aa@gmail.com>/"
  - type: more
    title: "更多动态 · 相机与图形"
    items:
      - link: "https://lore.kernel.org/linux-media/<20261107-batch1-b1-host1x-wait-v1-0-8c8198adf600@tubot.lat>/"
        text: "Tegra 视频采集：host1x 不可中断 syncpoint 等待 RFC（2 补丁，避免等待被打断）"
        time: "11-08 13:21"
      - link: "https://lore.kernel.org/linux-media/<20261108-imx355-ccsify-v3-0-366ce7ae1bef@ixit.cz>/"
        text: "imx355/imx258 复用既有 CCS 定义 v3（传感器驱动清理）"
        time: "11-08 20:17"
      - link: "https://lore.kernel.org/linux-media/<179416929307.628393.5080812119939735078.b4-ty@b4>/"
        text: "高通 shikra 平台 iris 编解码器支持 v6 收到维护者工具回执（b4-ty）"
        time: "11-09 04:25"
      - link: "https://lore.kernel.org/dri-devel/<20261108-crosshatch-panel-v3-0-87dd4ec4f7cc@ixit.cz>/"
        text: "Pixel 3 XL 显示面板支持 v3（10 补丁）"
        time: "11-08 20:32"
      - link: "https://lore.kernel.org/dri-devel/<20261108-lut-v1-0-f762d70ae4cd@gmail.com>/"
        text: "vkms 用预计算 gamma LUT 加速合成（4 补丁，虚拟显示驱动提速）"
        time: "11-09 03:33"
      - link: "https://lore.kernel.org/linux-media/<20261108-pvr-vm-bind-v2-0-730103d2cc9a@gmail.com>/"
        text: "drm/imagination：异步 VM_BIND + 稀疏映射 v2（6 补丁，PowerVR GPU）"
        time: "11-08 13:16"
      - link: "https://lore.kernel.org/linux-media/<CAOCBhwFruAbWMWsDomwdO13xD9oQwtLsfmCEqtJfwEqedadGBA@mail.gmail.com>/"
        text: "media/rc redrat3：修输入设备 name/phys 字符串的 use-after-free"
        time: "11-09 00:44"
  - type: more
    title: "更多动态 · 综合"
    items:
      - link: "https://lore.kernel.org/netdev/<CAGjTmwaxHE2acYOoDsCJGSmmfBdHm35Dc2EM5RCXX9+9R+6vdw@mail.gmail.com>/"
        text: "问题报告：Linux 6.8 起 CUBIC 单流在 WAN 路径吞吐严重退化（待社区定位）"
        time: "11-09 05:42"
      - link: "https://lore.kernel.org/netdev/<20261108-mtu-probing-series-v2-0-355d6490c3db@gmail.com>/"
        text: "tcp：修被动连接的 tcp_base_mss，并补 MTU 探测 packetdrill 测试（v2，4 补丁）"
        time: "11-08 22:39"
      - link: "https://lore.kernel.org/netdev/<20261108-rockchip-canfd-restart-close-v8-0-3e7a23fd9eae@qq.com>/"
        text: "rockchip_canfd：TX stall 与 bus-off restart/close 竞态修复 v8（10 补丁）"
        time: "11-08 19:34"
      - link: "https://lore.kernel.org/linux-pci/<20261108-apple-m3-pcie-v2-0-0e5ffec71da4@jannau.net>/"
        text: "Apple M3 全系（M3/Pro/Max/Ultra）PCIe 设备树 v2（7 补丁）"
        time: "11-08 22:22"
      - link: "https://lore.kernel.org/linux-block/<avBz7uOGYo2y426_@shinmob>/"
        text: "blktests 在 v7.4-rc1 上出现失败（块层回归信号，待分解）"
        time: "11-08 21:08"
      - link: "https://lore.kernel.org/linux-security-module/<20261108190404.1397829-2-Jeremy.Jean@oss.cyber.gouv.fr>/"
        text: "IMA：修加载失败后 kexec 测量缓冲区溢出（法国网安部门 oss.cyber.gouv.fr 提交）"
        time: "11-09 03:05"
      - link: "https://lore.kernel.org/rust-for-linux/<20261108041659.97199-1-ojeda@kernel.org>/"
        text: "v7.4-rc 周期进行中：Rust fixes for 7.4（第二批）GIT PULL 已发"
        time: "11-08 12:17"
      - link: "https://lore.kernel.org/linux-mm/<avA1wXhTMs9eY2NF@chrisdown.name>/"
        text: "memcontrol：不再丢失退出中 OOM victim 的踪迹（v2，Chris Down）"
        time: "11-08 16:41"
  - type: divider
    label: "📌 机制雷达：4 条跨域大改动"
    kind: primary
  - type: toc
    items:
      - label: "__must_init"
        text: "编译器属性新增「必须显式初始化」宏，kobj_type::release 首当其冲——缺失释放回调从运行期 UAF 变编译期告警 · <a href=\"https://lore.kernel.org/dri-devel/<20261108223913.3624571-1-irogers@google.com>/\">原文</a>"
      - label: "Rockchip pmdomain 通用化"
        text: "电源域框架新增可选的 per-domain 上电稳定延时与上电翻转复位——为 RK3576 NPU 而做，但所有 Rockchip IP 块都能用 · <a href=\"https://lore.kernel.org/dri-devel/<20261108065917.135194-10-gahing@gahingwoo.com>/\">原文</a>"
      - label: "DAMON active filter"
        text: "DAMON 过滤维度从访问特征扩到 LRU 活跃状态（DAMON_FILTER_TYPE_ACTIVE）——回收策略的表达力升级 · <a href=\"https://lore.kernel.org/linux-mm/<20261108191615.113362-1-sj@kernel.org>/\">原文</a>"
      - label: "KEYS 模块 pinning"
        text: "key 类型与所属内核模块生命周期绑定，GC 不再追着已卸载模块跑——安全域的机制级清理 · <a href=\"https://lore.kernel.org/netdev/<20261108222719.304712-1-jarkko@kernel.org>/\">原文</a>"
  - type: divider
    label: "📖 本期概念速查"
    kind: primary
  - type: toc
    items:
      - label: "accel 子系统"
        text: "从 DRM 旁长出的加速器框架：/dev/accel 设备节点 + 作业提交 UAPI，NPU/TPU 驱动的主线归宿（rocket、ivpu、habanalabs）"
      - label: "CBS 准入测试"
        text: "SCHED_DEADLINE 的恒定带宽服务器：按 runtime/period 占 root domain 容量的比例记账，超容量就拒绝新任务"
      - label: "TRY / ACTIVE state"
        text: "V4L2 子设备的双态：TRY 用来试探格式不碰硬件，ACTIVE 是当前生效配置——bridge 驱动拿 TRY 的正确姿势是走 MC 框架"
      - label: "kobject release"
        text: "kobject 引用计数归零时释放内存的回调；漏写 = 内存泄漏或 UAF，__must_init 要把它变成编译期硬约束"
      - label: "ECAM"
        text: "PCIe 增强配置访问机制：把配置空间映射进内存地址，主桥驱动移除时的释放顺序是 UAF 高发点"
      - label: "AF_XDP zero-copy"
        text: "用户态高速包处理直通网卡队列的零拷贝模式；池绑定、队列数、DMA 映射的边界处理是 virtio_net 上的事故多发区"
  - type: closing
    tagline: "如果对你有用，点个赞，或转给需要的朋友。"
    source: "数据来源：lore.kernel.org（全内核 13 列表）· 数据截至 11-09 06:47 北京"
---
