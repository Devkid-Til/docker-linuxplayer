---
title: "术语卡：lockdep_set_nofault()、extent、NODNIC、bandwidth accounting——四张卡，四种边界"
date: "2026-12-15"
desc: "今日重点：术语卡——四张从 12-14/15 真实补丁邮件拔出来的卡片：lockdep 的页错误等待类型、文件映射的 extent、无 DRAM 的 NODNIC、SCHED_DEADLINE 的带宽账。每张配一句可背原文，链接直达具体那一帖。"
column: "english"
focus: "术语卡"
tags: ["术语卡", "地道表达"]
blocks:
  - type: hook
    text: >-
      <strong>今日重点：🗂️ 术语卡</strong>——术语不背字典，背<strong>补丁里的那一句</strong>。
      今天四张卡取自 12-14/15 radar 的四条真实邮件：lockdep 新加的 <strong>wait type</strong> 与 <code>lockdep_set_nofault()</code>、
      文件映射的 <strong>extent</strong>、无本地 DRAM 的网卡功能 <strong>NODNIC</strong>、
      以及 SCHED_DEADLINE 的 <strong>bandwidth accounting</strong>。
      四张卡的原文链接都指向具体那一帖（不是系列封面）；读完你会发现，四个名字本身就各是一句定义。

  - type: divider
    label: "🗂️ 卡一：lockdep_set_nofault() —— 持这把锁，别碰 page fault"
    kind: primary

  - type: highlight
    title: "lockdep_set_nofault() · 持锁不许页错误的标记"
    meta: >-
      linux-mm · [PATCH RFC 06/10–07/10] lockdep: add a wait type for page faults / add lockdep_set_nofault() · Christian Brauner · 〔12-15 02:39 北京〕
    points:
      - label: "原文 · 定义"
        text: >-
          <em>A lock that is marked with lockdep_set_nofault() is a sleeping lock that doesn't allow page faults while it is held</em>
      - label: "原文 · 动机"
        text: >-
          <em>The wait types tell lockdep what may be waited for while a lock is held: nothing, a spinning lock, a lock that sleeps on PREEMPT_RT or a sleeping lock. A page fault doesn't fit in. It may sleep but it may also wait for userspace for as long as userspace wants it to, e.g., when the memory is backed by a FUSE filesystem or registered with userfaultfd.</em>
      - label: "拆解"
        text: >-
          <strong>wait type</strong>（等待类型）是 lockdep 给每把锁打的标签：描述「持着这把锁时还允许等什么」。
          原有四档——什么都不能等、自旋锁、PREEMPT_RT 上会睡的锁、睡眠锁——装不下 page fault（页错误）：
          它可能睡，也可能被 userspace 拖任意久（FUSE 应答、userfaultfd）。
          这个 RFC 在 <code>LD_WAIT_SLEEP</code> 之上新增一档 <code>LD_WAIT_FAULT</code>，让 <code>mmap_lock</code> 用它；
          再用 <code>lockdep_set_nofault()</code> 给「不该跨着 page fault 持有」的锁打标：
          别的睡眠锁仍可拿，但只要拿 <code>mmap_lock</code> 或调 <code>might_fault()</code>，lockdep 就报 <code>invalid wait context</code>。
          <strong>no + fault</strong>：名字直接说「这把锁下不许缺页」。第一个被标的是全局的 <code>namespace_sem</code>。
      - label: "记忆钩子"
        text: >-
          等待档位在 LD_WAIT_SLEEP 之上多了一档 LD_WAIT_FAULT；
          <code>lockdep_set_nofault()</code> = 「持这把锁时别 page fault，缺页必报」。
      - label: "语境翻译"
        text: >-
          wait type 译「等待类型」（不是「等待时间」）；page fault 译「页错误」；sleeping lock 译「睡眠锁」；
          invalid wait context 译「无效等待上下文」（lockdep 的告警语）；held across a page fault 译「跨页错误持有」（持有到缺页处理完）；
          <code>might_fault()</code> 是「这里可能缺页」的标注函数，保留函数名；
          <code>PREEMPT_RT</code> 是实时内核补丁集，保留原名（「在 PREEMPT_RT 上会睡的锁」指它在 RT 下变为可睡锁）。
    relevance: >-
      「持锁时不能碰用户内存」是文件系统、media 里反反复复的一类 bug；这套机制把它变成 lockdep 能查的约束——
      读 V4L2 / fs 的 <code>copy_to_user()</code> 路径时用得上。
    link: "https://lore.kernel.org/linux-mm/<20261214-work-lockdep-nofault-v1-7-0c9180dc78a5@kernel.org>/"

  - type: paragraph
    text: >-
      为什么值得单加一档？封面信把场景写得很直白：<em>A page fault on user memory can take arbitrary amounts of time. If the memory is backed by a FUSE filesystem or registered with userfaultfd the fault only returns when userspace wants it to. A dead NFS server does the same. A lock that's held across such a fault is held just as long and everyone who needs it is blocked.</em>
      现状是只能靠人记：<em>Currently we have to go and remember which locks must never be held across a page fault and nothing notices when we don't. So let's teach lockdep about it.</em>
      <a href="https://lore.kernel.org/linux-mm/&lt;20261214-work-lockdep-nofault-v1-0-0c9180dc78a5@kernel.org&gt;/">🔗 封面 00/10</a> ·
      <a href="https://lore.kernel.org/linux-mm/&lt;20261214-work-lockdep-nofault-v1-6-0c9180dc78a5@kernel.org&gt;/">🔗 06/10 原文</a>

  - type: divider
    label: "🗂️ 卡二：extent —— 文件映射「连续的一段」"
    kind: section

  - type: highlight
    title: "extent · 文件映射的连续区间"
    meta: >-
      linux-fsdevel · [PATCH 0/9] fs: don't copy fiemap extents to userspace under filesystem locks · Christian Brauner · 〔12-15 00:36 北京〕
    points:
      - label: "原文 · 定义"
        text: >-
          <em>FS_IOC_FIEMAP copies every extent to userspace from inside -&gt;fiemap(). So the copy and with it any page fault on the caller's extent array happens under whatever the filesystem holds at that point.</em>
      - label: "原文 · 原则"
        text: >-
          <em>We should avoid taking page faults under filesystem locks. A page fault can take a very long time. It can wait for reclaim, for a memcg that's at its limit, for a FUSE server or for userfaultfd. And everyone who needs the lock waits.</em>
      - label: "拆解"
        text: >-
          <strong>extent</strong> 是文件映射里「连续的一段」：一条 extent 说清一段逻辑区间对应到哪段物理块。
          <code>FS_IOC_FIEMAP</code> 这个 ioctl 不逐块（bmap 那种）回报，而是返回一张 <strong>extent 数组</strong>。
          问题在「报」的方式：原来文件系统的 <code>-&gt;fiemap()</code> 回调里直接 <code>copy_to_user()</code>，
          一旦用户态那块 extent 数组触发 page fault（可以等 reclaim、等 memcg、等 FUSE 或 userfaultfd），
          文件系统当时持的锁就被一直握着。
          这个 9 补丁系列改成：先把 extent 攒进一页的内核缓冲，等 <code>-&gt;fiemap()</code> 返回、锁都放了再拷给用户态。
      - label: "记忆钩子"
        text: >-
          「extent = 一段连续映射」（不是「程度」）。fiemap 的返回值是一张 extent 数组：
          一条 extent = 一段「逻辑区间 → 物理块」的连续映射。
      - label: "语境翻译"
        text: >-
          extent 译「映射区间 / 区段」；extent array 译「extent 数组」；<code>-&gt;fiemap()</code> 译「文件系统的 fiemap 回调」；
          prealloc extent 译「预分配区间」；delalloc range 译「延迟分配区间」；
          <code>inode_lock_shared()</code> / <code>i_rwsem</code> 是 inode 的共享锁 / 读写信号量，保留原名。
    relevance: >-
      用 <code>filefrag</code> 看文件碎片、读 <code>FIEMAP</code> 输出时，每一行就是一个 extent；
      和今天的 lockdep 头条是同一条原则的另一种修法：锁内别碰用户内存。
    link: "https://lore.kernel.org/linux-fsdevel/<20261214-work-fiemap-kbuf-v1-0-f7b64765130b@kernel.org>/"

  - type: paragraph
    text: >-
      收益写着具体数字：<em>Mapping a file with 100000 extents is about 6% faster on ext4 and about 12% faster on xfs because we do one copy_to_user() per page of extents instead of one per extent.</em>
      做法在 5/9 里讲得最透：<em>Fix this in the VFS for all filesystems. Let fiemap_fill_next_extent() store the extents in a kernel buffer and copy them to userspace after -&gt;fiemap() returned when the filesystem doesn't hold any locks anymore.</em>
      <a href="https://lore.kernel.org/linux-fsdevel/&lt;20261214-work-fiemap-kbuf-v1-5-f7b64765130b@kernel.org&gt;/">🔗 5/9 原文</a>

  - type: divider
    label: "🗂️ 卡三：NODNIC —— No-DRAM NIC，没有本地 DRAM 的网卡功能"
    kind: section

  - type: highlight
    title: "NODNIC · No-DRAM NIC（无 DRAM 的网卡功能）"
    meta: >-
      netdev · [PATCH net-next V5 0/5] net/mlx5: Introduce mlx5_nodnic, a driver for DRAM-less NVIDIA Mellanox NIC functions · Tariq Toukan · 〔12-14 17:43 北京〕
    points:
      - label: "原文 · 定义"
        text: >-
          <em>This series by Shahar introduces mlx5_nodnic, a Linux driver for the NODNIC (No-DRAM NIC) hardware interface present in Mellanox/NVIDIA ConnectX-family ASICs since 2015.</em>
      - label: "原文 · 定位"
        text: >-
          <em>It defines a lightweight NIC function intended for contexts where local DRAM is unavailable or too costly: embedded controllers, management planes, pre-boot environments, or any resource-constrained instantiation of a ConnectX NIC.</em>
      - label: "拆解"
        text: >-
          <strong>NODNIC = No-DRAM NIC</strong>——名字展开就是定义。它是一块轻量的 NIC function（PCI 意义上的「功能」），
          面向本地 DRAM 不可得或太贵的场景：嵌入式控制器、管理面、pre-boot 环境。
          收发走的还是普通 Ethernet 帧（SQ/RQ/CQ）：<em>There is no encapsulation, no private protocol, and no FW interposition: packets are forwarded as standard Ethernet between whatever peers are connected to the function.</em>
          命令面走 <strong>VSC</strong>（PCI Vendor Specific Capability，厂商专用能力）——在 PCI 配置空间上读写，
          而不是 mlx5_core 那套 DMA 命令接口——这是它能在没有可靠 DMA 的环境里活下来的原因。
      - label: "记忆钩子"
        text: >-
          NO + DRAM + NIC 三段拼起来就是答案；标题里的 <strong>DRAM-less</strong> 就是「无 DRAM 的」。
          见到 NODNIC，先想到「没有那块内存的网卡」。
      - label: "语境翻译"
        text: >-
          NIC function 译「NIC 功能」（function 取 PCI 意义，不是「函数」）；DRAM-less 译「无 DRAM 的」；
          management plane 译「管理面」；pre-boot environment 译「预启动环境」；
          first-class hardware capability 译「原生（一等）硬件能力」；Vendor Specific Capability (VSC) 译「厂商专用能力」。
    relevance: >-
      「省掉本地 DRAM」的硬件设计对嵌入式 / 资源受限的场景很实用；
      mlx5_nodnic 也是主线第一次有这类网卡功能的驱动入口。
    link: "https://lore.kernel.org/netdev/<20261214094222.264902-1-tariqt@nvidia.com>/"

  - type: paragraph
    text: >-
      为什么不合进 mlx5e？封面信把理由说得很干脆：<em>NODNIC uses PCI Vendor Specific Capability (VSC) for command operations - reads and writes over PCI config space - instead of the DMA-based command interface used by mlx5_core.</em>
      两条命令路径根本不相容；驱动对外也只暴露一个普通 netdev：<em>The driver exposes a plain netdev with no private uAPI, no ioctls and no vendor-specific configuration surface.</em>
      <a href="https://lore.kernel.org/netdev/&lt;20261214094222.264902-1-tariqt@nvidia.com&gt;/">🔗 封面 0/5</a>

  - type: divider
    label: "🗂️ 卡四：bandwidth accounting —— SCHED_DEADLINE 的带宽账本"
    kind: section

  - type: highlight
    title: "bandwidth accounting · SCHED_DEADLINE 的带宽记账"
    meta: >-
      linux-rt-devel · [PATCH v16 00/58] sched/deadline: bandwidth accounting fixes and selftests · Mathieu Desnoyers · 〔12-14 22:45 北京〕
    points:
      - label: "原文 · 定义"
        text: >-
          <em>Most of the bugs are in the bandwidth accounting. Some leave total_bw of a root domain wrong. The root domain then admits deadline tasks beyond its capacity, or refuses tasks that would fit. Others leave running_bw, this_bw or extra_bw of a runqueue wrong.</em>
      - label: "原文 · 后果"
        text: >-
          <em>SCHED_FLAG_RECLAIM tasks then reclaim too much or too little, and schedutil can keep a raised minimum frequency. The other bugs give a task more runtime than its reservation. Deadline tasks can then miss their deadlines.</em>
      - label: "拆解"
        text: >-
          <strong>bandwidth accounting</strong>（带宽记账）是 SCHED_DEADLINE（期限调度）准入与回收的依据：
          root domain 记 <code>total_bw</code>（当前已分配的带宽），runqueue 记 <code>running_bw</code>（活跃带宽）、
          <code>this_bw</code>（归属该 rq 的任务总带宽）、<code>extra_bw</code>（额外可回收带宽）。
          账记错了，<strong>admission control</strong>（准入控制）就会超额收下 deadline 任务、或拒绝本来放得下的任务；
          <code>running_bw</code> 等记错了，<code>SCHED_FLAG_RECLAIM</code> 回收多了/少了，schedutil 还会把最低频率顶住。
          <code>bw</code> 就是 bandwidth 的缩写；四本账的字段名都带 <strong>_bw</strong>。
      - label: "记忆钩子"
        text: >-
          bandwidth → bw：total_bw（root domain 已分配）/ running_bw（活跃）/ this_bw（归属）/ extra_bw（额外可回收）。
          一本账错，准入、回收、调频全线跟着歪。
      - label: "语境翻译"
        text: >-
          bandwidth accounting 译「带宽记账」；admission control 译「准入控制」；root domain 译「根域」（调度域的顶层）；
          runqueue 译「运行队列」；reservation 译「预留」；reclaim 译「回收」；
          deadline donor 译「期限出让方」（把期限借给被阻塞任务的另一方）；0-lag time 保留英文更准确。
    relevance: >-
      读 <code>kernel/sched/deadline.c</code> 里 <code>dl_bw</code> 相关代码前，先把这四本账和 admission control 认全；
      这是 PREEMPT_RT 与实时负载的地基之一。
    link: "https://lore.kernel.org/linux-rt-devel/<cover.1797258819.git.mathieu.desnoyers@efficios.com>/"

  - type: paragraph
    text: >-
      这批 bug 的来路也值得读：v16 与 v15 同批 58 补丁，修的是 AI 评审读出来的错账。
      封面信列了三种更糟的结果：<em>With isolcpus=domain and admission control off, a rebuild would hit its BUG_ON() (patch 31).</em> / <em>A task would never run again (patch 3).</em> /
      <em>An rt_mutex owner can keep an exited task as its deadline donor. KASAN then reports a use after free (patches 1 and 2).</em>
      <a href="https://lore.kernel.org/linux-rt-devel/&lt;cover.1797258819.git.mathieu.desnoyers@efficios.com&gt;/">🔗 封面 00/58</a>

  - type: divider
    label: "✨ 辅助彩蛋 · 地道表达"
    kind: section

  - type: quote
    text: >-
      I'm not attached to how we solve this. This was the most obvious approach to me but I'm not a lockdep expert. So guidance welcome.

  - type: paragraph
    text: >-
      RFC 封面信的第一段，作者 Brauner 先把自己的位置摆好：<code>be attached to</code> 在这里不是「附着」，是「执着于、非这样做不可」——
      <em>I'm not attached to how we solve this.</em> =「我不挑怎么解」；<em>the most obvious approach to me</em> =「对我来说这是最直白的做法」；
      <em>So guidance welcome.</em> 省了 is，是邮件里的口头简省说法 =「欢迎指路」。
      三句连起来的意思是「方案不是我的立场，能解决问题就行」——比 <code>I think this is the best approach</code> 的合作感强得多。
      仿写示范（基于上述真实句式）：<em>I'm not attached to this particular approach — it was just the most obvious one to me. Guidance welcome.</em>
      <a href="https://lore.kernel.org/linux-mm/&lt;20261214-work-lockdep-nofault-v1-0-0c9180dc78a5@kernel.org&gt;/">🔗 原文</a>

  - type: divider
    label: "✍️ 今日练习"
    kind: section

  - type: exercise
    text: >-
      ① wait type 告诉 lockdep 什么？为什么 page fault「doesn't fit in」原有四档？原文说 page fault 可能被什么拖住？（用 may sleep but it may also wait for … 作答）
    answer: >-
      参考答案：The wait types tell lockdep what may be waited for while a lock is held: nothing, a spinning lock, a lock that sleeps on PREEMPT_RT or a sleeping lock. A page fault doesn't fit in because it may sleep but it may also wait for userspace for as long as userspace wants it to — e.g. when the memory is backed by a FUSE filesystem or registered with userfaultfd.
    source: >-
      The wait types tell lockdep what may be waited for while a lock is held: nothing, a spinning lock, a lock that sleeps on PREEMPT_RT or a sleeping lock. A page fault doesn't fit in. It may sleep but it may also wait for userspace for as long as userspace wants it to, e.g., when the memory is backed by a FUSE filesystem or registered with userfaultfd. A lock that a lot of other tasks need shouldn't be held for that long.
    link: "https://lore.kernel.org/linux-mm/<20261214-work-lockdep-nofault-v1-6-0c9180dc78a5@kernel.org>/"

  - type: exercise
    text: >-
      ② FS_IOC_FIEMAP 的 copy 发生在哪个回调里？为什么会有问题？原文点名了哪两把文件系统锁？（用 inside ->fiemap() / inode_lock_shared() / the iolock 作答）
    answer: >-
      参考答案：FS_IOC_FIEMAP copies every extent to userspace from inside ->fiemap(), so the copy and any page fault on the caller's extent array happens under whatever the filesystem holds at that point. For ext4 that's inode_lock_shared(); for xfs it's the iolock.
    source: >-
      FS_IOC_FIEMAP copies every extent to userspace from inside ->fiemap(). So the copy and with it any page fault on the caller's extent array happens under whatever the filesystem holds at that point. For ext4 that's inode_lock_shared(), for xfs it's the iolock, nilfs2 even holds inode_lock().
    link: "https://lore.kernel.org/linux-fsdevel/<20261214-work-fiemap-kbuf-v1-0-f7b64765130b@kernel.org>/"

  - type: exercise
    text: >-
      ③ NODNIC 展开是什么？它面向哪些场景？命令操作用什么替代 mlx5_core 的 DMA-based command interface？（用 No-DRAM NIC / … instead of the DMA-based command interface 作答）
    answer: >-
      参考答案：NODNIC stands for No-DRAM NIC — a lightweight NIC function intended for contexts where local DRAM is unavailable or too costly: embedded controllers, management planes, pre-boot environments, or any resource-constrained instantiation of a ConnectX NIC. It uses PCI Vendor Specific Capability (VSC) for command operations — reads and writes over PCI config space — instead of the DMA-based command interface used by mlx5_core.
    source: >-
      This series by Shahar introduces mlx5_nodnic, a Linux driver for the NODNIC (No-DRAM NIC) hardware interface present in Mellanox/NVIDIA ConnectX-family ASICs since 2015. / It defines a lightweight NIC function intended for contexts where local DRAM is unavailable or too costly: embedded controllers, management planes, pre-boot environments, or any resource-constrained instantiation of a ConnectX NIC. / NODNIC uses PCI Vendor Specific Capability (VSC) for command operations - reads and writes over PCI config space - instead of the DMA-based command interface used by mlx5_core.
    link: "https://lore.kernel.org/netdev/<20261214094222.264902-1-tariqt@nvidia.com>/"

  - type: exercise
    text: >-
      ④ 大部分 bug 出在哪本账里？total_bw 记错，root domain 会做出哪两种错误决定？running_bw / this_bw / extra_bw 记错会带歪什么？
    answer: >-
      参考答案：Most of the bugs are in the bandwidth accounting. A wrong total_bw of a root domain makes it admit deadline tasks beyond its capacity, or refuse tasks that would fit. A wrong running_bw, this_bw or extra_bw of a runqueue makes SCHED_FLAG_RECLAIM tasks reclaim too much or too little, and schedutil can keep a raised minimum frequency.
    source: >-
      Most of the bugs are in the bandwidth accounting. Some leave total_bw of a root domain wrong. The root domain then admits deadline tasks beyond its capacity, or refuses tasks that would fit. Others leave running_bw, this_bw or extra_bw of a runqueue wrong. SCHED_FLAG_RECLAIM tasks then reclaim too much or too little, and schedutil can keep a raised minimum frequency.
    link: "https://lore.kernel.org/linux-rt-devel/<cover.1797258819.git.mathieu.desnoyers@efficios.com>/"

  - type: closing
    tagline: "Quote the sentence that defines the term, not the glossary."
    source: "素材：lore.kernel.org 12-14/15 窗口（lockdep nofault RFC 0/10·6/10·7/10 · fiemap kbuf 0/9·5/9 · mlx5_nodnic V5 0/5 · sched/deadline v16 0/58）· 内核英语 · 每日一篇"
---
