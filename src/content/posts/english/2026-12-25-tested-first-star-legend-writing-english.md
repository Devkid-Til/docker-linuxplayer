---
title: "写作：先交成绩再划重点——MIPS PREEMPT_RT 33 贴封面信的「结果先行 + 星标图例」"
date: "2026-12-25"
desc: "今日重点：写作——拆 Bootlin 的 MIPS PREEMPT_RT v2 封面信：has been tested 结果先行、from 12ms to 115µs 数字对比、星标图例分清实测与理论、33/33 验收清单式收尾。"
column: "english"
focus: "写作"
tags: ["写作", "地道表达"]
blocks:
  - type: hook
    text: >-
      <strong>今日重点：✍️ 写作</strong>——12-19 我们拆过一封 20 行的小系列封面信；今天换大块头：Bootlin 的
      Théo Lebrun 交出的 <code>[PATCH v2 00/33] MIPS: add PREEMPT_RT support</code>。
      33 个补丁把一个架构扶上 PREEMPT_RT，封面信却只有约 60 行。它教的不是「怎么写开场白」，
      而是大系列最需要的四件事：<strong>结果先行</strong>（先交测试成绩）、<strong>数字对比</strong>（from X to Y）、
      <strong>诚实划界</strong>（星号强调 *my usecase*）、<strong>图例与分组</strong>（星标 = 我实测过）。
      外加收尾补丁 33/33 的「验收清单式」commit message——今天四个写作动作都来自同一封真实邮件。

  - type: divider
    label: "✍️ 主课一：结果先行——has been tested + from X to Y"
    kind: primary

  - type: quote
    title: "真实原文 · 封面信开篇三段"
    meta: "linux-rt-devel · [PATCH v2 00/33] MIPS: add PREEMPT_RT support · Théo Lebrun · 〔12-25 02:46 北京〕"
    link: "https://lore.kernel.org/linux-rt-devel/<20261224-rt-mips-preempt-rt-v2-0-be8ce9341ef3@bootlin.com>/"
    text: >-
      Working PREEMPT_RT support has been tested on Mobileye EyeQ5 and EyeQ6H. They have clocked a few hours~days each, running part time with runtime checks (to detect bugs) and part time without (to measure latency).<br><br>
      Cyclictest worst latency numbers are good, going from 12ms to 115µs worst case on EyeQ5. EyeQ6H goes from 35ms to 190µs. System workload was a mix of idle / hackbench / mbw / iperf3 both ways.<br><br>
      &nbsp;&nbsp;&nbsp;# cyclictest -m -S -p90 -i200 -h400 -q -D600

  - type: paragraph
    text: >-
      这封 33 贴的封面信，开头没有 <code>This series</code> 当主语，第一句直接交成绩：
      <code>Working PREEMPT_RT support has been tested on ...</code>。<strong>现在完成时 + 被动</strong>的组合拳——
      完成时告诉读者「事已经成了」，被动把功劳从「我」移到「支持」本身，读起来像测试报告而不是邀功信。
      大系列的评审第一眼要的就是「这东西跑过吗」，作者第一段就回答了。
      <br><br>
      第二段是数字对比句：<code>going from 12ms to 115µs worst case on EyeQ5</code>。
      <code>from X to Y</code> 把「改进前 → 改进后」压进一个介词短语，<code>worst case</code> 钉住度量口径
      （最坏延迟，不是平均值），<code>on EyeQ5</code> 钉住平台。三个限定各管一件事：<strong>多少、什么口径、在哪台机器</strong>。
      下一句 <code>EyeQ6H goes from 35ms to 190µs</code> 换个动词（goes）避免复读，结构照搬。
      <br><br>
      第三段直接把测试命令贴出来（cyclictest 参数全给）——<strong>可复现性本身就是说服力</strong>。
      评审想挑刺时，先自己动手跑一遍，比回十封邮件都快。
      <br><br>
      句式模板（仿写示范）：<code>&lt;能力&gt; has been tested on &lt;平台A&gt; and &lt;平台B&gt;. ... numbers are good, going from &lt;旧值&gt; to &lt;新值&gt; &lt;口径&gt; on &lt;平台A&gt;.</code>
      <br><br>
      词汇：<code>cyclictest</code> 是 rt-tests 套件里的延迟测量工具，PREEMPT_RT 的事实标准考场；
      <code>hackbench / mbw / iperf3</code> 分别是调度压力、内存带宽、网络吞吐负载——覆盖「系统忙」的三种典型形态。
      <a href="https://lore.kernel.org/linux-rt-devel/&lt;20261224-rt-mips-preempt-rt-v2-0-be8ce9341ef3@bootlin.com&gt;/">🔗 原文</a>

  - type: divider
    label: "✍️ 主课二：诚实划界——*my usecase* 的星号强调"
    kind: section

  - type: quote
    title: "真实原文 · 划界段（第四段）"
    meta: "linux-rt-devel · 同封面信 · Théo Lebrun · 〔12-25 02:46 北京〕"
    link: "https://lore.kernel.org/linux-rt-devel/<20261224-rt-mips-preempt-rt-v2-0-be8ce9341ef3@bootlin.com>/"
    text: >-
      Please note that a good chunk of this series is not strictly required for *my usecase*. The goal was to make a read-through arch/mips/ and fix glaring issues. Hopefully others can test and report back; I can give pointers to anyone unfamiliar if needed.

  - type: paragraph
    text: >-
      大系列最容易被问的问题是「这 33 贴都是你要的吗」。作者不等问，自己先划界：
      <code>a good chunk of this series is not strictly required for *my usecase*</code>。
      三个词都值得拿：<code>a good chunk of</code>（相当大一部分，口语化但邮件里很稳）、
      <code>not strictly required</code>（不严格必需——比 not needed 留余地，承认「有它更好」）、
      <code>*my usecase*</code>（纯文本邮件里的星号 = 斜体，把「我的」重读——言下之意：对别人的用例可能就是必需的）。
      <br><br>
      下一句交底动机：<code>The goal was to make a read-through arch/mips/ and fix glaring issues</code>。
      <code>make a read-through</code> 是「通读一遍」的名词化用法，<code>glaring issues</code> 是「明显的问题」
      （glaring = 刺眼得藏不住的）——把 33 贴的来历一句话说清：我不是为某个 bug 来的，我是通读代码顺手修来的。
      <br><br>
      收尾是邀请测试：<code>Hopefully others can test and report back; I can give pointers to anyone unfamiliar if needed.</code>
      <code>Hopefully</code> 开头软化请求；分号后半句给支持——<code>give pointers</code> 是「指路/给提示」，
      不是 hand-holding（手把手教）。<strong>请求别人出力时，同时声明自己会提供什么</strong>，这是大系列封面信的标配姿态。
      <br><br>
      句式模板（仿写示范）：<code>Please note that a good chunk of this series is not strictly required for *&lt;限定范围&gt;*. The goal was to &lt;真实动机&gt;. Hopefully others can &lt;请求&gt;; I can &lt;提供的帮助&gt; if needed.</code>
      <a href="https://lore.kernel.org/linux-rt-devel/&lt;20261224-rt-mips-preempt-rt-v2-0-be8ce9341ef3@bootlin.com&gt;/">🔗 原文</a>

  - type: divider
    label: "✍️ 主课三：图例与分组——A star means ..."
    kind: section

  - type: quote
    title: "真实原文 · 补丁列表的说明与分组头"
    meta: "linux-rt-devel · 同封面信 · Théo Lebrun · 〔12-25 02:46 北京〕"
    link: "https://lore.kernel.org/linux-rt-devel/<20261224-rt-mips-preempt-rt-v2-0-be8ce9341ef3@bootlin.com>/"
    text: >-
      Below is a list of patches. A star means it is code I can run on my targets. The rest is all theoretical (because platform-specific code).<br><br>
      &nbsp;&nbsp;&nbsp;# Raw spinlocks<br>
      &nbsp;&nbsp;&nbsp;# Atomic context fixes<br>
      &nbsp;&nbsp;&nbsp;# IRQ threading fixes<br>
      &nbsp;&nbsp;&nbsp;# KVM<br>
      &nbsp;&nbsp;&nbsp;# Config

  - type: paragraph
    text: >-
      33 贴一口气列出来之前，作者先立图例：<code>A star means it is code I can run on my targets. The rest is all theoretical (because platform-specific code).</code>
      一句话把 33 贴切成两类：<strong>带星 = 我在真机上跑过；不带星 = 理论正确但没条件测</strong>（平台专属代码，他没有那些老机器）。
      这个动作对评审极其友好——带星的可以少问「你测过吗」，不带星的直接知道该找谁帮忙验。<strong>把「我测过什么」前置说明，比事后逐条解释省事得多</strong>。
      <br><br>
      分组也值得学：33 贴没有按文件或子系统排，而是按<strong>改动性质</strong>分五组——Raw spinlocks（锁转 raw）、
      Atomic context fixes（原子上下文修复）、IRQ threading fixes（中断线程化）、KVM、Config。
      评审按「性质」审同一类问题，比按「文件」跳着审快得多；组名本身也成了目录。
      <br><br>
      注意原文里这五行组头前的 <code>#</code> 是引用缩进，不是 Markdown 标题——纯文本邮件里没有字体大小，
      靠 <code>#</code> 前缀和空行撑出视觉层级。
      <br><br>
      句式模板（仿写示范）：<code>Below is a list of patches. A star means &lt;图例含义&gt;. The rest is all &lt;未覆盖类别的定性&gt; (because &lt;原因&gt;).</code>
      <br><br>
      顺带回指主课二：「实测与理论分开标」正是 <code>not strictly required for *my usecase*</code> 的配套动作——
      先诚实划界「不全是我的用例」，再用星标告诉你「哪些我有把握」。<strong>诚实不是一句声明，是一套互相咬合的写法</strong>。
      <a href="https://lore.kernel.org/linux-rt-devel/&lt;20261224-rt-mips-preempt-rt-v2-0-be8ce9341ef3@bootlin.com&gt;/">🔗 原文</a>

  - type: divider
    label: "✍️ 主课四：验收清单式收尾——33/33 的 commit message"
    kind: section

  - type: quote
    title: "真实原文 · 33/33（允许开启 PREEMPT_RT）正文"
    meta: "linux-rt-devel · [PATCH v2 33/33] MIPS: Allow to enable PREEMPT_RT · Théo Lebrun · 〔12-25 02:49 北京〕"
    link: "https://lore.kernel.org/linux-rt-devel/<20261224-rt-mips-preempt-rt-v2-33-be8ce9341ef3@bootlin.com>/"
    text: >-
      MIPS meets all requirements in Documentation/core-api/real-time/architecture-porting.rst:<br><br>
      &nbsp;&nbsp;- IRQ_FORCED_THREADING, with clockevent, PMU and IPI interrupts kept in hard irq context.<br>
      &nbsp;&nbsp;- Kernel preemption.<br>
      &nbsp;&nbsp;- POSIX CPU timers expire in task context.<br>
      &nbsp;&nbsp;- ...<br><br>
      Allow to enable PREEMPT_RT, except with:<br><br>
      &nbsp;&nbsp;- MACH_DECSTATION: rtc_lock, a spinlock_t shared with other drivers, is taken in the DS1287 clockevent callbacks.<br>
      &nbsp;&nbsp;- SGI_IP22 and SGI_IP28: the bus error interrupt sends SIGBUS from hard irq context.<br><br>
      Lazy preemption is not supported yet, as MIPS does not use the generic entry code.

  - type: paragraph
    text: >-
      33 贴的最后一颗是把 Kconfig 开关打开，只改 1 行，但 commit message 写了三段，段段有模板价值。
      <br><br>
      第一段「交卷」：<code>MIPS meets all requirements in &lt;文档&gt;:</code> 然后逐条列出——
      <strong>「对照文档逐条打勾」是「开启某特性」类补丁的标准写法</strong>。每条短到一两行，评审拿着文档核，
      不需要相信作者说的「我检查过了」。
      <br><br>
      第二段「列例外」：<code>Allow to enable PREEMPT_RT, except with:</code> 三个平台被排除，
      每个例外都附<strong>具体原因</strong>（哪把锁、在哪个回调里、为什么冲突）——不是「这些平台不行」，
      而是「这些平台因为 X 不行」，将来有人想解开其中任何一个，直接照着原因修。
      <br><br>
      第三段「交底限制」：<code>Lazy preemption is not supported yet, as MIPS does not use the generic entry code.</code>
      <code>not ... yet</code> 表示「现在没有、将来可能有」；<code>as</code> 引出原因，指向架构层面的根本约束
      （MIPS 没用 generic entry 框架）。<strong>已知限制主动写出来，比等评审翻出来问要主动得多</strong>。
      <br><br>
      句式模板（仿写示范）：<code>&lt;对象&gt; meets all requirements in &lt;文档&gt;: - &lt;条目&gt; ... Allow to enable &lt;特性&gt;, except with: - &lt;例外&gt;: &lt;原因&gt;. &lt;限制&gt; is not supported yet, as &lt;根本原因&gt;.</code>
      <br><br>
      词汇：<code>generic entry code</code> 是内核的通用入口框架（kernel/entry/），架构接入它才能白拿 lazy preemption 等公共能力；
      <code>IRQ_FORCED_THREADING</code> 是 RT 的核心机制——中断处理默认被线程化，可调度。
      <a href="https://lore.kernel.org/linux-rt-devel/&lt;20261224-rt-mips-preempt-rt-v2-33-be8ce9341ef3@bootlin.com&gt;/">🔗 原文</a>

  - type: divider
    label: "✨ 辅助彩蛋：地道表达 · A different tradeoff could be ... Can that occur?!"
    kind: section

  - type: quote
    title: "真实原文 · 17/33 取舍讨论与开放问题"
    meta: "linux-rt-devel · [PATCH v2 17/33] MIPS: mm: tlb-r4k: do not allocate memory for TLB uniquification · Théo Lebrun · 〔12-25 02:47 北京〕"
    link: "https://lore.kernel.org/linux-rt-devel/<20261224-rt-mips-preempt-rt-v2-17-be8ce9341ef3@bootlin.com>/"
    text: >-
      Notice we introduce serialisation on secondary CPU boot or CPU PM exit. A different tradeoff could be to alloc one buffer per CPU to avoid the shared resource.<br><br>
      If a later CPU has more TLB entries than the boot CPU, skip the uniquification with a warning. Can that occur?!

  - type: paragraph
    text: >-
      这两句是「提交方案时如何讨论备选与不确定」的范本。
      <br><br>
      第一句 <code>A different tradeoff could be to alloc one buffer per CPU to avoid the shared resource</code>——
      不说 <code>We could also ...</code>（像在推销备选），而把讨论对象从「人」换成「取舍」：
      <code>a different tradeoff</code>（另一种取舍）作为主语，<code>could be</code> 保持虚拟语气。
      潜台词：我知道还有这条路，我选了当前这条，理由你看得见，但欢迎来辩。<strong>承认取舍存在，比假装方案唯一要可信</strong>。
      <br><br>
      第二句 <code>Can that occur?!</code>——问号加感叹号，直白地表达「我自己都不确定」。
      作者在新 CPU 的 TLB 条目比启动 CPU 多这个边角情况上，选择跳过并告警，然后直接把疑问甩给评审。
      <strong>开放问题写在 commit message 里，等于把评审最可能问的点提前点名</strong>——这比藏着掖着高效得多。
      <br><br>
      用法：提交方案时，用 <code>A different tradeoff could be ...</code> 列出你没选的路线；
      遇到自己拿不准的边角，用 <code>Can that occur?!</code> 式的短问句直接点名——疑问公开化是内核邮件的常见姿态。
      <a href="https://lore.kernel.org/linux-rt-devel/&lt;20261224-rt-mips-preempt-rt-v2-17-be8ce9341ef3@bootlin.com&gt;/">🔗 原文</a>

  - type: divider
    label: "✍️ 今日练习"
    kind: primary

  - type: exercise
    text: >-
      仿写题（场景为虚构，句型全部来自今天的真实原文）：

      你刚完成 RISC-V 某开发板（就叫 orb64）的 PREEMPT_RT 适配：5 个补丁的小系列，cyclictest 最坏延迟从 8ms 压到 95µs。
      其中 4 贴你在真机上测过，1 贴是修一个你没有的板型的时钟驱动，只能保证代码正确。

      请写三样东西：

      ① 一句<strong>结果先行</strong>的开篇：用 has been tested on ... 起句，再跟一句 going from ... to ... 的数字对比（口径写 worst case，平台写 orb64）。

      ② 一句<strong>图例</strong>：用 A star means ... The rest is all ... (because ...) 把「实测过」和「理论正确」分开。

      ③ 一句<strong>已知限制交底</strong>：用 ... is not supported yet, as ... 说明某项能力（可虚构，如 lazy preemption）为什么没有，根因指向哪里。
    answer: >-
      参考答案（以下为仿写示范，不是原文）：

      ① Working PREEMPT_RT support has been tested on the orb64 board. Cyclictest worst latency numbers are good, going from 8ms to 95µs worst case on orb64.

      要点：现在完成时被动起句，先给「已测试」的状态；数字对比带口径（worst case）和平台（on orb64），与原文同构。

      ② Below is a list of patches. A star means it is code I can run on my orb64. The rest is all theoretical (because it targets a board variant I do not have).

      要点：图例一句话分清「我测过」与「理论正确」，括号给原因——评审立刻知道第 5 贴该找谁帮忙验。

      ③ Lazy preemption is not supported yet, as orb64's interrupt controller does not implement the threaded-NMI path required by the generic entry code.

      要点：not ... yet 留将来余地 + as 引出架构层面的根因。限制自己说出来，比等评审翻出来问要主动。

      对照原文：原文是 33 贴大系列、双平台（EyeQ5/EyeQ6H）、双数字（12ms→115µs / 35ms→190µs）；参考答案是 5 贴小系列、单平台单数字。结构是同一套：结果先行（完成时被动）→ 数字对比（from X to Y + 口径 + 平台）→ 图例（星 = 实测，括号给原因）→ 限制交底（not yet + as 根因）。
    source: >-
      [PATCH v2 00/33] MIPS: add PREEMPT_RT support / Working PREEMPT_RT support has been tested on Mobileye EyeQ5 and EyeQ6H. They have clocked a few hours~days each, running part time with runtime checks (to detect bugs) and part time without (to measure latency). Cyclictest worst latency numbers are good, going from 12ms to 115µs worst case on EyeQ5. EyeQ6H goes from 35ms to 190µs. System workload was a mix of idle / hackbench / mbw / iperf3 both ways. / Please note that a good chunk of this series is not strictly required for *my usecase*. The goal was to make a read-through arch/mips/ and fix glaring issues. Hopefully others can test and report back; I can give pointers to anyone unfamiliar if needed. / Below is a list of patches. A star means it is code I can run on my targets. The rest is all theoretical (because platform-specific code). / [PATCH v2 33/33] MIPS: Allow to enable PREEMPT_RT / MIPS meets all requirements in Documentation/core-api/real-time/architecture-porting.rst: - IRQ_FORCED_THREADING, with clockevent, PMU and IPI interrupts kept in hard irq context. - Kernel preemption. - POSIX CPU timers expire in task context. ... Allow to enable PREEMPT_RT, except with: - MACH_DECSTATION: rtc_lock, a spinlock_t shared with other drivers, is taken in the DS1287 clockevent callbacks. - PCI_LANTIQ: ebu_lock, a spinlock_t shared with other drivers, is taken with irqs disabled in the PCI configuration space accessors. - SGI_IP22 and SGI_IP28: the bus error interrupt sends SIGBUS from hard irq context. Lazy preemption is not supported yet, as MIPS does not use the generic entry code.
    link: "https://lore.kernel.org/linux-rt-devel/<20261224-rt-mips-preempt-rt-v2-0-be8ce9341ef3@bootlin.com>/"

  - type: closing
    tagline: "Lead with the score, then mark your stars."
    source: "素材：lore.kernel.org linux-rt-devel 12-25 窗口（[PATCH v2 00/33] MIPS: add PREEMPT_RT support 封面信 + 17/33 + 33/33）· 内核英语 · 每日一篇"
---
