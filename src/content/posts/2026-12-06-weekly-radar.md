---
title: "内核周报：驱动核心双改——绑定前先信任、覆盖默认关闭；runfd v10 把命名空间构建收进 fd"
date: "2026-12-06"
desc: "驱动信任 v5 + 默认禁覆盖；runfd v10；7.4-rc6 收尾与 7.5 pull；34 个重点系列三镜像反查。"
column: "weekly"
tags: ["PCI/总线", "架构动向", "内存管理", "进程调度"]
blocks:
  - type: hook
    text: >-
      本周两条主线。一是 <strong>驱动核心开始立规矩</strong>：设备绑定前先过信任授权（33 帖的 device trust v5），
      同时把「驱动覆盖」默认关掉（11 帖）。二是 <strong>runfd 冲到 v10</strong>：命名空间先构建、进程后启动，
      发布当天到次日凌晨收到多封评审回复。背景板是 7.4-rc6 的修复收尾与 7.5 合并窗口的 pull 前奏。

  - type: image
    src: "http://kernelplayer.oss-cn-beijing.aliyuncs.com/kernel-blog/2026-12-06/cover-week.png"
    alt: "封面 · 12月06日 · 每周全局雷达"

  - type: divider
    label: "📌 本周导读"
    kind: primary
  - type: toc
    items:
      - label: "窗口"
        text: "11-30（周一）~ 12-06（周日）· 板块热度 7 天累计；补丁窗口 T168h，高频列表按最近 400 条截断（net/lkml 实际覆盖 12-05 当天）"
      - label: "头条"
        text: "驱动核心双改：device trust v5 + 默认禁止驱动覆盖；runfd v10 命名空间 fd 化"
      - label: "最活跃"
        text: "net 4875 · mm 3200（反超 DRM）· DRM 2727；合计 17065，较上周增约 16%"
      - label: "趋势"
        text: "绑定策略上移、命名空间对象化、BPF 深入块层与安全钩子、Rust 抽象逐个补齐"

  - type: divider
    label: "💡 本周头条"
    kind: primary

  - type: headline
    title: "驱动核心一周双改：设备绑定前先过信任关，驱动覆盖默认关闭"
    meta: "〔12-05 04:34 北京〕· [PATCH v5 00/33] driver core: Authorize device trust before driver binding（Greg KH 回帖）"
    points:
      - label: "现状"
        text: "设备被发现后，总线与驱动直接进入 probe；「这个设备可不可信」的判定分散在 IOMMU、安全启动与各总线自己的检查里。"
      - label: "痛点"
        text: "热插拔外设可以在驱动配置 DMA 之前进入系统，缺少一个与总线无关的统一关卡；信任策略也无法按整机统一配置。"
      - label: "方案"
        text: "device trust v5 用 33 帖把「绑定前授权」做成 driver core 能力：内核参数 device_trust.default 决定初始策略（bus / blocked / adversarial / unrestricted），授权前不绑定驱动；系列明确不改 ATS、也不替换发现阶段已选好的 IOMMU 域。"
      - label: "为什么"
        text: "信任是横切关注点，应该上移到 driver core，而不是每条总线各写一套；同时把策略与具体 IOMMU/ATS 决策解耦，避免框架越权。"
      - label: "效益"
        text: "设备 DMA 之前多了一道统一门槛，企业/云可以按整机策略收紧；驱动开发者只需面对一套授权语义。"
      - label: "下一步"
        text: "v5 已获 Greg KH 回帖；同周还有 [PATCH v3 00/11] driver core: Disable driver overriding by default，把「驱动覆盖」从默认行为改为需显式开启。两条合起来看，driver core 正在收紧绑定规则。"
    verdict: "不是单个驱动的修补，而是驱动模型的两条政策线同时上移——这类系列往往决定未来几年驱动的默认行为。"
    link: "https://lore.kernel.org/linux-pci/<2026120528-unsigned-carnage-fa75@gregkh>/"

  - type: headline
    title: "runfd v10：容器先把命名空间搭好，再启动第一个进程"
    meta: "〔12-05 11:26 北京〕· [RFC PATCH v10 00/28] runfd: Staged namespace execution · Jarkko Sakkinen"
    points:
      - label: "现状"
        text: "容器运行时（runc、bubblewrap、systemd-nspawn 等）建隔离环境时，先让一个短命 helper 进程进入新命名空间后用管道停住，父进程再经 /proc/<pid> 写 uid/gid 映射、复制挂载表、pivot_root。"
      - label: "痛点"
        text: "这些原语是为「从进程内部逐步调用」设计的；多线程运行时（如 Go 写的 runc）只能塞 C trampoline 绕过。构建期的环境是半成品，既难度量，也扩大攻击面。"
      - label: "方案"
        text: "v10 反转顺序：runfd() 返回匿名 inode 控制 fd，一次性分配 user/mount/PID/UTS/IPC/net/cgroup 等命名空间，挂载命名空间初始为空；构建期用 NS_SET_IDMAP、FSCONFIG_SET_RUN、move_mount(MOVE_MOUNT_T_MNTNS/CLONE) 配置；最后 clone3(CLONE_INTO_RUN) 才启动 PID 1。"
      - label: "为什么"
        text: "不另造一套命名空间 API，复用已经 fd 化的 fsconfig/move_mount/clone3/waitid；构建期命名空间里没有任何任务，多线程运行时无需 helper；LSM/AppArmor/Landlock/BPF LSM 在分配、共享、进入、发信号四个点都有钩子。"
      - label: "效益"
        text: "运行时可以用自身线程组搭容器；环境搭好即可测量；run fd 可经 SCM_RIGHTS 委托给特权 helper 只做 idmap。v10 已收敛到 1 个新系统调用、约 85 个文件 2446 行。"
      - label: "下一步"
        text: "仍是 RFC；12-05 发布后到 12-06 凌晨，去重后至少 5 封评审回复，作者还在精简 LSM 钩子面积。"
    verdict: "「先搭环境、再启动进程」的方向已经清晰，v10 的争点集中在 LSM 钩子面积与生命周期细节——值得继续跟。"
    link: "https://lore.kernel.org/linux-mm/<20261205032633.1702772-1-jarkko@kernel.org>/"

  - type: divider
    label: "📊 板块热度"
    kind: section
  - type: image
    src: "http://kernelplayer.oss-cn-beijing.aliyuncs.com/kernel-blog/2026-12-06/board-heat-week.png"
    alt: "板块热度条形图 · 本周（11-30~12-06）累计"
  - type: paragraph
    text: >-
      本周 7 天累计（11-30~12-06）：net 4875 · mm 3200 · DRM 2727 · fs 1425 · media 1267 ·
      PCI 970 · Rust 644 · block 604 · rt 524 · arch 415 · LSM 414 · virtio 0，合计 17065，较上周 14760 增约 16%。
      net 仍以 28.6% 居首；mm 反超 DRM 升到第二（3200 对 2727，较上周 +51%）；rt +96%、block +59%、fs +47%
      是增幅最大的板块，LSM 回落 28%。virtio-dev 连续两周 0 条。口径说明：热度来自每日 24h 落盘累加；
      补丁窗口按 T168h 抓取、每列表最多 400 条，高频列表实际覆盖不足 7 天（net/lkml 覆盖 12-05 单日，
      DRM/mm 覆盖 12-04 起，media/PCI/fs 覆盖 12-03 起，LSM/arch 全周）。

  - type: divider
    label: "📰 media 视频采集"
    kind: section

  - type: highlight
    title: "★ 相机 UAPI 补上 20/24/28-bit Bayer：高位深 raw 终于有正式格式号"
    meta: "〔12-05 22:46 北京〕· [PATCH v3 0/3] media: uapi: videodev2: Add 20-, 24- and 28-bit bayer pixel formats"
    points:
      - label: "定位"
        text: "V4L2 UAPI 的像素格式编号层：现有标准 Bayer 到 8/10/12/14/16-bit 为止，20/24/28-bit 的高位深 raw 只能用私有格式。"
      - label: "做法"
        text: "v3 三封新增 SBGGR20/24/28 等格式号、v4l2-common 与 ioctl 支持，并配 pixfmt-srggb20/24/28 三份文档；先独立发 UAPI，驱动侧随后跟进。"
      - label: "效益或下一步"
        text: "高位深 sensor 可走标准管线、v4l2-ctl 等工具能识别；为 Renesas R-Car 等采集管线铺路。"
    relevance: "sensor→CSI→ISP 链路里，pixel format 与 media bus format 必须成对；这类 UAPI 扩展是驱动支持的前置条件。"
    link: "https://lore.kernel.org/linux-media/<20261205-v4l2-add-raw-pix-v3-0-675e105dda32@ragnatech.se>/"

  - type: toc
    items:
      - label: "Fault-Tolerant V4L2 v2"
        text: "16 帖的容错 V4L2 RFC 继续评审（12-04 有新回复）· <a href=\"https://lore.kernel.org/linux-media/<13f3e977-ebcf-4713-991d-a1eb09c8ce75@kernel.org>/\">原文</a>"
      - label: "os05e10 v2"
        text: "新增 OS05E10 sensor 驱动（v2，驱动 + DT bindings 两封）· <a href=\"https://lore.kernel.org/linux-media/<20261204132832.130979-1-bhavin.sharma@siliconsignals.io>/\">原文</a>"
      - label: "iris 10-bit"
        text: "高通 iris 梳理 HFI Gen1 的 10-bit 支持（5 帖）"
      - label: "STM32 DCMIPP ISP"
        text: "ISP 参数与统计设备进 UAPI/subdev（v2，11 帖）：从「只出图」到「可调参、可出统计」"
      - label: "uvcvideo 7.5 pull"
        text: "uvcvideo 变更已向 7.5 发出 pull 请求 · <a href=\"https://lore.kernel.org/linux-media/<f0a07003-9ced-4385-8184-1d8d3d5dcb6e@oss.qualcomm.com>/\">原文</a>"

  - type: divider
    label: "📰 DRM 显示与 GPU"
    kind: section

  - type: highlight
    title: "★ CIX Sky1 的 DisplayPort 发射器到 v11：按 bridge 分层补齐 DPTX"
    meta: "〔12-04 21:11 北京〕· [PATCH v11 0/5] drm/bridge: trilinear: add the Sky1 DisplayPort transmitter"
    points:
      - label: "定位"
        text: "drm_bridge 层：新 SoC 的 DisplayPort 输出要按 bridge 抽象接入 DRM 显示栈。"
      - label: "做法"
        text: "v11 五封：DT bindings、DPTX 硬件层、DRM bridge、DPTX core 与构建胶水、drm/cix 平台 glue。"
      - label: "效益或下一步"
        text: "新平台 DP 输出上游化；v11 说明已多轮打磨，后续看 maintainer 对分层切法的接受度。"
    relevance: "DP/DSI 桥接是显示链路的核心抽象；新平台如何分层写 bridge 驱动，是可复用的样板。"
    link: "https://lore.kernel.org/dri-devel/<20261204131053.351956-1-Luo.Liu@cixtech.com>/"

  - type: toc
    items:
      - label: "atomic colorops v5"
        text: "atomic 只给 active/transient-active plane 添加 colorop 状态（v5，15 帖）· <a href=\"https://lore.kernel.org/dri-devel/<20261205025919.4072537-1-gildekel@google.com>/\">原文</a>"
      - label: "hangcheck v4"
        text: "GPU hang check 感知抢占（v4，2 帖）"
      - label: "NT36525 panel"
        text: "三星 Galaxy XCover5 面板驱动到 v5"
      - label: "sn65dsi83 revert"
        text: "TI DSI bridge 的 LVDS 稳定性回退——回归修复"
      - label: "V3D 3.3/4.1"
        text: "老树莓派 GPU 支持移除（v2）"

  - type: divider
    label: "📰 mm 内存管理"
    kind: section

  - type: highlight
    title: "★ mm 第三批「urgent?」修复：31 帖打包进 -rc 收尾"
    meta: "〔12-04 20:50 北京〕· [PATCH v2 00/31] mm: various (urgent?) fixes, part 3"
    points:
      - label: "定位"
        text: "mm 的 for-rc 修复流水线：零散紧急修复被打包成批次，经 akpm 树进入 -rc。"
      - label: "做法"
        text: "v2 31 帖是第三批；b4 在 12-05 给出多封 subset 回执，说明批次正在被分批收编。"
      - label: "效益或下一步"
        text: "第三批出现，意味着前两批之后仍有存量；合并窗口前 mm 的收尾强度未减。"
    relevance: "看懂修复进主线的真实路径：不是单帖直接进 Linus，而是批次进 -rc。"
    link: "https://lore.kernel.org/linux-fsdevel/<20261204-fixes_core_3-v2-0-9aad65727632@kernel.org>/"

  - type: toc
    items:
      - label: "HVO vmemmap v2"
        text: "泛化 HVO vmemmap 填充（7 帖）：PowerPC 复用通用大页路径 · <a href=\"https://lore.kernel.org/linux-mm/<20261205032627.4745-1-songmuchun@bytedance.com>/\">原文</a>"
      - label: "zram 大 folio v5"
        text: "多页压缩 RFC v5：Android 语料 pageout 快 14–20%、对象数降 74% · <a href=\"https://lore.kernel.org/linux-block/<20261205023024.3718932-1-zhaonanzhe@xiaomi.com>/\">原文</a>"
      - label: "DAMON 防回绕 v3"
        text: "DAMON paddr 动作遍历修地址回绕（4 帖）"
      - label: "KSM × THP"
        text: "ksmd 触发 THP 分裂时防止零页重映射（v4）"

  - type: divider
    label: "📰 PCI / 总线"
    kind: section

  - type: highlight
    title: "★ CXL Type 2 复位到 v18：先把 HDM 解码器状态存好，再复位"
    meta: "〔12-05 12:15 北京〕· [PATCH v18 00/19] PCI/CXL: Add CXL reset support for Type 2 devices"
    points:
      - label: "定位"
        text: "PCI 复位框架与 CXL Type 2（带设备内存的加速器）：此前没有标准复位路径，复位会丢 HDM 解码器配置，region 状态与硬件不同步。"
      - label: "做法"
        text: "v18 十九封：枚举时缓存 endpoint HDM 状态；复位前关 CXL.cache、清 host 与设备缓存，复位后按缓存恢复解码器；reset_pending/regs_offline 防止复位中途碰寄存器；注册为 PCI reset method；KUnit 覆盖边界、零长与 interleave。"
      - label: "效益或下一步"
        text: "加速器可独立复位且不丢 region 配置；没有 CPU cache clean/invalidate 提供者时返回 -ENXIO。"
    relevance: "PCIe 加速器生命周期 + 缓存一致性，是 GPU/NPU 复位会遇到的同构问题。"
    link: "https://lore.kernel.org/linux-pci/<20261205041453.3946529-1-smadhavan@nvidia.com>/"

  - type: toc
    items:
      - label: "PCI 资源释放 v2"
        text: "释放桥窗口不再带走子资源（16 帖）· <a href=\"https://lore.kernel.org/dri-devel/<20261205003957.3304-1-ilpo.jarvinen@linux.intel.com>/\">原文</a>"
      - label: "ARI s390 v6"
        text: "isolated function probing 修复 + s390 启用 ARI（v6，Bjorn 回帖）"
      - label: "CS7542"
        text: "Cortina CS7542 PCIe host + PHY（v4，6 帖）"
      - label: "Rust VFIO v5"
        text: "Rust VFIO PCI v5 评审中（Sashiko 自动审查在场）"

  - type: divider
    label: "📰 net 网络"
    kind: section

  - type: highlight
    title: "★ net/sched 三线并发：backlog 防回绕磨到 v16，CAKE 把每包开销算进整形"
    meta: "〔12-06 01:21 北京〕· [PATCH net-next v16 0/4] net/sched: cap the accounted backlog before it can wrap"
    points:
      - label: "定位"
        text: "qdisc 记账层：backlog 是排队字节的账本，计数回绕会把限速与队列状态算错；CAKE 整形器还要把每包固定开销计入速率模型。"
      - label: "做法"
        text: "backlog 上限防回绕到 v16（4 帖）；CAKE per-packet cost v2（4 帖）；另有 sch_cake shaper 记账两封 for-net 修复。"
      - label: "效益或下一步"
        text: "长时间运行的 qdisc 不再因计数回绕失真；CAKE 的整形更贴近真实线速。"
    relevance: "流量整形与队列记账是网关/嵌入式网络的常见调优点；v16 的版本号也说明账本类修复的评审门槛。"
    link: "https://lore.kernel.org/netdev/<QDISC-BA27.v16.r0.20261205113823@mojatatu.com>/"

  - type: toc
    items:
      - label: "CAKE per-packet v2"
        text: "per-packet cost of a shaping CAKE（4 帖）· <a href=\"https://lore.kernel.org/netdev/<20261205151156.2702805-1-julius@bairaktaris.de>/\">原文</a>"
      - label: "mtk RT3883"
        text: "mtk_eth_soc 支持 RT3883 等 SoC（13 帖）"
      - label: "Gemini v10"
        text: "Cortina Gemini RX buffer 管理修复到 v10（14 帖）· <a href=\"https://lore.kernel.org/netdev/<20261205-gemini-ethernet-fixes-3-v10-0-9edd2057429c@kernel.org>/\">原文</a>"
      - label: "GXP UMAC"
        text: "HPE GXP UMAC 以太网支持（5 帖）"

  - type: divider
    label: "📰 fs 文件系统"
    kind: section

  - type: highlight
    title: "★ fileattr 加 xflags 掩码：VFS 属性从「约定」变成「可查询」"
    meta: "〔12-05 22:24 北京〕· [PATCH v5 00/12] Add f*_xflags_{rw,ro}_mask flags to the fileattr API"
    points:
      - label: "定位"
        text: "VFS fileattr API：用户态通过 FS_IOC_FSGETXATTR/FSSETXATTR 操作 inode 扩展属性，哪些 xflags 可读、可写一直靠文件系统各自约定。"
      - label: "做法"
        text: "v5 十二封：给 fileattr API 增加 f*_xflags_{rw,ro}_mask，让文件系统显式声明可读写掩码。"
      - label: "效益或下一步"
        text: "能力从隐式约定变成可查询掩码，工具链与文件系统可以据此校验；仍是 v5，继续评审。"
    relevance: "ioctl ABI 的演进方式：加掩码兼容旧用户态，而不是加新命令。"
    link: "https://lore.kernel.org/linux-fsdevel/<20261205142411.164484-1-koray.fra@gmail.com>/"

  - type: toc
    items:
      - label: "fork/exit UAF v2"
        text: "task 指针释放后仍被 BPF 读到的修复（8 帖）· <a href=\"https://lore.kernel.org/linux-fsdevel/<20261204233428.14861-1-mason@kernel.org>/\">原文</a>"
      - label: "coda Venus v2"
        text: "coda 对 Venus 回复做检查与串行化（3 帖）"
      - label: "kernfs 目录遍历"
        text: "列目录不再持 kernfs_rwsem（3 帖）"

  - type: divider
    label: "📰 block 块层"
    kind: section

  - type: highlight
    title: "★ blk-iocost 成本模型搬到 BPF：v15 才磨到 struct_ops"
    meta: "〔12-03 23:03 北京〕· [PATCH v15 0/4] blk-iocost: BPF struct_ops cost model"
    points:
      - label: "定位"
        text: "blk-iocost 按 cgroup 权重分配 IO 预算；成本模型此前固定在内核里，策略改不动。"
      - label: "做法"
        text: "v15 四封：用 BPF struct_ops 把 cost model 变成可加载、可替换的 BPF 程序。"
      - label: "效益或下一步"
        text: "块层策略获得可编程性；v15 的版本号说明「内核结构体 + BPF」方案评审周期很长。"
    relevance: "BPF struct_ops 正从 TCP 拥塞控制扩展到块层，是内核可编程化的前沿。"
    link: "https://lore.kernel.org/linux-block/<20261203150338.2625598-1-cui.tao@linux.dev>/"

  - type: toc
    items:
      - label: "block RCU 移除"
        text: "tag_set_list 去掉 RCU 保护并加上下文标注（3 帖）· <a href=\"https://lore.kernel.org/linux-block/<20261203152318.654390-5-nilay@linux.ibm.com>/\">原文</a>"
      - label: "NVMe MAM"
        text: "NVMe Multiple Atomicity Mode 支持（2 帖）"
      - label: "blktrace 优先级"
        text: "blktrace 追踪 IO priority（v2，5 帖）"
      - label: "错误注入修复"
        text: "block 错误注入延迟修复（for-rc，3 帖）"

  - type: divider
    label: "📰 Rust"
    kind: section

  - type: highlight
    title: "★ Rust 补上 WARN_ON_ONCE：API 按驱动实际需要逐个长出来"
    meta: "〔12-05 07:19 北京〕· [PATCH v3 0/2] rust: bug: support WARN_ON_ONCE()"
    points:
      - label: "定位"
        text: "Rust for Linux 的内核 API 层：Rust 代码此前缺少与 C 对齐的 WARN_ON_ONCE 封装。"
      - label: "做法"
        text: "v3 两封：在 rust/kernel 里补 WARN_ON_ONCE() 支持。"
      - label: "效益或下一步"
        text: "Rust 驱动可以用与 C 相同的告警语义；小 API 补齐是当前 Rust 上游化的常态节奏。"
    relevance: "Rust 抽象不是一次铺完，而是按驱动真实需要逐项补——这个节奏对判断 Rust 驱动可用度很重要。"
    link: "https://lore.kernel.org/rust-for-linux/<20261204231941.2321126-1-tomo@flapping.org>/"

  - type: toc
    items:
      - label: "SPI 抽象 v8"
        text: "Rust SPI 驱动抽象 v8（3 帖）评审继续"
      - label: "serdev 重构 v6"
        text: "Rust serdev 重构（RESEND v6，4 帖）· <a href=\"https://lore.kernel.org/rust-for-linux/<20261204-rust_serdev_probe_refactor-v6-0-0e12b6e6853b@posteo.de>/\">原文</a>"
      - label: "kbuild 提速 v7"
        text: "kbuild 大幅提速（7 帖）"
      - label: "rbrd v3"
        text: "Rust 块设备 rbrd（RAM backed block driver）到 v3"

  - type: divider
    label: "📰 LSM 安全"
    kind: section

  - type: highlight
    title: "★ BPF LSM 补上 SCM_RIGHTS 过滤点：sendmsg 时就能拦 fd 传递"
    meta: "〔12-05 18:14 北京〕· [PATCH v2 bpf-next 0/4] af_unix: Allow BPF LSM to filter SCM_RIGHTS at sendmsg()"
    points:
      - label: "定位"
        text: "Unix socket 的 SCM_RIGHTS 把 fd 传给另一个进程；策略层需要在发送点看到并决定这次 fd 传递。"
      - label: "做法"
        text: "v2 四封：允许 BPF LSM 在 sendmsg() 过滤 SCM_RIGHTS。"
      - label: "效益或下一步"
        text: "容器/服务可对 fd 传递做细粒度策略；12-05 评审往复密集（含 brauner 回复），仍在讨论。"
    relevance: "fd 传递是容器权限边界上的敏感操作；LSM 钩子放在哪一层，决定策略能做什么。"
    link: "https://lore.kernel.org/linux-security-module/<20261205-hetzen-zeugnis-obsolet-2b351f2b3ecf@brauner>/"

  - type: toc
    items:
      - label: "Landlock pull"
        text: "Landlock 修复向 v7.4-rc6 发 pull（12-04）"
      - label: "trusted keys v6"
        text: "KEYS trusted 非对称密钥 v6 继续评审"
      - label: "Landlock REFER v3"
        text: "分层域 REFER 修复（5 帖）"

  - type: divider
    label: "📰 arch 架构"
    kind: section

  - type: highlight
    title: "★ 编译期折叠页表的语义统一：pXdp_get 系列 20 帖改行为"
    meta: "〔12-02 01:07 北京〕· [PATCH v4 00/20] mm: change behavior of pXdp_get()/pXd_page() in compile-time folded pgtable"
    points:
      - label: "定位"
        text: "编译期折叠的页表层级（CONFIG_PGTABLE_LEVELS 省掉某些层级）：pXdp_get()/pXd_page() 在折叠层级上的行为与常规层级不一致。"
      - label: "做法"
        text: "v4 二十帖：调整这对访问器在折叠场景下的行为，x86 侧拆出通用折叠分支（第 14 帖）。"
      - label: "效益或下一步"
        text: "页表遍历代码不必为折叠层级写特例；对大页与多级页表路径的正确性有直接影响。"
    relevance: "页表层级折叠是不同配置间的经典坑；统一语义能减少驱动和 mm 代码里的条件编译。"
    link: "https://lore.kernel.org/linux-arch/<20261201-dummy_ptxp3-v4-0-9dec1da6a49a@arm.com>/"

  - type: toc
    items:
      - label: "RISC-V percpu v12"
        text: "percpu 访问优化（10 帖）· <a href=\"https://lore.kernel.org/linux-arch/<20261204085859.42277-1-cuiyunhui@bytedance.com>/\">原文</a>"
      - label: "notrace → __always_inline"
        text: "22 帖把 notrace 从 inline 挪到 __always_inline"
      - label: "legacy UART"
        text: "共享 UART I/O 端口常量（5 帖）"

  - type: divider
    label: "📰 rt 实时调度"
    kind: section

  - type: highlight
    title: "★ sched/deadline 记 v14：39 帖继续修带宽账本，自测随行"
    meta: "〔12-03 22:59 北京〕· [PATCH v14 00/39] sched/deadline: bandwidth accounting fixes and selftests"
    points:
      - label: "定位"
        text: "SCHED_DEADLINE 的带宽记账：每个周期分配运行预算，超支就 throttle——算错一位，任务就被误杀或超发。"
      - label: "做法"
        text: "v14 三十九帖：继续修带宽记账正确性并带 selftests；上周的 v12 是 43 帖，本周收敛到 39 帖。"
      - label: "效益或下一步"
        text: "版本与自测同步推进；本周三镜像均未命中，仍在评审。"
    relevance: "实时调度账本的修复范式：每个 bug 配 selftest，快速迭代换高版本。"
    link: "https://lore.kernel.org/linux-rt-devel/<cover.1796296313.git.mathieu.desnoyers@efficios.com>/"

  - type: toc
    items:
      - label: "rwsem 优先级提升 RFC v2"
        text: "高优先级等待者被阻塞时给持有者提优先级（6 帖）"
      - label: "内核配置检查器 v2"
        text: "新工具检查内核配置（11 帖）· <a href=\"https://lore.kernel.org/linux-rt-devel/<20261203224916.118064-1-darwi@linutronix.de>/\">原文</a>"
      - label: "gpio-mvebu RT"
        text: "resume + PREEMPT_RT 修复（v2，5 帖）"

  - type: divider
    label: "📰 LWN / 本周综述"
    kind: section
  - type: paragraph
    text: >-
      版本节奏：本周是 7.4-rc6 的修复收尾——block、SMB client、watchdog、hwmon、liveupdate、mm hotfix、
      Landlock、KEYS 等 pull 密集发出；同时 7.5 的 pull 已开始（uvcvideo、Alloc），DAMON 发了 7.5-rc1
      截止提醒；stable 侧 6.12.121-rc1 进入 review。
  - type: paragraph
    text: >-
      LWN Kernel 页最新 10 篇标题里，几篇从标题看与本周邮件列表呼应：《Tainting (or not) on manual
      driver binding》对应 driver core 的绑定规则讨论；《User namespaces + file capabilities = trouble》
      对应 runfd 的 userns 设计；《Hardening system-call dispatch》《A new generation of futexes》
      《A step toward scatterlist removal》分别是系统调用入口、futex、DMA 映射三条长期线。其余标题：
      Added indirection allows for larger BPF programs、Synaptics patent claims stop work on DisplayLink
      drivers、Locking down hibernation for the winter、The second part of the 7.4 merge window、
      Managing the kernel CVE flood。LWN 部分文章有订阅墙：标题可抓，正文可能需订阅。

  - type: divider
    label: "🧭 合入状态"
    kind: section
  - type: toc
    items:
      - label: "反查范围"
        text: "34 个重点系列（本周 26 + 上期热点 8）三镜像反查；索引快照：mainline 12-06 05:37、next 20261204、stable 7.4-rc5。"
      - label: "结果"
        text: "全部未命中：mainline 未合入、linux-next 不在队列、stable 未回移植。"
      - label: "判读"
        text: "本周重点是 12-03~12-05 才发布的系列，正值 7.4-rc6 收尾、7.5 窗口前夜，滞后是常态；上期的 userland v8、deadline v12、AVD v4、panfrost v5 等同样未命中——未命中不是质量信号。"
      - label: "盯什么"
        text: "7.5 窗口开启后，先看 uvcvideo / Alloc 两个已发 pull 的落地；再看高版本系列（deadline v14、iocost v15、CXL v18、CS7542 v4）是否被 maintainer 树收编。"

  - type: divider
    label: "📰 架构动向"
    kind: section
  - type: toc
    items:
      - label: "绑定策略上移"
        text: "device trust v5（33 帖）+ 默认禁止驱动覆盖（11 帖）：绑定规则从总线自治转向 driver core 统一政策。"
      - label: "命名空间对象化"
        text: "runfd v10 把命名空间构建变成 fd 操作：容器从「进程内拼装」转向「先建对象、再起进程」。"
      - label: "BPF 进控制面"
        text: "blk-iocost 的 cost model 用 BPF struct_ops 替换（v15）、BPF LSM 补 SCM_RIGHTS 过滤——BPF 正从数据面扩展到策略面。"
      - label: "Rust 抽象扩张"
        text: "SPI v8、serdev v6、WARN_ON_ONCE、DRM GEM shmem 导入 v4、块设备 rbrd v3——按驱动需要逐块补齐。"
      - label: "颜色管线原子化"
        text: "drm/atomic colorops v5（15 帖）+ vkms gamma 1D curve 支持：colorop 状态纳入 atomic 生命周期。"
      - label: "复位/恢复语义细化"
        text: "CXL Type 2 复位 v18、hang check 感知抢占 v4、RK3588 NPU teardown v3——先停硬件访问、再拆资源的模式反复出现。"

  - type: divider
    label: "📰 与你方向的交叉点"
    kind: section
  - type: toc
    items:
      - label: "相机 UAPI"
        text: "20/24/28-bit Bayer 格式号进入 videodev2.h，先 UAPI 后驱动——高位深 sensor 的标准管线入口。"
      - label: "相机驱动"
        text: "os05e10 v2（sensor 驱动模板）、STM32 DCMIPP ISP 参数/统计 v2（ISP 侧 subdev + UAPI）、msm8953 CAMSS v6（DT + 时钟）。"
      - label: "DSI/DRM"
        text: "sn65dsi83 的 LVDS 稳定性回退（DSI bridge 回归）、NT36525/ili9881c 面板、Sky1 DP 发射器 v11。"
      - label: "RK3588"
        text: "accel/rocket teardown v3：close/timeout/unbind 三条路径先停 NPU 再拆 IOMMU；12-05 日报有实测数据（70 次 kill 无复现）。"
      - label: "GMSL/SerDes"
        text: "本周 linux-media 没有 GMSL/SerDes 新补丁——如实记录，不凑数。"

  - type: divider
    label: "📖 本期概念速查"
    kind: primary
  - type: toc
    items:
      - label: "runfd"
        text: "分阶段命名空间执行：先用 fd 构建命名空间，再 clone3(CLONE_INTO_RUN) 启动进程。"
      - label: "device trust"
        text: "驱动绑定前的设备信任授权策略，由 device_trust.default 决定初始档位。"
      - label: "driver overriding"
        text: "允许驱动覆盖已绑定驱动的能力；本系列改为默认关闭。"
      - label: "Bayer 20/24/28-bit"
        text: "高位深 raw 像素格式（SBGGR20 等），此前没有标准格式号。"
      - label: "CXL Type 2 / HDM"
        text: "带设备内存的 CXL 加速器 / Host-managed Device Memory 解码器。"
      - label: "blk-iocost / BPF struct_ops"
        text: "块层 IO 成本控制器 / 用 BPF 实现内核结构体操作。"
      - label: "编译期折叠页表"
        text: "CONFIG_PGTABLE_LEVELS 在编译期省略的页表层级。"
      - label: "SCM_RIGHTS"
        text: "Unix socket 传 fd 的控制消息；BPF LSM 本周新增过滤点。"

  - type: closing
    tagline: "如果对你有用，点个赞，或转给需要的朋友。"
    source: "数据来源：lore.kernel.org（全内核 13 列表）· 三镜像合入反查（mainline / next / stable）· 北京时间"
---
