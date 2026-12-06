---
title: "slab sheaves 合入 7.0 后，Redis 回环吞吐掉了 40%"
date: "2026-12-07"
desc: "sheaves 40% 回归被 K0 基线坐实；RK3588 VPU 18 连自愈；Landlock TSYNC 重写提速 6 倍。"
column: "daily"
tags: ["mm", "media", "LSM", "DRM", "PCI", "net", "fs", "sched", "Rust", "driver-core"]
blocks:
  - type: hook
    text: >-
      今天两条主线：<strong>slab sheaves 的 40% 回归被 K0 基线坐实</strong>，和 <strong>RK3588 VPU 的 18 连故障恢复</strong>——
      编码核超时、AV1 报错都能自己复位再开工；相机侧同时补上 OV7251 的复位时序与 non-continuous MIPI clock。

  - type: image
    src: "http://kernelplayer.oss-cn-beijing.aliyuncs.com/kernel-blog/2026-12-07/cover.png"
    alt: "封面 · 12月7日 · slab sheaves 的 40% 吞吐账"

  - type: divider
    label: "📊 板块活跃度"
    kind: section
  - type: image
    src: "http://kernelplayer.oss-cn-beijing.aliyuncs.com/kernel-blog/2026-12-07/board-heat.png"
    alt: "板块活跃度条形图 · 12-07 近 24h"
  - type: paragraph
    text: >-
      近 24h 各板块真实计数：net 381 · DRM 208 · mm 170 · media 88 · fs 67 · PCI 36 · block 27 ·
      Rust 14 · LSM 9 · arch 8 · rt 7 · virtio 0（合计 1015）。
      比昨日（1549）回落 34%：<strong>LSM -89%、arch -88%、rt -87%、PCI -66%、fs -60%</strong>
      回落最明显，<strong>DRM 是唯一上涨（159→208，+31%）</strong>；net 仍稳居第一大板块。

  - type: divider
    label: "🎬 今日导读"
    kind: primary
  - type: toc
    items:
      - label: 头条
        text: slab-for-7.0 的 40% 回归账——K0 基线坐实，停车 RFC 能救回大半
      - label: 头条
        text: RK3588 VPU 学会自愈：VEPU121 超时、AV1 报错都能自己复位
      - label: media
        text: OV7251 上电先等 5ms；GMSL 测试图样发生器暂时靠边
      - label: mm
        text: MGLRU 的「绝望节点」；zsmalloc 去掉 shrinker 改延迟压缩
      - label: 机制
        text: irqdomain 自动回收映射、驱动信任授权 v5、PCI 资源放置 v5

  - type: divider
    label: "💡 今日头条"
    kind: primary
  - type: headline
    title: "slab 换血后的 40%：sheaves 合入 7.0，Redis 回环吞吐至今没爬回来"
    meta: "〔12-06 18:28 北京〕· [REGRESSION] slab: Redis loopback throughput drops 40% after the sheaves merge"
    points:
      - label: 现状
        text: >-
          SLUB 分配器此前有两层对象缓存：per-CPU 缓存加 sheaves（把空闲对象捆成「一束」管理）；
          slab-for-7.0 的合并（148f95f75c51）把 per-CPU 这一层整个拿掉，只剩 sheaves 加全局 list_lock。
      - label: 痛点
        text: >-
          2 路 AMD EPYC Zen 6 系统上，Redis/memtier 走 loopback TCP 的吞吐随 slab-for-7.0 掉了约 40%，
          v7.4-rc4 仍未恢复；补回 refill 侧吞吐的 RFC 还在 list_lock 上继续撞锁。
      - label: 方案
        text: >-
          报告者把「sheaves 引入前」的 K0（9d4e6ab865c4）也拉出来实测：K0 35.1M ≈ 合并前 K1 35.36M ≈ v6.17–6.19 的 34.9–35.6M，
          而合并提交本身只有 20.74M、v7.0 为 20.17M——回归起点被钉死在 slab-for-7.0 合并上。
      - label: 为什么
        text: >-
          Hao Li 指出合并前是「per-CPU 加 sheaves」双层结构，合并后 per-CPU 层被完全移除，refill 只能走全局路径，
          损失本在预期内，但 40% 说明慢路径的命中率远超设计假设。
      - label: 效益
        text: >-
          Hao Li 的 slab parking RFC 能恢复大部分吞吐，剩下的是 refill 侧的锁竞争；这份数据点正好回答
          「为什么慢路径被打得这么狠」。
      - label: 下一步
        text: >-
          按 parking 加 refill 优化继续收敛；报告者表示可提供更多数据、协助验证补丁。对 7.4 用户来说，修复还要等几轮。
    verdict: >-
      把 K0 拉出来对比是这封邮件最值钱的一步——没有它，「sheaves 之前就慢」和「合并之后变慢」根本分不清。现在账是清楚的：回归从合并开始，停车方案能救回大半。
    link: "https://lore.kernel.org/linux-mm/<0f8ed7b18f5c807816a8a34e811e6c5693863179.camel@amd.com>/"

  - type: headline
    title: "RK3588 的 VPU 学会自愈：编码核超时、AV1 报错都能自己复位再开工"
    meta: "〔12-06 13:57 北京〕· [PATCH v4 0/18] media: verisilicon: Recover the Rockchip VPUs from faults and timeouts"
    points:
      - label: 现状
        text: >-
          RK3588 的视频编解码由 verisilicon（hantro）驱动管理：VEPU121 编码核与 AV1 解码核各自通过 IOMMU 访问内存，
          job 入队、硬件中断、完成后交还。
      - label: 痛点
        text: >-
          VEPU121 一旦出现 IOVA 故障或 AV1 解码报错，后续 job 会持续超时——驱动没有复位路径，硬件停在坏状态；
          probe/unbind 失败路径还有时钟泄漏、复位线保持等一堆毛病（Sashiko 揪出来的）。
      - label: 方案
        text: >-
          v4 十八连：给编码核与 AV1 核接上独立 reset 线（bindings、DTS、iommu/vsi、pmdomain），
          错误或超时后复位核心、重建 IOMMU 域、重开中断；reset 线改为用时才取（Philipp Zabel 建议）；
          失败 job 的 request 正确收尾，不再丢时间戳。
      - label: 为什么
        text: >-
          复位只在真出错时发生，正常路径零开销；patch 1–14 与 15–18 相互独立，方便分批合入；
          VEPU121 与 AV1 各管各的 IOMMU，互不牵连。
      - label: 效益
        text: >-
          Orange Pi 5（RK3588S）实测：强制编码器超时与 IOVA 故障后能复位继续编码；AV1 unbind/rebind 不再 SError；
          KASAN 下 216 次强制错误中断全部复位、108/108 次解码 bit-exact，344 次强制超时全部复位。
      - label: 下一步
        text: >-
          等 media 与 pmdomain 维护者评审；15 号补丁依赖尚未合并的 rockchip idle-request 导出。
    verdict: >-
      这份系列把「硬件挂了怎么办」写成了一套可验证的恢复流程——对做 RK3588 影像/视频链路的下游厂商，是可直接对照的实现参考。
    link: "https://lore.kernel.org/linux-media/<20261206-hantro-robust-v4-0-b99d33a5ec6d@gmail.com>/"

  - type: divider
    label: "📰 media"
    kind: section
  - type: highlight
    title: "OV7251 上电先等一下：软复位后 5ms 再写全局寄存器"
    meta: "〔12-07 03:31 北京〕· [PATCH v4 0/4] media: i2c: ov7251: software reset settle, autosuspend, and non-continuous clock"
    points:
      - label: 定位
        text: V4L2 i2c 子设备（全局快门 sensor）的上电与流控路径：复位、全局寄存器初始化、runtime PM 和 MIPI 时钟模式。
      - label: 做法
        text: >-
          v4 四封：全局初始化前显式软复位并 fsleep(5ms) 等 sensor 稳定；s_ctrl/s_stream 改用 pm_runtime_put_autosuspend()，
          让 probe 里配的 1s 自动挂起窗口在流重启之间真正生效；DT binding 与驱动支持 non-continuous MIPI clock（CLOCK_LANE_GATE）。
      - label: 效益或下一步
        text: 上电初始化更稳、空闲功耗更低；工业/机器视觉场景的长时间运行受益。
    relevance: "MIPI CSI-2 链路 bring-up 时，sensor 复位时序与非连续时钟配置是最常踩的两处。"
    link: "https://lore.kernel.org/linux-media/<20261206-ov7251-strobe-ncont-v4-0-f4562c3cf5b5@gmail.com>/"

  - type: highlight
    title: "GMSL 的测试图样发生器先靠边：内部 pad 还没进 UAPI，CI 先哭了"
    meta: "〔12-07 01:46 北京〕· [PATCH 2/2] media: maxim-serdes: Disable test pattern generator for now"
    points:
      - label: 定位
        text: V4L2 subdev 的 pad 模型：maxim-serdes 把 TPG（测试图样发生器）当作内部 pad 暴露，但 MEDIA_PAD_FL_INTERNAL 尚未进入 uAPI。
      - label: 做法
        text: >-
          先把 TPG pad 从 num_pads 里拿掉（串行器/解串器各一处），等 internal pad 进 UAPI 再加回；
          Hans Verkuil 建议把「为什么移除、怎么加回」写成源码注释，Sakari 表示会把两封 revert 收进 metadata 系列。
      - label: 效益或下一步
        text: 驱动不再暴露未定义的内部 pad；代价是 CI 少了 TPG 这个排障源——Niklas 正在追问 metadata 系列何时带上复归的两封。
    relevance: "GMSL2 链路 bring-up 常拿 TPG 做端到端验证；这条线决定它什么时候回来。"
    link: "https://lore.kernel.org/linux-media/<20261206174605.GA568930@ragnatech.se>/"

  - type: highlight
    title: "旧款 Qualcomm 编解码器补上 10-bit：P010/QC10C/NV21 进 HFI Gen1"
    meta: "〔12-06 07:12 北京〕· [PATCH 0/5] media: iris: sort out the 10-bit support on HFI Gen1"
    points:
      - label: 定位
        text: V4L2 stateful 编解码器 qcom/iris：HFI Gen1（初代固件接口）此前只完整支持 8-bit，10-bit 流与 P010/QC10C 输入没有贯通。
      - label: 做法
        text: 五封：gen1 编码器改用可见帧尺寸；gen1 解码 10-bit 流；新增 NV21 编码输入；按 10-bit 输入调整编码 buffer 大小；P010/QC10C 编码支持。
      - label: 效益或下一步
        text: 旧平台也能跑 10-bit 内容；前置补丁链较长，等 media 评审。
    relevance: "编解码 buffer 规划与格式协商的流程，对 V4L2 驱动开发者有参考。"
    link: "https://lore.kernel.org/linux-media/<20261206-b4-iris-gen1-10bit-v1-0-a01a8b901ce1@oss.qualcomm.com>/"

  - type: more
    title: "更多动态"
    items:
      - link: "https://lore.kernel.org/linux-media/<20261206-vdpu2-errreset-v7-0-7229b820ade3@gmail.com>/"
        text: "media：Verisilicon VDPU2 错误处理 v7——错误不再上报为成功、出错后复位解码器"
        time: "12-06 15:00"
      - link: "https://lore.kernel.org/linux-media/<20261206-iris-drc-fixes-v1-0-3d273c4549a6@gmail.com>/"
        text: "media：qcom iris DRC 两处修复——空 capture buffer 看 V4L2_BUF_FLAG_LAST、drain 期间不再发伪 EOS"
        time: "12-07 02:55"
      - link: "https://lore.kernel.org/linux-media/<SnsgmEMRyCBIt1g1CUY61JacjXO4DgN6DMOP@talkjune.com>/"
        text: "media：dvb-core 不再在写端关闭时释放 DVR 读端 buffer（2 封）"
        time: "12-06 14:13"

  - type: divider
    label: "📰 DRM"
    kind: section
  - type: highlight
    title: "RK3308 有了自己的显示通路：复用 PX30 的 VOP 2.x 定义"
    meta: "〔12-06 19:17 北京〕· [PATCH 0/3] Add Rockchip RK3308 VOP and RGB LCDC display support"
    points:
      - label: 定位
        text: Rockchip DRM 的 VOP 显示控制器层：RK3308（音频/IoT 向 SoC）此前没有 mainline 显示支持。
      - label: 做法
        text: 三封：binding 加 rockchip,rk3308-vop；驱动复用共享的 VOP 2.x（PX30）寄存器与平面定义；rk3308.dtsi 补 display-subsystem、VOP 与 LCDC RGB pinmux 节点。
      - label: 效益或下一步
        text: RK3308 板子能直接起 RGB LCD；下一步等 DT 评审。
    relevance: "Rockchip 显示系上新 SoC 的样板路径——先复用同代 VOP 定义，再补 DTS。"
    link: "https://lore.kernel.org/dri-devel/<20261206-b4-rk3308-vop-v1-0-f686c327e0e7@sakurapi.org>/"

  - type: highlight
    title: "六条 DCS 命令一次 DMA 发完：面板亮度更新从 200ms 到 35ms"
    meta: "〔12-06 18:28 北京〕· [PATCH 1/5] drm/mipi-dsi: add multi-message batch transfer support"
    points:
      - label: 定位
        text: DRM 的 MIPI DSI 主机抽象：一次 .transfer() 只发一条消息，多条 DCS 命令只能串行，每条都要等一个 VBLANK。
      - label: 做法
        text: >-
          五封：mipi_dsi_host_ops 增加可选 .transfer_batch() 与 mipi_dsi_dcs_write_batch() 助手，不支持的主机透明回退到逐条发送；
          msm/dsi 用 CMD DMA 的多包链实现批量发送，只给最后一包打 Last 标记。
      - label: 效益或下一步
        text: >-
          Samsung Galaxy A3（MSM8916、DSI 6G）：6 条亮度相关命令在一个 VBLANK 内原子完成，更新从 200ms 降到 35ms（约 6 倍）；
          今天拿到 Dmitry Baryshkov 的 Reviewed-by/Acked-by。
    relevance: "面板驱动写初始化序列/亮度曲线，直接吃这条路径的性能。"
    link: "https://lore.kernel.org/dri-devel/<gkeiv4bjhikjv7yivlwbhm3hzhl7oc22nsa34narb3zq3vlwwg@6hcaanxhizuc>/"

  - type: highlight
    title: "RK3128 的 LVDS 点亮了：顺手修好 RK3288/PX30 的 panel 断电回归"
    meta: "〔12-06 11:08 北京〕· [PATCH 0/5] drm/rockchip: Add RK3126/RK3128 LVDS support"
    points:
      - label: 定位
        text: Rockchip LVDS 编码器（MIPI/LVDS Inno D-PHY 的 LVDS 侧）与 VOP 的 LVDS 输出位。
      - label: 做法
        text: >-
          五封：先修 panel bridge funcs 被覆盖、panel 无人上电的回归（带 stable，影响 RK3288/PX30）；
          binding 与驱动加 RK3128；VOP 改用 RK3126 专用 LVDS 使能与 dclk 极性位（否则面板采错边沿、出现暗点）；DTS 加 LVDS 节点。
      - label: 效益或下一步
        text: Denver TAQ-10162 平板（RK3126、1024x600 LVDS）实测干净点亮；板级 DTS 另发。
    relevance: "老 Rockchip 平板/工控板的 LVDS 屏支持，修复还会回移 stable。"
    link: "https://lore.kernel.org/dri-devel/<20261206-rk3128-lvds-v1-0-09543f8e1e9f@gmail.com>/"

  - type: more
    title: "更多动态"
    items:
      - link: "https://lore.kernel.org/dri-devel/<20261206081017.109737-1-hjf3108@gmail.com>/"
        text: "drm：MacroSilicon MS912x/MS913x USB 显示驱动 v4（4 封），补 XRGB8888→UYVY 转换与 atomic modesetting"
        time: "12-06 16:10"
      - link: "https://lore.kernel.org/dri-devel/<20261205-smu8-overdrive-v3-0-46890aa116e7@etsu.edu>/"
        text: "drm/amd/pm：smu8（Carrizo/Stoney）重新开放 overdrive 时钟表（v3，4 封）"
        time: "12-06 12:52"

  - type: divider
    label: "📰 mm"
    kind: section
  - type: highlight
    title: "MGLRU 的「绝望节点」：kswapd 一秒内放弃 45GB 非活跃文件页"
    meta: "〔12-06 23:49 北京〕· [REPORT] 7.3: kswapd marks the node hopeless within ~1 s under MGLRU with ~45 GB of inactive file cache; classic LRU does not"
    points:
      - label: 定位
        text: mm 回收层：kswapd 连续 16 次 balance_pgdat() 拿不到页后把节点标记为 hopeless，之后靠分配路径直接回收。
      - label: 做法
        text: >-
          报告者在 7.3.6 桌面（Ryzen AI Max+ 395、94GiB、zram swap）上观测到三次事件：kswapd 连续失败后停车 5 分钟到 20 小时，
          期间 48GB 非活跃文件页仍在、allocstall 290–1400/s、GUI 卡 0.9–2.5s；关掉 MGLRU 后 18 秒恢复。
      - label: 效益或下一步
        text: >-
          Barry Song 回应「不应如此，像 bug」：怀疑有 folio 钉住 min_seq 让 should_run_aging() 无法推进；
          请求带 memcg id 的追踪，并指路 MGLRU 细化 trace 的补丁集。
    relevance: "MGLRU 在近年发行版内核默认启用；这类退化会在大内存桌面/Android 机器上出现。"
    link: "https://lore.kernel.org/linux-mm/<CAD56fSa87xY6E7edYkSMjLh8Z_5Y-PYpjapjNTGyp8cfTecPNg@mail.gmail.com>/"

  - type: highlight
    title: "zsmalloc 去掉 shrinker：改成阈值触发的延迟压缩，加指数退避"
    meta: "〔12-06 16:49 北京〕· [RFC PATCH v2 0/5] zsmalloc: replace shrinker with deferred compaction"
    points:
      - label: 定位
        text: zram 的内存侧：zsmalloc 池的碎片整理此前挂在 shrinker 上，会在 swap 中途触发压缩、带来停顿。
      - label: 做法
        text: v2 五封：删掉 shrinker；新增无锁 zs_class_can_compact() 与阈值触发的延迟压缩；zram 暴露 compact_threshold sysfs 旋钮；无进展时指数退避。
      - label: 效益或下一步
        text: 避免换页中途的压缩停顿，同时保住长时间运行的碎片治理；默认阈值还需实测调。
    relevance: "zram/Android 低内存场景，直接关系到 swap 延迟。"
    link: "https://lore.kernel.org/linux-mm/<20261206084905.2849666-1-senozhatsky@chromium.org>/"

  - type: highlight
    title: "NUMA 平衡看不到的内存：钉住页、hugetlb、DAX 也开始采样访问位"
    meta: "〔12-06 19:38 北京〕· [PATCH 0/8] sched/numa: Placement signal for memory that NUMA balancing cannot migrate"
    points:
      - label: 定位
        text: NUMA balancing 靠 hinting fault 判断任务该放哪；但 DMA 钉住页（VFIO/RDMA/io_uring）、hugetlb、DAX 永远不会触发 fault，任务拿不到首选节点，被负载均衡到处搬。
      - label: 做法
        text: >-
          八封：1–4 在 task_numa_work() 里直接采样这些内存的 accessed 位（不装 hinting PTE、不迁移）；
          5–7 记录「大部分访问落在不可移动内存」的任务，把它限制在首选节点附近的最低 NUMA 域；8 在同一进程线程间共享采样。
      - label: 效益或下一步
        text: >-
          8 节点 VM 实测：单任务拷贝 pinned/hugetlb/DAX 内存最快提升 43–52%；
          开 cache-aware 调度时 chase 延迟中位数降 33–42%、最差线程降 35–49%。
    relevance: "VFIO/RDMA/虚拟机场景的 NUMA 放置，sched 与 mm 的交叉题。"
    link: "https://lore.kernel.org/linux-mm/<20261206-feat-numab-series-v1-0-2af21ad24718@linux.dev>/"

  - type: divider
    label: "📰 net"
    kind: section
  - type: highlight
    title: "CAN 的 LLM 审计成果进 net-next：peak_usb 输入校验加固加 J1939 自测"
    meta: "〔12-07 01:39 北京〕· [PATCH net-next 0/24] pull-request: can-next 2026-12-06"
    points:
      - label: 定位
        text: net/can 的 USB 适配器驱动 peak_usb 与 J1939 协议栈；设备送来的 URB 就是不可信边界。
      - label: 做法
        text: >-
          24 封 pull：前 9 封是 Oleksij Rempel 的 J1939 自测（socket 选项、TP/ETP 多帧、promisc）；
          其余修 peak_usb——数据长度校验、未初始化栈/堆字节、断连 UAF、通道状态、错误计数标志等，多数由 LLM review 找出。
      - label: 效益或下一步
        text: USB CAN 适配器面对畸形报文更稳；已进 net-next，等 7.5 合入。
    relevance: "「LLM 审计硬件驱动」的一个样本：24 封里大半由 LLM 先发现。"
    link: "https://lore.kernel.org/netdev/<20261206173931.2992820-1-mkl@pengutronix.de>/"

  - type: highlight
    title: "改 tx_queue_len 要么全成要么全不成：qdisc 环先备后换"
    meta: "〔12-06 22:44 北京〕· [PATCH RFC net-next 0/5] net: make tx_queue_len changes all-or-nothing"
    points:
      - label: 定位
        text: netdev 的 tx_queue_len 变更路径：tun/tap、macvtap 会同时调整设备环与 qdisc 环，失败时可能只改了一半。
      - label: 做法
        text: RFC 五封：先把新 qdisc 环全部分配好，再缩设备环、写 tx_queue_len、切换 qdisc 环——任何分配失败都回到原点；设备侧走 rtnl_link_ops 回调。
      - label: 效益或下一步
        text: 变更失败不再留下半更新状态；作者用自研静态分析工具发现，RFC 末尾留了三个开放问题等 netdev 表态。
    relevance: "设备参数热改的原子性；也展示了「静态分析抓错误路径」的用法。"
    link: "https://lore.kernel.org/netdev/<20261206-tc1-txqlen-commit-v1-0-ec9f34dce973@gmail.com>/"

  - type: divider
    label: "📰 fs"
    kind: section
  - type: highlight
    title: "inotify 替换 watch 时不再闪出全零掩码：fsnotify 三处竞态收口"
    meta: "〔12-06 16:07 北京〕· [PATCH v2 0/3] fsnotify: fix races on mark mask, flags and ignore mask"
    points:
      - label: 定位
        text: fsnotify 的 mark 掩码/标志与 inotify watch 替换路径：读侧不加锁、写侧散落，用户态可能读到中间状态。
      - label: 做法
        text: v2 三封：替换 watch 时不让零掩码短暂可见；ignore mask 在 mark->lock 下清零；无锁访问统一加 READ_ONCE/WRITE_ONCE 标注。
      - label: 效益或下一步
        text: inotify 用户看到的事件掩码不再闪变；inotify/fanotify 共用路径，等评审。
    relevance: "文件监控工具与安全审计依赖事件完整性。"
    link: "https://lore.kernel.org/linux-fsdevel/<20261206080650.1945355-1-snishika@redhat.com>/"

  - type: divider
    label: "📰 PCI"
    kind: section
  - type: highlight
    title: "PCIe 的参考时钟终于有话说：refclk-mode 统一描述链路时钟架构"
    meta: "〔12-07 06:27 北京〕· [PATCH 0/5] PCI: Describe the reference clock architecture of a Link"
    points:
      - label: 定位
        text: PCIe 链路两端的 REFCLK 架构（谁供时钟、是否 SSC、是否 SRIS）此前没有通用 binding：S32G 绕路、R-Car 按 SoC 硬编码。
      - label: 做法
        text: >-
          五封：dt-schema 加通用 refclk-mode 属性（只描述时钟源，不混 SSC）；Root Port 用 clock binding 描述供出的 REFCLK；
          DWC 在独立 REFCLK 时清 Slot Clock Configuration；ROCK 5B 的 PCIe overlay 设 refclk-mode。
      - label: 效益或下一步
        text: 板级差异回到 DT；作者已转向其他领域，明确欢迎接手。
    relevance: "RK3588 的 ROCK 5B 直接受益；做 PCIe 板级 bring-up 的人会碰。"
    link: "https://lore.kernel.org/linux-pci/<20261206222606.2922399-7-cassel@kernel.org>/"

  - type: divider
    label: "📰 LSM"
    kind: section
  - type: highlight
    title: "Landlock TSYNC 不再卡住整个世界：等待换睡眠，5000 线程并发从 42s 到 2.4s"
    meta: "〔12-07 06:50 北京〕· [PATCH 0/4] landlock: serialize TSYNC without exec_update_lock"
    points:
      - label: 定位
        text: Landlock 的 TSYNC（把同一规则集施加到进程所有线程）要等每个兄弟线程跑完 task work；现实现持写锁 exec_update_lock 死等，所有 exec 读者被一起卡住。
      - label: 做法
        text: >-
          四封：不再借 exec_update_lock，改用按 signal_struct 索引的 in-flight 表（条目在调用者栈上，零分配）；
          输家以 TASK_INTERRUPTIBLE 睡眠、被 TWA_SIGNAL 叫醒跑 task work；兄弟等待从 TASK_UNINTERRUPTIBLE 改为 TASK_IDLE，修掉 hung task 报告。
      - label: 效益或下一步
        text: >-
          对比测试：5s TSYNC 期间 /proc/pid/stat、pidfd_getfd 等从阻塞 4.5s 降到 ≤0.3ms；
          5000 线程 64 并发调用 42–45s → 2.4s；调试器停兄弟、嵌套 seccomp 场景不再死锁。
    relevance: "安全模块串行化不必绑架核心锁——这套「睡眠加唤醒」模式可复用。"
    link: "https://lore.kernel.org/lkml/<20261206-hasst-kalium-vergolden-0c5b7efcf7bd@brauner>/"

  - type: divider
    label: "📰 sched / RT"
    kind: section
  - type: highlight
    title: "Armada 的 GPIO 在 PREEMPT_RT 下收口：挂起恢复、irq 掩码与 PWM 三处修正"
    meta: "〔12-06 17:23 北京〕· [PATCH v3 0/5] gpio: mvebu: resume, PREEMPT_RT and PWM fixes"
    points:
      - label: 定位
        text: gpio-mvebu（Armada 7K/8K）的挂起恢复与中断掩码路径，以及 PWM 线的 GPIO 请求。
      - label: 做法
        text: v3 五封：Armada 7K/8K 也用 raw-locked regmap；挂起时 irq 掩码在 gc->lock 下保存恢复；早期恢复已解掩码的中断不再被二次掩掉；PWM GPIO 不在自旋锁里请求；PWM 线报告自己的使能位。
      - label: 效益或下一步
        text: RT 内核下中断丢失与「自旋锁里睡眠」问题收敛。
    relevance: "PREEMPT_RT 上 GPIO 中断路径的常见坑。"
    link: "https://lore.kernel.org/linux-rt-devel/<20261206092341.951083-1-rosenp@gmail.com>/"

  - type: divider
    label: "📌 机制雷达：今天值得记住的 5 条"
    kind: primary
  - type: toc
    items:
      - label: irqdomain 自动回收映射
        text: 新增 IRQ_DOMAIN_FLAG_RM_MAPPINGS，domain 移除时自动 dispose 所有 irq mapping，补上 UAF 缺口；配套 devm_irq_domain_create_hierarchy()（5 封） · <a href="https://lore.kernel.org/lkml/<20261206-irq-rm-mappings-v1-0-47f61a6ef487@rendec.net>/">原文</a>
      - label: 驱动信任授权 v5
        text: 33 封：设备绑定驱动前先过信任授权策略；今天 Greg KH 回应，要一份正式的邮件补丁集 · <a href="https://lore.kernel.org/linux-pci/<2026120645-lash-matchbox-0008@gregkh>/">原文</a>
      - label: PCI 资源放置 v5
        text: 14 封重写资源放置算法，修 9036bd0efcb6（Align head space better）引发的回归；Bjorn 今天在审 · <a href="https://lore.kernel.org/linux-pci/<20261206223617.GA1279306@bhelgaas>/">原文</a>
      - label: dma-shared-buf RFC
        text: NVIDIA 的 16 封 RFC：给跨驱动共享的内存一套统一抽象；今天评审继续抠结构体布局 · <a href="https://lore.kernel.org/linux-media/<CAMuHMdXfNx2XwL6MMH_dgE4Eq_8kWMDr305Jyy7SKa=hBiCgSg@mail.gmail.com>/">原文</a>
      - label: Rust PWM soundness
        text: Rust PWM 抽象里不健全的 Device::chip 助手被移除 · <a href="https://lore.kernel.org/rust-for-linux/<CANiq72kvA9MMAo-Bt43Q75OKMXQQpMKHc4Uozh=SSc1hkxJypQ@mail.gmail.com>/">原文</a>

  - type: divider
    label: "📖 本期概念速查"
    kind: primary
  - type: toc
    items:
      - label: sheaves / slab parking
        text: sheaves 把一批空闲 slab 对象捆成「一束」管理；slab parking 是 Hao Li 的 RFC——让空闲对象先在 per-CPU 侧停一会儿再回全局列表，减少 refill 的 list_lock 争用。
      - label: MGLRU min_seq
        text: MGLRU 用 generation 序号（min_seq/max_seq）判断页面老少；有 folio 钉住 min_seq 时，老化扫描会一直判定「不用回收」。
      - label: TSYNC
        text: landlock/seccomp 这类「作用到整个线程组」的接口，通过 TWA_SIGNAL task work 让每个兄弟线程各自执行操作。
      - label: IOVA / IOMMU 域
        text: 设备视角的虚拟地址（IOVA）由 IOMMU 域映射到物理页；硬件复位后，域里的映射关系需要重建。
      - label: VEPU121 / AV1 VPU
        text: RK3588 的两个视频核心：VEPU121 负责 H.264/HEVC 编码，另一颗负责 AV1 解码，各自挂在 verisilicon IOMMU 下。
      - label: HFI Gen1
        text: Qualcomm iris 驱动的初代固件接口；新平台是 Gen2，老平台能力更受限。
      - label: REFCLK / SRIS
        text: PCIe 链路的参考时钟；SRIS 是独立参考时钟架构（两端各用本地时钟），DWC 控制器在 SRIS 下不支持 L0s。

  - type: closing
    tagline: "如果对你有用，点个赞，或转给需要的朋友。"
    source: "数据来源：lore.kernel.org（全内核 13 列表）· 北京时间"
---
