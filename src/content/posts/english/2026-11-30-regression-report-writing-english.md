---
title: "写作：一封教科书级回归报告——bisect 一句话、数据带分母、观察与推断分账"
date: "2026-11-30"
desc: "今日重点：写作——昨夜 netdev 一小时三连发：Chris Bannister 两封 [REGRESSION] 报告 + 一组修复封面信。拆回归报告的开场三段式（症状定位 / bisect / regzbot 注册）、证据段的「观察与推断分账」、封面信的上交判断权与 AI 披露，以及 Fixes/Closes 的引用闭环。"
column: "english"
focus: "写作"
tags: ["写作", "地道表达"]
blocks:
  - type: hook
    text: >-
      <strong>今日重点：✍️ 写作</strong>——昨夜 netdev 出现一条教科书级的故事线：Chris Bannister
      一小时内连发三封邮件——<strong>两封 [REGRESSION] 回归报告</strong>（05:45 / 05:58 北京）
      加<strong>一组修复补丁</strong>（06:36 北京），把 rtnetlink 一个引入半年的乱序回归
      从报告到修复一次走完。回归报告是内核邮件里<strong>格式最严的文体</strong>，也是新人最现实的
      首次贡献——不用会写驱动，只要说清「从哪个版本开始坏、怎么复现」。今天拆这三封邮件学写法。

  - type: divider
    label: "✍️ 主菜一：回归报告的开场三段式"
    kind: primary

  - type: quote
    title: "真实原文 · 第一封报告的开场三段（无删节）"
    meta: "netdev · [REGRESSION] rtnetlink: RTM_GETLINK reply can be queued after a newer RTM_NEWLINK since v7.2 · Chris Bannister · 〔11-30 05:45 北京〕"
    link: "https://lore.kernel.org/netdev/<20261129214529.4059732-1-kernel@cbannister.uk>/"
    text: >-
      I diagnosed a repeating failure of systemd-networkd 262.1 in a
      personal project's CI to a regression introduced during the 7.2 cycle,
      where a full RTM_GETLINK reply can arrive out of order, causing
      systemd-networkd to log "Lost carrier" and stay there even though
      the kernel's view was that the link had carrier. This was traced to
      rtnl_getlink(). For a full RTM_GETLINK it used to read the link state
      and queue the reply with the RTNL lock held. It now queues the reply
      after releasing the lock, which means a reply can be queued after a
      notification of a later change to the same link.

      It bisects to e896e5c0734b ("rtnetlink: do not acquire RTNL in
      rtnl_getlink() with RTEXT_FILTER_NAME_ONLY") [1], patch 3 of the
      series merged as aa064a614efc: clean at patch 2 (00888feb6014),
      reproduces at patch 3. v7.3.6 carries the change, and it is unfixed in
      mainline as of v7.4-rc4.

      #regzbot introduced: e896e5c0734b

  - type: paragraph
    text: >-
      先看标题公式：<code>[REGRESSION] rtnetlink: RTM_GETLINK reply can be queued after a
      newer RTM_NEWLINK since v7.2</code>——<strong>[REGRESSION] 标签 + 子系统 + 一句平实的
      症状 + since 版本号</strong>。不写「fix」，不写情绪词，症状用外部可观察的语言（reply can be
      queued after a newer RTM_NEWLINK），结尾 <code>since v7.2</code> 把引入窗口直接写死在标题里，
      维护者扫列表时一眼就知道「这是回归、坏在哪个版本」。

  - type: paragraph
    text: >-
      正文三段各有不可替代的职责。<strong>第一段 = 症状 → 根因一句定位</strong>：<code>I diagnosed
      a repeating failure of X to a regression introduced during the 7.2 cycle, where …</code>——
      先说用户态看到什么（systemd-networkd 报 Lost carrier），再说旧行为 vs 新行为
      （used to … with the RTNL lock held / It now … after releasing the lock），
      <strong>used to … / It now … 是写新旧对比的固定句对</strong>。<strong>第二段 = bisect 句 +
      版本范围句</strong>：<code>It bisects to &lt;sha&gt;</code>，干净点和复现点同时给出
      （clean at patch 2 / reproduces at patch 3），让维护者不用自己猜边界；<code>v7.3.6 carries
      the change, and it is unfixed in mainline as of v7.4-rc4</code> 一句圈定影响面——stable
      已带、主线未修。<strong>第三段 = #regzbot 注册行</strong>：<code>#regzbot introduced:
      e896e5c0734b</code>，把回归登记进跟踪机器人，之后它的合入状态会被自动追踪——<strong>这一行
      是给机器读的，和给人读的段落同样重要</strong>。

  - type: divider
    label: "✍️ 主菜二：证据段——数据带分母，观察与推断分账"
    kind: primary

  - type: quote
    title: "真实原文 · 观察数据与推断标注（三段摘录）"
    meta: "netdev · 同上第一封报告 · Chris Bannister · 〔11-30 05:45 北京〕"
    link: "https://lore.kernel.org/netdev/<20261129214529.4059732-1-kernel@cbannister.uk>/"
    text: >-
      In CI there were 4 hits in 12,798 link-ups on 7.3.4-300.fc45, and none
      in 12,521 on 6.18.65. Those counts come from the project's CI records
      and are not reproduced in the bundle.

      One hit was frozen in the lab. Its kernel state was correct: NOCARRIER
      clear, operstate UP, carrier counters 1/1 and linkwatch idle. That
      guest recovered only after it was saved and restored. Restored guests
      heal, probably through QEMU's announce (an inference that was not
      tested), so this hit says nothing about whether the loss would have
      persisted.

      No hit from an ordinary boot was captured with tracing on. Which
      networkd message carried the stale state is therefore inferred from the
      networkd source, not observed.

  - type: paragraph
    text: >-
      证据段的第一条规矩：<strong>计数必须带分母</strong>。<code>4 hits in 12,798 link-ups … and
      none in 12,521 on 6.18.65</code>——只说「复现 4 次」没有意义，4/12798 对比 0/12521
      才构成证据；并立刻交代数据出处与边界（from the project's CI records and are not
      reproduced in the bundle——CI 记录里的数，复现包里没有）。<strong>数据从哪来、覆盖到哪，
      和数字本身一起给</strong>。

  - type: paragraph
    text: >-
      第二条规矩，也是这封报告最值得学的地方：<strong>观察与推断分账</strong>。三处示范——
      <code>probably through QEMU's announce (an inference that was not tested)</code>
      括号里直接标注「这是没验证过的推断」；<code>this hit says nothing about whether the loss
      would have persisted</code> 主动声明这次观测<strong>不能</strong>证明什么；<code>is therefore
      inferred from the networkd source, not observed</code> 把「从源码推的，不是看到的」写在句尾。
      每处都在替读者划「事实 / 推断」的边界。<strong>维护者信任的不是从不出错的人，是把不确定性
      标清楚的人</strong>——这样写，评审不用追问「这是你看到的还是猜的」。

  - type: paragraph
    text: >-
      补一段这封报告里同样值得学的句子——<strong>AI 披露（报告版）</strong>：<code>The sections
      below were drafted by AI tools from the investigation records. I have reviewed them, and the
      numbers are from the run records in the bundle.</code> 三句话各司其职：哪部分是 AI 起草的
      （drafted by AI tools）、人做了什么（I have reviewed them）、数字的出处（from the run
      records）。<strong>披露的重点不是「用了 AI」，而是「人对哪些部分负责」</strong>。

  - type: divider
    label: "✍️ 主菜三：封面信——分帖概述、上交判断权、完整 AI 披露"
    kind: primary

  - type: quote
    title: "真实原文 · 修复系列封面信（分帖概述 + 上交判断权，无删节）"
    meta: "netdev · [PATCH net 0/3] rtnetlink: build full rtnl_getlink() replies in one RTNL section again · Chris Bannister · 〔11-30 06:36 北京〕"
    link: "https://lore.kernel.org/netdev/<20261129223628.2167924-1-kernel@cbannister.uk>/"
    text: >-
      1/3 looks the device up under RTNL again for requests that need RTNL.
      2/3 sends the reply before releasing RTNL. 3/3 adds a deterministic
      selftest for the netns case, which fails on that commit and on
      v7.4-rc4 and passes with 1/3 and 2/3.
      There is no deterministic selftest for the ordering. A single-patch
      version of 1/3 and 2/3 is available if preferred.

      One point on 3/3 needs a maintainer's judgement. The test holds RTNL
      by making the copy_to_user() in SIOCGIFCONF fault on a userfaultfd
      page, so it rests on dev_ifconf() copying out under RTNL. I cannot
      judge whether a test that depends on that detail is acceptable; if it
      is not, 1/3 and 2/3 stand without it.

  - type: paragraph
    text: >-
      封面信前半是<strong>分帖概述</strong>：<code>1/3 looks … / 2/3 sends … / 3/3 adds …</code>，
      每帖一个动词开头，并给测试的自证闭环（fails on that commit … and passes with 1/3 and
      2/3——坏内核上挂、修复后过）。注意两个主动交代：<code>There is no deterministic selftest
      for the ordering</code>（另一个 bug 没有等价测试，直说）；<code>A single-patch version of
      1/3 and 2/3 is available if preferred</code>（备选形态备好，等维护者选）。<strong>把对方可能
      要的选项提前摆出来，省一轮往返</strong>。

  - type: paragraph
    text: >-
      后半段是更高阶的写法——<strong>上交判断权</strong>。<code>One point on 3/3 needs a
      maintainer's judgement.</code> 先一句话标明「这一点不归我判断」；然后讲清技术依赖
      （测试靠 userfaultfd 让 copy_to_user() 缺页来持有 RTNL，依赖 dev_ifconf() 在 RTNL
      下拷出这个实现细节）；最后 <code>I cannot judge whether … is acceptable; if it is not,
      1/3 and 2/3 stand without it.</code>——<strong>说清楚自己判不了什么、以及判不下来时
      系列还怎么活</strong>。新人写补丁最容易犯的错是硬撑：明明拿不准，却装作拿得准。

  - type: quote
    title: "真实原文 · AI 披露（封面信版，无删节）"
    meta: "netdev · 同上封面信 · Chris Bannister · 〔11-30 06:36 北京〕"
    link: "https://lore.kernel.org/netdev/<20261129223628.2167924-1-kernel@cbannister.uk>/"
    text: >-
      AI assistance: the investigation, the reproducers, the fix, the
      selftest, the commit messages and this cover letter were produced by
      AI tools directed by me: Claude Opus 5.5, Claude Fable 5.2 and Claude
      Sonnet 5.5 (Anthropic), and OpenAI gpt-6.2-sol and gpt-6.2-astra via
      Codex. Claude Fable 5.2 designed the fix and the selftest, and
      gpt-6.2-astra reviewed the fix.

      I personally reproduced both regressions on a bare-metal machine,
      reviewed nlrace.c and the fix patches, read the selftest without
      running it, and read rtnl_getlink() and __dev_change_net_namespace().

  - type: paragraph
    text: >-
      封面信版披露比报告版更完整，结构是<strong>「AI 干了什么 + 分工 + 我干了什么」三段</strong>：
      先列 AI 产出的范围（调查、复现器、修复、自测、commit message、封面信），再点名模型与分工
      （谁设计的修复、谁评审的修复），最后一段 <code>I personally reproduced … reviewed … read
      the selftest without running it</code> 逐项交代人的核验——<strong>注意他连「自测只读了没跑」
      都写了</strong>（read the selftest without running it）。披露的颗粒度细到「做了」和「没做」
      都列出来，这才是可核验的负责。

  - type: paragraph
    text: >-
      最后看引用闭环——补丁尾部的 trailer 标签把整条链焊死（原文照录，见补丁 1/3）：
      <code>Fixes: e896e5c0734b ("rtnetlink: do not acquire RTNL in rtnl_getlink() with
      RTEXT_FILTER_NAME_ONLY")</code> 指回引入 bug 的 commit；同一位置还有一行
      <code>Closes:</code>，值就是对应回归报告的 lore 链接——<strong>1/3 回指 netns 报告、
      2/3 回指乱序报告</strong>。效果：stable 树靠 Fixes: 自动挑回移植，regzbot 靠 Closes:
      自动关单，评审靠链接一键跳回报告。<a href="https://lore.kernel.org/netdev/<20261129223628.2167924-2-kernel@cbannister.uk>/">🔗 补丁 1/3 原文</a>（〔11-30 06:38 北京〕）。

  - type: divider
    label: "✨ 辅助彩蛋：地道表达 · stand without it"
    kind: primary

  - type: highlight
    title: "stand without it——「没有它，前面的照样成立」"
    meta: "地道表达 · 出自今日封面信 · Chris Bannister · 〔11-30 06:36 北京〕"
    points:
      - label: "原句"
        text: "I cannot judge whether a test that depends on that detail is acceptable; if it is not, 1/3 and 2/3 stand without it."
      - label: "意思"
        text: "stand 在这里 = 独立成立、站得住。整句：如果评审不接受这个测试，前两帖没有它也照样成立。分号 + if it is not 承接，是英文技术写作里「退路声明」的紧凑写法。"
      - label: "仿写"
        text: "Patch 4 adds the KUnit coverage, but the first three patches stand without it.（第四帖只是补测试，前三帖独立可合。）"
    relevance: "写系列补丁时主动声明哪几帖可独立合入——评审砍掉有争议的部分时，剩下的不用返工重投。"
    link: "https://lore.kernel.org/netdev/<20261129223628.2167924-1-kernel@cbannister.uk>/"

  - type: divider
    label: "✍️ 今日练习"
    kind: primary

  - type: exercise
    text: "写作练习（英文作答）：你在维护 GC5565 sensor 驱动，用户报告从 v7.2 起切换分辨率后首帧偏绿。你 bisect 到 a1b2c3d4（media: i2c: gc5565: defer gain writes to stream start）——父提交 e5f6a7b8 干净、该提交复现；v7.3.6 已带此改动，mainline v7.4-rc4 未修。请用今天学的开场三段式写 regression report 开头：① 一段「症状 → 根因」（used to … / It now … 句对）；② 一段 bisect + 版本范围（clean at … / reproduces at … / carries … / unfixed as of …）；③ 一行 #regzbot 注册。"
    answer: "参考示例（仿写示范，场景为虚构）：I diagnosed a first-frame green tint on the GC5565 sensor after a mode switch to a regression introduced during the 7.2 cycle, where the first frame of the new mode keeps the previous mode's analog gain. The driver used to program the gain before the mode registers took effect; it now defers the gain write to stream start, which lands one frame late. It bisects to a1b2c3d4 (\"media: i2c: gc5565: defer gain writes to stream start\"): clean at its parent (e5f6a7b8), reproduces at that commit. v7.3.6 carries the change, and it is unfixed in mainline as of v7.4-rc4. / #regzbot introduced: a1b2c3d4 ——要点对照：症状用用户可观察语言（first-frame green tint），根因一句给新旧行为对比，bisect 句同时给干净点与复现点，版本范围圈定 stable 与主线，最后一行喂给机器人。"
    source: >-
      I diagnosed a repeating failure of systemd-networkd 262.1 in a
      personal project's CI to a regression introduced during the 7.2 cycle,
      where a full RTM_GETLINK reply can arrive out of order, causing
      systemd-networkd to log "Lost carrier" and stay there even though
      the kernel's view was that the link had carrier.

      It bisects to e896e5c0734b ("rtnetlink: do not acquire RTNL in
      rtnl_getlink() with RTEXT_FILTER_NAME_ONLY") [1], patch 3 of the
      series merged as aa064a614efc: clean at patch 2 (00888feb6014),
      reproduces at patch 3. v7.3.6 carries the change, and it is unfixed in
      mainline as of v7.4-rc4.

      #regzbot introduced: e896e5c0734b
    link: "https://lore.kernel.org/netdev/<20261129214529.4059732-1-kernel@cbannister.uk>/"

  - type: closing
    tagline: "Clean at the parent, reproduces at that commit."
    source: "素材：lore.kernel.org netdev · Chris Bannister 回归报告两封（〔11-30 05:45 / 05:58 北京〕）+ 修复系列封面信与补丁 1/3（〔11-30 06:36 / 06:38 北京〕），均经 lore git 协议逐字提取 · 内核英语 · 每日一篇"
---
