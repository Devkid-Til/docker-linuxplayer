---
title: "NVIDIA 用 Rust 写 vGPU；Arm 也下场给自家 VPU 写驱动"
date: "2026-11-20"
desc: "Rust VFIO PCI 抽象落地 NVIDIA nova-vgpu；Arm 28 帖 RFC 首次为 Mali-V76 提交 V4L2 解码驱动。"
column: "daily"
tags: ["Rust", "media", "DRM", "PCI", "mm", "sched", "net", "fs", "block", "LSM", "driver-core"]
blocks:
  - type: hook
    text: >-
      今天最值得看的两条新闻结构对称：<strong>NVIDIA 把第一个上游 Rust 驱动押在 vGPU——Rust 拿下 VFIO/PCI 第一单</strong>；
      <strong>Arm 官方下场给自家 Mali-V76 VPU 写 V4L2 解码驱动——SoC 厂商各写一份的日子可能要到头了</strong>。
      一边是新语言攻下新域，一边是上游生态攻下硬件抽象。

  - type: image
    src: "http://kernelplayer.oss-cn-beijing.aliyuncs.com/kernel-blog/2026-11-20/cover.png"
    alt: "封面 · 11月20日 · NVIDIA 用 Rust 写 vGPU；Arm 也下场写自家 VPU 驱动"

  - type: divider
    label: "📊 板块活跃度"
    kind: section
  - type: image
    src: "http://kernelplayer.oss-cn-beijing.aliyuncs.com/kernel-blog/2026-11-20/board-heat.png"
    alt: "板块活跃度条形图 · 11-20 近 24h"
  - type: paragraph
    text: >-
      近 24h 各板块真实计数：net 891 · DRM 512 · mm 335 · PCI 220 · media 181 · fs 181 ·
      rt 142 · Rust 118 · LSM 92 · block 75 · arch 11 · virtio 0（合计 2758）。
      DRM 维持 500+ 高位（msm DP MST v9 29 帖与 RK3588 HDMI interlaced 贡献）、media 181
      里 Mali-V76 28 帖与 Wave6 11 帖占主导——两条头条正好落在今日最活跃的两个域。

  - type: divider
    label: "🎬 今日导读"
    kind: primary
  - type: toc
    items:
      - label: 头条
        text: Rust VFIO PCI + NVIDIA nova-vgpu（v3 9 帖）——Rust 首次落地 VFIO variant driver 框架，NVIDIA 用它写 SR-IOV vGPU
      - label: 头条
        text: Arm Mali-V76 V4L2 解码驱动（RFC 28 帖）——Arm 官方为自家 VPU 写 stateful 解码器
      - label: 板块
        text: sched/deadline v8 冲到 33 帖；netfs/iov_iter v19 换 bio_vec 链；msm DP MST v9 29 帖；dma-buf NVMe passthrough
      - label: 机制
        text: Rust 拿下 VFIO；kobject release 改强制；stackdepot 学压缩；workqueue 出 OwnedQueue/ScopedWork
      - label: 速查
        text: VFIO variant driver、SR-IOV、stateful decoder、LSID、MST、bio_vec chain、dma-buf passthrough

  - type: divider
    label: "💡 今日头条"
    kind: primary

  - type: headline
    title: "NVIDIA 用 Rust 写 vGPU：Rust 拿下 VFIO/PCI 第一单"
    meta: "〔11-20 05:51 北京〕· [PATCH v3 0/9] Rust VFIO PCI support and NVIDIA vGPU driver · NVIDIA"
    points:
      - label: 现状
        text: VFIO 是把 PCI 设备透传给虚拟机的框架；「variant driver」是介于纯透传与全模拟之间的厂商插件——vfio-pci 基础上叠加厂商私有逻辑（迁移、配置、SR-IOV 编排）。至今所有 variant driver 都是 C 写的。
      - label: 痛点
        text: NVIDIA 的 vGPU（一张物理卡切多个虚拟 GPU 给多个虚拟机）需要随 SR-IOV 落地的 variant driver。用 C 写要面对所有老问题：DMA 所有权、reset 回调的错误路径、PF/VF 索引关系——每一类都是内核 CVE 高发区。
      - label: 方案
        text: 9 帖分三层：rust/pci 层补 VFIO 需要的几块——VFIO override device IDs（1）、暴露 VF 在 PF 内的索引（2）、DMA 所有权管理（3）、reset 与 error_detected 回调（4-5）；rust/vfio 层加通用 VFIO 设备抽象与 PCI variant driver 框架（6-7）；最后 nova-core 发布 SR-IOV PF API（8）、落地 vfio/nova-vgpu 这个真正的 variant driver（9）。
      - label: 为什么
        text: 这是 Rust-for-Linux 第一次为 VFIO/PCI 写抽象。选 vGPU 这个场景意味着 Rust 不再是玩具驱动——SR-IOV 错误路径一旦写错就是虚拟机互相偷数据。NVIDIA 把第一个 Rust 驱动押在这里，等于把内存安全押在产品级虚拟化路径上。
      - label: 效益
        text: 数据中心 GPU 虚拟化路径第一次有了编译期的 DMA 所有权与错误路径保证；nova-core 的 SR-IOV API 公开，后续 PF/VF 编程不再只是闭源 GSP 固件的事。
      - label: 下一步
        text: v3 继续收 API 反馈；rust/vfio 抽象稳定后，其它厂商（AMD、Intel）的 variant driver 有了模板；nova-vgpu 走完整 review → merge 流程。
    verdict: "Rust 不是来取代 C 的——它是来让最危险的那几条内核路径（DMA/虚拟化/错误恢复）写不错。NVIDIA 把 vGPU 压上去，是对这套抽象最大的背书。"
    link: "https://lore.kernel.org/dri-devel/<20261119215046.2892839-1-xinmengs@nvidia.com>/"

  - type: headline
    title: "Arm 官方下场：为自家 Mali-V76 VPU 写 V4L2 解码驱动"
    meta: "〔11-19 23:38 北京〕· [RFC PATCH 00/28] media: add arm Mali-V76 video decoder driver · Charvi Mehta（Arm）"
    points:
      - label: 现状
        text: Arm 卖 GPU 也卖 VPU（视频编解码 IP），但 VPU 驱动历来是 SoC 厂商自己的事——Amlogic、Rockchip、i.MX 各自给各自的 V4L2 驱动，Arm 官方从不下场写上游驱动。
      - label: 痛点
        text: 同一颗 V76 在不同 SoC 上的驱动是各家 fork 出来的近亲，bug 修不齐、UAPI 不一致、框架演进没人推。V4L2 stateful 解码框架早就成熟，但 Arm 自家 VPU 一直没有「官配」驱动。
      - label: 方案
        text: 28 帖 RFC 给一个完整的 stateful 解码驱动：从 platform driver 与 V4L2 设备注册（1-3）、格式协商（4-8）起步，进 MMU 软件页表（9）、固件缓存（10）、固件加载与 RPC 通道（11-15），再到 LSID（hardware scheduling ID）硬件调度（16-19）、vb2 buffer 队列与元数据（20-25）、状态机与 EOS/DRC 处理（26-27），最后挂 MAINTAINERS（28）。
      - label: 为什么
        text: 选 stateful 而非 stateless——stateful 把码流解析放固件里，驱动只搬 buffer；这是 Arm 一贯的策略（Mali GPU 的 panfrost/panthor 也走「固件主导、驱动做薄」的路）。LSID 这套硬件调度机制是 V76 的多会话核心，单独一章落地。
      - label: 效益
        text: 一颗上游「官配」V76 驱动，所有用 V76 的 SoC 直接受益；媒体框架（GStreamer/FFmpeg 的 v4l2 后端）有了一致目标。
      - label: 下一步
        text: RFC 阶段收集 API 与固件接口反馈；Nicolas Dufresne（GStreamer 侧）已经在逐帖评固件缓存、UAPI controls 与格式协商，下一轮迭代会基于这些反馈收紧。
    verdict: "Arm 给自家 VPU 写上游驱动的动作，和当初给 GPU 写 panfrost/panthor 是同一盘棋——把 IP 核的生态主导权从 SoC 厂商收回来。"
    link: "https://lore.kernel.org/linux-media/<20261119153758.1426673-1-charvi.mehta@arm.com>/"

  - type: divider
    label: "📰 media / 相机"
    kind: section

  - type: highlight
    title: "★ chipsnmedia Wave6 编解码器 v8 落地"
    meta: "〔11-19 17:00 北京〕· [PATCH v8 00/11] Add support for Wave6 video codec driver · chipsnmedia"
    points:
      - label: 定位
        text: Wave6 是 chipsnmedia 的新一代视频编解码 IP，挂在 NXP SoC 上；驱动走到 v8。
      - label: 做法
        text: 11 帖：dt-bindings 与 core/control 驱动（1-3），解码与编码 firmware 接口（4、6），m2m 解码与编码（5、7），trace/debugfs 与性能 profiling（8-9），thermal cooling 挂接（10）。
      - label: 效益
        text: NXP 平台的 Wave6 codec 上游化接近尾声，媒体子系统的 codec 驱动生态又添一员。
    relevance: "做 NXP i.MX 相机/显示方案的同事直接受益——硬编解码不用再拉 vendor 树。"
    link: "https://lore.kernel.org/linux-media/<cover.1795075577.git.nas.chung@chipsnmedia.com>/"

  - type: highlight
    title: "★ 高通 iris 修 unbind 路径 + 落地 maili 平台"
    meta: "〔11-19 19:46 北京〕· [PATCH v3 0/4] media: iris: Fix issues in the driver unbind path；〔11-19 13:13 北京〕· [PATCH v3 0/5] media: iris: add support for maili platform"
    points:
      - label: 定位
        text: iris 是高通新平台的视频编解码驱动（承接 venus）。一边在修 unbind 路径的几类典型崩溃（runtime PM 引用不平衡、remove 时未停 system error work、unbind 时打开 session 的 use-after-free、阻塞的客户端不唤醒），一边在为 maili 平台落地 iris。
      - label: 做法
        text: unbind 4 帖逐类修复；maili 5 帖放宽 venus common bindings 限制、加 maili-iris bindings、平台数据、dts 节点与启用。
      - label: 效益
        text: iris 从「新平台支持」向「生产可用」推进；unbind 修复是任何驱动被热拔出/重启场景都需要的兜底。
    relevance: "高通平台相机链路调试时，驱动 unbind 崩溃是日常——这 4 帖值得对照本地 vendor 树自查。"
    link: "https://lore.kernel.org/linux-media/<20261119-iris-handle-unbind-v3-0-52d467a13907@oss.qualcomm.com>/"

  - type: divider
    label: "📰 DRM / 显示"
    kind: section

  - type: highlight
    title: "★ RK3588 HDMI 支持隔行模式 + vop2 拒绝双倍时钟"
    meta: "〔11-19 18:06 北京〕· [PATCH 0/2] drm/rockchip: RK3588 HDMI interlaced modes"
    points:
      - label: 定位
        text: RK3588 的 vop2（显示输出）+ dw-hdmi-qp（HDMI 控制器）目前拒绝所有隔行（interlaced）模式，老电视与监控场景输出不了 1080i。
      - label: 做法
        text: 2 帖：vop2 在模式校验里拒绝「double-clocked」模式（防止误把逐行当隔行扫）；dw-hdmi-qp 放开 interlaced 模式。
      - label: 效益
        text: RK3588 接隔行显示设备（监控矩阵、老电视）能用；模式校验更严不会把非法模式放到硬件上。
    relevance: "RK3588 显示链路调试——遇到 HDMI 模式不通过时，先看 vop2 的 mode_valid 是不是这一关拦的。"
    link: "https://lore.kernel.org/dri-devel/<20261119-rk3588-interlace-v1-0-993212e389cd@gmail.com>/"

  - type: highlight
    title: "★ msm DisplayPort MST v9：29 帖继续推高通 DP 多流"
    meta: "〔11-19 16:24 北京〕· [PATCH v9 00/29] drm/msm/dp: Add MST support for MSM chipsets · Qualcomm"
    points:
      - label: 定位
        text: DP MST（Multi-Stream Transport）让一根 DP 线带多个显示流（多屏 daisy-chain 或 MST hub）。高通 msm 平台的 DP 控制器目前只支持 SST（单流）。
      - label: 做法
        text: v9 在 v8 基础上继续：link capabilities 搬到 dp_link、per-stream MST encoder、atomic 路径接入 MST helpers、HPD 回调与 IRQ 处理、SST bridge 在 MST 激活时标记断开、忽略冗余 IRQ HPD，最后 pmic-glink-altmode 跳过 DP IRQ 时的 retimer reset。
      - label: 效益
        text: 高通平台笔记本/底座场景的 DP MST 多屏支持接近尾声。
    relevance: "DP MST 是笔记本扩展坞的标准路径——msm 平台追上后，RK 与高通在 DP 多流上回到同一起跑线。"
    link: "https://lore.kernel.org/dri-devel/<20261119-msm-dp-mst-v9-0-ca61be4edfc3@oss.qualcomm.com>/"

  - type: divider
    label: "📰 mm"
    kind: section

  - type: highlight
    title: "★ GUP dirty + release_folio：folio 释放路径修复 RFC"
    meta: "〔11-20 04:11 北京〕· [PATCH RFC 0/5] mm: GUP dirty + ->release_folio() fixes · SUSE"
    points:
      - label: 定位
        text: GUP（get_user_pages）把用户页 pin 住给 DMA 用；期间页被标脏（dirty）。->release_folio() 是文件系统被告知「内核要释放这个 folio」的回调——两条路径在 khugepaged、huge_memory、vmscan 三处交错时会把脏数据丢掉或释放不该放的 folio。
      - label: 做法
        text: 5 帖：khugepaged 与 huge_memory 各修一处与 GUP dirty 的交互；vmscan 在 buffer_heads_over_limit 时对 FS metadata 更谨慎，且不为 !FOLL_PIN 的 GUP folio 释放 FS metadata；filemap 直接拒绝释放 maybe_dma_pinned 的 folio。
      - label: 效益
        text: 相机/显示用 dma-buf 长 pin 的场景，不再担心文件系统在背后偷偷释放——这是 dma-buf 与 mm 耦合点的关键修复。
    relevance: "相机 zero-copy 路径（V4L2 dma-buf 长 pin）踩到的「页面被 fs 偷跑」问题，根因常在这条路径上。"
    link: "https://lore.kernel.org/linux-mm/<20261119-gup-dirty-what-v1-0-236d69f25c24@suse.de>/"

  - type: highlight
    title: "★ stackdepot 学压缩：调用栈记录省内存"
    meta: "〔11-19 23:32 北京〕· [PATCH v4 00/10] stackdepot: store compressed frames in stack records"
    points:
      - label: 定位
        text: stackdepot 给 KASAN、lockdep、page owner 等存调用栈，每个栈是一串 unsigned long。大系统上栈记录本身吃掉相当多内存。
      - label: 做法
        text: 10 帖 v4：先引入调用方持有栈 buffer 的接口（1-2），移除旧的 stack_depot_fetch()（7），加架构钩子做压缩存储（8），最后落地压缩存取（9-10）。
      - label: 效益
        text: KASAN/page owner 在长 uptime 系统上的内存占用下降；调试基础设施的代价更小。
    relevance: "生产内核开 page owner 或 KASAN 时，stackdepot 的内存开销一直是隐形成本——这次有人在收。"
    link: "https://lore.kernel.org/linux-mm/<20261119153143.4099483-1-matt@readmodwrite.com>/"

  - type: divider
    label: "📰 sched / RT"
    kind: section

  - type: highlight
    title: "★ sched/deadline 带宽记账 v8：33 帖继续膨胀"
    meta: "〔11-20 04:16 北京〕· [PATCH v8 00/33] sched/deadline: bandwidth accounting fixes and selftests · Mathieu Desnoyers"
    points:
      - label: 定位
        text: 连续第三天报道：SCHED_DEADLINE 的带宽准入记账在多条路径上算错，Mathieu 每天一个版本，规模从 16 帖到 17 帖到 33 帖——修复与回归测试一起长。
      - label: 做法
        text: v8 把「记录任务带宽属于哪个 root domain」（3）、「任务跨 root domain 移动时带走带宽」（14）、「任务留在记账的 root domain」（15）拆细；selftests 增加 cpuset 移动与 root domain 检查（12、18）。
      - label: 效益
        text: deadline 带宽记账的边界条件一个个被钉死——RT 任务的 deadline 保证更可信。
    relevance: "实时视频处理（相机帧回调、编码 worker）若用 SCHED_DEADLINE，带宽记账的准确度直接决定能不能稳住帧率。"
    link: "https://lore.kernel.org/linux-rt-devel/<cover.1795116790.git.mathieu.desnoyers@efficios.com>/"

  - type: highlight
    title: "★ rwsem 优先级提升：持锁者挡住高优先级等待者时拉一把"
    meta: "〔11-20 06:49 北京〕· [RFC PATCH 0/3] rwsem: priority boost for holders blocking high-priority waiters"
    points:
      - label: 定位
        text: rwsem（读写信号量）的读侧/写侧持锁者不感知等待者优先级——一个低优先级任务拿着读锁，可能挡住一个高优先级任务的写锁，造成优先级翻转。
      - label: 做法
        text: 3 帖 RFC：locking/rwsem 与 sched 配合记录持锁的 rwsem 与等待者优先级（1）；调度器在持锁者挡住高优先级等待者时临时拉优先级（2）；KUnit 测试（3）。
      - label: 效益
        text: RT 系统上 rwsem 引发的优先级翻转多了一层兜底；mmap_sem、inode lock 等热路径均受益。
    relevance: "RT 场景里 mmap_sem 类 rwsem 的优先级翻转是老问题——这套方案落地的话，相机 RT 线程的延迟毛刺会少一类来源。"
    link: "https://lore.kernel.org/lkml/<20261119224954.196990-1-penghuang@google.com>/"

  - type: divider
    label: "📰 net / fs / block"
    kind: section

  - type: highlight
    title: "★ netfs/iov_iter v19：folio_queue 换 bio_vec 链"
    meta: "〔11-19 16:39 北京〕· [PATCH v19 00/17] netfs, iov_iter: Use a chain of bio_vec arrays instead of folio_queue · David Howells"
    points:
      - label: 定位
        text: netfs（网络文件系统通用层，AFS/CIFS/NFS 共用）此前用 folio_queue 表示一串待写回的 folio；这套自定义队列与块层的 bio_vec 重复。
      - label: 做法
        text: 17 帖 v19：iov_iter 加分段的 bio_vec 数组队列（3）、netfs 侧加 bvecq 管理工具与写回路径改造（4-16）、最后删掉 folio_queue（17）。
      - label: 效益
        text: 网络文件系统写回路径与块层共用一套数据结构，少一层抽象；后续 zero-copy 与 splice 路径更好接。
    relevance: "网络文件系统写回路径的统一——落盘视频流走 NFS/CIFS 时，这条路径效率与可靠性都直接相关。"
    link: "https://lore.kernel.org/linux-fsdevel/<20261119083851.3306418-1-dhowells@redhat.com>/"

  - type: highlight
    title: "★ dma-buf backed NVMe passthrough：块层与 dma-buf 打通"
    meta: "〔11-19 19:49 北京〕· [PATCH v4 0/5] dma-buf backed NVMe passthrough I/O · Samsung"
    points:
      - label: 定位
        text: NVMe passthrough 让用户态直接给盘下发 NVMe 命令；过去数据 buffer 要走用户态内存。dma-buf 是 GPU/相机/显示之间共享 buffer 的标准抽象。
      - label: 做法
        text: 5 帖 v4：块层先支持注册 dma-buf 为 passthrough buffer、NVMe 落地支持。
      - label: 效益
        text: GPU 渲染结果、相机采集帧可以直接通过 NVMe passthrough 落盘，无需 CPU 拷贝——又一条 zero-copy 链路。
    relevance: "视频 RAW 落盘、AI 推理结果写盘是相机产品的常见路径，这条打通后少一次拷贝。"
    link: "https://lore.kernel.org/linux-block/<20261119095615.1840522-1-anuj20.g@samsung.com>/"

  - type: divider
    label: "📰 Rust / driver-core / LSM"
    kind: section

  - type: highlight
    title: "★ Rust workqueue：OwnedQueue + ScopedWork"
    meta: "〔11-19 22:12 北京〕· [PATCH v4 0/5] workqueue: OwnedQueue and ScopedWork"
    points:
      - label: 定位
        text: Rust 侧 workqueue 抽象迭代：栈分配的 work item（1）、限定 delayed work 只能挂全局 wq（2）、拆分子目录（3）、落地 OwnedQueue（4）与 ScopedWork（5）。
      - label: 做法
        text: OwnedQueue 表示「这个 wq 归我所有，析构自动销毁」；ScopedWork 允许非 'static 生命周期的 work item，靠作用域保证回调执行时引用仍有效。
      - label: 效益
        text: Rust 驱动里异步任务的生命周期管理第一次做到编译期可控——不再需要 Box::leak 这类折中。
    relevance: "写 Rust 驱动时，workqueue 是绕不开的异步原语——这套抽象决定上层驱动写起来安不安全。"
    link: "https://lore.kernel.org/rust-for-linux/<20261119-rust-workqueue-v4-0-707c68994940@google.com>/"

  - type: highlight
    title: "★ __must_init + kobj_type::release：内核对象释放改强制"
    meta: "〔11-20 03:25 北京〕· [PATCH v4 0/9] Add __must_init and require explicit kobj_type::release"
    points:
      - label: 定位
        text: kobject 的释放靠 kobj_type::release 回调；过去这个回调可以留 NULL，结果就是内核对象泄漏。驱动核心决定把它改成「必须显式提供」。
      - label: 做法
        text: 9 帖：先加 __must_init 宏（1），给 powerpc/secvar、sh/sq、cpufreq、dlm、xen、amdkfd 等补齐 release 回调（2-8），最后 kobject 层落地强制要求（9）。
      - label: 效益
        text: 一类内核对象生命周期 bug 在编译期被拦下；驱动核心基础设施继续收紧。
    relevance: "driver core 是所有驱动的地基——这类「让隐式约定变显式」的改动，是写出健壮驱动必须跟上的演进方向。"
    link: "https://lore.kernel.org/dri-devel/<20261119192520.1983406-1-irogers@google.com>/"

  - type: highlight
    title: "★ task_setscheduler LSM hook 扩展：调度策略变更进入 LSM 视野"
    meta: "〔11-19 12:07 北京〕· [PATCH v6 0/2] security: Expand task_setscheduler LSM hook"
    points:
      - label: 定位
        text: sched_setscheduler() 切换进程调度策略（CFS/RT/deadline）——LSM 此前只能看到「要切了」，看不到切到什么、参数是什么。
      - label: 做法
        text: v6 把 policy 与 sched_param 传进 hook，BPF selftest 跟上验证参数。
      - label: 效益
        text: LSM 能基于目标策略做更细粒度的准入控制——比如拒绝非特权进程切到 deadline。
    relevance: "做安全加固的相机平台，RT 调度准入是策略重点——这个 hook 扩展让策略可以更精细。"
    link: "https://lore.kernel.org/linux-fsdevel/<20261119040705.684987-1-atomlin@atomlin.com>/"

  - type: more
    title: "更多动态 · net / PCI"
    items:
      - link: "https://lore.kernel.org/netdev/<20261119072258.3157902-1-edumazet@kernel.org>/"
        text: "[PATCH net-next 0/4] tap: do not hold RTNL in open(), release() and queue ioctls——tap 设备不再全程持 RTNL"
        time: "11-19 15:23"
      - link: "https://lore.kernel.org/netdev/<20261119071649.374106-1-kuniyu@google.com>/"
        text: "[PATCH v3 net-next 0/7] tcp: Prevent tcp_collapse() from bloating queue——TCP collapse 路径防止队列膨胀"
        time: "11-19 15:16"
      - link: "https://lore.kernel.org/netdev/<20261119013103.1092559-1-toddfreed@meta.com>/"
        text: "[PATCH net-next v2 00/12] psp: introduce socket-less associations——PSP 引入无 socket 关联"
        time: "11-19 09:31"
      - link: "https://lore.kernel.org/netdev/<20261118232315.3593731-1-kuba@kernel.org>/"
        text: "[PATCH net-next 0/8] net: adjust HW GRO and LRO feature handling——硬件 GRO/LRO 特性开关整理"
        time: "11-19 07:23"
      - link: "https://lore.kernel.org/netdev/<20261119030534.1892935-1-wei.fang@oss.nxp.com>/"
        text: "[PATCH v8 net-next 0/9] net: dsa: netc: add PTP support for NETC switch——NXP NETC 交换机加 PTP"
        time: "11-19 11:00"
      - link: "https://lore.kernel.org/dri-devel/<20261119-th1520-dw-mipi-dsi-v2-0-9ab5f9808f87@iscas.ac.cn>/"
        text: "[PATCH v2 0/2] drm/bridge: add glue driver for T-Head TH1520 DW MIPI DSI——玄铁 TH1520 的 DW MIPI DSI 桥"
        time: "11-19 23:51"
      - link: "https://lore.kernel.org/dri-devel/<20261118233211.4121361-1-gregory.williams@amd.com>/"
        text: "[PATCH 00/15] accel: Add AMD Versal AI Engine driver (with Versal Gen 2 firmware support)——AMD Versal AI Engine 新驱动"
        time: "11-19 07:32"
      - link: "https://lore.kernel.org/dri-devel/<20261119-pan-drop-dma-buf-hooks-v1-0-6c6f1629e7f9@igalia.com>/"
        text: "[PATCH 0/6] drm/panfrost,panthor: Refuse to export WB_MMAP BOs——panfrost/panthor 拒绝导出 WB_MMAP BO"
        time: "11-20 03:39"

  - type: more
    title: "更多动态 · mm / driver-core"
    items:
      - link: "https://lore.kernel.org/linux-mm/<20261119224312.1037966-1-jarkko@kernel.org>/"
        text: "[RFC PATCH v4 00/14] Namespace for namespace roots——命名空间之根也支持命名空间"
        time: "11-20 06:43"
      - link: "https://lore.kernel.org/linux-mm/<20261119134740.514632-1-ridong.chen@linux.dev>/"
        text: "[PATCH v2 0/2] mm/mglru: deactivate anon folios into the oldest generation——MGLRU anon folio 失活进最老代"
        time: "11-19 21:48"
      - link: "https://lore.kernel.org/linux-mm/<20261119-b4-prep-vstor-149847-copy_huge_pmd-recheck-special-pmd-v6-0-efa7817a2bb3@virtuozzo.com>/"
        text: "[PATCH v6 0/4] mm/huge_memory: copy PMDs at fork like the PTE path does——fork 路径大页 PMD 拷贝对齐 PTE"
        time: "11-19 21:44"
      - link: "https://lore.kernel.org/linux-fsdevel/<20261119104208.782900-1-halg@google.com>/"
        text: "[PATCH v2 0/4] userns: per-namespace capability bounding set——用户命名空间级 capability 边界集"
        time: "11-19 18:42"
      - link: "https://lore.kernel.org/lkml/<20261119204457.9968-1-luis.augenstein@tngtech.com>/"
        text: "[PATCH v6 0/7] kbuild: record cmd-prereqs in .cmd files——kbuild 记录 cmd 前置依赖"
        time: "11-20 04:45"
      - link: "https://lore.kernel.org/lkml/<20261119205013.2563811-1-lee@kernel.org>/"
        text: "[PATCH v2 00/12] pinctrl: Fix resource leaks, out-of-bounds accesses, and error handling (batch 2)——pinctrl 第二批清理"
        time: "11-20 04:50"
      - link: "https://lore.kernel.org/linux-block/<20261119174020.54399-1-ionut.nechita@windriver.com>/"
        text: "[PATCH v9 0/1] block/blk-mq: use atomic_t for quiesce_depth to avoid lock contention on RT——RT 上 blk-mq quiesce 计数改原子"
        time: "11-20 01:40"
      - link: "https://lore.kernel.org/linux-media/<20261119-b4-cedrus-mpeg1-v1-0-aa5ba1192822@gmail.com>/"
        text: "[PATCH RFC 0/2] media: stateless MPEG-1 decoding, cedrus support——cedrus 加 MPEG-1 stateless 解码"
        time: "11-20 00:34"

  - type: divider
    label: "📌 机制雷达：今天值得记住的 5 条"
    kind: primary
  - type: toc
    items:
      - label: Rust 拿下 VFIO
        text: rust/pci + rust/vfio 抽象落地，第一个真实驱动是 NVIDIA vGPU——Rust 不再只是玩具驱动，开始进虚拟化与 DMA 这些最危险的路径 · <a href="https://lore.kernel.org/dri-devel/<20261119215046.2892839-1-xinmengs@nvidia.com>/">原文</a>
      - label: Arm 收回 VPU 生态
        text: Mali-V76 V4L2 stateful 解码驱动 28 帖——和当年给 GPU 写 panfrost/panthor 是同一盘棋：把 IP 核的上游驱动主导权从 SoC 厂商收回 · <a href="https://lore.kernel.org/linux-media/<20261119153758.1426673-1-charvi.mehta@arm.com>/">原文</a>
      - label: kobject release 改强制
        text: __must_init + 强制 kobj_type::release——「不填就泄漏」的隐式约定改成编译期强制的显式契约，driver core 继续往「写不错」方向收 · <a href="https://lore.kernel.org/dri-devel/<20261119192520.1983406-1-irogers@google.com>/">原文</a>
      - label: dma-buf 又连一条链
        text: dma-buf 成为 NVMe passthrough 的合法 buffer 类型——GPU/相机 → 盘的 zero-copy 链路打通，dma-buf 作为「跨子系统 buffer 标准」的地位再进一步 · <a href="https://lore.kernel.org/linux-block/<20261119095615.1840522-1-anuj20.g@samsung.com>/">原文</a>
      - label: 修复必须配 selftest
        text: Mathieu Desnoyers 连续第三天：deadline 带宽记账从 16 帖涨到 33 帖，修复与回归测试一起长——「修复同包带测试」正在成为可见的工作方式 · <a href="https://lore.kernel.org/linux-rt-devel/<cover.1795116790.git.mathieu.desnoyers@efficios.com>/">原文</a>

  - type: divider
    label: "📖 本期概念速查"
    kind: primary
  - type: toc
    items:
      - label: VFIO / variant driver
        text: VFIO 是把 PCI 设备透传给虚拟机的内核框架；variant driver 是厂商在通用 vfio-pci 之上叠加私有逻辑（迁移、SR-IOV 编排）的插件——NVIDIA 的 nova-vgpu 就是 variant driver
      - label: SR-IOV / PF / VF
        text: Single Root I/O Virtualization——一张物理 PCIe 卡（PF，Physical Function）虚拟出多个虚拟功能（VF，Virtual Function），每个 VF 可以独立透传给一台虚拟机
      - label: stateful decoder
        text: V4L2 解码器的一种——码流解析在固件里做，用户态只递整帧码流、收解码后的帧；对应的 stateless 需要用户态先做解析（与 V4L2 request API 配合）
      - label: LSID
        text: Mali-V76 的 hardware scheduling ID——硬件侧的多会话调度机制，固件按 LSID 在多个解码会话之间切换
      - label: DP MST
        text: DisplayPort Multi-Stream Transport——一根 DP 线带多路显示流，通过 MST hub 或 daisy-chain 接多个显示器；对应 SST（Single-Stream Transport）
      - label: folio_queue / bio_vec chain
        text: netfs 此前用 folio_queue 串一串待写回 folio；本系列改用标准的 bio_vec 数组链——与块层共用一套数据结构
      - label: dma-buf passthrough
        text: NVMe passthrough 过去只收用户态虚拟地址；本系列让它能直接用 dma-buf——GPU/相机 buffer 可以不经 CPU 拷贝直接落盘
      - label: rwsem 优先级翻转
        text: 读写信号量的持有者不感知等待者优先级——低优先级任务持锁挡住高优先级任务；本 RFC 给调度器加「提升持锁者优先级」的兜底
      - label: kobject / kobj_type::release
        text: kobject 是内核对象的基类，释放靠 kobj_type::release 回调；过去可留 NULL（结果泄漏），本系列把它改成强制显式提供

  - type: closing
    tagline: "如果对你有用，点个赞，或转给需要的朋友。"
    source: "数据来源：lore.kernel.org（全内核 13 列表）· 北京时间"
---
