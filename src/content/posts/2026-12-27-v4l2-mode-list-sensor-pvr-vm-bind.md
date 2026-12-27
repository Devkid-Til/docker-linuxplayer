---
title: "sensor 驱动各写一套模式表的日子，要到头了"
date: "2026-12-27"
desc: "Qualcomm 给 V4L2 提交 mode-list sensor 框架，把模式管理/flip/裁剪上报收进公共层；PowerVR GPU 内存管理同步大改。"
column: "daily"
tags: ["media", "DRM", "mm", "net", "sched"]
blocks:
  - type: hook
    text: >-
      周末的内核圈不冷清：<strong>V4L2 迎来 sensor 模式管理框架</strong>，Qualcomm 想把「每家 sensor 各写一套模式表」的历史终结；另一边 <strong>PowerVR GPU 的 VM bind 路径被整体重写</strong>，顺手修掉一个 UAF。
  - type: divider
    label: 🎬 今日导读
    kind: primary
  - type: toc
    items:
      - label: 头条
        text: v4l2 mode-list sensor helper——把模式表/flip/裁剪收进框架层，ov2740 率先转换
      - label: media
        text: SK Hynix Hi-1337 新传感器驱动进场
      - label: DRM
        text: drm/imagination 7 连发重写 VM bind；AMD 找回 VRR 下的 flip 节流
      - label: mm
        text: 预读窗口尝试直接用大 folio 起手
      - label: net
        text: vxcan 跨 namespace 网关路由修复
      - label: 机制雷达
        text: sched 代跑(commit/donor 拆分)、KVM 嵌套 NPT 修复、链接脚本宏重构
  - type: divider
    label: 💡 今日头条
    kind: primary
  - type: headline
    title: "给 sensor 驱动立规矩：v4l2  mode-list 框架登场"
    meta: "〔12-26 19:41 北京〕· [PATCH 0/5] v4l2: Add v4l2 mode-list sensor helper/framework"
    points:
      - label: 现状
        text: 每个 camera sensor 驱动都要自己维护「支持哪些分辨率/帧率」这张模式表，v4l2_subdev（V4L2 的子设备抽象）只管总线框架，模式存储、flip（镜像）联动、get_selection（裁剪区域上报）这些公共逻辑，各家厂商各写一份。
      - label: 痛点
        text: 重复代码之外更麻烦的是行为不一致——ov5693 改模式翻车、ov2740 的 flip 要自己算，autosuspend 时序也各自为政。同一类 bug 在不同驱动里反复出现。
      - label: 方案
        text: Qualcomm 的 Johannes Goede 提交 5 补丁系列，在 V4L2 核心引入 mode-list sensor helper：统一托管模式表，内建 flip 支持与 get_selection，并在 ov2740 上完成示范转换（顺带把寄存器访问迁到 CCI helper）。
      - label: 为什么
        text: 把公共逻辑下沉到框架层，驱动只声明「我支持哪些模式」，其余交给 helper——与之前 CCI（I2C 寄存器访问）helper 是同一思路，Qualcomm 在把 sensor 驱动开发模板化。
      - label: 效益
        text: 新 sensor 驱动开发量减半起步；老驱动转换后自动获得 flip/get_selection 行为一致性。Intel 当天就回了 5/5 的评审，说明大厂都在看。
      - label: 下一步
        text: 看社区是否接受这层抽象，以及有多少 sensor 驱动跟进转换——若落地，写 sensor 驱动将更接近「填表」。
    verdict: "这是 Qualcomm 在 sensor 驱动「平台化」上的又一步棋，先于多数厂商把通用逻辑做成公共品。"
    link: "https://lore.kernel.org/linux-media/<20261226114140.45586-1-johannes.goede@oss.qualcomm.com>/"
  - type: divider
    label: 📰 media 视频采集
    kind: section
  - type: highlight
    title: "★ SK Hynix Hi-1337 图像传感器驱动进场"
    meta: "〔12-26 18:39 北京〕· [PATCH 0/2] media: i2c: Add SK Hynix Hi-1337 image sensor driver"
    points:
      - label: 定位
        text: media/i2c 层 · 新增 sensor 驱动。
      - label: 做法
        text: 两补丁系列——dt-bindings + 驱动本体，为 SK Hynix Hi-1337 图像传感器提供 V4L2 支持。
      - label: 效益
        text: Hi-1337 设备可接入主线；Qualcomm 当天已给出评审意见。
    relevance: "sensor 新驱动是 V4L2 子系统最稳定的贡献入口；上面 mode-list 框架若落地，这类驱动的写法会被进一步标准化。"
    link: "https://lore.kernel.org/linux-media/<20261226-hi1337-v1-0-0304832682ab@dxdmail.cc>/"
  - type: divider
    label: 📰 DRM 显示/图形
    kind: section
  - type: highlight
    title: "★ drm/imagination 七连发：重写 PowerVR 的 VM bind 路径"
    meta: "〔12-27 03:06 北京〕· [PATCH v2 0/7] drm/imagination: Fix and consolidate the VM bind paths"
    points:
      - label: 定位
        text: DRM/PowerVR 驱动的 GPUVM（GPU 虚拟内存管理）层 · bind/unbind 路径分散且有并发缺陷。
      - label: 做法
        text: 7 个补丁把 GPUVM 切到 immediate 模式、解除 map/unmap 周围的 reservation 锁、把 MMU 操作上下文与分配解耦，最后将 map/unmap 合并进单条 bind 路径；途中修复「MMU flush 前释放 GEM 导致的 UAF」和 unmap 失败挂起两个真 bug。
      - label: 效益
        text: 路径收敛后并发语义更清晰，两个已确认崩溃点消除；PowerVR 驱动离「可交付」又近一步。
    relevance: "GPU 驱动的 VM 管理是近年 DRM 子系统重构高发区，这套 immediate 模式 + 单 bind 路径的做法值得对照国产 GPU 驱动参考。"
    link: "https://lore.kernel.org/linux-media/<20261227-pvr-vm-bind-v3-prep-v2-0-fb534da51a76@gmail.com>/"
  - type: highlight
    title: "★ AMD 找回 VRR 下的 flip 节流"
    meta: "〔12-27 01:04 北京〕· [PATCH 0/2] drm/amd/display: Flips that wait for the longest frame with VRR"
    points:
      - label: 定位
        text: DRM/AMD display（DCN）· VRR（可变刷新率）开启时 flip 节流行为退化。
      - label: 做法
        text: 恢复 DCN 上 VRR 场景的 flip throttling，并允许 flip 提前结束一个 BTR（帧内可变刷新间隔）帧。
      - label: 效益
        text: VRR 显示器上翻页节奏恢复预期行为，兼顾低延迟与防撕裂。
    relevance: "VRR 是桌面/游戏体验关键路径，flip 调度直接决定帧节奏。"
    link: "https://lore.kernel.org/dri-devel/<20261226-amdgpu-vrr-flips-v1-0-7e801f9b0810@gmail.com>/"
  - type: divider
    label: 📰 mm 内存管理
    kind: section
  - type: highlight
    title: "★ 预读窗口直接用大 folio 起手"
    meta: "〔12-26 12:28 北京〕· [RFC PATCH v1 0/2] mm/readahead: use large folios for initial windows"
    points:
      - label: 定位
        text: mm/readahead（文件预读）· 初始预读窗口仍按小页粒度展开。
      - label: 做法
        text: 两个补丁让初始预读窗口直接使用大 folio，并把异步预读标记从前置 folio 中挪出，避免误触发。
      - label: 效益
        text: 顺序读场景减少页表项与 LRU 管理开销，与近年「folio 化」主线同向。
    relevance: "readahead 是存储/启动耗时敏感场景的关键路径，大 folio 化是确定性趋势。"
    link: "https://lore.kernel.org/linux-mm/<20261226042743.1976694-1-chizhiling@163.com>/"
  - type: divider
    label: 📰 net 网络
    kind: section
  - type: highlight
    title: "★ vxcan 跨 namespace 的网关路由修复"
    meta: "〔12-27 05:35 北京〕· [PATCH can v4 0/3] can: vxcan: fix can-gw routing across network namespaces"
    points:
      - label: 定位
        text: CAN 子系统 vxcan/can-gw · 跨 network namespace 的网关路由错配。
      - label: 做法
        text: 仅在跨 namespace 时设置 can_iif 并复位 hop 计数，配套自测与文档。
      - label: 效益
        text: 车载/工控常见的 namespace 隔离 + CAN 网关拓扑恢复可用。
    relevance: "CAN 是车载总线主力，namespace 化部署越来越多，这类修复直接关系到网关方案落地。"
    link: "https://lore.kernel.org/netdev/<20261226213526.238269-1-benjamin.aregger@kognetwork.ch>/"
  - type: more
    title: "更多动态"
    items:
      - link: "https://lore.kernel.org/linux-media/<20261226224413.30575-1-manuamarillo833@gmail.com>/"
        text: "[PATCH] media: vivid: 修正 TPG 裁剪后的行 stride"
        time: "12-27 06:44"
      - link: "https://lore.kernel.org/linux-media/<20261226-uvcvideo-clamp-probe-defaults-v1-1-fae9ebc3627b@tspmi.eu>/"
        text: "[PATCH] media: uvcvideo: SET_CUR 前先夹紧 probe 默认值"
        time: "12-26 20:00"
      - link: "https://lore.kernel.org/linux-media/<bcce53fb-36f3-4185-b928-55c63a98e8d3@kernel.org>/"
        text: "Sony IMX175 sensor 驱动进入评审"
        time: "12-26 23:12"
      - link: "https://lore.kernel.org/linux-media/<1ae751e2-32ea-49b1-ab23-d992a4b410ce@kernel.org>/"
        text: "OmniVision OV08A10 sensor 驱动进入评审"
        time: "12-26 23:25"
      - link: "https://lore.kernel.org/linux-mm/<20261226021001.3034727-1-caixinchen1@huawei.com>/"
        text: "[PATCH -next] mm: zswap 在 LRU_STOP 时停止收缩其他节点"
        time: "12-26 09:40"
      - link: "https://lore.kernel.org/linux-fsdevel/<20261226085211.2926933-1-yifeichu24@gmail.com>/"
        text: "[PATCH] fs: open 截断前先解除文件租约"
        time: "12-26 16:52"
      - link: "https://lore.kernel.org/rust-for-linux/<20261226203535.2443017-1-georgeandrout13@gmail.com>/"
        text: "[PATCH] rust: drm: gem: 拒绝未对齐的对象尺寸"
        time: "12-27 04:36"
      - link: "https://lore.kernel.org/linux-block/<20261226222230.1587241-1-kashyap.desai@broadcom.com>/"
        text: "[PATCH 0/2] aoe: 两个内存损坏修复"
        time: "12-27 06:22"
  - type: divider
    label: 📌 机制雷达 · 跨域大改动
    kind: primary
  - type: toc
    items:
      - label: sched 代跑拆分
        text: "〔12-27 02:38〕[RFC v4] sched/core 把「选任务」与「donor commit」分离——sched_ext 代跑模型再迭代 · <a href=\"https://lore.kernel.org/lkml/<20261227-sched-proxy-v4-1-0c32caf2e939@zohomail.com>/\">原文</a>"
      - label: KVM 嵌套 NPT
        text: "〔12-27 05:19〕KVM x86/mmu 修复嵌套 NPT 下 PAE PDPTE 的影子页处理，变更时重载 PAE 根 · <a href=\"https://lore.kernel.org/lkml/<20261226211924.49393-1-guido.iaquinti@gmail.com>/\">原文</a>"
      - label: 链接脚本宏重构
        text: "〔12-27 02:35〕vmlinux.lds.h 把 BOUNDED_SECTION_* 宏抽出独立头文件，顺带清理冗余 ALIGN(8) · <a href=\"https://lore.kernel.org/linux-arch/<20261226-bounded-sections-v3-1-0d33c1dd1e14@kernel.org>/\">原文</a>"
  - type: divider
    label: 📖 本期概念速查
    kind: primary
  - type: toc
    items:
      - label: v4l2_subdev
        text: "V4L2 的子设备抽象——sensor/ISP 等外设以 subdev 形式挂进 media pipeline，向上暴露 pad 与控制接口。"
      - label: GPUVM
        text: "GPU 驱动的虚拟内存管理层，负责把用户 buffer 映射进 GPU 地址空间；bind/unbind 路径是其并发重灾区。"
      - label: VRR
        text: "可变刷新率（Variable Refresh Rate）——显示器按帧到达节奏刷新，消除撕裂，需要显示驱动配合调度 flip。"
      - label: folio
        text: "内核内存管理的新基本单位，把一组物理连续页当作一个整体管理，替代逐页 struct page 操作。"
      - label: namespace
        text: "Linux 命名空间——网络命名空间让不同容器拥有独立协议栈，vxcan 跨 ns 路由即发生在此边界。"
  - type: closing
    tagline: "如果对你有用，点个赞，或转给需要的朋友。"
    source: "数据来源：lore.kernel.org（全内核 13 列表）· 数据截至 12-27 12:00 北京时间"
---
