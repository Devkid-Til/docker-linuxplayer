---
title: "SCHED_DEADLINE 带宽记账 58 补丁大修；锁里碰页错误，Linus 想要的是静态分析"
date: "2026-12-15"
desc: "deadline 调度带宽账本 v16 修 42 个 bug；lockdep RFC 拦锁内页错误，Linus 偏好静态源码扫描。"
column: "daily"
tags: ["sched", "mm", "net", "media", "DRM", "fs", "block", "LSM", "Rust", "PCI", "virtio", "arch"]
blocks:
  - type: hook
    text: >-
      今天两条主线：<strong>SCHED_DEADLINE 的带宽账本迎来 58 补丁大修</strong>——v16 一口气修 42 个 bug，还带上自测；
      以及 <strong>「持锁时碰页错误」要被 lockdep 拦住</strong>，Linus 却抛出了另一个方向：静态源码分析。

  - type: image
    src: "http://kernelplayer.oss-cn-beijing.aliyuncs.com/kernel-blog/2026-12-15/cover.png"
    alt: "封面 · 12月15日 · deadline 修账与锁内页错"

  - type: divider
    label: "📊 板块活跃度"
    kind: section
  - type: image
    src: "http://kernelplayer.oss-cn-beijing.aliyuncs.com/kernel-blog/2026-12-15/board-heat.png"
    alt: "板块活跃度条形图 · 12-15 近 24h"
  - type: paragraph
    text: >-
      近 24h 各板块真实计数：net 717 · mm 438 · DRM 433 · fs 196 · rt 191 · media 123 · PCI 117 · LSM 111 · Rust 70 · block 63 · arch 14 · virtio 1（合计 2474；数据截至 12-15 06:23 北京）。
      与昨日 1223 相比全板块回升：mm 136→438、rt 61→191、DRM 168→433、Rust 22→70、fs 24→196、block 25→63、PCI 50→117；net 577→717 仍居首。
      周末低谷过后，补丁潮直接翻倍。

  - type: divider
    label: "🎬 今日导读"
    kind: primary
  - type: toc
    items:
      - label: "头条"
        text: "SCHED_DEADLINE 带宽记账 v16：58 补丁修 42 个 bug，附回归自测"
      - label: "头条"
        text: "锁里碰页错误：lockdep 想拦住，Linus 却想要静态源码分析"
      - label: "net / media"
        text: "TCP 热路径去 stack canary；subdev 核心 runtime PM 走到 v2"
      - label: "DRM"
        text: "Amlogic T7 显示 + GPU 22 补丁 RFC；RK628 视频桥 v2"
      - label: "fs / block"
        text: "fiemap 不再锁内 copy；blk-crypto 绕开 kworker"
      - label: "LSM / Rust / PCI / virtio / arch"
        text: "TPMKey 策略、kbuild 提速、PCI 资源树、virtio-pmem 还内存、LKMM MMIO"

  - type: divider
    label: "💡 今日头条"
    kind: primary

  - type: headline
    title: "SCHED_DEADLINE 的带宽账本：58 补丁 v16 一次修 42 处错账"
    meta: "〔12-14 22:45 北京〕· [PATCH v16 00/58] sched/deadline: bandwidth accounting fixes and selftests · Mathieu Desnoyers"
    points:
      - label: "现状"
        text: "SCHED_DEADLINE 按「预留了多少 runtime/period」决定准入与回收：调度器为每个 CPU 和 root domain 记带宽账（total_bw / running_bw / this_bw / extra_bw），据此决定能不能接纳 deadline 任务、SCHED_FLAG_RECLAIM 能回收多少、schedutil 该报多少频率。"
      - label: "痛点"
        text: "账一错，后果很具体：total_bw 错会让 root domain 超额接纳或错拒任务；running_bw / this_bw / extra_bw 错会带歪回收与调频；有的 bug 让任务拿到超出预留的 runtime，直接错过 deadline。更糟的三种：isolcpus=domain 且关准入时 rebuild 撞 BUG_ON；任务再也不被调度；rt_mutex 的 owner 把已退出任务当 deadline donor，KASAN 报 use-after-free。"
      - label: "方案"
        text: "v16 共 58 补丁、分 8 组：不依赖后续的修复（1–10）、root domain 记账重建（11–20）、cpuset attach（21–29）、partition/isolcpus 下的 root domain 归属（30–39）、extra_bw（40）、参数变更（41–49）、跨 rebuild 的离开任务（50–56）、收尾（57–58）；多数修复组都附了 selftest（deadline_bw_test、deadline_rebuild_test）。"
      - label: "为什么"
        text: "v16 与 v15 同批 58 补丁，修的是 Sashiko AI 评审 v15 时读出来的 bug：donor 链传递、cgroup 深树下的 O(depth³) 检查（可能 soft lockup）、x86-64 上一次除零。作者还向 Peter 提了两个成本问题（全局锁、rebuild 扫 tasklist），并问 23 个 Cc: stable 的超 100 行限制要不要改成 stable+noautosel。"
      - label: "效益"
        text: "SCHED_DEADLINE 是 PREEMPT_RT 与实时负载的地基之一；这批修完，带宽准入、回收、调频的账才自洽，而且第一次有了覆盖这些路径的回归自测。"
      - label: "下一步"
        text: "等 Peter（rtmutex 优先级继承那 3 个补丁）与 Juri 的 reviewed-by 确认；priority inheritance 的大头已按 Juri 要求拆成独立系列，本篇只留 1–3。"
    verdict: "不是新特性，是给进树多年的机制补账——想读懂「带宽记账到底在算什么」，这份 cover letter 值得当教材。"
    link: "https://lore.kernel.org/linux-rt-devel/<cover.1797258819.git.mathieu.desnoyers@efficios.com>/"

  - type: headline
    title: "持锁时碰页错误，该有人报警：Brauner 的 lockdep RFC 撞上 Linus 的「静态分析」"
    meta: "〔12-15 02:39 北京〕· [PATCH RFC 00/10] lockdep: don't allow page faults under marked locks · Christian Brauner"
    points:
      - label: "现状"
        text: "锁内碰用户内存会触发 page fault，而 page fault 可以等很久：FUSE 等用户态应答、userfaultfd 等、NFS 服务器挂了也在等。这类「持锁碰页错误」的 bug 换着文件系统、换着子系统一遍遍出现——userns、selinuxfs、net/smc、procfs、getdents 都各自修过。"
      - label: "痛点"
        text: "现在只能靠人记住「这把锁下面不能碰用户内存」，忘了也没人说。"
      - label: "方案"
        text: "10 补丁 RFC：给 lockdep 加一个高于 LD_WAIT_SLEEP 的 page-fault wait type，并让 mmap_lock 使用它；用 lockdep_set_nofault() 给锁打标——持这种锁时一旦拿 mmap_lock 或调 might_fault()，lockdep 就报 invalid wait context；同时给 x86 / arm64 / riscv 的 user_access_begin() 补上 might_fault()，先拿 namespace_sem 开刀。"
      - label: "为什么"
        text: "Linus 的回应是另一条路：他更想要源码级的静态检查——lockdep 只在跑到过的路径上生效；他想要一个能跟间接调用（operation structures）的专用 cscope，一次生成全内核锁调用图。他说已经让 Claude 拿「namespace_sem 下 copy 到用户态」做了一个 hacky trial。"
      - label: "效益"
        text: "不管走哪条路，目标都是把「持锁 + 页错误」这类死锁和卡死在提交前抓出来。"
      - label: "下一步"
        text: "RFC 还在等 Peter Zijlstra 等 lockdep 维护者的意见；Brauner 说如果有更好的方案他乐意把这版 rm -rf 掉，但想先有个能用的启发式顶上。"
    verdict: "比补丁更有意思的是：Linus 亲口说的「asked claude to prototype something」——内核对 AI 辅助静态分析最直白的一次表态。"
    link: "https://lore.kernel.org/linux-mm/<20261214-work-lockdep-nofault-v1-0-0c9180dc78a5@kernel.org>/"

  - type: divider
    label: "📰 net"
    kind: section

  - type: highlight
    title: "给 TCP/IPv4 热路径拆掉 stack canary：6 补丁改返回值、改传参"
    meta: "〔12-14 10:02 北京〕· [PATCH net-next v2 0/6] net: avoid stack canaries in TCP/IPv4 fast paths · Xuanqiang Luo"
    points:
      - label: "定位"
        text: "CONFIG_STACKPROTECTOR_STRONG 会给「有局部数组、或把局部变量地址传出去」的函数插栈 canary 读写——哪怕那条路径几乎不走；TCP/IPv4 热路径里就有这样几个函数。"
      - label: "做法"
        text: "6 补丁：mptcp_space() 的两个值改成结构体返回、ip_neigh_gw4() 改成传地址指针（对齐 gw6）、icmp_filter() 改用 pskb_may_pull()、skb_try_coalesce() 改成按值返回的 inline 包装、TCP 接收合并结果按值返回、bpf_skops_write_hdr_opt() 只在 BPF 程序预留了选项空间时才调。"
      - label: "效益"
        text: "x86_64 gcc 16.2 下相关函数不再需要 canary（clang 23、arm64 同样）；v1 实测单核 loopback 的 1 字节 TCP_RR 每千次事务少 151.8 条指令（-0.45%）。"
    relevance: "读 TCP 收包路径时的通用技巧：让热路径函数不产生 canary 条件，编译器就少插一遍检查。"
    link: "https://lore.kernel.org/netdev/<20261214020143.1677305-1-xuanqiang.luo@linux.dev>/"

  - type: highlight
    title: "没有本地 DRAM 的 ConnectX 也有 Linux 驱动：mlx5_nodnic v5"
    meta: "〔12-14 17:43 北京〕· [PATCH net-next V5 0/5] net/mlx5: Introduce mlx5_nodnic, a driver for DRAM-less NVIDIA Mellanox NIC functions"
    points:
      - label: "定位"
        text: "NODNIC（No-DRAM NIC）是 ConnectX 系列自 2015 年起就有的硬件能力：给没有本地 DRAM 的场景（嵌入式控制、管理面、pre-boot）用的轻量 NIC 功能，用 SQ/RQ/CQ 收发普通以太网帧。"
      - label: "做法"
        text: "V5 五补丁，新增 mlx5_nodnic 驱动；没有封装、没有私有协议、没有固件插手——就是标准 Ethernet。"
      - label: "效益"
        text: "此前只有非 Linux 的 OS 驱动；主线终于有入口。对嵌入式等内存受限的 ConnectX 用法多了一条路。"
    relevance: "「省掉本地 DRAM」的网卡功能设计，在嵌入式/资源受限场景少见但很实用。"
    link: "https://lore.kernel.org/netdev/<20261214094222.264902-1-tariqt@nvidia.com>/"

  - type: divider
    label: "📰 media"
    kind: section

  - type: highlight
    title: "subdev 核心 runtime PM 走到 v2：VCM 先搬进核心，sensor 也一起"
    meta: "〔12-15 06:40 北京〕· [PATCH v2 0/6] media: v4l2-subdev: Add core runtime-pm support for sensors and VCM"
    points:
      - label: "定位"
        text: "v4l2-subdev 的电源管理层：VCM（音圈马达，对焦用）与 sensor 的 runtime PM，此前由每个驱动自己 get/put。"
      - label: "做法"
        text: "v2 把 VCM 的 runtime-pm get()/sync() 搬进 v4l2-core，sensor 也一并收编（非必须，但能删掉大量样板）；新增「v4l2-async 在 subdev 注销前先放隐私灯」，并修了 pre_stream_on / post_stream_off 被调两次的 bug。已在 Acer Iconia W4-820（ov5693 + ad5823 VCM）上实测。"
      - label: "效益"
        text: "sensor 驱动不用再为 stream-on 失败手写「撤销 runtime_pm_get()」的路径；VCM 与 sensor 之间的 runtime-pm link 由核心统一处理。"
    relevance: "12-09 那条「subdev 收编电源管理」的线又往前走一步——做 sensor / VCM 驱动时这块正在往 v4l2-core 搬。"
    link: "https://lore.kernel.org/linux-media/<20261214224030.5039-1-johannes.goede@oss.qualcomm.com>/"

  - type: highlight
    title: "OmniVision OS05E10 补进主线：967 行 sensor 驱动，binding 并进 os05b10"
    meta: "〔12-14 18:51 北京〕· [PATCH v3 0/2] media: i2c: Add os05e10 camera sensor driver"
    points:
      - label: "定位"
        text: "i2c 相机 sensor 驱动与 dt-binding；OS05E10 与同族的 OS05B10 共用一份 binding 描述。"
      - label: "做法"
        text: "v3 去掉单独的 OS05E10 binding 补丁、改为并进 os05b10.yaml；新驱动 os05e10.c 约 967 行，补了 lane 校验；在 NXP i.MX8MP Verdin 上跑过 v4l2-compliance，44/44 全过。"
      - label: "效益"
        text: "OmniVision 又多一颗 sensor 进主线，同族共用一套 binding。"
    relevance: "做 camera bring-up 的参考样本：一个合格的 sensor 驱动要过哪些 v4l2-compliance 项、binding 怎么复用。"
    link: "https://lore.kernel.org/linux-media/<20261214105015.77205-1-bhavin.sharma@siliconsignals.io>/"

  - type: divider
    label: "📰 DRM"
    kind: section

  - type: highlight
    title: "Amlogic T7 补齐显示与 Mali GPU：22 补丁 RFC，先抛两个设计问题"
    meta: "〔12-15 01:23 北京〕· [RFC PATCH 00/22] Amlogic T7: display (VPU and HDMI TX) and Mali GPU · Lucas Tanure"
    points:
      - label: "定位"
        text: "Amlogic T7（A311D2）的显示与 GPU：VPU 保留 G12A 的 OSD 寄存器布局，其余全换——新 HDMI TX（不是 Synopsys 那颗）、新 HDMI PLL/PHY、安全固件管 encoder 路由、每层 OSD 带色彩矩阵。"
      - label: "做法"
        text: "22 补丁 RFC：独立的 meson T7 显示驱动（VPU、光标平面、165 MHz 内 HDMI TX）、T7 HDMI PLL/PHY/时钟、syscon、pmdomain、Khadas VIM4 的 DTS，以及 Mali-G52 的 binding/DTS（走 Panfrost）。在 VIM4 上 Plasma 1920×1080 实测。"
      - label: "效益"
        text: "T7 的显示与 GPU 第一次有完整主线路径；但 binding 定 ABI 前，作者先要社区回答两问：新驱动还是扩 meson-drm？VPU 与 HDMI TX 一个节点还是拆 drm bridge？"
    relevance: "非 Rockchip 平台显示 bring-up 的架构取舍样本：作者强调走 clock / PHY / pmdomain / syscon 框架，不直接碰别的块寄存器。"
    link: "https://lore.kernel.org/dri-devel/<20261213100421.907799-1-tanure@linux.com>/"

  - type: highlight
    title: "Rockchip RK628 视频桥 v2：HDMI RX → 双路 LVDS 的 DRM bridge"
    meta: "〔12-15 02:33 北京〕· [PATCH v2 0/2] drm/bridge: Add Rockchip RK628 video interface bridge support"
    points:
      - label: "定位"
        text: "RK628（D/F）是多接口视频桥（HDMI 1.4/2.0 RX/TX、并行 RGB、LVDS、MIPI DSI/CSI 等）；v2 先做 HDMI RX → 单/双路 LVDS TX。"
      - label: "做法"
        text: "2 补丁：按整颗芯片写的 dt-binding（port@0..4、供电、参考时钟、中断、reset）+ atomic DRM bridge 驱动 rockchip-rk628.c；在 NXP i.MX8MP 上驱动 1920×1080 双路 LVDS 屏验证。"
      - label: "效益"
        text: "Rockchip 的桥芯片首次有主线 DRM 驱动；binding 为未来接口预留，不用改 ABI。"
    relevance: "RK628 常给 Rockchip/NXP 板接 LVDS 屏——和你的 DRM bridge / 显示链路方向直接相关。"
    link: "https://lore.kernel.org/dri-devel/<20261214183334.133780-1-gianfranco.mariotti94@gmail.com>/"

  - type: divider
    label: "📰 mm"
    kind: section

  - type: highlight
    title: "arm64 的「假 PMD 故障」多刷了隔壁 PMD：传参前先 & PMD_MASK"
    meta: "〔12-14 14:43 北京〕· [PATCH] mm: fix excessive TLB flush for spurious PMD faults · Jinjiang Tu"
    points:
      - label: "定位"
        text: "mm 的 spurious fault 路径：页表没变但 TLB 还挂着旧项时的假故障。arm64 走 flush_tlb_fix_spurious_fault_pmd()，按 PMD_SIZE 步长刷 TLB。"
      - label: "做法"
        text: "vmf->address 只保证 PAGE 对齐、不保证 PMD 对齐，而 __flush_tlb_range() 会把起止地址向 stride 取整——于是每次刷的是相邻的两个 PMD。改成传 address & PMD_MASK（宏里也补了括号）。"
      - label: "效益"
        text: "刷 TLB 的范围减半；修的是 752a0d1d483e（arm64: mm: Provide level hint for flush_tlb_page()）引入的过度刷新，2 行改动。"
    relevance: "arm64 MM 里「API 只承诺 PAGE 对齐，底层按 PMD 步长取整」的典型坑。"
    link: "https://lore.kernel.org/linux-mm/<20261214064307.465223-1-tujinjiang@huawei.com>/"

  - type: highlight
    title: "KASAN 给稀疏 vmalloc 区共享影子页：一页只读别名顶一整片 shadow"
    meta: "〔12-14 07:02 北京〕· [PATCH 0/4] kasan: share shadow pages for sparse vmalloc areas · Enzo Venturi"
    points:
      - label: "定位"
        text: "Generic KASAN + CONFIG_KASAN_VMALLOC 下，kasan_populate_vmalloc() 会为整个保留虚拟区每 8 个数据页分配一个 shadow 物理页——哪怕这片 vmalloc 区很稀疏。"
      - label: "做法"
        text: "4 补丁：当稀疏区域内部的 shadow 生命周期一致时，用一张引用计数的 order-0 页做其全部内部 PTE 的只读别名（try_get_page 计引用）；激活/移除用 __vmalloc_to_page() 就地在 direct map 改内容、不换 PTE；未对齐边界、cache 别名、引用逼近上限等回退旧的可写 shadow。自带 KASAN 测试与 BPF arena selftest。"
      - label: "效益"
        text: "稀疏 vmalloc 区的 KASAN 影子内存从「面积 × 1/8」降到「最多一页」；BPF arena 这类大而稀疏的映射受益最直接。"
    relevance: "开 KASAN 的调试内核内存吃紧时，影子页是常被忽略的大头。"
    link: "https://lore.kernel.org/linux-mm/<20261213-kasan-sparse-shadow-v1-0-9d0de5194925@enzoventuri.com>/"

  - type: divider
    label: "📰 fs"
    kind: section

  - type: highlight
    title: "FIEMAP 不再在文件系统锁里 copy 给用户态：VFS 统一挪到锁外，9 补丁"
    meta: "〔12-15 00:36 北京〕· [PATCH 0/9] fs: don't copy fiemap extents to userspace under filesystem locks · Christian Brauner"
    points:
      - label: "定位"
        text: "FIEMAP ioctl 查文件 extent 布局：此前每个 extent 都在 ->fiemap() 里直接 copy_to_user()，copy 引发的 page fault 发生在文件系统仍持锁时（ext4 的 inode_lock_shared、xfs 的 iolock，nilfs2 甚至 inode_lock）；目录路径还拿着 i_rwsem。"
      - label: "做法"
        text: "VFS 统一处理：fiemap_fill_next_extent() 先把 extent 攒进内核里一页的缓冲（和 btrfs 同款），等 ->fiemap() 返回、锁都放了，再 copy 到用户态；满了就带着「最后一条 extent 之后」的范围再调一次。顺手删掉 btrfs / ocfs2 / gfs2 三处 workaround，补 selftest。"
      - label: "效益"
        text: "同一类 bug 已经在三个文件系统各修过一次，这次在 VFS 根除；10 万个 extent 的映射 ext4 快 6%、xfs 快 12%（每页一次 copy 而不是每条一次）。"
    relevance: "「锁内不能碰用户内存」——和今天 lockdep 头条是同一条原则的另一种修法。"
    link: "https://lore.kernel.org/linux-fsdevel/<20261214-work-fiemap-kbuf-v1-0-f7b64765130b@kernel.org>/"

  - type: divider
    label: "📰 block"
    kind: section

  - type: highlight
    title: "blk-crypto 绕开 kworker：keyslot 无锁查，小读就地解密"
    meta: "〔12-14 10:27 北京〕· [PATCH 0/5] blk-crypto: Avoid kworker overhead and optimize keyslot lookups · Eric Biggers"
    points:
      - label: "定位"
        text: "块层内联加密 blk-crypto 的软件回退（blk-crypto-fallback）：没有 inline 加密硬件的机器上，fscrypt 的文件内容解密就走它——每个读完的 READ bio 都被丢给 unbound workqueue。"
      - label: "做法"
        text: "5 补丁：keyslot 查找改用 RCU + hlist_nulls（无锁，也支持原子上下文）；加 blk_crypto_try_get_keyslot()；小 bio 的 fallback 解密改为 inline 或 softirq（严格大小上限 + need_resched() 检查）；大读、深队列、keyslot miss 仍退 kworker；补 KUnit 测试。"
      - label: "效益"
        text: "Eric Biggers 的实测（4 vCPU KVM、ext4 fscrypt AES-256-XTS、fio --direct=1）：4K 随机读 QD=1 在 null_blk inline softirq 下 +1201% IOPS（p99 18.3→1.32 µs）；CPU 负载下 virtio-blk 场景 +5562% IOPS；128K 顺序读不变。"
    relevance: "没有 inline crypto 硬件的设备上，fscrypt 的软件解密一直是隐藏成本——这个补丁砍掉一大块。"
    link: "https://lore.kernel.org/linux-block/<20261214022608.72385-1-ebiggers@kernel.org>/"

  - type: divider
    label: "📰 LSM"
    kind: section

  - type: highlight
    title: "KEYS trusted v2：把 TPMKey 文件（密钥 + 策略）交给内核自己回放"
    meta: "〔12-14 10:16 北京〕· [PATCH v2 00/32] KEYS: trusted: Embedded TPMKey policy · Jarkko Sakkinen"
    points:
      - label: "定位"
        text: "trusted keys 的 PCR-bound 解锁流程：今天 initramfs 自己建 TPM policy session，再把 handle 用 policyhandle= 传给内核。"
      - label: "做法"
        text: "v2 32 补丁：initramfs 直接加载 TPMKey 文件（封好的磁盘密钥 + policy 命令）；内核把 policy digest 与对象 public area 的 authPolicy 比对，并在自己的 session 里重放命令。覆盖 hierarchy parents、4 种哈希算法、嵌套 PolicyOR。"
      - label: "效益"
        text: "作者意在给 TPMKey 草案找歧义：多个独立实现互算，已经发现 PolicyPCR / PolicyCounterTimer 的线格式与 policy digest 顺序不一致（建议写进草案）。"
    relevance: "dm-crypt + trusted key + TPM 的全盘加密解锁链路；做安全启动 / 加密存储时用得上。"
    link: "https://lore.kernel.org/linux-security-module/<20261214021420.1799762-1-jarkko@kernel.org>/"

  - type: divider
    label: "📰 Rust"
    kind: section

  - type: highlight
    title: "kbuild 提速 v8：allmodconfig 快 36%，增量快 70%，noop 快 90%"
    meta: "〔12-14 22:44 北京〕· [PATCH v8 0/7] kbuild: significantly speed up kernel builds · Luis Chamberlain"
    points:
      - label: "定位"
        text: "kbuild 自己：内核构建时间里有一大堆单线程瓶颈（依赖检查、modpost、模块收尾、Rust crate）。"
      - label: "做法"
        text: "7 补丁：按 object 记 list/composite 状态、新增 depcheck 比时间戳、modpost 缓存 section relocation 状态、用汇编发 module descriptors、批量模块收尾、Rust exports.o 依赖生成头、Rust crate 与其余构建并行。"
      - label: "效益"
        text: "作者实测 allmodconfig 最多快 36%、增量最多 ~70%、noop 最多 ~90%；「所有测过的设备都变快」。"
    relevance: "对天天重编内核的人是今天最实在的补丁。"
    link: "https://lore.kernel.org/rust-for-linux/<20261214-build-speedup-v8-0-166975741d62@kernel.org>/"

  - type: divider
    label: "📰 virtio"
    kind: section

  - type: highlight
    title: "virtio-pmem / device-dax 终于能还内存：fallocate 打通到 host"
    meta: "〔12-14 11:04 北京〕· [PATCH 0/7] virtio-pmem & device-dax: host-backed range discard via fallocate() / MADV_REMOVE · Sourav Panda"
    points:
      - label: "定位"
        text: "guest 里的 device-dax on top of virtio-pmem 是便宜的大堆：1G 对齐下每 GiB 只花 ~4K struct page（不是 16M），映射是 PUD。但它只增不减——对 /dev/daxX.Y 调 fallocate() 直接 -ENODEV，用户碰过的页 host 一直背着。"
      - label: "做法"
        text: "7 补丁打通：vfs_fallocate / dax_fallocate（先挡 page fault，zap 覆盖对齐的映射，还有引用就 -EBUSY）→ nvdimm_discard() → virtio-pmem 新增 DISCARD 请求 {offset,len} → VMM 在 backing file 打洞。粒度是 host 能释放的最小单位（如 hugetlbfs 的 2M），不是 guest 映射的大小。"
      - label: "效益"
        text: "guest 能把内存还给 host（MADV_REMOVE 亦可），内存超卖 / 弹性场景下 virtio-pmem 才真正可回收。"
    relevance: "虚拟化内存的返还路径；对内存热插拔和粒度设计有参考。"
    link: "https://lore.kernel.org/linux-mm/<20261214030448.2826328-1-souravpanda@google.com>/"

  - type: divider
    label: "📰 arch"
    kind: section

  - type: highlight
    title: "LKMM 要不要加 MMIO 扩展？给 readX()/writeX() 的 CPU 侧顺序建模"
    meta: "〔12-14 15:12 北京〕· [RFC] Interest in an MMIO extension for LKMM? · Wayne Yan"
    points:
      - label: "定位"
        text: "LKMM（tools/memory-model 的 litmus 测试 + cat 模型）目前只描述普通内存；readX()/writeX() 与 IO barrier 的跨 CPU 顺序保证没有模型可测。"
      - label: "做法"
        text: "RFC：把 MMIO 规则放进单独的 mmio.cat/mmio.bell，在 linux-kernel.cat 开头 include；同时要改原模型，把 SMP barrier 和 RCU 限定到 RAM 操作，并把额外顺序保证并进 hb 与 propagation。当前简化：litmus 里所有 MMIO 位置视为同一个外围设备。"
      - label: "效益"
        text: "如果社区接受，驱动里读写寄存器的顺序约束就能像普通内存那样用 litmus 验证；作者来问两个问题：要不要收？门槛是什么？"
    relevance: "读 / 写寄存器语义第一次有机会变成可机器检验的模型。"
    link: "https://lore.kernel.org/linux-arch/<20261214071228.2916330-1-wayneyan@google.com>/"

  - type: divider
    label: "📰 PCI"
    kind: section

  - type: highlight
    title: "PCI 资源释放不能再把子资源连带放掉：pci_release_resource() 拒绝有子节点的资源"
    meta: "〔12-15 03:33 北京〕· [PATCH v3 00/16] PCI: Resource release fixes and improvements · Ilpo Järvinen"
    points:
      - label: "定位"
        text: "PCI 资源树：释放一个 bridge window 时，它下面的子资源（包括驱动请求的 region）也被顺手带走，等窗口被重新分配后就污染了资源树。"
      - label: "做法"
        text: "v3 16 补丁：pci_release_resource() 直接拒绝有孩子的资源；新增 pci_release_resource_tree()，只释放 PCI 自己的资源树；检查与释放都在 resource_lock 下完成（资源核心暴露这把锁）。"
      - label: "效益"
        text: "最直接的影响是驱动主动做的 BAR resize：窗口下面有额外资源时不会再悄悄失败；它也是「给已分配的 bridge window 重新定尺寸」的前置。"
    relevance: "PCI 资源树和 BAR resize 的底层规则——做 PCIe / GPU 资源分配时绕不开。"
    link: "https://lore.kernel.org/dri-devel/<20261214193310.1954-1-ilpo.jarvinen@linux.intel.com>/"

  - type: more
    title: "更多动态"
    items:
      - link: "https://lore.kernel.org/linux-mm/<20261214-cleanup-inactive-mm-maintainers-v2-0-01225afefe67@kernel.org>/"
        text: "MAINTAINERS 清理不活跃的 mm 维护者与评审者 v2（13 补丁，回帖讨论热闹）"
        time: "12-14 18:13"
      - link: "https://lore.kernel.org/linux-mm/<20261214022125.150073-1-surenb@google.com>/"
        text: "VMA locking API cleanup：4 补丁整理 VMA 锁接口"
        time: "12-14 10:21"
      - link: "https://lore.kernel.org/linux-mm/<cover.1797230276.git.zhuhui@kylinos.cn>/"
        text: "vmscan 修 MGLRU reclaim 扫描记账（v2）"
        time: "12-14 15:59"
      - link: "https://lore.kernel.org/linux-mm/<20261214-hugetlb_private_truncate-v1-0-15536421e57f@kernel.org>/"
        text: "hugetlb 修私有映射截断（0/3）"
        time: "12-15 04:16"
      - link: "https://lore.kernel.org/netdev/<20261214-b4-pr60-v3-0-2dacf1c4d348@amd.com>/"
        text: "ionic 修 PCI reset 时寄存器读与 BAR unmap 的竞态（v3）"
        time: "12-15 03:50"
      - link: "https://lore.kernel.org/netdev/<20261215-vsock-l2-v3-0-5baf349c006b@gmail.com>/"
        text: "vsock 把排队的 skb 计入 memory cgroup（v3）"
        time: "12-15 01:36"
      - link: "https://lore.kernel.org/netdev/<QDISC-TIAE.v4.r0.20261214094809@mojatatu.com>/"
        text: "net/sched 给 deficit-refill 出队循环加界（v4）"
        time: "12-14 23:59"
      - link: "https://lore.kernel.org/netdev/<20261214173815.1457826-1-wens@kernel.org>/"
        text: "stmmac 修 DMA threshold 与 TX underflow（0/6）"
        time: "12-15 01:38"

  - type: more
    title: "更多动态（续）"
    items:
      - link: "https://lore.kernel.org/linux-media/<20261214-contig-buf-fix-v3-1-3a6a297ca6ca@kernel.org>/"
        text: "camss 回退 sg 缓冲 v3：有 IOMMU 时重新走 sg"
        time: "12-15 01:11"
      - link: "https://lore.kernel.org/dri-devel/<20261214-kalambo-gpu-v1-0-9a526e4d34fc@oss.qualcomm.com>/"
        text: "drm/msm 新增 Kalambo GPU 支持（0/3）"
        time: "12-14 22:38"
      - link: "https://lore.kernel.org/dri-devel/<20261214-amdgpu-devcoredump-fixes-v5-0-20eb1499f00b@gmail.com>/"
        text: "amdgpu devcoredump 与 reset 修复（v5）"
        time: "12-15 05:10"
      - link: "https://lore.kernel.org/linux-fsdevel/<20261214-feat-freeze-gp-v1-0-8d918c36ad7f@linux.dev>/"
        text: "freeze_super() 的 grace period 并发化（0/2）"
        time: "12-14 20:40"
      - link: "https://lore.kernel.org/rust-for-linux/<20261212-binder-batch3-2-functional-v1-20261212-v1-0-e9727a54c222@gmail.com>/"
        text: "rust_binder 对齐 userspace ABI 标识与错误码（0/4）"
        time: "12-14 22:42"
      - link: "https://lore.kernel.org/linux-pci/<20261214182938.3188494-1-dmatlack@google.com>/"
        text: "liveupdate PCI 自测 v2：18 补丁再发"
        time: "12-15 02:30"
      - link: "https://lore.kernel.org/lkml/<20261214204250.1165227-1-svens@linux.ibm.com>/"
        text: "s390 加速器驱动 ibm-sfa v3（0/3）"
        time: "12-15 04:43"
      - link: "https://lore.kernel.org/virtio-dev/<20261209164510.4145983-1-keiichiw@google.com>/"
        text: "lean-virtio：VIRTIO 1.4 的可执行 Lean 4 规范（低频列表）"
        time: "12-10 00:45"

  - type: divider
    label: "📌 机制雷达：8 条跨域大改动"
    kind: primary
  - type: toc
    items:
      - label: "SCHED_DEADLINE 带宽记账"
        text: "58 补丁 v16：修 42 个记账 bug，附 deadline_bw_test 自测 · <a href=\"https://lore.kernel.org/linux-rt-devel/<cover.1797258819.git.mathieu.desnoyers@efficios.com>/\">原文</a>"
      - label: "lockdep page-fault wait type"
        text: "lockdep_set_nofault() 标记「持锁不许碰页错误」；Linus 更想要静态分析 · <a href=\"https://lore.kernel.org/linux-mm/<20261214-work-lockdep-nofault-v1-0-0c9180dc78a5@kernel.org>/\">原文</a>"
      - label: "FIEMAP 出锁 copy"
        text: "VFS 统一把 extent copy 挪到 ->fiemap() 返回之后 · <a href=\"https://lore.kernel.org/linux-fsdevel/<20261214-work-fiemap-kbuf-v1-0-f7b64765130b@kernel.org>/\">原文</a>"
      - label: "v4l2-subdev runtime PM"
        text: "VCM 与 sensor 的电源管理收进 v4l2-core（v2） · <a href=\"https://lore.kernel.org/linux-media/<20261214224030.5039-1-johannes.goede@oss.qualcomm.com>/\">原文</a>"
      - label: "virtio-pmem discard"
        text: "fallocate / MADV_REMOVE 打通到 host backing · <a href=\"https://lore.kernel.org/linux-mm/<20261214030448.2826328-1-souravpanda@google.com>/\">原文</a>"
      - label: "blk-crypto 去 kworker"
        text: "keyslot 无锁 + 小读就地解密 + KUnit · <a href=\"https://lore.kernel.org/linux-block/<20261214022608.72385-1-ebiggers@kernel.org>/\">原文</a>"
      - label: "Amlogic T7 显示/GPU"
        text: "22 补丁 RFC：T7 VPU + HDMI TX + Mali-G52 · <a href=\"https://lore.kernel.org/dri-devel/<20261213100421.907799-1-tanure@linux.com>/\">原文</a>"
      - label: "LKMM MMIO 扩展"
        text: "readX()/writeX() 的 CPU 侧顺序保证进 litmus 模型 · <a href=\"https://lore.kernel.org/linux-arch/<20261214071228.2916330-1-wayneyan@google.com>/\">原文</a>"

  - type: divider
    label: "📖 本期概念速查"
    kind: primary
  - type: toc
    items:
      - label: "SCHED_DEADLINE"
        text: "按 runtime/period 预留 CPU 带宽的实时调度类；准入与回收都靠 root domain 的带宽账。"
      - label: "root domain"
        text: "一组无相互制约的 CPU；deadline 的 total_bw 等带宽账以它为单位记。"
      - label: "0-lag time"
        text: "deadline 任务「走完最后一个运行周期」的时刻；判断离开任务何时不再占带宽用它。"
      - label: "lockdep wait type"
        text: "lockdep 按等待类别（spinlock / mutex / sleep）检查上下文；本期新增 page-fault wait type，用来判「持锁不许页错误」。"
      - label: "might_fault()"
        text: "内核里告诉「这里可能访问用户内存」的钩子；lockdep 借它把 page fault 纳入检查。"
      - label: "FIEMAP"
        text: "ioctl：查文件物理 extent 布局。修复后 extent 先攒内核缓冲，出锁再 copy_to_user。"
      - label: "blk-crypto / keyslot"
        text: "块层内联加密框架；keyslot 是密钥槽，查找原本要拿全局 rw_semaphore。"
      - label: "stack canary"
        text: "编译器的栈溢出探测器：函数有局部数组或被取地址的栈变量时，进出都插读写检查。"
      - label: "VCM"
        text: "音圈马达（voice coil motor）：镜头对焦驱动，和 sensor 共处一条 v4l2 subdev 供电链。"
      - label: "NODNIC"
        text: "ConnectX 的 No-DRAM NIC 能力：无本地 DRAM 的轻量 NIC 功能，收发标准以太网帧。"
      - label: "LKMM"
        text: "Linux 内核内存模型（tools/memory-model）；用 cat 模型 + litmus 测试描述并发语义。"

  - type: closing
    tagline: "如果对你有用，点个赞，或转给需要的朋友。"
    source: "数据来源：lore.kernel.org（全内核 13 列表）· 北京时间"
---
