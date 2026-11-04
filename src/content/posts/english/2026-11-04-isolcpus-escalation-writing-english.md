---
title: "写作：把生产事故写成 cover letter——抬头、影响、根因链、路线图"
date: "2026-11-04"
desc: "今日重点：写作——拆一封 isolcpus 生产事故 cover letter：抬头点名人、影响写运维语言、根因一段流、修复路线图编号化。"
column: "english"
focus: "写作"
tags: ["写作", "地道表达"]
blocks:
  - type: hook
    text: >-
      <strong>今日重点：✍️ 写作</strong>——一个横跨 sched / mm / cgroup 三个子系统的生产事故
      （systemd 卡 D 态最长 10 分钟），怎么写成一封维护者愿意读的 cover letter？
      今天拆 Matthew Ruffell（Canonical）的
      <strong>[PATCH 0/6] mm, sched, cgroup: LRU Cache never drains when isolcpus are used
      with spinning SCHED_FIFO tasks</strong>：抬头把三个子系统点名、影响写成运维语言、
      根因一句话讲完五层调用链、修复路线用编号列清。最后练一段「影响陈述」。
  - type: divider
    label: "✍️ 原文（真实邮件，逐字引用）"
    kind: primary
  - type: quote
    title: "真实原文 · 抬头与归功"
    meta: "linux-mm · [PATCH 0/6] mm, sched, cgroup: LRU Cache never drains… · Matthew Ruffell 〔11-03 16:00 北京〕"
    link: "https://lore.kernel.org/linux-mm/<20261103075940.110308-1-matthew.ruffell@canonical.com>/"
    text: >-
      Dear maintainers of the scheduler, memory management, and cgroup subsystems,

      A user, Caron Wills, ran into this problem in production and authored
      the patch series, which we have iterated on, tested, and verified on bare
      metal with the included reproducer together.
  - type: quote
    text: >-
      Caron Wills has been running into a problem where their low latency
      workloads are causing systemd / PID 1 to be stuck in D state for extended
      periods of time, up to 10 minutes in their production environment, and I have
      seen 3-5 minutes in testing my synthetic reproducers. This prevents user
      sessions from being created / ssh logins fail / and system services cannot be
      restarted or containers cannot be killed or launched.
  - type: quote
    text: >-
      What happens is that the spinning SCHED_FIFO processes running on isolcpus are
      constantly dirtying the LRU cache, and when we attempt NUMA migration of the
      50GB of pages, systemd calls flush_migrate_mm_task_workfn() which creates a
      kworker that calls cpuset_migrate_mm_workfn() then do_migrate_pages() then
      lru_cache_disable(), and then __lru_add_drain_all().
  - type: paragraph
    text: >-
      出处：linux-mm，Matthew Ruffell 的封面信
      <code>[PATCH 0/6] mm, sched, cgroup: LRU Cache never drains when isolcpus are used with
      spinning SCHED_FIFO tasks causing page migration stalls</code>，
      2026-11-03 08:00 UTC（北京时间 11-03 16:00）。背景一句话：isolcpus（把 CPU 从通用调度里隔离出来）
      上跑着 100% 占满的 SCHED_FIFO 实时任务，一旦触发跨 NUMA 页迁移，全机 192 个 CPU 的
      LRU 缓存迟迟排不干，PID 1 被卡住。下面四张卡片引用的都是<strong>这封封面信里的原句</strong>。
  - type: divider
    label: "✍️ 第一层：抬头点名人，归功给发现者"
    kind: primary
  - type: highlight
    title: "① Dear maintainers of A, B, and C——寄信先写清收件人"
    meta: "跨子系统补丁，抬头就是路由表"
    points:
      - label: "原句"
        text: >-
          Dear maintainers of the scheduler, memory management, and cgroup subsystems,
          A user, Caron Wills, ran into this problem in production and authored
          the patch series, which we have iterated on, tested, and verified on bare
          metal with the included reproducer together.
      - label: "拆解"
        text: >-
          补丁横跨 sched / mm / cgroup，开头一句把三个子系统全点名——
          <b>Dear maintainers of the scheduler, memory management, and cgroup subsystems</b>。
          这不是客套，是路由：告诉三方维护者「这封信和你们每家都有关」。<br>
          第二句是归功：<b>A user, Caron Wills, ran into this problem in production and
          authored the patch series</b>——发现问题的是用户、写补丁的也是用户，
          发信人自己只做 <b>iterated on, tested, and verified</b>（迭代、测试、验证）。
          一句话把「功劳归用户、信誉归自己」两件事都办了。
      - label: "写法"
        text: >-
          跨子系统系列的第一句 = 收件人名单，照子系统全名写，不用缩写。
          归功句的骨架：<b>谁 + ran into this problem in production + authored the series</b>，
          再加自己的角色。<b>on bare metal with the included reproducer</b> 是信用背书：
          真机验证过、复现器随信附上——维护者看到这两个短语，就知道这不是纸面猜测。
      - label: "溯源"
        text: >-
          <a href="https://lore.kernel.org/linux-mm/&lt;20261103075940.110308-1-matthew.ruffell@canonical.com&gt;/">Matthew Ruffell，封面信，2026-11-03</a>
  - type: divider
    label: "✍️ 第二层：影响写成运维语言"
    kind: primary
  - type: highlight
    title: "② 10 分钟 production / 3-5 分钟 reproducer——数字带两个环境"
    meta: "后果枚举用对方听得懂的词：ssh 登不上、容器杀不掉"
    points:
      - label: "原句"
        text: >-
          …causing systemd / PID 1 to be stuck in D state for extended periods of
          time, up to 10 minutes in their production environment, and I have seen
          3-5 minutes in testing my synthetic reproducers. This prevents user
          sessions from being created / ssh logins fail / and system services cannot be
          restarted or containers cannot be killed or launched.
      - label: "拆解"
        text: >-
          数字给了两组：<b>up to 10 minutes in their production environment</b>
          （用户生产环境最长 10 分钟）和 <b>3-5 minutes in testing my synthetic reproducers</b>
          （我用合成复现器测到 3-5 分钟）。两组数字对应两个环境，说明这不是一次性事故，
          而且可以复现——可复现是维护者最在意的三个字。<br>
          影响枚举全用运维后果：<b>ssh logins fail</b>、<b>system services cannot be
          restarted</b>、<b>containers cannot be killed or launched</b>。
          没有一个内核术语，但每个运维都看得懂这意味着什么级别的故障。
      - label: "写法"
        text: >-
          影响段的公式：<b>症状 + 双环境数字 + 用户视角后果枚举</b>。
          写 「D state」 是对的（内核人都懂），但别停在那里——D 态对业务意味着什么，
          要用对方的语言补一句。枚举用斜杠并列（<b>/</b>）是邮件里的速写体，
          比写成三个完整句子更急、更像事故现场。
      - label: "溯源"
        text: >-
          <a href="https://lore.kernel.org/linux-mm/&lt;20261103075940.110308-1-matthew.ruffell@canonical.com&gt;/">Matthew Ruffell，封面信，2026-11-03</a>
  - type: divider
    label: "✍️ 第三层：根因一句话讲完五层调用链"
    kind: primary
  - type: highlight
    title: "③ What happens is that…then…then——长句不断气"
    meta: "函数名原样保留，读者可以直接 grep"
    points:
      - label: "原句"
        text: >-
          What happens is that the spinning SCHED_FIFO processes running on isolcpus are
          constantly dirtying the LRU cache, and when we attempt NUMA migration of the
          50GB of pages, systemd calls flush_migrate_mm_task_workfn() which creates a
          kworker that calls cpuset_migrate_mm_workfn() then do_migrate_pages() then
          lru_cache_disable(), and then __lru_add_drain_all().
      - label: "拆解"
        text: >-
          一句话装下五层调用：systemd → kworker → cpuset_migrate_mm_workfn() →
          do_migrate_pages() → lru_cache_disable() → __lru_add_drain_all()。
          连接件是 <b>which creates a kworker that calls … then … then … and then</b>——
          定语从句先起头，后面全用 then 顺接，读者顺着词就能走完这条链。<br>
          关键纪律：<b>函数名一个都不改</b>。维护者看完可以直接拿
          <b>__lru_add_drain_all()</b> 去源码里 grep，这就是可核对的根因。
          开头 <b>What happens is that</b> 是事故叙事的经典起句，等于「事情的经过是」。
      - label: "写法"
        text: >-
          调用链别画成 bullet，写成一句带 then 的长句反而好读——因果顺序就是句子顺序。
          写完检查：把每个函数名遮住，句子还剩什么？如果剩下的连词还讲得通，说明结构对了；
          函数名是骨架上的肉，随时可以按名索骥。
      - label: "顺带"
        text: >-
          <b>dirtying the LRU cache</b>：不断弄脏 LRU 缓存（这里指 per-CPU 的 LRU folio
          batch，页先攒在本地批里再统一刷回全局 LRU 链表）。<b>spinning</b> 指任务
          100% 占着 CPU 空转干活，不让出。
      - label: "溯源"
        text: >-
          <a href="https://lore.kernel.org/linux-mm/&lt;20261103075940.110308-1-matthew.ruffell@canonical.com&gt;/">Matthew Ruffell，封面信，2026-11-03</a>
  - type: divider
    label: "✍️ 第四层：修复路线编号化"
    kind: primary
  - type: highlight
    title: "④ The following patches fix this problem by: 1)…6)"
    meta: "六条各一句，动名词开头，每条说清做什么"
    points:
      - label: "原句"
        text: >-
          The following patches fix this problem by:
          1) Adding HK_TYPE_KERNEL_NOISE back to the test in cpu_is_isolated().
          3) Bypassing per-CPU LRU/mlock batching on isolated CPUs, committing folios
          directly to the LRU lists instead.
          6) Dropping the redundant workqueue flush in cpuset_fork() so forking tasks
          do not block on asynchronous memory migrations.
      - label: "拆解"
        text: >-
          （原信共 6 条，这里摘 3 条作样例。）每条 = <b>动名词 + 动作对象 + 目的/效果</b>：
          <b>Adding … back to</b>（加回来）、<b>Bypassing … instead</b>（绕开，改走直路）、
          <b>Dropping … so … do not block</b>（删掉多余的等待，让 fork 不被拖住）。
          动词全部用 -ing 形式，挂在总起句 <b>fix this problem by:</b> 后面，
          语法上是一个整体，视觉上是一张清单。
      - label: "写法"
        text: >-
          路线图段 = 总起句 + 编号 + 动名词短句。每条只写「做什么 + 为什么」，
          「怎么做」留给各补丁自己的 commit message——cover letter 只负责给地图，
          不负责带路。6 个补丁 6 行，维护者 30 秒就能判断这个系列该不该细看。
      - label: "对照"
        text: >-
          结尾一句也别省：<b>Please have a look, and please let me know if you have any
          questions or need any more information.</b>（请过目，有问题或需要补充信息请告诉我。）
          两个 please 不嫌多——你在求三个子系统的维护者花时间。
      - label: "溯源"
        text: >-
          <a href="https://lore.kernel.org/linux-mm/&lt;20261103075940.110308-1-matthew.ruffell@canonical.com&gt;/">Matthew Ruffell，封面信，2026-11-03</a>
  - type: divider
    label: "✨ 辅助彩蛋：四个可以顺手拿走的表达"
  - type: highlight
    title: "撞上问题、卡在 D 态、一长串麻烦、请过目"
    meta: "都是真实原文里的用法，不是仿写"
    points:
      - label: "① ran into this problem"
        text: >-
          撞上这个问题。<b>run into sth</b> 是「意外碰上（麻烦）」，比 <b>found a bug</b>
          多一层「猝不及防」的现场感，事故报告的常用开场。
      - label: "② stuck in D state"
        text: >-
          卡在 D 态（不可中断睡眠）。<b>stuck</b> 比 <b>blocked</b> 更口语、更有「动弹不得」
          的画面感；内核邮件里两个都常见，描述等待超时用 stuck 更传神。
      - label: "③ all sorts of problems"
        text: >-
          各种各样的麻烦。原句：<b>This stalls page migration, systemd gets stuck in D
          state, and causes all sorts of problems.</b> 前面已经枚举过具体后果，
          这里用 all sorts of 一笔收拢——先具体后概括，顺序别反。
      - label: "④ Please have a look"
        text: >-
          请过目。比 <b>Please review my patches</b> 轻，比 <b>Comments welcome</b> 诚恳，
          适合 cover letter 收尾；后面接 <b>let me know if …</b> 把沟通通道留开。
      - label: "记忆钩子"
        text: >-
          <b>run into 撞上、stuck 卡住、all sorts of 一长串、have a look 请过目。</b>
      - label: "溯源"
        text: >-
          <a href="https://lore.kernel.org/linux-mm/&lt;20261103075940.110308-1-matthew.ruffell@canonical.com&gt;/">四句均出自同一封封面信，2026-11-03</a>
  - type: divider
    label: "✍️ 今日练习"
    kind: section
  - type: exercise
    text: "下面是从这组补丁里摘出的事实，请写成一段两句的「影响陈述」：第 1 句写症状 + 双环境数字（生产环境 / 复现器），第 2 句用斜杠并列枚举用户视角的后果。事实：PID 1 卡 D 态；用户生产环境最长 10 分钟；合成复现器测到 3-5 分钟；ssh 登录失败；用户会话建不起来；系统服务无法重启；容器不能启动也不能停止。"
    answer: "参考作答（仿写示范，非原文）：PID 1 can be stuck in D state for extended periods of time, up to 10 minutes in the user's production environment and 3-5 minutes with our synthetic reproducer. This prevents ssh logins / new user sessions from being created / and system services cannot be restarted or containers started or stopped. 写法要点：第 1 句把两个数字各挂一个环境（production environment / synthetic reproducer），用 and 并列；第 2 句 This prevents 开头，后果全部用运维语言，斜杠并列保留事故现场的紧迫感，不翻译成内核术语。"
    source: "Caron Wills has been running into a problem where their low latency workloads are causing systemd / PID 1 to be stuck in D state for extended periods of time, up to 10 minutes in their production environment, and I have seen 3-5 minutes in testing my synthetic reproducers. This prevents user sessions from being created / ssh logins fail / and system services cannot be restarted or containers cannot be killed or launched."
    link: "https://lore.kernel.org/linux-mm/<20261103075940.110308-1-matthew.ruffell@canonical.com>/"
  - type: closing
    tagline: "每日一句：Write the impact in the operator's language, and the cause in the kernel's."
    source: "仿写示范"
---
