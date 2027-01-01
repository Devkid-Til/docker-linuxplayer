---
title: "2026 Q4 内核季报：两个版本发布、一个窗口开启——收获季"
date: "2027-01-01"
desc: "2026 年第四季度内核社区：v7.3（10-18）与 v7.4（12-20）两个版本发布，v7.5 合并窗口 12-23 开闸并落地六组系列；QUIC 进内核首批合入、Arm 官方 ISP 首秀、高通 AV1 硬编码器、HDMI 2.1 FRL 进核心层；12 板块累计 156,747 帖，日均较 Q3 提升 31.7%。"
column: "quarterly"
tags: ["季度盘点", "趋势观察", "里程碑"]
blocks:
  - type: hook
    text: >-
      Q4 是名副其实的「收获季」：一个季度里 <strong>v7.3（10-18）与 v7.4（12-20）两个版本发布</strong>，
      <strong>v7.5 合并窗口 12-23 开闸</strong>——发布与排队在同一季度里连轴推进。
      QUIC 进内核、Arm 官方 ISP、高通 AV1 硬编码器、HDMI 2.1 FRL 这些年度级事件都落在 Q4。

  - type: image
    src: "http://kernelplayer.oss-cn-beijing.aliyuncs.com/kernel-blog/2027-01-01/cover-q4.png"
    alt: "封面 · 2026 Q4 内核季报"

  - type: divider
    label: "📈 季度概览"
    kind: primary
  - type: toc
    items:
      - label: 版本
        text: "v7.3（10-18）与 v7.4（12-20）发布，v7.5 窗口 12-23 开闸——一个季度两个发布加一个窗口，是近年少见的密集节奏"
      - label: 规模
        text: "12 板块累计 156,747 帖（81 个采样日），日均 1935；分月日均逐月走高：10 月 1587 → 11 月 2079 → 12 月 2122"
      - label: 内容
        text: "本站同期产出 77 篇日报、10 篇周报、79 篇内核英语"
      - label: 主线
        text: "收获节奏（窗口兑现）· 相机链路爆发 · 锁卫生与后台化 · AI 进流程 · 容器对象与 Rust 交付"

  - type: divider
    label: "🚂 版本与落地"
    kind: section
  - type: toc
    items:
      - label: "v7.3（10-18 发布）"
        text: "Q4 开门即发布；其候选期横跨 Q3 末，覆盖内的评审主线包括 sheaves、MGLRU 系、QUIC 前期版本"
      - label: "v7.4（12-20 发布）"
        text: "rc1（11-01）到发布全程在覆盖内；11 月全月处于 rc 阶段，头条系列零合入、11 条在 linux-next 排队"
      - label: "v7.5 窗口（12-23 开闸）"
        text: "当月落地六组：MGLRU-FG、readdir 内核缓冲、dcache 引用计数、Rust 三子树、io_uring nowait tty、KVM 主体 PR；上季度末在 next 排队的 11 条兑现 8 条（procfs→kernfs、Mira220、Rust SR-IOV、sb_rdonly、workqueue unbound、NVIDIA Rust VFIO、__must_init kobj、QUIC 首批），Squashfs、DAMON、PCI Live Update 未到"

  - type: divider
    label: "🌐 net：48,036 帖，第一大板块"
    kind: section
  - type: toc
    items:
      - label: 季度标志
        text: "内核原生 QUIC 从 v1 磨到 v19，首批随 v7.5 窗口合入——TLS 握手留用户态、内核管传输底座的分工形态落地"
      - label: 长线
        text: "Homa 传输协议第 21 轮（Stanford）；dsa realtek RTL8367S-VB 从 v15 到 v16"
      - label: 常态工程
        text: "BIG TCP 隧道、amt IPv6 v4、XDP 多程序挂载、stmmac 安全 IRQ v9→v11、ftgmac100 复位竞争、mlx5 机密计算 adversarial 模式、Netfilter 例行更新"

  - type: divider
    label: "🖥️ DRM：27,779 帖"
    kind: section
  - type: toc
    items:
      - label: 季度标志
        text: "HDMI 2.1 FRL 27 帖进核心层（12-24）：48G 从 DRM 核心抽象到 RK3588 一次打通——显示规格的代际升级"
      - label: 显示链路
        text: "msm/dp DSC 双模式 v2、HDMI 连接器 API 清理、面板朝向 16 帖、VKMS 色彩管线与 ConfigFS v8、spacemit K3 v4、starfive jh7110 v8、Qualcomm DCP v4"
      - label: GPU
        text: "nova-core 推进与 r000 固件准备、tyr（Rust Mali CSF）MMU/fault、panfrost 长作业改恢复 v5、NVIDIA vGPU manager v5→v8、msm 新增 Hawi/Maili、ttm/xe 高阶回收 v5→v9、DRM Rust 子树合入"

  - type: divider
    label: "🧠 mm：24,555 帖"
    kind: section
  - type: toc
    items:
      - label: 季度标志
        text: "MGLRU-FG 随窗口合入（12-22）——给 LRU 加频率引导晋升，「内存不再均质」的第一条分层线落地"
      - label: 分层三线
        text: "Private NUMA nodes 从 60 帖 v1 磨到 v7（HBM/加速器内存按归属隔离）、swap 虚拟槽位 v7（交换空间按层级组织）——另两条在评审"
      - label: 常规工程
        text: "hugetlb 修复批次、SLAB_MAY_ACCOUNT 强制化、sheaves 回归与修复、fbatch v2、xswap 二至四期、DAMON 多轮改进"
      - label: 基础设施
        text: "generic set_memory 通用核心 RFC（54 帖统一七架构）、KHO/LUO 在线更新加固与可观测性、nodemask 运行时化"

  - type: divider
    label: "📂 fs：12,740 帖"
    kind: section
  - type: toc
    items:
      - label: 合入
        text: "readdir 改内核缓冲（12-20）、dcache 引用计数原子化（12-29）——文件路径热路径上的两个合入"
      - label: 大系列
        text: "pipe 83 帖清持锁睡眠（单日 170 条讨论）、fs-verity XFS v1→v23（27 帖长征）、vfs inode 遍历 v4"
      - label: 存储
        text: "storage depopulation v13、drbd 9 v4、ntfs 延迟分配 v10→v14（一周四版）、OFD seals v2→v3"

  - type: divider
    label: "📹 media：11,607 帖"
    kind: section
  - type: toc
    items:
      - label: 季度主线
        text: "相机链路上游化密集爆发且官方下场：Arm Mali-C720 ISP v2（Mali ISP 首个官方上游路径）、高通 Glymur AV1E（首个 AV1 硬件编码器 36 帖）、iris 解码固件容错、Titan 相机 NoC v3"
      - label: 框架化
        text: "V4L2 mode-list sensor 骨架（ov2740 首个迁移）、sensor/VCM 电源核心化、设备缺席可 probe、FIM 进 v4l2-core、多上下文操作 v3"
      - label: 编解码
        text: "Apple AVD v4（M1/M2/M3 四 codec）、联发科 mt8196 v10→v11 与加固 34 帖、MT8189 v13→v14、RK3588 hantro 自愈 v4"
      - label: 采集链路
        text: "CAMSS 硬件 SOF v4→v5、rkcif 丢行检测重启、Kaanapali v25、mira016 修正、IT6625 音频采集、tegra-video 转 media-centric"

  - type: divider
    label: "🔌 PCI：10,021 帖"
    kind: section
  - type: toc
    items:
      - label: 季度标志
        text: "device trust 从 v2 磨到 v5（33 帖）——「绑定前先授权」从 PCI 扩到 USB，成为 driver core 统一能力"
      - label: 热升级
        text: "PCI Live Update 进 linux-next 排队——换内核不重启设备的第一站"
      - label: 新硬件与常规
        text: "高通 Nord PCIe Endpoint v2、rcar-gen4 链路恢复 v6、配置空间索引 v3、Microsoft DmaProperty v11"

  - type: divider
    label: "🦀 Rust：4,886 帖"
    kind: section
  - type: toc
    items:
      - label: 季度标志
        text: "三个子树同日递 pull、同周随窗口进入 mainline（xarray、timekeeping、DRM Rust，12-22）；rust-i2c 随后合入——第一次多子树同窗口批量落地"
      - label: 驱动实践
        text: "tyr（Rust Mali CSF）MMU/fault、Rust VFIO PCI + NVIDIA vGPU v4、nova-core 推进"
      - label: 基础抽象
        text: "Ownable v24、rust dma 配置前置、rust-configfs / net: phy 并进"

  - type: divider
    label: "🛡️ LSM：5,891 帖"
    kind: section
  - type: toc
    items:
      - label: 密钥与 TPM
        text: "trusted keys 补非对称 v6（TPM2）、TPMKey 内嵌策略一周三版（v2→v4，磁盘解锁策略标准化）、tpm_transmit_cmd 翻新、key_type_dead 移除 v9"
      - label: 容器对象
        text: "rootns v5 → 更名 userland 后 v6→v7→v8 一周三版（systemd/bubblewrap/podman 全接线）→ runfd v10→v12 改名 Staged PID 1 execution——「容器作为内核一等对象」在 Q4 完成三次形态变化"
      - label: Landlock
        text: "TSYNC 随窗口合入；可变域 RFC v1——沙箱规则随生命周期收窄"

  - type: divider
    label: "⛓️ block / ⏱️ rt / 🏛️ arch / ☁️ virtio"
    kind: section
  - type: toc
    items:
      - label: block
        text: "52 帖锁上下文注解（持锁约定写进代码，lockdep 可机器校验）、isolcpus v17、SEEK_DATA/SEEK_HOLE 沉进块层"
      - label: rt
        text: "SCHED_DEADLINE 带宽账本 v11→v16（43→58 帖修 42 处错账）、PREEMPT_RT 进 MIPS v2（最坏延迟 12ms→115µs）、stmmac 安全 IRQ v9→v11"
      - label: arch
        text: "generic set_memory RFC（54 帖统一七架构）、nodemask 运行时 nr_node_ids、Minimal DWARF CFI 统一回溯器、ESP32-P4 RISC-V 初始支持"
      - label: virtio
        text: "lean-virtio：Google 用 Lean 4 写的 VIRTIO 1.4 可执行规范——低频板块里的方向性事件"

  - type: divider
    label: "📊 板块热度"
    kind: section
  - type: image
    src: "http://kernelplayer.oss-cn-beijing.aliyuncs.com/kernel-blog/2027-01-01/q4-heat.png"
    alt: "板块热度图 · 2026 Q4"
  - type: paragraph
    text: >-
      Q4 十二板块累计 156,747 帖（81 个采样日）：net 48036 · DRM 27779 · mm 24555 ·
      fs 12740 · media 11607 · PCI 10021 · LSM 5891 · Rust 4886 · block 4813 ·
      rt 3628 · arch 2749 · virtio 42。net 占 31%、DRM 18%、mm 16%。
      分月日均逐月走高（1587 → 2079 → 2122），与三个窗口连轴的节奏一致。

  - type: divider
    label: "📈 环比 Q3 → Q4"
    kind: section
  - type: toc
    items:
      - label: 总量
        text: "日均 1935，较 Q3（日均 1469）提升 31.7%——Q3 覆盖从 08-10 起（35 天），Q4 为完整季度"
      - label: 归因
        text: "三个窗口连轴：v7.3 收尾（10 月）、v7.4 rc 全程（11 月）、v7.5 开闸（12 月）；圣诞周低谷仅在 12 月末短暂压低曲线，未改变上行趋势"
      - label: 结构
        text: "net/DRM/mm 前三板块占比与 Q3 基本一致——放量是整体性的，不是单一板块异常"

  - type: divider
    label: "📈 季度趋势"
    kind: section

  - type: highlight
    title: "收获节奏：窗口兑现率成为可观察的指标"
    points:
      - label: 证据
        text: "11 月全月 rc 阶段：头条系列零合入、11 条在 next 排队；12 月窗口开闸：6 组当月落地 + 排队 8/11 兑现。"
      - label: 含义
        text: "「什么时候落地」看排队位置不看讨论热度——这个规律在 Q4 被完整演示了一遍，也是读邮件列表时判断系列的实用标尺。"
    relevance: "下季度重点观察：Squashfs、DAMON、PCI Live Update 三个未兑现者是否补票。"

  - type: highlight
    title: "相机链路上游化：Q4 集中爆发"
    points:
      - label: 证据
        text: "Kaanapali v25（10 月）→ CAMSS SOF 硬件时间戳（11~12 月）→ Mali-C720 ISP 官方首秀（12-16）→ Glymur AV1E（12-18）→ iris 容错 → MTK 加固 → mode-list 骨架（12-27）——四段链路在 Q4 逐段点亮。"
      - label: 含义
        text: "厂商官方下场是主角：这是平台级上游战略，不是个人试水——相机这个长期靠私有栈的领域第一次出现「整条链都有上游路径」的形态。"
    relevance: "对做相机链路的人，Q4 是近年最重要的一个季度。"

  - type: highlight
    title: "锁卫生与后台化：没有新功能的基础设施季"
    points:
      - label: 证据
        text: "exec 大锁拆解、pipe 83 帖、block 52 帖注解、do_wait 换 wait_lock、dcache 引用计数、ttm/xe 高阶回收、maple_tree 45 帖——同一主题贯穿全季。"
      - label: 含义
        text: "其中 readdir 与 dcache 当季合入：「拆锁、缩短临界区、后台化重活」兑现率最高；长尾延迟与大核数扩展性是 Q4 的隐性主题。"
    relevance: "这类工作直接决定未来几年的性能上限。"

  - type: highlight
    title: "AI 进入内核维护流程"
    points:
      - label: 证据
        text: "Sashiko 自动审查在 KEYS、PCI、landlock 等系列留下实质意见；AUTOSEL 批量挑选 stable 回移植；mm 修复批次多数由 AI 报告；lockdep nofault RFC 处 Linus 回复「asked claude to prototype something」。"
      - label: 含义
        text: "AI 的角色从「写补丁」扩展到「审查、挑回移植、报隐患」——维护流程的人机分工在 Q4 成形。"
    relevance: "这是流程变化：它改变补丁的生产方式，也改变评审的排队速度。"

  - type: highlight
    title: "容器对象与 Rust 交付"
    points:
      - label: 证据
        text: "rootns → userland → runfd 三次形态变化，systemd/bubblewrap/podman 完成接线；Rust 三子树同窗口批量合入。"
      - label: 含义
        text: "「容器作为内核一等对象」从提案变成可运行实现；Rust 从「要不要进」变成「按窗口排期交付」。"
    relevance: "两者都是 2027 年应用层能直接感知的变化。"

  - type: divider
    label: "📰 与你方向的交叉点"
    kind: section
  - type: toc
    items:
      - label: camera
        text: "V4L2 框架化（mode-list/电源/容错）+ ISP 官方化（Mali-C720）+ 编解码全线上游化（Glymur/iris/MTK/AVD）——写新 sensor 驱动前先对齐 mode-list 框架"
      - label: 显示
        text: "HDMI 2.1 FRL 落地后，RK3588 的高刷/高分辨率输出有了上游路径"
      - label: 面试素材
        text: "「发布列车的排队信号」「容器对象的三次形态变化」「ISP 上游化的难点」——三个能讲清技术判断的季度故事"

  - type: closing
    tagline: "如果对你有用，点个赞，或转给需要的朋友。"
    source: "数据来源：lore.kernel.org（全内核 13 列表）· 北京时间"
---
