---
title: "排队的一月：59 条头条零合入，11 条已进 linux-next"
date: "2026-12-01"
desc: "59 条头条逐个反查：0 条进 mainline、11 条在 linux-next、37 条评审中、11 条 RFC/讨论——11 月全程 7.4-rc，新系列都在等 7.5 窗口。"
column: "monthly"
tags: ["月度盘点", "趋势观察", "数据指标"]
blocks:
  - type: hook
    text: >-
      11 月没有「大新闻落地」：<strong>v7.4-rc1 到 rc5 全月滚过</strong>，59 条头条级补丁里
      <strong>0 条进 mainline</strong>、11 条已进 linux-next。但排队名单里有 AI 智能体沙箱的
      容器原语、Rust 的 VFIO 抽象，以及覆盖七大架构的页表收口——<strong>这不是停滞，是发布列车的时刻表</strong>。

  - type: image
    src: "http://kernelplayer.oss-cn-beijing.aliyuncs.com/kernel-blog/2026-12-01/cover.png"
    alt: "封面 · 2026 年 11 月内核月报 · 排队的一月"

  - type: divider
    label: "📈 本期盘点"
    kind: primary
  - type: toc
    items:
      - label: 规模
        text: 28 篇日报 + 5 篇周报；59 条头条、235 条亮点、306 条常规动态
      - label: 命运
        text: 59 条头条逐个反查三镜像——0 进 mainline、11 在 next、37 评审中、11 条 RFC
      - label: 热度
        text: 11 月日均总量 2078.6（10 月 1587.2），+31.0%；mm +58.9%、LSM +89.6%、rt +181.2%
      - label: 低频
        text: virtio 只有 3 封；RT 被 deadline 账本一枝独秀；LSM 由 userland 容器主导
      - label: 趋势
        text: 排队效应、AI 制度化、容器原语、相机/显示容错、修复带自测

  - type: divider
    label: "🧭 命运追踪"
    kind: section
  - type: paragraph
    text: >-
      方法：把 11 月 28 篇日报与 5 篇周报里的 59 条头条全部取出，逐条用
      <code>mirror-lookup.sh query</code> 反查。mainline 索引 211,299 条（HEAD 为 11-29 的
      v7.4-rc5）、linux-next 223,861 条（next-20261130）、stable 360,378 条，均在 12-01
      05:39-05:40 重建。mid 未命中的，再用提交主题在镜像全历史里做第二道核对。

  - type: paragraph
    text: >-
      口径说明：11-12 日报与 11-15 周报按当时邮件标题写作「7.5 合并窗口开闸」；本地镜像的
      时间线是 v7.3（10-18）→ v7.4-rc1（11-01）→ rc5（11-29），11 月仍在 7.4 rc 周期，
      媒体树的 pull 请求尚未被 Linus 拉入 mainline。本报告以镜像为准：Mira220 等提交目前只在
      linux-next。

  - type: more
    title: "✅ 已进 mainline（0 条）"
    items:
      - text: "59 条头条的 mid 与提交主题在 mainline 全历史索引中均未命中——11 月全程是 7.4-rc 周期，mainline 只收修复。"
      - text: "部分系列的基础提交更早进了 mainline：msm DP MST 的 5e4a3f7b2620、cb821ad0df17、90bc95ebb04d 随 v7.4-rc1 进入；11-11 报道的 v8 整系列仍未合入。"
      - text: "上期头条的回填：VM_SPECIAL 删除（72a993449cb0）已于 10-27 进入 v7.4，本期不再重复计。"

  - type: more
    title: "🟡 在 linux-next 排队（11 条）"
    items:
      - text: "procfs→kernfs（11-03）→ 多批 Parts 已进 vfs 树：44cc27050381（Part 1/7，next-20261116）、047808d16383（Part 7/7，next-20261117）"
      - text: "Mira220/Mira016 全局快门 sensor（11-12）→ d71751a7f67f（Mira220 驱动，next-20261113）"
      - text: "Rust PCI SR-IOV v6（11-12）→ 666087381bc0（SriovEnable::enable_all，next-20261127）"
      - text: "Squashfs 22 帖修 AI 遗留（11-13）→ 4f8512ef3138（next-20261120）"
      - text: "fs 紧急只读语义统一 v3（11-14）→ 0fd71473238d（merge series，next-20261117）"
      - text: "DAMON 用户态上报 RFC（11-16）→ 70def9d32348（user_report 类型，next-20261130）"
      - text: "workqueue 默认 unbound（11-17）→ ca97f8d12bb9（next-20261118）"
      - text: "NVIDIA Rust vGPU / VFIO（11-20）→ 50e74d48053e（rust: pci: add VFIO override device IDs，next-20261127）"
      - text: "PCI Live Update（11-22）→ 32483ec1398d（merge series，next-20261124）"
      - text: "__must_init 强制 kobj release（11-23）→ 45eeed1f8094（next-20261126），merge 提交 a457336a493c"
      - text: "内核原生 QUIC v19（11-24）→ c889cc690a1a（packet parser base，next-20261130），merge 02e8a63b4685"

  - type: more
    title: "⬜ 未合入 · 评审迭代中（37 条）"
    items:
      - text: "11-02 高通 qda：25 补丁把 Hexagon DSP 拉进 accel/"
      - text: "11-02 瑞芯微 RK3576 NPU v15"
      - text: "11-04 块设备 IO 计费交给 BPF"
      - text: "11-04 AMD 3D LUT 走 DMA 加载（Intel 质疑 framebuffer 载体）"
      - text: "11-05 deadline 带宽账一次修 17 处"
      - text: "11-05 v4l2-isp reset buffer"
      - text: "11-06 drm_mode_config reset 钩子拆除（83 帖）"
      - text: "11-07 NVIDIA vGPU manager v4（32 帖）"
      - text: "11-07 DRM state readout v8（39 帖）"
      - text: "11-08 guest_memfd 替代供方"
      - text: "11-08 deadline 带宽账本 v4（26 补丁）"
      - text: "11-09 accel/rocket v16（RK3576 NPU）"
      - text: "11-09 deadline v5（65 个测试）"
      - text: "11-10 device trust v2"
      - text: "11-11 msm DP MST v8（29 帖）"
      - text: "11-13 amdgpu DC 接口重构（19 帖）"
      - text: "11-14 CAMSS Kaanapali v25"
      - text: "11-15 瑞芯微显示三连（DW DP v12 / HDMI / IEP2）"
      - text: "11-16 V4L2 20/24/28-bit Bayer 格式进 UAPI"
      - text: "11-18 XDP unreadable frags"
      - text: "11-18 sched/mmcid 17 帖修 6 个问题"
      - text: "11-19 V4L2 容错 sensor detect v2"
      - text: "11-19 DRM bridge hotplug v3"
      - text: "11-20 Arm Mali-V76 V4L2 解码"
      - text: "11-21 NUMA private 节点族"
      - text: "11-21 driver_override 改 opt-in"
      - text: "11-22 FIM 升格 v4l2-core"
      - text: "11-22 Mstar MST3367 v7"
      - text: "11-25 NVIDIA vGPU manager v5（35 帖）"
      - text: "11-25 device trust v4（USB）"
      - text: "11-26 DRM bridge hotplug v4"
      - text: "11-27 RK3588 IEP2 v5"
      - text: "11-28 维护者转发 AI 修复潮（mm/slab/Input/clk/regulator）"
      - text: "11-28 V4L2 可观测性（mem tracker + perfetto）"
      - text: "11-29 Apple AVD v4"
      - text: "11-29 trusted keys v6（非对称）"
      - text: "11-29 sched/deadline v11/v12（43 帖）"

  - type: more
    title: "⬜ 未合入 · RFC/方向讨论（11 条）"
    items:
      - text: "11-06 cells RFC v3（90 帖）"
      - text: "11-10 PISA RFC v2"
      - text: "11-11 RK3588 VEPU580 编码器 RFC"
      - text: "11-15 伪文件当存储 RFC v2（单日 176 条讨论）"
      - text: "11-17 Linus 否决内核 API 规范框架（邮件讨论）"
      - text: "11-22 rootns RFC v5（AI 智能体沙箱）"
      - text: "11-23 userland 容器 RFC v7（26 帖）"
      - text: "11-24 Minimal DWARF CFI unwinder RFC"
      - text: "11-26 exec 锁瘦身 RFC（19 帖）"
      - text: "11-27 generic set_memory RFC（54 帖）"
      - text: "11-29 userland 容器 v8（最终 RFC，29 帖）"

  - type: divider
    label: "📊 板块热度"
    kind: section
  - type: image
    src: "http://kernelplayer.oss-cn-beijing.aliyuncs.com/kernel-blog/2026-11/board-heat.png"
    alt: "板块热度图 · 2026-11 · 28 个采样日"
  - type: paragraph
    text: >-
      28 个采样日（11-05、11-14 无采样）的 12 板块累计：net 16789 · mm 9851 · DRM 9657 ·
      fs 4925 · media 4390 · PCI 3877 · LSM 2654 · block 1881 · Rust 1811 · rt 1411 ·
      arch 950 · virtio 4，合计 58200。net 仍第一，但日均增幅最大的是 mm、LSM、rt。

  - type: divider
    label: "📈 数据指标"
    kind: section
  - type: more
    title: "环比：10 月 26 采样日 → 11 月 28 采样日（日均）"
    items:
      - text: "net：511.1 → 599.6（+17.3%）"
      - text: "mm：221.4 → 351.8（+58.9%）"
      - text: "DRM：287.5 → 344.9（+20.0%）"
      - text: "fs：126.3 → 175.9（+39.3%）"
      - text: "media：125.8 → 156.8（+24.6%）"
      - text: "PCI：112.3 → 138.5（+23.3%）"
      - text: "LSM：50.0 → 94.8（+89.6%）"
      - text: "block：46.1 → 67.2（+45.7%）"
      - text: "Rust：52.4 → 64.7（+23.5%）"
      - text: "rt：17.9 → 50.4（+181.2%）"
      - text: "arch：35.0 → 33.9（-3.2%）"
      - text: "virtio：1.3 → 0.1（-88.7%）"

  - type: paragraph
    text: >-
      超过 ±15% 的十一处逐个归因。<strong>mm +58.9%</strong>：7.4-rc 的 mm 修复批次
      （镜像可见 11-17、11-24 两条 mm-hotfixes-stable pull）叠加跨列表大系列——
      guest_memfd 88 帖、伪文件当存储单日 176 条、PISA 78 条、DAMON 27 帖（事实：系列与
      镜像 merge；推断：修复批次与 RFC 系列共同贡献增量）。<strong>LSM +89.6%</strong>：
      userland 容器 v7/v8（26→29 帖）与 trusted keys v6 是主驱动；月末两天的 100 封采样里
      含 Sashiko 字样的 10 封，低于 10 月的 27%，机器人不是主要增量（事实：采样计数）。<strong>rt +181.2%</strong>：几乎单一作者——sched/deadline 带宽账本从 11-05
      的 17 处修复迭代到 v12 的 43 帖，外加 mm fixes_core_3 32 帖 CC 到 RT 列表（事实：
      30 天窗口与周报记录）。<strong>block +45.7%</strong>：iocost BPF struct_ops 与
      blk-mq 可观测性两条线，叠加 7.4 block 修复批次（推断：系列占增量大头）。
      <strong>fs +39.3%</strong>：procfs→kernfs 88 帖、sb_rdonly v3 的 68 条讨论、exec
      锁 19 帖、Squashfs 22 帖四条线同月。<strong>media +24.6%</strong>：Mira220/Mira016、
      V4L2 Bayer、容错 sensor、AVD v4、VEPU580、Kaanapali v25，相机链路发布密度高
      （事实：头条与周报记录）。<strong>PCI +23.3%</strong>：device trust v2→v4、PCI Live
      Update、driver_override 收紧。<strong>Rust +23.5%</strong>：Rust PCI SR-IOV v5→v6
      与 NVIDIA Rust vGPU/VFIO 两条线。<strong>net +17.3%</strong>：QUIC v19、XDP
      unreadable frags 与 rc 修复；10 月缺采样的 10-04~07 与 10-29 若含低流量日，10 月
      基数还应更低（推断）。<strong>DRM +20.0%</strong>：vGPU v4/v5（99/108 条讨论）、state
      readout、bridge hotplug、msm MST 多线并行。<strong>virtio -88.7%</strong>：10 月
      virtio-blk inline encryption 系列多轮评审，11 月同一系列只剩 3 封收尾——低频列表的
      单系列生命周期，不是方向降温（事实：30 天窗口）。

  - type: divider
    label: "🔬 低频板块"
    kind: section
  - type: highlight
    title: "virtio：30 天窗口实拉 3 封，全部属于 virtio-blk 内联加密"
    meta: "30 天窗口 · 实拉 3 封（热度计数 4）· v6 系列收尾"
    points:
      - label: 定位
        text: 全月只有 virtio-blk inline encryption v6 的安全考量子线程在继续，没有新的控制器或队列机制提案。
      - label: 做法
        text: Qualcomm 侧补 feature bit、admin command 与 request type 的规范语义，Michael Tsirkin 逐条回复安全边界。
      - label: 效益
        text: 虚拟机块设备获得内联加密能力；代价是规范必须把密钥生命周期写清楚。
    relevance: 低频不等于没料，但本月没有新方向；同一系列仍在规范语义上拉锯。
    link: "https://lore.kernel.org/virtio-dev/<df871f4d-5c56-41b9-83a7-d5831f2b23e1@oss.qualcomm.com>/"

  - type: highlight
    title: "RT：deadline 带宽账本一枝独秀，v12 带到 43 帖与自测"
    meta: "30 天窗口最近 100 封 · 月热度 1411（日均 +181.2%）"
    points:
      - label: 定位
        text: sched/deadline 带宽核算修复是本月 RT 列表的中心，其他流量多是 mm、USB 修复的 CC。
      - label: 做法
        text: 同一作者从 11-05 的 17 处修复一路发到 v12，补丁数随审阅涨到 43，每版带 selftest。
      - label: 效益
        text: SCHED_DEADLINE 第一次有带宽核算的回归测试网；修复与测试同包，评审可以按版本对账。
    relevance: RT 的增量高度集中在一位作者的系列，不代表 RT 全线升温（推断）。
    link: "https://lore.kernel.org/linux-rt-devel/<aw2vPl8O-LffQ-33@jlelli-thinkpadt14gen4.remote.csb>/"

  - type: highlight
    title: "LSM：userland 容器一次吃掉 23 封采样，AI 沙箱是明写的动机"
    meta: "30 天窗口最近 100 封 · 月热度 2654（日均 +89.6%）"
    points:
      - label: 定位
        text: userland 容器 RFC v7/v8 从 26 帖涨到 29 帖，rootns v5 仍是同一条线的前身；传统 LSM 模块之争退居次要。
      - label: 做法
        text: 用 fd 表示容器生命周期，build/live 两相分离，所有配置发生在还没有进程的阶段，由 LSM hooks 全程中介。
      - label: 效益
        text: AI 智能体沙箱有了内核原语；systemd、bubblewrap、podman 三个实验分支已接线。
    relevance: LSM 的增长由容器原语驱动，不是安全模块间的路线之争。
    link: "https://lore.kernel.org/linux-security-module/<awueLxbxjAW3Trqn@kernel.org>/"

  - type: highlight
    title: "arch：页表折叠 v3 与 set_memory 泛化，两条跨架构线"
    meta: "30 天窗口最近 100 封 · 月热度 950（日均 -3.2%）"
    points:
      - label: 定位
        text: 本期没有架构专属大改；有信号的是 compile-time folded pgtable v3（20 帖）与 generic set_memory RFC（54 帖）。
      - label: 做法
        text: 前者把折叠页表层的 dummy 类型滥用变成编译期错误，后者以 x86 CPA 为蓝本抽通用页表属性核心。
      - label: 效益
        text: 页表 API 的架构间语义在收敛，七架构的页表属性管理走向同一套核心。
    relevance: arch 的流量主要是跨列表系列 CC 过来的，单看列表标题会低估这两条线的影响面（事实：采样标题）。
    link: "https://lore.kernel.org/linux-arch/<20261130160513.b6c6fc2c27f764dc2dd96ee0@linux-foundation.org>/"

  - type: divider
    label: "📈 趋势观察"
    kind: section
  - type: highlight
    title: "零合入不是停滞：11 月全月是 7.4-rc 的排队期"
    meta: "事实 + 推断"
    points:
      - label: 证据
        text: v7.3 于 10-18 发布，v7.4-rc1 于 11-01 发布，rc5 于 11-29 发布；mainline 镜像 HEAD 停在 7.4-rc5。59 条头条 0 进 mainline，11 条已进 linux-next。
      - label: 含义
        text: 判断一个系列何时落地，看它在维护者树里排了多久，不看邮件列表有多热。11 条 next 排队的就是 7.5 窗口的第一批候选。
    relevance: 12 月的合并窗口会给出第一次真实检验；现在能确定的是「排队位置」，不是「最终命运」（推断）。

  - type: highlight
    title: "AI 贡献从作者自曝走到维护者制度化"
    meta: "事实 + 推断"
    points:
      - label: 证据
        text: Squashfs 22 帖清理 AI 遗留（11-13）、mmcid 封面信披露 LLM 协助（11-18）、RK3588 IEP2 封面信写明 Claude 写码人逐行审（11-27）、mm/slab 维护者同日转发 AI 修复（11-28）；另一侧，Linus 否决 API 规范框架但建议给工具和 AI 自动校验（11-17），Laurent Pinchart 重申 staging 禁止 LLM 参与（11-09）。
      - label: 含义
        text: 同一个月里，「用 AI 写」与「禁 AI 进」同时被公开表态。分歧不在工具本身，而在披露方式与责任归属——维护者的背书正在成为新的评审维度。
    relevance: 接下来更可能看到子系统级的 AI 贡献规则，而不是统一的内核政策（推断）。

  - type: highlight
    title: "AI 智能体沙箱反向定义容器原语"
    meta: "事实 + 推断"
    points:
      - label: 证据
        text: cells RFC v3 把容器做成内核对象（11-06，90 帖）；rootns v5 把进程结束绑定到 fd（11-22）；userland 容器从 v7 走到最终 RFC v8（11-23/11-29，26→29 帖），动机直指 LLM 智能体隔离。
      - label: 含义
        text: 三条线作者不同、形态不同，但共同点是「把生命周期与隔离策略变成内核可直接管理的对象或 fd」。容器议题从命名空间的边角，转向内核一等原语。
    relevance: 这条线与 AI 贡献制度化是同一枚硬币的两面——AI 既在写补丁，也在成为补丁要隔离的对象（推断）。

  - type: highlight
    title: "相机与显示栈同时补「变化处理」课"
    meta: "推断"
    points:
      - label: 证据
        text: V4L2 容错 sensor detect v2（11-19）、DRM bridge hotplug v3/v4（11-19/11-26）、FIM 进 v4l2-core（11-22）、V4L2 可观测性（11-28）在同一个月出现；Mira220/Mira016 已进 linux-next（11-12）。
      - label: 含义
        text: 采集链允许 sensor 晚到、掉线、恢复，显示链允许桥拔除与重现，调试侧补上帧间隔与 buffer 内存追踪——嵌入式多媒体的假设正从「静态 probe」转向「动态生命周期」。
    relevance: 这组基础设施会在 7.5 窗口一起被检验；对做 camera/display 驱动的人，这是本月最值得预读的一组系列（推断）。

  - type: highlight
    title: "修复与自测同包，正在成为可信修复的格式"
    meta: "事实 + 推断"
    points:
      - label: 证据
        text: deadline 带宽账本 v5 带 65 个测试用例，v12 涨到 43 帖仍与 selftest 同包；sched/mmcid 17 帖带 11 个测试；dma-fence 时间戳乱序由 dma-fence、drm/sched、amdgpu 三层同补（11-27）。
      - label: 含义
        text: AI 生成修复越多，「能复现、能回归」越成为评审的硬要求。修复的交付单位从单个补丁变成「补丁 + 测试 + 溯源」。
    relevance: 这是对 11-28 AI 修复潮的直接回应：维护者愿意收 AI 写的修复，但要求可验证、可追责（推断）。

  - type: divider
    label: "📰 与你方向的交叉点"
    kind: section
  - type: toc
    items:
      - label: RK3588 IEP2 v5
        text: 硬件去隔行进 V4L2 mem2mem，IOMMU 恢复 helper 拆帖走 iommu 树；封面信明言 Claude 写码、人逐行审，是 SoC 驱动上游化的现成样本。
      - label: 相机容错
        text: V4L2 sensor detect v2 与 DRM bridge hotplug v3/v4，把「设备会消失」写进采集与显示两侧的框架语义。
      - label: GMSL 链路
        text: DS90UB960 寄存器访问改用 guard(mutex)（11-10）；S32G 汽车以太 SerDes v4（11-26）是网络侧的同类，物理链路的上游化两条线并进。
      - label: FIM
        text: 帧间隔监控从私有实现升格为 v4l2-core 公共助手，多摄同步与丢帧诊断可直接复用。
      - label: Mira220
        text: 全局快门 sensor 已进 linux-next，是新一代 sensor 驱动上游的模板。

  - type: closing
    tagline: 如果对你有用，点个赞，或转给需要的朋友。
    source: ""
---
