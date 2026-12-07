---
title: "exec 大锁再瘦身 21 连发；io_uring 一天打通六个子系统的 nowait"
date: "2026-12-08"
desc: "exec_update_lock 只留最小工作；tty/vhost/eventfd/kmsg 集体 nowait 化；V4L2 元数据框架 v14。"
column: "daily"
tags: ["mm", "media", "net", "fs", "LSM", "DRM", "block", "Rust", "PCI", "sched", "driver-core"]
blocks:
  - type: hook
    text: >-
      今天两条主线：<strong>exec_update_lock 21 连发瘦身</strong>——把在锁里睡觉的活一件件搬出去；
      <strong>Jens Axboe 一天六组补丁</strong>，让 tty、vhost、eventfd、/dev/kmsg 都能被 io_uring 内联读写。
      相机侧，Sakari 的元数据框架走到 v14，GMSL2 SerDes 一天三修。

  - type: image
    src: "http://kernelplayer.oss-cn-beijing.aliyuncs.com/kernel-blog/2026-12-08/cover.png"
    alt: "封面 · 12月8日 · exec 大锁与 nowait 清扫"

  - type: divider
    label: "📊 板块活跃度"
    kind: section
  - type: image
    src: "http://kernelplayer.oss-cn-beijing.aliyuncs.com/kernel-blog/2026-12-08/board-heat.png"
    alt: "板块活跃度条形图 · 12-08 近 24h"
  - type: paragraph
    text: >-
      近 24h 各板块真实计数：net 911 · mm 519 · DRM 450 · PCI 271 · media 228 · fs 217 ·
      LSM 201 · Rust 120 · block 91 · arch 87 · rt 68 · virtio 0（合计 3163；数据截至 12-08 06:51 北京）。
      比昨日（1015）涨到 3 倍：<strong>LSM 9→201、Rust 14→120</strong> 的跳变主要来自大系列跨列表投递
      （exec_update_lock v2 与 landlock v2 都抄送了 LSM；KEYS 的 TPMKey 14 连发出了 rust-for-linux 列表）；
      net 从 381 涨到 911，仍是第一大板块；virtio-dev 静默期。

  - type: divider
    label: "🎬 今日导读"
    kind: primary
  - type: toc
    items:
      - label: 头条
        text: exec_update_lock v2——21 个补丁搬走锁里睡觉的活，只剩 4 个阻塞点
      - label: 头条
        text: io_uring 的 nowait 清扫：tty / vhost / eventfd / /dev/kmsg 一天全扫
      - label: media
        text: Sakari 元数据框架 v14（67 封）；GMSL2 SerDes 三修
      - label: mm
        text: memcg 页级计费提速；compaction_capture 补上 freelist 规则
      - label: 机制
        text: set_memory 通用核心 54 连发；clk 注册带上 struct device

  - type: divider
    label: "💡 今日头条"
    kind: primary
  - type: headline
    title: "exec 大锁还能再拆：21 个补丁，把在锁里睡觉的活一件件搬出去"
    meta: "〔12-08 04:58 北京〕· [PATCH RFC v2 00/21] exec: move sleeping work out of exec_update_lock"
    points:
      - label: 现状
        text: >-
          exec_update_lock 是 exec 期间的核心大锁，保护「换 mm、换凭证、换信号表」这一整套切换。
          近几年越来越多代码被顺手塞进锁下，这把锁到底保护什么，已经很难讲清。
      - label: 痛点
        text: >-
          锁下可以睡眠的路径太多：proc 命名空间链接拷贝、kcmp(KCMP_EPOLL_TFD) 在双任务锁下等 epoll mutex、
          perf_read/perf_ioctl 在 perf context mutex 下与用户态来回应答、SELinux/AppArmor 在
          bprm_committing_creds 钩子里重校验继承 fd……一个 exec 卡住，别人也跟着停。
      - label: 方案
        text: >-
          21 个补丁（20 个来自 Christian Brauner，1 个来自 Peter Zijlstra）：proc_ns_readlink 放锁后拷贝；
          kcmp 在锁外查 epoll 目标；perf 在放 ctx->mutex 后拷贝计数与 ioctl 参数；新增
          security_bprm_revalidate_files() 钩子，让 SELinux/AppArmor 在拿 exec_update_lock 之前完成继承文件重校验
          （顺带修 SELinux 忽略 replace_fd() 失败的问题）；凭证提交后立即放锁；time namespace 切换移出；
          exec_mmap 不再拿旧 mm 的 mmap 锁；exit_mm 同样不拿；vfork 父进程改为子进程离开 mm 之后再唤醒。
      - label: 为什么
        text: >-
          原则只有一句：锁内只留最小工作量。锁内仍会阻塞的还剩 4 处——flush_thread() 的硬件断点刷新、
          perf_event_exec()/perf_event_exit_task()、set_cred_ucounts() 的分配、
          以及 bprm_committing_creds 上的可睡眠 BPF LSM 程序。v2 按评审意见把任务改名挪到 revalidate 之前、
          perf 接上 Peter 重做的 filter 路径，并 rebase 到当前 mainline。
      - label: 效益
        text: >-
          别人 exec 的时候，/proc 读取、kcmp、perf、strace 这类旁观者不再被牵连；
          vfork 的父进程在子进程真正离开 mm 之后才醒，语义更严格。系列附带 3 个新的 exec selftest
          （页错误中 exec、共享信号表、vfork 父进程唤醒）。
      - label: 下一步
        text: >-
          剩下 4 个锁内阻塞点就是后续路线图；RFC v2 正在收评论。
    verdict: >-
      锁不是用来求心安的。这版 cover 把「谁在锁里睡觉」逐条点名——问题被拆成可勾选的清单，前半张纸就已经是解决方案的一半。
    link: "https://lore.kernel.org/linux-mm/<20261207-work-exec-update_lock-v2-0-74de97910ece@kernel.org>/"

  - type: headline
    title: "io_uring 的 nowait 清扫：一天六组补丁，把 tty、vhost、/dev/kmsg 全扫一遍"
    meta: "〔12-08 05:32 北京〕· [PATCH 0/6] tty: support IOCB_NOWAIT for reads and writes + 同主题六组"
    points:
      - label: 现状
        text: >-
          io_uring 提交 read/write 时，如果目标 fd 不支持 nowait，只能把每个请求交给 io-wq 工作线程池——
          一次阻塞读就是一次线程调度。
      - label: 痛点
        text: >-
          tty、vhost-net/vsock 的 IOTLB 读、vduse、eventfd 写、inotify/fanotify 读、/dev/kmsg 读，
          这些 fd 要么只认 O_NONBLOCK、要么根本不看 iocb 标志，也都不设 FMODE_NOWAIT：
          RWF_NOWAIT 直接失败，io_uring 只能绕道 io-wq，或者等 poll 就绪后内联却仍可能在 io_uring_enter() 里睡着。
      - label: 方案
        text: >-
          tty 是最大的一块（6 补丁、17 个文件）：线路规程的 read/write ops 改为接收 kiocb，read 改成 iov_iter 版本
          （顺便删掉 64 字节 bounce buffer 与 cookie 续读），IOCB_NOWAIT 按 O_NONBLOCK 处理，tty/ptmx 设 FMODE_NOWAIT，
          n_tty_write 不再因 io_uring task_work 待处理而报 EINTR，并补 selftest。
          其余五处各自小改：vhost/vduse 3 个补丁共 9 行；qrtr tun、eventfd、inotify/fanotify 各自 iter 化；
          /dev/kmsg 读转 read_iter，并用 trylock 避免被持锁的阻塞读挡住（非阻塞读直接 -EAGAIN）。
      - label: 为什么
        text: >-
          与其在 io_uring 里维护 fd 特例，不如让每个 fd 用 FMODE_NOWAIT 自报「支持非阻塞」，用 iter 接口统一承接 iocb——
          都是 VFS 既有机制，改动局部化到各驱动。tty 有意保留一个行为变化：VMIN 大于 64 时，non-canonical read
          不再读满 64 字节就返回。
      - label: 效益
        text: >-
          这些 fd 上的 io_uring 请求可以内联执行，不再每条都过 io-wq；tty 读路径还顺带少了 64 字节拷贝循环。
      - label: 下一步
        text: >-
          六组补丁分散在 tty/net/fs 各维护者手里评审；同日还出现 io_uring 的 copy_file_range RFC v2——
          io_uring 的扩张在两个方向同时进行。
    verdict: >-
      一天横跨 tty、net、fs、printk，多数只动几十行——这不是某个驱动的修补，而是「让所有 fd 说 nowait」的系统性清扫。
    link: "https://lore.kernel.org/netdev/<20261207-nowait-tty-v1-0-ecbf614149f9@kernel.dk>/"

  - type: divider
    label: "📰 media"
    kind: section
  - type: highlight
    title: "V4L2 元数据框架 v14：67 个补丁把 sensor 元数据拆成「描述」与「打包」"
    meta: "〔12-07 20:46 北京〕· [PATCH v14 00/67] Generic line based metadata support, internal pads"
    points:
      - label: 定位
        text: >-
          subdev 层。相机传感器的 embedded data（寄存器地址-值对）、直方图、dark pixel 等元数据格式各家不同；
          现有 V4L2 metadata mbus code 只有 ISP 统计在用，sensor 侧没有统一表达。
      - label: 做法
        text: >-
          用控制项传 CFA pattern 与 metadata layout；通用 mbus code 只表达传输位宽，把「数据是什么」与「怎么打包」
          分开。新增 internal sink pad：数据源自 subdev 内部，用 SUBDEV_S_ROUTING 开关到 source pad 的路由，
          且需要 STREAMS client capability 才能访问。再引入 CRSM（通用裸 sensor 配置模型）与 CCS 两套模型，
          收尾开启 streams API。67 个补丁跨 37 个文件、+3310/-481，带 imx219、ov2740、ccs、ipu6、bcm2835-unicam 的驱动支持。
      - label: 效益或下一步
        text: >-
          新传感器不用再教每个 CSI-2 receiver 认识自己的私有格式；v14 推迟了 16bpp 及以上的新格式，
          测试组合是 IPU6 + ov2740 与 Unicam + imx219。
    relevance: >-
      相机链路的分层正是 RK3588 + GMSL2 这类平台的软件栈形态——sensor 侧差异被挡在 subdev 内部，receiver 驱动只面对通用格式。
    link: "https://lore.kernel.org/linux-media/<20261207124606.304453-1-sakari.ailus@linux.intel.com>/"

  - type: highlight
    title: "GMSL2 SerDes 一天三修：序列化器编译断言、解串器寄存器偏移、FIELD_ANY 违约"
    meta: "〔12-07 21:15 北京〕· media: i2c: max96717 / max9296a / maxim-serdes（三封）"
    points:
      - label: 定位
        text: >-
          GMSL2 链路两端：MAX96717 是传感器侧的序列化器，MAX9296A 是 SoC 侧的解串器，maxim-serdes 是两者共用的 helper。
      - label: 做法
        text: >-
          ① max96717 用 ~en_val 关闭单 bit GPIO，en_val 为 0/1 时得 0xfffffffe；Clang AutoFDO 下 mask 变成编译期常量后
          __FIELD_PREP 的断言直接报错，改用 !en_val，寄存器值不变。② max9296a 修正 pipe 0 的 video pipe status 基址
          （0x1FC→0x1DC，寄存器块间隔 0x20），但维护者回复要求补 datasheet 章节/表格引用才受理。
          ③ maxim-serdes 的 set_fmt 原样保存 V4L2_FIELD_ANY 并回给用户态，违反「驱动不得返回 FIELD_ANY」的 API，
          还让 link validate 报 field 不匹配。
      - label: 效益或下一步
        text: >-
          三处都是按文档对齐链路驱动的小修；FIELD_ANY 那条直接解掉 pipeline 校验失败。max9296a 的进展取决于 datasheet 能否被公开引证。
    relevance: >-
      这就是 GMSL2 驱动栈的日常形态：寄存器偏移与 field/打包语义是链路上最容易错的两类，值得当检查表用。
    link: "https://lore.kernel.org/linux-media/<20261207131449.418389-1-admin@ptr1337.dev>/"

  - type: more
    title: "更多动态"
    items:
      - link: "https://lore.kernel.org/linux-media/<20261207-csi-stop-v1-1-1c43ffa7c612@ragnatech.se>/"
        text: "media：R-Car CSI-2 关流顺序修正——数据手册要求先停源、再停接收端，5 行改动（Niklas Söderlund）"
        time: "12-08 02:15"
      - link: "https://lore.kernel.org/linux-media/<axalo9bwMBx3L2i8@valkosipuli.retiisi.eu>/"
        text: "media：[GIT FIXES FOR 7.4] IPU6 驱动 CSI-2 receiver 数量修正（Sakari 直接发 7.4 修复）"
        time: "12-07 20:25"
      - link: "https://lore.kernel.org/linux-media/<axcStL73tfEcAPFf@kekkonen.localdomain>/"
        text: "media：imx415 数字增益 RFC——Sakari 回复认可「只在最大模拟增益处生效」的兼容取舍"
        time: "12-08 04:10"
      - link: "https://lore.kernel.org/linux-media/<20261207-qcom-iris-sc8180x-v1-0-cea59ec42c95@gmail.com>/"
        text: "media：qcom iris 增加 Iris 1（VPU 1.0）与 SM8150/SC8180X 支持，含 DTS 节点"
        time: "12-08 02:58"
      - link: "https://lore.kernel.org/linux-media/<20261207222223.863861-1-me@timsurber.de>/"
        text: "media：synopsys hdmirx 小修 4 连发"
        time: "12-08 06:22"
      - link: "https://lore.kernel.org/linux-media/<6b171833.7375a9b9.1d867b.1504.GAE@google.com>/"
        text: "media：[syzbot] 月度 media 报告（Dec 2026）"
        time: "12-08 04:33"

  - type: divider
    label: "📰 mm"
    kind: section
  - type: highlight
    title: "memcg 页级 kmem 计费提速：4 个补丁把 112ns 往 60ns 拉"
    meta: "〔12-08 03:05 北京〕· [PATCH 0/4] memcg: speed up memcg_kmem_charge_page() and friends"
    points:
      - label: 定位
        text: >-
          mm/memcg 的页级 kmem 记账：带 GFP_KERNEL_ACCOUNT 的每个页都要过 memcg 计数，而 put_page() 释放的 kmem 页
          直接绕过 per-CPU stock 去改页计数器。
      - label: 做法
        text: >-
          Chris Down 给 copy_splice_read() 加计费时发现太贵：4 层 cgroup 下分配+释放一页 112ns，不记帐只要 60ns。
          补丁 2 让 put_page() 释放的 kmem 页走 __memcg_kmem_uncharge_page()；补丁 3 让 objcg stock 每个槽最多持有 32 个整页；
          补丁 4 让 kmem 页的 charge/uncharge 也走 stock 路径。
      - label: 效益或下一步
        text: >-
          共享同一 cgroup 的任务不再为 put_page() 时的页计数器互撞；跨页边界的 kmalloc/kfree 不再每次都计费一个整页。
    relevance: >-
      页级计费踩在存储与网络的每页固定开销上，四个 cgroup 层级这种真实配置里最能看出差别。
    link: "https://lore.kernel.org/linux-mm/<cover.1796670031.git.chris@chrisdown.name>/"

  - type: highlight
    title: "compaction_capture 绕过 freelist 规则：HIGHATOMIC 页混发、defrag 下无视 NOFRAGMENT"
    meta: "〔12-08 02:24 北京〕· [PATCH 0/4] mm: page_alloc: compaction_capture() fixes"
    points:
      - label: 定位
        text: >-
          page_alloc。compaction 释放的页会直接交给正在迁移的任务（compaction_capture），但这条路绕过了 freelist 的几条规则。
      - label: 做法
        text: >-
          4 个补丁：不再把 HIGHATOMIC 页发出去（Qi Wu 的报告，patch 1 带 Cc stable）；defrag_mode 下遵守 ALLOC_NOFRAGMENT，
          不再把不可移动请求塞进可回收块；change_pageblock_range() 前移；像 try_to_claim_block() 一样把整块页转成目标 migratetype。
      - label: 效益或下一步
        text: >-
          patch 1 可单独回移 stable；其余让 compaction 的「直接给页」与正常分配语义一致。
    relevance: >-
      分配器热路径的语义空洞，通常以偶发分配失败与碎片的形式出现，事后极难定位。
    link: "https://lore.kernel.org/linux-mm/<20261207182441.2810512-1-kas@kernel.org>/"

  - type: divider
    label: "📰 net"
    kind: section
  - type: highlight
    title: "PSP 不再绑 socket：给转发流量做内联加解密的 tc action"
    meta: "〔12-08 06:47 北京〕· [PATCH net-next v4 00/13] psp: introduce socket-less associations"
    points:
      - label: 定位
        text: >-
          netdev 的 PSP（packet security protocol）：现有 association 创建时绑定 TCP socket，只对该 socket 的流量做 transport 模式加密。
      - label: 做法
        text: >-
          v4 的 13 连发新增无 socket 的 association：Tx association 把对端 key 装进设备、按 ID 寻址，配合新的 tc act_psp
          （encap 只在 egress，另有 decap）作用于转发生效；由 netlink family 管理，Rx 侧不保留内核状态。
      - label: 效益或下一步
        text: >-
          转发流量也能透明加密；代价是 Rx 不做 key rotation 强制——用户态必须在 SPI 被复用前先删 decap 规则，
          文档给了用 tc 跟踪规则的流程。
    relevance: >-
      内联加密 offload 从 socket 走向任意转发路径，这是交换机语义下沉到网卡的标准路线。
    link: "https://lore.kernel.org/lkml/<20261207224731.1740952-1-toddfreed@meta.com>/"

  - type: highlight
    title: "virtio-net 校验和加固 v12：AF_PACKET 注入路径的边角逐个补齐"
    meta: "〔12-08 01:50 北京〕· [PATCH RFC net v12 0/7] more virtio-net csum hardening"
    points:
      - label: 定位
        text: >-
          virtio-net 的 CHECKSUM_PARTIAL 处理。v11 在 CONFIG_PACKET=m 下链接失败，v12 修好并处理了 Sashiko 对 v11 的评审意见。
      - label: 做法
        text: >-
          7 个补丁（1-4 与 6 来自原作 Michael，5 与 7 是 Showta Ishizaki）：AF_PACKET 侧先比 header_ops 再判以太网、
          校验失败恢复 skb->protocol、非以太链路不校验但补完校验和并丢 GSO；lco_csum() 修正外层 UDP 与内层头之间
          奇数填充时算错的外层校验和。
      - label: 效益或下一步
        text: >-
          把「虚拟网卡 + 抓包注入」这条边界的校验和语义补齐；仍是 RFC，等 net 评审。
    relevance: >-
      virtio-net 是云主机最常见的网卡，校验和语义错一格就是静默错包。
    link: "https://lore.kernel.org/netdev/<20261207.rfcv12.87594.0.zakinko@snowrabbit.org>/"

  - type: divider
    label: "📰 fs"
    kind: section
  - type: highlight
    title: "hfs 三线并进：大于一页的 b-tree 写、非 512 字节拒绝、KUnit 测试"
    meta: "〔12-08 05:25 北京〕· [PATCH v3] hfs: reject b-tree node sizes other than 512 bytes"
    points:
      - label: 定位
        text: >-
          fs/hfs 的 b-tree 节点读写——老实现假设节点 512 字节、且一条写路径能处理任意大小。
      - label: 做法
        text: >-
          三条线同时在评审：拒收非 512 字节的节点大小（v3）；为 512 字节节点操作补 KUnit 测试（v2）；
          修复节点大于一页时的写入（0/3 系列）。Viacheslav Dubeyko 一天内对三组都给了逐条回复。
      - label: 效益或下一步
        text: >-
          老文件系统先把输入面收紧、再补测试、最后修写路径——顺序值得其他遗留文件系统照抄。
    relevance: >-
      hfs 是「输入即攻击面」的典型：几十年的格式假设被挂载镜像直接喂进内核。
    link: "https://lore.kernel.org/linux-fsdevel/<KAvqzgZqK2um4RMFOgD9QYWvCXEJPqY4bPiS@talkjune.com>/"

  - type: highlight
    title: "io_uring 想要 copy_file_range：服务端零拷贝再进一步"
    meta: "〔12-08 04:56 北京〕· [PATCH RFC v2] io_uring: add support for copy_file_range"
    points:
      - label: 定位
        text: >-
          io_uring 的 opcode 面：跨文件区间复制目前要拆成用户态 read/write 往返。
      - label: 做法
        text: >-
          RFC v2 新增 IORING_OP_COPY_FILE_RANGE，把复制区间做成一个 io_uring 请求；Jens Axboe 已在同日回复评审。
      - label: 效益或下一步
        text: >-
          若被接受，服务端可一次提交完成跨文件复制，不再占用用户态线程做搬运；仍是 RFC。
    relevance: >-
      io_uring 从「网络/存储 syscall 异步化」走向「VFS 复制语义内建」，与今天的 nowait 清扫是同一个方向。
    link: "https://lore.kernel.org/linux-fsdevel/<20261207-cfr-rfc-v2-1-03a205e9c34e@gmail.com>/"

  - type: divider
    label: "📰 LSM"
    kind: section
  - type: highlight
    title: "Landlock TSYNC 换锁法：私有哈希表 + 排队，不再蹭 exec_update_lock"
    meta: "〔12-07 22:09 北京〕· [PATCH v2 0/4] landlock: serialize TSYNC without exec_update_lock"
    points:
      - label: 定位
        text: >-
          Landlock 的 TSYNC 要把规则同步到所有共享 signal_struct 的兄弟线程；这套串行化此前借用全局锁，语义外溢、还拖慢旁观者。
      - label: 做法
        text: >-
          按 signal_struct 索引的小哈希表跟踪在飞的 TSYNC 操作，表项放在调用者栈上（零分配）；等待者在操作本身上排队，
          结束后第一个接棒。作者先试过 Linus 建议的 hashed waitqueue，但共享桶的线程组会互相踩；也试过 cred_guard_mutex，
          但 ptrace_attach() 持有它，strace 会把永远等不到的 TSYNC 等死，seccomp 也要它。顺手修掉
          TASK_UNINTERRUPTIBLE 等待触发的 hung task 误报，并补 vfork 兄弟场景 selftest。
      - label: 效益或下一步
        text: >-
          cover 里的对照数据：5 秒 TSYNC 期间 /proc/<pid>/stat、pidfd_getfd、process_vm_readv 从阻塞 4.5s 降到 ≤0.3ms；
          realtime loser 的 livelock 消除，hung task 报告归零。与 exec_update_lock 大系列是同一个作者的同一场战役。
    relevance: >-
      Landlock 是内核最活跃的新 LSM，TSYNC 是它核心的线程组同步入口——这里的锁选择决定它的可扩展性。
    link: "https://lore.kernel.org/linux-fsdevel/<20261207-work-landlock-tsync-v2-0-c81abb696388@kernel.org>/"

  - type: divider
    label: "📰 DRM"
    kind: section
  - type: highlight
    title: "NVIDIA vGPU manager 第 7 版：34 个补丁继续推进开源栈的虚拟化"
    meta: "〔12-08 02:02 北京〕· [PATCH v7 00/34] Introduce NVIDIA vGPU manager"
    points:
      - label: 定位
        text: >-
          DRM 的 NVIDIA 开源栈（nouveau/nova）。vGPU 长期是闭源驱动的保留地，开源栈要补的是宿主机侧的 vGPU 管理能力。
      - label: 做法
        text: >-
          v7 的 34 连发引入 vGPU manager；系列已迭代到第 7 版。
      - label: 效益或下一步
        text: >-
          仍处评审阶段。若落地，开源驱动在虚拟化/AI 云场景可用性上会少一块硬缺口。
    relevance: >-
      GPU 虚拟化是 AI 云的基础能力，DRM 与虚拟化的边界在这里交叉。
    link: "https://lore.kernel.org/dri-devel/<cover.1796642647.git.alkumar@nvidia.com>/"

  - type: highlight
    title: "RK3588 的 DP 热插拔走到 v9：Rockchip Analogix DP 21 连发"
    meta: "〔12-07 19:01 北京〕· [PATCH v9 00/21] Add HPD support for Rockchip Analogix DP"
    points:
      - label: 定位
        text: >-
          Rockchip 平台的 Analogix DisplayPort 驱动，此前缺 HPD（热插拔检测）支持。
      - label: 做法
        text: >-
          v9 的 21 个补丁补上 HPD 中断处理与相关桥接支持；版本已收敛到 v9。
      - label: 效益或下一步
        text: >-
          DP 显示器的插拔事件能被内核感知，这是桌面/显示场景的基础能力。
    relevance: >-
      你手上的 RK3588 板子直接相关：DP HPD 是显示链路的基本盘。
    link: "https://lore.kernel.org/dri-devel/<20261207110112.2487420-1-damon.ding@rock-chips.com>/"

  - type: divider
    label: "📰 block"
    kind: section
  - type: highlight
    title: "DRBD 9 重写第一刀：先把 drbd 标记 BROKEN，再换线协议"
    meta: "〔12-07 07:39 北京〕· [PATCH v5 01/21] drbd: mark as BROKEN during DRBD 9 rework"
    points:
      - label: 定位
        text: >-
          block/drbd。DRBD 8 的线协议与实现沿用多年；v5 的 21 连发是 DRBD 9 重写：新线协议、新 on-disk 元数据、
          传输层抽象、TCP transport、DAX/PMEM 元数据访问。
      - label: 做法
        text: >-
          第 1 个补丁直接把 DRBD 配置标为 BROKEN，避免重写期间被当成稳定驱动使用；后续补丁铺新协议与新格式。
      - label: 效益或下一步
        text: >-
          用户不会被半成品坑到；代价是重写期功能默认不可用。
    relevance: >-
      内核里「大重写先自断后路」的样本——诚实，但强硬。
    link: "https://lore.kernel.org/linux-block/<20261206233942.344522-2-christoph.boehmwalder@linbit.com>/"

  - type: highlight
    title: "BLK_CGROUP=y 的每-bio 税：RCU 快路径与 lookup hint 三连"
    meta: "〔12-07 14:17 北京〕· [PATCH 0/3] blk-cgroup: reduce the per-bio cost of BLK_CGROUP=y"
    points:
      - label: 定位
        text: >-
          block cgroup 的每-bio 记账（bio_associate_blkg）位于 I/O 热路径。
      - label: 做法
        text: >-
          3 个补丁：给 bio_associate_blkg() 加纯 RCU 快路径；I/O 路径新建 blkg 时写入 lookup hint；
          在 blk_rq_merge_ok() 之前先做请求邻接检查。
      - label: 效益或下一步
        text: >-
          开启 BLK_CGROUP 后的每 bio 固定开销下降；对高 IOPS 设备是直接收益。
    relevance: >-
      云上块设备几乎都开 blk-cgroup，热路径每 bio 省下的几纳秒会乘上整个集群。
    link: "https://lore.kernel.org/linux-block/<cover.1796614246.git.changfengnan@bytedance.com>/"

  - type: divider
    label: "📰 Rust"
    kind: section
  - type: highlight
    title: "Rust XArray 冲刺 7.5：[GIT PULL] 已发，维护权还在商量"
    meta: "〔12-08 00:59 北京〕· [GIT PULL] Rust XArray for v7.5"
    points:
      - label: 定位
        text: >-
          Rust for Linux 的基础设施层：XArray 是内核的通用索引容器，Rust 驱动需要它的抽象。
      - label: 做法
        text: >-
          Rust XArray 的 [GIT PULL] 已发出、瞄准 v7.5；Daniel Gomez 请 Linus 在下个合并窗口接收（已在 next 待了一个多月，
          只与其他树有轻微冲突）。Miguel Ojeda 回复：更希望由 Matthew Wilcox（xarray 维护者）先拿，如果 Matthew 不拿，
          他会把这棵树叠在自己的 pull 上一并发。
      - label: 效益或下一步
        text: >-
          若 7.5 接收，Rust 驱动就有了第一等的索引容器；维护归属仍在讨论，但路径已经清楚。
    relevance: >-
      Rust 抽象的落地顺序决定后续驱动能复用哪些核心容器，XArray 是其中最关键的一块。
    link: "https://lore.kernel.org/linux-mm/<CANiq72mMjSgSDCZRTRayyjbvvxQg9WrEPnks5ksiOzqvXbfcjw@mail.gmail.com>/"

  - type: divider
    label: "📰 PCI"
    kind: section
  - type: highlight
    title: "VFIO 的 PCIe TPH 支持第 23 版：把 steering tag 交给虚机"
    meta: "〔12-07 19:48 北京〕· [PATCH v23 00/14] vfio/pci: Add PCIe TPH support"
    points:
      - label: 定位
        text: >-
          PCIe TPH（TLP Processing Hints）允许设备在 TLP 里携带 steering tag，提示缓存放置；VFIO 直通时虚机看不到这个能力。
      - label: 做法
        text: >-
          v23 的 14 连发为 vfio/pci 增加 TPH 支持；同日的 Sashiko 评审也跟到了这一版。
      - label: 效益或下一步
        text: >-
          虚机内驱动可对直通设备启用 TPH，改善缓存局部性；版本号到 23 说明收敛很慢，仍在评审。
    relevance: >-
      直通设备性能调优从「跑得通」进入「缓存提示」层面。
    link: "https://lore.kernel.org/linux-pci/<20261207114818.44003-1-fengchengwen@huawei.com>/"

  - type: divider
    label: "📰 sched"
    kind: section
  - type: highlight
    title: "sched/deadline v14 39 连发：root domain 重建时的带宽记账被逐条评审"
    meta: "〔12-08 06:08 北京〕· [PATCH v14 01/39] sched/deadline: Hold a reference on the deadline donor of a boosted task"
    points:
      - label: 定位
        text: >-
          deadline 调度器的带宽记账：boosted 任务、离开的任务、被节流后补额的任务，在 cpuset/cpu hotplug 引发
          root domain 重建时最容易丢账。
      - label: 做法
        text: >-
          v14 的 39 个补丁逐点修：给 boosted 任务的 deadline donor 持引用；睡着了才被 boost 的任务重新补额；
          离开任务的带宽跨 root domain 重建保留；重建时从任务列表重算记账；并扩展 deadline_bw_test selftest。
          今日 Mathieu Desnoyers 对多封逐条回复评审。
      - label: 效益或下一步
        text: >-
          记账错误会让 deadline 任务被错误限流或超额放行；v14 仍在评审中。
    relevance: >-
      cgroup v2 + cpuset + RT 调度叠加时的边界，是实时系统上机前必须验证的组合。
    link: "https://lore.kernel.org/linux-rt-devel/<20261207220841.513911-1-mathieu.desnoyers@efficios.com>/"

  - type: more
    title: "更多动态"
    items:
      - link: "https://lore.kernel.org/linux-mm/<20261207-mglru-reparent-fix-v2-1-a8bf706f8b62@kernel.org>/"
        text: "mm：MGLRU 的 memcg reparent 记账修复 v2——所有 zone（含离线 zone）的 nr_pages 都要搬"
        time: "12-08 05:07"
      - link: "https://lore.kernel.org/linux-mm/<20261207195856.2262491-1-usama.arif@linux.dev>/"
        text: "mm：POSIX_FADV_DONTNEED 也丢回写中的 folio（v2，3 封）"
        time: "12-08 03:59"
      - link: "https://lore.kernel.org/linux-mm/<20261207054318.416224-1-bharata@amd.com>/"
        text: "mm：pghot RFC——CXL 热页提升改异步批量迁移（hint fault 只记 PFN，默认 64 页一批）"
        time: "12-07 13:44"
      - link: "https://lore.kernel.org/linux-fsdevel/<20261207171031.147822-17-aalbersh@kernel.org>/"
        text: "fs：XFS fs-verity v21（23 封）——iomap 接入校验，I_VERITY_BUILDING 标志统一 ext4/btrfs/f2fs"
        time: "12-08 01:11"
      - link: "https://lore.kernel.org/linux-security-module/<20261207202349.2805999-1-mic@digikod.net>/"
        text: "LSM：Landlock 威胁模型文档 v3——把 io_uring rings 共享的风险写进文档"
        time: "12-08 04:24"
      - link: "https://lore.kernel.org/linux-pci/<20261207213748.2954-1-ilpo.jarvinen@linux.intel.com>/"
        text: "PCI：桥窗口 sizing 的边角情况（0/7，Ilpo Järvinen）"
        time: "12-08 05:37"
      - link: "https://lore.kernel.org/linux-block/<20261207143354.40115-1-qrutyq@gmail.com>/"
        text: "block：badblocks 在 ≥2^31 扇区的区间上死循环"
        time: "12-07 22:34"
      - link: "https://lore.kernel.org/lkml/<20261207224731.1740952-1-toddfreed@meta.com>/"
        text: "net：TSN 每流发送调度 RFC——用 tc act_tss 表达每条流的发送调度"
        time: "12-08 06:47"

  - type: divider
    label: "📌 机制雷达：2 条跨域大改动"
    kind: primary
  - type: toc
    items:
      - label: set_memory 通用核心 v2（54 封）
        text: >-
          Mike Rapoport 把 x86 的 set_memory/change_page_attr 实现提升为通用核心：x86 最全、能保留大页、能拆分、
          处理 direct map 别名并自检，其他架构「一次一个 bug 地追」。Dave Hansen 的回复成了今日金句——「一团乱麻，
          干脆从零写，用 x86 的实现建一套全面测试」。今日仍在活跃讨论，连 s390 的 rwnx 与 riscv 的 rw_nx 命名都在抠。
          · <a href="https://lore.kernel.org/linux-mm/<axavL84eu2wEA5t1@kernel.org>/">原文</a>
      - label: clk 注册关联 device（19 连发 RFT）
        text: >-
          [RFT PATCH 00/19] Associate some clocks with a device：clk 注册从「名字字符串」改为显式关联 struct device，
          treewide 波及 ACPI LPSS、mfd、x86 clk、SoC（TI/Tegra）、pinctrl、网卡等；标注 RFT，请各平台实测。
          · <a href="https://lore.kernel.org/linux-media/<20261207-topic-clk_chore_nulldev-v1-0-c6e928b44ea4@oss.qualcomm.com>/">原文</a>

  - type: divider
    label: "📖 本期概念速查"
    kind: primary
  - type: toc
    items:
      - label: exec_update_lock
        text: exec 期间串行化「换 mm、换凭证、换信号表」的核心锁；本次的目标是只留最小工作量在锁内。
      - label: IOCB_NOWAIT / FMODE_NOWAIT
        text: 前者是单个 I/O 请求「不能阻塞」的标记，后者是文件「支持非阻塞语义」的能力位；两者齐备，io_uring 才能内联执行而非丢给 io-wq。
      - label: internal sink pad / STREAMS
        text: V4L2 subdev 内部的数据源 pad：数据源自 subdev 内部，用 SUBDEV_S_ROUTING 开关到 source pad 的路由，访问需 STREAMS client capability。
      - label: CRSM
        text: 通用裸 sensor 配置模型（common raw sensor model）：binning、subsampling、FLL/LLP 帧率控制等能力用统一控制项表达。
      - label: PSP
        text: packet security protocol，netdev 的内联数据包加解密框架；本轮把 association 从 TCP socket 解绑，供转发流量使用。
      - label: TPH
        text: PCIe TLP Processing Hints：设备在 TLP 里携带 steering tag 提示缓存放置；VFIO 本轮把它暴露给虚机。
      - label: TSYNC
        text: Landlock/seccomp 这类「作用到整个线程组」的接口，通过 task work 让每个兄弟线程各自执行操作。

  - type: closing
    tagline: "如果对你有用，点个赞，或转给需要的朋友。"
    source: "数据来源：lore.kernel.org（全内核 13 列表）· 北京时间"
---
