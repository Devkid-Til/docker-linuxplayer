---
title: "DRM 最后一个 reset 钩子退役：83 帖全树迁移；容器成为内核对象（90 帖 RFC）"
date: "2026-11-06"
desc: "11-06 雷达：DRM 用 83 个补丁把 mode_config 的 reset 钩子从全树拆掉，reset 退役运动迎来终章；Google 的 cells RFC v3 用 90 个补丁把「容器」变成一个内核对象；相机侧 CAMSS 加 SM8350、DW HDMI QP 支持 10-bit YUV422/420。"
column: "daily"
tags: ["DRM", "media", "PCI", "mm", "net", "Rust"]
blocks:
  - type: hook
    text: >-
      两场「从接口层面动刀」的大手术同日送审：KMS 的 reset 退役运动打到最后一个目标——
      <strong>drm_mode_config 的 reset 钩子，83 个补丁波及全树驱动</strong>；Google 的
      <strong>cells RFC v3 用 90 个补丁</strong>把「容器」升格为内核直接管理的对象。
      相机/显示侧也有干货：CAMSS 迎来 SM8350，DW HDMI QP 学会 10-bit YUV422/420。

  - type: image
    src: "http://kernelplayer.oss-cn-beijing.aliyuncs.com/kernel-blog/2026-11-06/cover.png"
    alt: "封面 · 11月6日 · DRM reset 退役与 cells RFC"

  - type: divider
    label: "📊 板块活跃度"
    kind: section
  - type: image
    src: "http://kernelplayer.oss-cn-beijing.aliyuncs.com/kernel-blog/2026-11-06/board-heat.png"
    alt: "板块活跃度条形图 · 11-06 近 24h"
  - type: paragraph
    text: >-
      近 24h 各板块真实计数：net 662 · DRM 598 · mm 505 · PCI 483 · fs 313 · media 229 ·
      rt 141 · LSM 113 · Rust 54 · block 35 · arch 18 · virtio 0（合计 3151）。
      net 与 DRM 双榜首；<strong>PCI 483 异常偏高</strong>——NVIDIA 的 dma-buf 映射类型与
      P2PDMA ATS 两个系列同时投到 PCI 列表；fs 313 由 cells RFC 撑起（它同时投了 fsdevel 与 mm）；
      rt 141 则来自 deadline 系列的持续评审。

  - type: divider
    label: "🎬 今日导读"
    kind: primary
  - type: toc
    items:
      - label: 头条
        text: DRM reset 终章——83 帖把 mode_config.reset 从全树拆掉
      - label: 头条
        text: cells RFC v3——90 帖让容器成为内核的一等对象
      - label: 板块
        text: DW HDMI QP 10-bit YUV、CAMSS SM8350、VD55G1 修正、dw-rockchip PCIe 挂起
      - label: 机制
        text: reset 钩子清零战役、容器对象化的安全边界、VRR 限速 UAPI
      - label: 速查
        text: mode_config reset、drm_mode_config_create_initial_state、cells、dma-buf 映射类型、VRR limiter

  - type: divider
    label: "💡 今日头条"
    kind: primary

  - type: headline
    title: "reset 退役运动终章：83 帖把 drm_mode_config 的 reset 钩子从全树拆掉"
    meta: "〔11-05 23:35 北京〕· [PATCH RESEND 83/83] drm/xlnx: Switch to drm_mode_config_create_initial_state（系列 83 帖末帖）· kernel.org"
    points:
      - label: 脉络
        text: 这是本专栏跟过的 reset 退役三部曲的最后一章：plane、CRTC、connector 的 reset 钩子此前已陆续迁到 atomic_create_state（10-31 的 37 帖是 connector 收官）。这一版 83 帖对准最后一块硬骨头——<code>drm_mode_config</code> 级别的 reset。
      - label: 方案
        text: 全树驱动（从 adp、amdgpu、appletbdrm、komeda 到 xlnx、xen、vmwgfx、vkms、virtio、verisilicon）逐个把 mode_config 的 reset 换成 <code>drm_mode_config_create_initial_state</code>——同样是「创建初始状态」语义：无副作用、可返回错误。
      - label: 为什么
        text: reset 钩子的原罪有二：不能返回错误（初始状态分配失败无处上报）、以及「创建初始状态」与「复位硬件」一身二任。换成显式创建后，错误路径第一次能写对——这是机制清理，不是改名游戏。
      - label: 规模
        text: 83 个补丁全部是机械迁移 + 少量手工调整；RESEND 标记说明它是重发版。波及全树意味着合入窗口一到就会横扫 drm-misc-next。
    verdict: reset 钩子从 KMS 的对象层到配置层被彻底清零——内核里又一个「不能失败的初始化」走进历史。
    link: "https://lore.kernel.org/dri-devel/<20261105-drm-no-more-config-reset-v1-83-1f58d1e33380@kernel.org>/"

  - type: headline
    title: "cells RFC v3：90 帖让「容器」成为内核直接管理的对象"
    meta: "〔11-05 22:57 北京〕· [PATCH RFC v3 00/90] cells: a container as one kernel object · toxicpanda"
    points:
      - label: 现状
        text: 今天的「容器」对内核来说是一堆松散机制的拼装：namespace、cgroup、pidfd、credentials 各自为政，没有统一对象能代表「一个容器」。这带来安全边界模糊——比如 ptrace、setns、TUN 的 uid/gid 语义都要靠零散规则兜。
      - label: 方案
        text: 90 帖定义一个真正的内核对象 <code>cell</code>：新增系统调用（arch 层接线、id 区间预留）、<code>cell_info()</code>、<code>CONFIG_CELLS</code>；cell 拥有自己的 user namespace；pidfd_configure 可在创建时设定 credentials 与起始 cgroup；拒绝 setns() 进入 cell 的 user namespace；ptrace 对「胚胎期」进程设防；cell 的 init 退出即终止整个 cell；TUN 跨 cell 的 uid/gid 要显式处理；最后是 selftests 与 MAINTAINERS。
      - label: 为什么
        text: 把容器对象化后，「什么属于这个容器、谁能碰它」有了单一答案。安全侧收益最直接：setns/ptrace/设备访问的检查从「多处拼凑」收敛为「对象级判定」。
      - label: 信号
        text: 90 帖 RFC、单日 91 条讨论——版本号 v3 说明方向在评审中活了下来；但系统调用与对象模型属于最重的内核变更，距离合入还有长路。
    verdict: 容器从「约定俗成的机制组合」走向「有身份证的内核对象」——这是命名空间时代之后最大的一次容器模型升级。
    link: "https://lore.kernel.org/linux-fsdevel/<20261105-b4-cells-v3-0-bc9095937a84@toxicpanda.com>/"

  - type: divider
    label: "📰 media / DRM"
    kind: section

  - type: highlight
    title: "★ DW HDMI QP 支持 10-bit YUV422 与 8/10-bit YUV420，v6"
    meta: "〔11-05 09:01 北京〕· [PATCH v6 00/15] Support 10-bit YUV422 and 8/10-bit YUV420 color format on DW HDMI QP"
    points:
      - label: 定位
        text: Synopsys DesignWare HDMI QP 控制器此前只认 8-bit RGB/YUV444 等基础格式；15 帖补上 10-bit YUV422 与 8/10-bit YUV420——HDR 与视频播放场景的常用色度格式。
      - label: 意义
        text: 色彩格式支持直接决定「能不能以正确格式输出视频内容」；420 更是影视内容的主流采样。
    relevance: "和你相关：RK3588 的 HDMI TX 走的是 DW HDMI QP 生态，这个系列的格式链路（DRM 四cc → 控制器打包）是调色彩问题时的上游参照。"
    link: "https://lore.kernel.org/dri-devel/<20261105-dw-hdmi-qp-yuv-v6-0-1bb63ef5766e@collabora.com>/"

  - type: highlight
    title: "★ CAMSS 加 SM8350：又一代高通平台相机子系统上游化"
    meta: "〔11-05 07:45 北京〕· [PATCH 0/4] media: qcom: camss: Add SM8350 CAMSS support"
    points:
      - label: 定位
        text: SM8350（骁龙 888）的相机子系统接入 CAMSS——CSID、VFE 拓扑与 DT 节点。4 帖的轻量系列，属于「架构就绪后逐平台填表」的节奏。
      - label: 意义
        text: CAMSS 的多平台覆盖越全，老的骁龙设备就越容易跑上游相机栈。
    relevance: "和你相关：CAMSS 新平台接入的补丁模式（DT 拓扑 + 资源表）是移植时的模板。"
    link: "https://lore.kernel.org/linux-media/<20261104234533.3044265-1-vz@kernel.org>/"

  - type: highlight
    title: "★ VRR Target Rate Limiter UAPI v2：把「刷新率限制」做成 KMS 属性"
    meta: "〔11-05 23:52 北京〕· [PATCH v2 00/27] VRR Target Rate Limiter KMS uAPI and Implementation"
    points:
      - label: 定位
        text: 可变刷新率（VRR）面板的自适应同步在省电场景下需要限速——27 帖给 KMS 加 VRR 目标刷新率上下限的 UAPI 属性，并带完整 DRM tests（vrr_display_{min,max}）。
      - label: 意义
        text: VRR 从「全速自适应」走向「可约束」——用户态可按功耗/画面需求设定刷新率区间，这是笔记本省电与游戏体验的交叉点。
    relevance: "和你相关：面板/桥接驱动做 VRR 支持时，这套 UAPI 属性（含测试）就是上游要对接的目标形态。"
    link: "https://lore.kernel.org/dri-devel/<20261105-vrr-limiter-uapi-v2-0-55f4215be2c2@collabora.com>/"

  - type: divider
    label: "📰 PCI / net / Rust"
    kind: section

  - type: highlight
    title: "★ dw-rockchip PCIe 系统挂起 v8：RK3588 的 S2RAM 补最后一块"
    meta: "〔11-05 07:49 北京〕· [PATCH v8 0/9] PCI: dw-rockchip: add system suspend support"
    points:
      - label: 定位
        text: Rockchip DesignWare PCIe 控制器此前不支持系统级挂起（suspend-to-RAM）——整机休眠时 PCIe 链路处理缺失。9 帖补上挂起/恢复路径。
      - label: 意义
        text: v8 说明这条链路已被反复打磨；对 RK3588 笔记本/工控盒子，S3 休眠是刚需。
    relevance: "和你相关：RK 平台做低功耗时，PCIe（NVMe/网卡）的挂起恢复是最容易漏的一环——这系列的恢复顺序可直接对照。"
    link: "https://lore.kernel.org/linux-pci/<20261105-rockchip-pcie-system-suspend-v8-0-0434b4f373bc@collabora.com>/"

  - type: highlight
    title: "★ NVIDIA 重提 dma-buf 映射类型 v2：共享缓冲区该不该允许 CPU 偷看"
    meta: "〔11-05 14:41 北京〕· [PATCH v2 00/23] DMA-buf mapping types"
    points:
      - label: 定位
        text: dma-buf 导出者应能声明缓冲区的映射类型（如「仅设备可访问」）；23 帖给导出/导入两侧加上这套契约，防止不该映射到 CPU 的缓冲区被 mmap。
      - label: 意义
        text: 机密计算与受保护内容（DRM 的 protected content、相机安全通路）都要求「这块 buffer CPU 不可见」——映射类型是把该语义正规化的前一步。
    relevance: "和你相关：camera 的 secure buffer 通路正需要这种「设备可读、CPU 不可映射」的契约。"
    link: "https://lore.kernel.org/linux-media/<20261105-dma_mapping_type_v4-v2-0-78b8dc9ae80a@nvidia.com>/"

  - type: more
    title: "更多动态"
    items:
      - link: "https://lore.kernel.org/linux-rt-devel/<20261105020104.2507083-1-dwmw2@infradead.org>/"
        text: "[PATCH v2 00/20] KVM: Use atomic SRCU for gfn-to-pfn cache, reinstate guest mode for x86 nesting"
        time: "11-05 10:01"
      - link: "https://lore.kernel.org/linux-pci/<20261105-device-trust-core-v1-0-1e536825b4eb@nvidia.com>/"
        text: "[PATCH 00/17] driver core: Authorize device trust before driver binding——设备信任进驱动绑定流程"
        time: "11-05 19:42"
      - link: "https://lore.kernel.org/linux-security-module/<20261105005311.804098-1-jarkko@kernel.org>/"
        text: "[RFC PATCH v3 00/11] KEYS: Sanitize the garbage collector"
        time: "11-05 08:53"
      - link: "https://lore.kernel.org/linux-mm/<cover.1793850539.git.zhengqi.arch@bytedance.com>/"
        text: "[PATCH v2 0/4] mm: hugetlb: fix CMA-related issues"
        time: "11-05 12:08"
      - link: "https://lore.kernel.org/linux-mm/<20261105043403.3326445-1-anshuman.khandual@arm.com>/"
        text: "[PATCH V4 0/4] arm64/mm: Convert pgtable READ_ONCE() as pxdp_get()"
        time: "11-05 12:34"
      - link: "https://lore.kernel.org/netdev/<20261105131549.547554-1-bharat@chelsio.com>/"
        text: "[PATCH net-next v5 REPOST 00/12] cxgb4: Add T7 adapter support"
        time: "11-05 11:44"
      - link: "https://lore.kernel.org/rust-for-linux/<20261105-b4-rust-pci-edu-driver-v4-0-20ef027bb707@mailbox.org>/"
        text: "[PATCH v4 0/7] samples: rust: add an EDU PCI driver sample (MMIO + IRQ + DMA)"
        time: "11-05 07:05"
      - link: "https://lore.kernel.org/netdev/<20261105031442.4164960-1-kyle.switch@motor-comm.com>/"
        text: "[PATCH net-next v17 0/5] net: dsa: motorcomm: add support yt922x driver"
        time: "11-05 11:14"

  - type: divider
    label: "📌 机制雷达：今天值得记住的 3 条跨域改动"
    kind: primary
  - type: toc
    items:
      - label: 「不能失败的初始化」清零工程收官
        text: plane/CRTC/connector 之后，mode_config 的 reset 也被 83 帖拆平——KMS 的初始化路径从此只剩「可失败的显式创建」一种语义
      - label: 容器对象化
        text: cells 把 setns/ptrace/TUN/cgroup 的零散规则收敛到一个内核对象——安全边界的检查点从「多处」变「一处」，这是命名空间之后的容器模型重构
      - label: 共享缓冲区的访问契约
        text: dma-buf 映射类型让「CPU 不可见」成为导出者可声明的属性——secure buffer 与 CoCo 场景的共同前置

  - type: divider
    label: "📖 本期概念速查"
    kind: primary
  - type: toc
    items:
      - label: drm_mode_config reset
        text: KMS 配置层的初始化/复位钩子；本系列把它换成 drm_mode_config_create_initial_state（显式创建、可失败），并从全树驱动中删除
      - label: cells
        text: 本 RFC 提出的内核对象：一个容器 = 一个 cell，拥有 user namespace，支持 cell_info()、pidfd_configure 时设定凭据/cgroup，安全检查以对象为单位
      - label: 10-bit YUV422 / YUV420
        text: 视频常用的色度采样格式；10-bit 对应 HDR 内容，420 是影视主流采样——HDMI 输出链路必须逐格式支持
      - label: dma-buf 映射类型
        text: 导出者声明的缓冲区可映射性契约（如仅设备访问、禁止 CPU 映射）——受保护内容与 CoCo 设备的共同需求
      - label: VRR target rate limiter
        text: 可变刷新率的目标速率上下限属性；让用户态约束面板刷新率区间，平衡功耗与流畅度

  - type: closing
    tagline: "如果对你有用，点个赞，或转给需要的朋友。"
    source: "数据来源：lore.kernel.org（全内核 13 列表）· 北京时间"
---
