---
title: "2026 内核年报：十二个板块各自的进展"
date: "2027-01-01"
desc: "2026 年内核社区板块年报（覆盖期 2026-08-10 ~ 12-31，116 个采样日）：v7.2/7.3/7.4 三版发布、v7.5 窗口年末开闸；net/DRM/mm 三大板块合计 13.4 万帖；相机链路上游化、锁卫生与后台化、内存分层、AI 进流程、Rust 按窗口交付五条主线贯穿全年。"
column: "yearly"
tags: ["月度盘点", "趋势观察", "数据指标"]
blocks:
  - type: hook
    text: >-
      这是 <strong>kernelplayer.cn 的第一份内核年报</strong>。我们的雷达覆盖从 2026-08-10 开始，
      所以这份年报的口径是 <strong>08-10 ~ 12-31 共 116 个采样日</strong>——它覆盖不了 2026 全年，
      但完整覆盖了 v7.2 发布周、v7.3 与 v7.4 两个完整周期、以及 v7.5 合并窗口的开启。
      按板块逐个讲进展。

  - type: image
    src: "http://kernelplayer.oss-cn-beijing.aliyuncs.com/kernel-blog/2027-01-01/cover-year.png"
    alt: "封面 · 2026 内核年报"

  - type: divider
    label: "📈 年度概览"
    kind: primary
  - type: toc
    items:
      - label: 版本
        text: "v7.2（08-16）、v7.3（10-18）、v7.4（12-20）三个版本在覆盖期内发布；v7.5 合并窗口 12-23 开闸"
      - label: 规模
        text: "12 板块累计 208,166 帖（不含 lkml），日均约 1,795；分月日均：8 月 999.6 → 9 月 1782 → 10 月 1587 → 11 月 2079 → 12 月 2122，逐月走高"
      - label: 内容
        text: "本站同期产出 117 篇日报、15 篇周报、3 篇月报、112 篇内核英语"
      - label: 主线
        text: "相机链路上游化 · 锁卫生与后台化 · 内存分层 · AI 进流程 · Rust 按窗口交付"

  - type: divider
    label: "🌐 net 网络：63,744 帖，第一大板块"
    kind: section
  - type: toc
    items:
      - label: 年度标志
        text: "内核原生 QUIC 从 v1 磨到 v19，首批随 v7.5 窗口合入（c889cc690a1a）——TLS 握手留用户态、内核管传输底座的分工形态落地，是全年 net 板块最重要的事件"
      - label: 长线系列
        text: "Homa 传输协议第 21 轮（Stanford，数据中心 RPC 替代 TCP 的长征）；dsa realtek RTL8367S-VB 从 v15 到 v16"
      - label: 常态工程
        text: "BIG TCP 隧道、amt IPv6 外层传输 v4、XDP 多程序挂载、stmmac 安全 IRQ 修复 v9→v11、ftgmac100 复位竞争修复、Netfilter 例行更新、mlx5 机密计算 adversarial 模式"
      - label: 读法
        text: "QUIC 的上游路径证明「内核做底座、用户态留策略」的切分能被社区接受——这个范式会影响后续协议栈的进内核方式"

  - type: divider
    label: "🖥️ DRM 显示与 GPU：37,151 帖"
    kind: section
  - type: toc
    items:
      - label: 年度标志
        text: "HDMI 2.1 FRL 27 帖进核心层（12-24）：48G 高速链路从 DRM 核心抽象到 RK3588 平台一次打通——显示规格的代际升级"
      - label: 显示链路
        text: "msm/dp DSC（显示流压缩）双模式 v2、HDMI 连接器 API 清理 v3/v4、面板朝向 16 帖收口、VKMS 色彩管线补全与 ConfigFS 大修 v8、spacemit K3 显示 v4、starfive jh7110 v8"
      - label: GPU
        text: "panfrost 长作业改恢复不重置 v5、tyr（Rust 版 Mali CSF 驱动）补 MMU/fault、nova-core r000 固件准备、NVIDIA vGPU manager v5→v8、drm/msm 新增 Hawi/Maili 与 DCP v4、ttm/xe 高阶回收挪出前台 v5→v9"
      - label: 安全与虚拟化
        text: "device trust 从 v2 到 v5（绑定前授权，USB 纳入统一框架）；DRM Rust 子树 12-22 随窗口合入"

  - type: divider
    label: "🧠 mm 内存管理：33,675 帖"
    kind: section
  - type: toc
    items:
      - label: 年度标志
        text: "MGLRU-FG 随窗口合入（12-22，cfd4c94362f0）——给 LRU 加访问频率引导的晋升维度，「内存不再均质」三条分层线中第一条落地"
      - label: 分层三线
        text: "swap 虚拟槽位 v7（交换空间按层级组织）、Private NUMA nodes 从 60 帖 v1 磨到 v7（HBM/加速器内存按归属隔离）——另两条在评审"
      - label: 常规工程
        text: "hugetlb 修复批次、SLAB_MAY_ACCOUNT 强制化、sheaves 回归报告与主线修复、fbatch v2、xswap 二期至四期、DAMON 多轮改进"
      - label: 基础设施
        text: "generic set_memory 通用核心 RFC（54 帖统一七架构页表属性操作）、nodemask 运行时 nr_node_ids、KHO/LUO 在线更新加固与可观测性"

  - type: divider
    label: "📂 fs 文件系统：16,582 帖"
    kind: section
  - type: toc
    items:
      - label: 合入
        text: "readdir 改从内核缓冲拷贝目录项（12-20 进入）；dcache 引用计数原子化扩展（12-29 进入）——高并发路径查找的计数器瓶颈改造"
      - label: 大系列
        text: "pipe 83 帖 RFC 系统性清掉持锁睡眠（单日 170 条讨论）；fs-verity 支持 XFS 从 v1 磨到 v23（27 帖）；vfs inode 遍历方法 v4"
      - label: 存储与块
        text: "storage element depopulation v13、drbd 9 rework v4、ntfs 延迟分配记账 v10→v14（一周四版的评审密度）"
      - label: 新原语
        text: "OFD seals（给打开的文件描述符上封条）v2→v3、fs seals 打开文件加封 v3"

  - type: divider
    label: "📹 media 视频与相机：15,295 帖"
    kind: section
  - type: toc
    items:
      - label: 年度主线
        text: "相机链路上游化全年密集推进，且厂商官方下场：Arm Mali-C720 ISP v2（Mali ISP 首个官方上游路径）、高通 Glymur AV1E（首个 AV1 硬件编码器 36 帖）、iris 解码固件容错 27→26 帖、Titan 相机 NoC 互联 v3"
      - label: 框架化
        text: "V4L2 mode-list sensor 骨架（ov2740 首个迁移，sensor 模式表从硬编码走向数据驱动）、sensor/VCM 电源管理搬进 v4l2 核心、设备缺席可 probe（缺席不拖垮管线）、FIM 帧间隔监控进 v4l2-core、多上下文操作 v3"
      - label: 编解码
        text: "Apple AVD v4（M1/M2/M3 四 codec，单寄存器 + CM3 协处理器的另类设计）、联发科 mt8196 v10→v11 与解码加固 34 帖、MT8189 v13→v14、RK3588 hantro 自愈 v4（编码核超时自复位）"
      - label: 采集链路
        text: "CAMSS 硬件 SOF 时间戳 v4→v5（软件打点换硬件打点）、rkcif 检测 MIPI 丢行并重启采集、Kaanapali v25、os05b10 v6、mira016 全局快门修正、IT6625 音频采集通路、tegra-video 转 media-centric 管线"

  - type: divider
    label: "🔌 PCI 与驱动核心：13,734 帖"
    kind: section
  - type: toc
    items:
      - label: 年度标志
        text: "device trust 从 v2 到 v5（33 帖）——「驱动绑定前先授权」从 PCI 扩到 USB，成为 driver core 的统一能力"
      - label: 热升级
        text: "PCI Live Update 进 linux-next 排队——Kexec HandOver 从框架落到具体子系统，换内核不重启设备的第一站"
      - label: 新硬件
        text: "高通 Nord PCIe Endpoint 控制器 v2（EP 模式，把 SoC 做成 PCIe 卡的方向）、rcar-gen4 链路恢复 v6"
      - label: 常规工程
        text: "Microsoft DmaProperty v11、PCI 配置空间按偏移建索引 v3、桥窗口 sizing 串行化 v3"

  - type: divider
    label: "🦀 Rust：6,790 帖"
    kind: section
  - type: toc
    items:
      - label: 年度标志
        text: "三个子树同日递 pull、同周随窗口进入 mainline（xarray、timekeeping、DRM Rust，12-22）；rust-i2c 随后单独合入——Rust 第一次多子树同窗口批量落地"
      - label: 节奏变化
        text: "从「要不要进」变成「按窗口交付」：上月排队的 Rust PCI SR-IOV 与 NVIDIA Rust VFIO override 本月兑现，合入节奏已经可预测"
      - label: 驱动实践
        text: "tyr（Rust 版 Mali CSF）补 MMU 与 fault 处理、nova-core 持续推进、Rust VFIO PCI + NVIDIA vGPU v4"
      - label: 基础抽象
        text: "Ownable 所有权抽象 v24、rust dma 要求设备配置先完成、rust-configfs / net: phy 多线并进"

  - type: divider
    label: "🛡️ LSM 与安全：6,707 帖"
    kind: section
  - type: toc
    items:
      - label: 密钥与 TPM
        text: "trusted keys 补非对称支持 v6（TPM2 密封）、TPMKey 内嵌策略一周三版（磁盘解锁策略的标准化推进）、tpm_transmit_cmd 系统性翻新、key_type_dead 彻底移除 v9"
      - label: 容器对象化
        text: "rootns v5 → 更名 userland 后 v6→v7→v8 一周三版（systemd/bubblewrap/podman 实验分支全部接线）→ 再演化为 runfd v10→v12 并改名 Staged PID 1 execution——「容器作为内核一等对象」的三次形态变化"
      - label: Landlock
        text: "TSYNC 系列随窗口合入；可变域 RFC v1——沙箱规则从一次定型走向随生命周期收窄"
      - label: 其他
        text: "lockdown v5、mseal v3（启动时选系统映射封条）、Integrity Digest Cache v7"

  - type: divider
    label: "⛓️ block 块层：6,342 帖"
    kind: section
  - type: toc
    items:
      - label: 年度标志
        text: "52 帖锁上下文注解——把块层持锁约定写进代码，让 lockdep 能机器校验；不引入新功能，但把整个子系统的锁正确性从人盯升级为机器盯"
      - label: 常规工程
        text: "blk 遵守 isolcpus 配置 v17、SEEK_DATA/SEEK_HOLE 从文件系统沉进块层、depopulation v13"

  - type: divider
    label: "⏱️ rt 实时调度：4,154 帖"
    kind: section
  - type: toc
    items:
      - label: 年度标志
        text: "SCHED_DEADLINE 带宽账本从 v11 磨到 v16（43→58 帖，修 42 处错账）——每版补丁带自测，是「修 bug 的工程体系」样本"
      - label: 版图扩张
        text: "PREEMPT_RT 进 MIPS v2（33 帖，最坏延迟 12ms → 115µs）——实时补丁范式向新架构推广"
      - label: 修复链
        text: "stmmac 专用安全 IRQ 修复 v9→v11 月内闭环，自动化评审逐版对账"

  - type: divider
    label: "🏛️ arch：3,925 帖"
    kind: section
  - type: toc
    items:
      - label: 统一化
        text: "generic set_memory/change_page_attr 通用核心 RFC（54 帖）——七份架构私有实现收拢为 mm/ 通用核心 + 架构只管页表格式与 TLB 刷新"
      - label: 可移植性
        text: "nodemask 的 nr_node_ids 从编译期定死改为运行时确定（同一镜像适配全拓扑）；Minimal DWARF CFI 回溯器统一 x86/arm64/riscv 用户态栈回溯"
      - label: 新平台
        text: "ESP32-P4（乐鑫 RISC-V）初始支持 RFC"

  - type: divider
    label: "☁️ virtio：67 帖"
    kind: section
  - type: paragraph
    text: >-
      全年最低频板块，但有一条方向性事件：Google 用 Lean 4 定理证明器写出 VIRTIO 1.4
      可执行规范（lean-virtio）——规范从散文变成可执行、可证明的对象，多实现共存的协议
      第一次有了形式化的一致性验证路径。低频不等于没料。

  - type: divider
    label: "🚂 发布列车：覆盖期内的版本与落地"
    kind: section
  - type: toc
    items:
      - label: "v7.2（08-16）"
        text: "覆盖期开始于其发布周"
      - label: "v7.3（10-18）"
        text: "完整周期在覆盖内：rc1（08-30）到发布"
      - label: "v7.4（12-20）"
        text: "完整周期在覆盖内：rc1（11-01）到发布"
      - label: "v7.5 窗口（12-23 开闸）"
        text: "当月落地六组：MGLRU-FG、readdir、dcache、Rust 三子树、io_uring nowait tty、KVM；另有 QUIC 首批、procfs→kernfs、Mira220、sb_rdonly、workqueue unbound、Rust SR-IOV/VFIO、__must_init kobj 等排队系列兑现"
      - label: 节奏规律
        text: "合并窗口对「已在维护者树排队」的系列兑现率高，对窗口内才首发的系列兑现率天然低——判断落地时点看排队位置，不看讨论热度"

  - type: divider
    label: "📊 板块热度"
    kind: section
  - type: image
    src: "http://kernelplayer.oss-cn-beijing.aliyuncs.com/kernel-blog/2027-01-01/year-heat.png"
    alt: "板块热度图 · 2026 覆盖期"
  - type: paragraph
    text: >-
      覆盖期 12 板块累计 208,166 帖：net 63744 · DRM 37151 · mm 33675 · fs 16582 ·
      media 15295 · PCI 13734 · Rust 6790 · LSM 6707 · block 6342 · rt 4154 ·
      arch 3925 · virtio 67。net 占 31%、DRM 18%、mm 16%——三大板块合计近三分之二。
      分月日均逐月走高（999.6 → 2121.5），与 7.3/7.4/7.5 三个窗口的节奏一致。

  - type: divider
    label: "📈 年度趋势：五条主线"
    kind: section

  - type: highlight
    title: "相机链路上游化：从单点驱动到整条链"
    points:
      - label: 证据
        text: "采集（CAMSS SOF、rkcif 丢行重启）→ ISP（Arm Mali-C720 官方下场）→ 处理（多上下文、电源核心化、缺席容错）→ 编解码（Glymur AV1E、iris、MTK、Apple AVD）——四段在同一年内全部松动，且 V4L2 核心层同步「收共性」（mode-list、FIM、PM）。"
      - label: 含义
        text: "相机这个长期靠厂商私有栈的领域，第一次出现「整条链都有上游路径」的形态——2026 是这条链的转折年。"
    relevance: "对做相机链路的人，这是近年最重要的年度信号。"

  - type: highlight
    title: "锁卫生与后台化：没有新功能的基础设施年"
    points:
      - label: 证据
        text: "同主题大系列贯穿全年：exec 大锁拆解、pipe 83 帖、block 52 帖注解、do_wait 换 wait_lock、dcache 引用计数、ttm/xe 高阶回收、maple_tree 45 帖。"
      - label: 含义
        text: "其中 readdir 与 dcache 当年合入——「拆锁、缩短临界区、把重活挪出前台」是兑现率最高的工程类型；长尾延迟与大核数扩展性是这一年的隐性主题。"
    relevance: "这类工作直接决定未来几年的性能上限。"

  - type: highlight
    title: "内存分层：AI 负载改写 mm 的基本假设"
    points:
      - label: 证据
        text: "MGLRU-FG（按频率）落地，swap 虚拟槽位（按层级）与 Private NUMA（按归属）在评；sheaves 合入后出现回归报告并修复。"
      - label: 含义
        text: "「内存不再均质」从口号变成三条并行的工程线——HBM、加速器内存、分层交换空间都在进入主流内核。"
    relevance: "控制面之争（暴露多少、谁来管）会是 2027 的看点。"

  - type: highlight
    title: "AI 进入内核维护流程"
    points:
      - label: 证据
        text: "Sashiko 自动审查在 KEYS、PCI、landlock 等系列留下实质意见；AUTOSEL 批量挑选 stable 回移植；mm 修复批次「多数由 AI 报告」；lockdep nofault RFC 处 Linus 回复「asked claude to prototype something」。"
      - label: 含义
        text: "AI 在内核里的角色从「写补丁」扩展到「审查、挑回移植、报隐患」——维护流程的人机分工在 2026 年成形。"
    relevance: "这是流程变化，不是工具话题——它改变补丁的生产方式。"

  - type: highlight
    title: "容器对象化与 Rust 交付节奏"
    points:
      - label: 证据
        text: "rootns → userland → runfd 三次形态变化，systemd/bubblewrap/podman 完成接线；Rust 三子树同窗口批量合入，按窗口交付成为常态。"
      - label: 含义
        text: "「容器作为内核一等对象」从提案变成可运行实现；Rust 从「要不要进」变成「排期交付」——两个 2025 年的问题在 2026 年都有了答案。"
    relevance: "两者都是下一年应用层能直接感知的变化。"

  - type: divider
    label: "📰 与你方向的交叉点"
    kind: section
  - type: toc
    items:
      - label: camera 年度主线
        text: "V4L2 框架化（mode-list/电源/容错）+ ISP 官方化（Mali-C720）+ 编解码全线上游化（Glymur/iris/MTK/AVD）——写 sensor 驱动前先对齐 mode-list 框架"
      - label: 面试素材
        text: "「ISP 为什么难上游化」「容器对象的三次形态变化」「发布列车的排队信号」——三个能讲清技术判断的年度故事"
      - label: 工程范式
        text: "固件容错（iris）、超时自复位（hantro）、缺席可降级（probe 容错）——量产健壮性的三组对照实现"

  - type: closing
    tagline: "2027 年，我们继续每天读邮件列表。如果这份年报对你有用，点个赞，或转给需要的朋友。"
    source: "数据来源：lore.kernel.org（全内核 13 列表）· 北京时间"
---
