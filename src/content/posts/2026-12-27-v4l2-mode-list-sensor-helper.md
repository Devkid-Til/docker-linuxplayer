---
title: "V4L2 传感器迎来公共骨架：mode-list helper 进场，ov2740 首个迁移；PowerVR VM bind 同日 7 贴排雷"
date: "2026-12-27"
desc: "12-27 雷达：高通 5 贴给 V4L2 sensor 驱动造公共框架 v4l2-ml-sensor，ov2740 首个迁移；drm/imagination VM bind 修 UAF + 归并路径 v2；v7.5 合并窗持续。"
column: "daily"
tags: ["media", "DRM", "mm", "net", "fs", "block", "Rust", "arch", "sched", "PCI", "LSM"]
blocks:
  - type: hook
    text: >-
      今天值得花 3 分钟看两件事：<strong>V4L2 sensor 驱动有了公共骨架</strong>——高通 5 贴新框架
      v4l2-ml-sensor 把 mode 列表、flip、selection 全部沉到核心，ov2740 首个迁移；以及
      <strong>drm/imagination VM bind 7 贴 v2</strong>，修 UAF、治 hang，为 v3 大重构铺路。

  - type: image
    src: "http://kernelplayer.oss-cn-beijing.aliyuncs.com/kernel-blog/2026-12-27/cover.png"
    alt: "封面 · 12月27日 · V4L2 传感器框架与 PowerVR VM bind"

  - type: divider
    label: "📊 板块活跃度"
    kind: section
  - type: image
    src: "http://kernelplayer.oss-cn-beijing.aliyuncs.com/kernel-blog/2026-12-27/board-heat.png"
    alt: "板块活跃度条形图 · 12-27 近 24h"
  - type: paragraph
    text: >-
      近 24h 各板块真实计数：net 201 · DRM 78 · media 49 · fs 39 · mm 38 · block 31 ·
      PCI 12 · rt 10 · Rust 9 · arch 7 · LSM 2 · virtio 0（合计 474）。
      <strong>合并窗第四日，net 仍居首、DRM/media 持续高热</strong>——V4L2 新框架与
      PowerVR VM bind 双头条同日落下，virtio 连续三日 T24 零流量。

  - type: divider
    label: "🎬 今日导读"
    kind: primary
  - type: toc
    items:
      - label: 头条
        text: V4L2 mode-list sensor helper 进场——5 贴新框架，ov2740 首个迁移
      - label: 头条
        text: drm/imagination VM bind v2 七贴——修 UAF、治 hang、归并 bind 路径
      - label: 板块
        text: SK Hynix Hi-1337 sensor 新驱动、vivid TPG stride 双补丁
      - label: 板块
        text: msm/dp HPD+链路训练+eDP 三系列 17 贴、exynos 三路拆解修复
      - label: 板块
        text: TCP loopback 38% 回归上报、nvmet-tcp TLS teardown 防 UAF
      - label: 板块
        text: mm readahead 大 folio RFC、aoe 内存腐蚀双贴、Rust DRM GEM 校验
      - label: 机制
        text: Apple M4 Pro/M4 Max/M5 KVM 支援、sched proxy donor 拆分、Landlock 网络权限讨论
      - label: 速查
        text: v4l2-ml-sensor、GPUVM、CCI、VRR、sched proxy、nested VM-Enter

  - type: divider
    label: "💡 今日头条"
    kind: primary

  - type: headline
    title: "V4L2 sensor 驱动迎来公共骨架：mode-list helper 5 贴进场，ov2740 首个迁移"
    meta: "〔12-26 19:41 北京〕· [PATCH 0/5] v4l2: Add v4l2 mode-list sensor helper/framework · Johannes Goede (Qualcomm)"
    points:
      - label: 现状
        text: V4L2 sensor 驱动（imx、ov、hi 系列）都要管自己的 mode 列表——每组分辨率对应一坨寄存器配置，加上 flip、selection、get_fmt 这些 ioctl 入口，每个驱动自己写一遍。ov2740 这种主流 sensor 驱动，三分之一到一半代码是这套模板。
      - label: 痛点
        text: 想加一个公共特性（比如 flip 支持），得把每个 sensor 驱动都改一遍；新写 sensor 驱动得把 mode 列表管理、selection、寄存器访问这套模板再抄一遍，错法各家不一。
      - label: 方案
        text: 高通 5 贴新框架 v4l2-ml-sensor：1/5 引入核心 helper（驱动只声明 mode 列表，框架接管标准 ioctl）；2/5 在框架里落地 flip 支持；3/5 落地 get_selection；4/5 把 ov2740 迁到 CCI（Camera Control Interface，I2C 寄存器访问的标准 helper）+ 5/5 迁到 v4l2-ml-sensor——前后对照证明模板能整段删掉。
      - label: 为什么
        text: 学 DRM 的 drm_panel / drm_bridge helper 模式——通用行为沉到核心，驱动只填差异化参数。先在 ov2740 一颗 sensor 上做完整迁移当样板，而不是一次性改一堆驱动。
      - label: 效益
        text: 新 sensor 驱动少写几百行模板；flip/selection 这类公共特性以后改框架一处即可；驱动作者聚焦寄存器配置和时序本身。
      - label: 下一步
        text: ov2740 迁移是否被 v4l2 维护者接受为样板是关键；如果走通，主流 sensor（imx219、imx708、ov5647 等）后续跟进值得期待。
    verdict: V4L2 子系统多年欠下的「公共骨架」账，今天有人正式开还——做 sensor/CSI 链路的人，这个框架的合并进度值得跟踪。
    link: "https://lore.kernel.org/linux-media/<20261226114140.45586-1-johannes.goede@oss.qualcomm.com>/"

  - type: headline
    title: "drm/imagination VM bind v2 七贴：修 UAF、治 hang、map/unmap 归并到单一 bind 路径"
    meta: "〔12-27 03:06 北京〕· [PATCH v2 0/7] drm/imagination: Fix and consolidate the VM bind paths"
    points:
      - label: 现状
        text: Imagination PowerVR GPU 主线驱动（drm/imagination）的 VM bind（GPU 虚拟地址空间绑定）路径还在演进期——map 与 unmap 走两条分支，bind 资源释放、MMU flush、reservation lock 的时序关系没收敛。
      - label: 痛点
        text: 三个具体问题：GEM 对象可能在 MMU flush 之前就被释放（UAF）；unmap 失败时 pvr_vm_unmap_all() 会死等；map/unmap 各自的 bind 路径让 v3 prep（GPUVM 更大重构）无处下手。
      - label: 方案
        text: v2 七贴：1/7 释放 bind 资源前同步并 flush MMU；2/7 GPUVM 切到 immediate 模式（GPUVM 是 DRM 给 GPU 驱动提供的虚拟地址管理框架）；3/7 map/unmap 路径不再持有 reservation lock；4/7 MMU op context 的 init/fini 与 allocation 拆开；5/7 修 GEM 在 MMU flush 前被释放的 UAF；6/7 修 unmap 失败时 pvr_vm_unmap_all() 死等；7/7 map/unmap 归并到单一 bind 路径。
      - label: 为什么
        text: 先修正确性（1-6），再做结构归并（7）——顺序很关键，归并路径建在已修好的时序上，避免在错的语义上做架构调整。
      - label: 效益
        text: UAF 与 hang 两类真实稳定性问题修掉；为 v3 prep 的 GPUVM 大重构铺路——bind 路径从「两条分支」收口到「单一入口」。
      - label: 下一步
        text: v3 prep 系列紧随其后；PowerVR 主线驱动的 uAPI 语义在入稳定前定干净，比事后兼容省一大截债。
    verdict: 新 GPU 驱动把 VM bind 在入主线稳定前修干净的标准动作——时序 → 正确性 → 结构，三步走。
    link: "https://lore.kernel.org/linux-media/<20261227-pvr-vm-bind-v3-prep-v2-0-fb534da51a76@gmail.com>/"

  - type: divider
    label: "📰 media"
    kind: section

  - type: highlight
    title: "★ SK Hynix Hi-1337 图像传感器新驱动进场"
    meta: "〔12-26 18:39 北京〕· [PATCH 0/2] media: i2c: Add SK Hynix Hi-1337 image sensor driver"
    points:
      - label: 定位
        text: V4L2 sensor 驱动层——SK Hynix Hi-1337 一颗 CMOS sensor 的主线支持。
      - label: 做法
        text: 两贴：1/2 dt-bindings、2/2 驱动本体；当日已收到评审回复讨论寄存器细节。
      - label: 效益
        text: 主流 sensor 型号补一个；给后续 v4l2-ml-sensor 迁移多了一个候选。
    relevance: "和你相关：做 camera 的，新 sensor 进主线的评审过程本身就是学习样本。"
    link: "https://lore.kernel.org/linux-media/<20261226-hi1337-v1-0-0304832682ab@dxdmail.cc>/"

  - type: highlight
    title: "★ vivid TPG crop 后 stride 错位同日双补丁"
    meta: "〔12-27 06:44 北京〕· [PATCH] media: vivid: Fix TPG stride after crop selection（等两贴）"
    points:
      - label: 定位
        text: vivid（V4L2 虚拟驱动，测试基准）TPG（test pattern generator）——crop 选择后 stride 没同步，输出图像错位。
      - label: 做法
        text: 两贴分别从不同路径修 stride 更新逻辑；syzbot 同期也报了 KASAN vmalloc-out-of-bounds，问题域吻合。
      - label: 效益
        text: vivid 是 V4L2 栈的自测基准，它修干净了整个子系统的回归测试才可信。
    relevance: "和你相关：用 vivid 做 V4L2 应用层测试的，这条影响你的 crop+stride 用例。"
    link: "https://lore.kernel.org/linux-media/<20261226224413.30575-1-manuamarillo833@gmail.com>/"

  - type: divider
    label: "📰 DRM"
    kind: section

  - type: highlight
    title: "★ AMD VRR 下 flip 等最长帧：恢复限流并允许提前结束"
    meta: "〔12-27 01:04 北京〕· [PATCH 0/2] drm/amd/display: Flips that wait for the longest frame with VRR"
    points:
      - label: 定位
        text: DRM 显示层——AMD DCN（display core next）下 VRR（variable refresh rate，可变刷新率）与 flip 的交互。
      - label: 做法
        text: 两贴：1/2 恢复 VRR 下的 flip 限流（throttling）；2/2 允许 flip 提前结束 BTR（below the range）帧——VRR 帧长动态，限流恢复后仍保留提前结束路径。
      - label: 效益
        text: VRR 显示下画面撕裂与延迟两个目标不再二选一；高刷新率游戏场景直接受益。
    relevance: "和你相关：做显示链路或折腾 VRR 的，AMD 这个 trade-off 是教科书案例。"
    link: "https://lore.kernel.org/dri-devel/<20261226-amdgpu-vrr-flips-v1-0-7e801f9b0810@gmail.com>/"

  - type: highlight
    title: "★ msm/dp 三系列 17 贴：HPD 状态追踪 + 链路训练 + eDP 无 aux-bus"
    meta: "〔12-26 07:25 北京〕· drm/msm/dp v4 6 贴 + v4 5 贴 + 0/2 非 aux-bus eDP"
    points:
      - label: 定位
        text: 高通 MSM DisplayPort 子系统的 HPD（hot-plug detect，热插拔检测）与链路训练路径——之前散在多个 workaround 里。
      - label: 做法
        text: 同日三系列：v4 6 贴修 HPD 状态追踪、PHY 生命周期、外部/IRQ HPD；v4 5 贴修链路训练、stream 状态、HPD IRQ 死锁；0/2 让 eDP 面板/桥不走 aux-bus 也能工作。
      - label: 效益
        text: msm/dp 在笔记本/手机 eDP 场景的兼容性收敛；HPD 状态机修干净后续问题好定位。
    relevance: "和你相关：做 Qualcomm 平台显示栈的，这三系列落地后 DP 问题排查路径会清晰很多。"
    link: "https://lore.kernel.org/dri-devel/<20261225232936.23323-1-gianfranco.mariotti94@gmail.com>/"

  - type: highlight
    title: "★ exynos 三路拆解：decon7/fimd/dpi 各自修 teardown 与错误处理"
    meta: "〔12-26 19:48 北京〕· [PATCH 0/3] exynos decon7 + [PATCH 0/2] fimd + [PATCH 0/2] dpi 三系列"
    points:
      - label: 定位
        text: 三星 Exynos 显示栈——decon7、fimd 两个显示控制器与共享的 dpi encoder 的拆卸顺序与 bind 错误处理。
      - label: 做法
        text: 三系列同日发出：decon_remove() 顺序 + dpi bind 返回值检查 + encoder cleanup；fimd_remove() 顺序 + exynos_dpi_bind() 返回值检查；dpi 层 panel_node 引用计数泄漏修复 + panel 引用生命周期绑到 device probe。
      - label: 效益
        text: rmmod/反复 probe 场景不再泄漏或崩溃；exynos 显示栈的错误路径终于对齐通用模式。
    relevance: "和你相关：写 platform 显示驱动的，这组拆解是 remove 顺序 + bind 错误处理的样板。"
    link: "https://lore.kernel.org/dri-devel/<20261226-drm-exynos-decon7-fixes-v1-0-96addf831c89@gmail.com>/"

  - type: divider
    label: "📰 net"
    kind: section

  - type: highlight
    title: "★ TCP loopback 吞吐掉 38%：回归报告指认 d59fc95be9d0"
    meta: "〔12-26 18:48 北京〕· [REGRESSION] tcp: loopback throughput down 38% with 4K reads since d59fc95be9d0"
    points:
      - label: 定位
        text: TCP 协议栈 loopback 路径——4K 读场景下吞吐从基线掉 38%，回归 bisect 指认 d59fc95be9d0。
      - label: 做法
        text: 报告者给出 4K 读模式下的实测数据与 bisect 结果；该 commit 触到 TCP 接收路径的某个判断，loopback 是首个暴露场景。
      - label: 效益
        text: loopback 是 IPC/服务网格/本机代理的骨干路径，回归一旦坐实要回退或修复。
    relevance: "和你相关：跑本机服务间通信（envoy、本机数据库、Unix socket over TCP）的，这条要盯。"
    link: "https://lore.kernel.org/netdev/<none-632906357a33f0f253fd8332dcb82e819e6443ab>/"

  - type: highlight
    title: "★ nvmet-tcp TLS 握手在 teardown 时被安全取消"
    meta: "〔12-26 19:41 北京〕· [PATCH v2 0/2] nvmet-tcp: cancel pending TLS handshakes safely on teardown"
    points:
      - label: 定位
        text: NVMe over TCP 的 TLS 层——target teardown 时正在进行的 TLS 握手没人取消，握手完成回调会访问已释放的对象。
      - label: 做法
        text: v2 两贴：1/2 net/handshake 层把 consumer 模块在 TLS 握手回调期间钉住；2/2 nvmet-tcp teardown 时主动取消 pending 握手。
      - label: 效益
        text: 修住一类真实 UAF；net/handshake 层的 pin 机制对其他 TLS 消费者（NVMe、TLS socket）也可复用。
    relevance: "和你相关：跑 NVMe/TCP 或写 TLS 消费内核模块的，这是 teardown 时序的样板。"
    link: "https://lore.kernel.org/netdev/<179828528297.375.18240648583500908070.nvmet-tcp-tls-teardown-v2-0@b4>/"

  - type: highlight
    title: "★ ovpn 禁止 TCP ULP 堆叠：防 kTLS/ulp 层错乱"
    meta: "〔12-26 19:27 北京〕· [PATCH net] ovpn: disallow TCP ULP stacking on ovpn sockets"
    points:
      - label: 定位
        text: OpenVPN 内核模块（ovpn）socket 层——上层再叠 kTLS 等 ULP（upper layer protocol）时状态机会乱。
      - label: 做法
        text: 单贴在 setsockopt 路径拒绝 TCP ULP 堆叠。
      - label: 效益
        text: 提早失败代替运行期错乱；ULP 堆叠语义在 ovpn 这种 VPN socket 上明确为不支持。
    relevance: "和你相关：用 ovpn + kTLS 组合前先确认内核版本是否含此拒绝逻辑。"
    link: "https://lore.kernel.org/netdev/<179828446712.377.14245712116673847307.ovpn-tcp-ulp-v1@b4>/"

  - type: divider
    label: "📰 mm"
    kind: section

  - type: highlight
    title: "★ readahead 大 folio RFC：初始窗口直接用大页"
    meta: "〔12-26 12:28 北京〕· [RFC PATCH v1 0/2] mm/readahead: use large folios for initial windows"
    points:
      - label: 定位
        text: mm 预读路径——初始预读窗口一直用小 folio 起步，再逐步放大；大 folio 的好处（少缺页、少 LRU 维护）没在第一时间拿到。
      - label: 做法
        text: RFC 两贴：1/2 把异步预读标记移出前一个 folio；2/2 初始预读窗口直接用大 folio。
      - label: 效益
        text: 顺序读密集型负载（备份、媒体流、大文件扫描）首发延迟降低；缺页次数同步下降。
    relevance: "和你相关：跑存储/媒体服务的，readahead 大 folio 化是近两年 mm 的明确方向。"
    link: "https://lore.kernel.org/linux-mm/<20261226042743.1976694-1-chizhiling@163.com>/"

  - type: highlight
    title: "★ MemAvailable 把 GPU pool 可收缩页算进去"
    meta: "〔12-26 12:34 北京〕· [RFC PATCH] mm: include shrinkable GPU pool pages in MemAvailable"
    points:
      - label: 定位
        text: /proc/meminfo 的 MemAvailable 统计——GPU 驱动的内部 pool（如 amdgpu ttm pool）里可收缩的页此前不算「可用」，OOM 决策偏保守。
      - label: 做法
        text: 单贴 RFC 把可收缩 GPU pool 页计入 MemAvailable。
      - label: 效益
        text: GPU 负载重的机器 OOM 判定更准确；监控工具读到的 MemAvailable 更贴近真实可用。
    relevance: "和你相关：跑 GPU 负载 + 容器混部的，MemAvailable 是调度与 OOM 判定的关键输入。"
    link: "https://lore.kernel.org/linux-mm/<110961a5-bc9e-4be2-bed2-10c3d8895a23@app.fastmail.com>/"

  - type: divider
    label: "📰 block"
    kind: section

  - type: highlight
    title: "★ aoe 内存腐蚀双贴：frame list teardown 持锁 + 写帧限段"
    meta: "〔12-27 06:22 北京〕· [PATCH v2 0/2] aoe: two fixes for memory corruption"
    points:
      - label: 定位
        text: ATA over Ethernet（aoe）驱动 frame 列表生命周期——teardown 没持锁会被并发路径踩烂；写帧段数超 MAX_SKB_FRAGS 会越界。
      - label: 做法
        text: v2 两贴：1/2 aoedev_downdev() teardown frame list 时持 d->lock；2/2 写帧段数钳到 MAX_SKB_FRAGS。
      - label: 效益
        text: 两类内存腐蚀问题收口；aoe 虽然老但仍有 NAS/工业部署。
    relevance: "和你相关：维护老内核 + aoe 部署的，这两贴该回 stable。"
    link: "https://lore.kernel.org/linux-block/<20261226222223.1613814-1-qwe.aldo@gmail.com>/"

  - type: highlight
    title: "★ null_blk：overwrite 不再绕过 write cache"
    meta: "〔12-27 05:59 北京〕· [PATCH] null_blk: don't let overwrites bypass the write cache"
    points:
      - label: 定位
        text: null_blk（块层测试基准）——开启 write cache 时，overwrite 路径绕过缓存直写底层，与真实设备行为不一致。
      - label: 做法
        text: 单贴让 overwrite 也走 write cache 路径。
      - label: 效益
        text: null_blk 作为基准的语义与真实设备对齐，块层改动回归测试更可信。
    relevance: "和你相关：用 null_blk 做块层开发测试的，这条影响你的 write cache 用例。"
    link: "https://lore.kernel.org/linux-block/<20261226215828.2573356-1-mc@raidlab.org>/"

  - type: divider
    label: "📰 Rust"
    kind: section

  - type: highlight
    title: "★ rust: drm: gem 拒绝未对齐对象大小 + device 父级生命周期修复"
    meta: "〔12-27 04:35 北京〕· rust: drm: gem: reject unaligned object sizes + rust: device: fix parent device lifetime"
    points:
      - label: 定位
        text: "Rust DRM 抽象层 GEM 对象——size 未对齐会导致页计算错乱；rust: device 父设备引用生命周期假设错了。"
      - label: 做法
        text: 两贴同日发出：GEM 层校验 size 对齐；device 层修 parent 引用的生命周期。
      - label: 效益
        text: Rust 侧类型安全承诺落到实处——错位在 unsafe 边界上被堵住。
    relevance: "和你相关：写 Rust GPU/驱动代码的，这两条是 unsafe 边界的实战课。"
    link: "https://lore.kernel.org/rust-for-linux/<20261226203535.2443017-1-georgeandrout13@gmail.com>/"

  - type: divider
    label: "📰 arch"
    kind: section

  - type: highlight
    title: "★ vmlinux.lds.h BOUNDED_SECTION 宏强制 i386 对齐 v3"
    meta: "〔12-27 02:35 北京〕· [PATCH v3 0/6] dyndbg,vmlinux.lds.h: enforce i386 section alignment in BOUNDED_SECTION macros"
    points:
      - label: 定位
        text: 内核链接脚本（vmlinux.lds.h）的 BOUNDED_SECTION 宏——i386 下对齐错了会让 dyndbg 等机制在部分架构上失效。
      - label: 做法
        text: v3 六贴：清理未用的 HEADERED_SECTION 宏、把 BOUNDED_SECTION 重构到独立头文件、强制 ALIGN(8)、dyndbg.lds.h 显式包含、checkpatch 把例外泛化到 *.lds.h。
      - label: 效益
        text: 链接脚本对齐这一类「看不见但在部分架构上爆炸」的问题被收进宏；checkpatch 自动化防止回潮。
    relevance: "和你相关：碰内核链接脚本或 dyndbg 的，这组重构值得对照自查。"
    link: "https://lore.kernel.org/linux-arch/<20261226-vmlinux-lds-v3-0-245fba1c80de@gmail.com>/"

  - type: divider
    label: "📰 sched"
    kind: section

  - type: highlight
    title: "★ sched/core proxy：task 选择与 donor commit 拆分 v4"
    meta: "〔12-27 02:38 北京〕· [PATCH RFC v4] sched/core: Separate task selection from donor commit"
    points:
      - label: 定位
        text: 调度核心——sched proxy（任务代理执行，RT/优先级继承场景的机制）目前「选任务」和「donor commit」两步耦合。
      - label: 做法
        text: RFC v4 把两步拆开，便于后续在调度类之间复用。
      - label: 效益
        text: sched proxy 路线的语义清晰化；为 RT 与优先级继承相关的后续工作铺路。
    relevance: "和你相关：做实时调度或优先级继承的，sched proxy 拆分是这条机制线的关键节点。"
    link: "https://lore.kernel.org/lkml/<20261227-sched-proxy-v4-1-0c32caf2e939@zohomail.com>/"

  - type: divider
    label: "📌 机制雷达：3 条跨域大改动"
    kind: primary
  - type: toc
    items:
      - label: Apple M4 Pro/M4 Max/M5 KVM 支援
        text: arm64 两贴 RFT 把 Apple 这三颗芯片纳入 KVM 支持范围，CPU workarounds 同步落地 · <a href="https://lore.kernel.org/lkml/<cover.1798307360.git.sinha.aryan03@gmail.com>/">原文</a>
      - label: KVM nVMX nested VM-Enter 缺失检查
        text: v4 五贴补齐 nested VM-Enter 的 guest-state 检查——HLT 状态注入事件、SS.DPL 非零、CET MSR 非规范值 · <a href="https://lore.kernel.org/lkml/<20261226164000.766825-1-youzih27@gmail.com>/">原文</a>
      - label: Landlock 网络权限与 cgroup sock_addr BPF 重写
        text: LSM 列表讨论 Landlock 网络权限模型与 cgroup sock_addr BPF 程序改写 socket 行为的交叉——两个安全机制如何协作 · <a href="https://lore.kernel.org/linux-security-module/<CALgo1C8EVgicLX8asW3D44carsBQencDMJ1vsgmK6qcLJuJuhQ@mail.gmail.com>/">原文</a>

  - type: more
    title: 更多动态
    items:
      - text: "vivid capture crop 时同步更新 bytesperline"
        time: "12-27 00:04"
        link: "https://lore.kernel.org/linux-media/<20261226160347.21266-1-26031212468@stu.xidian.edu.cn>/"
      - text: "uvcvideo probe 默认值在 SET_CUR 前钳制"
        time: "12-26 20:00"
        link: "https://lore.kernel.org/linux-media/<20261226-uvcvideo-clamp-probe-defaults-v1-1-fae9ebc3627b@tspmi.eu>/"
      - text: "PCI brcmstb 让 BCM4908 的 DMA 与 MSI 工作"
        time: "12-26 08:32"
        link: "https://lore.kernel.org/linux-pci/<20261226003226.2560732-1-kudzo51@gmail.com>/"
      - text: "PCI dw-rockchip L23 ready 超时不再让 suspend 失败"
        time: "12-26 13:03"
        link: "https://lore.kernel.org/linux-pci/<20261226050249.3565-1-n482525715@163.com>/"
      - text: "blk-mq：hctx cpumask 为空时把 kworker 派到 housekeeping CPU（v6）"
        time: "12-27 01:27"
        link: "https://lore.kernel.org/linux-block/<20261226172701.1185552-1-atomlin@atomlin.com>/"
      - text: "fs：open 时 truncate 前先 break lease"
        time: "12-26 16:52"
        link: "https://lore.kernel.org/linux-fsdevel/<20261226085211.2926933-1-yifeichu24@gmail.com>/"
      - text: "virtiofs 每个请求方向用一条 scatterlist"
        time: "12-27 02:49"
        link: "https://lore.kernel.org/linux-fsdevel/<20261226184906.441754-1-nenkov2004@gmail.com>/"
      - text: "pinctrl: samsung 支持 zumapro SoC v1 五贴"
        time: "12-27 00:58"
        link: "https://lore.kernel.org/lkml/<20261226165841.95848-1-trijalsaha2012@gmail.com>/"
      - text: "cifs 修 parse_reparse_native_symlink() 越界读"
        time: "12-27 06:28"
        link: "https://lore.kernel.org/lkml/<20261226222743.150682-1-kj2864@nyu.edu>/"

  - type: divider
    label: "📖 本期概念速查"
    kind: primary
  - type: toc
    items:
      - label: v4l2-ml-sensor
        text: V4L2 子系统新引入的 mode-list sensor helper——驱动只声明 mode 列表，框架接管标准 ioctl（flip、selection、get_fmt），消掉 sensor 驱动里的模板代码。
      - label: CCI
        text: Camera Control Interface：V4L2 里 I2C 寄存器访问的标准 helper，替 sensor 驱动管 I2C 客户端与寄存器读写。本期 ov2740 同步迁到 CCI。
      - label: GPUVM
        text: DRM 子系统给 GPU 驱动提供的虚拟地址管理框架——管 GPU 虚拟地址空间与 BO（buffer object）的绑定关系。本期 drm/imagination 切到它的 immediate 模式。
      - label: VRR
        text: Variable Refresh Rate，可变刷新率——显示器刷新率跟随内容帧率动态调整，消撕裂降延迟。AMD DCN 是其实现路径之一，BTR 指 below the range（低于 VRR 范围）的补偿帧。
      - label: nested VM-Enter
        text: KVM 里 L1 guest 启动 L2 guest 的指令路径——嵌套虚拟化的核心，guest-state 检查直接关系到安全与正确性。
      - label: sched proxy
        text: Linux 调度器的代理执行机制——让高优任务「代理」低优任务执行，用于优先级继承与 RT 场景的优先级反转问题。

  - type: closing
    tagline: 如果对你有用，点个赞，或转给需要的朋友。
    source: 数据来源：lore.kernel.org（全内核 13 列表）· 数据截至 12-27 06:53 北京时间
---
