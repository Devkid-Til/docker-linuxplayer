---
title: "HDMI 2.1 FRL 27 贴进场，RK3588 直上 48G；v7.5 合并窗口开闸"
date: "2026-12-24"
desc: "12-24 雷达：HDMI 2.1 FRL 27 贴进 DRM 核心并点亮 RK3588；v7.5 合并窗口开闸，KVM/PCI/rust-i2c 九路 PR 齐上路。"
column: "daily"
tags: ["media", "DRM", "mm", "PCI", "net", "fs", "block", "Rust"]
blocks:
  - type: hook
    text: >-
      今天值得花 3 分钟看两件事：<strong>HDMI 2.1 FRL</strong> 27 贴系列进 DRM 核心——RK3588
      的 48G 高速显示第一次有了主线实现；以及 <strong>v7.5 合并窗口开闸</strong>，一天之内
      KVM、PCI、printk、rust-i2c 九路 PR 齐上路。

  - type: image
    src: "http://kernelplayer.oss-cn-beijing.aliyuncs.com/kernel-blog/2026-12-24/cover.png"
    alt: "封面 · 12月24日 · HDMI 2.1 FRL 与 v7.5 合并窗口"

  - type: divider
    label: "📊 板块活跃度"
    kind: section
  - type: image
    src: "http://kernelplayer.oss-cn-beijing.aliyuncs.com/kernel-blog/2026-12-24/board-heat.png"
    alt: "板块活跃度条形图 · 12-24 近 24h"
  - type: paragraph
    text: >-
      近 24h 各板块真实计数：net 472 · DRM 262 · mm 182 · fs 128 · PCI 98 · media 72 ·
      rt 52 · block 42 · Rust 12 · LSM 6 · arch 1 · virtio 0（合计 1327）。
      <strong>合并窗口第一天，PR 与修复齐发</strong>——net/DRM 居前，virtio T24 内零流量是低频板块常态。

  - type: divider
    label: "🎬 今日导读"
    kind: primary
  - type: toc
    items:
      - label: 头条
        text: HDMI 2.1 FRL 27 贴——从 DRM 核心链路到 RK3588，48G 模式有了主线实现
      - label: 头条
        text: v7.5 合并窗口开闸——KVM / PCI / printk / rust-i2c 等一天九路 PR
      - label: 板块
        text: OV12A10 新 sensor、microchip-isc AWB 14 帖、vmwgfx UAF、dpaa2 拆除路径 12 帖
      - label: 机制
        text: rust-i2c 上车、PCI 复位挡 IOMMU、liveupdate 冻结会话、KVM 向量化报错
      - label: 速查
        text: FRL、TxFFE、合并窗口、zone write plug

  - type: divider
    label: "💡 今日头条"
    kind: primary

  - type: headline
    title: "HDMI 2.1 FRL 27 贴：48G 高速显示，从核心层到 RK3588 一次打通"
    meta: "〔12-23 20:38 北京〕· [PATCH 00/27] drm: Add initial HDMI 2.1 FRL support · Collabora"
    points:
      - label: 现状
        text: 主线 DRM 的 HDMI 输出一直跑 TMDS（HDMI 1.x/2.0 的 3 数据通道 + 1 时钟通道，上限 18G）；HDMI 2.1 的 FRL（Fixed Rate Link，4 条数据 lane、每条 3~12Gbps、合计最高 48G）在 DRM 核心层一直没有设施，各厂商只能把实现放在下游树。
      - label: 痛点
        text: 核心层缺席，4K@120 / 8K@60 这类高带宽模式在主线做不出来；RK3588 硬件本身支持 HDMI 2.1，下游 BSP 早有私有实现，但链路训练、速率协商各写一套，无法复用也无法上游化。
      - label: 方案
        text: 27 贴分四层推进：video/hdmi 加 FRL 常量与 helper；connector 与 display 层建核心设施（模式验证、SCDC 寄存器定义、链路训练 helper、ACR 参数）；dw-hdmi-qp bridge 实现源侧 FRL 与 TxFFE（发送端前馈均衡）；rockchip 侧 vop2 抬 ACLK、dw_hdmi_qp 接通 FRL 工作模式。另配 6 贴 drm/tests 做回归覆盖。
      - label: 为什么
        text: 拆成「核心 helper → bridge/connector 接线 → 平台使能」三层：训练流程、速率过滤、TxFFE 控制等通用逻辑先进核心，平台驱动只填硬件差异。第一枪选 dw-hdmi-qp + Rockchip，因为 DesignWare 控制器面广、且作者手上有真实硬件可验证。
      - label: 效益
        text: RK3588 的 HDMI 2.1 在主线有了完整路径；做 RK3588 BSP/显示的人，下游私有 FRL 实现终于有了上游对照物；drm/tests 覆盖让后续平台接入有回归保障。
      - label: 下一步
        text: 这是 initial support，review 焦点会落在 connector 属性与 UAPI 形态；核心层过了，其他 dw-hdmi-qp 平台跟进就是填差价的活。
    verdict: HDMI 2.1 上主线这几年一直是「硬件先行、核心缺席」，这 27 贴补的正是最核心的那块——分层拆法很 DRM。
    link: "https://lore.kernel.org/dri-devel/<20261223-hdmi21-frl-v1-0-ec4c74878c2e@collabora.com>/"

  - type: headline
    title: "v7.5 合并窗口开闸：一天九路 PR，printk 特意标注「不含争议改动」"
    meta: "〔12-24 03:07 北京〕· [GIT PULL] KVM changes for Linux 7.5 merge window · Paolo Bonzini（等九路）"
    points:
      - label: 现状
        text: 内核按「发布 → 合并窗口 → rc 轮次」运转：大版本发布后约两周为合并窗口，各子系统维护者把在 -next 里躺好的分支以 GIT PULL 形式发给 Linus。
      - label: 痛点
        text: 窗口一开，过去一个周期攒下的改动要在两周内集中过闸；谁的 PR 晚了、有冲突或带争议，就得再等一个版本。
      - label: 方案
        text: 窗口第一天九路 PR 上路：KVM 全量、PCI、media（Linus 已在线程里回复）、printk、livepatching、remoteproc、rpmsg、fbdev 修复、IPMI 修复 v2；rust-i2c-next 同天发来 PR——Rust 抽象的子系统落地继续推进，这次轮到 i2c。
      - label: 为什么
        text: printk 的 PR 标题自带「without the controversial changes」——把有争议的部分摘出去、先送稳的，是窗口期「不让争议拖住整锅」的典型操作。
      - label: 效益
        text: 窗口首日的 PR 清单就是下个版本的到货预告：KVM、PCI 的新特性和修复将在 7.5-rc1 集中亮相，media 的 v7.5 批次同步进场。
      - label: 下一步
        text: 窗口通常持续约两周，后续还有更多 PR；重点看 Linus 对各 PR 的处理回复，rc1 出来时下个版本的轮廓就定了。
    verdict: 合并窗口第一天是观察「下一版内核长什么样」的最佳时点——printk 那句「without the controversial changes」值得玩味。
    link: "https://lore.kernel.org/lkml/<20261223190723.560259-1-pbonzini@redhat.com>/"

  - type: divider
    label: "📰 media"
    kind: section

  - type: highlight
    title: "★ OmniVision OV12A10：新 sensor 驱动，binding 先行的最小 2 贴"
    meta: "〔12-24 01:32 北京〕· [PATCH 0/2] media: i2c: Add OmniVision OV12A10 image sensor driver"
    points:
      - label: 定位
        text: V4L2 sensor 驱动层——OmniVision OV12A10 首次出现主线驱动候选，结构是标准的「dt-bindings 1 贴 + i2c 驱动 1 贴」。
      - label: 做法
        text: 先用 dt-bindings 立硬件契约（ compatible、时钟、电源、链路配置），再走 V4L2 subdev 路线的驱动本体。
      - label: 效益
        text: 用这颗 sensor 的板子不再需要下游搬驱动；binding 先行也是 sensor 上游最省 review 轮次的姿势。
    relevance: "和你相关：sensor 驱动从 binding 到 subdev 的最小 2 贴结构，是你写 sensor 上游补丁时的对照模板。"
    link: "https://lore.kernel.org/linux-media/<20261223173139.3673586-1-franconbiasin+kernel@gmail.com>/"

  - type: highlight
    title: "★ microchip-isc v2：SAMA7G5 图像管线 + AWB 统计，14 帖连修"
    meta: "〔12-23 21:05 北京〕· [PATCH v2 00/14] media: microchip-isc: fix SAMA7G5 image pipeline and AWB"
    points:
      - label: 定位
        text: Microchip ISC（Image Sensor Controller）驱动的图像管线与 AWB（自动白平衡）算法——修 DPC 黑电平缩放、Bayer 输出白平衡保持、AWB 直方图 bin 索引、增益 64 位乘法、灰度世界增益封顶 4.0 等一批问题。
      - label: 做法
        text: v2 按层推进：先修 SAMA7G5 管线（DPC / 白平衡 / gamma 1.8 与 2.4 曲线），再重写 AWB 统计的容错——剔除 outlier、跳过近空通道、64 位运算防溢出。
      - label: 效益
        text: 嵌入式相机常见的「AWB 在极端场景飘」在驱动侧收敛；SAMA7G5 平台用户直接受益。
    relevance: "和你相关：AWB 统计的溢出与 outlier 处理是 ISP 算法与驱动交界处的通用坑，和 sensor/ISP 链路上的色偏问题同宗。"
    link: "https://lore.kernel.org/linux-media/<20261223130545.696994-1-balakrishnan.s@microchip.com>/"

  - type: divider
    label: "📰 DRM"
    kind: section

  - type: highlight
    title: "★ vmwgfx：RMFB / CLOSEFB 路径 UAF，可导致本地提权"
    meta: "〔12-24 05:42 北京〕· [PATCH] drm/vmwgfx: UAF in RMFB / CLOSEFB leading to LPE"
    points:
      - label: 定位
        text: vmwgfx（VMware 虚拟 GPU 驱动）的 framebuffer 管理——RMFB（移除 fb）与 CLOSEFB 路径存在 UAF（释放后使用），标题直指可造成 LPE（本地提权）。
      - label: 做法
        text: 单贴修复 framebuffer 对象的引用与生命周期；具体竞态窗口与修法见原文。
      - label: 效益
        text: 虚拟化桌面 / 云桌面场景的安全补丁；值得留意后续是否进 stable 回移植。
    relevance: "和你相关：UAF → LPE 是内核安全的高危组合，DRM 对象生命周期（gem / framebuffer 引用计数）正是这类 bug 的高发区。"
    link: "https://lore.kernel.org/dri-devel/<5wM7SldTkNICsdqzqC0p2XKSdP-zAu9uAREpsKcjkUE02tfeZrIi7uuucY5faz2UaFHtR9PVq0uEtdzNDpJwGq1jUPFquWy9Z9gWByG4LZA=@proton.me>/"

  - type: divider
    label: "📰 mm"
    kind: section

  - type: highlight
    title: "★ zswap：writeback 后重查 zswap.max，限额不再被冲穿"
    meta: "〔12-23 22:37 北京〕· [PATCH 0/2] mm: zswap: stop usage from growing far past memory.zswap.max"
    points:
      - label: 定位
        text: zswap（压缩交换缓存）的 cgroup 限额执行——writeback 完成后没有重查 memory.zswap.max，用量可能冲过限额继续长。
      - label: 做法
        text: 2 贴：writeback 后重查 zswap.max、超限即拒写；配套 selftest 覆盖 THP swapout 场景。
      - label: 效益
        text: cgroup 内存管控语义变硬——容器 / 多租户场景里 zswap 用量不再能「先斩后奏」。
    relevance: "和你相关：限额「检查点放在慢路径之后」是通用竞态模式，套到 ISP 缓冲配额、dma-buf 记账上都成立。"
    link: "https://lore.kernel.org/linux-mm/<20261223-zswap-max-recheck-v1-0-4303ee403756@samsung.com>/"

  - type: divider
    label: "📰 PCI"
    kind: section

  - type: highlight
    title: "★ pciehp v4：插着卡却读出「电源关」，热插拔状态校正"
    meta: "〔12-23 23:03 北京〕· [PATCH v4 0/3] PCI: pciehp: Handle a populated slot whose power control reads off"
    points:
      - label: 定位
        text: PCIe 热插拔（pciehp）的边界场景：槽位里明明插着卡，电源控制器却读回「off」——此前驱动会把它当空槽处理。
      - label: 做法
        text: v4 三贴：电源控制读不出时返回 -ENODEV；占用槽位读到 off 时主动上电；对该槽位下游设备做移除式状态校正。
      - label: 效益
        text: 服务器热插拔健壮性修复；来自 Amazon，大概率源于真实 fleet 里撞上过的案例。
    relevance: "和你相关：「硬件状态与软件假设不一致时先校正状态」是驱动健壮性的通用原则，camera 链路 resume 后同样适用。"
    link: "https://lore.kernel.org/linux-pci/<20261223150337.65562-1-sieberf@amazon.com>/"

  - type: divider
    label: "📰 net"
    kind: section

  - type: highlight
    title: "★ dpaa2 v2：IRQ 拆除顺序与 MAC 生命周期，12 帖大修"
    meta: "〔12-24 00:41 北京〕· [PATCH net v2 00/12] dpaa2: fix IRQ teardown and MAC handling on endpoint change"
    points:
      - label: 定位
        text: NXP DPAA2 网络子系统（eth + switch + mac）的拆除路径——IRQ 释放顺序、serdes phy 泄漏、endpoint 变更时的 MAC 连接，一组会崩 / 会漏的真实问题。
      - label: 做法
        text: 12 贴按资源生命周期重排：先断 MAC 再注销 netdev、IRQ 先于 MC 资源释放、端口停止时清链路缓存。
      - label: 效益
        text: 热拔与 endpoint 重构场景的稳定性修复；SolidRun（DPAA2 开发板厂商）持续上游。
    relevance: "和你相关：serdes phy 的 connect/disconnect 严格配对，与 camera 的 GMSL / MIPI 链路管理是同一类「物理层资源配对」问题。"
    link: "https://lore.kernel.org/netdev/<20261223-dpaa2-crashes-v2-0-cd1db8dbac5e@solid-run.com>/"

  - type: divider
    label: "📰 fs"
    kind: section

  - type: highlight
    title: "★ fs-verity v3：sparse 文件的空洞也要过完整性校验"
    meta: "〔12-23 15:03 北京〕· [PATCH v3 0/2] fs: verify holes in block-backed fs-verity reads"
    points:
      - label: 定位
        text: fs-verity（文件完整性校验）读取路径——sparse 文件的空洞（hole）在 block-backed 读取时未参与校验，留着「空洞内容被篡改但验证照过」的缝隙。
      - label: 做法
        text: 2 贴：block_read_full_folio 校验空洞范围，ext4 mpage 读路径跟上；配套 xfstest generic/574 覆盖混合 sparse-hole 场景。
      - label: 效益
        text: fs-verity 完整性语义补齐一个边角；Android 与容器镜像这类依赖 fs-verity 的场景更安全。
    relevance: "和你相关：完整性设计里最容易漏的就是「没有数据」的部分——稀疏数据也要过校验。"
    link: "https://lore.kernel.org/linux-fsdevel/<20261223070317.727984-1-shawnq1@163.com>/"

  - type: divider
    label: "📰 block"
    kind: section

  - type: highlight
    title: "★ zone write plug v5：越界写先拒，bio 失败的 plug 清理修对"
    meta: "〔12-24 05:15 北京〕· [PATCH v5 0/2] block: fix zone write plug error handling"
    points:
      - label: 定位
        text: 分区写设备（ZNS SSD / SMR 盘）的 zone write plug（分区写插）机制——越过 zone capacity 的写应在 plug 之前就被拒，bio 失败时 plug 的错误处理也不对。
      - label: 做法
        text: v5 两贴：先在 plug 之前拒掉越 zone capacity 的写（fail fast），再修 bio 失败路径上的 plug 清理。
      - label: 效益
        text: 分区存储在异常写入下行为可预期；走到 v5 说明 review 在收敛。
    relevance: "和你相关：写路径「先校验再入队」的顺序问题，与 ISP 里「先校验格式再 kick 硬件」同理。"
    link: "https://lore.kernel.org/linux-block/<20261223211516.2422186-1-mc@raidlab.org>/"

  - type: divider
    label: "📌 机制雷达：4 条跨域大改动"
    kind: primary
  - type: toc
    items:
      - label: rust-i2c 上车
        text: Rust 抽象再落一条子系统线——rust-i2c-next 的 PR 随 7.5 窗口上路，i2c 驱动的 Rust 化进入冲刺。<a href="https://lore.kernel.org/rust-for-linux/<1798052726366.513dea7f90274605b77907918f0a1b6f@linux.dev>/">原文</a>
      - label: PCI 复位挡 IOMMU
        text: 阿里 v3 9 贴给 slot/bus 复位加 IOMMU 安全屏障——复位期间阻断 DMA，防止设备在复位窗口里乱写内存，附 KUnit 测试。<a href="https://lore.kernel.org/linux-pci/<20261223074336.1022834-1-jiangtianfeng@linux.alibaba.com>/">原文</a>
      - label: liveupdate 冻结会话
        text: LUO v7 引入 LIVEUPDATE_SESSION_FREEZE ioctl 与增量会话序列化——kexec 无缝升级路上，「冻结 → 序列化 → 新内核恢复」的分工更清晰。<a href="https://lore.kernel.org/linux-mm/<20261223171414.2923988-1-tatashin@kernel.org>/">原文</a>
      - label: KVM 向量化报错
        text: v4 让 VMX EPT misconfig 与 SVM NPF 在事件注入（vectoring）时显式报错——虚拟化调试从「静默挂死」变「明确失败」。<a href="https://lore.kernel.org/lkml/<20261223220056.58-1-ndokutovich@gmail.com>/">原文</a>

  - type: divider
    label: "📖 本期概念速查"
    kind: primary
  - type: toc
    items:
      - label: FRL
        text: Fixed Rate Link，HDMI 2.1 的高速链路模式——4 条数据 lane、每条最高 12Gbps、合计 48G，取代 TMDS 的 3 数据 + 1 时钟通道架构，是 4K@120 / 8K@60 的物理层门票。
      - label: TxFFE
        text: Tx Feed-Forward Equalizer，发送端前馈均衡——FRL 高速率下补偿信道损耗的预加重机制，链路训练时按速率档位协商。
      - label: 合并窗口
        text: 大版本发布后约两周的「进货期」：各子系统维护者把 -next 里攒好的分支 PR 给 Linus；窗口一关，新特性只能等下一班。
      - label: zone write plug
        text: 分区写设备（ZNS / SMR）的写序管理机制——同一 zone 内的写按序落盘，是块层对「分区必须顺序写」这一硬件约束的软件解法。

  - type: more
    title: "更多动态"
    items:
      - link: "https://lore.kernel.org/linux-media/<20261223-b4-msm8937-venus-v2-0-f29e4eb6e7ec@proton.me>/"
        text: "[PATCH v2 0/4] media: venus 支持 Qualcomm MSM8937 视频编解码"
        time: "12-23 19:14"
      - link: "https://lore.kernel.org/dri-devel/<20261223-lt9611c-v7-v21-0-b0af163803fd@oss.qualcomm.com>/"
        text: "[PATCH v21 0/2] Lontium LT9611C MIPI DSI 转 HDMI bridge 第 21 版"
        time: "12-24 01:17"
      - link: "https://lore.kernel.org/netdev/<tencent_90D9A4C3956D5EECDAD711A73E9121057F0A@qq.com>/"
        text: "[PATCH net v6 0/4] mptcp：token 哈希序、token 0 与回收 socket 加固"
        time: "12-24 00:48"
      - link: "https://lore.kernel.org/linux-mm/<20261223115636.275396-1-yebin@huaweicloud.com>/"
        text: "[PATCH v4 00/12] quota：dquot 查找与获取的冻结保护"
        time: "12-23 19:57"
      - link: "https://lore.kernel.org/linux-fsdevel/<20261223100034.2087236-1-zenghongling@kylinos.cn>/"
        text: "[PATCH v2 0/5] ntfs：内存尺寸统一置于 size_lock 保护"
        time: "12-23 18:00"
      - link: "https://lore.kernel.org/linux-mm/<20261223085442.2106710-1-ruanjinjie@huawei.com>/"
        text: "[PATCH -next 0/2] MGLRU 实现搬入独立文件 mm/lru_gen.c"
        time: "12-23 16:54"
      - link: "https://lore.kernel.org/lkml/<aywKW2RlP7DJ-Sdu@pathway.suse.cz>/"
        text: "[GIT PULL] printk for 7.5（明确不含争议改动）"
        time: "12-24 01:52"
      - link: "https://lore.kernel.org/lkml/<ayw92dK6QpdjFyaY@mail.minyard.net>/"
        text: "[GIT PULL v2] IPMI 修复 for 7.5"
        time: "12-24 05:32"

  - type: closing
    tagline: "如果对你有用，点个赞，或转给需要的朋友。"
    source: "数据来源：lore.kernel.org（全内核 13 列表）· 数据截至 12-24 06:51 北京"
---
