---
title: "Intel 显示栈要独立成 intel-display.ko；OOM 杀谁，交给 BPF 决定"
date: "2026-12-10"
desc: "intel-display.ko v2 九连发；BPF OOM v5 带内置 oomd 策略；SO_LINGER 卡 delayed_fput 修复。"
column: "daily"
tags: ["DRM", "mm", "media", "net", "fs", "Rust", "virtio", "sched"]
blocks:
  - type: hook
    text: >-
      今天两条主线：<strong>i915 与 xe 共用的显示代码要从两个大模块里摘出来，编成独立的 intel-display.ko</strong>；
      <strong>OOM 该杀谁，内核打算把决定权交给 BPF 程序</strong>——用户态 oomd 恰恰在最需要它的时候被内存回收卡死。
      另外，Rockchip rkcif 修了两个 RK3568 上能直接撞到的 MIPI 采集问题。

  - type: image
    src: "http://kernelplayer.oss-cn-beijing.aliyuncs.com/kernel-blog/2026-12-10/cover.png"
    alt: "封面 · 12月10日 · Intel 显示栈独立成模块与 BPF 接管 OOM"

  - type: divider
    label: "📊 板块活跃度"
    kind: section
  - type: image
    src: "http://kernelplayer.oss-cn-beijing.aliyuncs.com/kernel-blog/2026-12-10/board-heat.png"
    alt: "板块活跃度条形图 · 12-10 近 24h"
  - type: paragraph
    text: >-
      近 24h 各板块真实计数：net 893 · mm 504 · DRM 351 · fs 180 · media 150 · PCI 137 ·
      block 100 · Rust 87 · LSM 82 · rt 51 · arch 36 · virtio 1（合计 2572；数据截至 12-10 06:23 北京）。
      net 从 722 涨到 893，独占约三分之一；block 46→100、Rust 63→87、rt 32→51 温和上涨。
      DRM 472→351、arch 103→36、fs 242→180、PCI 183→137 回落，昨天的跨列表大系列投递退潮；
      media 189→150 但含金量不低——下面有两条能直接落到板子上的修复。

  - type: divider
    label: "🎬 今日导读"
    kind: primary
  - type: toc
    items:
      - label: 头条
        text: intel-display.ko——i915/xe 的共享显示代码成为独立模块
      - label: 头条
        text: BPF OOM v5——OOM 决策下沉到可编程 struct_ops
      - label: DRM
        text: panthor 的 Mali v15 虚拟化 v3；gpu_type 走进 DRM core
      - label: media
        text: RK3568 rkcif 的 MIPI 死锁与 RAW8 行宽修复；V4L2 fdinfo v7
      - label: mm
        text: MGLRU min_ttl 假 OOM 修复；zswap 写回不再误杀空闲 cgroup
      - label: net
        text: SO_LINGER 借 delayed_fput 卡死全系统的 DoS
      - label: fs / Rust
        text: io_uring 拿到 copy_file_range；Ownable 走到 v23
      - label: virtio / rt
        text: VIRTIO 1.4 的 Lean 4 可执行规范；rtmutex PI 四修
      - label: 机制
        text: exec_update_lock v3 二十六连发；cgroup 任务遍历不再漏任务

  - type: divider
    label: "💡 今日头条"
    kind: primary
  - type: headline
    title: "i915 和 xe 共用的显示代码，要从两个大模块里摘出来编成 intel-display.ko"
    meta: "〔12-09 19:19 北京〕· [PATCH 0/9] drm/intel: add intel-display.ko kernel module (v2)"
    points:
      - label: 现状
        text: >-
          i915 与 xe 两个 Intel GPU 驱动共用同一套显示代码（drivers/gpu/drm/i915/display），
          xe 侧通过 compat 头文件在编译期复用；这份代码被各自编进 i915.ko 与 xe.ko 两个大模块，
          显示部分的 Kconfig 符号散落在两个驱动的配置树里。
      - label: 痛点
        text: >-
          同一份代码服务两个驱动，边界靠 ifdef I915 和兼容层维系；任何显示改动都要在两个驱动语境里审。
          编译上它被重复编进两个模块，依赖关系层层 select，谁也说不清显示栈到底需要什么。
      - label: 方案
        text: >-
          v2 九连发：显示代码留在 i915/display 目录，但独立成 intel-display.ko；新增 Kconfig.transitional
          承接过渡期的配置符号；新增共享寄存器定义文件；TRACE_SYSTEM 改用 intel_display、删掉 ifdef I915；
          xe 侧移除最后的 compat i915 头与 display kunit 测试。72 个文件，+384/−871。
      - label: 为什么
        text: >-
          与其继续在两个驱动里各维护一份「共享」代码，不如承认它本来就是一个独立组件——一个模块、两个消费者。
          过渡 Kconfig 符号让存量配置拆分后不立刻全炸，把清理压力留给后续。
      - label: 效益
        text: >-
          i915.ko 与 xe.ko 各自瘦身（Makefile 分别减 165、141 行）；显示栈成为一等模块，
          重复编译与 ifdef 消失，显示改动只需要在一处评审。
      - label: 下一步
        text: >-
          v2 才开始评审——作者原话是上一轮基本没收到评审、细节仍在变动。Kconfig 的 select/depends
          大扫除明确留到后续系列。
    verdict: >-
      显示代码「共享但寄居在 i915 里」的状态持续多年，这一步是把寄居改成独立门户——评审会很长，但方向没有第二条路。
    link: "https://lore.kernel.org/dri-devel/<cover.1796814624.git.jani.nikula@intel.com>/"

  - type: headline
    title: "OOM 该杀谁，交给 BPF 程序决定——内核保留一个不会卡死的兜底"
    meta: "〔12-10 02:33 北京〕· [PATCH bpf-next v5 00/13] mm: BPF OOM"
    points:
      - label: 现状
        text: >-
          内核 OOM killer 是保守设计：reclaim 失败才动手，而且它只认识进程、不认识 workload。
          生产环境普遍用用户态 OOM daemon（systemd-oomd、Meta 的 oomd、Android 的 lmkd）来补这个缺口。
      - label: 痛点
        text: >-
          用户态 daemon 恰恰在最需要它的时候卡住。系列引用了 Meta 的现场结论：oomd 会卡在内存回收的
          syscall 里，卡在 cgroup_mutex、kernfs_rwsem 这些全局锁上——「It gets stuck exactly when it is needed」。
      - label: 方案
        text: >-
          v5 十三连发：新增 CGROUP_OOM_OPS struct_ops（struct bpf_oom_ops），OOM 时由 BPF 程序选受害者、
          调 bpf_oom_kill_process() kfunc 下手；附带一套 systemd-oomd 风格的内置策略（lskel 编进内核，
          默认禁用，可用 bpf_preload_oomd.enabled=1 或 sysfs 打开），用户加载的策略始终可以覆盖它。
      - label: 为什么
        text: >-
          策略下沉到 BPF：程序驻留内核，不受内存回收与全局锁拖累。不在内核里继续堆启发式——
          受害者选择高度依赖 workload、NUMA 拓扑与 cgroup 布局，没有 one-size-fits-all；内核 OOM killer 原样保留作为可靠兜底。
      - label: 效益
        text: >-
          reactive OOM 有了可编程、不会被卡死的决策路径；不装 clang、没有内核源码的目标机也能直接用内置策略，
          selftest 含 oom / oomd / verifier 负向三类。
      - label: 下一步
        text: >-
          proactive 部分（bpf_mem_cgroup_raise_max、PSI tracepoint、空闲内存阈值策略）已拆到后续系列；
          本系列只覆盖 struct_ops 基础与 reactive 策略，v5 评审中。
    verdict: >-
      用户态 OOM daemon 是行业对内核 OOM 判断力的长期不信任票；把策略搬进 BPF，是给这张票找一个不卡死的兑现方式。
    link: "https://lore.kernel.org/linux-mm/<20261209183232.2129429-1-bgardon@google.com>/"

  - type: divider
    label: "📰 DRM"
    kind: section
  - type: highlight
    title: "Mali v15 的 GPU 虚拟化走向主线：访问窗口先申请、挂起时让出"
    meta: "〔12-10 00:16〕· [PATCH v3 00/17] drm/panthor: Add virtualization support for Mali v15 GPUs"
    points:
      - label: 定位
        text: >-
          panthor（Arm Mali GPU 驱动）的虚拟化层。Mali v15 硬件提供 AM 系统与访问窗口（access window）机制，
          允许多个 VM 分时共享 GPU——此前这类支持主要停留在厂商树。
      - label: 做法
        text: >-
          17 个补丁：AM_SYSTEM 平台驱动、分区控制、资源组、仲裁调度器；Panthor 恢复 GPU 前先申请授权窗口，
          挂起时让出；电源管理穿过访问窗口，DT 绑定描述分区分配与访问窗口掩码。
      - label: 效益或下一步
        text: >-
          硬件辅助的半虚拟化 GPU 支持推进评审；v3 已从原 Mali v15 大系列拆出，rebase 到合入 drm-misc-next 的硬件支持上。
    relevance: >-
      车机、云游戏、多 VM 场景都要 GPU 虚拟化——这是 Mali 生态里绕不开的一块。
    link: "https://lore.kernel.org/dri-devel/<20261209161518.3540772-1-karunika.choo@arm.com>/"

  - type: highlight
    title: "独显还是核显：DRM 核心长出通用的 gpu_type 属性"
    meta: "〔12-10 04:46〕· [PATCH v2 0/6] drm: add a generic gpu_type sysfs attribute"
    points:
      - label: 定位
        text: >-
          DRM core 的 sysfs 层。用户态一直没有通用办法判断一块 DRM 设备是独显还是核显，各家靠驱动私有属性。
      - label: 做法
        text: >-
          在 card/render 节点加 gpu_type 文件，读「integrated」或「discrete」；amdgpu、i915、xe、radeon、
          nouveau 六个驱动上报，驱动不设置就不出现该文件。
      - label: 效益或下一步
        text: >-
          电源管理、渲染调度类工具得到统一判据；v2 把 amdgpu 的私有 apu 属性推广成了 DRM core 的标准项。
    relevance: >-
      用户态调度器的输入信号又多一个标准项，功耗策略不再需要按厂商特判。
    link: "https://lore.kernel.org/dri-devel/<20261209-amd-staging-drm-next-v2-0-8d301401c16b@amd.com>/"

  - type: divider
    label: "📰 media"
    kind: section
  - type: highlight
    title: "RK3568 的两个真实采集 bug：MIPI 停流死锁，和 YUV422 每行截掉右半边"
    meta: "〔12-09 15:52〕· [PATCH 0/2] media: rockchip: rkcif: fix MIPI stream stop deadlock and RAW8 16-bit width"
    points:
      - label: 定位
        text: >-
          Rockchip rkcif（MIPI CSI-2 采集）驱动。作者在 RK3568 + dw-mipi-csi2rx + ADV7280-M 上采 UYVY 时同时踩到两个问题。
      - label: 做法
        text: >-
          一是 rkcif_mipi_stop_streaming() 被硬中断处理函数直接调用，却在里面拿 subdev 的 mutex——
          删掉多余的 lock_and_get_active_state()，停流不再死锁；二是 packed YUV422 借 RAW8 模式传输时，
          VICAP 按字节计行宽而 crop 宽度按像素下发，右半行被截掉——按 depth/8 缩放宽度。
      - label: 效益或下一步
        text: >-
          RK3568 上 720x576p50 UYVY 实测通过；整个系列 +4/−6 行。
    relevance: >-
      Rockchip + MIPI 采集链路的真实坑：中断上下文里拿 mutex、RAW8 行宽按字节算——做 camera 驱动的迟早撞上一个。
    link: "https://lore.kernel.org/linux-media/<20261209075211.77450-1-minimumlaw@rambler.ru>/"

  - type: highlight
    title: "V4L2 fdinfo 走到 v7：计数器按需分配，核心统一打印身份键"
    meta: "〔12-10 00:50〕· [PATCH v7 0/6] media: Add fdinfo support for v4l2 drivers"
    points:
      - label: 定位
        text: >-
          v4l2 核心与 mem2mem 驱动（Hantro、rkvdec）的可观测性接口——用 fdinfo 快照替代「追 ftrace 事件」。
      - label: 做法
        text: >-
          v7 把每核计数器改为按需分配：v4l2_fh_metrics_init() 成功才分配、v4l2_fh_exit() 释放；
          核心统一打印 v4l2-driver/driver-type/client-id 三个必备键，driver-type 缺省「unknown」；
          rkvdec 补 open 错误路径清理。
      - label: 效益或下一步
        text: >-
          v4l2top 这类工具能按 fd 读硬件占用与主频，fork/dup 后靠 client-id 不会重复计数。
    relevance: >-
      昨天 v6、今天 v7——「相机与编解码像 GPU 一样可观测」这件事在稳步推进。
    link: "https://lore.kernel.org/linux-media/<20261209-v4l2-add-fdinfo-v7-0-ae4a290985b7@collabora.com>/"

  - type: more
    title: "更多动态"
    items:
      - link: "https://lore.kernel.org/linux-media/<ea248c7f553dbe01406f6cec77e15190d4b92bc1.camel@collabora.com>/"
        text: "media：ARM Mali-V76 解码器 27 补丁 v2 继续讨论"
        time: "12-10 06:01"
      - link: "https://lore.kernel.org/linux-media/<axkeLWBcYtgGu9Vb@valkosipuli.retiisi.eu>/"
        text: "media：[GIT PULL FOR 7.4] IPU6 修复赶上 rc 窗口"
        time: "12-09 17:24"
      - link: "https://lore.kernel.org/linux-media/<CAM738iDi-TAMbeckByvC1PfNG3p1FxjM7FTHqC36Sg5vyqW-RQ@mail.gmail.com>/"
        text: "media：BUG 报告——Dell 7340 上 ov02c10 经 IVSC 不出帧"
        time: "12-10 04:00"
      - link: "https://lore.kernel.org/linux-media/<20261209-upstream-it6625-link-freq-fix-v1-0-01d5e1313154@ite.com.tw>/"
        text: "media：it6625 HDMI 桥修链路速率、CEC 与 HPD 处理，5 连发"
        time: "12-09 13:10"

  - type: divider
    label: "📰 mm"
    kind: section
  - type: highlight
    title: "MGLRU 的 min_ttl 保护会误报 OOM：可回收量算错了对象"
    meta: "〔12-09 22:32〕· [PATCH 0/3] mm/mglru: fix premature OOM under min_ttl_ms"
    points:
      - label: 定位
        text: >-
          MGLRU 的 aging 路径 lru_gen_age_node()。min_ttl_ms 保护年轻页时，OOM 判定看的是单个 memcg 的
          lruvec_is_sizable()，且 boosted reclaim 期间也会照跑。
      - label: 做法
        text: >-
          3 个补丁：boosted reclaim（不允许写回或 unmap）时跳过 aging，与 shrink_node 对齐；
          min_ttl 的 OOM 判定改为跨 memcg 汇总可回收 folio、低于 MIN_LRU_BATCH 才动手；
          删掉冗余的 set_initial_priority()。
      - label: 效益或下一步
        text: >-
          大量小 memcg + min_ttl 场景不再假 OOM：实测 72→176 个 memcg 的负载，基线在第 110 组被 OOM 杀掉，
          补丁后 176 组全部完成、零 OOM。
    relevance: >-
      MGLRU 正在 Android/服务器大范围部署，min_ttl 是常开旋钮——假 OOM 直接就是线上事故。
    link: "https://lore.kernel.org/linux-mm/<20261209143133.4163015-1-liuxiang.277@bytedance.com>/"

  - type: highlight
    title: "zswap 写回替别家记账：一个空闲 cgroup 可能被随机 OOM"
    meta: "〔12-10 03:47〕· [PATCH] mm: zswap: avoid OOM kills during zswap writeback"
    points:
      - label: 定位
        text: >-
          zswap 写回路径：写回要在 swap cache 分配 folio 并解压，分配记账到「页面原本所属」的 memcg，
          用 GFP_KERNEL——回收失败就会触发 OOM。
      - label: 做法
        text: >-
          分配改用 __GFP_NORETRY | __GFP_NOWARN（与 readahead 一致），失败不再杀进程；memcg 撞上限时
          返回 LRU_STOP 停止遍历；顺手把「条目已失效却返回 -ENOMEM」改成 -ENOENT。Cc stable。
      - label: 效益或下一步
        text: >-
          触发写回的任务属于 A cgroup，却不会再让空闲的 B cgroup 被随机 OOM 掉；limit 型写回 worker
          与 drop_caches 路径同样受益。
    relevance: >-
      「莫名被 OOM」的常见来源之一，就是这种替别人记账的分配路径。
    link: "https://lore.kernel.org/linux-mm/<20261209194716.661271-1-yosry@kernel.org>/"

  - type: divider
    label: "📰 net"
    kind: section
  - type: highlight
    title: "一个 SO_LINGER 就能卡死全系统的 delayed_fput——内核线程不该替用户等"
    meta: "〔12-10 06:47〕· [PATCH 0/6] net: don't linger when no task waits for the close"
    points:
      - label: 定位
        text: >-
          socket close 的 SO_LINGER 等待路径。协议层原本假定「没人等待」只发生在任务退出时，
          但最后一个引用也可能被内核线程丢掉——内核线程照样 linger。
      - label: 做法
        text: >-
          新增 sock_close_has_waiter()：内核线程与正在退出的任务关闭 socket 时不再做 linger 等待
          （表现为未设 SO_LINGER；TCP/MPTCP/SCTP 仍把排队数据发出，linger=0 仍 abort）；
          覆盖 inet、Bluetooth、SMC、vsock、af_iucv，附 557 行 selftest。
      - label: 效益或下一步
        text: >-
          堵住一个无特权 DoS：AF_UNIX GC 清理包含「TCP+SO_LINGER」socket 的 SCM_RIGHTS 循环引用时，
          delayed_fput 的全局单工作项会为用户的 linger 时长卡死，全系统的延迟 fput 都排在它后面。
    relevance: >-
      「共享全局工作队列上的用户可控等待」是 DoS 的经典形态——这次修在一个影响所有人的共享路径上。
    link: "https://lore.kernel.org/netdev/<20261209-work-net-linger-v1-0-d45eef1440b2@kernel.org>/"

  - type: divider
    label: "📰 fs"
    kind: section
  - type: highlight
    title: "io_uring 拿到 copy_file_range：reflink 和服务端拷贝第一次进环"
    meta: "〔12-09 15:59〕· [PATCH v3] io_uring: add support for copy_file_range"
    points:
      - label: 定位
        text: >-
          io_uring 的操作码集合。copy_file_range(2) 能让 XFS/Btrfs/OCFS2 共享 extent（reflink）、
          让 NFS/CIFS/Ceph 在服务端拷贝，但 io_uring 里只能两次 splice 过管道，必然拷数据。
      - label: 做法
        text: >-
          新增 IORING_OP_COPY_FILE_RANGE，SQE 布局同 splice；偏移必须显式给出、不碰 f_pos；
          没有 nonblock 路径，恒走 io-wq；长度钳到 MAX_RW_COUNT。
      - label: 效益或下一步
        text: >-
          应用不必为 copy_file_range 自建线程池；v3 已在 xfs/btrfs/ext4/tmpfs/NFSv4.2 上测过，
          liburing 助手与 man page 待合入后跟上。
    relevance: >-
      昨天是 nowait 清扫、今天是 reflink 进环——io_uring 在持续吞掉阻塞 API 的带外能力。
    link: "https://lore.kernel.org/linux-fsdevel/<20261209-cfr-rfc-v3-1-5384314fa09b@gmail.com>/"

  - type: highlight
    title: "pipe 的丢失通知不再「永远读不到」：watch 队列三处修复"
    meta: "〔12-10 04:43〕· [PATCH 0/3] pipe: fix a bunch of watch queue bugs"
    points:
      - label: 定位
        text: >-
          pipe 的 watch_queue 与 poll 路径——内核通过它向用户态送「通知丢失」事件。
      - label: 做法
        text: >-
          挂起的丢失通知报告为可读；watch 队列 ioctl 支持 compat 任务；补 317 行 selftest。
      - label: 效益或下一步
        text: >-
          通知丢失从「静默错误」变成可观测事件，32 位用户态也能正常用这些 ioctl。
    relevance: >-
      通知丢失类 bug 的典型表现是应用「什么都没收到」，修在核心路径等于所有下游受益。
    link: "https://lore.kernel.org/linux-fsdevel/<20261209-work-pipe-watch-poll-v1-0-2055426633e0@kernel.org>/"

  - type: divider
    label: "📰 Rust"
    kind: section
  - type: highlight
    title: "Ownable 走到 v23：Rust 要给 C 对象一个「唯一所有者」类型"
    meta: "〔12-09 23:31〕· [PATCH v23 0/5] rust: add `Ownable` trait and `Owned` type"
    points:
      - label: 定位
        text: >-
          Rust 抽象层与 C 类型的交界。C 侧对象往往自己规定怎么分配、怎么销毁，
          Rust 侧此前缺一个能原样映射这套语义的「唯一所有者」类型。
      - label: 做法
        text: >-
          新增 Ownable trait 与 Owned<T>：同一对象同时最多一个 Owned，是否允许 ARef 并存由类型自己决定；
          把 RefCounted 从 AlwaysRefCounted 拆出；新增 Owned↔ARef 两个转换 trait（类比 UniqueArc↔Arc）；
          为 Owned 实现 ForeignOwnable，可直接传进 C 回调。
      - label: 效益或下一步
        text: >-
          Rust 驱动能把 C 对象生命周期语义搬进类型系统；v23 按 Alice 与 Sashiko 的意见重写了安全约定，
          新增「访问模型」一节，Reviewed-by 因语义变化被撤回重审。
    relevance: >-
      Rust for Linux 缺的就是「C 对象所有权」这块拼图——这步成了，更多现有子系统能被安全包装。
    link: "https://lore.kernel.org/linux-media/<20261209-unique-ref-v23-0-e0aaf7edc1b5@kernel.org>/"

  - type: highlight
    title: "第一个 in-tree 的 Rust WMI 消费者：Clevo 笔记本键盘背光"
    meta: "〔12-09 18:00〕· [PATCH v2 0/4] platform/x86: clevo-laptop: add initial Rust driver for keyboard backlight"
    points:
      - label: 定位
        text: >-
          platform/x86 的 Rust 驱动——Clevo 准系统（Metabox/TUXEDO/Sager/XMG）的键盘背光，锚定 NL57AU 机型。
      - label: 做法
        text: >-
          类型安全的 EC WMI 查询接口、按板名门控、5 档白色背光 LED classdev；
          依赖 Rust WMI / LED / DMI 三个尚未合并的抽象。
      - label: 效益或下一步
        text: >-
          Rust WMI 抽象有了第一个 in-tree 真实消费者，为更多 Clevo 型号与 EC 功能留了扩展点。
    relevance: >-
      平台驱动是 Rust 化的下一个大目标，实物驱动比抽象补丁更能暴露 API 的缺口。
    link: "https://lore.kernel.org/rust-for-linux/<20261209-clevo-laptop-v2-0-dfb810482782@gmail.com>/"

  - type: divider
    label: "📰 virtio"
    kind: section
  - type: highlight
    title: "VIRTIO 1.4 有了 Lean 4 可执行规范：形式化过程自己挖出 26 处规范问题"
    meta: "〔12-10 00:45〕· [ANNOUNCE] lean-virtio: executable Lean 4 specification for VIRTIO 1.4"
    points:
      - label: 定位
        text: >-
          VIRTIO 规范本身。OASIS 文本规范与各家实现之间一直存在语义缝隙，靠人读和模糊共识弥合。
      - label: 做法
        text: >-
          Google 发布 VIRTIO 1.4 CS01 的 Lean 4 形式化：覆盖 split/packed virtqueue、PCI/MMIO 现代传输、
          console/entropy 设备；附 OASIS 文本与 Lean 并排的 HTML 查看器，无需装 Lean。
      - label: 效益或下一步
        text: >-
          形式化挖出 26 处歧义/遗漏/错误（例如 split ring 消费者伪代码缺一个读屏障）；
          计划向 virtio-comment 提交澄清提案，并用 Aeneas 把 Rust 驱动（virtio-drivers）与 crosvm 翻译到 Lean 做验证。
    relevance: >-
      规范从散文变成可执行代码后，驱动与 VMM 的对错第一次有了机械判据。
    link: "https://lore.kernel.org/virtio-dev/<20261209164510.4145983-1-keiichiw@google.com>/"

  - type: divider
    label: "📰 rt"
    kind: section
  - type: highlight
    title: "rtmutex 的优先级继承链有四处断点：四个修复，每个都带失败用例"
    meta: "〔12-10 00:56〕· [PATCH v3 0/8] locking/rtmutex: priority inheritance fixes and tests"
    points:
      - label: 定位
        text: >-
          rtmutex/futex 的 PI（优先级继承）核心——PREEMPT_RT 与 PI futex 正确性的底座。
          问题出自 deadline 带宽记账系列的工作。
      - label: 做法
        text: >-
          四个修复：等待者被唤醒后不再自旋在 running owner 上（超时、信号、ww_mutex wound 不再被延迟）；
          初始化等待者的 ww_mutex 上下文（PREEMPT_RT 恢复报告 PI 死锁）；进入 pi_waiters 时克隆排序键，
          owner 继承正确优先级；owner 顶部等待者变化时继续链式传播。另加 4 个测试补丁。
      - label: 效益或下一步
        text: >-
          每个修复在 v7.4-rc1 上都有可复现的失败用例，带与不带 PREEMPT_RT 都验证过；v3 评审中。
    relevance: >-
      PI 链传播错误就是「优先级反转」类线上事故的根因，RT 内核用户直接受益。
    link: "https://lore.kernel.org/linux-rt-devel/<20261209165638.570115-1-mathieu.desnoyers@efficios.com>/"

  - type: more
    title: "更多动态"
    items:
      - link: "https://lore.kernel.org/linux-security-module/<7ddda417-d788-418b-bdce-b36940c772c8@mid.andrii.net>/"
        text: "LSM：KEYS 修两条永不释放的 keyring 环（自 v3.13/v4.12 起）"
        time: "12-10 06:46"
      - link: "https://lore.kernel.org/linux-block/<20261209093137.490-1-luob87709@gmail.com>/"
        text: "block：ublk 删除开始后拒绝再打开或启动设备"
        time: "12-09 17:31"
      - link: "https://lore.kernel.org/linux-block/<20261209044821.1293652-1-tom.leiming@gmail.com>/"
        text: "block：ublk 支持大于 PAGE_SIZE 的逻辑块大小，v2"
        time: "12-09 12:48"
      - link: "https://lore.kernel.org/linux-pci/<20261209221400.3997277-2-cassel@kernel.org>/"
        text: "PCI：MRRS 匹配不了上游 MPS 的设备限制 MRRS，v2"
        time: "12-10 06:14"
      - link: "https://lore.kernel.org/linux-pci/<20261209-pci-suspend-unbound-d3-v1-1-8a868d59765f@amd.com>/"
        text: "PCI/PM：suspend 时把无驱动设备放进 D3"
        time: "12-10 04:09"
      - link: "https://lore.kernel.org/linux-arch/<20261208213303.15984-1-mason@kernel.org>/"
        text: "arch：fprobe 用唯一 ID 区分同址探针，v3"
        time: "12-10 03:48"
      - link: "https://lore.kernel.org/netdev/<20261209193735.17030-1-mason@kernel.org>/"
        text: "net：tls_enc_record() 长度下溢修复"
        time: "12-10 03:42"
      - link: "https://lore.kernel.org/rust-for-linux/<20261209015319.1395201-1-ivanrwcm25@gmail.com>/"
        text: "Rust：rust_binder 的 shrinker 分配失败改报 ENOMEM"
        time: "12-09 09:53"

  - type: divider
    label: "📌 机制雷达：2 条跨域大改动"
    kind: primary
  - type: toc
    items:
      - label: exec_update_lock v3 二十六连发
        text: >-
          exec 大锁继续瘦身（昨天的 v2 是 21 封）：proc_ns_readlink 的拷贝移到锁外、kcmp epoll 查找移出、
          perf 拷贝不再持 ctx->mutex、SELinux/AppArmor 文件重验证改走新 hook bprm_revalidate_files()
          且可在持锁前跑、时间命名空间切换预分配 nsproxy、tty 抢占拆成「锁内挂断 + 锁外 detach」、
          exec_mmap/exit_mm 不再拿旧 mm 的 mmap lock。锁内剩下的阻塞点清单在 cover 里明码列出。
          · <a href="https://lore.kernel.org/linux-mm/<20261209-work-exec-update_lock-v3-0-c581732d7247@kernel.org>/">原文</a>
      - label: cgroup 任务遍历不再漏任务
        text: >-
          读 cgroup.procs 会分段释放 css_set_lock，若任务被迁移到遍历已走过的 css_set 就会被漏读。
          Tejun 改为迁移只把任务放进本次迁移新建的 css_set（总在尾部），css_set_table 从 128 桶哈希换成 rhashtable；
          cgroup.procs/threads、BPF task iterator、cpuset 遍历均受影响。循环读取压测「秒级丢任务」，补丁后不再出现。
          · <a href="https://lore.kernel.org/lkml/<20261209221939.1602535-1-tj@kernel.org>/">原文</a>

  - type: divider
    label: "📖 本期概念速查"
    kind: primary
  - type: toc
    items:
      - label: intel-display.ko
        text: i915 与 xe 共享显示代码的新归宿——从两个 GPU 大模块里摘出来、独立编译的显示模块。
      - label: Kconfig.transitional
        text: 过渡期 Kconfig 符号的临时家，让显示栈拆分后存量 i915/xe 配置仍能编译。
      - label: struct_ops
        text: BPF 程序以「内核操作表实现」的方式挂进子系统（这里挂 OOM 决策点），内核在事件处直接调用。
      - label: lskel
        text: light skeleton——预先编译好、目标机无需 clang 与内核源码即可加载的 BPF 程序打包方式。
      - label: AM_SYSTEM / access window
        text: Mali v15 的硬件虚拟化机制：仲裁器按访问窗口把 GPU 使用权分给不同分区/VM。
      - label: delayed_fput
        text: 内核线程或中断丢弃文件最后引用时，把释放工作推给的全局单工作项——全系统共用一条队列。
      - label: css_set
        text: cgroup 的任务分组；读 cgroup.procs 就是在 css_set 列表上分段遍历。
      - label: RAW8（VICAP）
        text: VICAP 按 8bit 字节计行宽的采集模式；packed YUV422 借它传输，宽度要按 depth/8 换算。

  - type: closing
    tagline: "如果对你有用，点个赞，或转给需要的朋友。"
    source: "数据来源：lore.kernel.org（全内核 13 列表）· 北京时间"
---
