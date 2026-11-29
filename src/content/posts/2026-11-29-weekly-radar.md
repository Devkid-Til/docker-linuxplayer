---
title: "内核周报：userland 容器 v8 收官——rootns 更名后一周三版，三大 runtime 全接线"
date: "2026-11-29"
desc: "userland 容器 v8 宣告最终 RFC——rootns 更名后一周内 v6→v7→v8，systemd/bubblewrap/podman 实验分支全部接通；sched/deadline 带宽记账两天连刷 v11/v12；12 板块全周累计热度与 10 个重点系列的合入状态。"
column: "weekly"
tags: ["LSM", "media", "DRM", "mm", "PCI", "net", "Rust"]
blocks:
  - type: hook
    text: >-
      本周的主线是「收尾」：<strong>userland 容器 v8</strong> 以最终 RFC 姿态把设计闭环——
      上周还叫 rootns，这周更名后 v6→v7→v8 连推三版，还顺手把
      <strong>systemd / bubblewrap / podman</strong> 三个 runtime 的实验分支全接上了。
      另一条线是 <strong>sched/deadline</strong> 的带宽记账，两天连刷 v11/v12——上周「三天 8 版」
      的烈度丝毫未减。

  - type: image
    src: "http://kernelplayer.oss-cn-beijing.aliyuncs.com/kernel-blog/2026-11-29/cover-week.png"
    alt: "封面 · 11月29日 · 每周全局雷达"

  - type: divider
    label: "📌 本周导读"
    kind: primary
  - type: toc
    items:
      - label: "窗口"
        text: "11-23（周一）~ 11-29（周日）· 数据源 lore.kernel.org 全内核 13 列表"
      - label: "头条"
        text: "userland 容器 v8 最终 RFC + sched/deadline 两天两版"
      - label: "最活跃"
        text: "net 4815 帖全周第一；DRM 2656、mm 2116 紧随——大系列扎堆的一周"
      - label: "趋势"
        text: "容器对象化收官、AI 评审进安全流程、GPU 新老两代并进"

  - type: divider
    label: "💡 本周头条"
    kind: primary

  - type: headline
    title: "userland 容器 v8：最终 RFC 把设计闭环，三大 runtime 全部接线"
    meta: "〔11-29 07:58 北京〕· [RFC PATCH v8 00/29] userland: Userland containers · Jarkko Sakkinen"
    points:
      - label: "现状"
        text: "今天容器运行时靠 helper 进程现场拼装：fork 出去写 /proc/<pid>/{setgroups,uid_map,gid_map}，再 unshare()/setns()/pivot_root() 逐条挂载——半成品容器的状态要在多个活任务之间协调。"
      - label: "痛点"
        text: "「活配置面就是攻击面」——作者动机原话：跑不可信的 LLM 智能体负载后，OCI runtime 必须把配置面压到最小。"
      - label: "方案"
        text: "userland 是匿名 inode 控制对象，build/live 两相分离（借鉴 Intel SGX 的构建态/运行态）：userland_open() 拿控制 fd 后，userns_set_idmap() 原子配置 ID 映射、move_mount(MOVE_MOUNT_T_MNTNS) 装根与子挂载、fsconfig(FSCONFIG_SET_USERLAND) 在目标 userns 里装配文件系统；clone3(CLONE_INTO_USERLAND) 送 PID 1 入场转运行态；waitid(P_USERLAND) 取退出码、pidfd_send_signal() 广播信号。"
      - label: "为什么"
        text: "没有胚胎任务态、没有平行的 namespace syscall API——所有配置发生在「还没有进程」的 fd 阶段，LSM hooks 全程中介（Landlock、BPF LSM 已接，AppArmor 补 MOVE_MOUNT_CLONE 中介）；SCM_RIGHTS 可把 fd 委托给特权映射 daemon；运行期 mount 热插拔保留（fanotify FAN_MNT_ATTACH + statmount）。"
      - label: "效益"
        text: "v8 不止内核层：作者的 systemd、bubblewrap、podman 三个实验分支全部接通——podman 有内置 --runtime=userland，旧内核自动回退 /proc 写映射 + 经典 namespace 路径。"
      - label: "下一步"
        text: "封面信原话「This is it」——最终 RFC 征求意见；changelog 明确记录了 Rename rootns to userland，v8 按 Sashiko 意见修了 LSM 中介与 uAPI 清理。"
    verdict: "从「用户态拼装」到「内核一等对象」的路线图，这周画完了最后一段——剩下就看维护者接不接。"
    link: "https://lore.kernel.org/linux-mm/<20261128235808.2369970-1-jarkko@kernel.org>/"

  - type: headline
    title: "sched/deadline 带宽记账：两天连刷 v11/v12，43 帖修账本带自测"
    meta: "〔11-27 22:36 北京〕· [PATCH v12 00/43] sched/deadline: bandwidth accounting fixes and selftests · Mathieu Desnoyers"
    points:
      - label: "现状"
        text: "SCHED_DEADLINE 的带宽记账是实时调度的核心账本：每个周期分配运行预算，超支就 throttle——算错一位，任务就被误杀或超发。"
      - label: "痛点"
        text: "记账路径积累了一批边角 bug；上周我们的周报记录过「三天 8 版修 32 个 bug」——这个系列的评审烈度在本周丝毫未减。"
      - label: "方案"
        text: "43 帖系列：继续修带宽记账的正确性问题，并把 selftests 带齐——v11（11-26 09:08 北京）与 v12（11-27 22:36 北京）两天两版。"
      - label: "为什么"
        text: "实时调度错账不可容忍；每个修复都要有 selftest 背书才可能进主线——修 bug 与防回归必须同步。"
      - label: "效益"
        text: "版本交替如此之快，说明评审反馈被逐版快速吸收；43 帖的自测齐备是核心调度代码被接受的入场券。"
      - label: "下一步"
        text: "v12 评审中；这是 7.x 周期里最值得盯合入状态的调度系列之一。"
    verdict: "一个把「修 bug」当工程体系做的样本：每版补丁带着自测一起长，速度与质量并行。"
    link: "https://lore.kernel.org/linux-rt-devel/<cover.1795771147.git.mathieu.desnoyers@efficios.com>/"

  - type: divider
    label: "📊 板块热度"
    kind: section
  - type: image
    src: "http://kernelplayer.oss-cn-beijing.aliyuncs.com/kernel-blog/2026-11-29/board-heat-week.png"
    alt: "板块热度条形图 · 本周（11-23~11-29）累计"
  - type: paragraph
    text: >-
      本周 12 板块累计：net 4815 · DRM 2656 · mm 2116 · media 1267 · fs 972 ·
      PCI 794 · Rust 586 · LSM 577 · block 379 · arch 331 · rt 267 · virtio 0（合计 14760）。
      net 以 33% 占比全周第一；DRM 的大头来自 NVIDIA vGPU、device trust、panfrost、nova
      四条线；mm 是名副其实的「大系列周」——set_memory 54 帖、Private NUMA、hugetlb、
      slab 记账扎堆出现。

  - type: divider
    label: "📰 media 视频采集"
    kind: section

  - type: highlight
    title: "★ 苹果 AVD v4：四 codec 一次带齐，单寄存器 + CM3 协处理器的另类解码器"
    meta: "〔11-29 06:02 北京〕· [PATCH v4 00/17] media: apple: add avd driver · Sofus Forstreuter"
    points:
      - label: "定位"
        text: "Apple Silicon（M1/M2/M3）上游一直缺硬件视频解码；AVD 整颗 IP 只通过单个寄存器编程，驱动把指令分段交给片内 Cortex-M3 协处理器执行。"
      - label: "做法"
        text: "17 帖：v4l2-ctrls 校验、Apple Interchange 私有像素格式、h264/hevc/vp9/av1 四 codec 支持、DT 节点一次覆盖 t8103/t8112/t600x/t602x/t6030/t6031 全部 SoC。"
      - label: "效益"
        text: "V4L2 M2M stateless 框架（大量参考 rkvdec）、v4l2-compliance 49 项全过；fluster 分数 HEVC 145/147、AV1 238/242——逆向工程驱动达到了可交付的一致性水平。"
    relevance: "和你相关：这是「硬件抽象」的绝佳案例——再怪异的硬件设计（单寄存器 + 协处理器），也能被标准 V4L2 框架收编。"
    link: "https://lore.kernel.org/linux-media/<20261128-avd-v4-0-35ad7d52c842@icloud.com>/"

  - type: highlight
    title: "★ MTK vcodec 双 SoC 同推进：mt8196 解码 v10、MT8189 编解码 v13"
    meta: "〔11-28 15:48 / 17:50 北京〕· [PATCH v10 00/14] media: mediatek: vcodec: support video decoder in mt8196 · [PATCH v13 00/10] Enable video decoder & encoder for MT8189"
    points:
      - label: "定位"
        text: "联发科两个平台的视频编解码支持同日推进：mt8196 解码到 v10（14 帖），MT8189 解码 + 编码到 v13（10 帖）。"
      - label: "效益"
        text: "vcodec 是 ARM 平台多媒体主力路径——双 SoC、两位数版本号，说明 MTK 上游化是体系化推进。"
    relevance: "和你相关：ARM 平台视频编解码选型时，上游覆盖度直接决定能否甩掉厂商私有栈。"
    link: "https://lore.kernel.org/linux-media/<20261128074800.3108429-1-kyrie.wu@mediatek.com>/"

  - type: toc
    items:
      - label: "FIM v6"
        text: "帧间隔监控系列本周出现 v6 的评审往来（v4 是我们 11-22 的头条）——从 imx staging 升格 v4l2-core 的这条线在继续推进"
      - label: "ov7251 v2"
        text: "软件复位等待、pm_runtime autosuspend、非连续 MIPI 时钟——sensor 电源与时钟三件套，实操写法参考"
      - label: "cedrus v2"
        text: "全志解码驱动的错误码与 payload 语义修复——用户态能感知的接口契约"

  - type: divider
    label: "📰 DRM 显示与 GPU"
    kind: section

  - type: highlight
    title: "★ panfrost v5：长作业改为恢复而非复位，17 帖修 mapping 错误路径"
    meta: "〔11-29 01:27 北京〕· [PATCH v5 00/17] drm/panfrost: Resume long jobs instead of resetting, and mapping error path fixes"
    points:
      - label: "定位"
        text: "Mali GPU 开源驱动 panfrost：超长作业此前超时即复位整个 GPU，v5 改为恢复执行，外加一批 mapping 错误路径修复。"
      - label: "效益"
        text: "长计算不再被误杀——GPU 利用率和稳定性同时受益；「复位 vs 恢复」是显示/计算栈稳定性的核心策略。"
    relevance: "和你相关：ISP 超时处理的取舍逻辑与此同源——粗暴复位省事，恢复才考验错误路径设计。"
    link: "https://lore.kernel.org/dri-devel/<20261128-panfrost-long-jobs-v5-0-e7d62045a676@gmail.com>/"

  - type: toc
    items:
      - label: "tyr（Rust）"
        text: "Rust 版 Mali CSF 驱动补 MMU/GPU fault 处理（9 帖）：请求中断、上报 fault、禁用出错地址空间、修 cache flush——从「能跑」到「能扛事」"
      - label: "starfive jh7110"
        text: "RISC-V 显示子系统 v8（18 帖）在评审——JH7110 的完整显示链路继续打磨"
      - label: "vkms"
        text: "plane color pipeline 补全到 v2（7 帖）——虚拟 KMS 驱动的色彩管线闭环"

  - type: divider
    label: "📰 mm 内存管理"
    kind: section

  - type: highlight
    title: "★ 54 帖 RFC：set_memory 要长成全架构通用核心，终结七份独立实现"
    meta: "〔11-26 19:14 北京〕· [PATCH RFC v2 00/54] arch, mm: create a generic set_memory/change_page_attr core · Mike Rapoport"
    points:
      - label: "定位"
        text: "改内核页表属性（可执行/可写/缓存策略）的 set_memory_*() 目前由七大架构各实现一套——同一逻辑七份代码。"
      - label: "做法"
        text: "以最久经考验的 x86 CPA 为蓝本，在 mm/ 建通用核心：核心走页表、串行化、决定大映射去留、提供 direct map 计数与 debugfs 统计；各架构只管页表格式与 TLB 刷新。"
      - label: "效益"
        text: "guest_memfd 移除 direct map、ASI 管理 direct map 等新需求都绕不开页表属性——核心逻辑终于能一处修复，不再七处各修一遍。"
    relevance: "和你相关：这是「什么该进通用核心、什么留给架构」的教科书级讨论——驱动开发做平台抽象时的同款问题。"
    link: "https://lore.kernel.org/linux-mm/<20261126-generic-set-memory-v0-1-v2-0-723f1e33c3d8@kernel.org>/"

  - type: toc
    items:
      - label: "nodemask"
        text: "nr_node_ids 从编译期定死改为运行时确定（11 帖，NVIDIA）——同一镜像适配全拓扑"
      - label: "hugetlb"
        text: "大页修复第二批（21 帖）——错误路径与边界条件收口"
      - label: "slab 记账"
        text: "SLAB_MAY_ACCOUNT 强制化 v2（14 帖，slab/for-next）——__GFP_ACCOUNT 分配不再浪费 slab 元数据"
      - label: "fbatch"
        text: "lru_add_drain() 批量化 v2（26 帖）——换出路径的批量处理"
      - label: "KHO/LUO"
        text: "在线更新可观测性 v2（7 帖）——状态、事件、度量进 live update"

  - type: divider
    label: "📰 PCI / 驱动核心"
    kind: section

  - type: highlight
    title: "★ device trust v4：33 帖把 USB 也拉进「绑定前先授权」"
    meta: "〔11-24 17:46 北京〕· [PATCH v4 00/33] driver core: Authorize device trust before driver binding · NVIDIA"
    points:
      - label: "定位"
        text: "「驱动绑定之前先判定设备可信」的统一框架：v4 从 PCI 扩到 USB——热插拔设备在驱动配置 DMA 之前就会被拦。"
      - label: "效益"
        text: "信任判定从「各总线各自防」变成 driver core 的统一能力；33 帖的规模说明这不是加检查，是立框架。"
    relevance: "和你相关：安全框架的分层设计样板——总线接入层与核心判定层如何分工。"
    link: "https://lore.kernel.org/linux-pci/<20261124-device-trust-core-v4-33-037eb0d17b1f@nvidia.com>/"

  - type: toc
    items:
      - label: "桥窗口串行化"
        text: "PCI bridge window sizing 与资源分配串行化 v3（17 帖）——Sashiko 自动审查已在该系列留下意见"
      - label: "rcar-gen4"
        text: "链路断开恢复与 Root Port 中断路由 v6（17 帖）——Sashiko 同样在场"
      - label: "Rust VFIO"
        text: "Rust VFIO PCI 与 NVIDIA vGPU 驱动 v4（5 帖，11-28 06:50 北京）——Rust 驱动的虚拟化攻坚继续"

  - type: divider
    label: "📰 net 网络"
    kind: section

  - type: highlight
    title: "★ 内核原生 QUIC 到 v19：15 帖基础设施再冲 net-next"
    meta: "〔11-23 08:30 北京〕· [PATCH net-next v19 00/15] net: introduce QUIC infrastructure and core subcomponents"
    points:
      - label: "定位"
        text: "QUIC（HTTP/3 底座）目前在 Linux 全靠用户态库——应用自带协议栈，内核的 GSO/GRO、zerocopy 生态帮不上忙。"
      - label: "做法"
        text: "15 帖把 stream/连接 ID/路径管理、拥塞控制、包号空间、密钥推导与加解密、定时器搬进内核；TLS 握手留给用户态——与 kTLS 的切法同源。"
      - label: "效益"
        text: "第十九轮完整打磨——内核网络栈第一次有原生 QUIC 骨架，并可持续对齐网卡卸载生态。"
    relevance: "和你相关：内核态协议栈的「底座 vs 策略」切分思路，是所有 offload 设计的通用范式。"
    link: "https://lore.kernel.org/netdev/<cover.1795393690.git.lucien.xin@gmail.com>/"

  - type: toc
    items:
      - label: "dsa realtek"
        text: "RTL8367S-VB 交换芯片支持到 v15（15 帖）——磨到第 15 版的小众硬件上游样本"
      - label: "TCP 修复"
        text: "tcp_v[46]_err()/rcv() 杂项修复 v2（8 帖，Google）"

  - type: divider
    label: "📰 fs / block"
    kind: section
  - type: toc
    items:
      - label: "vfs inode 遍历"
        text: "inode iteration methods v4（11 帖）——VFS 层的遍历接口迭代"
      - label: "DRBD 9"
        text: "DRBD 9 rework v4（21 帖）——分布式块设备的大版本重构"
      - label: "存储元件下线"
        text: "storage element depopulation v13（13 帖）——v13 已收到受理回执，高版本系列值得盯下个合并窗口"

  - type: divider
    label: "📰 LSM / 安全"
    kind: section

  - type: highlight
    title: "★ trusted keys 一周三版到 v6：TPM 密封密钥补非对称，Sashiko 26 分钟自动审查"
    meta: "〔11-29 05:56 北京〕· [PATCH v6 00/18] KEYS: trusted: asymmetric keys · Jarkko Sakkinen"
    points:
      - label: "定位"
        text: "trusted keys（私钥永不出 TPM）此前只支持对称密钥；v4→v5→v6 一周三版，把非对称密钥纳入同一框架。"
      - label: "做法"
        text: "自底向上：ASN.1 编码助手、导出 tpm2_create_primary()、persistent hierarchies、tpm_buf 可失败读取，再上层接非对称 key 操作与 TPM2 支持。"
      - label: "信号"
        text: "v6 发出 26 分钟后 Sashiko 自动审查回复到场——本周 PCI 桥串行化 v3、rcar-gen4 v6 也都有机器人在审——AI 评审已是安全/总线子系统的流程一环。"
    relevance: "和你相关：「私钥不出硬件」扩展到签名/验签——安全启动、远程证明类面试题的现成素材。"
    link: "https://lore.kernel.org/linux-security-module/<20261128215621.2253928-1-jarkko@kernel.org>/"

  - type: divider
    label: "🧭 合入状态"
    kind: section
  - type: toc
    items:
      - label: "在审"
        text: "⬜ 本周重点 10 个系列三镜像反查：userland v8 / deadline v12 / KEYS v6 / AVD v4 / MTK vcodec / dsa v15 / nodemask / panfrost v5 / set_memory RFC / Rust VFIO v4——mainline 与 linux-next 均未命中"
      - label: "判读"
        text: "全部在近一周内发布，「未合入」属正常滞后而非负面信号；RFC 阶段的 userland/set_memory 本就不该在队列里"
      - label: "盯什么"
        text: "版本序列偏高、且已带完整自测的 deadline v12 与 dsa v15 最值得盯下个合并窗口；depopulation v13 已获受理回执"

  - type: divider
    label: "📰 架构动向"
    kind: section
  - type: toc
    items:
      - label: "容器对象化收官"
        text: "rootns→userland v8 一周三版 + 三大 runtime 接线：容器作为内核一等对象，从提案变成了可运行实现"
      - label: "AI 评审进流程"
        text: "Sashiko 在 KEYS v6、PCI 桥窗口 v3、rcar-gen4 v6 留下实质审查意见——机器人不再是辅助，是评审流程的一环"
      - label: "GPU 新老交替"
        text: "panfrost（C）稳态打磨、tyr（Rust）铺 fault 地基、starfive（RISC-V）显示 v8——三代平台同周推进"
      - label: "在线更新仪表化"
        text: "KHO/LUO 可观测性 v2——内核热升级从「能换」走向「可运维」"

  - type: divider
    label: "📰 与你方向的交叉点"
    kind: section
  - type: toc
    items:
      - label: "camera 编解码"
        text: "AVD v4 四 codec 齐 + MTK 双 SoC——ARM/Apple 平台视频链路的开源选项在快速变多"
      - label: "camera sensor"
        text: "FIM v6 评审往来、ov7251 三修——帧监控与 sensor 电源/时钟的实操参考"
      - label: "面试素材"
        text: "userland 的两相「staircase」设计（类比 SGX）是讲内核 API 设计的故事素材；AVD 的「单寄存器 + CM3 协处理器」是讲硬件抽象的现成案例"

  - type: closing
    tagline: "如果对你有用，点个赞，或转给需要的朋友。"
    source: "数据来源：lore.kernel.org（全内核 13 列表）· 三镜像合入反查（mainline / next / stable）· 北京时间"
---
