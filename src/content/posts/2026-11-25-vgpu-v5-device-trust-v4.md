---
title: "NVIDIA vGPU manager v5：35 帖单日 108 条激辩；device trust 到 v4 收拢 USB"
date: "2026-11-25"
desc: "11-25 雷达：NVIDIA 开源 GPU 驱动的 vGPU manager 第 5 版扩到 35 帖，单日 108 条讨论；driver core 的 device trust 第 4 版扩到 33 帖并把 USB 也接入授权；相机侧 CAMSS 修复、IT6625 音频采集、RK3576 NPU v18 同场。"
column: "daily"
tags: ["DRM", "PCI", "media", "mm", "net", "Rust"]
blocks:
  - type: hook
    text: >-
      今天是「虚拟化与信任」的主场：NVIDIA 的 vGPU manager 磨到第 5 版——35 个补丁、
      单日 <strong>108 条</strong>讨论，把 SR-IOV 虚拟 GPU 又往合入推了一步；
      同天 driver core 的 device trust 到 v4，33 帖把 <strong>USB 设备</strong>也纳入
      「绑定前先授权」的框架。相机侧 CAMSS 修复与 IT6625 音频采集继续磨。

  - type: image
    src: "http://kernelplayer.oss-cn-beijing.aliyuncs.com/kernel-blog/2026-11-25/cover.png"
    alt: "封面 · 11月25日 · vGPU v5 与 device trust v4"

  - type: divider
    label: "📊 板块活跃度"
    kind: section
  - type: image
    src: "http://kernelplayer.oss-cn-beijing.aliyuncs.com/kernel-blog/2026-11-25/board-heat.png"
    alt: "板块活跃度条形图 · 11-25 近 24h"
  - type: paragraph
    text: >-
      近 24h 各板块真实计数：net 1003 · DRM 587 · mm 388 · media 209 · PCI 167 ·
      fs 126 · LSM 117 · Rust 107 · block 48 · rt 24 · arch 24 · virtio 0（合计 2800）。
      net 破千——BIG TCP 隧道、绑定、ptp 等更新密集；PCI 167 里 vGPU 与 device trust
      两个 NVIDIA 系列占了大头。

  - type: divider
    label: "🎬 今日导读"
    kind: primary
  - type: toc
    items:
      - label: 头条
        text: vGPU manager v5——35 帖、108 条讨论，SR-IOV 虚拟 GPU 再进一步
      - label: 头条
        text: device trust v4——33 帖把 USB 也接入「绑定前授权」
      - label: 板块
        text: CAMSS 错误处理修复、IT6625 音频采集、rocket v18、udmabuf 大页 mmap
      - label: 机制
        text: 固件协议迭代的节奏、信任框架的总线扩展
      - label: 速查
        text: vGPU manager、device trust、IT6625、udmabuf、huge page mmap

  - type: divider
    label: "💡 今日头条"
    kind: primary

  - type: headline
    title: "NVIDIA vGPU manager v5：35 帖、单日 108 条讨论，SR-IOV 虚拟 GPU 再进一步"
    meta: "〔11-24 22:01 北京〕· [PATCH v5 00/35] Introduce NVIDIA vGPU manager · NVIDIA"
    points:
      - label: 脉络
        text: 11-06 我们报道过这个系列的 v4（32 帖、99 条讨论）。两周后 v5 扩到 35 帖——新增 GSP_INIT 阶段填充 VF 信息、实例创建/销毁、vGPU 启动请求编码、BAR1 自测页表保持等。
      - label: 方案
        text: 核心结构没变：GSP 插件 RPC 协商、VF 分配与属性查询、实例启停、VRAM 清零（CeUtils）、SR-IOV PF API、debugfs 日志。新增的部分把「启动一个虚拟 GPU」这条路径闭环得更完整。
      - label: 为什么吵
        text: 108 条讨论依旧密集——虚拟化的每处细节都牵到固件语义：实例什么时候算创建、VRAM 怎么算干净、PF API 的边界。NVIDIA 显然把每个评审点都当成必须回答的问题。
      - label: 意义
        text: 开源驱动的 vGPU 若合入，Linux 上的 GPU 虚拟化就不只有闭源方案可选——对 AI 训练、云桌面、多租户推理都是大事。
    verdict: 开源 GPU 驱动的虚拟化攻坚战：从「能跑物理卡」到「能切虚拟卡」，最难的从来不是代码，是与固件的协议细节——这 108 条讨论就是在磨这些细节。
    link: "https://lore.kernel.org/dri-devel/<20261124135937.18583-1-alkumar@nvidia.com>/"

  - type: headline
    title: "device trust v4：33 帖把 USB 也接入「绑定前先授权」"
    meta: "〔11-24 17:46 北京〕· [PATCH v4 00/33] driver core: Authorize device trust before driver binding（成员 33/33 为 USB 接入）· NVIDIA"
    points:
      - label: 脉络
        text: 上周的 v2 是 19 帖（先把信任判定收进 driver core）；这周 v4 扩到 33 帖，68 条讨论——不止 PCI，USB 设备也纳入了授权框架。
      - label: 方案
        text: "沿用「驱动绑定之前先授权」的统一语义：末帖 <code>USB: Authorize devices through device trust</code> 把 USB 设备的信任判定接进同一机制，取代过去散落的布尔状态。"
      - label: 为什么
        text: USB 与 PCI 的热插拔设备共享同一类风险——不可信硬件在驱动配置 DMA 之前就该被拦。统一到 driver core 后，不再每个总线各自打补丁。
      - label: 信号
        text: 33 帖的系列规模说明这不只是「加个检查」，而是要把设备信任的整个框架立起来；v4 的扩量说明方向在推进。
    verdict: 信任从「总线各自防」到「核心统一判」的第二个大版本——安全框架开始成体系。
    link: "https://lore.kernel.org/linux-pci/<20261124-device-trust-core-v4-33-037eb0d17b1f@nvidia.com>/"

  - type: divider
    label: "📰 media"
    kind: section

  - type: highlight
    title: "★ CAMSS 修错误处理与寄存器 bug，v2：VFE/CSID/视频链路收紧"
    meta: "〔11-24 07:44 北京〕· [PATCH v2 0/5] media: qcom: camss: fix VFE/CSID/video error handling and register bugs"
    points:
      - label: 定位
        text: 高通 CAMSS 的错误处理路径与寄存器访问的一批修正——VFE、CSID、视频节点的资源释放与错误上报。
      - label: 意义
        text: 5 帖的「正确性修复包」：错误路径不修，相机在异常条件下就会挂死或静默丢帧；这类修补是 CAMSS 稳定性的日常。
    relevance: "和你相关：CAMSS 的错误处理写法（资源释放顺序、错误上报路径）是做相机健壮性时的对照。"
    link: "https://lore.kernel.org/linux-media/<20261124-camss-fixes-v2-0-231a5523cd59@gmail.com>/"

  - type: highlight
    title: "★ IT6625 加 HDMI 音频采集（I2S），v2：视频接收芯片的音频通路补全"
    meta: "〔11-24 11:05 北京〕· [PATCH v2 0/9] media: i2c: it6625: add HDMI audio capture over I2S"
    points:
      - label: 定位
        text: IT6625 是 ITE 的 HDMI 接收芯片（HDMI→MIPI CSI-2），此前驱动只管视频。9 帖补上 I2S 音频采集——视频和音频终于能在同一条链路上拿到。
      - label: 意义
        text: 视频采集卡需要音视频同步；只出视频不出音频的设备在实际产品里用不了。v2 说明音频通路的协议处理在被打磨。
    relevance: "和你相关：做 HDMI 采集盒时，音视频同步是刚需——这颗芯片的上游路径正在变得完整可用。"
    link: "https://lore.kernel.org/linux-media/<20261124-upstream-it6625-alsa-i2s-v2-0-a154685f6989@ite.com.tw>/"

  - type: highlight
    title: "★ rocket RK3576 NPU 到 v18：我们跟踪的系列又磨了两版"
    meta: "〔11-24 08:02 北京〕· [PATCH v18 0/8] accel/rocket: RK3576 NPU (RKNN) enablement"
    points:
      - label: 脉络
        text: 从 11-02 的 v15（15 帖）到 11-14 的 v17（12 帖），现在 v18 缩到 8 帖——系列在持续瘦身：绑定/电源域的周边改动在拆出去，驱动核心在收敛。
      - label: 意义
        text: 版本越高、补丁越少，通常意味着离合入越近——NPU 上游化的终局可能就在这一两个版本。
    relevance: "和你相关：RK3576 的 AI 加速上游路径进入收尾，值得关注 v19/v20 是否进 linux-next。"
    link: "https://lore.kernel.org/dri-devel/<cover.1795478392.git.gahing@gahingwoo.com>/"

  - type: highlight
    title: "★ udmabuf 大页 mmap 提速 v2：dma-buf 路径又优化一处"
    meta: "〔11-24 10:45 北京〕· [PATCH v2 0/3] udmabuf: speed up mmap() of huge page backed buffers"
    points:
      - label: 定位
        text: udmabuf（用户态 dma-buf）在大页（huge page）支持下的 mmap() 路径慢；3 帖优化该路径。
      - label: 意义
        text: 相机/显示场景的高分辨率帧缓冲常走大页——mmap 性能直接决定用户态拿 buffer 的成本。
    relevance: "和你相关：高分辨率相机帧的共享路径上，这类优化省的是每次映射的毫秒级开销。"
    link: "https://lore.kernel.org/linux-media/<20261123-feat-udmabuf-huge-pfnmap-v2-0-3254f801fc36@linux.dev>/"

  - type: divider
    label: "📰 mm / PCI"
    kind: section

  - type: highlight
    title: "★ liveupdate tmpfs 保留 v5：18 帖让临时文件跨过 Live Update"
    meta: "〔11-24 07:39 北京〕· [PATCH v5 00/18] liveupdate: Preserve tmpfs files across Live Update"
    points:
      - label: 定位
        text: Google 的 Live Update（内核在线更新）场景下，tmpfs 里的文件要能从旧内核带到新内核——v5 已到 18 帖。
      - label: 意义
        text: 在线升级时保留临时数据是平滑切换的关键一环；这个系列与 kho 的 ABI 头系列同属 Live Update 主线。
    relevance: "和你相关：内核无缝更新不是 Linux 服务器的专属——车载/工业设备的在线升级同样需要这类能力。"
    link: "https://lore.kernel.org/linux-mm/<20261123233924.3970932-1-dmatlack@google.com>/"

  - type: highlight
    title: "★ Microsoft 的 DmaProperty 进 PCI/ACPI，v11"
    meta: "〔11-24 07:59 北京〕· [PATCH v11 0/2] PCI/ACPI: Support Microsoft's \"DmaProperty\""
    points:
      - label: 定位
        text: 微软的 DmaProperty（ACPI 里描述设备 DMA 能力的属性）——2 帖支持解析它。
      - label: 意义
        text: ACPI 侧的设备 DMA 能力描述标准化，对 ARM64 服务器（Azure 等）的 PCIe 配置有直接意义。
    relevance: "和你相关：ACPI 平台（尤其 ARM64 服务器）的 PCIe bring-up 时，这类属性的解析决定了设备能不能正确启动 DMA。"
    link: "https://lore.kernel.org/linux-pci/<20261123235845.564027-1-dmaluka@chromium.org>/"

  - type: more
    title: "更多动态"
    items:
      - link: "https://lore.kernel.org/dri-devel/<20261124-nova-nouveau-gsp-v3-0-e1440479ded6@redhat.com>/"
        text: "[PATCH v3 0/2] nova/nouveau: add configs/module options to control binding behaviour"
        time: "11-24 13:50"
      - link: "https://lore.kernel.org/netdev/<20261124013124.3693-1-yanhaishuang@cmss.chinamobile.com>/"
        text: "[PATCH net-next 0/6] ip tunnels: Enable BIG TCP packets"
        time: "11-24 09:31"
      - link: "https://lore.kernel.org/linux-mm/<20261124-late-2026-mmap_prepare-v2-13-0b0d99d655f9@kernel.org>/"
        text: "[PATCH v2 13/13] vhost-vdpa: convert mmap hook to mmap_prepare（系列 13 帖）"
        time: "11-24 20:29"
      - link: "https://lore.kernel.org/netdev/<179549697473.218888.8044828119056769556@gmail.com>/"
        text: "[PATCH net-next v4 0/1] bonding: keep non-Ethernet slaves out of 802.3ad bonds"
        time: "11-24 13:13"
      - link: "https://lore.kernel.org/netdev/<20261123-timecard-common-v5-d669cfa034-0-ahmadexp@gmail.com>/"
        text: "[PATCH net v5 0/8] ptp: fix request serialization, teardown and SMA reporting"
        time: "11-24 12:42"
      - link: "https://lore.kernel.org/netdev/<20261124000415.4067701-1-sagar.cheluvegowda@oss.qualcomm.com>/"
        text: "[PATCH net-next v2 0/3] net: stmmac: support up to 16 MTL/DMA queues on XGMAC"
        time: "11-24 08:04"

  - type: divider
    label: "📌 机制雷达：今天值得记住的 3 条"
    kind: primary
  - type: toc
    items:
      - label: 固件协议的迭代节奏
        text: vGPU v5 的新增补丁全在「启动请求编码」「实例创建」这类 GSP 协议细节上——开源驱动和固件的对话在逐层完整化
      - label: 信任框架的总线扩展
        text: device trust 从 PCI 扩到 USB——「绑定前授权」从单总线机制变成跨总线框架，这是它成熟的关键一步
      - label: 大系列瘦身的信号
        text: rocket 从 v15（15 帖）到 v18（8 帖）——补丁数下降 = 周边改动被拆分，主驱动在收敛，离合入更近

  - type: divider
    label: "📖 本期概念速查"
    kind: primary
  - type: toc
    items:
      - label: vGPU manager
        text: 把一块物理 GPU 经 SR-IOV 切成多个 VF 的管理器；v5 在 nova-core 上实现实例创建、启动请求编码、VRAM 清零等完整路径
      - label: device trust
        text: 驱动绑定前判定设备可信度的框架；v4 把 USB 也纳入统一授权
      - label: IT6625
        text: ITE 的 HDMI 接收芯片（HDMI→MIPI CSI-2）；本系列补 I2S 音频采集通路
      - label: udmabuf
        text: 用户态创建的 dma-buf 缓冲区；本系列优化大页支持下的 mmap 性能
      - label: Live Update
        text: 内核在线更新机制；本系列让 tmpfs 文件跨过更新保留

  - type: closing
    tagline: "如果对你有用，点个赞，或转给需要的朋友。"
    source: "数据来源：lore.kernel.org（全内核 13 列表）· 北京时间"
---
