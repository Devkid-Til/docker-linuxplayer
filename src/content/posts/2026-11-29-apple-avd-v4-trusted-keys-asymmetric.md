---
title: "苹果 AVD v4：单寄存器编程的另类解码器携四 codec 叩门；trusted keys 同日两版"
date: "2026-11-29"
desc: "11-29 雷达：Apple AVD 视频解码器 v4 携 H264/HEVC/VP9/AV1 进上游——不用寄存器组、靠片内 CM3 协处理器编程的另类设计；trusted keys 同日 v5→v6 补非对称密钥；GPU 侧 panfrost 长作业恢复与 Rust 驱动 tyr 的 MMU/fault 处理同场。"
column: "daily"
tags: ["media", "DRM", "LSM", "mm", "net", "Rust"]
blocks:
  - type: hook
    text: >-
      今天是「大块头系列」日：苹果自研视频解码器 <strong>AVD</strong> 磨到 v4——17 帖把
      H264/HEVC/VP9/AV1 四种 codec 一次带齐，而且是颗「只用<strong>单个寄存器</strong>编程」
      的另类 IP；安全侧 <strong>trusted keys</strong> 同一天从 v5 刷到 v6，给 TPM 密封密钥
      补上非对称支持。GPU 新老两代同场：panfrost v5 让长作业改为恢复，Rust 驱动 tyr
      补 MMU 与 fault 处理。

  - type: image
    src: "http://kernelplayer.oss-cn-beijing.aliyuncs.com/kernel-blog/2026-11-29/cover.png"
    alt: "封面 · 11月29日 · 苹果 AVD 解码器 v4 与 trusted keys v6"

  - type: divider
    label: "📊 板块活跃度"
    kind: section
  - type: image
    src: "http://kernelplayer.oss-cn-beijing.aliyuncs.com/kernel-blog/2026-11-29/board-heat.png"
    alt: "板块活跃度条形图 · 11-29 近 24h"
  - type: paragraph
    text: >-
      近 24h 各板块真实计数：net 329 · mm 160 · DRM 109 · media 88 · LSM 53 ·
      fs 43 · Rust 42 · block 29 · PCI 26 · arch 14 · rt 3 · virtio 0（合计 896）。
      对比昨天（net 584 · DRM 465）全面回落——窗口落在周五深夜到周六深夜，
      典型周末低峰，但<strong>大系列密度不降</strong>：17 帖以上的系列就有五个。

  - type: divider
    label: "🎬 今日导读"
    kind: primary
  - type: toc
    items:
      - label: 头条
        text: 苹果 AVD v4——解码器携四 codec 进上游，单寄存器 + CM3 协处理器的另类设计
      - label: 头条
        text: trusted keys v6——TPM 密封密钥同日两版，补上非对称支持
      - label: 板块
        text: MTK vcodec 双 SoC、ov7251/cedrus、panfrost v5、tyr、tegra 安全修复
      - label: 机制
        text: 另类硬件的框架收编、小时级的安全迭代、GPU 新旧两代并进
      - label: 速查
        text: AVD、stateless decoder、trusted keys、CM3 协处理器、fluster

  - type: divider
    label: "💡 今日头条"
    kind: primary

  - type: headline
    title: "苹果 AVD v4：17 帖把四种 codec 带齐，整颗 IP 只用一个寄存器编程"
    meta: "〔11-29 06:02 北京〕· [PATCH v4 00/17] media: apple: add avd driver · Sofus Forstreuter"
    points:
      - label: 现状
        text: Apple Silicon（M1/M2/M3）的上游一直没有硬件视频解码——AVD 是苹果自研解码器 IP，社区逆向多年（Jamie、R、Eileen 打下基础），这个系列从 9 月磨到现在的 v4。
      - label: 另类设计
        text: 常规解码器是「一个参数一个寄存器」；AVD 整颗 IP 只通过单个寄存器编程——写入顺序重要，速度还不能超过硬件消化能力。解法很巧：驱动把指令分段，交给片内 Cortex-M3 协处理器代为编程硬件（CM3 接受未签名代码，正好被利用）。
      - label: 能力
        text: H264/H265/VP9/AV1（AV1 仅 M3+）全到齐；走 V4L2 M2M stateless API，框架大量参考 rkvdec；v4l2-compliance 49 项全过；fluster 一致性分数 HEVC 145/147、AV1 238/242。
      - label: 生态
        text: 默认输出 NV12/NV16/P010/P210；参考帧用苹果私有的 Interchange 压缩平铺格式存放，可与 GPU/显示控制器共享；固件就绪后提交 linux-firmware，已在下游对多数 Apple Silicon SoC 实测过。
    verdict: 逆向上游的又一块里程碑：社区逆向出的解码器以第四版姿态叩门——再另类的硬件（单寄存器 + 协处理器），也能被 V4L2 stateless 框架标准地收编。
    link: "https://lore.kernel.org/linux-media/<20261128-avd-v4-0-35ad7d52c842@icloud.com>/"

  - type: headline
    title: "trusted keys v6：18 帖给 TPM 密封密钥补非对称支持，同日 v5→v6"
    meta: "〔11-29 05:56 北京〕· [PATCH v6 00/18] KEYS: trusted: asymmetric keys · Jarkko Sakkinen"
    points:
      - label: 定位
        text: trusted keys（TPM 密封密钥，私钥永不出 TPM）此前只支持对称密钥；v6 用 18 帖把非对称密钥纳入同一框架。
      - label: 方案
        text: 自底向上铺：先加 ASN.1 编码助手、导出 tpm2_create_primary()、引入 persistent hierarchies、把 tpm_buf 读取改为可失败；然后接非对称 key 操作与 TPM2 支持，最后补文档。
      - label: 节奏
        text: v5（17 帖）今天凌晨刚发，v6 清晨就到；发出后十余分钟内四条回复跟进——安全子系统里少见的小时级往返。
      - label: 意义
        text: 「私钥不出 TPM」从加解密扩展到签名/验签场景——安全启动、远程证明、设备身份认证的拼图又齐一块。
    verdict: 安全框架的成熟信号：不是「加个算法」那么简单，而是把 ASN.1、TPM2 原语、错误处理整条链路先夯实，再接上层语义——这种从下往上的写法本身就值得学。
    link: "https://lore.kernel.org/linux-security-module/<20261128215621.2253928-1-jarkko@kernel.org>/"

  - type: divider
    label: "📰 media"
    kind: section

  - type: highlight
    title: "★ MTK vcodec 双 SoC 同推进：mt8196 解码 v10（14 帖）、MT8189 编解码 v13（10 帖）"
    meta: "〔11-28 15:48 / 17:50 北京〕· [PATCH v10 00/14] media: mediatek: vcodec: support video decoder in mt8196 · [PATCH v13 00/10] Enable video decoder & encoder for MT8189"
    points:
      - label: 定位
        text: 联发科两个平台同日推进：mt8196 的视频解码器支持到 v10；MT8189 解码 + 编码一起来，到 v13。
      - label: 意义
        text: vcodec 是 ARM 平台多媒体的主力路径——双 SoC、两位数版本号，说明 MTK 上游化是体系化推进而非单点尝试。
    relevance: "和你相关：做 ARM 平台视频编解码选型时，MTK vcodec 的上游覆盖度直接决定你能不能甩掉厂商私有栈。"
    link: "https://lore.kernel.org/linux-media/<20261128074800.3108429-1-kyrie.wu@mediatek.com>/"

  - type: highlight
    title: "★ ov7251 v2：软件复位等待、autosuspend、非连续 MIPI 时钟——sensor 电源与时钟三件套"
    meta: "〔11-29 04:41 北京〕· [PATCH v2 0/3] media: i2c: ov7251: software reset settle, autosuspend, and non-continuous clock"
    points:
      - label: 定位
        text: OV7251（全局快门 sensor）三处打磨：软件复位后先等稳定再做全局初始化、改用 pm_runtime_put_autosuspend()、支持非连续 MIPI 时钟模式。
      - label: 意义
        text: 复位时序、运行时电源管理、时钟模式——sensor 驱动最常见的三类坑，3 帖各占一个，都是小改动大效果。
    relevance: "和你相关：非连续 MIPI 时钟是低功耗场景的常见配置，这套写法（复位等待 + autosuspend）可直接对照到自己的 sensor 移植。"
    link: "https://lore.kernel.org/linux-media/<20261128-ov7251-strobe-ncont-v2-0-9428bbb6347e@gmail.com>/"

  - type: highlight
    title: "★ cedrus v2：分配失败正确返回 ENOMEM，capture payload 只报图像本身"
    meta: "〔11-29 01:36 北京〕· [PATCH v2 0/2] media: cedrus: allocation failure and capture payload fixes"
    points:
      - label: 定位
        text: 全志视频解码驱动 cedrus 的两处正确性修复：buffer 分配失败时按 -ENOMEM 失败、capture 队列的 payload 只计算图像本身。
      - label: 意义
        text: 错误码与 payload 语义是用户态能感知的接口契约——错了就是「偶尔崩溃」「多拷一份」这种玄学问题。
    relevance: "和你相关：v4l2 解码链路上，payload 语义的边界条件是用户态兼容性的常见雷区。"
    link: "https://lore.kernel.org/linux-media/<20261128-b4-cedrus-generic-fixes-v2-0-af8472be660b@gmail.com>/"

  - type: divider
    label: "📰 DRM / GPU"
    kind: section

  - type: highlight
    title: "★ panfrost v5：长作业改为恢复而非复位，17 帖顺带修 mapping 错误路径"
    meta: "〔11-29 01:27 北京〕· [PATCH v5 00/17] drm/panfrost: Resume long jobs instead of resetting, and mapping error path fixes"
    points:
      - label: 定位
        text: Mali GPU 开源驱动 panfrost：超长作业此前触发超时就被复位（整个 GPU 状态重置），v5 改为「恢复执行」——17 帖，外加一批 mapping 错误路径修复。
      - label: 意义
        text: 复位是粗暴但省事的策略，恢复才是对的做法：长计算（渲染大场景、GPGPU）不再被误杀，GPU 利用率和稳定性都受益。
    relevance: "和你相关：GPU 超时处理是显示/计算栈稳定性的核心策略——「复位 vs 恢复」的取舍在 ISP 超时处理上同样是经典问题。"
    link: "https://lore.kernel.org/dri-devel/<20261128-panfrost-long-jobs-v5-0-e7d62045a676@gmail.com>/"

  - type: highlight
    title: "★ drm/tyr 补 MMU 与 fault 处理：Rust 版 Mali 驱动铺地基"
    meta: "〔11-28 10:16 北京〕· [PATCH 0/9] drm/tyr: mmu and gpu fault handling · Collabora"
    points:
      - label: 定位
        text: tyr 是面向 CSF 架构 Mali GPU 的 Rust 新驱动（我们 8 月报道过它补 ioctl）。9 帖处理 MMU 与 GPU fault：请求 MMU/GPU 中断、上报 fault、禁用出错的地址空间、修正 cache flush 用法。
      - label: 意义
        text: fault 处理是 GPU 驱动从「能跑」到「能扛事」的分水岭——Rust 驱动在把 C 驱动几十年的容错路径一条条补齐。
    relevance: "和你相关：Rust for Linux 的驱动实践已从样板进入「补容错」阶段——想看 Rust 怎么做内核错误处理，这个系列是现成教材。"
    link: "https://lore.kernel.org/dri-devel/<20261127-tyr-mmu-irq-v1-0-2fcb9f9465cd@collabora.com>/"

  - type: highlight
    title: "★ tegra gem：修掉「mmap 任意物理内存」的安全洞"
    meta: "〔11-29 04:48 北京〕· [PATCH] drm/tegra: gem: Fix mmap of arbitrary physical memory"
    points:
      - label: 定位
        text: Tegra DRM 的 GEM mmap 路径允许映射任意物理内存——单帖修复。
      - label: 意义
        text: 显示/GPU 驱动的 mmap 边界是经典攻击面；这类「能映射不该映射的内存」的洞，修起来都是一行级别的边界检查，但前提是有人审到。
    relevance: "和你相关：凡是自己实现 mmap 的驱动（显存、ISP buffer），都该对照检查偏移与范围的校验。"
    link: "https://lore.kernel.org/linux-media/<20261128-tegra-drm-sec-fix-v1-1-81b9ef6d3185@gmail.com>/"

  - type: divider
    label: "📰 mm / 调度"
    kind: section

  - type: highlight
    title: "★ nodemask：nr_node_ids 切换到运行时确定，11 帖"
    meta: "〔11-28 07:01 北京〕· [PATCH 00/11] nodemask: switch to runtime nr_node_ids · NVIDIA"
    points:
      - label: 定位
        text: 节点掩码（nodemask）的上限节点数此前由编译期定死；11 帖改为运行时确定。
      - label: 意义
        text: NUMA 节点数的硬编码上限是大型服务器的长期痛点——运行时化让同一内核镜像适配从单板机到多路服务器的全部拓扑。
    relevance: "和你相关：嵌入式单节点感受不到，但「编译期定死 → 运行时自适应」是内核普适化的标准方向，写法值得对照。"
    link: "https://lore.kernel.org/linux-mm/<20261127230128.111933-1-ynorov@nvidia.com>/"

  - type: highlight
    title: "★ KHO/LUO 可观测性 v2：给内核在线更新装仪表"
    meta: "〔11-29 02:27 北京〕· [PATCH v2 0/7] kho, liveupdate: KHO/LUO observability"
    points:
      - label: 定位
        text: KHO（Kexec Handover）与 LUO（Live Update）是内核在线更新的两条线——7 帖补可观测性：过程状态、事件、度量。
      - label: 意义
        text: 在线更新此前是「黑盒操作」：成了没提示、败了难定位。可观测性是这类机制走向生产的前置条件。
    relevance: "和你相关：设备在线升级若要用上 KHO/LUO，这套仪表就是运维抓手。"
    link: "https://lore.kernel.org/linux-mm/<cover.1795857773.git.chris@chrisdown.name>/"

  - type: more
    title: "更多动态"
    items:
      - link: "https://lore.kernel.org/netdev/<20261128080700.3828378-1-kuniyu@google.com>/"
        text: "[PATCH v2 net 0/8] tcp: Misc fixes for tcp_v[46]_err() and tcp_v[46]_rcv()（TCP 错误路径杂项修复）"
        time: "11-28 16:07"
      - link: "https://lore.kernel.org/netdev/<790b9ea4-09d9-4a57-a393-cf10d58ed8cf@yahoo.com>/"
        text: "[PATCH net-next v15 00/15] net: dsa: realtek: rtl8365mb: add support for RTL8367S-VB（v15，交换芯片支持）"
        time: "11-28 07:55"
      - link: "https://lore.kernel.org/dri-devel/<20261127122236.4976-1-andrea.porta@suse.com>/"
        text: "[PATCH v4 00/28] dmaengine: bcm2835: add BCM2711 and BCM2712 40-bit DMA support（28 帖，树莓派 40 位 DMA）"
        time: "11-28 17:41"
      - link: "https://lore.kernel.org/linux-block/<179583577931.94675.15322542567681929533.b4-ty@b4>/"
        text: "[PATCH v13 00/13] Add support for storage element depopulation（13 帖，存储元件下线，v13 已获受理回执）"
        time: "11-28 11:16"
      - link: "https://lore.kernel.org/linux-media/<CADA=zONZo4RKz-0ZyFt31ibJAXy0=xSVb98zLua9RpL6-P4=rw@mail.gmail.com>/"
        text: "Re: [PATCH v5 3/7] media: i2c: add s5k5e8 image sensor driver（三星新 sensor，v5 评审进行中）"
        time: "11-29 03:39"
      - link: "https://lore.kernel.org/linux-mm/<20261128192202.93895-1-kmehltretter@gmail.com>/"
        text: "[PATCH 00/17] sched/mmcid: fixes for execve, mode switches and affinity（17 帖，调度器修复）"
        time: "11-29 03:22"

  - type: divider
    label: "📌 机制雷达：今天值得记住的 3 条"
    kind: primary
  - type: toc
    items:
      - label: 另类硬件的框架收编
        text: AVD 没给 stateless decoder 开任何特殊口子——按 rkvdec 模板实现标准 API，再另类的「单寄存器 + 协处理器」设计也被框架消化
      - label: 小时级的安全迭代
        text: trusted keys 同日 v5→v6、发帖十余分钟四条回复——安全子系统的评审密度上来后，收敛速度不比任何子系统慢
      - label: GPU 栈的双线并进
        text: panfrost 修长作业恢复（C 驱动稳态打磨）、tyr 补 MMU/fault（Rust 驱动铺地基）——同一 GPU 生态的新旧两代同日推进

  - type: divider
    label: "📖 本期概念速查"
    kind: primary
  - type: toc
    items:
      - label: AVD
        text: Apple Video Decoder，苹果自研视频解码器 IP；整颗 IP 只通过单个寄存器编程，指令段交给片内 CM3 协处理器执行
      - label: stateless decoder
        text: 无状态解码 API（V4L2 M2M）：每帧自带全部参数，硬件不保留解码上下文——驱动简单、容错好，是上游解码器的标准形态
      - label: trusted keys
        text: TPM 密封的内核密钥：私钥永不出 TPM 芯片；v6 在对称密钥之外加入非对称支持（签名/验签场景）
      - label: CM3 协处理器
        text: AVD 片内的 Cortex-M3 小核，接收驱动准备好的指令段代为编程解码硬件，完成后通知主处理器；接受未签名代码
      - label: fluster
        text: 视频解码器一致性测试套件：跑标准测试向量集，分数 = 通过向量/总向量（如 HEVC 145/147）

  - type: closing
    tagline: "如果对你有用，点个赞，或转给需要的朋友。"
    source: "数据来源：lore.kernel.org（全内核 13 列表）· 北京时间"
---
