---
title: "收割的一月：v7.5 窗口收走 6 组头条，上月排队兑现 8/11"
date: "2027-01-01"
desc: "53 组头条逐个反查：6 组进 mainline、0 组在 next、47 组等下窗；上月排队 11 条兑现 8 条。"
column: "monthly"
tags: ["月度盘点", "趋势观察", "数据指标"]
blocks:
  - type: hook
    text: >-
      12 月是 11 月的镜像：<strong>上月 59 条头条零合入、11 条在 next 排队</strong>，本月
      <strong>v7.5 合并窗口（12-23 开闸）一次收走 6 组头条级系列</strong>，上月排队名单兑现
      8/11。MGLRU-FG、readdir 内核缓冲、dcache 引用计数原子化、Rust 三子树都在当月完成
      「报道→合入」的闭环——<strong>发布列车到站了</strong>。

  - type: image
    src: "http://kernelplayer.oss-cn-beijing.aliyuncs.com/kernel-blog/2027-01-01/cover.png"
    alt: "封面 · 2026 年 12 月内核月报 · 收割的一月"

  - type: divider
    label: "📈 本期盘点"
    kind: primary
  - type: toc
    items:
      - label: 规模
        text: 共 60 篇：26 篇日报 + 4 篇周报 + 1 篇月报 + 2 篇笔记 + 1 篇实验记录，内核英语 26 篇独立成栏。53 组头条（去重后）、332 条亮点、328 条常规动态
      - label: 命运
        text: 53 组头条逐个反查三镜像——6 组进 mainline、0 组在 next、37 组评审迭代、10 组 RFC/讨论
      - label: 兑现
        text: 上月在 next 排队的 11 个提交，8 个已随 7.5 窗口进 mainline；Squashfs、DAMON、PCI Live Update 三个未到
      - label: 热度
        text: 12 月日均总量 2121.5（11 月 2078.6），+2.1%；rt +28.7%、LSM −24.3% 两处过 ±15%
      - label: 趋势
        text: 锁与延迟卫生集中施工、相机链路上游化爆发、内存分层三线并进、Rust 按窗口交付、发布列车节奏

  - type: divider
    label: "🧭 命运追踪"
    kind: section
  - type: paragraph
    text: >-
      方法：把 12 月 26 篇日报与 4 篇周报里的头条全部取出、按 mid 去重得 53 组，逐条用
      <code>mirror-lookup.sh query</code> 反查。mainline 索引 220,937 条（HEAD 为 12-31 的
      60033c8dd82d，Merge net-7.5-rc1）、linux-next 234,791 条（next-20261229）、
      stable 375,048 条，均在 2027-01-01 05:38–05:39 重建。mid 未命中的，再用提交主题在镜像
      全历史里做第二道核对。

  - type: paragraph
    text: >-
      口径说明：12 月头条的 mid 在 mid 索引里全部未命中，但主题核对发现其中 6 组的提交实际已在
      镜像里——盲区来自合入时 Link trailer 使用 patch.msgid.link 域名（如 dcache 系列），
      mid 索引只认 lore.kernel.org 域名，因此本节以「mid 查询 + 主题核对」双结果为准。
      另外，linux-next 在合并窗口期随 7.5-rc1 前的拉取清空重建，「0 组在 next 排队」
      部分反映窗口期的 next 语义，不等于没有系列在维护者树里等 7.6。

  - type: more
    title: "✅ 已进 mainline（6 组）"
    items:
      - text: "MGLRU-FG v7（12-02 报道）→ cfd4c94362f0（mm/mglru: frequency guided workingset promotion），随 mm-7.5-rc1 pull（d544377548e7）于 12-22 进入"
      - text: "readdir 内核缓冲（12-11 报道）→ merge 8f2877c176c8（readdir: copy directory entries from a kernel buffer），经 vfs-7.5-rc1.readdir（ea45553c0321）于 12-20 进入"
      - text: "io_uring nowait 清扫之 tty 组（12-08 报道）→ ccfdf853afec / 351e9536e93e / cedc28239e07（12-14 进入）；同日清扫的其余组（vhost、/dev/kmsg 等）未见合入"
      - text: "Rust 三子树（12-09 报道）→ xarray 与 timekeeping 随 rust-7.5 pull（68498c53377c，内含 merge tag rust-xarray-for-v7.5-rc1、rust-timekeeping-for-v7.5-rc1）于 12-22 进入；DRM Rust 经 drm-rust-next merge（500905638f35）随 drm-next-2026-12-21（361e242db296）同日进入"
      - text: "dcache 引用计数原子化（12-22 报道，30 帖）→ merge c4036a98a2f8（Merge patch series \"dcache: scale the reference count\"）与 tag cbfa59f47d1c（vfs-7.5-rc1.dentry.atomic.refcount），12-29 进入"
      - text: "KVM（12-24 合并窗口开闸报道的主体 PR）→ fb988904e279（Merge tag 'for-linus' of kvm/kvm），12-23 进入"

  - type: more
    title: "🎁 上月排队名单的兑现（11 进 8）"
    items:
      - text: "已兑现：procfs→kernfs（44cc27050381）、Mira220 sensor（d71751a7f67f）、Rust PCI SR-IOV（666087381bc0）、sb_rdonly 语义统一（0fd71473238d）、workqueue 默认 unbound（ca97f8d12bb9）、NVIDIA Rust VFIO override（50e74d48053e）、__must_init kobj（45eeed1f8094）、QUIC v19 首批（c889cc690a1a）"
      - text: "未兑现：Squashfs 22 帖修 AI 遗留（4f8512ef3138）、DAMON 用户态上报（70def9d32348）、PCI Live Update（32483ec1398d）——三个提交至今只在 next 历史中，未进 mainline"
      - text: "12-14 头条报道的 QUIC 第 3–5 部分（帧、队列、socket API）是第 1–2 部分的续集；三镜像反查未见合入，等下一个窗口"

  - type: more
    title: "🟡 在 linux-next 排队（0 组）"
    items:
      - text: "53 组头条在 linux-next（next-20261229）的提交级核对中均无命中——窗口期的 next 已随 7.5-rc1 前拉取清空重建，尚未开始装载 7.6 候选"
      - text: "相邻参考：报道的 xe/TTM 29 帖后台整理系列（Matthew Brost，12-17）未命中，但 next 中 12-28 出现同方向的 drm/xe/ttm VRAM zoned buddy allocator（89ea773aded0，Piórkowski）——VRAM 分 zone 自有分配器，与「前台快返回、后台慢整理」是同一条线上的工程"

  - type: more
    title: "⬜ 未合入 · 评审迭代中（37 组）"
    items:
      - text: "12-03 imx staging 清理 v9（维护者回「basic look good，找块板子实测」）"
      - text: "12-04 block 层 52 帖锁上下文注解"
      - text: "12-04 ttm/xe 高阶回收挪出前台（同日 v5→v6）"
      - text: "12-06 runfd 容器分阶段执行（月内 v10→v12 三连，12-08 改名 Staged PID 1 execution）"
      - text: "12-06 驱动核心双改（绑定前信任关 + 驱动覆盖默认关闭）"
      - text: "12-07 RK3588 hantro 自愈 v4（编码核超时/AV1 报错自复位）"
      - text: "12-08 exec 大锁拆解（21 帖把锁里睡觉的活搬出去；月内到 v3 26 帖）"
      - text: "12-09 相机 sensor/VCM 电源管理搬进 v4l2 核心"
      - text: "12-10 OOM 杀谁交给 BPF（内核保留不卡死兜底）"
      - text: "12-10 intel-display.ko 拆分（i915/xe 共用显示代码独立成模块）"
      - text: "12-11 V4L2 设备缺席可 probe（相机掉线不拖垮整条管线）"
      - text: "12-12 Private NUMA nodes v7（HBM/加速器内存三态化）"
      - text: "12-13 rkcif 检测 MIPI 丢行并重启采集"
      - text: "12-14 QUIC 第 3–5 部分（帧、队列、socket API）"
      - text: "12-15 SCHED_DEADLINE 带宽账本 v16（58 帖修 42 处错账）"
      - text: "12-16 Arm Mali-C720 ISP v2（Mali ISP 首个官方上游路径）"
      - text: "12-16 RK3568 NPU rocket v5"
      - text: "12-17 OFD seals v2（打开的 fd 上封条）"
      - text: "12-17 xe/TTM 29 帖（碎片整理推给后台）"
      - text: "12-18 高通 Glymur AV1E 36 帖（首个 AV1 硬件编码驱动）"
      - text: "12-18 iris gen1 解码固件容错 27 帖"
      - text: "12-19 pipe 83 帖（系统性清掉持锁睡眠）"
      - text: "12-19 高通 Titan 相机 NoC 互联 v3"
      - text: "12-20 高通 CPR3/CPR4/CPRh v16（70 帖给四代老平台立电源管理）"
      - text: "12-20 联发科 mt8196 视频解码 v11"
      - text: "12-21 联发科 vcodec 加固 34 帖"
      - text: "12-21 msm/dp DSC 双模式 v2"
      - text: "12-21 TPMKey 内嵌策略（jarkko 的 tpm-v7.5 与 keys-v7.5 维护者树 12-22 已进 mainline，但头条链接的 TPMKey 补丁未在 merge 内容中命中）"
      - text: "12-23 maple tree 45 帖大修（129 帖大计第一块）"
      - text: "12-23 do_wait 告别 tasklist_lock（per-process wait_lock）"
      - text: "12-24 HDMI 2.1 FRL 27 帖（48G 从核心层到 RK3588 一次打通）"
      - text: "12-25 PREEMPT_RT 进 MIPS v2（33 帖，最坏延迟 12ms→115µs；月内评审逐帖推进）"
      - text: "12-25 Kexec HandOver 三连 14 帖（月内已到 v2，12-30）"
      - text: "12-26 块设备 SEEK_DATA/SEEK_HOLE（从文件系统沉进块层）"
      - text: "12-26 DRM 面板朝向 16 帖（workaround 收口到 connector）"
      - text: "12-27 V4L2 mode-list sensor 骨架（ov2740 首个迁移）"
      - text: "12-27 drm/imagination VM bind v2（修 UAF、治 hang、单一 bind 路径）"

  - type: more
    title: "⬜ 未合入 · RFC/方向讨论（10 条 mid / 9 组）"
    items:
      - text: "12-02 / 12-12 dma-buf 拆 sg_table（dma_shared_buf 两次送交，同一方向两个 mid）"
      - text: "12-03 rwsem 优先级提升 RFC（给持锁者临时提权）"
      - text: "12-05 swap 虚拟槽位 v7（虚拟层 + 可插拔后端，控制面之争未决）"
      - text: "12-05 GPU 显存碎片整理（讨论线程）"
      - text: "12-07 slab sheaves 回归报告（sheaves 本体早在 7.0 已进 mainline；AMD 报告 Redis 回环吞吐回归约 40%，12 月主线可见 3 个 sheaves 相关修复提交）"
      - text: "12-13 XDP 多程序（JIT 直调映像 vs dispatcher，基准数据顶住简化提议）"
      - text: "12-14 NIC 驱动用 BPF 写（Alexei 与 Andrew Lunn 的框架之争）"
      - text: "12-15 lockdep nofault RFC（持锁碰页错误报警；Linus 回「asked claude to prototype something」）"
      - text: "12-22 Landlock 可变域 RFC v1（沙箱规则动态演化；landlock-7.5-rc1 pull 12-22 已进 mainline，内容为文档与 FD_CLOEXEC 语义，不含可变域）"

  - type: divider
    label: "📊 板块热度"
    kind: section
  - type: image
    src: "http://kernelplayer.oss-cn-beijing.aliyuncs.com/kernel-blog/2027-01-01/month-heat.png"
    alt: "板块热度图 · 2026-12 · 27 个采样日累计"
  - type: paragraph
    text: >-
      27 个采样日（12-28~31 无采样）的 12 板块累计 57,281：net 17958 · DRM 10647 ·
      mm 8948 · fs 4531 · media 3946 · PCI 3224 · LSM 1937 · rt 1751 · block 1733 ·
      Rust 1713 · arch 888 · virtio 5。日均总量 2121.5，与 11 月（2078.6）基本持平（+2.1%）。

  - type: divider
    label: "📈 数据指标"
    kind: section
  - type: more
    title: "环比：11 月 28 采样日 → 12 月 27 采样日（日均）"
    items:
      - text: "net：599.6 → 665.1（+10.9%）"
      - text: "DRM：344.9 → 394.3（+14.3%）"
      - text: "mm：351.8 → 331.4（-5.8%）"
      - text: "media：156.8 → 146.1（-6.8%）"
      - text: "PCI：138.5 → 119.4（-13.8%）"
      - text: "fs：175.9 → 167.8（-4.6%）"
      - text: "LSM：94.8 → 71.7（-24.3%）"
      - text: "block：67.2 → 64.2（-4.5%）"
      - text: "Rust：64.7 → 63.4（-1.9%）"
      - text: "rt：50.4 → 64.9（+28.7%）"
      - text: "arch：33.9 → 32.9（-3.1%）"
      - text: "virtio：0.14 → 0.19（+29.6%）"

  - type: paragraph
    text: >-
      过 ±15% 的三处逐个归因。<strong>rt +28.7%</strong>：SCHED_DEADLINE 带宽账本
      v16（12-15，58 帖）、PREEMPT_RT 进 MIPS v2（12-24，33 帖）、stmmac 安全 IRQ 修复
      月内 v9→v11 三连（12-25~31）——两个大系列加一条高频修复线同月到访（事实：30 天窗口
      实拉 100 封的标题记录）。<strong>LSM −24.3%</strong>：高基数效应——11 月 userland 容器
      v7→v8 连续评审把基线推高（11-11 单日 245、11-16 213、11-17 185，逐日计数），12 月同列表
      没有同级持续线程（runfd 三连与 TPMKey 量级更小），且 12-24~27 四天个位数（圣诞假期）拖低
      日均。<strong>virtio +29.6%</strong>：日均 0.14→0.19、月累计 4→5 封，绝对量太小，
      无归因意义，如实标注为计数噪音。<strong>DRM +14.3%</strong>（接近阈值，一并说明）：
      合并窗口 DRM 大系列密集——HDMI FRL 27 帖、CPR3 70 帖、intel-display 拆分、panel-orientation、
      DSC、Titan 同月到访，叠加 drm-fixes 常规流量（推断）。

  - type: divider
    label: "🔬 低频板块"
    kind: section
  - type: highlight
    title: "virtio：30 天实拉 5 封，全部属于一条线索——Lean 4 形式化规范"
    meta: "30 天窗口 · 实拉 5 封（热度计数 5）· 单线程"
    points:
      - label: 定位
        text: Google 的 keiichiw 于 12-09 ANNOUNCE lean-virtio——用 Lean 4 定理证明器写的 VIRTIO 1.4 可执行规范，到 12-18 仍有讨论。
      - label: 做法
        text: 把规范文本变成可执行、可证明的对象，实现方可以拿它对照行为，而不是只读散文式标准。
      - label: 效益
        text: 虚拟化接口的一致性验证多了一条形式化路径；对 virtio 这种多实现共存的协议，可执行规范比评审意见更硬。
    relevance: 低频不等于没料：本月 virtio 只有这一条线，但形式化方法进规范层是 virtio 近年少见的方向性事件。
    link: "https://lore.kernel.org/virtio-dev/<20261209164510.4145983-1-keiichiw@google.com>/"

  - type: highlight
    title: "RT：MIPS 开门与 stmmac 安全 IRQ 修复链，评审月内闭环"
    meta: "30 天窗口最近 100 封 · 月热度 1751（日均 +28.7%）"
    points:
      - label: 定位
        text: PREEMPT_RT 进 MIPS v2（33 帖）月内逐帖过评审——pinctrl ingenic 中断寄存器改 raw spinlock、ath25 AHB 错误中断标 IRQF_NO_THREAD，12-31 仍有回复。
      - label: 做法
        text: stmmac 专用安全 IRQ 支持引入回归后，高通侧从 v9 修到 v11（12-25~31），sashiko 评审机器人逐版出意见，作者按版对账。
      - label: 效益
        text: RT 的「把中断线程化」范式继续向新架构与新驱动推广；修复系列与自动化评审同包，版本可追溯。
    relevance: RT 本月增量集中在这两条线，外加 genirq/spurious 对 threaded edge 中断的 RFC（12-29）——都是「线程化中断」主题的延伸（事实：窗口实拉标题）。
    link: "https://lore.kernel.org/linux-rt-devel/<20261224-rt-mips-preempt-rt-v2-0-be8ce9341ef3@bootlin.com>/"

  - type: highlight
    title: "LSM：runfd 月内三连改名，容器原语继续主导列表"
    meta: "61 天窗口 · 12 月实拉约 1990 封 · 月热度 1937（日均 −24.3%）"
    points:
      - label: 定位
        text: runfd（分阶段命名空间执行）月内 v10→v12 三连，12-08 改名 Staged PID 1 execution——从「搭环境再启动」收窄到「第一个进程怎么启动」。
      - label: 做法
        text: TPMKey 内嵌策略（12-07，14 帖）、Integrity Digest Cache v7（20 帖）、lockdown v5（修 securityfs 接口带测试）、mseal sysmap v3（启动时选系统映射封条）同期评审。
      - label: 效益
        text: Landlock TSYNC 系列（v2→v3，把 TSYNC 等待搬出 exec_update_lock）随窗口合入，是 LSM 线本月少数完成闭环的工作。
    relevance: LSM 的量比 11 月回落，但「容器/沙箱原语」主轴未变；runfd 改名说明设计在收窄，比单纯加版号更值得注意（推断）。
    link: "https://lore.kernel.org/linux-security-module/<20261205032633.1702772-1-jarkko@kernel.org>/"

  - type: highlight
    title: "arch：跨架构回溯器与 KHO 加固，两条都在月内迭代"
    meta: "30 天窗口最近 100 封 · 月热度 888（日均 −3.1%）"
    points:
      - label: 定位
        text: Minimal DWARF CFI 用户态回溯器（irogers@google）月内 v5→v6——一套字节码解释器通吃多架构用户态栈回溯。
      - label: 做法
        text: KHO（Kexec HandOver）从 12-24 的 v1（7 帖）到 12-30 的 v2（4 帖）：vmalloc 恢复页记账、失败释放、bootmem 校验、KASLR 槽位选择前验证。
      - label: 效益
        text: 同期还有 Desnoyers 的 smp_wmb__before_release() 屏障原语 RFC（12-29）与 arm64 flush_tlb_page 移除三级 TTL hint——内存序与 TLB 语义继续在架构间对齐。
    relevance: arch 列表的流量大半是跨列表系列 CC，单看标题会低估这两条线的面（事实：窗口实拉标题）。
    link: "https://lore.kernel.org/linux-arch/<20261230173756.3150552-1-tatashin@kernel.org>/"

  - type: divider
    label: "📈 趋势观察"
    kind: section
  - type: highlight
    title: "「把重活挪出前台」：锁与延迟卫生的集中施工"
    meta: "事实"
    points:
      - label: 证据
        text: 同月六组大系列同一主题：exec 大锁拆解（12-08）、pipe 83 帖锁卫生（12-19）、readdir 改内核缓冲（12-11）、do_wait 换 per-process wait_lock（12-23）、dcache 引用计数原子化（12-22）、ttm/xe 高阶回收挪出前台（12-04/12-17）。
      - label: 含义
        text: 其中两组当月完成合入（readdir、dcache）——基础设施级的「拆锁、缩短临界区、后台化重活」兑现率最高；同主题的 io_uring nowait tty 组（让 fd 不阻塞调用方）也在月内落地。
    relevance: 这类改动没有新功能可宣传，但直接决定长尾延迟与大核数扩展性；下月看 pipe 与 exec 两组能否跟进合入（推断）。

  - type: highlight
    title: "视频与相机链路上游化密集爆发"
    meta: "事实 + 推断"
    points:
      - label: 证据
        text: 同月九组：Arm Mali-C720 ISP v2（官方下场）、高通 Glymur AV1E 36 帖（首个 AV1 硬件编码）、Titan 相机 NoC v3、MTK mt8196 v11 + 加固 34 帖、RK3568 NPU rocket v5、RK3588 hantro 自愈 v4、V4L2 mode-list 骨架、sensor/VCM 电源核心化、缺席可 probe、rkcif 丢行重启。
      - label: 含义
        text: 采集、处理、编解码三段在同月同时松动，且 V4L2 核心层「收共性」三件套（mode-list、PM、缺席容错）与厂商驱动形成配套。
    relevance: 厂商把内部磨了很久的驱动集中到年末放出（推断：Glymur 首版即 36 帖、CPR3 到 v16 都是长内部周期的特征）；对嵌入式影像链路，这是近年上游化密度最高的一个月（事实：头条分布）。

  - type: highlight
    title: "内存管理的三条分层线：频率、层级、归属"
    meta: "事实 + 推断"
    points:
      - label: 证据
        text: MGLRU-FG（给 LRU 加频率维度）当月合入；swap 虚拟槽位 v7（虚拟层 + 可插拔后端）继续评审；Private NUMA nodes v7（HBM/加速器内存进 buddy 但不进普通分配池）继续评审；sheaves 合入 7.0 后出现回归报告，主线月内落地 3 个相关修复。
      - label: 含义
        text: 三条线对应「内存不再均质」：热folio 按访问频率区分、交换空间按层级组织、HBM/加速器内存按归属隔离——AI 负载的内存形态正在改写 mm 的基本假设。
    relevance: MGLRU-FG 是三线中唯一当月落地的；swap 与 private NUMA 的控制面之争（要不要暴露大小、谁来管）会是下月看点（推断）。

  - type: highlight
    title: "Rust 进入「按窗口交付」节奏"
    meta: "事实"
    points:
      - label: 证据
        text: "12-09 三子树同日递 pull（xarray、timekeeping、DRM Rust），12-22 全部随窗口进入 mainline（rust-7.5 pull 68498c53377c、drm-rust 经 drm-next-2026-12-21）；rust-i2c 12-24 另行合入；窗口内还可见 rust-configfs、rust: vfio PCI 抽象、rust: net: phy 等多线并进。"
      - label: 含义
        text: Rust 不再是一个「要不要进」的问题，而是和任何子系统一样按窗口排期交付——本月是第一次多子树同窗口批量落地。
    relevance: 上月排队的 Rust PCI SR-IOV 与 NVIDIA Rust VFIO override 本月也已兑现（见命运追踪），Rust 基础设施的合入节奏已经可预测（事实：三镜像反查）。

  - type: highlight
    title: "发布列车：当月收割 6 组，上月排队兑现 8/11"
    meta: "事实 + 推断"
    points:
      - label: 证据
        text: 11 月全程 7.4-rc，59 条头条 0 合入、11 条在 next 排队；12 月窗口开闸后，排队名单 8 个进 mainline（procfs→kernfs、Mira220、Rust SR-IOV、sb_rdonly、workqueue、Rust VFIO、__must_init、QUIC 首批），本月头条另有 6 组当月报道当月合入。
      - label: 含义
        text: 合并窗口对「已在维护者树排队」的系列兑现率高（8/11），对窗口内才首发的系列兑现率天然低（12 月中下旬发送的 HDMI FRL、pipe、mode-list 等全部等 7.6）——判断落地时点的可靠信号是排队位置，不是讨论热度。
    relevance: 三个未兑现的（Squashfs、DAMON、PCI Live Update）值得下月追踪是否补票；12 月下旬的 47 组未合入者，是 7.6 窗口的候选池（推断）。

  - type: divider
    label: "📰 与你方向的交叉点"
    kind: section
  - type: toc
    items:
      - label: rkcif 丢行重启
        text: MIPI 丢行可检测、可重启采集——做 MIPI 相机链路的人值得逐条读，作者主动标注未测试平台是评审该要数据的地方
      - label: V4L2 mode-list 骨架
        text: sensor 驱动从硬编码走向数据驱动，ov2740 首个迁移；写新 sensor 驱动前先对齐这个框架
      - label: 缺席可 probe
        text: 「一颗 camera 缺席 = 整机不可用」改成「缺席可观测、可局部降级」，与 GMSL2 车载失效模型对齐
      - label: hantro 自愈 v4
        text: RK3588 编码核超时与 AV1 报错的自复位流程，是 VPU 健壮性的对照实现
      - label: HDMI 2.1 FRL
        text: 27 帖从核心层到 RK3588 一次打通 48G；虽然等 7.6，显示输出规格升级的路径已经清楚
      - label: Mali-C720 ISP
        text: Arm 官方 ISP 上游路径的第一版，ISP 这个最难啃的环节有了参照系

  - type: closing
    tagline: 如果对你有用，点个赞，或转给需要的朋友。
    source: ""
---
