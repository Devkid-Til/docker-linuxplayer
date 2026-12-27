---
title: "v4l2 迎来 mode-list sensor 框架：相机驱动告别「mode 表抄写」；drm/imagination 7 贴重构 VM bind 路径"
date: "2026-12-27"
desc: "12-27 雷达：v4l2-ml-sensor 5 贴落地新框架、ov2740 首个迁移；PowerVR 驱动 7 贴合 bind 路径修 UAF；net 流量 201 领跑全内核。"
column: "daily"
tags: ["media", "DRM", "mm", "net", "block", "fs", "Rust", "LSM", "arch", "rt", "PCI"]
blocks:
  - type: hook
    text: >-
      今天值得花 3 分钟看两件事：<strong>V4L2 上线 mode-list sensor 框架</strong>——相机驱动
      「抄 mode 表」的时代要落幕，ov2740 已第一个迁过去；以及 <strong>drm/imagination 7 贴大修</strong>，
      把 PowerVR 的 VM bind 路径整个合并重做，连修 UAF 和 unmap 死锁。

  - type: image
    src: "http://kernelplayer.oss-cn-beijing.aliyuncs.com/kernel-blog/2026-12-27/cover.png"
    alt: "封面 · 12月27日 · v4l2 新框架与 PowerVR VM bind 重构"

  - type: divider
    label: "📊 板块活跃度"
    kind: section
  - type: image
    src: "http://kernelplayer.oss-cn-beijing.aliyuncs.com/kernel-blog/2026-12-27/board-heat.png"
    alt: "板块活跃度条形图 · 12-27 近 24h"
  - type: paragraph
    text: >-
      近 24h 各板块真实计数：net 201 · DRM 78 · media 49 · fs 39 · mm 38 · block 30 ·
      PCI 12 · rt 10 · Rust 9 · arch 7 · LSM 2 · virtio 0（合计 473）。
      <strong>合并窗周日仍在收口</strong>——net 因 mlx5e IPsec 与 ipxlat 翻译继续霸榜；
      media 因 v4l2-ml-sensor 新框架和多颗 sensor 驱动跻身第三；virtio 连续三日 T24 静默。

  - type: divider
    label: "🎬 今日导读"
    kind: primary
  - type: toc
    items:
      - label: 头条
        text: V4L2 mode-list sensor 框架 5 贴——相机驱动告别 mode 表抄写
      - label: 板块
        text: drm/imagination 7 贴重构 VM bind 路径，修 UAF + unmap 死锁
      - label: 板块
        text: drm/msm/dp v4 6 贴收紧 HPD 状态与 PHY 生命周期
      - label: 板块
        text: mm 读ahead 大 folio RFC、binfmt_elf argv 批量访问
      - label: 板块
        text: aoe 修两个内存破坏、mlx5e IPsec 跨设备 SA Oops、ipxlat v3
      - label: 机制
        text: vmlinux.lds.h BOUNDED_SECTION 重构、cachefiles 11 贴修缓存错读
      - label: 速查
        text: v4l2-ml-sensor、GPUVM、VRR、MGLRU、FOREIGN_ALIGN

  - type: divider
    label: "💡 今日头条"
    kind: primary

  - type: headline
    title: "V4L2 迎来 mode-list sensor 框架：相机驱动不再各自抄 mode 表"
    meta: "〔12-26 19:41 北京〕· [PATCH 0/5] v4l2: Add v4l2 mode-list sensor helper/framework · Johannes Goede (Qualcomm)"
    points:
      - label: 现状
        text: V4L2 相机 sensor 驱动普遍自带一份「mode 表」——每颗 sensor 列几十种分辨率/帧率组合，再各写一遍 mode 切换、翻转（flip）、选区（get_selection）逻辑。ov5693、ov2740、imx 系列各写各的，框架层只管 v4l2_subdev 注册。
      - label: 痛点
        text: 同一套 mode 管理代码在几十颗 sensor 驱动里被复制粘贴，行为差异百出；flip 和 get_selection 的实现质量完全看驱动作者手感。ov2740 这次翻出来的问题（mode 切换 + flip + autosuspend 三件套）就是典型——修一处要动五贴。
      - label: 方案
        text: 5 贴落地 v4l2-ml-sensor（mode-list sensor）公共框架：1/5 建框架骨架，2/5 加 flip 支持，3/5 加 get_selection，4/5 补 CCI 寄存器访问 helpers，5/5 把 ov2740 整个迁过去当样板。
      - label: 为什么
        text: 把「mode 表 + 切换/翻转/选区」沉淀为框架，驱动只填参数表和差异钩子，行为自动一致；框架层可集中优化（如统一的 autosuspend 处理），不必每个驱动单独修。
      - label: 效益
        text: 新 sensor 驱动写作成本直降——照 ov2740 抄一份就行；老驱动逐批迁移（ov5693 系列 v4 已经在 review 中跟进）；userspace 见到的 flip/selection 行为跨驱动一致。
      - label: 下一步
        text: 看 imx/ov 系列何时跟进迁移；框架能力是否再扩（如 hblank/vblank 限制、像素率边界）。camera 方向读者值得跟——这是 v4l2 子系统「沉淀公共逻辑」的最新一步。
    verdict: "V4L2 子系统开始像 DRM 那样沉淀「模式管理」公共逻辑——sensor 驱动的「体力活」被框架吃掉，驱动作者能聚焦差异点。"
    link: "https://lore.kernel.org/linux-media/<20261226114140.45586-1-johannes.goede@oss.qualcomm.com>/"

  - type: divider
    label: "📰 media"
    kind: section

  - type: highlight
    title: "★ drm/imagination 7 贴 v2：PowerVR 驱动重构 VM bind 路径，修 UAF + unmap 死锁"
    meta: "〔12-27 03:06 北京〕· [PATCH v2 0/7] drm/imagination: Fix and consolidate the VM bind paths"
    points:
      - label: 定位
        text: PowerVR GPU 驱动的 GPUVM（GPU 虚拟内存管理）bind/unbind 路径——v1 散落在 map/unmap/bind 三处，存在 use-after-free（4/7）与 unmap_all 死锁（6/7）两个真 bug。
      - label: 做法
        text: 1/7 在释放 bind 资源前先同步冲刷 MMU；2/7 切 GPUVM 到 immediate mode；3/7 移除 map/unmap 周围的 reservations 锁；4/7 修 GEM 在 MMU flush 前被释放的 UAF；5/7 把 MMU op context 的 init/fini 从 allocation 拆出；6/7 修 pvr_vm_unmap_all() 死锁；7/7 把 map/unmap 合并进单一 bind 路径。
      - label: 效益
        text: 两个真 bug 闭环；后续 GPUVM 改动只动一条路径，维护成本下降。Imagination GPU（如 TI AM62、StarFive JH7110）用户直接受益。
    relevance: "GPU 驱动的内存管理路径是 UAF 高发区——这套「先同步 MMU、再合并路径」的修法是同类问题的标准动作。"
    link: "https://lore.kernel.org/linux-media/<20261227-pvr-vm-bind-v3-prep-v2-0-fb534da51a76@gmail.com>/"

  - type: highlight
    title: "★ SK Hynix Hi-1337 / OmniVision OV08A10 / Sony IMX175 / Himax HM2051：四颗新 sensor 驱动同日上路"
    meta: "〔12-26 多个时间〕· linux-media 新 sensor 集中入场"
    points:
      - label: 定位
        text: v4l2 i2c sensor 驱动层——四颗 CMOS sensor 同日推进，其中 Hi-1337 是 SK 海力士首次进入内核 sensor 列表（含 dt-bindings）。
      - label: 做法
        text: Hi-1337（SK Hynix）含绑定文档与驱动两贴；OV08A10（OmniVision）单贴补全；IMX175（Sony）3 贴系列；HM2051（Himax）v3 迭代。
      - label: 效益
        text: v4l2 支持矩阵继续扩张；四颗都集中在手机/嵌入式常见 SKU，下游 SoC 平台（高通、联发科）有望直接用。
    relevance: "正在做 camera 驱动的读者：Hi-1337 的 dt-bindings 与驱动结构是不错的参考样板。"
    link: "https://lore.kernel.org/linux-media/<20261226-hi1337-v1-0-0304832682ab@dxdmail.cc>/"

  - type: highlight
    title: "★ ov5693 v4 5 贴：修 mode 切换 + flip + autosuspend 三件套"
    meta: "〔12-27 02:08 北京〕· [PATCH v4 0/5] media: i2c: ov5693: Fix mode changes, flips and autosuspend"
    points:
      - label: 定位
        text: Omnivision ov5693 sensor 驱动——mode 切换时序、图像翻转、运行时电源管理三个交互密集的点。
      - label: 做法
        text: v4 已迭代到第 4 版，集中修：模式切换期间避免拉错 flip 状态、stream stop 时用 pm_runtime_put_autosuspend 正确释放、autosuspend 与 mode 切换的竞态。
      - label: 效益
        text: 修一个驱动 = 给所有 mode 切换型 sensor 提供「如何和 runtime PM 协作」的范例；正是 v4l2-ml-sensor 框架要消灭的那类重复劳动。
    relevance: "和上面的 v4l2-ml-sensor 框架是「一体两面」——框架没落地前，老驱动还得这样一处处修。"
    link: "https://lore.kernel.org/linux-media/<20261226180506.28338-1-leonid.shutov.main@gmail.com>/"

  - type: divider
    label: "📰 DRM"
    kind: section

  - type: highlight
    title: "★ drm/msm/dp v4 6 贴：收紧 HPD 状态追踪、PHY 生命周期与 IRQ 派发"
    meta: "〔12-26 07:29 北京〕· [PATCH v4 0/6] drm/msm/dp: fix HPD state tracking, PHY lifecycle, and external/IRQ HPD"
    points:
      - label: 定位
        text: 高通 MSM DisplayPort 驱动的热插拔（HPD）与 PHY 状态机——前几版在插拔抖动、外部 HPD、runtime PM 交界处露过多次竞态。
      - label: 做法
        text: 1/6 追踪 DP_SINK_COUNT 能力并同步 prev_sink_count；2/6 修 HPD plugged、AUX 门控、runtime PM 三者关系；3/6 跨 link unprepare 保持 PHY 初始化；4/6 EDID 缺失时按需重读；5/6 外部 HPD 时屏蔽内部检查；6/6 把原生 IRQ_HPD 直派到 msm_dp_irq_hpd_handle()。
      - label: 效益
        text: 笔记本/平板 eDP/DP 插拔稳定性提升；给「外部 HPD 桥」（Type-C 转 DP）场景铺路。
    relevance: "做显示链路的读者：HPD 状态机是 DP 驱动最脆弱的一环，这套「显式追踪 + 直派 IRQ」的写法值得对照。"
    link: "https://lore.kernel.org/dri-devel/<20261225232936.23323-1-gianfranco.mariotti94@gmail.com>/"

  - type: highlight
    title: "★ drm/amd/display：恢复 VRR 下的 flip 节流，让长帧提前结束"
    meta: "〔12-27 01:04 北京〕· [PATCH 0/2] drm/amd/display: Flips that wait for the longest frame with VRR"
    points:
      - label: 定位
        text: AMD DCN（Display Core Next）的 VRR（可变刷新率）通路——此前为修另一个 bug 砍掉了 flip 节流，副作用是 flip 不再等最长帧，造成卡顿。
      - label: 做法
        text: 1/2 恢复 DCN 在 VRR 下的 flip 节流；2/2 允许 flip 让 BTR（帧边界）提前结束——等不到最长帧也能交。
      - label: 效益
        text: VRR 显示器下的游戏/视频流畅度回归；为后续「flip 驱动 BTR」的精细调度打底。
    relevance: "对显示时序敏感的读者：VRR 的「等帧」策略是体验关键，这次是把砍过头的功能补回来。"
    link: "https://lore.kernel.org/dri-devel/<20261226-amdgpu-vrr-flips-v1-0-7e801f9b0810@gmail.com>/"

  - type: highlight
    title: "★ drm/exynos 三连修：fimd / decon7 / dpi 的拆除顺序与引用泄漏"
    meta: "〔12-26 19:48 北京〕· 三组 drm/exynos 修复系列"
    points:
      - label: 定位
        text: 三星 Exynos DRM 驱动的 fimd / decon7 / dpi 三处——移除顺序错误与 OF 节点引用计数泄漏，老问题但最近被集中翻出来。
      - label: 做法
        text: fimd 修 teardown 顺序与 exynos_dpi_bind() 返回值未检查；decon7 修拆除顺序与 DPI 绑定错误的清理；dpi 修 panel_node 的 OF 引用计数泄漏，并把 panel 引用生命周期绑到 device probe。
      - label: 效益
        text: 模块移除/重载路径的稳定性提升；OF 引用计数合规，便于后续内核升级。
    relevance: "做 ARM SoC display 的读者：「remove 顺序」和「OF 引用计数」是 review 高频被点名的两类问题。"
    link: "https://lore.kernel.org/dri-devel/<20261226-drm-exynos-dpi-lifecycle-v1-0-caa6323f5202@gmail.com>/"

  - type: divider
    label: "📰 mm"
    kind: section

  - type: highlight
    title: "★ mm/readahead RFC：初始读ahead 窗口直接用大 folio"
    meta: "〔12-26 12:28 北京〕· [RFC PATCH v1 0/2] mm/readahead: use large folios for initial windows"
    points:
      - label: 定位
        text: 页缓存读ahead 子系统——当前初始窗口用小 folio，大文件顺序读的 IO 粒度和 metadata 开销还有压缩空间。
      - label: 做法
        text: 1/2 把异步读ahead 标记从前一个 folio 中拿出来；2/2 初始读ahead 窗口直接分配大 folio。
      - label: 效益
        text: 大文件顺序读的页分配次数减少；为 folio 全面替代 page 的迁移又进一步。
    relevance: "做存储/文件的读者：folio 化的「长尾」就剩这些路径，每一个 RFC 都是 folio 全量化的铺路石。"
    link: "https://lore.kernel.org/linux-mm/<20261226042743.1976694-1-chizhiling@163.com>/"

  - type: highlight
    title: "★ binfmt_elf：x86-64 原生批量访问 argv"
    meta: "〔12-27 02:47 北京〕· [PATCH] binfmt_elf: Batch argv accesses on native x86-64"
    points:
      - label: 定位
        text: ELF 加载器在 execve 路径上逐条拷贝 argv——长参数列表下逐次 access_ok 检查浪费明显。
      - label: 做法
        text: x86-64 原生路径下把 argv 拷贝改为批量访问，减少重复的地址合法性检查。
      - label: 效益
        text: 微优化但路径热（每次 exec 都走）；为后续其他架构推广做样板。
    relevance: "系统调用/exec 路径的微优化，收益小但普适——所有进程都受益。"
    link: "https://lore.kernel.org/linux-mm/<20261226184613.441731-1-nenkov2004@gmail.com>/"

  - type: highlight
    title: "★ MGLRU：look_around 时同步更新 memcg Bloom filter"
    meta: "〔12-26 21:39 北京〕· [PATCH] mm/mglru: update vma->vm_mm's memcg Bloom filter in lru_gen_look_around"
    points:
      - label: 定位
        text: MGLRU（多代 LRU）回收路径——lru_gen_look_around 扫描 VMA 时，memcg Bloom filter 的过期信息会让后续 memcg 回收选错目标。
      - label: 做法
        text: look_around 顺手把 vma->vm_mm 的 memcg Bloom filter 同步更新。
      - label: 效益
        text: memcg 场景下回收精度提升，减少「扫了一堆不该扫的页」的开销。
    relevance: "用 memcg 做容器/多租户隔离的读者：MGLRU + memcg 的组合需要这种细节修正才能稳定。"
    link: "https://lore.kernel.org/linux-mm/<eae7391a-adcb-4ac1-aabb-415a69786a7a@gmail.com>/"

  - type: divider
    label: "📰 block / net"
    kind: section

  - type: highlight
    title: "★ aoe v2：修两个内存破坏——锁内 tear down + 限帧分片"
    meta: "〔12-27 06:22 北京〕· [PATCH v2 0/2] aoe: two fixes for memory corruption"
    points:
      - label: 定位
        text: ATA over Ethernet 驱动的帧列表管理——aoedev_downdev() 在未持锁下 tear down，触发内存破坏；帧分片超限可能写越界。
      - label: 做法
        text: 1/2 在 d->lock 保护下做 aoedev_downdev() 的帧列表清理；2/2 限制写帧在 MAX_SKB_FRAGS 个 bio 段以内。
      - label: 效益
        text: 修两个真实内存破坏场景，让 aoe 在异常关闭路径上不再崩。
    relevance: "用 AoE 做块设备的场景（数据中心老协议仍有用户）：这是难得的「协议驱动修内存破坏」案例。"
    link: "https://lore.kernel.org/linux-block/<20261226222223.1613814-1-qwe.aldo@gmail.com>/"

  - type: highlight
    title: "★ mlx5e IPsec 两连修：跨设备 SA Oops + 解密路径 NULL 引用"
    meta: "〔12-27 01:50 北京〕· [PATCH net v2 1/2] net/mlx5e: IPsec, fix NULL deref on xmit of a decrypted packet"
    points:
      - label: 定位
        text: Mellanox mlx5e 驱动的 IPsec 卸载路径——跨设备 SA（安全联盟）查找与解密报文 xmit 路径上的两个真实崩溃。
      - label: 做法
        text: 1/2 解密报文 xmit 时校验 SA 所属设备；2/2 跨设备 SA 场景下避免 Oops。
      - label: 效益
        text: IPsec 卸载在企业网络常用——这两个 crash 的修复直接影响生产稳定性。
    relevance: "用 mlx5e + IPsec 的数据中心用户：这是 v2 已收敛的修复，可重点关注 stable 回移。"
    link: "https://lore.kernel.org/netdev/<1a86ebd3-7078-48a1-abef-3704d5b976f7@corp.free.fr>/"

  - type: highlight
    title: "★ ipxlat v3：IPv4/IPv6 头部与传输层翻译"
    meta: "〔12-27 00:50 北京〕· [RFC net-next v3 08/15] net: ipxlat: add IPv4/IPv6 header and transport translation"
    points:
      - label: 定位
        text: 内核网络栈的 4/6 翻译层——NAT64/464XLAT 场景的协议转换当前靠 netfilter 模块，开销和灵活度都不够。
      - label: 做法
        text: v3 系列 15 贴，加 ipxlat 模块做 IPv4/IPv6 头部与传输层翻译（TCP/UDP/ICMP）。
      - label: 效益
        text: 464XLAT 移动网络与 IPv6-only 数据中心的翻译路径有望脱离 netfilter 复杂规则；为内核原生 4/6 翻译打底。
    relevance: "IPv6 过渡还在持续推进——做运营商/数据中心网络的读者值得关注这条线。"
    link: "https://lore.kernel.org/lkml/<none-0e56b8b795b115192462e48ac0e3a52bde609432>/"

  - type: divider
    label: "📌 机制雷达"
    kind: primary
  - type: toc
    items:
      - label: "vmlinux.lds.h BOUNDED_SECTION 重构"
        text: "6 贴把 BOUNDED_SECTION_* 宏从 vmlinux.lds.h 拆出到 bounded_sections.lds.h，并强制 i386 section ALIGN(8)——链接脚本可维护性 · <a href=\"https://lore.kernel.org/linux-arch/<20261226-vmlinux-lds-v3-0-245fba1c80de@gmail.com>/\">原文</a>"
      - label: "cachefiles/fscache/netfs 11 贴"
        text: "修「缓存错读」——backing file 出洞后记录到磁盘，避免读到陈旧数据 · <a href=\"https://lore.kernel.org/linux-fsdevel/<790426ed-e323-457c-b8e2-4704cb74897e@clyso.com>/\">原文</a>"
      - label: "dma-buf/sw_sync"
        text: "信号 timeline 改用 dma_fence_get_rcu()，修复 RCU 路径下的 fence 引用 · <a href=\"https://lore.kernel.org/dri-devel/<20261225230005.13541-1-muniquefeitoz4@gmail.com>/\">原文</a>"
      - label: "rust alloc FOREIGN_ALIGN"
        text: "Box<ZST> 的 FOREIGN_ALIGN 保留——Rust 侧零大小类型对齐语义修正 · <a href=\"https://lore.kernel.org/rust-for-linux/<20261226143943.1806-1-kerem300yt@gmail.com>/\">原文</a>"
      - label: "apparmor find_attach UAF"
        text: "xattr 检查后 find_attach() 的 use-after-free 修复 · <a href=\"https://lore.kernel.org/linux-security-module/<20261226023209.117129-1-maguicai@kylinos.cn>/\">原文</a>"

  - type: divider
    label: "📖 本期概念速查"
    kind: primary
  - type: toc
    items:
      - label: "v4l2-ml-sensor"
        text: "V4L2 mode-list sensor 公共框架——把 sensor 的 mode 表 / flip / selection 沉淀到框架层，驱动只填参数。"
      - label: "GPUVM"
        text: "GPU 虚拟内存管理——管理用户态到 GPU 的地址映射与 bind/unbind，是显存 UAF 的高发区。"
      - label: "VRR"
        text: "Variable Refresh Rate 可变刷新率——显示器跟随 GPU 出帧节奏刷新，避免撕裂和卡顿。"
      - label: "MGLRU"
        text: "Multi-Generational LRU——按「代」组织页回收，比传统 active/inactive LRU 更精准。"
      - label: "FOREIGN_ALIGN"
        text: "Rust 内核绑定里的对齐语义——保持 C 侧结构对齐要求，跨语言边界的一致性保证。"
      - label: "ipxlat"
        text: "IPv4/IPv6 翻译层——内核原生的 4/6 协议翻译，服务 NAT64 / 464XLAT 过渡场景。"

  - type: more
    title: "更多动态"
    items:
      - link: "https://lore.kernel.org/linux-media/<4c44ef5f-28da-4659-af61-fdbf8ac64386@oss.qualcomm.com>/"
        text: "Himax HM2051 sensor 驱动 v3 评审中"
        time: "12-26 22:12"
      - link: "https://lore.kernel.org/linux-media/<CAKrjPiVZxehQy3e4dAec9QkNMBpGyr0DnrNXgdv7skUwVmErrg@mail.gmail.com>/"
        text: "OmniVision OV08A10 sensor 驱动评审中"
        time: "12-26 23:25"
      - link: "https://lore.kernel.org/linux-media/<bcce53fb-36f3-4185-b928-55c63a98e8d3@kernel.org>/"
        text: "Sony IMX175 sensor 驱动评审中"
        time: "12-26 23:12"
      - link: "https://lore.kernel.org/dri-devel/<20261226-drm-exynos-fimd-fixes-v1-0-0926487bf05e@gmail.com>/"
        text: "drm/exynos fimd 修 teardown 顺序与 DPI bind 错误处理"
        time: "12-26 19:48"
      - link: "https://lore.kernel.org/dri-devel/<20261226-drm-exynos-decon7-fixes-v1-0-96addf831c89@gmail.com>/"
        text: "drm/exynos decon7 修 teardown 与 bind 错误处理"
        time: "12-26 19:48"
      - link: "https://lore.kernel.org/dri-devel/<cover.1798282399.git.j@gnu.org>/"
        text: "drm/fb-helper v7：跨 restore/pan 保持 blanked 输出关闭"
        time: "12-26 19:16"
      - link: "https://lore.kernel.org/dri-devel/<20261225233127.23390-1-gianfranco.mariotti94@gmail.com>/"
        text: "drm/msm/dp：支持非 aux-bus 的 eDP 面板与桥"
        time: "12-26 07:31"
      - link: "https://lore.kernel.org/netdev/<20261226191008.298169-1-albu.victor.m@gmail.com>/"
        text: "net: natsemi 处理 suspended 设备的 netdev_close"
        time: "12-27 03:11"

  - type: closing
    tagline: "如果对你有用，点个赞，或转给需要的朋友。"
    source: "数据来源：lore.kernel.org（全内核 13 列表）· 数据截至 12-27 06:44 北京"
