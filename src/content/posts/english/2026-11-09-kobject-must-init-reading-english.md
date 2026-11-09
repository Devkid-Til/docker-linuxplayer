---
title: "阅读：一封给 kobject「立规矩」的 cover letter——__must_init 如何钓出全树漏写的 release"
date: "2026-11-09"
desc: "今日重点：阅读——精读 Ian Rogers 的 __must_init v3 cover letter。一个编译器属性从 LPC 讨论出发，三轮改名、引用官方文档立规，最后像撒网一样钓出全树 8 个缺 release 回调的子系统。看这封信怎么把「立规矩」写得让各维护者没法拒绝。"
column: "english"
focus: "阅读"
tags: ["阅读", "写作"]
blocks:
  - type: hook
    text: >-
      <strong>今日重点：📖 阅读</strong>——内核里有一类改动最难推：<strong>给既有代码立一条新规矩</strong>。
      规矩本身一句话能说完，难的是让十几个子系统的维护者都认账。Google Ian Rogers 的
      <strong>[PATCH v3 0/9] Add __must_init and require explicit kobj_type::release</strong>
      就是一封立规矩的 cover letter：先立编译器属性，再引官方文档当依据，最后公布「执法结果」。
      精读它的三段论证结构。

  - type: divider
    label: "📖 阅读：机制定义 + 一段命名考古"
    kind: primary

  - type: quote
    title: "真实原文 · cover letter 开场两段（完整无删节）"
    meta: "dri-devel · [PATCH v3 0/9] Add __must_init and require explicit kobj_type::release · Ian Rogers (Google) 〔11-09 06:39 北京〕"
    link: "https://lore.kernel.org/dri-devel/<20261108223913.3624571-1-irogers@google.com>/"
    text: >-
      Clang supports the 'require_explicit_initialization' attribute on struct
      fields to enforce that the field is explicitly initialized when an
      aggregate object is constructed, emitting -Wuninitialized-explicit-init
      (enabled by default) if the field is omitted.

      Following discussion at the Linux Plumbers Conference [1], patch 1 adds
      the attribute to include/linux/compiler_attributes.h as __must_init. In
      v1 it was called __require_explicit_initialization. Kees picked up that
      patch with a first seq_file user [2], and in that thread Greg suggested
      the shorter __must_init spelling, which Kees and Miguel agreed to. As
      the attribute did not land in the v7.4 merge window, Kees asked that
      this series carry the renamed attribute.

  - type: paragraph
    text: >-
      <strong>第一段是「机制说明」的标准骨架</strong>：主句 <code>Clang supports the ... attribute
      on struct fields</code> 给属性落户（谁的特性、作用于什么），不定式 <code>to enforce that
      ...</code> 说强制什么，现在分词 <code>emitting -Wuninitialized-explicit-init ... if the
      field is omitted</code> 补违规后果——<strong>支持什么 → 强制什么 → 漏了会怎样</strong>，三拍
      一段说完。写机制定义时照这个骨架套，不会漏要素。

  - type: paragraph
    text: >-
      <strong>第二段是一段「命名考古」，也是三个社区高频动词的现场教学。</strong><code>Kees
      picked up that patch</code>——<code>pick up</code> 是「维护者把别人的补丁接手进自己的
      分支」，不是捡起；<code>Greg suggested the shorter __must_init spelling, which Kees
      and Miguel agreed to</code>——改名不是作者拍的板，是 Greg 提议、两位维护者附议；
      <code>the attribute did not land in the v7.4 merge window</code>——<code>land</code>
      专指「赶进合并窗落地」；收尾 <code>Kees asked that this series carry the renamed
      attribute</code>——<code>carry</code> 是「本系列捎带」。四个动词把「一个名字怎么被社区
      讨论出来」讲得明明白白，也把立规矩的正当性顺手建立了：<strong>这不是我一个人的主意</strong>。

  - type: divider
    label: "📖 阅读：引文档立规 + 公布「执法结果」"
    kind: section

  - type: quote
    title: "真实原文 · 引 kobject.rst + annotating 一段（完整无删节）"
    meta: "同 cover letter · 论证章"
    link: "https://lore.kernel.org/dri-devel/<20261108223913.3624571-1-irogers@google.com>/"
    text: >-
      As Documentation/core-api/kobject.rst notes:
        "One important point cannot be overstated: every kobject must have a
        release() method, and the kobject must persist (in a consistent state)
        until that method is called. If these constraints are not met, the
        code is flawed."

      Annotating struct kobj_type::release caught struct kobj_type definitions
      across the tree that omitted .release:
      - Patches 2-8 fix struct kobj_type definitions where dynamically
        allocated kobjects, ksets, or enclosing structures were either leaked
        on kobject_put(), freed prematurely before kobject release, or missing
        proper static initializers.
      - Patch 9 annotates struct kobj_type::release with __must_init and
        explicitly sets .release = NULL (with explanatory comments prefixed
        with "Pre-existing:") on the remaining legacy struct kobj_type
        definitions whose kobjects are static, per-CPU, permanent firmware
        structures, or embedded in devm- or parent-managed allocations.

  - type: paragraph
    text: >-
      <strong>先引「宪法」再执法。</strong><code>As Documentation/core-api/kobject.rst
      notes:</code> 加一段逐字引用——cover letter 里引用官方文档，等于给改动找宪法依据：规矩不是我
      定的，是文档里一直写着的，我只是让它可被编译器检查。这段引文本身也值得背：
      <code>cannot be overstated</code>（再怎么强调也不为过）是强调句的天花板；收尾
      <code>the code is flawed</code> 四个字下判词，不带脏字但毫无余地——文档措辞里罕见的
      强硬，被作者精准地借用了。

  - type: paragraph
    text: >-
      <strong>执法结果一句开场：</strong><code>Annotating struct kobj_type::release caught
      struct kobj_type definitions across the tree that omitted .release</code>——主语是
      「标注」这个动作，谓语 <code>caught</code>（抓到）用得极妙：标注像撒网，网住的全是
      既有问题，仿佛它们自己游了进来。接着 <code>either leaked on kobject_put(), freed
      prematurely before kobject release, or missing proper static initializers</code>
      把三类故障排比列出——<strong>漏释放、提前释放、压根没初始化</strong>，一对反义加一个缺省，
      评审一看就知道这张网捞上来的不是误会，是真 bug 温床。

  - type: highlight
    title: "阅读拆点 · 四个值得内化的说法"
    meta: "同 cover letter · 学会抓重点"
    link: "https://lore.kernel.org/dri-devel/<20261108223913.3624571-1-irogers@google.com>/"
    points:
      - label: "cannot be overstated（强调句天花板）"
        text: "<code>One important point cannot be overstated: ...</code> 字面「这一点无法被过度强调」，即「再怎么强调也不为过」。写文档或邮件要强调某条铁律时用它起头，后面必接冒号 + 规则本体。比 <code>It is very important that ...</code> 高一个量级，且是内核文档里真实在用的原句。"
      - label: "picked up / land in the merge window / carry（流程动词三件套）"
        text: "<code>pick up a patch</code> = 维护者接手某补丁；<code>land in the v7.4 merge window</code> = 赶进某个版本的合并窗落地（没赶上就说 <code>did not land in</code>）；<code>this series carry the renamed attribute</code> 的 <code>carry</code> = 本系列捎带。读 cover letter 的变更史时，这三个动词出现频率极高。"
      - label: "Annotating X caught Y across the tree（撒网句式）"
        text: "检查/标注类工作的成果汇报模板：主语是检查动作，谓语 <code>caught</code>，宾语是<em>既有问题</em>。言下之意「我不生产 bug，我只是让它们现形」。同义替换：<code>The audit turned up ... / The new warning exposed ...</code>。"
      - label: "leaked on kobject_put() / freed prematurely（故障反义对）"
        text: "内存管理批评的经典反义对：<code>leaked</code>（该放不放）对 <code>freed prematurely</code>（不该放先放）。<code>prematurely</code>（过早地）是评审高频词，配对的还有 <code>freed twice</code>。成对记住，读 bug 报告时一眼定位是哪一类。"

  - type: divider
    label: "✨ 辅助彩蛋（写作）"
    kind: section

  - type: highlight
    title: "写作彩蛋 · AI 披露写法 + 求 Ack 的礼貌句式"
    meta: "同 cover letter · 文末与流程章"
    link: "https://lore.kernel.org/dri-devel/<20261108223913.3624571-1-irogers@google.com>/"
    points:
      - label: "原文（AI 披露句）"
        text: "<code>Note on tool use: An LLM coding assistant was used to help audit the compiler diagnostics across the tree, draft the fixes and changelog descriptions, and verify builds and review feedback.</code>"
      - label: "披露位置：cover letter，不是 tag"
        text: "v2 变更记录写明 <code>Move LLM assistance attribution from Assisted-by tags to this cover letter per commit 1e035297ffda</code>——社区现行做法：AI 辅助披露放在<strong>封面信正文</strong>（说明工具参与了哪些环节：审计诊断、起草修复、验证构建），不进 commit message 的署名链。用被动语态 <code>was used to help ...</code>，主语是工具，责任仍在作者。"
      - label: "求 Ack 句式：still needed + would be much appreciated"
        text: "<code>Subsystem maintainer Acked-by tags are still needed (and would be much appreciated!) for the following three patches</code>——催办但不施压的标准说法：先陈述事实 <code>are still needed</code>，再用括号加感叹号表谢意 <code>(and would be much appreciated!)</code>，最后点名具体是哪几个补丁。跨子系统推系列时照抄。"
    relevance: "和你相关：哪天你交跨子系统系列，「点名补丁 + still needed + would be much appreciated」这套催 Ack 语言直接可用；用 AI 辅助写补丁时，按本信格式在 cover letter 披露，别塞进 commit message。"

  - type: divider
    label: "✍️ 今日练习"
    kind: section

  - type: exercise
    text: "阅读理解（基于上方引文回答，每题一句话英文）：① __must_init 属性漏初始化字段时会触发什么警告？这个警告需要手动打开吗？（提示：第一段找 -W 开头的词）② 这个属性从 v1 到本版改了什么？改名是谁提议、谁附议的？（提示：找 suggested the shorter）③ 作者引用 kobject.rst 那段话，要论证的结论是什么？（提示：找 every kobject must have）"
    answer: "参考答案（仿写示范，言之成理即可）：① It emits -Wuninitialized-explicit-init, and the warning is enabled by default — no manual opt-in is needed. ② It was renamed from __require_explicit_initialization to the shorter __must_init; Greg Kroah-Hartman suggested the shorter spelling, and Kees Cook and Miguel Ojeda agreed to it. ③ He quotes it as the authority that every kobject must have a release() method — so kobj_type definitions omitting .release are flawed and worth fixing across the tree."
    source: >-
      Clang supports the 'require_explicit_initialization' attribute on struct
      fields to enforce that the field is explicitly initialized when an
      aggregate object is constructed, emitting -Wuninitialized-explicit-init
      (enabled by default) if the field is omitted. ... In v1 it was called
      __require_explicit_initialization. Kees picked up that patch with a first
      seq_file user [2], and in that thread Greg suggested the shorter
      __must_init spelling, which Kees and Miguel agreed to. ... As
      Documentation/core-api/kobject.rst notes: "One important point cannot be
      overstated: every kobject must have a release() method, and the kobject
      must persist (in a consistent state) until that method is called. If
      these constraints are not met, the code is flawed."
    link: "https://lore.kernel.org/dri-devel/<20261108223913.3624571-1-irogers@google.com>/"

  - type: closing
    tagline: "Quote the rules before you enforce them — authority first, patch second."
    source: "素材：lore.kernel.org dri-devel · [PATCH v3 0/9] __must_init cover letter（Ian Rogers，〔11-09 06:39 北京〕，原文经 lore git 协议逐字提取）· 内核英语 · 每日一篇"
---
