---
title: "内核内建 IPv4↔IPv6 翻译器，NFS 直写不再回读共享页"
date: "2026-10-25"
desc: "ipxlat 十八封 RFC 做无状态 IPv4/IPv6 转换；mm/iomap/NFSD v9 修直写回读共享页。"
column: "daily"
tags: ["net", "mm", "media", "DRM", "PCI", "fs", "LSM", "sched"]
blocks:
  - type: hook
    text: >-
      今天两件事值得花三分钟：<strong>ipxlat</strong> 要把无状态 IPv4/IPv6
      转换做进内核网络层，十八封 RFC 一次到齐；
      <strong>NFSD 直写</strong>修到第九版，共享页不再被提前回读。

  - type: image
    src: "http://kernelplayer.oss-cn-beijing.aliyuncs.com/kernel-blog/2026-10-25/cover.png"
    alt: "封面 · 10月25日 · 内核内建 IPv4↔IPv6 翻译器"

  - type: divider
    label: "📊 板块活跃度"
    kind: section
  - type: image
    src: "http://kernelplayer.oss-cn-beijing.aliyuncs.com/kernel-blog/2026-10-25/board-heat.png"
    alt: "板块活跃度条形图 · 近 24h · 全 12 列表"
  - type: paragraph
    text: >-
      数据截至 10-25 09:03 北京，近 24h 各板块真实计数：net 170 · mm 74 ·
      DRM 64 · fs 50 · LSM 34 · PCI 32 · rt 24 · media 18 · block 7 ·
      Rust 1 · virtio 0 · arch 0。net 靠 <strong>ipxlat 十八封</strong>领跑，
      mm 的重心是 <strong>NFSD 直写 v9</strong> 与 SLUB_TINY 改造。

  - type: divider
    label: "🎬 今日导读"
    kind: primary
  - type: toc
    items:
      - label: 头条
        text: ipxlat 十八封 RFC——内核原生无状态 IPv4/IPv6 转换
      - label: 头条
        text: NFSD 直写共享页回读，修到第九版
      - label: 采集
        text: 高通 CAMSS 给 SM8250 理顺 VFE 时钟共享
      - label: 显示
        text: msm 十月修复包八连发；GMU 要挂成独立驱动
      - label: 内存
        text: SLUB_TINY 从编译选项改为启动参数
      - label: PCI
        text: sysfs 读配置空间先拿锁；Rockchip 链路训练加重试
      - label: 安全
        text: Landlock 管到「新建的文件」；/proc 关键路径禁挂
      - label: RT
        text: 6.1-rt 回移 backlog-NAPI 线程十五封
      - label: 机制
        text: keyring 换 rhashtable；强制 bind 打 taint；7.4 窗口 pull 涌入

  - type: divider
    label: "💡 今日头条"
    kind: primary
  - type: headline
    title: "十八封 RFC：把 IPv4↔IPv6 翻译器搬进内核"
    meta: "〔10-24 17:26 北京〕· [RFC net-next v2 00/18] net: introduce ipxlat stateless IPv4/IPv6 translation"
    points:
      - label: 现状
        text: >-
          IPv4 与 IPv6 互通靠翻译：有状态的 NAT64 要在集中式设备上给每条流记账；
          无状态的 SIIT（RFC 7915）按 RFC 6052 前缀做地址映射。
          主线内核一直没有原生无状态转换——树外靠 Jool 模块，用户态靠 Tayga。
      - label: 痛点
        text: >-
          有状态方案必须集中部署，流表就是扩展瓶颈；树外模块跟着内核版本赛跑，
          运营商和数据中心想要一个主线里的方案。
      - label: 方案
        text: >-
          十八封系列新增 ipxlat 引擎：挂在 lwtunnel（轻量隧道）上做转发动作，
          实现 RFC 6052/EAM 地址映射、双向头部与传输层转换、校验和与 offload
          处理、ICMP 转换，自带 selftests 和文档；还顺带让 IPv6 输出分片复用
          Fragment Header、netfilter 跨重组保留分片状态。
      - label: 为什么
        text: >-
          无状态意味着不记流表，转换可以分布到任意路由器甚至终端；
          选 lwtunnel 挂接是复用路由子系统，而不是再造一套 netfilter 钩子。
      - label: 效益
        text: IPv6-only 网络回通 IPv4 资源不再需要集中式 NAT64 设备，边缘节点可以就地转换。
      - label: 下一步
        text: >-
          v2 阶段看网络维护者对 lwtunnel 挂接方式与 offload 语义的意见；
          selftests 与文档已就位，测试和边界场景是现成的贡献入口。
    verdict: 翻译层进主线是 IPv6-only 部署的关键拼图，挂接方式能否被接受决定进度。
    link: "https://lore.kernel.org/netdev/<20261024092532.172005-1-ralf@mandelbit.com>/"

  - type: headline
    title: "NFSD 直写不再回读共享页，修到第九版"
    meta: "〔10-25 06:12 北京〕· [PATCH v9 0/6] mm, iomap, NFSD: stop uncached writes reading back shared pages"
    points:
      - label: 现状
        text: >-
          NFS 客户端的直写（uncached write）由 iomap 层落盘；
          同一份文件页可能同时被其他客户端经 page cache 共享读写。
      - label: 痛点
        text: >-
          直写只覆盖共享页的一部分时，剩余部分要从磁盘回读补齐——可能读到旧数据；
          标了「用完即弃」的边界页还可能在两次 WRITE 之间被提前丢掉。
      - label: 方案
        text: >-
          六封：新增 folio_mark_dropbehind() 统一做标记和记账；iomap 改成
          「谁直写谁把共享页补完」；WB_DONTCACHE_DIRTY 计数修正并暴露到
          debugfs；NFSD 在两次 WRITE 都写完后才丢边界页。
      - label: 为什么
        text: 让写入方自己收尾而不是提前 dropbehind，从根上关掉回读窗口；计数修正保证统计不失真。
      - label: 效益
        text: NFSD 直写路径的正确性收口；顺序大写仍然不污染 page cache，两不耽误。
      - label: 下一步
        text: 已到 v9 细节收尾，看能否赶上 7.4 后期或排进 7.5。
    verdict: 横跨 mm/iomap/NFSD 三层的一致性问题，版本号说明离终点不远了。
    link: "https://lore.kernel.org/linux-mm/<20261024221152.6965-1-snitzer@kernel.org>/"

  - type: divider
    label: "📰 media 视频采集"
    kind: section
  - type: highlight
    title: "★ 高通 CAMSS 给 SM8250 理顺 VFE 时钟共享"
    meta: "〔10-24 17:40 北京〕· [PATCH v2 0/6] media: qcom: camss: share VFE clock sources on SM8250"
    points:
      - label: 定位
        text: >-
          平台 CSI host 驱动的时钟层——SM8250（骁龙 865）上多个 VFE
          （视频前端，相当于 ISP 处理单元）共享时钟源，v1 里 CSID
          （采集接口）直接设 VFE 核心时钟的做法被驳回。
      - label: 做法
        text: 六封重构：抽出 VFE 最小时钟速率、按时钟源最高速率做共享、AREG 与 NoC AXI 速率改由 VFE 自己设置。
      - label: 效益
        text: 多摄并发时时钟仲裁归位，为后续多 pipeline 支持打底。
    relevance: 你在 RK3588 上折腾 sensor→CSI→ISP 链路，高通阵营对应的时钟归属博弈就是这个——VFE 时钟域划分可直接对照。
    link: "https://lore.kernel.org/linux-media/<20261024094027.3095475-1-atanas.filipov@oss.qualcomm.com>/"

  - type: highlight
    title: "★ venus 修 HFI 拆解竞态：先关中断再释放，先停恢复再拆"
    meta: "〔10-24 10:40 北京〕· [PATCH v5 0/2] media: venus: fix HFI teardown races"
    points:
      - label: 定位
        text: 高通视频编解码固件接口（HFI）的驱动卸载路径。
      - label: 做法
        text: 释放 HFI 设备前先关 IRQ；teardown 之前先停掉 recovery work。
      - label: 效益
        text: 修掉解绑/卸载窗口里的 use-after-free 与固件异常。
    relevance: 编解码固件的生命周期管理是各家平台通病，这个排序思路是通用的。
    link: "https://lore.kernel.org/linux-media/<20261023223635.3c895c4752c4-1-mhun512@gmail.com>/"

  - type: divider
    label: "📰 DRM 显示"
    kind: section
  - type: highlight
    title: "★ msm 十月修复包：GMU 关断检查、带宽投票、X2-90 新固件"
    meta: "〔10-24 18:30 北京〕· [PATCH 0/8] drm/msm: Assorted fixes - October"
    points:
      - label: 定位
        text: 高通 Adreno GPU 驱动的电源与调度层——GMU（GPU 管理微控制器）交互、a6xx 抢占记录、环内优先级反转。
      - label: 做法
        text: >-
          八封：BX 依赖投票索引检查、GMU 关断 idle 检查修正、清掉启动残留的带宽投票、
          idle_time 改在空闲起点记录、跨 suspend 重置抢占记录、修环内
          sched_prio 反转、a6xx 向安全世界请求 CLX、a8xx 为 X2-90 加 AQE 固件。
      - label: 效益
        text: 待机功耗与抢占正确性双收，同时给新一代 X2-90 GPU 铺路。
    relevance: GMU 管 GPU 的电源和频率，和你 camera 链路的功耗管理是同一套 SoC 电源哲学。
    link: "https://lore.kernel.org/dri-devel/<20261024-assorted-fixes-oct-v1-0-2977f974ddb7@oss.qualcomm.com>/"

  - type: highlight
    title: "★ GMU 要挂成受管理的独立设备驱动（RFC 讨论中）"
    meta: "〔10-25 07:00 北京〕· [PATCH RFC RFT] drm/msm: adreno: attach the GMU device to a driver"
    points:
      - label: 定位
        text: driver core 绑定层——GMU 目前由 msm 驱动直接代管，不是一个独立设备。
      - label: 做法
        text: RFC 让 GMU 设备挂到专属 driver，电源与固件生命周期交给设备模型统一管理。
      - label: 效益
        text: runtime PM 语义更清晰，也给 GMU 固件崩溃恢复留了正规接口。
    relevance: 「平台功能单元该不该做成独立设备」是 driver core 的经典问题，camera 的 ISP/CSI 面临同样的取舍。
    link: "https://lore.kernel.org/dri-devel/<20261024004108.2084140-1-lloyd.hazlett@gmail.com>/"

  - type: divider
    label: "📰 mm 内存管理"
    kind: section
  - type: highlight
    title: "★ SLUB_TINY 从编译选项改为启动参数"
    meta: "〔10-25 03:07 北京〕· [PATCH RFC v2 0/8] replace CONFIG_SLUB_TINY with a slab_tiny boot parameter"
    points:
      - label: 定位
        text: slab 分配器的配置层——SLUB_TINY 是给小内存设备裁剪调试开销的编译期开关。
      - label: 做法
        text: 八封把编译期检查全部转成运行期 kmem_cache_debug() 判断，新增 slab_debug=N 与 slab_tiny 启动参数。
      - label: 效益
        text: 同一个内核镜像既能全功能跑也能精简启动，发行版不必再为嵌入式单编一个内核。
    relevance: 调嵌入式板子时「裁一项功能就要重编内核」的痛，这个系列正在拆。
    link: "https://lore.kernel.org/linux-mm/<20261024-slub_tiny_rework-v2-0-bf1419ab5ffd@kernel.org>/"

  - type: highlight
    title: "★ DAMON 修三个竞态：sysfs 加锁，静态变量收进上下文"
    meta: "〔10-25 03:34 北京〕· [RFC PATCH 0/3] mm/damon: fix three race bugs in sysfs and core"
    points:
      - label: 定位
        text: DAMON（数据访问监控框架）的 sysfs 接口与核心状态层。
      - label: 做法
        text: target_metric_store() 补上 damon_sysfs_lock；last_nr_regions 与轮换状态两个静态变量移入 damon_ctx。
      - label: 效益
        text: 多实例并发运行时不再互相踩状态。
    relevance: 静态变量改实例字段，是内核老代码支持多实例的标准动作。
    link: "https://lore.kernel.org/linux-mm/<20261024193351.87130-1-sj@kernel.org>/"

  - type: divider
    label: "📰 PCI 总线"
    kind: section
  - type: highlight
    title: "★ sysfs 读 PCI 配置空间要先拿访问锁"
    meta: "〔10-25 08:08 北京〕· [PATCH 0/5] PCI/sysfs: Wait for config access lock in sysfs attributes"
    points:
      - label: 定位
        text: sysfs 属性到 PCI config space 的用户态读取路径。
      - label: 做法
        text: 新增 pcie_capability_user_read_{word,dword}()，总线号、链路状态、序列号等属性统一走带锁、且检查设备是否已断开的读取器。
      - label: 效益
        text: 热插拔/复位并发时不再读到全 1 或踩空。
    relevance: 你在 PCIe 设备上 cat sysfs 排障时读到的「ff」值，一半就是这类竞态。
    link: "https://lore.kernel.org/linux-pci/<20261025000836.58294-1-thepacketgeek@gmail.com>/"

  - type: highlight
    title: "★ Rockchip PCIe host：训练超时重试，用链前先热复位端点"
    meta: "〔10-24 09:02 北京〕· [PATCH RFC 0/2] PCI: rockchip-host: Retry training and hot-reset a JMB585 on RK3399"
    points:
      - label: 定位
        text: Rockchip PCIe host 控制器驱动的链路训练层。
      - label: 做法
        text: 链路训练超时后重试；resume 之后对 JMB585（SATA 扩展芯片）先热复位再用链。
      - label: 效益
        text: RK3399 + JMB585 这个组合从「看运气」变成稳定可用。
    relevance: 你摸 RK3588——同门 PCIe host 的坑，重试与热复位的思路可以直接对照。
    link: "https://lore.kernel.org/linux-pci/<20261024-rockchip-pcie-resume-v1-0-58e54a5cf5f1@iav.lv>/"

  - type: divider
    label: "📰 net 网络"
    kind: section
  - type: highlight
    title: "★ netconsole 可按需重放 printk 缓冲区"
    meta: "〔10-25 07:06 北京〕· [PATCH RFC 0/2] netconsole: allow replaying the printk buffer on demand"
    points:
      - label: 定位
        text: printk 到网络控制台的日志外发通道。
      - label: 做法
        text: printk 核心新增 per-console replay helper；netconsole 加 configfs 触发器，按需把内核日志缓冲区重新外发一遍。
      - label: 效益
        text: 远程排障能补抓启动期日志，不用从开机就一直连着。
    relevance: 没有串口的板子排早期启动问题，这条是刚需。
    link: "https://lore.kernel.org/netdev/<20261024-netcons-replay-upstream-v1-0-9613f38496e5@gmail.com>/"

  - type: divider
    label: "📰 fs 文件系统"
    kind: section
  - type: highlight
    title: "★ /proc 关键路径禁止再当挂载点"
    meta: "〔10-24 18:38 北京〕· [PATCH 0/7] proc: block mounts below /proc/<pid>/net and on the links into /proc/self"
    points:
      - label: 定位
        text: VFS/procfs 的挂载约束层。
      - label: 做法
        text: 七封：/proc/self、/proc/thread-self、/proc/<pid>/net 之下禁止挂载；NFS/AFS 的 /proc 链接改用 proc_self_symlink()；自带 selftests。
      - label: 效益
        text: 堵住容器里用挂载伪造 /proc 视图、欺骗 setuid 程序的一类手法。
    relevance: 容器安全的边界，有一大半是 /proc 视图问题。
    link: "https://lore.kernel.org/linux-fsdevel/<20261024-work-procfs-fixes-v1-0-46b03c3a8fac@kernel.org>/"

  - type: divider
    label: "📰 LSM 安全"
    kind: section
  - type: highlight
    title: "★ Landlock 要把访问控制延伸到「新建的文件」"
    meta: "〔10-25 04:39 北京〕· [PATCH RFC 0/3] landlock: Add access rights on created files"
    points:
      - label: 定位
        text: Landlock 无特权沙箱的规则层——现有规则只管已经存在的文件。
      - label: 做法
        text: 新增 LANDLOCK_ADD_RULE_CREATED；让 inode_init_security hook 在没有 xattr 时也被调用。
      - label: 效益
        text: 沙箱能约束程序「造出来的文件」的权限，补上一大块策略空洞。
    relevance: 无特权沙箱是用户态程序自保护的主流方向，值得跟踪。
    link: "https://lore.kernel.org/linux-security-module/<20261024-landlock-created-rights-v1-0-77c8db3f6bd2@gmail.com>/"

  - type: divider
    label: "📰 sched / RT 调度"
    kind: section
  - type: highlight
    title: "★ 6.1-rt 回移 backlog-NAPI 线程，消除 SMP flush 警告"
    meta: "〔10-24 21:30 北京〕· [PATCH 6.1-rt v2 00/15] net: Backport backlog-NAPI threads to resolve PREEMPT_RT softirq warning in SMP flush"
    points:
      - label: 定位
        text: PREEMPT_RT 内核的网络接收路径——softirq 在 RT 下必须线程化。
      - label: 做法
        text: 十五封把主线 backlog-NAPI 机制回移 6.1-rt：defer_list 改由 backlog-NAPI 清理、threaded-NAPI 唤醒去掉条件判断、rps_lock 改名 backlog_lock。
      - label: 效益
        text: 6.1-rt 长支持分支的收包路径全线线程化，警告消除。
    relevance: RT 分支的网络中断线程化，直接影响实时音视频采集的延迟毛刺。
    link: "https://lore.kernel.org/linux-rt-devel/<cover.1792847031.git.wen.yang@linux.dev>/"

  - type: more
    title: "更多动态"
    items:
      - text: "[media] [GIT PULL for v7.4] media updates 送达"
        time: "10-25 00:51"
        link: "https://lore.kernel.org/linux-media/<20261024185058.20410953@foz.lan>/"
      - text: "[media] v4l2-mem2mem：release 时取消 job_work"
        time: "10-25 04:57"
        link: "https://lore.kernel.org/linux-media/<20261024205711.4041369-1-tristmd@gmail.com>/"
      - text: "[DRM] panel-edp：先关背光再给面板断电"
        time: "10-25 08:24"
        link: "https://lore.kernel.org/dri-devel/<20261024-sp11-bl-upstream-1-v1-1-d39bfaf9afbc@gmail.com>/"
      - text: "[mm] mempolicy：内存热插拔后重算自动 interleave 权重"
        time: "10-25 01:04"
        link: "https://lore.kernel.org/linux-mm/<20261024170415.4121901-1-gourry@gourry.net>/"
      - text: "[net] [REGRESSION] flowtable 硬件卸载流在删除时不清理"
        time: "10-25 03:59"
        link: "https://lore.kernel.org/netdev/<CAHqkChbVoGHrWtaFyGFaLQDiAunWw1qOpW-vKSgkKxWEfQ_tCg@mail.gmail.com>/"
      - text: "[fs] vfs：lookup_open 改用 finish_lookup()（O_CREAT|O_DIRECTORY 系列 v8）"
        time: "10-25 05:34"
        link: "https://lore.kernel.org/linux-fsdevel/<20261024213539.1307600-11-jkoolstra@xs4all.nl>/"
      - text: "[sched] sched/uclamp：修导致 uclamp_rq 失衡的竞态"
        time: "10-25 07:39"
        link: "https://lore.kernel.org/lkml/<20261024233945.74794-1-qyousef@layalina.io>/"
      - text: "[block] syzbot：blk_stack_limits 触发除零"
        time: "10-25 05:37"
        link: "https://lore.kernel.org/linux-block/<6add2522.a26421ad.3bb4f4.0014.GAE@google.com>/"

  - type: divider
    label: "📌 机制雷达：五条跨域大改动"
    kind: primary
  - type: toc
    items:
      - label: keyring 换装
        text: KEYS 子系统把 assoc_array 换成 rhashtable（v3），密钥查找路径换新数据结构 · <a href="https://lore.kernel.org/lkml/<20261025001105.1824178-1-jarkko@kernel.org>/">原文</a>
      - label: 强制 bind 留痕
        text: driver core 加 TAINT_FORCED_BIND——用户态手动 bind 设备/驱动时给内核打污染标记，v4 讨论中 · <a href="https://lore.kernel.org/lkml/<20261024103512.4601ee4f@shazbot.org>">原文</a>
      - label: 内核态缺页也走 VMA 锁
        text: x86/mm RFC 让用户地址上的内核态缺页（如 copy_from_user）走 per-VMA 锁，讨论中 · <a href="https://lore.kernel.org/linux-mm/<CAGsJ_4w9eTngW4TbqhmgDgCW6ugd=3Thq+u8ufqJ1WX-c_4p=A@mail.gmail.com>">原文</a>
      - label: virtio-blk 内联加密
        text: v3 讨论持续两周，块设备加密下沉到 virtio 协议层 · <a href="https://lore.kernel.org/virtio-dev/<8537dffb-0cb5-41a3-980c-7970ab1bc927@oss.qualcomm.com>/">原文</a>
      - label: 7.4 合并窗口
        text: media/PCI/block/SCSI/vfs keyring 等 pull 请求密集送达 Linus · <a href="https://lore.kernel.org/linux-media/<20261024185058.20410953@foz.lan>/">原文</a>

  - type: divider
    label: "📖 本期概念速查"
    kind: primary
  - type: toc
    items:
      - label: ipxlat / SIIT
        text: 无状态 IPv4↔IPv6 转换（RFC 7915），按 RFC 6052 前缀映射地址，不记流表，可分布部署 · <a href="https://lore.kernel.org/netdev/<20261024092532.172005-1-ralf@mandelbit.com>/">原文</a>
      - label: lwtunnel
        text: 轻量隧道子系统，把转发动作直接挂在路由查找结果上，不经过虚拟网卡 · <a href="https://lore.kernel.org/netdev/<20261024092532.172005-2-ralf@mandelbit.com>/">原文</a>
      - label: folio dropbehind
        text: 给缓存页打「用完即弃」标记并记账，顺序大 IO 不挤占 page cache · <a href="https://lore.kernel.org/linux-mm/<20261024221152.6965-4-snitzer@kernel.org>/">原文</a>
      - label: GMU
        text: 高通 Adreno GPU 上的电源管理微控制器，管时钟、电压与固件 · <a href="https://lore.kernel.org/dri-devel/<20261024004108.2084140-1-lloyd.hazlett@gmail.com>/">原文</a>

  - type: closing
    tagline: "如果对你有用，点个赞，或转给需要的朋友。"
    source: "数据来源：lore.kernel.org（全内核 13 列表）· 北京时间"
---
