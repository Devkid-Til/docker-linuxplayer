---
title: "PowerVR 显存路径大修进入 v2：VM bind 七贴归一堵死 UAF；Type-C 备用模式 35 贴并入 UCSI GLINK"
date: "2026-12-27"
desc: "12-27 雷达：PowerVR VM bind v2 七贴修 UAF；高通 35 贴 Type-C altmode 并入 UCSI GLINK；v4l2 新增 sensor 共享助手。"
column: "daily"
tags: ["media", "DRM", "mm", "PCI", "net", "block", "Rust", "LSM", "fs", "sched"]
blocks:
  - type: hook
    text: >-
      周末的内核圈有两条主线值得花 3 分钟：<strong>PowerVR 显存管理大修进入 v2</strong>——七贴把
      VM bind 收成一条路、从结构上堵死 UAF；以及 <strong>Type-C 备用模式 35 贴大合并</strong>，
      高通把 altmode 整体并入 UCSI GLINK，删掉独立驱动。

  - type: image
    src: "http://kernelplayer.oss-cn-beijing.aliyuncs.com/kernel-blog/2026-12-27/cover.png"
    alt: "封面 · 12月27日 · PowerVR 显存路径大修与 Type-C 35 贴合并"

  - type: divider
    label: "📊 板块活跃度"
    kind: section
  - type: image
    src: "http://kernelplayer.oss-cn-beijing.aliyuncs.com/kernel-blog/2026-12-27/board-heat.png"
    alt: "板块活跃度条形图 · 12-27 近 24h"
  - type: paragraph
    text: >-
      近 24h 各板块真实计数：net 156 · DRM 110 · media 48 · fs 33 · mm 27 · block 27 ·
      PCI 20 · rt 10 · arch 7 · Rust 6 · LSM 5 · virtio 0（合计 449）。
      <strong>v7.5 合并窗逢周末，流量整体回落</strong>——net/DRM 仍居前二，media 较昨日 26
      翻倍到 48，v4l2 新助手系列与 sensor 新驱动评审带动。

  - type: divider
    label: "🎬 今日导读"
    kind: primary
  - type: toc
    items:
      - label: 头条
        text: PowerVR VM bind v2 七贴——GPUVM 切立即模式，map/unmap 合一，UAF 与挂死从结构上消除
      - label: 头条
        text: Type-C altmode 35 贴并入 UCSI GLINK——独立 altmode 驱动删除，新增 typec_enter_usb()
      - label: media
        text: v4l2 新增 mode-list sensor 共享助手五贴、SK Hynix Hi-1337 新驱动评审
      - label: DRM
        text: msm DP 热插拔状态机 v4 六贴、amdgpu 恢复 VRR 翻页节流
      - label: 板块
        text: zswap 收敛 NUMA 回收边界、binfmt_elf 批量读 argv、AMD USB4 电源管理讨论
      - label: 板块
        text: conntrack 分片重组后 skb 状态修复 v4、aoe 内存损坏双修复、Rust 抽象层三连收紧
      - label: 跨域
        text: KVM 嵌套 NPT 修复两线并进、Apple M4 Pro/Max 与 M5 进 KVM
      - label: 机制
        text: v4l2-ml-sensor、GPUVM immediate、sched proxy v4、RWF_WRITEBACK、nVMX 检查补齐
      - label: 速查
        text: GPUVM、UCSI/PPM、altmode、HPD、VRR/BTR、PDPTE、Landlock、housekeeping CPU

  - type: divider
    label: "💡 今日头条"
    kind: primary

  - type: headline
    title: "PowerVR 显存路径大修 v2：map/unmap 合成一条路，UAF 与挂死从结构上消失"
    meta: "〔12-27 03:06 北京〕· [PATCH v2 0/7] drm/imagination: Fix and consolidate the VM bind paths"
    points:
      - label: 现状
        text: PowerVR 驱动的显存管理走 GPUVM（GPU 侧虚拟内存框架），map 和 unmap 是两条分离路径，各自拿锁、各自和 MMU（显存页表单元）同步。v1 系列昨天刚上过本报亮点。
      - label: 痛点
        text: 旧路径有两个真 bug：GEM 对象在 MMU 刷写完成前就被释放，构成 UAF（释放后使用）；unmap 失败时 pvr_vm_unmap_all() 直接挂死。两条路径还重复维护同一份逻辑。
      - label: 方案
        text: v2 七贴层层推进：释放 bind 资源前先同步并刷写 MMU；GPUVM 切到 immediate（立即）模式；map/unmap 外围不再拿预留锁；MMU 操作上下文的初始化/销毁从分配中拆出；顺手修掉 UAF 与挂死；最后把 map 和 unmap 合并成一条 bind 路径。
      - label: 为什么
        text: immediate 模式下页表操作在 bind 调用当场完成，不再延迟到首次使用时异步生效——对象生命周期不跨异步回调，锁边界和错误路径都随之变简单，这是敢把两条路并成一条的底气。
      - label: 效益
        text: 内存安全类 bug 从结构上消除，而不是再贴两个补丁；后续新功能只在一条路径上加。PowerVR 是 IMG 系 GPU 的上游开源栈，这条路径就是以后所有改动的底座。
      - label: 下一步
        text: v2 进入评审；前一天刚发 v1、隔天出 v2，迭代节奏说明作者在积极收敛，值得跟踪合入时间。
    verdict: "先删复杂性再谈功能——这类「合并路径」的大修，比加新特性更能延长子系统的寿命。"
    link: "https://lore.kernel.org/linux-media/<20261227-pvr-vm-bind-v3-prep-v2-0-fb534da51a76@gmail.com>/"

  - type: headline
    title: "Type-C 备用模式 35 贴大合并：altmode 收进 UCSI GLINK，独立驱动直接删除"
    meta: "〔12-26 21:44 北京〕· [PATCH v2 00/35] usb: typec: ucsi: glink: merge in altmode support · Qualcomm"
    points:
      - label: 现状
        text: 高通平台的 Type-C 备用模式（altmode：DisplayPort、Thunderbolt 等）由独立的 pmic_glink_altmode 驱动负责；UCSI（USB Type-C 系统管理接口）核心只管标准命令，两边各维护一份模式状态机。
      - label: 痛点
        text: 两套驱动重复解析线缆 VDO、各自决定何时进退模式；DP 的 HPD（热插拔检测）上报与 mux（通道切换器）设置顺序两边不一致，行为随平台分叉。
      - label: 方案
        text: 35 贴把 altmode 整体并入 UCSI GLINK：DP 先设 mux 再报 HPD；Thunderbolt 跟随 PPM（平台策略管理器）进退模式；新增 typec_enter_usb() 统一处理 USB4；给 UCSI 2.0 以下旧固件加 quirk；最后一贴删除独立 altmode 驱动。
      - label: 为什么
        text: 单一驱动等于单一事实来源——模式状态机只维护一份，厂商二次分叉的空间被压缩，review 也只需要看一处。
      - label: 效益
        text: 高通 X1E 等平台的 USB4/DP 输出行为统一；ChromeOS 的 cros_ec_typec 同步切到新接口，生态跟随者已有示范。
      - label: 下一步
        text: v2 评审中；35 贴的体量大概率分批合入，关注 typec_enter_usb() 这类新接口是否先落地。
    verdict: "删驱动比加驱动难——敢删，说明新路径已经在自家平台上用顺了。"
    link: "https://lore.kernel.org/lkml/<20261226-ucsi-glink-altmode-v2-0-1f61ceb72f8f@oss.qualcomm.com>/"

  - type: divider
    label: "📰 media"
    kind: section

  - type: highlight
    title: "★ v4l2 新增 mode-list sensor 共享助手：模式表、翻转、裁剪样板收进公共层"
    meta: "〔12-26 19:41 北京〕· [PATCH 1/5] v4l2: Add v4l2 mode-list sensor helper · Qualcomm"
    points:
      - label: 定位
        text: V4L2 子系统 / sensor 驱动样板代码——每家驱动都在重写同一份模式表遍历
      - label: 做法
        text: 新增 v4l2-ml-sensor 助手：模式列表管理、flip（镜像翻转）、get_selection 三件套收进公共层；ov2740 驱动随后两贴转成 CCI 寄存器助手与新助手，作为迁移示范。
      - label: 效益
        text: 新 sensor 驱动可以少写几百行样板；框架刚进评审，正是跟进与提意见的窗口期。
    relevance: "写 camera sensor 驱动的读者直接相关——下一个新驱动可以站在这个助手上起步。"
    link: "https://lore.kernel.org/linux-media/<20261226114140.45586-2-johannes.goede@oss.qualcomm.com>/"

  - type: highlight
    title: "★ SK Hynix Hi-1337 图像传感器驱动进入评审"
    meta: "〔12-27 04:48 北京〕· [PATCH 2/2] media: i2c: Add SK Hynix Hi-1337 image sensor driver"
    points:
      - label: 定位
        text: media / i2c sensor 新驱动——又一颗向上游走的新传感器
      - label: 做法
        text: v1 系列正在按评审意见多轮讨论寄存器表与模式定义。
      - label: 效益
        text: 评审过程本身就是新驱动怎么写的活教材。
    relevance: "近期要交 sensor 驱动的读者，建议把这条线程的评审意见当 checklist 看。"
    link: "https://lore.kernel.org/linux-media/<3e0da81c-2a4a-4047-bba8-15b872370d77@dxdmail.cc>/"

  - type: divider
    label: "📰 DRM"
    kind: section

  - type: highlight
    title: "★ msm DP 热插拔状态机大修 v4：HPD 跟踪、PHY 生命周期、IRQ 直发六贴"
    meta: "〔12-26 07:29 北京〕· [PATCH v4 0/6] drm/msm/dp: fix HPD state tracking, PHY lifecycle, and external/IRQ HPD"
    points:
      - label: 定位
        text: DRM / 高通 DisplayPort 控制器——热插拔状态在挂起与恢复边界上错乱
      - label: 做法
        text: 跟踪 DP_SINK_COUNT 并同步 prev_sink_count；修正 HPD plugged、AUX gate 与 runtime PM 的跟踪；插线状态下跨 link unprepare 保持 PHY 初始化；EDID blob 缺失时按需重读；native IRQ_HPD 直接分发到处理函数。
      - label: 效益
        text: DP 热插拔在电源状态切换边界上的偶发黑屏/不识别整体收敛。
    relevance: "做显示链路的读者：这是一组教科书式的 HPD 状态机修复，迭代到 v4 说明评审很细。"
    link: "https://lore.kernel.org/dri-devel/<20261225232936.23323-1-gianfranco.mariotti94@gmail.com>/"

  - type: highlight
    title: "★ amdgpu 恢复 VRR 下的翻页节流：让翻页等最长帧"
    meta: "〔12-27 01:04 北京〕· [PATCH 0/2] drm/amd/display: Flips that wait for the longest frame with VRR"
    points:
      - label: 定位
        text: DRM / amdgpu 显示——VRR（可变刷新率）下翻页节奏被提前打断
      - label: 做法
        text: 恢复 DCN 硬件上 VRR 的 flip 节流，让翻页等待最长帧；同时允许翻页提前结束 BTR（帧传输空隙）帧。
      - label: 效益
        text: VRR 游戏场景帧节奏更稳，画面撕裂窗口收窄。
    relevance: "图形栈性能方向的读者可关注其帧 pacing 思路。"
    link: "https://lore.kernel.org/dri-devel/<20261226-amdgpu-vrr-flips-v1-0-7e801f9b0810@gmail.com>/"

  - type: more
    title: "更多动态"
    items:
      - text: "ov5693 v4 五贴：模式切换、翻转与 autosuspend 修复"
        time: "12-27 02:08"
        link: "https://lore.kernel.org/linux-media/<20261226180506.28338-1-leonid.shutov.main@gmail.com>/"
      - text: "s5k3m5/s5kjn1：get_selection 返回的裁剪高度修复"
        time: "12-27 01:16"
        link: "https://lore.kernel.org/linux-media/<f085f3b2-0e66-49b7-a9af-4bb5b1acced1@ixit.cz>/"
      - text: "vivid：TPG 裁剪选择后的 stride 修复"
        time: "12-27 06:44"
        link: "https://lore.kernel.org/linux-media/<20261226224413.30575-1-manuamarillo833@gmail.com>/"
      - text: "exynos decon7/fimd/dpi 三组系列：拆除顺序与 OF 引用计数修复"
        time: "12-26 19:48"
        link: "https://lore.kernel.org/dri-devel/<20261226-drm-exynos-decon7-fixes-v1-0-96addf831c89@gmail.com>/"
      - text: "fb-helper v7：blanked 输出跨 restore/pan 保持关闭"
        time: "12-26 19:16"
        link: "https://lore.kernel.org/dri-devel/<cover.1798282399.git.j@gnu.org>/"
      - text: "etnaviv：拒绝 native GEM 对象的 COW 映射"
        time: "12-26 15:11"
        link: "https://lore.kernel.org/dri-devel/<20261226-etnaviv-cow-v1-1-0d4474ddeeb0@gmail.com>/"
      - text: "st7703 新增 Aislpc R36Max 面板三贴"
        time: "12-27 01:33"
        link: "https://lore.kernel.org/dri-devel/<20261226-r36max-st7703-v1-0-cf923fe4b369@gaarai.com>/"
      - text: "nouveau：gv11b 支持 reclocking"
        time: "12-27 00:15"
        link: "https://lore.kernel.org/dri-devel/<20261226-gv11b-devfreq-v1-1-ba291b05db47@gmail.com>/"

  - type: divider
    label: "📰 mm"
    kind: section

  - type: highlight
    title: "★ zswap：LRU_STOP 后不再收缩其他 NUMA 节点"
    meta: "〔12-26 09:40 北京〕· [PATCH v1 -next] mm: zswap: stop shrinking other nodes on LRU_STOP · 华为"
    points:
      - label: 定位
        text: mm / zswap（压缩交换缓存）——多节点机器的回收边界越界
      - label: 做法
        text: 命中 LRU_STOP 后停止继续收缩其他节点的 zswap 池。
      - label: 效益
        text: NUMA 机器上回收行为符合节点局部性预期，避免跨节点抖动。
    relevance: "管理 NUMA 服务器的读者：这类边界修复对长尾延迟有直接影响。"
    link: "https://lore.kernel.org/linux-mm/<20261226021001.3034727-1-caixinchen1@huawei.com>/"

  - type: highlight
    title: "★ binfmt_elf：x86-64 原生路径批量读取 argv"
    meta: "〔12-27 02:46 北京〕· [PATCH] binfmt_elf: Batch argv accesses on native x86-64"
    points:
      - label: 定位
        text: exec 加载路径——ELF 启动时逐个拷贝参数带来的页故障开销
      - label: 做法
        text: native x86-64 上把 argv 的访问改为批量进行。
      - label: 效益
        text: 短生命周期进程的启动路径缩短，脚本密集型负载受益。
    relevance: "关注进程启动性能的读者。"
    link: "https://lore.kernel.org/linux-mm/<20261226184613.441731-1-nenkov2004@gmail.com>/"

  - type: divider
    label: "📰 PCI"
    kind: section

  - type: highlight
    title: "★ AMD USB4 隧道 Root Port 的 D3 电源管理讨论升温"
    meta: "〔12-27 04:17 北京〕· [PATCH 0/2] PCI: Disable PME IRQ in D3 on AMD USB4 tunneled Root Ports"
    points:
      - label: 定位
        text: PCI 电源管理——USB4 隧道 Root Port 进 D3 后的 PME 中断该不该关
      - label: 做法
        text: 补丁提出在 D3 下关闭 PME IRQ，维护者与报告者围绕唤醒语义多轮讨论；同期还有人报告 ASM2464PD 硬盘盒在 USB4 Root Port runtime suspend 下链路训练过慢、反复回退到 USB 模式。
      - label: 效益
        text: 结论未出，但 AMD 新平台的 USB4 电源管理已是活跃问题区，扩展坞用户值得跟踪。
    relevance: "用 USB4/雷电扩展坞的读者。"
    link: "https://lore.kernel.org/linux-pci/<azAgvgYnbhkSU4O6@wunner.de>/"

  - type: divider
    label: "📰 net"
    kind: section

  - type: highlight
    title: "★ conntrack 分片重组后 skb 状态修复 v4：tc 与 OVS 不再拿到错乱包"
    meta: "〔12-26 13:50 北京〕· [PATCH net v4 0/3] net/sched, openvswitch: fix skb state after conntrack defragmentation"
    points:
      - label: 定位
        text: netfilter 分片重组路径——重组完成的 skb 丢了 tc/nf egress 状态
      - label: 做法
        text: inet frags 保留完成 skb 的 tc 与 nf egress 状态；act_ct 在分片重组后检查链路层头；openvswitch conntrack 同步修复。
      - label: 效益
        text: 经过 defrag 的流量在 tc 与 OVS 管道里行为恢复一致。
    relevance: "用 OVS 或 tc 做流量工程的读者。"
    link: "https://lore.kernel.org/netdev/<20261226055012.2343-1-z2ad0nam@gmail.com>/"

  - type: highlight
    title: "★ CAN vxcan：跨网络命名空间的 can-gw 路由修复 v4"
    meta: "〔12-27 05:35 北京〕· [PATCH can v4 0/3] can: vxcan: fix can-gw routing across network namespaces"
    points:
      - label: 定位
        text: CAN 总线虚拟接口——vxcan 跨 netns 时网关路由状态错误
      - label: 做法
        text: can_iif 的设置与 hop 计数重置只在真正跨命名空间时发生；配套补 selftests 与文档。
      - label: 效益
        text: 容器化车载/工控环境里 CAN 网关路由恢复正确。
    relevance: "车载 CAN 与工控总线读者。"
    link: "https://lore.kernel.org/netdev/<20261226213526.238269-1-benjamin.aregger@kognetwork.ch>/"

  - type: more
    title: "更多动态"
    items:
      - text: "MGLRU：look_around 时更新 memcg Bloom 过滤器"
        time: "12-26 21:39"
        link: "https://lore.kernel.org/linux-mm/<eae7391a-adcb-4ac1-aabb-415a69786a7a@gmail.com>/"
      - text: "readahead RFC：初始预读窗口改用大 folio 两贴"
        time: "12-26 12:28"
        link: "https://lore.kernel.org/linux-mm/<20261226042743.1976694-1-chizhiling@163.com>/"
      - text: "dw-rockchip：L23 ready 超时不再让 suspend 失败"
        time: "12-26 13:03"
        link: "https://lore.kernel.org/linux-pci/<20261226050249.3565-1-n482525715@163.com>/"
      - text: "brcmstb：BCM4908 打开 inbound window 与 MSI 两贴"
        time: "12-26 08:32"
        link: "https://lore.kernel.org/linux-pci/<20261226003226.2560732-1-kudzo51@gmail.com>/"
      - text: "mtk_eth_soc 八贴：按 MAC 跟踪 DMA 所有权、XDP 按 MAC 分离"
        time: "12-26 10:26"
        link: "https://lore.kernel.org/netdev/<179825200951.179043.474475951409542612@kernel.org>/"
      - text: "pse-pd pd692x0 固件更新修复四贴"
        time: "12-26 20:24"
        link: "https://lore.kernel.org/netdev/<20261226122442.3990221-1-github@szelinsky.de>/"
      - text: "PTP_SYS_OFFSET_EXTENDED 未初始化 sts 修复三贴"
        time: "12-26 19:47"
        link: "https://lore.kernel.org/netdev/<20261226114652.3854815-1-saeedb@amazon.com>/"
      - text: "xpcs rockchip：CSR 时钟常开、PMA ID 回退 VSMMD 1"
        time: "12-26 09:51"
        link: "https://lore.kernel.org/netdev/<20261226015110.3693417-1-coiaprant@gmail.com>/"

  - type: divider
    label: "📰 block"
    kind: section

  - type: highlight
    title: "★ aoe 内存损坏双修复 v2：拆除持锁 + 写帧限长"
    meta: "〔12-27 06:22 北京〕· [PATCH v2 0/2] aoe: two fixes for memory corruption"
    points:
      - label: 定位
        text: block / AoE（ATA over Ethernet）——帧列表拆除竞态与写帧分片越界
      - label: 做法
        text: aoedev_downdev() 拆除帧列表时持 d->lock；写帧的 bio 段数限制在 MAX_SKB_FRAGS 以内。
      - label: 效益
        text: 老协议驱动堵住两个真实内存损坏点。
    relevance: "网络存储方向的读者。"
    link: "https://lore.kernel.org/linux-block/<20261226222223.1613814-1-qwe.aldo@gmail.com>/"

  - type: highlight
    title: "★ null_blk：overwrite 不再绕过写缓存"
    meta: "〔12-27 05:59 北京〕· [PATCH] null_blk: don't let overwrites bypass the write cache"
    points:
      - label: 定位
        text: block / null_blk 测试驱动——overwrite 路径语义与真实盘不一致
      - label: 做法
        text: overwrite 写入同样经过 write cache 语义处理。
      - label: 效益
        text: null_blk 模拟更贴近真实设备，基于它的测试结论更可信。
    relevance: "用 null_blk 做块层功能与性能测试的读者。"
    link: "https://lore.kernel.org/linux-block/<20261226215828.2573356-1-mc@raidlab.org>/"

  - type: divider
    label: "📰 Rust"
    kind: section

  - type: highlight
    title: "★ Rust 抽象层三连收紧：GEM 对齐、ZST 对齐、父设备生命周期"
    meta: "〔12-27 04:36 北京〕· [PATCH] rust: drm: gem: reject unaligned object sizes（等三贴）"
    points:
      - label: 定位
        text: Rust for Linux 抽象层——三处「类型系统挡不住」的边界假设
      - label: 做法
        text: drm gem 拒绝未对齐的对象尺寸；alloc 为 boxed ZST（零大小类型）保留 FOREIGN_ALIGN；device 修复对父设备生命周期的隐含假设。
      - label: 效益
        text: Rust 封装与 C 语义的接缝继续收紧，每一处都把口头约定变成显式检查。
    relevance: "关注 Rust 驱动开发的读者：这类补丁是写抽象时的防御范本。"
    link: "https://lore.kernel.org/rust-for-linux/<20261226203535.2443017-1-georgeandrout13@gmail.com>/"

  - type: divider
    label: "📰 LSM"
    kind: section

  - type: highlight
    title: "★ Landlock 网络权限 × cgroup BPF 地址重写：两层安全语义怎么叠加"
    meta: "〔12-26 11:30 北京〕· Landlock network rights and cgroup sock_addr BPF rewrites"
    points:
      - label: 定位
        text: 安全层交叉——Landlock 网络权限判定与 cgroup sock_addr BPF 改写地址同时生效时，以哪个地址为准
      - label: 做法
        text: 社区开线程讨论两者叠加时的判定基准与兼容方向。
      - label: 效益
        text: 结论会直接影响容器沙箱里网络策略的写法，值得提前关注。
    relevance: "做沙箱/容器安全的读者。"
    link: "https://lore.kernel.org/linux-security-module/<CALgo1C8EVgicLX8asW3D44carsBQencDMJ1vsgmK6qcLJuJuhQ@mail.gmail.com>/"

  - type: divider
    label: "📰 跨域 · KVM 与平台"
    kind: section

  - type: highlight
    title: "★ KVM 嵌套虚拟化两线并进：NPT 影子页修复 + VM-Enter 检查补齐"
    meta: "〔12-27 05:19 北京〕· [PATCH 0/2] KVM: x86/mmu: Fix shadowing of nested NPT PAE PDPTEs"
    points:
      - label: 定位
        text: KVM x86 MMU——嵌套 NPT（二级页表）PAE 模式下 PDPTE 的影子页处理错误；同场另有 v4 五贴补齐嵌套 VM-Enter 缺失的 guest-state 检查
      - label: 做法
        text: 对保留位直接触发 fault；嵌套 NPT 的 PDPTE 变化时重载 PAE 根；另一组系列拒绝 HLT 状态下非法的注入事件与非规范 CET 值。
      - label: 效益
        text: 嵌套虚拟化的正确性与安全边界一起收紧。
    relevance: "虚拟化方向读者。"
    link: "https://lore.kernel.org/lkml/<20261226211924.49393-1-guido.iaquinti@gmail.com>/"

  - type: highlight
    title: "★ Apple M4 Pro/Max 与 M5 进入 KVM 支持列表"
    meta: "〔12-27 01:54 北京〕· [PATCH RFT 0/2] arm64: KVM support for Apple M4 Pro, M4 Max and M5"
    points:
      - label: 定位
        text: arm64 / KVM——Apple Silicon 新机型的虚拟化地基
      - label: 做法
        text: 新增 M4 Pro、M4 Max、M5 的 CPU 部件号并套用既有 workaround；同场另一贴把 M5 Max 与 M6 的 CPU ID 也加了进来。
      - label: 效益
        text: Asahi 生态在新机型上跑虚拟机的先决条件就位。
    relevance: "arm64 与 Apple Silicon 方向的读者。"
    link: "https://lore.kernel.org/lkml/<cover.1798307360.git.sinha.aryan03@gmail.com>/"

  - type: divider
    label: "⚙️ 机制雷达：六条跨域机制级改动"
    kind: primary
  - type: toc
    items:
      - label: v4l2-ml-sensor
        text: "sensor 驱动的模式表/flip/selection 样板收进共享助手，ov2740 首个迁移 · <a href=\"https://lore.kernel.org/linux-media/<20261226114140.45586-2-johannes.goede@oss.qualcomm.com>/\">原文</a>"
      - label: UCSI GLINK 合并
        text: "Type-C altmode 并入 UCSI GLINK，独立驱动删除，新增 typec_enter_usb() 统一 USB4 入口 · <a href=\"https://lore.kernel.org/lkml/<20261226-ucsi-glink-altmode-v2-0-1f61ceb72f8f@oss.qualcomm.com>/\">原文</a>"
      - label: GPUVM immediate
        text: "imagination 把页表操作从延迟改立即，map/unmap 并为一条 bind 路径 · <a href=\"https://lore.kernel.org/linux-media/<20261227-pvr-vm-bind-v3-prep-v2-0-fb534da51a76@gmail.com>/\">原文</a>"
      - label: sched proxy v4
        text: "调度代理执行把 task selection 与 donor commit 拆开，为后续扩展让路 · <a href=\"https://lore.kernel.org/lkml/<20261227-sched-proxy-v4-1-0c32caf2e939@zohomail.com>/\">原文</a>"
      - label: RWF_WRITEBACK
        text: "preadv2 新标志 RFC：提前触发回写但不驱逐 page cache，给延迟敏感写负载一个新旋钮 · <a href=\"https://lore.kernel.org/linux-mm/<20261226023008.542985-1-farukozderim@gmail.com>/\">原文</a>"
      - label: nVMX 检查补齐
        text: "嵌套 VM-Enter 补五类 guest-state 检查，非法状态直接拒绝 · <a href=\"https://lore.kernel.org/lkml/<20261226164000.766825-1-youzih27@gmail.com>/\">原文</a>"

  - type: divider
    label: "📖 本期概念速查"
    kind: primary
  - type: toc
    items:
      - label: GPUVM / immediate 模式
        text: "GPU 侧虚拟内存管理框架；立即模式 = 页表操作在 bind 调用当场完成，不延迟到首次使用"
      - label: UCSI / PPM
        text: "USB Type-C 系统管理接口规范；PPM = 平台策略管理器，决定端口何时进/退备用模式"
      - label: altmode
        text: "Type-C 备用模式，让 DisplayPort、Thunderbolt 等信号复用同一条线缆"
      - label: HPD
        text: "热插拔检测，显示器插拔事件的硬件信号，DP/HDMI 状态机的输入源"
      - label: VRR / BTR
        text: "可变刷新率；BTR 是帧间可插入的空白窗口，VRR 靠它调整帧节奏"
      - label: PDPTE
        text: "PAE 分页模式的顶层页表项；嵌套 NPT 下它的影子页处理直接影响虚拟化正确性"
      - label: Landlock
        text: "非特权进程也能自我沙箱化的 LSM，常用于容器与应用级隔离"
      - label: housekeeping CPU
        text: "内核隔离配置里承担杂务（定时器、工作队列）的 CPU，让其余 CPU 保持无打扰"

  - type: closing
    tagline: "如果对你有用，点个赞，或转给需要的朋友。"
    source: "数据来源：lore.kernel.org（全内核 13 列表）· 北京时间 · 数据截至 12-27 06:44"
---
