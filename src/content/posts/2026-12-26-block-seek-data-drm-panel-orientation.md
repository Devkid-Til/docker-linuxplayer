---
title: "块设备学会「报空洞」：SEEK_DATA/SEEK_HOLE 首次沉进块层；DRM 面板朝向 16 贴收口到 connector"
date: "2026-12-26"
desc: "12-26 雷达：LINBIT 9 贴 RFC 让块设备支持 SEEK_DATA/SEEK_HOLE；高通 16 贴把 DRM 面板朝向从驱动 workaround 收口到 connector；v7.5 合并窗持续。"
column: "daily"
tags: ["block", "fs", "DRM", "media", "net", "mm", "PCI", "LSM", "Rust", "sched"]
blocks:
  - type: hook
    text: >-
      今天值得花 3 分钟看两件事：<strong>块设备第一次学会「报空洞」</strong>——SEEK_DATA/SEEK_HOLE
      从文件系统层沉到块层，loop/dm/null_blk 全线跟上；以及 <strong>DRM 面板朝向 16 贴大改</strong>，
      把散在各驱动里的 workaround 收口到 connector 单一来源。

  - type: image
    src: "http://kernelplayer.oss-cn-beijing.aliyuncs.com/kernel-blog/2026-12-26/cover.png"
    alt: "封面 · 12月26日 · 块设备学会报空洞与 DRM 面板朝向收口"

  - type: divider
    label: "📊 板块活跃度"
    kind: section
  - type: image
    src: "http://kernelplayer.oss-cn-beijing.aliyuncs.com/kernel-blog/2026-12-26/board-heat.png"
    alt: "板块活跃度条形图 · 12-26 近 24h"
  - type: paragraph
    text: >-
      近 24h 各板块真实计数：net 187 · DRM 144 · fs 72 · mm 45 · block 27 · media 26 ·
      PCI 14 · LSM 12 · Rust 10 · rt 10 · arch 3 · virtio 0（合计 550）。
      <strong>合并窗第三日，流量整体回落但仍以 net/DRM 为主力</strong>——fs 被 SEEK_DATA
      系列与 fs-verity/fsdax 顶到第三，virtio 连续两日 T24 零流量。

  - type: divider
    label: "🎬 今日导读"
    kind: primary
  - type: toc
    items:
      - label: 头条
        text: 块设备首次支持 SEEK_DATA/SEEK_HOLE——LINBIT 9 贴 RFC，稀疏感知沉进块层
      - label: 头条
        text: DRM 面板朝向 16 贴 v3——从 panel/桥各自 workaround 收口到 connector
      - label: 板块
        text: adv7180 稳定树回归多轮复现、CSI 控制器 remove 断电 7 贴、camss VFE 越界修复
      - label: 板块
        text: 软件时间戳绑辅助时钟 10 贴 RFC、phylink C45 寄存器空间分家
      - label: 板块
        text: PCI 10-Bit Tag v2 获评审、MGLRU 扫描批量统一 v2、userns setfcap 边界收紧
      - label: 机制
        text: NVIDIA vgsp vGPU 讨论续热、CoCo 改用 MMIO 协议、sched_ext 失败路径补标记
      - label: 合并窗
        text: v7.5 窗口持续——PCI、LoongArch、tomoyo PR 上路
      - label: 速查
        text: SEEK_DATA/SEEK_HOLE、drm_connector、mdev、10-Bit Tag、C45/C22、MGLRU

  - type: divider
    label: "💡 今日头条"
    kind: primary

  - type: headline
    title: "块设备第一次学会「报空洞」：SEEK_DATA/SEEK_HOLE 从文件系统沉进块层"
    meta: "〔12-26 01:46 北京〕· [RFC PATCH 0/9] block: support SEEK_DATA and SEEK_HOLE on block devices · Lars Ellenberg (LINBIT)"
    points:
      - label: 现状
        text: SEEK_DATA/SEEK_HOLE 是 lseek 的两个 whence：让用户态直接问「下一个有数据/是空洞的位置在哪」。这能力二十年来只属于文件系统（ext4/xfs/btrfs 各自实现），cp、tar、rsync 靠它做稀疏复制、跳过零页。
      - label: 痛点
        text: 到块设备层就断了：loop 背后可能是稀疏文件，dm-thin 背后是 thin pool，但块设备本身不导出数据分布——备份和镜像工具只能把整个设备（含大段零页）全读一遍，问都没处问。
      - label: 方案
        text: LINBIT 的 Lars Ellenberg 9 贴 RFC：块层加通用 SEEK_DATA/SEEK_HOLE 支持（1/9）；loop 透传后端文件空洞（2/9）；dm 核心与 dm-linear/dm-zero 落地（3-5/9）；给 dm_btree 加 find_next_absent() 原语后让 dm-thin 报未映射块（6-7/9）；null_blk 报未写块（8/9）；loop 读越界补零（9/9）。配套 blktests 四组测试同日发出。
      - label: 为什么
        text: 选择在块层做一次 ABI 改动，而不是在每个用户态工具里堆特例——一次收口，所有稀疏感知工具直接受益。dm-thin 侧借 B 树新原语找「下一个缺失映射」，不用把全量映射扫进内存。
      - label: 效益
        text: DRBD/LINBIT 自己的复制栈是直接受益方；qemu-img、备份软件对 loop/dm-thin 后端可以做稀疏扫描，省掉大段零页读。
      - label: 下一步
        text: RFC 首轮，块层与 dm 维护者评审是下一关；blktests 随系列同日给出，说明作者把可测性当前置条件。
    verdict: 把文件系统用了二十年的 ABI 沉到块层，方向没毛病；真正的难点在各 dm target 语义一致性，dm-thin 那贴会是评审焦点。
    link: "https://lore.kernel.org/linux-fsdevel/<cover.1798220518.git.lars.ellenberg@linbit.com>/"

  - type: headline
    title: "DRM 面板朝向 16 贴大改：散在驱动里的 workaround 收口到 connector"
    meta: "〔12-25 12:22 北京〕· [PATCH v3 00/16] drm/panel: rework orientation handling · Qualcomm"
    points:
      - label: 现状
        text: 面板朝向（panel orientation：屏幕物理安装方向，用户空间靠它旋转画面）的信息源是散的——panel 驱动在 get_modes() 里塞 workaround，各桥驱动自己摸 panel 再上报，connector 拿不到统一口径。
      - label: 痛点
        text: 同一块面板，走原生驱动和走 bridge 链，朝向上报路径完全不同；新增面板/桥组合时 workaround 到处复制，drm/panel 核心帮不上忙，错误处理各写各的。
      - label: 方案
        text: 高通 16 贴 v3：先给 drm/bridge 加 connector_init 回调（8/16）、让 bridge-connector 允许桥自己建 connector（9/16）；六个显示控制器（anx6345、exynos、fsl-dcu、logicvc、stm、sun4i、tegra）改为在 connector 上设朝向；panel 核心统一读朝向（14/16）、从 connector_init 设置（12/16）、删掉 get_modes() 里的旧 workaround（13/16）、最终移除 get_orientation() 回调（16/16）。
      - label: 为什么
        text: 把「朝向是谁的责任」从 panel/桥各自发挥收口到 connector 单一来源：panel 核心管读、connector 管存、驱动只管设。先加回调、迁驱动、再删旧接口，三步顺序保证中间态不破坏现有驱动。
      - label: 效益
        text: 嵌入式显示栈（手机/平板/工控面板）是主要受益方；以后新面板只需在 DT 标 orientation，不再需要驱动侧 workaround。
      - label: 下一步
        text: v3 发出两小时内即获评审回应；16 贴跨 8 个驱动/子系统，合并要过 drm-misc 与各驱动维护者两道关。
    verdict: 又一次「驱动各自 workaround → 核心统一收口」的典型 DRM 演进——对做显示链路的人，这是减少未来债的改动。
    link: "https://lore.kernel.org/dri-devel/<20261225-drm-panel-orientation-v3-0-48775405e7c5@oss.qualcomm.com>/"

  - type: divider
    label: "📰 DRM"
    kind: section

  - type: highlight
    title: "★ NVIDIA GSP 显卡的社区 mediated vGPU 驱动讨论续热"
    meta: "〔12-25 17:33 北京〕· [RFC] vfio/vgsp: mediated vGPU driver for GSP-capable NVIDIA GPUs"
    points:
      - label: 定位
        text: vfio/mdev 层——mediated device（把一张物理 GPU 切成多个虚拟设备分给虚拟机），目标是 GSP 固件架构的 NVIDIA 卡。
      - label: 做法
        text: 社区推进 vgsp 驱动框架，当日两轮回复继续讨论与 GSP-RM 固件的交互边界，NVIDIA 侧工程师参与对话。
      - label: 效益
        text: 数据中心 GPU 虚拟化在直通之外多一条细粒度切分路线；若走通，消费级/工作站卡也能受益。
    relevance: "和你相关：做 GPU 虚拟化或云服务 GPU 池化的值得跟踪这条线——它是 vfio 与 GSP 两条路线的交汇点。"
    link: "https://lore.kernel.org/dri-devel/<FF7qWc06EUKtNuXR4Zg5oDfwS4JpH2HAEkxBUZKeaDXawI-32JyjfK9BGzysZ_B8UDV0SwnhY71FiQqRIdDwRxo_lJrwgf9zNmIRlb24ORs=@vgpu.io>/"

  - type: highlight
    title: "★ drm/imagination VM bind 路径修复与归并讨论"
    meta: "〔12-25 18:53 北京〕· [PATCH 0/7] drm/imagination: Fix and consolidate the VM bind paths"
    points:
      - label: 定位
        text: Imagination PowerVR GPU 驱动的 VM bind（虚拟地址空间绑定）路径——新驱动在定自己的 uAPI 行为。
      - label: 做法
        text: 7 贴系列修复并归并 bind 路径，当日收到维护者回复讨论细节。
      - label: 效益
        text: bind 语义在驱动成型期就收敛，比事后再兼容旧行为省一大截债。
    relevance: "和你相关：新 GPU 驱动的 uAPI 设计样本——看 Imagination 怎么在入主线前把 bind 语义定干净。"
    link: "https://lore.kernel.org/linux-media/<CAKbEznuM0kyM_f8q9zArxZGY2FOyt7O+oqwCecFB=gFDAMrR_w@mail.gmail.com>/"

  - type: divider
    label: "📰 media"
    kind: section

  - type: highlight
    title: "★ adv7180 稳定树回归：逐行模式在 6.1/6.6/6.12 上失效"
    meta: "〔12-25 12:04 北京〕· [REGRESSION] media: adv7180: progressive mode no longer programmed in 6.1.y, 6.6.y and 6.12.y"
    points:
      - label: 定位
        text: adv7180（ADI 模拟视频解码器，车载/工业 CVBS 输入常用）驱动在三条 stable 分支上的回归——progressive mode 不再被编程进芯片。
      - label: 做法
        text: 报告者给出复现路径，当日多轮回复持续定位（最新一轮 12-26 06:26 北京），指向 stable backport 引入。
      - label: 效益
        text: 三条仍在维护的 stable 分支同中招，修复落地会一次回灌三线。
    relevance: "和你相关：做 sensor/decoder 驱动的人直接相关——这是 stable 回归上报与定位流程的标准样本。"
    link: "https://lore.kernel.org/linux-media/<CADM8ODZZZErUQZ1E2f6zawOxaAr-qkEs0rpCqeqUH0Q6_ytjew@mail.gmail.com>/"

  - type: highlight
    title: "★ CSI 控制器 remove 时统一断电：四平台 7 贴"
    meta: "〔12-25 15:47 北京〕· [PATCH 0/7] media: platform: power off CSI controllers on remove"
    points:
      - label: 定位
        text: V4L2 platform 驱动电源管理——stm32、sun6i、sun8i-a83t、cadence csi2rx 四个平台的 CSI 接收器，remove 路径不断电。
      - label: 做法
        text: 7 贴先把 remove() 挪到 PM 回调之后、再统一 power off，逐驱动落地。
      - label: 效益
        text: 修掉卸载后电源泄漏与反复 probe 的状态错乱；给同类型驱动立了 remove 顺序的参考写法。
    relevance: "和你相关：写 CSI 接收端驱动的，remove 顺序与 PM 回调的先后关系照这个系列抄。"
    link: "https://lore.kernel.org/linux-media/<20261225074749.299670-1-congnt264@gmail.com>/"

  - type: highlight
    title: "★ camss VFE buf_done 越界行查找修复获评审"
    meta: "〔12-25 12:08 北京〕· [PATCH 1/2] media: qcom: camss: vfe: Fix out-of-bounds line lookup in buf_done"
    points:
      - label: 定位
        text: Qualcomm CAMSS（相机子系统）VFE 模块在 buf_done 中断路径里的越界行查找。
      - label: 做法
        text: 修复补丁当日获维护者回复，讨论边界条件处理。
      - label: 效益
        text: 中断路径越界是难复现的偶发崩溃源，修复消除一类隐患。
    relevance: "和你相关：做 camera ISP/VFE 驱动的人，buf_done 路径的边界检查值得对照自查。"
    link: "https://lore.kernel.org/linux-media/<179817172957.40631.18136805511450976821@oss.qualcomm.com>/"

  - type: divider
    label: "📰 net"
    kind: section

  - type: highlight
    title: "★ 软件时间戳绑辅助时钟：10 贴 RFC 跨五层落地"
    meta: "〔12-25 13:26 北京〕· [PATCH RFC net-next 00/10] Add support for software timestamping using auxiliary clocks · Intel"
    points:
      - label: 定位
        text: 网络时间戳 ABI——软件时间戳一直用系统时钟，无法对齐网卡上的辅助时钟（如 PTP 硬件时钟）。
      - label: 做法
        text: 新增 SOF_TIMESTAMPING_BIND_CLOCKID socket 选项：timekeeping 加计数器读取原语、skb 捕获系统计数器、sock 集中 netstamp 统计，TCP/UDP/MPTCP/RAW 与 packet 层落地，含文档与自测。当日已获两轮评审。
      - label: 效益
        text: 没有硬件时间戳 offload 的环境也能做精确时延测量，数据中心 RDMA/存储场景直接受益。
    relevance: "和你相关：做网络测量或 DPDK/内核协议栈的，这条 ABI 一旦进主线就是新的测量基元。"
    link: "https://lore.kernel.org/netdev/<20261225-auxclock_v3_netnext-v1-0-c90526c21bd4@intel.com>/"

  - type: highlight
    title: "★ phylink：C45 寄存器空间与 C22 总线访问分家"
    meta: "〔12-25 11:55 北京〕· [RFC net-next 0/4] net: phy: let C45 PHYs found via C22 use C45 registers · Qualcomm"
    points:
      - label: 定位
        text: 以太网 PHY 层——C45 PHY（Clause 45 寄存器空间）挂在 C22（Clause 22）总线上时，只能用 C22 那套寄存器，高级特性够不着。
      - label: 做法
        text: 4 贴把「寄存器空间」与「总线访问方式」解耦：phy 核心分离两者、驱动声明 C45 能力、phylink 在 SerDes 模式切换时检查，aquantia AQR113C 首个落地。Russell King 当日三轮回复。
      - label: 效益
        text: C22 布线上的 C45 PHY 能用上完整寄存器集，SerDes 模式切换有了统一检查点。
    relevance: "和你相关：做 SerDes/以太网 PHY 的直接相关——C22/C45 混挂是车载与工业板的常见形态。"
    link: "https://lore.kernel.org/netdev/<20261225035510.1254120-1-shengchao.guo@oss.qualcomm.com>/"

  - type: divider
    label: "📰 mm"
    kind: section

  - type: highlight
    title: "★ MGLRU 扫描批量大小跨 eviction 路径统一 v2"
    meta: "〔12-25 15:07 北京〕· [PATCH v2] mm/mglru: unify scan batch sizes across eviction paths"
    points:
      - label: 定位
        text: MGLRU（多代 LRU，按「代」组织页面回收的新一代回收器）各 eviction 路径的扫描批量不一致，行为随路径漂移。
      - label: 做法
        text: v2 统一批量大小，当日三轮评审快速迭代。
      - label: 效益
        text: 回收行为可预期，避免某条路径扫太狠或太弱引发的延迟毛刺。
    relevance: "和你相关：跑内存吃紧业务（容器/数据库）的，MGLRU 行为一致性直接影响尾延迟。"
    link: "https://lore.kernel.org/linux-mm/<20261225070727.135310-1-hui.zhu@linux.dev>/"

  - type: divider
    label: "📰 PCI"
    kind: section

  - type: highlight
    title: "★ 10-Bit Tag v2：outstanding 请求上限 256→1024"
    meta: "〔12-25 15:31 北京〕· [PATCH v2 0/9] PCI: Enable 10-Bit Tag support for PCIe Endpoints and VFs"
    points:
      - label: 定位
        text: PCIe 传输层——tag 是标识在途请求的序号，8 位 tag 把单功能 outstanding 请求限在 256。
      - label: 做法
        text: v2 九贴：endpoint/VF 使能 10-Bit Tag、P2PDMA 做 tag 兼容性检查、pciehp 移除时清使能位。当日获评审机器人逐贴回应。
      - label: 效益
        text: 高队列深度设备（NVMe 阵列、加速器）提升并发上限。
    relevance: "和你相关：做 PCIe 端点或 P2PDMA 的，tag 宽度是兼容性的隐藏边界。"
    link: "https://lore.kernel.org/linux-pci/<sashiko-outbox-287993@kernel.org>/"

  - type: divider
    label: "📰 fs"
    kind: section

  - type: highlight
    title: "★ fs-verity 校验块层读到的空洞 v4"
    meta: "〔12-25 18:39 北京〕· [PATCH v4 0/2] fs: verify holes in block-backed fs-verity reads"
    points:
      - label: 定位
        text: fs-verity（文件级只读完整性校验）读路径——块设备返回的空洞页此前不参与校验。
      - label: 做法
        text: v4 两贴：block_read_full_folio 校验空洞，补上校验缺口。
      - label: 效益
        text: 堵住「空洞绕过 Merkle 树校验」的边角，完整性语义闭环。
    relevance: "和你相关：用 fs-verity 做系统镜像/固件校验的，这条补的是信任链上真实存在的一环。"
    link: "https://lore.kernel.org/linux-fsdevel/<20261225103854.2552691-1-shawnq1@163.com>/"

  - type: divider
    label: "📰 LSM"
    kind: section

  - type: highlight
    title: "★ user namespace 创建不再查 setfcap：SELinux/AppArmor 同步收口"
    meta: "〔12-25 10:43 北京〕· [PATCH 1/2] selinux: don't check setfcap when creating a user namespace（等两贴）"
    points:
      - label: 定位
        text: LSM 与 user namespace 的权限边界——创建 userns 时是否检查 setfcap 能力，SELinux 与 AppArmor 口径不一。
      - label: 做法
        text: 两贴分别移除 SELinux 与 AppArmor 的检查，Serge Hallyn 当日多轮回复推进。
      - label: 效益
        text: 容器场景（rootless 依赖 userns）少一道语义分歧，行为跨 LSM 统一。
    relevance: "和你相关：跑 rootless 容器的，这条决定你的环境在不同 LSM 下行为是否一致。"
    link: "https://lore.kernel.org/linux-security-module/<20261225024254.88465-1-danishkhateeb03@gmail.com>/"

  - type: divider
    label: "📰 Rust"
    kind: section

  - type: highlight
    title: "★ rbtree 消除可变/共享引用混叠"
    meta: "〔12-26 04:56 北京〕· [PATCH] rust: rbtree: avoid aliasing mutable and shared references"
    points:
      - label: 定位
        text: Rust for Linux 核心数据结构——rbtree 迭代/查找路径上可变引用与共享引用并存，属未定义行为。
      - label: 做法
        text: 单贴修复引用生命周期，堵住 UB。
      - label: 效益
        text: Rust 侧 UB 是破类型系统承诺的根因，修一处是一处。
    relevance: "和你相关：写 Rust 内核代码的，这是 unsafe 边界上引用规则的实战课。"
    link: "https://lore.kernel.org/rust-for-linux/<20261225205516.750862-1-georgeandrout13@gmail.com>/"

  - type: highlight
    title: "★ nova-core 跟进 GSP r620 绑定并供 OOMRPT buffer"
    meta: "〔12-25 10:22 北京〕· [PATCH 0/2] gpu: nova-core: update to use r620 bindings · NVIDIA"
    points:
      - label: 定位
        text: nova-core——NVIDIA 开源 GPU 驱动的 Rust 核心，绑定要跟随 GSP 固件版本演进。
      - label: 做法
        text: 两贴：更新到 r620 绑定、向 GSP-RM 提供 OOMRPT（out-of-memory report）buffer。
      - label: 效益
        text: 绑定版本跟上固件节奏，OOM 场景有诊断数据可回传。
    relevance: "和你相关：跟踪 Rust GPU 驱动落地的，nova-core 的绑定更新节奏就是 GSP 固件的演进节奏。"
    link: "https://lore.kernel.org/rust-for-linux/<20261225-nova-r620-v1-0-868a276c4c1d@nvidia.com>/"

  - type: divider
    label: "📰 rt"
    kind: section

  - type: highlight
    title: "★ rwbase 唤醒 writer 不再拿 wait_lock"
    meta: "〔12-25 23:22 北京〕· [PATCH v2 0/3] locking/rwbase: Wake the writer without taking wait_lock"
    points:
      - label: 定位
        text: RT 锁路径——rwbase（PREEMPT_RT 下读写锁的基底）唤醒 writer 时要先拿 wait_lock，多一次锁竞争。
      - label: 做法
        text: v2 三贴：去掉唤醒路径上的 wait_lock 获取、rtmutex owner 写用 WRITE_ONCE、顺手移除 rt_mutex_wake_q_add_task()。
      - label: 效益
        text: 唤醒路径少一层锁，RT 延迟确定性再进一步。
    relevance: "和你相关：做实时系统的，锁路径上每去掉一次竞争都是可量化的尾延迟收益。"
    link: "https://lore.kernel.org/linux-rt-devel/<20261225152218.98595-1-jiangshanlai@gmail.com>/"

  - type: divider
    label: "📌 机制雷达：3 条跨域大改动"
    kind: primary
  - type: toc
    items:
      - label: CoCo 通信改用 MMIO
        text: 机密计算 guest-host 通话拟用 MMIO 协议替代 vmcall，AMD 当日回复推进 · <a href="https://lore.kernel.org/linux-pci/<db739517-7a2c-4cc6-a4cb-9b1402381f5c@amd.com>/">原文</a>
      - label: sched_ext 失败路径补标记
        text: root 组 enable 失败时把任务标记取消，修掉调度器状态泄漏 · <a href="https://lore.kernel.org/lkml/<20261225134540.330298-1-vikingtc4@gmail.com>/">原文</a>
      - label: USB PD EPR AVS APDO
        text: USB PD 扩展功率范围的 AVS APDO 拟开放 sysfs 接口（RFC） · <a href="https://lore.kernel.org/lkml/<20261225152207.1323917-1-congnt264@gmail.com>/">原文</a>

  - type: more
    title: 更多动态
    items:
      - text: "kfifo KUnit 测试覆盖扩展 v2（风格清理 + 满 FIFO 行为）"
        time: "12-26 06:34"
        link: "https://lore.kernel.org/lkml/<20261225-kfifo-kunit-tests-v2-0-19920b4aee61@gmail.com>/"
      - text: "i2c rtl9300 支持 RTL9330 系列 v3 九贴（多控制器重构）"
        time: "12-26 06:26"
        link: "https://lore.kernel.org/lkml/<20261225222611.470496-1-jonas@jonasjelonek.de>/"
      - text: "sbitmap 与 resize 竞态越界修复同日迭代到 v2"
        time: "12-26 04:16"
        link: "https://lore.kernel.org/linux-block/<20261225201639.1058200-1-malhyuk97@gmail.com>/"
      - text: "Bluetooth QCA6595 支持 v6"
        time: "12-25 23:16"
        link: "https://lore.kernel.org/lkml/<20261225-qca6595-bt-support-v6-0-873611105267@oss.qualcomm.com>/"
      - text: "KHO vmalloc 恢复系列获 chrisdown 评审回应（昨日头条续）"
        time: "12-26 03:08"
        link: "https://lore.kernel.org/linux-mm/<ay6_Hbr1HECRt3L2@chrisdown.name>/"
      - text: "fscache 失败写上报 11 贴（cachefiles 状态机）"
        time: "12-25 19:55"
        link: "https://lore.kernel.org/linux-fsdevel/<20261225-cachefiles-state-v1-10-583240f65562@clyso.com>/"
      - text: "stmmac 安全 IRQ 回归修复 v9"
        time: "12-25 18:27"
        link: "https://lore.kernel.org/netdev/<20261225-stmmac-safety-fixes-v9-0-5545d6eacf21@oss.qualcomm.com>/"
      - text: "fsdax 处理短 dax_direct_access 范围 v3"
        time: "12-26 05:49"
        link: "https://lore.kernel.org/linux-fsdevel/<20261225214906.860966-1-amit@modal.com>/"

  - type: divider
    label: "📖 本期概念速查"
    kind: primary
  - type: toc
    items:
      - label: SEEK_DATA / SEEK_HOLE
        text: lseek 的两个 whence：直接跳到文件/设备里下一个「有数据」或「是空洞」的位置，稀疏文件扫描的基元。本期首次被提议沉到块设备层。
      - label: drm_connector
        text: DRM 里代表「显示接口」的对象（HDMI/DSI/DP 口），用户空间看到的显示能力都以它为准——本期面板朝向信息被收口到它身上。
      - label: mdev
        text: mediated device：vfio 框架下把一张物理 PCIe 设备切成多个虚拟设备分给虚拟机的机制，GPU 细粒度虚拟化靠它。
      - label: 10-Bit Tag
        text: PCIe 在途请求序号从 8 位扩到 10 位，单功能 outstanding 请求上限 256→1024，高队列深度设备受益。
      - label: C45 / C22
        text: 以太网 PHY 管理接口的两个条款：C22 老、寄存器少，C45 新、寄存器空间大而全；C45 PHY 挂 C22 总线是车载/工业板的常见混搭。
      - label: MGLRU
        text: 多代 LRU：按「代」组织页面冷热的回收算法，替代传统双链表 LRU，回收更准、省 CPU。

  - type: closing
    tagline: 如果对你有用，点个赞，或转给需要的朋友。
    source: 数据来源：lore.kernel.org（全内核 13 列表）· 数据截至 12-26 06:47 北京时间
---
