---
title: "帧间隔监控升格进 v4l2-core；Mstar HDMI 接收器 v7——相机链路进入「可观测」时代"
date: "2026-11-22"
desc: "11-22 雷达：Frame Interval Monitor 从 imx staging 升格为 v4l2-core 公共助手（同日三版迭代），相机帧的健康监控进核心框架；Mstar MST3367 HDMI 接收器到 v7；rootns 的 25 帖 RFC 给进程闭包一个文件描述符边界。"
column: "daily"
tags: ["media", "mm", "net", "DRM", "PCI", "Rust"]
blocks:
  - type: hook
    text: >-
      今天是「可观测性」日：一边是把相机帧的健康监控（<strong>帧间隔监控 FIM</strong>）
      从 imx staging 升格成 v4l2-core 的公共助手——以后任何 sensor/ISP 都能用统一的
      帧时序检测；另一边是 <strong>Mstar MST3367 HDMI 接收器</strong>走到 v7。
      再往里，rootns 的 25 帖 RFC 给进程闭包定义了新的边界语义。

  - type: image
    src: "http://kernelplayer.oss-cn-beijing.aliyuncs.com/kernel-blog/2026-11-22/cover.png"
    alt: "封面 · 11月22日 · FIM 进 v4l2-core"

  - type: divider
    label: "📊 板块活跃度"
    kind: section
  - type: image
    src: "http://kernelplayer.oss-cn-beijing.aliyuncs.com/kernel-blog/2026-11-22/board-heat.png"
    alt: "板块活跃度条形图 · 11-22 近 24h"
  - type: paragraph
    text: >-
      近 24h 各板块真实计数：net 330 · mm 186 · media 147 · DRM 116 · PCI 35 · fs 26；
      Rust/LSM/block/arch/rt/virtio 窗口内无新帖（周日）。net 仍是榜首，但
      <strong>media 147 里有今天最有相机价值的一条</strong>——FIM 升格进 v4l2-core。

  - type: divider
    label: "🎬 今日导读"
    kind: primary
  - type: toc
    items:
      - label: 头条
        text: FIM 升格——帧间隔监控从 imx staging 变 v4l2-core 公共助手
      - label: 头条
        text: Mstar MST3367 HDMI 接收器 v7——又一颗接收芯片进上游
      - label: 板块
        text: os05b10 v6、atomisp 保留 capture graph、mira016、DW9800K vddio
      - label: 机制
        text: 帧监控的核心化意义、rootns 的进程边界语义
      - label: 速查
        text: FIM、MST3367、capture graph、vdec clock、rootns

  - type: divider
    label: "💡 今日头条"
    kind: primary

  - type: headline
    title: "FIM 升格 v4l2-core：相机帧间隔监控从私有实现变公共助手，同日三版"
    meta: "〔11-22 02:41 北京〕· [PATCH v4 0/2] media: imx: staging cleanup and FIM export to v4l2-core"
    points:
      - label: 现状
        text: 相机的帧间隔监控（Frame Interval Monitor）此前只在 imx 驱动里有实现——检测每一帧的间隔是否稳定、有没有丢帧/卡帧，是评估相机链路健康的关键能力，但没有统一的 V4L2 接口。
      - label: 方案
        text: 2 帖：先清理 imx staging 的遗留 video node 控制与格式处理，再把 FIM helper 导出到 v4l2-core，变成任何驱动都能调用的公共基础设施。
      - label: 节奏
        text: 同一天 v2、v3、v4 连发（17:03 → 18:01 → 18:41 UTC+8）——评审往返的密度说明这个方向被高度认可，细节在快速收敛。
      - label: 意义
        text: 相机管线的「帧流监控」从私有特性变成框架能力：以后 sensor/ISP/桥驱动都能复用同一套 FIM，不用再各自实现一遍。
    relevance: "和你相关：做相机稳定性时，帧间隔抖动是最常见的表象——FIM 进 core 后，你的链路也能直接用它做帧健康度量，不用再自建计时逻辑。"
    link: "https://lore.kernel.org/linux-media/<20261121184033.429680-1-shijiaqi_develop@163.com>/"

  - type: headline
    title: "Mstar MST3367 HDMI 接收器到 v7：又一颗接收芯片走上游"
    meta: "〔11-21 11:56 北京〕· [PATCH v7 0/12] media: Add subdevice driver for the Mstar MST3367 HDMI receiver"
    points:
      - label: 定位
        text: Mstar MST3367 是常见的 HDMI 接收芯片——把 HDMI 信号变成 MIPI CSI-2，常用于视频采集卡、工业转换盒。上游此前没有它的驱动。
      - label: 方案
        text: 12 帖为它立 subdevice 驱动（V4L2 的标准形态），对接 CSI-2 链路的格式协商与链路配置。
      - label: 数字
        text: v7——与 Kaanapali v25、OPE v14 一样属于「磨了很久」梯队；接收芯片这类设备因格式与热插拔的边角多，评审通常要好几轮。
      - label: 意义
        text: 视频采集卡的上游化再下一城——以后带这颗芯片的采集设备可以跑上游驱动，不再背厂商 SDK。
    relevance: "和你相关：做 HDMI→MIPI 转换的采集方案时，这颗芯片的上游驱动是现成的对接样板。"
    link: "https://lore.kernel.org/linux-media/<20261121035523.26764-12-matthew.laux@gmail.com>/"

  - type: divider
    label: "📰 media"
    kind: section

  - type: highlight
    title: "★ os05b10 到 v6：修横向消隐计算，并重构成新特性"
    meta: "〔11-21 15:01 北京〕· [PATCH v6 00/15] media: i2c: os05b10: Refactor driver and Add new features"
    points:
      - label: 定位
        text: OV/OMNIVISION 的 os05b10 sensor 驱动，v6 修横向消隐（horizontal blanking）计算错误——blanking 算错直接影响帧率和有效像素。
      - label: 意义
        text: 15 帖的系列里含消隐公式修正——消隐是 sensor 时序的「隐性参数」，错了的症状是帧率不对或边缘条纹。
    relevance: "和你相关：sensor 移植时，blanking/timing 参数的错误是「帧率对不上」的头号嫌疑人——这系列的修法是对照。"
    link: "https://lore.kernel.org/linux-media/<20261121070107.1768-1-tarang.raval@siliconsignals.io>/"

  - type: highlight
    title: "★ atomisp：lens 重新绑定时保留 capture graph，v11"
    meta: "〔11-21 21:33 北京〕· [PATCH v11 14/14] media: atomisp: Preserve the capture graph when a lens rebinds"
    points:
      - label: 定位
        text: atomisp（Intel IPU）在 lens 重新绑定时，capture graph 不能丢——否则已建立的捕获管线就塌了。
      - label: 意义
        text: 子设备与媒体图（media graph）的生命周期管理是复杂相机栈的稳定性基石；v11 说明这条链路在持续加固。
    relevance: "和你相关：sensor/对焦器热插拔或重新绑定的场景，媒体图的保留策略是稳定性关键。"
    link: "https://lore.kernel.org/linux-media/<e19d87138eaf283350f85ace17ee9ee4563e9423.1795267528.git.mauriziocasciano7@gmail.com>/"

  - type: highlight
    title: "★ mira016 修默认格式的模拟增益范围"
    meta: "〔11-22 03:50 北京〕· [PATCH] media: i2c: mira016: Fix analogue gain range for the default format"
    points:
      - label: 做法
        text: 默认格式下的模拟增益范围被修成正确值——增益范围错会导致曝光控制越界。
      - label: 意义
        text: 上周刚随 7.5 pull 进主干的全局快门 sensor（Mira016），上市就有细节修正，说明维护节奏跟得上。
    relevance: "和你相关：全局快门 sensor 选型时，这个修正意味着上游路径可用。"
    link: "https://lore.kernel.org/linux-media/<20261121195010.820752-1-devnexen@gmail.com>/"

  - type: highlight
    title: "★ Surface Pro 11 OLED：DW9800K 的可选 vddio 已实测"
    meta: "〔11-22 06:21 北京〕· Surface Pro 11 OLED: tested optional vddio for DW9800K"
    points:
      - label: 定位
        text: DW9800K 是红外补光/对焦相关的器件；本帖是 Surface Pro 11 OLED 上的实机测试——把 vddio 做成可选电源并验证。
      - label: 意义
        text: x86 相机链路的电源管理又补一例实机数据；与 VD55G0 的 int3472 映射同属「电源时序」主题。
    relevance: "和你相关：红外链路的供电形态按平台变化，可选 vddio 是一种可移植的模式。"
    link: "https://lore.kernel.org/linux-media/<CA+7HbhKKt9thtbS0AR2Gi_Asm5X3pT51xEknuHreyHO2RuWuwQ@mail.gmail.com>/"

  - type: divider
    label: "📰 net / mm"
    kind: section

  - type: highlight
    title: "★ ice 支持到 256 个 VF 队列，v7"
    meta: "〔11-22 07:02 北京〕· [PATCH net-next v7 15/15] ice: support up to 256 VF queues"
    points:
      - label: 定位
        text: Intel ice（800 系列网卡）的 VF（虚拟功能）队列上限从之前水平扩到 256——更大的虚拟化切片能力。
      - label: 意义
        text: v7 的 15 帖是网络虚拟化的容量工程：SR-IOV 在多租户/云主机下的密度上限再抬一层。
    relevance: "和你相关：虚拟化网卡规划时，VF 队列数直接影响可切片粒度。"
    link: "https://lore.kernel.org/netdev/<20261121230123.316391-16-przemyslaw.kitszel@intel.com>/"

  - type: highlight
    title: "★ rootns v5：fd-bound process closures——给进程闭包一个文件描述符边界"
    meta: "〔11-21 08:09 北京〕· [RFC PATCH v5 00/25] rootns: fd-bound process closures"
    points:
      - label: 定位
        text: rootns 是一个 RFC 概念：进程的生命周期与一个文件描述符绑定——fd 关闭，闭包（closure）就结束。25 帖，第五版。
      - label: 意义
        text: 这是给「进程组的生命周期管理」提供一个新的内核原语——对容器、沙箱、会话管理都可能有意义；RFC 阶段，29 条讨论说明概念在被认真对待。
    relevance: "和你相关：进程边界的语义若被正式化，嵌入式上的服务分组与管理会有新工具。"
    link: "https://lore.kernel.org/linux-mm/<20261121000844.1863324-1-jarkko@kernel.org>/"

  - type: more
    title: "更多动态"
    items:
      - link: "https://lore.kernel.org/linux-media/<11b23bbdd9b1e2e351978ed87ed87bfbb7a00076.1795279680.git.daniel@makrotopia.org>/"
        text: "[PATCH v6 5/5] arm64: dts: rockchip: rk356x: Clock the vdec at 400 MHz——RK356x 视频解码器定频"
        time: "11-22 00:57"
      - link: "https://lore.kernel.org/linux-media/<20261121182040.18514-1-25031212351@stu.xidian.edu.cn>/"
        text: "[PATCH] media: dib7000p: fall back to 8 MHz for an invalid channel bandwidth"
        time: "11-22 02:20"

  - type: divider
    label: "📌 机制雷达：今天值得记住的 3 条"
    kind: primary
  - type: toc
    items:
      - label: 相机可观测性进入框架层
        text: FIM 进 v4l2-core——「帧流健不健康」从私有特性变成框架能力，sensor/ISP/桥驱动可以复用同一套度量
      - label: 接收芯片的上游化节奏
        text: Mstar HDMI 接收器到 v7——视频采集链路的「最后一跳」硬件也在走上游，与老 GPU/老平台同节奏
      - label: 进程边界的语义化
        text: rootns 把「进程的结束」绑定到 fd 上——内核在继续给「什么定义一个实体的生命周期」提供新原语

  - type: divider
    label: "📖 本期概念速查"
    kind: primary
  - type: toc
    items:
      - label: FIM（帧间隔监控）
        text: 检测每一帧到达间隔是否稳定的监控器；升格后成为 v4l2-core 公共 helper，任何驱动都能用
      - label: capture graph
        text: 相机子系统里表示「捕获管线节点与连接」的媒体图；lens 重新绑定不能丢它，否则管线塌掉
      - label: subdevice
        text: V4L2 里的「组件驱动」形态（sensor、桥、接收芯片等），统一走 subdev ops 生命周期
      - label: vdec clock
        text: 视频解码器的工作频率；定频错误的后果是解码性能不稳或功耗异常
      - label: rootns / fd-bound closure
        text: 把进程闭包的生命周期与一个文件描述符绑定的 RFC 概念——fd 关，进程群散

  - type: closing
    tagline: "如果对你有用，点个赞，或转给需要的朋友。"
    source: "数据来源：lore.kernel.org（全内核 13 列表）· 北京时间"
---
