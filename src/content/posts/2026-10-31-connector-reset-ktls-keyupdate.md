---
title: "connector 全树告别 reset 钩子：KMS 退役战收官；kTLS 赶在 RFC 9846 大限前学会在线换密钥"
date: "2026-10-31"
desc: "合并窗第六天：KMS reset 退役战在 connector 收官，kTLS 按 RFC 9846 学会在线换密钥；RK3568 点亮 eDP。"
column: "daily"
tags: ["DRM", "net", "media", "Rust", "block", "fs"]
blocks:
  - type: hook
    text: >-
      合并窗第六天，两堂「收尾课」：Maxime Ripard 的 <strong>KMS reset 退役运动</strong>打到最后一关——37
      个补丁把全树 connector 迁到 atomic_create_state；另一边，<strong>RFC 9846</strong>
      把 TLS 密钥用量上限从建议写成 MUST，kTLS 连夜补课学会在线换密钥。

  - type: image
    src: "http://kernelplayer.oss-cn-beijing.aliyuncs.com/kernel-blog/2026-10-31/cover.png"
    alt: "封面 · 10月31日 · connector reset 退役与 kTLS KeyUpdate"

  - type: divider
    label: "📊 板块活跃度"
    kind: section
  - type: image
    src: "http://kernelplayer.oss-cn-beijing.aliyuncs.com/kernel-blog/2026-10-31/board-heat.png"
    alt: "板块活跃度条形图 · 近 24h · 全 12 列表"
  - type: paragraph
    text: >-
      数据截至 10-31 06:23 北京，近 24h 各板块真实计数：net 472 · DRM 441 · mm 252 ·
      fs 159 · media 141 · PCI 99 · Rust 65 · LSM 48 · arch 46 · block 28 · rt 10 ·
      virtio 0。<strong>v7.4 合并窗</strong>第六天，net 与 DRM 并列双榜首：net 侧
      TLS KeyUpdate、mlx5 固件命令减负等机制讨论密集；DRM 由 connector 37
      补丁大系列与 msm a8xx 状态捕获 19 补丁撑量；mm 的高计数多为修复评审往来。

  - type: divider
    label: "🎬 今日导读"
    kind: primary
  - type: toc
    items:
      - label: 头条
        text: connector 全树告别 reset 钩子——KMS 三大对象迁移收官，37 补丁树级重构
      - label: 头条
        text: kTLS 学会 KeyUpdate——RFC 9846 把在线换密钥写成 MUST，长连接不再被卡死
      - label: 板块
        text: media / DRM / Rust / block / fs 五域有亮点
      - label: 机制
        text: ATOMIC_RESET flag v7、KVM uaccess v4 滚动、rxarray 进 linux-next
      - label: 速查
        text: connector 与 atomic_create_state、kTLS 与 KeyUpdate、SR-IOV、io_uring opcode

  - type: divider
    label: "💡 今日头条"
    kind: primary

  - type: headline
    title: "KMS reset 退役战收官：connector 全树 37 补丁迁向 atomic_create_state"
    meta: "〔10-30 23:14 北京〕· [PATCH v3 00/37] drm/connector: Convert all drivers to atomic_create_state and remove reset · Maxime Ripard"
    points:
      - label: 现状
        text: KMS 对象（connector / plane / CRTC）历来有个 reset 钩子，一身二任：probe 时创建初始软件状态，suspend/resume 时复位硬件与软件状态。
      - label: 痛点
        text: 两个角色的要求根本不同，而 reset 不能返回错误——初始状态分配失败时无处上报，错误处理只能拧着写；且绝大多数实现实际只复位软件状态，名不副实。
      - label: 方案
        text: 37 补丁把全树 connector 驱动从 reset 迁到 atomic_create_state（只分配并初始化一份纯净状态，返回指针或 ERR_PTR），随后从 struct drm_connector_funcs 里彻底删掉 reset 钩子。迁移用 Coccinelle 语义补丁 + 机械替换 + 手工调整三件套完成。
      - label: 为什么
        text: atomic_create_state 把语义说死：无副作用、允许失败。「隐式复用 reset」换成「显式创建状态」之后，错误路径第一次能写对；plane 和 CRTC 此前已走完同样的迁移，connector 是最后一关。
      - label: 效益
        text: 全树统一后驱动少一个钩子，核心层少一种隐式约定。v3 已修完 dw-hdmi 错误路径、amdgpu KUnit 测试与 nouveau legacy 路径，距进 drm-misc 不远。
      - label: 下一步
        text: reset 从 KMS 三大对象上彻底消失后，新驱动照 atomic_create_state 写即可；配套的 DRM_MODE_ATOMIC_RESET flag（给用户态显式重置入口）也已到 v7。
    verdict: 机制清理的教科书打法：先把语义说清，再用语义补丁推全树，最后删旧钩子——一步都不省。
    link: "https://lore.kernel.org/dri-devel/<20261030-drm-no-more-connector-reset-v3-0-30e71d92c327@kernel.org>/"

  - type: headline
    title: "kTLS 赶在标准大限前补课：内核记录层自己处理 TLS 1.3 KeyUpdate"
    meta: "〔10-30 19:18 北京〕· [PATCH RFC net-next v3 0/5] tls: perform TLS 1.3 KeyUpdate in the kernel · Martin Belanger (Dell)"
    points:
      - label: 现状
        text: kTLS 把 TLS 记录层（record layer，负责加密分帧的那一层）下沉进内核，用户态库（GnuTLS / OpenSSL）和内核用户（NVMe/TCP、sunrpc）只管收发字节流。
      - label: 痛点
        text: kTLS 不会处理 TLS 1.3 的 KeyUpdate：从不主动发，收到就把 socket 卡住等应用装新密钥，也不强制密钥用量上限。而 2026 年 7 月发布的 RFC 9846（替代 RFC 8446）把上限写成 MUST：撞限前必须换密钥或断连。长连接小记录场景（NVMe/TCP 一条命令至少一条记录）快则 10 分钟撞限。
      - label: 方案
        text: 5 个补丁让 kTLS 双向处理 KeyUpdate：发送侧到 2^24 记录限自动发，接收侧收到就用已注册的 traffic secret 原地换密钥。socket 注册 secret 后启用新行为，不注册则一切照旧。
      - label: 为什么
        text: KeyUpdate 只能在记录层做——2^24 是记录计数，只有内核记录层看得清拆分合并后的真实计数（作者实测按 send 次数猜，1MB I/O 下能差 21 倍）；且 KeyUpdate 必须嵌在记录流的精确位置：用旧密钥加密，之后的记录立刻换新密钥。
      - label: 效益
        text: NVMe/TCP、sunrpc 这类没法自己装密钥的内核用户，连接不再被合规对端 stall；GnuTLS / OpenSSL 装 kTLS 密钥时可以顺手注册 secret，tlshd 走 QUIC 同款回调拿到 secret。
      - label: 下一步
        text: 仍是 RFC 阶段，selftests 已带 KeyUpdate 用例；用户态库与握手代理接上注册接口后即可闭环。
    verdict: 标准从 SHOULD 变 MUST 的那天，「能跑」和「合规」就分家了——这个系列补的是合规课。
    link: "https://lore.kernel.org/netdev/<20261030-keyupdate-rfc-v3-0-8e1e32226e51@gmail.com>/"

  - type: divider
    label: "📰 media"
    kind: section

  - type: highlight
    title: "★ 高通新 ISP 上游化继续：CAMSS 支持 Hawi 与 Maili 到 v3"
    meta: "〔10-30 20:43 北京〕· [PATCH v3 0/5] Add CAMSS support for Qualcomm Hawi and Maili · Nihal Kumar Gupta (Qualcomm)"
    points:
      - label: 定位
        text: 高通新一代平台的相机子系统——Hawi（Snapdragon 8 Elite Gen 6）与 Maili 共用同一套 ISP IP，差别只在 CSIPHY（MIPI CSI-2 物理层）数量：6 对 5。
      - label: 做法
        text: 5 补丁按维护者分三组：I2C CCI 绑定、CSIPHY 驱动（qcom-mipi-csi2）、CAMSS 驱动与 DTS。拓扑规模 6x CSIPHY / 3x CSID / 3x VFE（每个 5 路 RDI）外加 2x VFE Lite，依赖 Kaanapali CAMSS v23 系列。
      - label: 效益
        text: 新平台相机链路上游化再下一城；同平台的 VFE 1080 支持与 DT overlay 也在并行评审。
    relevance: "和你相关：多 Sensor bring-up 时，CAMSS 的 CSIPHY→CSID→VFE 分层就是最标准的上游参照系。"
    link: "https://lore.kernel.org/linux-media/<20261030-hawi-maili-camss-v3-0-9742bca8cef2@oss.qualcomm.com>/"

  - type: highlight
    title: "★ dma-buf system_heap 补上兄弟们都有的检查：拒绝 MAP_PRIVATE 映射"
    meta: "〔10-31 04:44 北京〕· [PATCH] dma-buf: system_heap: Reject private mappings in system_heap_mmap() · Chris Wiseman (Google)"
    points:
      - label: 定位
        text: dma-buf system heap 的 mmap 路径少了一个同类分配器都有的检查——cma_heap、udmabuf、drm shmem、ttm 全都拒绝非共享映射，唯独它漏了。
      - label: 做法
        text: 对不带 VM_SHARED/VM_MAYSHARE 的映射直接返回 -EINVAL。原来的行为是 remap_pfn_range 先成功，之后 CPU 写入走 do_wp_page() 静默复制出匿名私有页——写永远到不了底层 buffer，共享双方看到的数据就此分叉。
      - label: 效益
        text: 修掉一类「写了个寂寞」的静默数据不一致；带 Fixes 标签并 Cc stable，会回移植到稳定树。
    relevance: "和你相关：camera 管线跨设备共享 dma-buf 是日常，这类 bug 的典型表现是「偶发整帧旧数据」，极难定位。"
    link: "https://lore.kernel.org/linux-media/<18e3697ad6321d35.3137322e32332e3235332e313736.e98e6.0000sendgmr@google.com>/"

  - type: divider
    label: "📰 DRM"
    kind: section

  - type: highlight
    title: "★ RK3568 点亮 eDP：Rockchip 显示输出补齐最后一块主流接口"
    meta: "〔10-30 14:49 北京〕· [PATCH v4 0/6] Add eDP support for RK3568 · Damon Ding (Rockchip)"
    points:
      - label: 定位
        text: Rockchip RK3568 的显示输出路径——eDP（embedded DisplayPort，笔记本与平板屏的主流接口）此前一直缺席。
      - label: 做法
        text: 6 补丁覆盖 eDP PHY 与控制器绑定、驱动使能和 DTS 节点；已在 RK3568 EVB1 搭配 LG LP079QX1 面板实测点亮，面板挂在 aux-bus 下按标准 edp-panel 绑定描述。
      - label: 效益
        text: RK3568 在 DSI / HDMI / LVDS 之外补齐 eDP，屏选型面更宽；v4 已过多轮评审，形态接近合入。
    relevance: "和你相关：与 RK3588 同族的显示栈，eDP 的 PHY / 控制器 / aux-bus 三段式结构可以直接对照着看。"
    link: "https://lore.kernel.org/dri-devel/<20261030064905.2248999-1-damon.ding@rock-chips.com>/"

  - type: divider
    label: "📰 Rust"
    kind: section

  - type: highlight
    title: "★ Rust PCI 子系统长出 SR-IOV：token + guard 编码 VF 生命周期"
    meta: "〔10-31 01:13 北京〕· [PATCH v5 0/9] Add Rust PCI SR-IOV support · John Hubbard / Peter Colberg / Zhi Wang (NVIDIA)"
    points:
      - label: 定位
        text: Rust 内核绑定的 PCI 层——SR-IOV（单根 I/O 虚拟化，一块物理卡虚拟出多份 VF 分给虚拟机）第一次有了 Rust 抽象。
      - label: 做法
        text: 9 补丁新增 rust/kernel/pci/iov.rs（387 行）：驱动实现 sriov_enable / sriov_disable 回调，拿到 pinned 驱动数据与操作 token；enable 返回 guard，后续步骤失败自动回收 VF，成功则由 VfRegistration 持有到底。样例驱动在 QEMU 82576 仿真上演示 PF/VF。
      - label: 效益
        text: nova-core（NVIDIA 开源 GPU 驱动）是首个目标用户；typed PF registration 设计来自 Danilo Krummrich，v5 按评审意见收尾细节。
    relevance: "和你相关：token / guard 这套「用类型系统编码生命周期」的手法是 Rust 进内核的核心卖点，写 C 驱动时也能借鉴这个心智模型。"
    link: "https://lore.kernel.org/dri-devel/<20261030171230.196717-1-xinmengs@nvidia.com>/"

  - type: divider
    label: "📰 block"
    kind: section

  - type: highlight
    title: "★ NVMe passthrough 学会吃 dma-buf：io_uring 全链路零拷贝再进一步"
    meta: "〔10-30 09:45 北京〕· [PATCH v3 0/5] dma-buf backed NVMe passthrough I/O · Anuj Gupta"
    points:
      - label: 定位
        text: io_uring uring_cmd → block → NVMe 的缓冲区传递链——passthrough I/O 此前只认普通内存，不认 dma-buf 注册缓冲区。
      - label: 做法
        text: 5 补丁分层推进：io_uring 固定缓冲区导入加 flags、调用方显式 opt-in dma-buf；block 层在 blk_rq_map_user_iov() 学会映射 dma-buf iterator；NVMe 命名空间字符设备启用，并显式拒绝超过 4GiB 的 dma-buf。
      - label: 效益
        text: GPU 显存直写 NVMe 这类零拷贝通路（GPUDirect Storage 路线）在内核通用路径上又少一个拷贝点；v3 已按 Christoph / Pavel 的评审拆层并补齐错误语义。
    relevance: "和你相关：dma-buf 已从图形栈的内部货币变成全内核硬通货——camera、显示、存储都在围着它转。"
    link: "https://lore.kernel.org/linux-block/<20261030014540.3065403-1-anuj1072538@gmail.com>/"

  - type: divider
    label: "📰 fs"
    kind: section

  - type: highlight
    title: "★ io_uring 补 utimensat：复制工具白捡 22%～45%"
    meta: "〔10-30 20:40 北京〕· [RFC PATCH 0/3] io_uring: add IORING_OP_UTIMENSAT · Méven Car (KDE)"
    points:
      - label: 定位
        text: io_uring 的 opcode 家族又缺一员——utimensat(2)（设置文件时间戳），复制工具保留元数据的最后一步。
      - label: 做法
        text: patch 1 把 filename_utimensat() 从 do_utimes_path() 拆出来供复用；patch 2 加 opcode；patch 3 是 RFC 核心：声明 FS_SETATTR_TIMES_NOWAIT 的文件系统走 inline 快速路径（LOOKUP_CACHED + trylock），tmpfs 率先支持，2000 次设置从 19-29ms 降回 6.4-6.8ms，与系统调用持平。
      - label: 效益
        text: 原型实测：16 线程设置元数据，NFS 复制快 22%、SMB 快 45%；一个文件一条 linked chain（WRITE→UTIMENSAT→CLOSE）就能收工。
    relevance: "和你相关：ext4 / xfs / btrfs 因 journal 事务无法声明 NOWAIT——日志与快速路径的天然矛盾，值得记住这个反例。"
    link: "https://lore.kernel.org/linux-mm/<20261030123945.1704118-1-meven@kde.org>/"

  - type: more
    title: "更多动态"
    items:
      - link: "https://lore.kernel.org/dri-devel/<20261030211928.45761-1-robin.clark@oss.qualcomm.com>/"
        text: "[PATCH v4 00/19] drm/msm/a8xx: GPU state capture support——高通新 GPU 的崩溃现场抓取"
        time: "10-31 05:20"
      - link: "https://lore.kernel.org/dri-devel/<20261030-drm-reset-state-flag-v7-0-4e55eaeae683@kernel.org>/"
        text: "[PATCH v7 00/16] drm: Add DRM_MODE_ATOMIC_RESET flag——给用户态显式重置 atomic 状态的入口"
        time: "10-30 18:27"
      - link: "https://lore.kernel.org/lkml/<20261030212112.2598640-1-seanjc@google.com>/"
        text: "[PATCH v4 00/23] KVM: Fix+harden against bad uaccess using dying VM——10-28 头条的 v4 滚动"
        time: "10-31 05:21"
      - link: "https://lore.kernel.org/linux-media/<20261030104806.1223991-1-tarang.raval@siliconsignals.io>/"
        text: "[PATCH v5 00/15] media: i2c: os05b10: Refactor driver and Add new features"
        time: "10-30 18:48"
      - link: "https://lore.kernel.org/linux-media/<20261030205229.9309-1-tim.heyne@firestrike.de>/"
        text: "[PATCH] media: i2c: ov8865: Allow fine-grained analogue gain steps"
        time: "10-31 04:54"
      - link: "https://lore.kernel.org/linux-mm/<20261030205418.341214-1-shakeel.butt@linux.dev>/"
        text: "[PATCH v2 0/5] memcg: clean up memory.high enforcement"
        time: "10-31 04:54"
      - link: "https://lore.kernel.org/linux-mm/<20261029-fix-split_folio_to_order-race-v1-1-a483c7451b0d@nvidia.com>/"
        text: "[PATCH] mm/huge_memory: prevent losing PG_waiters in __split_folio_to_order()"
        time: "10-30 10:09"
      - link: "https://lore.kernel.org/linux-rt-devel/<20261030153617.329733-1-neelx@suse.com>/"
        text: "[PATCH] btrfs: fix a livelock in wait_for_commit() on PREEMPT_RT"
        time: "10-30 23:36"

  - type: divider
    label: "📌 机制雷达：今天值得记住的 4 条跨域改动"
    kind: primary
  - type: toc
    items:
      - label: connector reset 删除
        text: 见头条——KMS reset 退役三部曲终章，37 补丁树级迁移后删钩子
      - label: DRM_MODE_ATOMIC_RESET v7
        text: 给用户态一个显式「重置 atomic 状态」的 flag，16 补丁，与 connector 迁移互为表里 · <a href="https://lore.kernel.org/dri-devel/<20261030-drm-reset-state-flag-v7-0-4e55eaeae683@kernel.org>/">原文</a>
      - label: KVM uaccess v4
        text: 10-28 头条的 v4 滚动：23 补丁继续加固 dying VM 的 uaccess 与 memslot 拆除 · <a href="https://lore.kernel.org/lkml/<20261030212112.2598640-1-seanjc@google.com>/">原文</a>
      - label: rxarray 进 linux-next
        text: Rust 侧 xarray 包装独立成树申请进 next，Rust 数据结构基建再落一子 · <a href="https://lore.kernel.org/rust-for-linux/<f2df460b-bce2-47f5-97cf-d70773876019@kernel.org>/">原文</a>

  - type: divider
    label: "📖 本期概念速查"
    kind: primary
  - type: toc
    items:
      - label: drm_connector / atomic_create_state
        text: connector 是 KMS 里代表「一个显示接口」的对象；atomic_create_state 负责创建它的初始软件状态——无副作用、可失败返回错误，与一身二任的旧 reset 钩子相对
      - label: kTLS / KeyUpdate
        text: kTLS 把 TLS 记录层放进内核；KeyUpdate 是 TLS 1.3 的在线换密钥机制，RFC 9846 把密钥用量上限从建议变成 MUST，到限必须换密钥或断连
      - label: SR-IOV PF / VF
        text: 单根 I/O 虚拟化：PF（物理功能）是管理面，负责开出 VF；VF（虚拟功能）是分给虚拟机或容器的轻量设备实例
      - label: io_uring opcode
        text: io_uring 里每个 opcode 对应一种系统调用的异步形态；UTIMENSAT 补齐后，复制类工具的「写数据→设时间→关文件」可以全在 ring 里完成

  - type: closing
    tagline: "如果对你有用，点个赞，或转给需要的朋友。"
    source: "数据来源：lore.kernel.org（全内核 13 列表）· 北京时间"
---
