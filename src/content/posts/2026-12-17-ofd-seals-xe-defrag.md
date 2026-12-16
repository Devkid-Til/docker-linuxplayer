---
title: "打开的 fd 也能上封条：OFD seals 进 RFC v2；xe 把高阶页回收踢出前台"
date: "2026-12-17"
desc: "VFS 给打开的 fd 上 memfd 式 seals；xe/TTM 29 补丁把高阶页回收挪出前台，碎片整理交后台。"
column: "daily"
tags: ["media", "DRM", "mm", "net", "fs", "PCI", "block", "LSM", "sched", "arch", "Rust"]
blocks:
  - type: hook
    text: >-
      今天两条主线：<strong>VFS 要给打开的文件描述符上「封条」</strong>——像 memfd seals 那样，传出去的 fd 只许用不许改；
      以及 <strong>xe/TTM 不再让用户路径为高阶页进 direct reclaim</strong>，碎片整理推到后台 worker。
      副线是 AI：Sashiko 评审跟了 xe 系列 v2→v9，mason 的 BLK_STS_AGAIN 修复干脆注明「AI generated」。

  - type: image
    src: "http://kernelplayer.oss-cn-beijing.aliyuncs.com/kernel-blog/2026-12-17/cover.png"
    alt: "封面 · 12月17日 · fd 封条与 xe 碎片整理"

  - type: divider
    label: "📊 板块活跃度"
    kind: section
  - type: image
    src: "http://kernelplayer.oss-cn-beijing.aliyuncs.com/kernel-blog/2026-12-17/board-heat.png"
    alt: "板块活跃度条形图 · 12-17 近 24h"
  - type: paragraph
    text: >-
      近 24h 各板块真实计数：net 826 · DRM 774 · mm 386 · media 222 · fs 206 · PCI 154 · LSM 120 · rt 119 · block 102 · Rust 96 · arch 33 · virtio 0（合计 3025；数据截至 12-17 07:15 北京）。
      对比 12-16 的 2482：DRM 535→781 接近翻倍、rt 52→119、LSM 60→117、PCI 105→154；net 784→826 继续居首。
      7.5 合并窗口开启（mm 第二批、sysctl、md 已发 GIT PULL），各列表维持高位。

  - type: divider
    label: "🎬 今日导读"
    kind: primary
  - type: toc
    items:
      - label: "头条"
        text: "OFD seals RFC v2：给打开的 fd 上 memfd 式封条，8 种封法"
      - label: "头条"
        text: "xe/TTM v9：前台不再为高阶页进 direct reclaim，BO 碎片整理交后台"
      - label: "mm / sched"
        text: "PG_folio 标记 rmappable folio（for 7.6）；task comm 16 字节不够用，扩到 64"
      - label: "media"
        text: "maxim-serdes 修寄存器偏移；RZ/G3L CSI-2+CRU 进主线；ov56xx 挂起/恢复 pm-ops"
      - label: "DRM / Rust"
        text: "Rust drm_bridge 抽象落地；framebuffer damage 迭代器；RK3568 NPU 走 rocket"
      - label: "net / fs / PCI / block / LSM / arch"
        text: "net/sched 失败不提交、TLS KeyUpdate、statx PROJID、热插拔复位、virtio-blk 扩展 ID、TPMKey v3、DWARF CFI 用户态回溯"

  - type: divider
    label: "💡 今日头条"
    kind: primary

  - type: headline
    title: "打开的 fd 也能上封条：OFD seals，把 memfd 的思路搬到 struct file"
    meta: "〔12-17 04:20 北京〕· [PATCH RFC v2 00/15] fs: add seals to open files · Josef Bacik"
    points:
      - label: "现状"
        text: "把一个 fd 传给另一个进程，对方能做的远超你的预期：通过 /proc/self/fd 换一种模式重新打开、任意 ioctl、fchmod 改权限、把 socket connect 到别处、用「..」溜出目录。今天没有「这是句柄，用可以，别改它是什么」的说法。"
      - label: "痛点"
        text: "容器管理器把文件传给不信任的负载时，只能靠自觉；Landlock 和 seccomp 都是按任务配的，每个拿到 fd 的任务都得单独设，而 Landlock 对打开的文件只记得「能不能截断」「设备 ioctl 放不放行」两条。"
      - label: "方案"
        text: "给 struct file 加 seals（封条），思路借自 memfd：每条 seal 拿走一项能力，谁都撕不掉。F_OFD_SEAL_REOPEN（不许经 /proc 重开）、SEAL_FLAGS（不许改旗标）、SEAL_META（不许改权限/属主/xattr）、SEAL_IOCTL、SEAL_BENEATH（不许离开目录）、SEAL_ADDR 与 SEAL_SOCKOPT（socket 专用）、SEAL_ALL 一把梭。被封的目录仍可作 dirfd，用它打开的子目录继承封条；fchdir()、open_tree() 这类「变回路径」的操作直接失败——路径没有封条。"
      - label: "为什么"
        text: "v2 按 Jeff 与 Günther 的意见收口：新增 F_OFD_ADD_SEALS / F_OFD_GET_SEALS 而不是复用 F_ADD_SEALS；只有打开文件的那个进程能加封（不然子进程能反咬父进程）；砍掉 F_OFD_SEAL_SEAL；加 FMODE_SEALED 省一次缓存行读；mount_setattr() 对被封目录失败。作者明说参照了 FreeBSD 的 Capsicum 与 FD_RESOLVE_BENEATH。"
      - label: "效益"
        text: "传 fd 从「全权委托」变成「按需授权」：容器运行时、沙箱、FD 传递密集型服务（如作者自己的 cells 项目）拿到的句柄行为边界写死在文件结构里。"
      - label: "下一步"
        text: "还是 RFC，SEAL_ALL 的取舍（Jeff 与 Günther 不想要，作者为容器前向兼容想留）与 Andy Lutomirski 提出的目录语义细节还在磨；方向若被接受，F_OFD_SEAL_SOCKOPT 这类 socket 细分还会扩。"
    verdict: "VFS 层少见的新「权限收缩」原语——把「 fd 能做什么」从进程属性变成文件属性，容器安全又多了块砖。"
    link: "https://lore.kernel.org/netdev/<20261216-b4-ofd-seals-v2-0-96cfcda62dbf@bacik.io>/"

  - type: headline
    title: "xe/TTM：前台不再为高阶页进 direct reclaim，29 补丁把碎片整理推给后台"
    meta: "〔12-16 13:44 北京〕· [PATCH v9 00/29] drm/ttm, drm/xe: Avoid foreground high-order reclaim and defragment sub-optimally backed BOs · Matt Brost"
    points:
      - label: "现状"
        text: "GPU 的 BO（buffer object，显存缓冲）按「有益阶」（beneficial order）分配高阶页最划算——TLB 压力小、映射效率高。但高阶页在内存压力下要进 direct reclaim / compaction 才拿得到，而分配发生在 gem_create、BO 迁移、exec、缺页这些用户路径上，一卡就可能拖到 page flip。"
      - label: "痛点"
        text: "两个结构性问题：页分配与 DMA 映射是 gem_create 和 BO 移动的大头，却都在 dma-resv 锁里做，互不相关的客户端被串行化；拿不到高阶页时 BO 只能以零散低阶页凑合，TLB 效率终身受损。"
      - label: "方案"
        text: "前台只「机会性」地试有益阶，拿不到就退到低阶，绝不进 direct reclaim；激进的回收挪到后台。两个机制随之落地：「锁外备料」——页预分配与 DMA/IOVA 映射在锁外做完，拿锁只为一瞬间过户；「页碎片整理」——TTM 记录「这 BO 没拿到理想阶」，xe 起一个后台 delayed worker 在锁外激进回收高阶页，再在短锁持内把 BO 在 GPU 侧提升为有益阶。"
      - label: "为什么"
        text: "dma-resv 持锁时间越短越好，而 reclaim 偏偏可能拖住 page flip——所以回收必须离开用户路径、离开锁。v7 起 defrag 走新的 ttm_bo_defrag 而非 ttm_bo_validate，语义更干净。"
      - label: "效益"
        text: "实测：Ubuntu 与 Android 的 3D 基准，先人为制造内存碎片让 BO 以低阶开张、分数起低，后台 defrag worker 逐步把 backing 提升到有益阶，分数爬回未碎片化的基线。"
      - label: "下一步"
        text: "v9 已是第九轮：v2 到 v8 一路在消化 Sashiko（AI 评审）的意见——v5 拆出 3 个独立修复、v6 丢掉 display 修复、v8 继续收口；等 TTM 与 xe 维护者放行。"
    verdict: "GPU 内存管理把「前台快」和「长期整齐」拆开：用户路径只做保证延迟的事，重活全推后台。另一看点：这是被 AI 评审陪跑九轮的系列。"
    link: "https://lore.kernel.org/dri-devel/<20261216054429.1443990-1-matthew.brost@intel.com>/"

  - type: divider
    label: "📰 mm"
    kind: section

  - type: highlight
    title: "PG_folio 有了新含义：给 rmappable folio 打标，rmap 不再伺候驱动映射页"
    meta: "〔12-17 04:03 北京〕· [PATCH for 7.6 00/26] Use PG_folio to identify rmappable folios and their pages · Zi Yan"
    points:
      - label: "定位"
        text: "mm 的反向映射（rmap，从物理页找回哪些进程映射了它）层：驱动用 vm_insert*()、remap_vmalloc_range*()、->fault() 或 vDSO 映射进用户态的页，没有 anon_vma 也没有 page cache mapping，rmap 调用只是白养 mapcount 等计数，还挡着 rmap 内部不变量的落地。"
      - label: "做法"
        text: "26 补丁：复用早年腾出来的 PG_folio 标志位，buddy 分配器在解冻前给非 hugetlb 的 rmappable folio 每页打上标，__free_pages_prepare() 回收时清掉；memfd-LUO 恢复页、ZONE_DEVICE（device-private / fsdax / devdax）在各自初始化路径打标；hugetlb 保留自己的 rmap 不走这条路。逐页的 PG_folio 正好对齐 per-page memdesc 的方向。"
      - label: "效益"
        text: "非 folio 的用户映射页从此不进 rmap，__folio_rmap_sanity_checks() 里的 TODO 可以落地；作者赶在年底发出来，明说是让大家尽早知道 MM 的基础性变化，目标 7.6。"
    relevance: "「哪些页能被 rmap 走查」第一次有了显式身份——读 mm 回收 / 迁移代码的人，这个标志位会成为新的分水岭。"
    link: "https://lore.kernel.org/dri-devel/<20261216-add_pg_folio-v1-0-ee31b3b253a3@nvidia.com>/"

  - type: highlight
    title: "AI 找的 bug 又修一波：mlock 竞态让 folio 解锁不掉，11 个里筛出 4 个"
    meta: "〔12-17 01:52 北京〕· [PATCH v2 0/4] mm: yet further AI fixes · Lorenzo Stoakes"
    points:
      - label: "定位"
        text: "mm 的 mlock/madvise 路径：per-CPU mlock 批处理存在竞态，folio 被 munlock 之后可能还挂着 mlock 状态；另有三个较低优先级问题（ZONE_DEVICE folio 白占 Mlocked 计数、等 uffd 时捏着已 zap 页、MADV_GUARD_INSTALL 遇致命信号不停手）。"
      - label: "做法"
        text: "AI 工具初筛出 11 个候选，人工过滤到 4 个成稿；v2 按 Andrew、Gregory、Sashiko 的意见修：二次 mlock 前先排空本地批、munlock 路径同样跳过 ZONE_DEVICE、直接 mlock 不再重复计数。补了 64 进程同时 mlock 同一 memfd 的基准，比不打补丁快约 2 倍。"
      - label: "效益"
        text: "作者明确说不急着进 7.4，全部瞄准 7.5 合并窗口；「AI 发现 + 人工锤炼」的流水线在这位 mm 维护者手里已是常态。"
    relevance: "AI 辅助找内核 bug 进入稳定产出期——这是本周第三条相关信号（xe 的 Sashiko 陪跑、mason 的 BLK_STS_AGAIN 修复）。"
    link: "https://lore.kernel.org/linux-mm/<20261216-some-more-ai-fixes-v2-0-547e9a8dd805@kernel.org>/"

  - type: divider
    label: "📰 sched"
    kind: section

  - type: highlight
    title: "16 字节的 task comm 不够用了：prctl 新增 PR_SET_EXT_NAME，扩到 64 字节"
    meta: "〔12-17 05:21 北京〕· [PATCH v10 0/9] sched: Add support for long task name · Igalia"
    points:
      - label: "定位"
        text: "task->comm（进程/线程名）只有 16 字节：几百线程的复杂程序在调试与 tracing 时名字互相截断；cmdline 虽长，却不受 pthread_setname_np() / prctl(PR_SET_NAME) 影响。"
      - label: "做法"
        text: "9 补丁：新增 PR_SET_EXT_NAME / PR_GET_EXT_NAME 支持 64 字节名；新增 copy_task_comm() 保证任何缓冲尺寸下都 NUL 结尾（strscpy 在 tracing 里有开销）；前 3 个补丁先给全内核缓冲区做防溢出准备，保守起见大多数路径仍按 TASK_COMM_LEN 截断，子系统后续逐个迁移；补 KUnit、prctl selftest、BPF selftest 适配。"
      - label: "效益"
        text: "tracing / 调试多线程程序时线程名终于装得下完整语义；老 ABI 行为不变。"
    relevance: "第十轮了——v10 说明接口形态基本收敛；以后 perf/ftrace 里读长名字就靠它。"
    link: "https://lore.kernel.org/linux-mm/<20261216-tonyk-long_name-v10-0-84c6c6e7172c@igalia.com>/"

  - type: divider
    label: "📰 media"
    kind: section

  - type: highlight
    title: "maxim-serdes 修两处：MAX9296A 状态寄存器偏移抄错，V4L2_FIELD_ANY 没在 set_fmt 里解析"
    meta: "〔12-16 12:04 北京〕· [PATCH v2 0/2] media: i2c: maxim-serdes: fix format and status handling · Vunny Sodhi / Khai Wen Ng"
    points:
      - label: "定位"
        text: "Maxim GMSL 串行器/解串器驱动：MAX9296A 的视频 pipe 状态寄存器偏移写错；MAX96714 的数据手册只有 video pipe Y（VPRBS 在 0x1FC），驱动按 0x21C 访问，修完回到 0x1FC——寄存器索引按硬件 pipe ID 对齐其它 per-pipe 寄存器。"
      - label: "做法"
        text: "2 补丁：修 max9296a.c 的偏移（v2 在 changelog 里补上公开数据手册的标题、文档号、章节与 Fixes 标签）；max_des.c / max_ser.c 里把 V4L2_FIELD_ANY 在 set_fmt 时解析成具体场格式。"
      - label: "效益"
        text: "MAX96714 的 pattern 生成器寄存器访问指到真实地址；用户态传 FIELD_ANY 不再被驱动含糊带过。"
    relevance: "做 GMSL 链路的直接对口——按数据手册逐位核寄存器偏移，是这类驱动 review 的基本功。"
    link: "https://lore.kernel.org/linux-media/<20261216020934.3000866-1-vunny.sodhi@intel.com>/"

  - type: highlight
    title: "Renesas RZ/G3L 的 CSI-2 + CRU 进主线：7 补丁，1080p 采集实测通过"
    meta: "〔12-16 19:42 北京〕· [PATCH 0/7] media: rzg2l-cru: Add support for RZ/G3L (CSI2, CRU) · Renesas"
    points:
      - label: "定位"
        text: "RZ/G3L SoC 的摄像头链路：CRU（Camera Receiving Unit）与 CSI-2 控制器。与 RZ/G2L 相比 D-PHY 时序不同、最大宽高更高、只支持 2 data lanes、没有 CSIDPHYSKW0 寄存器。"
      - label: "做法"
        text: "7 补丁按层铺开：时钟/复位 → CSI-2 新 compatible → CRU 用 RZ/G3E 的 fallback compatible → 结构体填洞 → 驱动改造为支持 G2L 家族通用化（SoC 私有 D-PHY 时序、CSIDPHYSKW0 按存在性写）→ G3L 支持本体 → SoC DTS。"
      - label: "效益"
        text: "本地板子开 CSI-2+CRU 跑 1080p 采集验证通过；rzg2l-cru 驱动正式覆盖 G3L。"
    relevance: "CSI-2 控制器驱动「同族多 SoC」的标准加法：时序表 + 寄存器存在性判断 + compatible 分层。"
    link: "https://lore.kernel.org/linux-media/<20261216-divo-ssgrlpcsrc-2954-cru-v1-0-c86c73762e16@renesas.com>/"

  - type: highlight
    title: "ov5693/ov8856 补上系统挂起/恢复 pm-ops：12-15 那条 runtime PM 线的姊妹篇"
    meta: "〔12-17 05:36 北京〕· [PATCH 0/5] media: ov5693/ov8856: Define system suspend and resume pm-ops · Johannes Goede"
    points:
      - label: "定位"
        text: "sensor 驱动的系统级电源管理：ov5693/ov8856 之前只定义了 runtime PM，系统 suspend/resume 路径没有明确的 ops。"
      - label: "做法"
        text: "5 补丁：ov5693 定义 suspend/resume pm-ops、stream stop 时改用 pm_runtime_put_autosuspend()；ov8856 同样补 ops；VCM 侧的 dw9714 顺带现代化 pm-ops 并定义 prepare op。同作者另一组 14 补丁把 media i2c 驱动的 driver.pm 改用 pm_ptr() 设置。"
      - label: "效益"
        text: "系统挂起时 sensor 与 VCM 的电源状态有明确归属，和 12-15 报道的「subdev runtime PM 收进 v4l2-core」同一条收编线。"
    relevance: "做 sensor 驱动时系统挂起这块常被漏掉——这组补丁是现成的对照模板。"
    link: "https://lore.kernel.org/linux-media/<20261216213611.417299-1-johannes.goede@oss.qualcomm.com>/"

  - type: divider
    label: "📰 DRM"
    kind: section

  - type: highlight
    title: "Rust 的 drm_bridge 抽象来了：生产/消费两侧都有，panel 系列被它取代"
    meta: "〔12-16 16:44 北京〕· [PATCH 0/7] rust: drm: add bridge abstractions · Albert Esteve (Red Hat)"
    points:
      - label: "定位"
        text: "Rust for Linux 的 DRM 绑定层：bridge 的消费者侧（把已注册 bridge 挂进 encoder 链、读 EDID、填 connector mode）与生产者侧（注册 bridge 驱动及回调）。"
      - label: "做法"
        text: "7 补丁：每个 panel 现在都内嵌 drm_bridge，drm_panel_bridge_add() 等已被标记 deprecated，所以之前单独做的 Rust panel 抽象系列整个放弃，需要 DT 句柄的 panel 驱动改用 bridge::Bridge::from_of_node()；struct device_node 从一开始就当不透明类型，不留裸指针逃生口；patch 6 用类型系统从 BridgeFuncs 的实现推导 drm_bridge->ops——没实现对应 hook 就宣称不了能力标志；KUnit 全绿。"
      - label: "效益"
        text: "Rust 写 DRM bridge 驱动（包括 panel 类）有了安全抽象；作者注明用了 LLM agent 做评审与测试辅助，主体代码手写。"
    relevance: "和 RK628 那类桥芯片、以及你关注的 DRM bridge 链路直接对口——Rust 侧的桥抽象成形，值得跟踪。"
    link: "https://lore.kernel.org/dri-devel/<20261216-drm_bridge_bindings-v1-0-6d6239c260c0@redhat.com>/"

  - type: highlight
    title: "framebuffer damage 迭代器：按 framebuffer 坐标更新显存，硬件快速平移不再靠整帧拷贝"
    meta: "〔12-17 00:04 北京〕· [PATCH 0/8] drm/damage: Add framebuffer damage iterators · Thomas Zimmermann"
    points:
      - label: "定位"
        text: "DRM damage helper：用户态给的 damage 矩形是 framebuffer 坐标，现有迭代器却按 plane 坐标处理——按 plane 裁剪后，framebuffer 里不可见部分不更新，只能靠暴力整帧拷贝补，硬件快速 panning 被堵死。"
      - label: "做法"
        text: "8 补丁：重排 drm_damage_helper 源码、矩形合并改用 drm_rect_enclose()、新增 framebuffer damage 迭代器；ast、bochs、cirrus-qemu、hibmc、mgag200 五个驱动切换到新迭代器；单测补了 framebuffer-damage 用例，各硬件实测通过。"
      - label: "效益"
        text: "这些显示驱动按 framebuffer + 完整 damage 更新显存，panning 走硬件快路径，不再整帧拷贝。"
    relevance: " damage 计算坐标系是显示驱动常见坑——「plane 坐标 vs framebuffer 坐标」这次在 helper 层根治。"
    link: "https://lore.kernel.org/dri-devel/<20261216160334.63561-1-tzimmermann@suse.de>/"

  - type: highlight
    title: "RK3568 的 NPU 走主线 rocket 加速器：RFC v7，13 补丁按子系统分叠"
    meta: "〔12-16 17:53 北京〕· [PATCH 00/13] RK3568 NPU support for the rocket accelerator (RFC v7) · midgy971"
    points:
      - label: "定位"
        text: "accel/rocket 驱动（瑞芯微 NPU 的主线加速器）：RK3568 的 NPU 是 RK3588 那颗的降配版——DMA 位宽更窄、核心数不同，32 位 SoC 上 GEM 页与 IOMMU 页表必须压在 4 GiB 以下。"
      - label: "做法"
        text: "13 补丁按 dt-bindings → dts → accel → iommu 分叠方便各维护者挑收：per-SoC rocket_soc_data 携带 DMA 位宽与核心数；reset 与 IOMMU detach 做了成串竞态修复（reset 持 runtime PM 引用防时钟被 autosuspend 关、create_bo 在 reset 挂起时返回 -EAGAIN、IOMMU domain 跨 job 保持 attached）；GFP_DMA32 按 ZONE_DMA32 存在性回退。"
      - label: "效益"
        text: "v7 处理完 Sashiko 对 v6 的评审；Rock 3B 的 NPU 离主线可用又近一轮。"
    relevance: "RK356x NPU 主线化的最新进展——和 RK3588 同族的 rocket 驱动，做瑞芯微平台 AI 加速的值得盯。"
    link: "https://lore.kernel.org/dri-devel/<20261216095343.2504526-1-midgy971@gmail.com>/"

  - type: divider
    label: "📰 net"
    kind: section

  - type: highlight
    title: "net/sched 立规矩：返回错误的控制面请求，一个都不许改活状态"
    meta: "〔12-16 21:33 北京〕· [PATCH net-next v3 0/8] net/sched: do not commit a change that fails · mojatatu"
    points:
      - label: "定位"
        text: "net/sched（tc 流量控制）的控制面：多条「改配置」路径在校验失败时已经把状态改了一半——qdisc 换 size table、删 class 时先解绑 filter、cls_fw 先发布头指针、fq/fq_pie/gred 先提交后校验、taprio 的 max-sdu 与 frame preemption 不随 schedule 原子生效。"
      - label: "做法"
        text: "8 补丁每补丁关一个已验证的违规点，统一对齐「失败即不动」不变量；每个补丁带未打补丁必挂、打上即过的 reproducer，fq/fq-pie/htb/fw 的变更路径还补了 tc-testing 用例。作者如实标注：size table + options 混合请求在 estimator 更新失败时仍报错成功，已知未关，单独跟踪。"
      - label: "效益"
        text: "tc 配置失败不再留下「半改」的设备与 qdisc 状态不一致；目标 net-next——这些路径从写出来那天起就是错的，但稳定版不该为此改控制面语义。"
    relevance: "「先校验后提交」是控制面设计的基本功——这组补丁可当反向教材逐条对照。"
    link: "https://lore.kernel.org/netdev/<SER-FAOP.v3.r0.20261216075206@mojatatu.com>/"

  - type: highlight
    title: "kTLS 消费者不再被 KeyUpdate 卡死：握手记录由内核 handler 接管"
    meta: "〔12-16 21:23 北京〕· [PATCH RFC net-next v2 0/4] tls, handshake: TLS 1.3 KeyUpdate for kernel TLS consumers · Martin Belanger (Dell)"
    points:
      - label: "定位"
        text: "kTLS（内核 TLS offload）的软件加密路径：经 net/handshake 完成握手后 socket 归内核消费者（如 NVMe/TLS、NFS over TLS）；此时对端发来 TLS 1.3 KeyUpdate，没有用户态来读记录、装新密钥，连接直接停摆。"
      - label: "做法"
        text: "4 补丁新增 tls_handshake_ops：handler 用 tls_set_handshake_ops() 挂上后，每个入站握手记录交给它——它来提供要发的 KeyUpdate、推导下一组密钥，kTLS 在自己的锁内按记录流正确位置发送并装钥；被 handler 吃掉的记录不到读者、但计入空记录限额防对端刷记录；挂 handler 期间 TLS_TX/TLS_RX ioctl 返回 -EBUSY。仅支持双向软加密的 TLS 1.3 socket。"
      - label: "效益"
        text: "内核 TLS 消费者支持 TLS 1.3 的密钥轮换，长连接不再因 KeyUpdate 中断。"
    relevance: "kTLS 在内核存储/互联场景的实用性补齐一块——做 NVMe over TLS 的人会直接受益。"
    link: "https://lore.kernel.org/netdev/<20261216-keyupdate-handshake-rfc-v2-0-02e4ea588eca@gmail.com>/"

  - type: divider
    label: "📰 fs"
    kind: section

  - type: highlight
    title: "statx 新增 STATX_PROJID：目录树按项目统计用量，不用再每文件多一次 ioctl"
    meta: "〔12-16 18:52 北京〕· [PATCH 0/5] statx: add STATX_PROJID to return project ID · Andreas Dilger"
    points:
      - label: "定位"
        text: "VFS 的 statx() 接口：ext4/f2fs/xfs 每个 inode 都有 project ID（项目配额用），但读取只能走 FS_IOC_FSGETXATTR 或 file_getattr()——按项目扫树统计用量、备份恢复 project ID 的工具每文件要多一次系统调用。"
      - label: "做法"
        text: "5 补丁：statx 新增 STATX_PROJID 与 stx_projid（放进未用的 __spare2 槽位）、STATX_ATTR_PROJINHERIT 对齐 FS_PROJINHERIT_FL；ext4/xfs/f2fs 接线，overlayfs 透传 real inode 的值；project ID 按初始用户命名空间回报（与既有接口一致），ext4/f2fs 只在开 project 特性时置位，xfs 总有；像 stx_btime 一样只在请求时才填。"
      - label: "效益"
        text: "配额统计与备份工具一次 statx 拿全；配套还有 2 补丁的测试系列。"
    relevance: "VFS 小步扩接口的标准姿势：__spare 槽位、命名空间语义、按需填充，评审点都在 changelog 里写明了。"
    link: "https://lore.kernel.org/linux-fsdevel/<20261216105146.1375614-1-adilger@dilger.ca>/"

  - type: highlight
    title: "F_SETDELEG 的「拆了立刻重拿」把 unlink 挂死：nfsd 的 delegation 过滤器搬进 fs/locks.c"
    meta: "〔12-16 23:07 北京〕· [PATCH v6 00/10] filelock: share nfsd's delegation recall filter · Denny Lin"
    points:
      - label: "定位"
        text: "文件锁层的 delegation（委派锁）：文件属主可以在 delegation 被召回（recall）的瞬间删掉又立刻重设——新 delegation 从未被打破，__break_lease() 就一直等，unlink()/rename()/chmod()/chown() 全被挂住。nfsd 早有一个「最近召回」bloom filter 防这招，但它是 nfsd 私有。"
      - label: "做法"
        text: "10 补丁：把过滤器挪到 fs/locks.c，nfsd 与 F_SETDELEG 共用，每个 superblock 一对；被打破的 delegation 移除时记 key，key 在过滤器里就拒发新 delegation；v6 把 key 改成 exportfs_encode_fid() 的文件句柄哈希（拿不到句柄时退回 inode 号 + i_generation），btrfs 快照里的文件不再共享 key；计算挪到允许睡眠处、哈希缓存在 nfs4_file 与新 fl_deleg_hash 字段。"
      - label: "效益"
        text: "本地 F_SETDELEG 与 nfsd 一样免疫「召回-重设」死锁；F_SETDELEG 现在会在 30–60 秒窗口内返回 -EAGAIN。"
    relevance: "锁协议的状态机漏洞修复范本——过滤器共享、key 的命名空间、睡眠约束，每个评审点都是坑。"
    link: "https://lore.kernel.org/linux-fsdevel/<20261216150730.96063-1-dennylin0707@gmail.com>/"

  - type: divider
    label: "📰 PCI"
    kind: section

  - type: highlight
    title: "root port 复位后热插拔全乱：拔卡不消失、再插检测不到、NVMe 掉到 2.5 GT/s"
    meta: "〔12-16 19:59 北京〕· [PATCH 0/4] PCI: Better handle hotplug after root port reset · Paul Cercueil (Bootlin)"
    points:
      - label: "定位"
        text: "PCI 热插拔（pciehp）：Marvell CN10K 的 root port 驱动在拔卡时会触发硬件复位，config space 短暂失联——热插拔代码显然没按「控制器会失联」设计：link-down 事件处理失败，拔掉的卡还挂在枚举里。"
      - label: "做法"
        text: "4 补丁顺着他实际踩坑的链条修：让 pciehp 在控制器失联时也能处理 link-down；slot 复位后重新使能热插拔（否则后续插拔检测不到）；修 pcie_failed_link_retrain() 后 LnkCtl2 与 cur_bus_speed 缓存不一致；检测不到卡时直接放弃 failed-link retrain——最后一发治好了他 NVMe 重训后只跑 2.5 GT/s（原 16 GT/s）。"
      - label: "效益"
        text: "拔插后链路速率恢复如初；pciehp 对「会复位的 root port」这一类硬件更健壮。"
    relevance: "嵌入式 PCIe 热插拔的真实踩坑链——四个补丁按「用户视角症状」排序，读起来像侦探小说。"
    link: "https://lore.kernel.org/linux-pci/<20261216115906.103709-1-paul.cercueil@bootlin.com>/"

  - type: divider
    label: "📰 block"
    kind: section

  - type: highlight
    title: "virtio-blk 的设备 ID 要长大了：20 字节无意义字符串，换成结构化扩展标识"
    meta: "〔12-17 06:00 北京〕· [RFC PATCH 0/3] virtio-blk: Support extended device identifiers · Kevin Wolf (Red Hat)"
    points:
      - label: "定位"
        text: "virtio-blk 的 VIRTIO_BLK_T_GET_ID：现在只返回最长 20 字节的任意 ASCII，没有语义。VM 从别的设备类型迁移时想保留原来的（可能更长的）标识以便认盘，20 字节放不下；想用 WWID 标识盘时也没有结构与语义。"
      - label: "做法"
        text: "3 补丁 RFC 配合新的 VIRTIO_BLK_F_EXT_GET_ID 特性位：scsi_name 设备标识支持 WWID；规范修改提案（v2）已发 virtio-comment，Linux 与 QEMU 的原型实现都已就位。"
      - label: "效益"
        text: "存量 VM 换设备类型可以带着旧身份走；运维按 WWID 认盘成为可能。"
    relevance: "virtio 存储面少见的「标识体系」升级——规范先行、双端原型同发，是 virtio 提案的标准打法。"
    link: "https://lore.kernel.org/linux-block/<20261216220002.165095-1-kwolf@redhat.com>/"

  - type: highlight
    title: "loop/zloop/ublk 不许再乱抛 BLK_STS_AGAIN：XFS 数据损坏的幕后黑手"
    meta: "〔12-17 04:49 北京〕· [PATCH v2 0/3] loop, zloop, ublk: don't return BLK_STS_AGAIN · mason"
    points:
      - label: "定位"
        text: "块层错误语义：BLK_STS_AGAIN 只在 REQ_NOWAIT 下合法；loop/ublk 没带 REQ_NOWAIT 也返回它，XFS 对 direct write 重试时撞上这个「假 -EAGAIN」就会写坏数据。"
      - label: "做法"
        text: "v1 在 blk-mq 层拦，Christoph 指出该修源头；v2 三补丁分别修 loop（删掉 errno_to_blk_status()，除 EOPNOTSUPP/EINVAL 外一律 EIO）、zloop、ublk——三者都不透传 REQ_NOWAIT，所以 -EAGAIN 彻底变 -EIO。作者注明这是 AI 生成的修复， Christoph 还点了两个相关坑（GUP 对被 kill 任务的 -EAGAIN、XFS 对 -EAGAIN 的重载），另行单独发。"
      - label: "效益"
        text: "「不带 NOWAIT 的 AGAIN」这一类数据损坏源头被清掉；块层错误码契约更硬。"
    relevance: "今天的第三条 AI 信号：AI 写修复、维护者定方向——「谁决定在哪修」仍然是人的活。"
    link: "https://lore.kernel.org/linux-block/<20261216185153.1409-1-mason@kernel.org>/"

  - type: divider
    label: "📰 LSM"
    kind: section

  - type: highlight
    title: "TPMKey v3 再到 37 补丁：内核自己回放 policy 命令，替草案「找歧义」"
    meta: "〔12-17 05:01 北京〕· [PATCH v3 00/37] KEYS: trusted: Embedded TPMKey policy · Jarkko Sakkinen"
    points:
      - label: "定位"
        text: "trusted keys 的 PCR-bound 解锁：现在 initramfs 自己建 TPM policy session 再把 handle 传给内核；这组让 initramfs 直接加载 TPMKey 文件（封好的磁盘密钥 + policy 命令序列），内核比对 policy digest 与对象 public area 的 authPolicy，在自己的 session 里重放命令。"
      - label: "做法"
        text: "37 补丁覆盖 hierarchy parents、四种哈希算法、固定与签名策略；作者刻意实现草案的大子集，目的是让不同实现互算互验——PolicyPCR 的线序与 digest 顺序不一致（选了与 ibmtss tsspolicymaker 一致的 policy hash 序，同时兼容 tpm2sh 1.2.7 的线编码），PolicyCounterTimer 的字段哈希顺序也按 ibmtss 对齐。"
      - label: "效益"
        text: "两天内从 v2 迭代到 v3；每多一个独立实现互算，TPMKey 草案的歧义就少一处——作者的目标本来就是推着草案定稿。"
    relevance: "dm-crypt + TPM 全盘加密解锁链路的标准化进程——做安全启动/加密存储的可以开始按草案格式验证互操作。"
    link: "https://lore.kernel.org/linux-security-module/<20261216210111.2704474-1-jarkko@kernel.org>/"

  - type: divider
    label: "📰 arch"
    kind: section

  - type: highlight
    title: "用户态栈回溯不用帧指针：Minimal DWARF CFI 进内核，四架构覆盖"
    meta: "〔12-16 13:32 北京〕· [RFC PATCH v5 00/16] unwind_user: Minimal DWARF CFI user-space unwinding · Ian Rogers (Google)"
    points:
      - label: "定位"
        text: "perf 的延迟调用链（PERF_RECORD_CALLCHAIN_DEFERRED）做用户态回溯：今天要么靠帧指针（-fomit-frame-pointer 编译的二进制直接瞎），要么靠各架构私有启发式；s390 上帧指针与 back-chain 都不可靠。"
      - label: "做法"
        text: "16 补丁 RFC v5：直接复用二进制自带的 PT_GNU_EH_FRAME（.eh_frame_hdr/.eh_frame）做 Minimal DWARF CFI 回溯，不引入 .sframe 重复段、不要求新编译器/汇编器/链接器支持；覆盖 x86-64 与 IA-32 兼容、ARM64 与 AArch32 兼容、RV64 与 RV32 兼容、s390x；v4 合入了 Jens Remus 的 s390 RFC v1（保持署名），加了可覆写的 PLT stub 恢复钩子（ld.lld 会省 .plt 的 FDE），修了 RO/RX 段共享 vm_pgoff=0 时的 load_bias 计算；v5 处理 v4 评审。"
      - label: "效益"
        text: "未修改的发行版二进制也能可靠回溯用户态调用链；s390 第一次有可靠的内核侧用户态 unwind。"
    relevance: "性能分析基础设施的深水区改动——以后 perf 里看用户态火焰图不再挑编译选项。"
    link: "https://lore.kernel.org/linux-arch/<20261216053228.145757-1-irogers@google.com>/"

  - type: more
    title: "更多动态"
    items:
      - link: "https://lore.kernel.org/dri-devel/<20261216-b4-r000-switch-v3-0-613f7bf5ec08@nvidia.com>/"
        text: "nova-core 切换到 r000 GSP 固件 v3（18 补丁，NVIDIA Rust 驱动）"
        time: "12-16 10:29"
      - link: "https://lore.kernel.org/dri-devel/<20261215-submit-clk-parent-abort-v1-v4-0-fbef37de800e@gmail.com>/"
        text: "clk 框架：父时钟切换被否决时发 abort 通知 v4（20 补丁）"
        time: "12-16 09:12"
      - link: "https://lore.kernel.org/linux-mm/<cover.1797062402.git.graf@amazon.com>/"
        text: "nitro_enclaves 支持 Nitro Sandboxes v2（40 补丁，AWS）"
        time: "12-16 17:55"
      - link: "https://lore.kernel.org/linux-media/<20261216053807.127524-1-aneesh.kumar@kernel.org>/"
        text: "机密计算：host 共享内存的 shared-granule 分配器 v12（37 补丁）"
        time: "12-16 13:38"
      - link: "https://lore.kernel.org/lkml/<20261216210357.1287996-1-namhyung@kernel.org>/"
        text: "perf dso 按二进制类型建懒符号缓存 v7（29 补丁）"
        time: "12-17 05:03"
      - link: "https://lore.kernel.org/lkml/<cover.1797453367.git.metze@samba.org>/"
        text: "smb client 重连与 umount 期间不再睡眠 v9（24 补丁）"
        time: "12-17 04:40"
      - link: "https://lore.kernel.org/lkml/<20261216205237.499403-1-ppwaskie@kernel.org>/"
        text: "CXL Type-2 provider region 显式释放 RFC（6 补丁）"
        time: "12-17 04:52"
      - link: "https://lore.kernel.org/lkml/<20261216-tracepoint-batch-v3-0-ec68132b0a41@gmail.com>/"
        text: "tracepoint 批量多事件更新 v3：static_call 与 tracing 联动（6 补丁）"
        time: "12-17 04:19"

  - type: more
    title: "更多动态（续）"
    items:
      - link: "https://lore.kernel.org/linux-mm/<20261216084713.3037720-1-liuxiang.277@bytedance.com>/"
        text: "MGLRU 修 min_ttl_ms 下的过早 OOM v3"
        time: "12-16 16:47"
      - link: "https://lore.kernel.org/linux-mm/<20261216-fix-dup-mmap-pgoff-v1-1-3d7c14aa1340@kernel.org>/"
        text: "fork 时重置 MADV_WIPEONFORK VMA 的页偏移"
        time: "12-17 00:27"
      - link: "https://lore.kernel.org/linux-mm/<20261216034126.786115-1-jp.kobryn@linux.dev>/"
        text: "uprobes：mmap_lock 忙时不再拖住 fork() v2（bpf-next）"
        time: "12-16 11:41"
      - link: "https://lore.kernel.org/linux-security-module/<20261216105019.981823-1-ssrish@linux.ibm.com>/"
        text: "PKWM 扩展到用户态创建的 wrapping key v8（9 补丁）"
        time: "12-16 18:50"
      - link: "https://lore.kernel.org/linux-pci/<20261216-sg2042-pisces-v1-0-f0466c2bda53@iscas.ac.cn>/"
        text: "riscv 双路 Sophgo SG2042 与 Pisces 板支持（12 补丁）"
        time: "12-16 20:49"
      - link: "https://lore.kernel.org/netdev/<20261216-patches_v2_external-v5-0-94be9c41fec7@amd.com>/"
        text: "Xilinx TSN Endpoint 以太网 MAC 驱动 v5（8 补丁）"
        time: "12-17 02:03"
      - link: "https://lore.kernel.org/netdev/<20261216102331.1525250-1-stani@google.com>/"
        text: "idpf 加 PSP offload 支持（上篇，14 补丁）"
        time: "12-16 18:23"
      - link: "https://lore.kernel.org/dri-devel/<20261216084621.861491-1-wenst@chromium.org>/"
        text: "drm/exynos 修隔行 VP 扫描输出校验 v2"
        time: "12-16 16:46"

  - type: divider
    label: "📌 机制雷达：8 条跨域大改动"
    kind: primary
  - type: toc
    items:
      - label: "OFD seals"
        text: "struct file 加 memfd 式封条，8 种能力按需收回 · <a href=\"https://lore.kernel.org/netdev/<20261216-b4-ofd-seals-v2-0-96cfcda62dbf@bacik.io>/\">原文</a>"
      - label: "xe/TTM 前台免 reclaim"
        text: "高阶页回收离开用户路径，BO 后台 defrag · <a href=\"https://lore.kernel.org/dri-devel/<20261216054429.1443990-1-matthew.brost@intel.com>/\">原文</a>"
      - label: "PG_folio 新语义"
        text: "显式标记 rmappable folio，rmap 只管该管的页 · <a href=\"https://lore.kernel.org/dri-devel/<20261216-add_pg_folio-v1-0-ee31b3b253a3@nvidia.com>/\">原文</a>"
      - label: "Rust drm_bridge"
        text: "生产/消费双侧桥抽象，panel 系列被取代 · <a href=\"https://lore.kernel.org/dri-devel/<20261216-drm_bridge_bindings-v1-0-6d6239c260c0@redhat.com>/\">原文</a>"
      - label: "net/sched 失败不提交"
        text: "8 补丁对齐「报错即不动」不变量，附 reproducer · <a href=\"https://lore.kernel.org/netdev/<SER-FAOP.v3.r0.20261216075206@mojatatu.com>/\">原文</a>"
      - label: "statx PROJID"
        text: "一次 statx 拿到 project ID，配额/备份工具少一轮 syscall · <a href=\"https://lore.kernel.org/linux-fsdevel/<20261216105146.1375614-1-adilger@dilger.ca>/\">原文</a>"
      - label: "TPMKey 内核回放"
        text: "initramfs 直接加载 TPMKey 文件，内核自建 session 重放 policy · <a href=\"https://lore.kernel.org/linux-security-module/<20261216210111.2704474-1-jarkko@kernel.org>/\">原文</a>"
      - label: "DWARF CFI 用户态回溯"
        text: "复用 .eh_frame 做无帧指针 unwind，x86/arm64/riscv/s390 · <a href=\"https://lore.kernel.org/linux-arch/<20261216053228.145757-1-irogers@google.com>/\">原文</a>"

  - type: divider
    label: "📖 本期概念速查"
    kind: primary
  - type: toc
    items:
      - label: "open file description"
        text: "open() 创建的内核对象（struct file），dup/ fork 共享它；OFD 系列的锁与 seal 都挂在它而非进程上。"
      - label: "memfd seals"
        text: "memfd 的「封条」机制：F_ADD_SEALS 后对应操作永久被拒；OFD seals 把这个思路推广到所有打开的文件。"
      - label: "dma-resv"
        text: "GPU 缓冲的预留锁（reservation object）：BO 操作的串行点，持锁久会拖住显示翻页。"
      - label: "BO / TTM"
        text: "buffer object（显存缓冲）与内核的显存管理器 TTM（Translation Table Maps）；xe 是 Intel 的新 GPU 驱动。"
      - label: "high-order allocation"
        text: "一次申请 2^n 个连续物理页；阶越高 TLB 越省，但内存紧张时要 direct reclaim/compaction 才凑得齐。"
      - label: "PG_folio / rmap"
        text: "PG_folio 页标志新含义：标记「可被反向映射的 folio」；rmap 是从物理页找回映射者的机制，回收/迁移都靠它。"
      - label: "drm_bridge"
        text: "DRM 里显示链路的一环（如 HDMI 桥、MIPI 桥）：encoder → bridge → connector；panel 现在统一内嵌 bridge。"
      - label: "task comm"
        text: "task_struct 的名字字段，原长 16 字节；prctl(PR_SET_NAME) 与 pthread_setname_np() 都写它。"
      - label: "STATX_PROJID"
        text: "statx() 新请求位：返回 inode 的 project ID（项目配额/计费用），免去每文件一次 FS_IOC_FSGETXATTR。"
      - label: "TPMKey / policy digest"
        text: "把「密钥 + 解锁策略命令」封在一个文件里的格式；内核按 policy digest 校验后自建会话重放命令解锁。"
      - label: "DWARF CFI / .eh_frame"
        text: "编译器为异常处理生成的调用帧信息；这回来了个「借花献佛」——内核拿它做无帧指针的用户态栈回溯。"
      - label: "KeyUpdate"
        text: "TLS 1.3 的密钥轮换消息；内核态 TLS 消费者没人读握手记录会卡死，新的 handler 机制接管它。"

  - type: closing
    tagline: "如果对你有用，点个赞，或转给需要的朋友。"
    source: "数据来源：lore.kernel.org（全内核 13 列表）· 北京时间"
---
