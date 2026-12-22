---
title: "术语卡：DMEM cgroup、delalloc、dma_fence_chain、forced threading——四张卡，横跨 DRM/fs/dma-buf/RT"
date: "2026-12-22"
desc: "今日重点：术语卡——四张从 12-21/22 真实补丁邮件拔出来的卡片：GPU 显存的 DMEM cgroup、文件系统的 delalloc、dma-buf 的 dma_fence_chain、PREEMPT_RT 的 IRQ forced threading。每张配可背原文，链接直达具体那一帖。"
column: "english"
focus: "术语卡"
tags: ["术语卡", "地道表达"]
blocks:
  - type: hook
    text: >-
      <strong>今日重点：🗂️ 术语卡</strong>——术语不背字典，背<strong>补丁里的那一句</strong>。
      今天四张卡取自 12-21/22 radar 的四条真实邮件：GPU 显存记账的 <strong>DMEM cgroup</strong>、
      文件系统延迟分配的 <strong>delalloc</strong>、dma-buf 同步原语 <strong>dma_fence_chain</strong>、
      以及 PREEMPT_RT 的中断 <strong>forced threading</strong>。
      四张卡分属 DRM、fs、dma-buf、RT 四个板块，原文链接都指向具体那一帖；读完你会发现，每个名字本身就是一句定义。

  - type: divider
    label: "🗂️ 卡一：DMEM cgroup —— 给显存也开个「账户」"
    kind: primary

  - type: highlight
    title: "DMEM cgroup · Device Memory cgroup（设备显存控制组）"
    meta: >-
      dri-devel · [PATCH 2/2] drm/virtio: Add DMEM cgroup support · Dorinda Bassey · 〔12-21 23:03 北京〕
    points:
      - label: "原文 · 定义"
        text: >-
          <em>Add DMEM cgroup integration to virtio-gpu to enable per-cgroup VRAM accounting and limits.</em>
      - label: "原文 · 工作机制"
        text: >-
          <em>When allocations would exceed a cgroup's dmem.max limit, the reclaim callback uses drm_gem_lru_scan() to evict idle buffers, following the pattern used by msm and panthor drivers. If sufficient VRAM cannot be freed through eviction, allocations fail with -ENOSPC.</em>
      - label: "拆解"
        text: >-
          <strong>DMEM = Device Memory</strong>（设备显存），cgroup 是 control group 的缩写。
          以前 cgroup 只能管 CPU 和主存（memory cgroup），显存没人管——一个进程把 VRAM 吃光，别人就得排队。
          DMEM cgroup 把 cgroup 的记账/限额模型扩展到设备显存：每个 cgroup 一本 <code>dmem.max</code> 账，
          超限就触发 <code>reclaim</code>（回收），回收不出来就 <code>-ENOSPC</code>。
          补丁把这套接入 virtio-gpu：注册 <code>dmem_cgroup_region</code> 时命名 <code>"vram"</code>，
          分配路径调 <code>dmem_cgroup_try_charge()</code>，回收回调用 <code>drm_gem_lru_scan()</code> 逐出空闲缓冲。
          名字三段拼起来就是答案：<strong>D</strong>evice <strong>MEM</strong>ory + cgroup。
      - label: "记忆钩子"
        text: >-
          cgroup 家族的命名规律：memory cgroup 管主存、<strong>DMEM cgroup 管显存</strong>（Device Memory）。
          接口命名一致——<code>dmem.max</code>（限额）、<code>dmem_cgroup_try_charge</code>（记账）、
          <code>dmem_cgroup_uncharge</code>（销账）、<code>reclaim</code>（回收）——背一套等于背两套。
      - label: "语境翻译"
        text: >-
          per-cgroup VRAM accounting 译「按 cgroup 记显存账」；limits 译「限额」；
          reclaim callback 译「回收回调」；evict idle buffers 译「逐出空闲缓冲」；
          -ENOSPC 保留原值（errno 不译）；host_visible region 译「主机可见区域」（virtio-gpu 的 CPU 可访问显存段）。
    relevance: >-
      云桌面 / 虚拟 GPU 场景长期缺「显存配额」这块拼图；DMEM cgroup 落地后，
      容器化 GPU 工作负载（AI 推理、远程渲染）就有了统一的限额入口——和 memory cgroup 配成对。
    link: "https://lore.kernel.org/dri-devel/<20261221150245.3362462-2-dbassey@redhat.com>/"

  - type: paragraph
    text: >-
      这个补丁是 v2，变化列表本身就是好教材：<em>Add retry loop to handle -EAGAIN from dmem_cgroup_try_charge()</em> /
      <em>Use DIV_ROUND_UP() to avoid zero-page truncation</em> / <em>Guard reclaim with drm_dev_enter()/drm_dev_exit()</em>。
      三条都在做同一件事：把「记账 + 回收」这两条路径对齐——回收要考虑设备是否还活在（<code>drm_dev_enter</code>）、
      充电失败要重试（<code>-EAGAIN</code>）、字节到页要向上取整。
      <a href="https://lore.kernel.org/dri-devel/&lt;20261221150245.3362462-2-dbassey@redhat.com&gt;/">🔗 2/2 原文</a>

  - type: divider
    label: "🗂️ 卡二：delalloc —— 写入时先记账，分配簇回头再补"
    kind: section

  - type: highlight
    title: "delalloc · delayed allocation（延迟分配）"
    meta: >-
      linux-fsdevel · [PATCH v13 14/22] ntfs: allocate delalloc clusters at writeback only for dirty folios · Ernest Borowski · 〔12-22 08:26 北京〕
    points:
      - label: "原文 · 现象"
        text: >-
          <em>A buffered write into a hole maps its whole range as one delalloc run in -&gt;iomap_begin() and then copies the data folio by folio.</em>
      - label: "原文 · 问题"
        text: >-
          <em>Writeback that runs meanwhile (the flusher, sync_file_range(), fadvise(DONTNEED), FIEMAP_FLAG_SYNC) asks ntfs_write_da_iomap_begin_non_resident() for a mapping from the first dirty folio to the end of the allocation, so ntfs_attr_map_cluster() allocates the whole run, also the clusters whose data has not been copied yet.</em>
      - label: "拆解"
        text: >-
          <strong>delalloc = delayed allocation（延迟分配）</strong>——缓冲写入不立刻分配磁盘簇，
          先在内存里「挂账」：标记这段为 delalloc reservation（延迟分配预留），等 writeback（回写）真正落盘时才分配簇。
          好处是合并多次小写入、把碎片降到最低；ext4/xfs/btrfs 都在用，ntfs 这里正在补课。
          这个补丁修的坑是：writeback 在数据还没拷完的时候就给整个 delalloc run 分配了簇——
          结果未拷贝的部分读出来是「上一个住在这里的文件的旧数据」。
          修法：writeback 只分配到最后一个 dirty folio 为止，剩下的留给写入方继续。
      - label: "记忆钩子"
        text: >-
          delalloc = <strong>del</strong>ayed + <strong>alloc</strong>ation。
          和它成对的兄弟是 <code>prealloc</code>（预分配，先占着）——一个是「先欠着」，一个是「先包场」。
          ntfs 系列标题里反复出现的 <code>delalloc reservation</code> 就是「延迟分配的预留账」。
      - label: "语境翻译"
        text: >-
          buffered write 译「缓冲写入」；hole 译「空洞」（稀疏文件未分配区域）；
          run 译「段」（一段连续簇）；writeback 译「回写」（页缓存落盘）；
          dirty folio 译「脏 folio」（被改但未落盘）；flusher 译「冲洗线程」（内核回写守护）；
          page fault 译「页错误」；splice() 保留原名。
    relevance: >-
      读任何现代文件系统（ext4/xfs/btrfs/ntfs）的写路径都绕不开 delalloc；
      看 <code>iomap_begin</code> / <code>iomap_end</code> 回调时，知道「先记账后补票」是基本前提。
    link: "https://lore.kernel.org/linux-fsdevel/<20261222-b4-ntfs-delalloc-fixes-v13-14-6c1c5ef47a43@proton.me>/"

  - type: paragraph
    text: >-
      性能数字最有说服力。补丁里说：扫描整段分配的 fsync，对一个 1 GiB、4000 extents 的全脏文件，
      要从 0.36–0.63 秒涨到 98–172 秒；加 16 MiB 上限后回到 0.29–0.57 秒。
      <em>Scanning to the end of the allocation made fsync of a fully dirty 1 GiB file of 4000 extents take 98 to 172 s instead of 0.36 to 0.63 s. With the bound it takes 0.29 to 0.57 s.</em>
      ——delalloc 设计的小改动，在错误路径上能放大 200 倍。
      <a href="https://lore.kernel.org/linux-fsdevel/&lt;20261222-b4-ntfs-delalloc-fixes-v13-14-6c1c5ef47a43@proton.me&gt;/">🔗 14/22 原文</a>

  - type: divider
    label: "🗂️ 卡三：dma_fence_chain —— 把「等上一帧」串成一条链"
    kind: section

  - type: highlight
    title: "dma_fence_chain · dma-buf 栅栏链（同步原语）"
    meta: >-
      linux-media · [RFC PATCH 1/2] dma-buf: Add dma_fence_chain_prune() for batched cleanup · Mikhail Gavrilov · 〔12-22 03:38 北京〕
    points:
      - label: "原文 · 场景"
        text: >-
          <em>AMDGPU can accumulate a long list of completed page table updates behind a busy fence. To spread the cleanup over several workqueue invocations, the worker needs to limit how much of the list it walks. A single call to dma_fence_chain_walk() can unlink the entire list.</em>
      - label: "原文 · 新接口"
        text: >-
          <em>Factor the unlink loop out of dma_fence_chain_walk() and share it with dma_fence_chain_prune(). The new helper borrows a reference to the starting node so that the caller can resume from that same node. Both paths stop at the first unsignaled predecessor.</em>
      - label: "拆解"
        text: >-
          <strong>dma_fence</strong>（dma 栅栏）是 dma-buf 的同步原语——一个「还没做完」的标记，
          等它 signal（触发）就说明对应 GPU 操作完成了。
          <strong>dma_fence_chain</strong> 把栅栏串成链：新的 chain 节点持有一个 <code>prev</code> 指针，
          只有等 prev signal 之后本节点才可能 signal——天然表达「这一帧依赖上一帧」。
          AMDGPU 的 VM TLB 失效（页表更新）就串在这种链上。问题是「已 signal 的老节点」会越攒越多，
          原来 <code>dma_fence_chain_walk()</code> 一次性走完——一次 UNMAP 可能要走几千个节点，20 ms 就卡这。
          新加的 <code>dma_fence_chain_prune()</code> 给 walk 加了 <code>budget</code>（预算）：
          一次最多清理 N 个，剩下的下次再清，把一次性长尾摊到多次 workqueue 调用上。
      - label: "记忆钩子"
        text: >-
          fence = 栅栏（没做完）；chain = 链（前后依赖）；signal = 触发（做完了）；
          walk vs prune——<strong>walk 走全链，prune 按预算剪</strong>。
          头文件注释写得最直白：<em>Garbage collects chain nodes which are already signaled</em>
          （回收已 signal 的链节点）。
      - label: "语境翻译"
        text: >-
          fence 译「栅栏」（不译「围栏」）；signaled 译「已触发」；unsignaled predecessor 译「未触发的前驱」；
          budget 译「预算」（最多清理多少节点）；borrow a reference 译「借用引用」（不转移所有权）；
          workqueue 译「工作队列」；page table update 译「页表更新」（GPU 侧，即 TLB invalidation 的源头）。
    relevance: >-
      dma_fence 系（fence / chain / array / resv）是 DRM 显存与 GPU 调度同步的通用语言，
      不只 amdgpu 在用——v4l2、dma-buf 导入导出、virtio-gpu 都在它之上。
      读 GPU VM / TLB invalidation / fences 相关代码前，先把 chain 模型记住。
    link: "https://lore.kernel.org/linux-media/<20261221193833.208416-2-mikhail.v.gavrilov@gmail.com>/"

  - type: paragraph
    text: >-
      封面信把「为什么需要一个新 API」讲透了：<em>On my RX 7900 XTX, the first UNMAP after a burst of page table updates can take almost 20 ms. If each update hits a busy predecessor, completed fences accumulate behind it. The next update after a pause can end up releasing thousands of them.</em>
      ——「突发流量之后第一次 UNMAP 卡 20 ms，因为攒了几千个待回收的栅栏」。
      修完后数据：<em>First UNMAP &gt;= 1 ms / IRQ not controlled / 59/84 -&gt; 0/84 / 19.111 -&gt; 0.942 ms</em>。
      <a href="https://lore.kernel.org/linux-media/&lt;20261221193833.208416-1-mikhail.v.gavrilov@gmail.com&gt;/">🔗 0/2 封面</a> ·
      <a href="https://lore.kernel.org/linux-media/&lt;20261221193833.208416-2-mikhail.v.gavrilov@gmail.com&gt;/">🔗 1/2 原文</a>

  - type: divider
    label: "🗂️ 卡四：IRQ forced threading —— PREEMPT_RT 把硬中断「线程化」"
    kind: section

  - type: highlight
    title: "IRQ forced threading · 强制中断线程化（PREEMPT_RT）"
    meta: >-
      linux-rt-devel · [PATCH 21/21] MIPS: Allow to enable PREEMPT_RT · Théo Lebrun · 〔12-21 21:05 北京〕
    points:
      - label: "原文 · 定义"
        text: >-
          <em>MIPS meets all requirements in Documentation/core-api/real-time/architecture-porting.rst: IRQ_FORCED_THREADING, with clockevent, PMU and IPI interrupts kept in hard irq context.</em>
      - label: "原文 · 配套约束"
        text: >-
          <em>Exception handlers enable irqs before sending signals. Locks taken in hard irq context are raw spinlocks.</em>
      - label: "拆解"
        text: >-
          <strong>forced threading</strong>（强制线程化）是 PREEMPT_RT 的核心改动：
          默认把中断处理程序从「硬中断上下文」搬到「内核线程上下文」运行——线程可被抢占、可睡眠、有优先级，
          实时任务就能插到中断处理前面。注意是「forced」（强制）——不是驱动可选，而是默认全开。
          例外：少数必须硬的（clockevent、PMU、IPI）留在硬中断里。
          与之配套的两条规则也被这个补丁点出来：
          ① 异常处理程序在发信号前要先开中断（不能在关中断下睡眠）；
          ② 硬中断上下文里拿的锁必须是 <code>raw_spinlock</code>（原始自旋锁，不能被线程化改造）。
          这个补丁说 MIPS 全部满足要求，把 <code>ARCH_SUPPORTS_RT</code> 打开——MIPS 成为下一个支持 PREEMPT_RT 的架构。
      - label: "记忆钩子"
        text: >-
          三段式记忆：<strong>IRQ</strong>（中断）+ <strong>forced</strong>（强制，不商量）+ <strong>threading</strong>（线程化）。
          关联家族：<code>IRQF_NO_THREAD</code>（不许线程化的标记）、<code>raw_spinlock_t</code>（配套锁）、
          <code>request_threaded_irq()</code>（驱动侧接口）。三件套一起记。
      - label: "语境翻译"
        text: >-
          hard irq context 译「硬中断上下文」；threaded IRQ handler 译「线程化中断处理程序」；
          clockevent 译「时钟事件」；PMU 译「性能监控单元」；IPI 译「处理器间中断」（Inter-Processor Interrupt）；
          raw spinlock 译「原始自旋锁」；exception handler 译「异常处理程序」；lazy preemption 译「惰性抢占」。
    relevance: >-
      调试 PREEMPT_RT 系统的延迟问题时，第一眼看的就是哪个中断没线程化、哪把锁没用 raw_spinlock；
      这套词汇也是读 <code>kernel/irq/manage.c</code> 与 <code>Documentation/core-api/real-time/</code> 的入门门票。
    link: "https://lore.kernel.org/linux-rt-devel/<20261218-rt-mips-preempt-rt-v1-21-860f28dc63e9@bootlin.com>/"

  - type: paragraph
    text: >-
      补丁最后留了个尾巴：<em>Lazy preemption is not supported yet, as MIPS does not use the generic entry code.</em>
      ——「惰性抢占」暂不支持，因为 MIPS 还没切到通用入口代码（generic entry code）。
      这句话同时解释了三件事：① PREEMPT_RT 不等于所有抢占模型都能用；
      ② generic entry code 是很多 RT 特性的前置条件；③ 「不支持」的具体原因写在架构层面，不是配置问题。
      <a href="https://lore.kernel.org/linux-rt-devel/&lt;20261218-rt-mips-preempt-rt-v1-21-860f28dc63e9@bootlin.com&gt;/">🔗 21/21 原文</a>

  - type: divider
    label: "✨ 辅助彩蛋 · 地道表达"
    kind: section

  - type: quote
    text: >-
      Is the borrowed-reference helper a reasonable interface for dma-buf? Do you see any ordering or lifetime issue with pruning from an older head? I'd also appreciate a test on the affected RX 5700 XT, or a suggestion for exercising out-of-order PDE/PTE completion on Navi 31.

  - type: paragraph
    text: >-
      这是 dma_fence_chain 封面信收尾的一段——RFC 作者向维护者发起评审请求。
      三句话三个标准句型，都是内核邮件里「求评审 / 求测试」的惯用说法：
      ① <code>Is X a reasonable interface for Y?</code>——「X 作为 Y 的接口合理吗？」，开放问句，
      比 <code>Please review X</code> 弱一度、更邀请讨论；
      ② <code>Do you see any Z issue with W?</code>——「你在 W 上看到 Z 类问题吗？」，
      把评审的注意力往「顺序 / 生命周期」这类具体维度引；
      ③ <code>I'd also appreciate a test on A, or a suggestion for B</code>——「也欢迎对 A 测一发、或对 B 给个建议」，
      <code>I'd appreciate</code> 是比 <code>please</code> 更地道的软请求。
      仿写示范（基于上述真实句式）：<em>Is this the right place to hook the reclaim callback? Do you see any lifetime issue with charging before the GEM object is registered? I'd also appreciate a test on a vGPU setup, or a pointer to a driver that already handles this.</em>
      <a href="https://lore.kernel.org/linux-media/&lt;20261221193833.208416-1-mikhail.v.gavrilov@gmail.com&gt;/">🔗 原文</a>

  - type: divider
    label: "✍️ 今日练习"
    kind: section

  - type: exercise
    text: >-
      ① DMEM cgroup 给 virtio-gpu 加了什么能力？当分配会超过 cgroup 的 dmem.max 限额时，reclaim 回调用什么函数逐出空闲缓冲？逐不出足够 VRAM 时分配以什么 errno 失败？（用 per-cgroup VRAM accounting and limits / drm_gem_lru_scan() / -ENOSPC 作答）
    answer: >-
      参考答案：The patch adds DMEM cgroup integration to virtio-gpu to enable per-cgroup VRAM accounting and limits. When allocations would exceed a cgroup's dmem.max limit, the reclaim callback uses drm_gem_lru_scan() to evict idle buffers. If sufficient VRAM cannot be freed through eviction, allocations fail with -ENOSPC.
    source: >-
      Add DMEM cgroup integration to virtio-gpu to enable per-cgroup VRAM accounting and limits. When allocations would exceed a cgroup's dmem.max limit, the reclaim callback uses drm_gem_lru_scan() to evict idle buffers, following the pattern used by msm and panthor drivers. If sufficient VRAM cannot be freed through eviction, allocations fail with -ENOSPC.
    link: "https://lore.kernel.org/dri-devel/<20261221150245.3362462-2-dbassey@redhat.com>/"

  - type: exercise
    text: >-
      ② 一个 buffered write 写进 hole 时，整段范围被映射成什么？writeback 在数据还没拷完时就分配整段 run 会导致什么后果？（用 one delalloc run / reads old data / data of deleted files 作答）
    answer: >-
      参考答案：A buffered write into a hole maps its whole range as one delalloc run in ->iomap_begin(). If writeback allocates the whole run before the data is copied, readers that do not take the inode lock can map those clusters, find no folio in the page cache, and read what the reused clusters held before — data of deleted files.
    source: >-
      A buffered write into a hole maps its whole range as one delalloc run in ->iomap_begin() and then copies the data folio by folio. Writeback that runs meanwhile (the flusher, sync_file_range(), fadvise(DONTNEED), FIEMAP_FLAG_SYNC) asks ntfs_write_da_iomap_begin_non_resident() for a mapping from the first dirty folio to the end of the allocation, so ntfs_attr_map_cluster() allocates the whole run, also the clusters whose data has not been copied yet. Readers that do not take the inode lock (page faults, splice()) then map those clusters, find no folio in the page cache, and read what the reused clusters held before, data of deleted files.
    link: "https://lore.kernel.org/linux-fsdevel/<20261222-b4-ntfs-delalloc-fixes-v13-14-6c1c5ef47a43@proton.me>/"

  - type: exercise
    text: >-
      ③ dma_fence_chain_walk() 与新的 dma_fence_chain_prune() 差别在哪？两条路径都在哪里停下？（用 budget / borrows a reference / stop at the first unsignaled predecessor 作答）
    answer: >-
      参考答案：dma_fence_chain_walk() walks without a budget and consumes its reference; dma_fence_chain_prune() adds a budget on unlink attempts and borrows a reference to the starting node so the caller can resume from that same node. Both paths stop at the first unsignaled predecessor.
    source: >-
      Factor the unlink loop out of dma_fence_chain_walk() and share it with dma_fence_chain_prune(). The new helper borrows a reference to the starting node so that the caller can resume from that same node. Both paths stop at the first unsignaled predecessor. / The existing iterator still consumes its reference and walks without a budget. The new budget limits unlink attempts only.
    link: "https://lore.kernel.org/linux-media/<20261221193833.208416-2-mikhail.v.gavrilov@gmail.com>/"

  - type: exercise
    text: >-
      ④ MIPS 满足 PREEMPT_RT 移植的哪些要求？硬中断上下文里拿的锁必须是哪种？lazy preemption 为什么还不支持？（用 IRQ_FORCED_THREADING / raw spinlocks / generic entry code 作答）
    answer: >-
      参考答案：MIPS meets the requirements in architecture-porting.rst: IRQ_FORCED_THREADING (with clockevent, PMU and IPI interrupts kept in hard irq context), kernel preemption, POSIX CPU timers expiring in task context, no separate softirq stack, no kernel FPU/MSA use, and exception handlers enabling irqs before sending signals. Locks taken in hard irq context must be raw spinlocks. Lazy preemption is not supported yet because MIPS does not use the generic entry code.
    source: >-
      MIPS meets all requirements in Documentation/core-api/real-time/architecture-porting.rst: IRQ_FORCED_THREADING, with clockevent, PMU and IPI interrupts kept in hard irq context. Kernel preemption. POSIX CPU timers expire in task context. Soft interrupts do not run on a separate stack. No FPU or MSA use by the kernel itself. Exception handlers enable irqs before sending signals. Locks taken in hard irq context are raw spinlocks. / Lazy preemption is not supported yet, as MIPS does not use the generic entry code.
    link: "https://lore.kernel.org/linux-rt-devel/<20261218-rt-mips-preempt-rt-v1-21-860f28dc63e9@bootlin.com>/"

  - type: closing
    tagline: "Quote the sentence that defines the term, not the glossary."
    source: "素材：lore.kernel.org 12-21/22 窗口（dri-devel DMEM 2/2 · linux-fsdevel ntfs v13 14/22 · linux-media dma-buf 0/2·1/2 · linux-rt-devel MIPS RT 21/21）· 内核英语 · 每日一篇"
---
