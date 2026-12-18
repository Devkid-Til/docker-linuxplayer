---
title: "阅读：同一个 bug 修了三遍，于是轮到 VFS 出手——精读 fiemap 修复 cover letter"
date: "2026-12-18"
desc: "今日重点：阅读——精读 Christian Brauner 的 fiemap VFS 修复 v2 cover letter：with it 插入语、with locks held 独立结构、workaround 与 fix 的分野、doesn't buy us much 的取舍表达。"
column: "english"
focus: "阅读"
tags: ["阅读", "地道表达"]
blocks:
  - type: hook
    text: >-
      <strong>今日重点：📖 阅读</strong>——今天精读一封 cover letter：
      Christian Brauner（VFS 共同维护者）的
      <code>[PATCH v2 00/12] fs: don't copy fiemap extents to userspace under filesystem locks</code>。
      背景一句话：fiemap 是查询文件 extent（连续物理块区间）映射的 ioctl，而它在往用户态拷贝结果时
      会触发缺页异常——此时文件系统还持着锁。btrfs、ocfs2、gfs2 各自为这个 bug 打过一次补丁，
      修了三遍都没修绝；这封邮件回答的是：<strong>为什么这一次轮到 VFS 出手</strong>。
      它是「问题如何升级成机制修复」的教科书级写法，今天我们逐段拆开读。

  - type: divider
    label: "📖 深读一：问题段——两个 with 结构把因果钉死"
    kind: primary

  - type: quote
    title: "真实原文 · 问题段（两段）"
    meta: "linux-fsdevel · [PATCH v2 00/12] fs: don't copy fiemap extents to userspace under filesystem locks · Christian Brauner · 〔12-17 18:13 北京〕"
    link: "https://lore.kernel.org/linux-fsdevel/<20261217-work-fiemap-kbuf-v2-0-2ee947d01c84@kernel.org>/"
    text: >-
      FS_IOC_FIEMAP copies every extent to userspace from within ->fiemap().
      That means the copy and with it any page fault on the caller's extent
      array happens with whatever locks the filesystem holds at that point.
      For ext4 that's inode_lock_shared(), for xfs it's the iolock and nilfs2
      even holds inode_lock(). And ext4, f2fs, nilfs2 and gfs2 support fiemap
      on directories so there it's the directory's i_rwsem.
      <br><br>
      We really shouldn't take page faults with filesystem locks held. A page
      fault can take a very long time. It can wait for reclaim, for a memcg
      that's at its limit, for a FUSE server or for userfaultfd. And every
      task that needs the lock has to wait as well.

  - type: paragraph
    text: >-
      第一段的全文最难句是第二句：<code>the copy and with it any page fault on the caller's
      extent array happens with whatever locks the filesystem holds at that point</code>。
      先找主干：主语是 <code>the copy and ... any page fault</code>（拷贝，以及随之而来的缺页），
      谓语是 <code>happens</code>（单数，因为把「拷贝连带着缺页」当一件事）。
      <code>with it</code> 是插入语，=「随之而来、连带」——读的时候把它括起来跳过，句子立刻通：
      拷贝（连带缺页）发生在文件系统持锁期间。句尾 <code>with whatever locks the filesystem
      holds</code> 是「with + 宾语从句」：whatever = 无论哪些，at that point = 在那个时机。
      然后是一组排比举证：<code>For ext4 that's inode_lock_shared(), for xfs it's the iolock
      and nilfs2 even holds inode_lock()</code>——that's / it's 回指前句的「持什么锁」，
      nilfs2 前的 <code>even</code> 把语气推上去：别人用共享锁，它连独占锁都持上了。

  - type: paragraph
    text: >-
      第二段学两个结构。其一 <code>take page faults</code>：内核惯用语，不是「拿」，
      是「承受 / 处理一次缺页异常」——说一个路径 can take a page fault，就是它可能走进缺页处理。
      其二 <code>with filesystem locks held</code>：<strong>with + 宾语 + 过去分词</strong>的独立结构，
      =「在文件系统持锁的状态下」；这是上一句 with 从句的压缩版，两种写法在同一封邮件里对照出现，正好一起记。
      接着 <code>It can wait for reclaim, for a memcg that's at its limit, for a FUSE server or
      for userfaultfd</code>：四个 for 排比缺页可能等的对象——内存回收、触顶的 memcg、
      FUSE 用户态文件系统服务、userfaultfd；<code>at its limit</code> 指 memcg 用量到上限。
      收在 <code>And every task that needs the lock has to wait as well</code>：
      as well = 也——缺页慢，所有等锁的任务陪着一起慢。一句把代价从「自己慢」放大到「全系统慢」。

  - type: divider
    label: "📖 深读二：历史段——workaround 与 fix 的分野"
    kind: section

  - type: quote
    title: "真实原文 · 历史与转折（两段）"
    meta: "linux-fsdevel · [PATCH v2 00/12] fs: don't copy fiemap extents to userspace under filesystem locks · Christian Brauner · 〔12-17 18:13 北京〕"
    link: "https://lore.kernel.org/linux-fsdevel/<20261217-work-fiemap-kbuf-v2-0-2ee947d01c84@kernel.org>/"
    text: >-
      That's three different workarounds for the same bug in three
      filesystems and none of them helps anyone else. The gfs2 one doesn't
      even help gfs2 with directories because it faults the array in with
      i_rwsem held. All other filesystems are still exposed and the next
      filesystem that takes a new lock in ->fiemap() will run into the same
      problem.
      <br><br>
      So let's fix this in the VFS for all filesystems.

  - type: paragraph
    text: >-
      这段前面省略了三条 commit 引用（btrfs / ocfs2 / gfs2 各一个死锁修复），<code>That's</code>
      一回指，结论落地：<code>three different workarounds for the same bug</code>。
      <strong>workaround 是本段的承重词</strong>——权宜的绕开方案，与 fix（根治）相对；
      作者用同一个词给三个上游 commit 定性：都是绕，不是治。
      <code>none of them helps anyone else</code>：none of + 复数名词配<strong>单数动词</strong>，
      正式书面语的标准一致（= not one of them helps）。<code>faults the array in</code> 里
      fault 作动词、in 是方向——「（提前）触发缺页把数组调进来」，这是 gfs2 当年绕开的姿势，
      而 <code>with i_rwsem held</code> 又出现一次：同一个独立结构，第三次使用。
      <code>exposed</code> = 暴露（于风险），主语是 All other filesystems——没修的文件系统全都还裸奔。

  - type: paragraph
    text: >-
      历史段的收束句暗藏时态机关：<code>the next filesystem that takes a new lock in
      ->fiemap() will run into the same problem</code>——定语从句里用<strong>一般现在时 takes</strong>
      表将来（下一个这么干的文件系统），主句才用 will；run into = 撞上、遇到。
      然后是全文的支点：<code>So let's fix this in the VFS for all filesystems.</code>
      <strong>一句话独立成段</strong>——前面所有的铺垫（两个 with 结构、三个 workaround）
      都是为了让这一句落地。注意两个介词的分工：<code>in the VFS</code> 点修复的<strong>层级</strong>
      （不再散在各文件系统里），<code>for all filesystems</code> 点<strong>受益面</strong>。
      let's 是共同体语气：不是「我要改」，是「我们一起来把它修对」。写 cover letter 时，
      这种短到反常的独立段，往往就是作者最想让你记住的那句。

  - type: divider
    label: "📖 深读三：方案段——平行否定各自带理由"
    kind: section

  - type: quote
    title: "真实原文 · 缓冲区怎么定大小（节选）"
    meta: "linux-fsdevel · [PATCH v2 00/12] fs: don't copy fiemap extents to userspace under filesystem locks · Christian Brauner · 〔12-17 18:13 北京〕"
    link: "https://lore.kernel.org/linux-fsdevel/<20261217-work-fiemap-kbuf-v2-0-2ee947d01c84@kernel.org>/"
    text: >-
      fiemap_fill_next_extent() now stores the extents in a kernel buffer and
      we copy them to userspace after ->fiemap() returned when the filesystem
      doesn't hold any locks anymore. xfs already does the same thing for
      GETFSMAP. The buffer is 4k which is 73 extents. I'm not allocating
      anything based on fm_extent_count. Userspace can request 76 million
      extents. And I'm not sizing it by the number of extents of the file
      either. Most filesystems don't know that number and any task that can
      write to the file controls it. So we need a cap anyway.

  - type: paragraph
    text: >-
      方案一句带过：<code>after ->fiemap() returned</code>——连词 after 后面直接用过去时，
      = after it has returned（技术邮件的常见简写），整句译为「等 ->fiemap() 返回、
      文件系统不再持锁之后，再拷给用户态」。<code>anymore</code> 与否定搭配：不再。
      重点在两个<strong>平行否定</strong>：<code>I'm not allocating anything based on
      fm_extent_count.</code> 紧跟一句理由 <code>Userspace can request 76 million extents.</code>；
      <code>And I'm not sizing it by the number of extents of the file either.</code>
      再跟一句理由 <code>Most filesystems don't know that number and any task that can write
      to the file controls it.</code>——两个「我不这么做 + 为什么」的对仗，either 标记第二个否定。
      size 在这里作动词：按……定大小；<code>cap</code> = 上限；
      <code>anyway</code> 收尾：反正都得有个上限（所以干脆固定 4k）。
      技术论证里这是最干净的句式模板：<strong>结论短句 + 理由短句</strong>，各一句，不揉在一起。

  - type: divider
    label: "✨ 辅助彩蛋：地道表达——doesn't buy us much"
    kind: primary

  - type: quote
    title: "真实原文 · 取舍段（一整段）"
    meta: "linux-fsdevel · [PATCH v2 00/12] fs: don't copy fiemap extents to userspace under filesystem locks · Christian Brauner · 〔12-17 18:13 北京〕"
    link: "https://lore.kernel.org/linux-fsdevel/<20261217-work-fiemap-kbuf-v2-0-2ee947d01c84@kernel.org>/"
    text: >-
      A bigger buffer doesn't buy us much. I've tried buffers of up to 128k
      sized by fm_extent_count. Mapping 100000 extents on xfs was about 1%
      faster than with 4k. But anything above 8k comes from the page allocator
      and filefrag on a file with a single extent took about 25% longer.

  - type: paragraph
    text: >-
      <code>A bigger buffer doesn't buy us much.</code>——buy 的比喻义：不是「买」，
      是「给我们带来（收益）」。整句译「缓冲区加大，换不来多少好处」，比「不能买很多东西」
      地道得多；讨论取舍时直接用：<em>X doesn't buy us much.</em>
      后面三句是配套的说服结构：<code>up to 128k</code>（大到 128k 都试了）→
      <code>about 1% faster</code>（收益只有 1%）→
      <code>anything above 8k comes from the page allocator</code>（超过 8k 的分配走页分配器，
      come from = 由……提供）→ <code>25% longer</code>（单 extent 的小文件反而慢 25%）。
      两组数字一正一反，结论不用再说第二遍。这就是内核邮件里「用数据收口」的标准动作。

  - type: divider
    label: "✍️ 今日练习"
    kind: primary

  - type: exercise
    text: >-
      以下四题全部取自这封 cover letter（链接直达那一封），先自己答，再展开对照：

      ① 翻译并说明 with it 的作用：That means the copy and with it any page fault
      on the caller's extent array happens with whatever locks the filesystem holds at that point.

      ② We really shouldn't take page faults with filesystem locks held.——
      take a page fault 怎么译？with filesystem locks held 是什么语法结构？

      ③ That's three different workarounds for the same bug in three filesystems
      and none of them helps anyone else.——workaround 和 fix 有什么区别？
      作者为什么要在提出 VFS 方案之前先强调这句话？

      ④ A bigger buffer doesn't buy us much.——buy 在这里是什么意思？请用同一句式
      造一个技术语境的句子。
    answer: >-
      参考答案：① 「这意味着拷贝——连带着调用方 extent 数组上的任何缺页异常——都发生在
      文件系统当时所持的那些锁之下。」with it 是插入语，=「随之而来、连带」，用来把缺页挂在
      拷贝后面当伴随事件；句子的真正主语是 the copy and any page fault，谓语 happens 用单数，
      因为作者把「拷贝连带缺页」视作一件事。② take a page fault 译「承受 / 触发一次缺页异常」，
      是内核惯用语，不能直译成「拿一个缺页」；with filesystem locks held 是「with + 宾语 +
      过去分词」的独立结构，=「在文件系统持锁的状态下」，相当于一个条件状语。
      ③ workaround 是权宜的绕开方案（问题还在，只是躲开触发路径），fix 是从根上消除问题；
      作者先给 btrfs / ocfs2 / gfs2 的三个上游 commit 统一定性为 workaround，再指出
      none of them helps anyone else（各修各的、互不相救），由此论证必须在 VFS 层一次修绝——
      这句话是「问题升级成机制修复」的逻辑转折点。④ buy = 带来、换来（收益），
      整句译「缓冲区加大也换不来多少收益」；造句示例：A bigger batch size doesn't buy us
      much — the bottleneck is the lock, not the copy.（批次加大换不来多少收益——瓶颈在锁，
      不在拷贝。）
    source: >-
      That means the copy and with it any page fault on the caller's extent array happens
      with whatever locks the filesystem holds at that point. / We really shouldn't take
      page faults with filesystem locks held. / That's three different workarounds for the
      same bug in three filesystems and none of them helps anyone else. / A bigger buffer
      doesn't buy us much.
    link: "https://lore.kernel.org/linux-fsdevel/<20261217-work-fiemap-kbuf-v2-0-2ee947d01c84@kernel.org>/"

  - type: closing
    tagline: "One bug, three workarounds — the fourth fix belongs in the VFS."
    source: "素材：lore.kernel.org linux-fsdevel 12-17 窗口（[PATCH v2 00/12] fs: don't copy fiemap extents to userspace under filesystem locks · Christian Brauner）· 内核英语 · 每日一篇"
---
