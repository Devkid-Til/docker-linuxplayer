---
title: "口语：补丁被 NAK 之后——拒绝、接球、降温的三句现场英语"
date: "2026-12-20"
desc: "今日重点：口语——从 dri-devel 的 host1x 时钟泄漏线程学三段现场口语：NAK 与 Maybe you should consider… 的拒绝力度、I will be more careful 的接球三步、Please do not take this personally 的降温收尾；附 30 秒复述模板与练习。"
column: "english"
focus: "口语"
tags: ["口语", "地道表达"]
blocks:
  - type: hook
    text: >-
      <strong>今日重点：🗣️ 口语</strong>——今天学一段「补丁被拒」的现场对话怎么听、怎么说。dri-devel 上，Alexandre 给 Tegra114 的 host1x/mipi 发了一个两行时钟修复，commit message 里写明有 AI 助手参与；两小时后评审 Svyatoslav Ryhel 直接回了 <strong>NAK</strong>——同样的补丁 10 月就有人发过。一来一回里有三段值得练的口头英语：<strong>拒绝怎么给（NAK + Maybe you should consider…）、被批怎么接（I will be more careful…）、批完怎么降温（Please do not take this personally…）</strong>。

  - type: divider
    label: "🗣️ 现场：两行修复，撞上一句 NAK"
    kind: primary

  - type: paragraph
    text: >-
      背景：Tegra114 的 <code>tegra114_mipi_power_down()</code> 打开 mipi-cal 校准时钟写 pad 寄存器后从不关闭，每次 panel 下电漏一个 enable count。Alexandre Hamamdjian 发补丁补上 <code>clk_disable()</code>〔12-19 19:59 北京〕，commit message 里坦白写了「I wrote the change. The Claude AI assistant spotted the growing enable count…」。两小时不到，Svyatoslav Ryhel 回了 NAK〔12-19 21:38 北京〕：10 月 25 日 lkml 上已有同一补丁，他和 Mikko 已经 Reviewed。Alexandre 随后道歉（其回信未上 lore，原文引于 Svyatoslav 的第二封）；Svyatoslav 再回一封降温〔12-19 22:10 北京〕。

  - type: quote
    title: "真实原文 · 拒绝与降温（节选）"
    meta: "dri-devel · Re: [PATCH] gpu: host1x: mipi: Release the clock on power down · Svyatoslav Ryhel"
    link: "https://lore.kernel.org/dri-devel/<CAPVz0n0X7385BMjPerbSm8kbL7vyH+y940QK15_+D56mTxn0vA@mail.gmail.com>/"
    text: >-
      NAK<br>
      Existing patch sent 25th of Oct 2026:（lore 链接略）<br>
      Reviewed by me and Mikko.<br>
      Maybe you should consider checking LKML before sending your AI slop?<br><br>
      —— <a href="https://lore.kernel.org/dri-devel/&lt;CAPVz0n0X7385BMjPerbSm8kbL7vyH+y940QK15_+D56mTxn0vA@mail.gmail.com&gt;/">Svyatoslav Ryhel · 〔12-19 21:38 北京〕</a><br><br>
      Please do not take this personally, but this is like 4th or 5th report of same issue. Integrating patches may take quite some time unfortunately.<br><br>
      —— <a href="https://lore.kernel.org/dri-devel/&lt;CAPVz0n1yQR0AU5gSHN-WUcjizFJgUXjzTMLdfSMLa29DmHx46w@mail.gmail.com&gt;/">Svyatoslav Ryhel · 〔12-19 22:10 北京〕</a>

  - type: divider
    label: "🗣️ 逐句拆：拒绝、接球、降温"
    kind: section

  - type: paragraph
    text: >-
      <b>① 拒绝：NAK. / Existing patch sent 25th of Oct 2026. / Maybe you should consider checking LKML before sending your AI slop?</b><br>
      语境翻译：明确反对。同一个补丁 10 月 25 日就发过了，我和 Mikko 已经审过。发之前，是不是该先去 LKML 上查一查？<br>
      要点：<b>NAK</b> 是内核评审里最重的一个词——「明确反对合入」，一个字顶一段话，说出来就是终局表态，维护者都慎用。<b>Existing patch sent 25th of Oct 2026. Reviewed by me and Mikko.</b> 是电报句：省掉主语和被动（The existing patch was sent… / It was reviewed by…），拒绝场景里只给事实，越短越硬。<b>Maybe you should consider doing X?</b> 字面是建议，实际是批评——maybe / should / consider 三个软词叠出一句硬话，是英文里「客气地怼人」的经典结构。<b>AI slop</b>（AI 生成的低质废料）是社区近来的重话，听到要懂、自己慎用。<br>
      复述引导：It got NAKed — / the same fix was already sent back in October, / and reviewed by him and Mikko. NAKed 重读，back in October 放慢交代时间。<br>
      来源：<a href="https://lore.kernel.org/dri-devel/&lt;CAPVz0n0X7385BMjPerbSm8kbL7vyH+y940QK15_+D56mTxn0vA@mail.gmail.com&gt;/">Svyatoslav Ryhel，dri-devel，〔12-19 21:38 北京〕</a>

  - type: paragraph
    text: >-
      <b>② 接球：I will be more careful. … Sorry for the duplicated workload this was not my intention.</b><br>
      语境翻译：我以后会更小心。我的目标是把 T114 的一些修复（AI 和手工混合）推进上游，希望提交过程少点摩擦。给你添了重复的工作量，抱歉——这不是我的本意。<br>
      要点：被 NAK 后的接球三步，一句不落。<b>I will be more careful.</b> 先接住批评，五个词，不辩解。<b>My goal is to upstream some fixes for T114.</b> 接着说动机——解释「我为什么在这」，不是解释「我没错」。<b>Sorry for the duplicated workload, this was not my intention.</b> 道歉落在「给对方添的工作量」上，而不是泛泛一句 sorry；<b>this was not my intention</b> 把「做错了」和「不是故意的」分开，是认错时最常用的缓冲句。整段没有一句 if/but 开头的辩解，这是它能被接受的原因。<br>
      复述引导：He said he'd be more careful, / apologized for the duplicated workload, / and made it clear it wasn't his intention. would 缩成 he'd，workload 重读。<br>
      来源：Alexandre Hamamdjian 的回信（未上 lore，原文引于 <a href="https://lore.kernel.org/dri-devel/&lt;CAPVz0n1yQR0AU5gSHN-WUcjizFJgUXjzTMLdfSMLa29DmHx46w@mail.gmail.com&gt;/">Svyatoslav 的第二封，〔12-19 22:10 北京〕</a>）

  - type: paragraph
    text: >-
      <b>③ 降温：Please do not take this personally, but this is like 4th or 5th report of same issue. Integrating patches may take quite some time unfortunately.</b><br>
      语境翻译：请别往心里去——但同样的问题，这已经是第 4、5 次有人报了。补丁合入确实要花不少时间，没办法。<br>
      要点：<b>Please do not take this personally, but …</b> 是「对事不对人」的固定开场：批评给完了，补一句温度，把关系和事情切开。<b>this is like 4th or 5th report of same issue</b> 里的 <b>like</b> 是口语约数（≈ 大概第 4、5 次），书面会写 about，口头用 like 自然得多。<b>may take quite some time</b>——<b>quite some</b> 是「相当长的（时间/数量）」，比 a long time 含蓄。<b>unfortunately</b> 单独放句尾，等于摊手叹气：规则如此，我也没办法。整句的结构是：先给温度 → 再给事实（第 4、5 次了）→ 最后给预期（合入就是慢）。<br>
      复述引导：He told him not to take it personally — / this is like the fourth or fifth report of the same issue, / and integrating patches just takes quite some time. personally 重读，like 轻读带过，unfortunately 可省。<br>
      来源：<a href="https://lore.kernel.org/dri-devel/&lt;CAPVz0n1yQR0AU5gSHN-WUcjizFJgUXjzTMLdfSMLa29DmHx46w@mail.gmail.com&gt;/">Svyatoslav Ryhel，dri-devel，〔12-19 22:10 北京〕</a>

  - type: divider
    label: "🗣️ 复述：把这条线程讲成 30 秒"
    kind: section

  - type: paragraph
    text: >-
      按「出了啥 → 两边各自说了啥 → 现状」三拍走，拍与拍之间停半秒：<br>
      ① 出了啥：<b>Someone posted a two-line clock fix for Tegra114, and it got NAKed within two hours — the same fix had already been sent back in October and reviewed.</b><br>
      ② 接球：<b>The author said he'd be more careful and apologized for the duplicated workload — it wasn't his intention.</b><br>
      ③ 降温：<b>The reviewer told him not to take it personally: this is like the fourth or fifth report of the same issue, and integrating patches just takes quite some time.</b><br>
      （以上复述为仿写示范，非原文。）念的时候：NAKed、personally 是语气支点；two-line、fourth or fifth 是数字重音，放慢。结尾可以再补一句事实：<b>The patch itself is fine — it just duplicates an earlier one.</b>

  - type: divider
    label: "✨ 辅助彩蛋：Would it make sense to …?——提替代方案的开场"
    kind: section

  - type: highlight
    title: "不否定对方，先问一句「这样会不会更合理」"
    meta: "dri-devel · Re: [PATCH 1/6] drm/atomic-helper: Limit run-ahead of fake commit only commits · Yoonsik Park · 〔12-20 03:48 北京〕"
    points:
      - label: 原句一
        text: >-
          Would it make sense to return -EBUSY instead of waiting for hw_done here for fake-only nonblocking commits? —— <a href="https://lore.kernel.org/dri-devel/&lt;BC5410E7-D4C7-4A9A-898C-9166BDED1829@icloud.com&gt;/">Yoonsik Park · 〔12-20 03:48 北京〕</a>
      - label: 原句二
        text: >-
          I ran into the same spurious -EBUSY issue on Apollo Lake running Sway/wlroots, particularly when the cursor plane was disabled. … I've also prepared KUnit regression tests for fake-only admission behaviour, which I can share if useful. —— 同上
      - label: 语境翻译
        text: >-
          对这类「仅 fake commit」的非阻塞提交，这里直接返回 -EBUSY、而不是等 hw_done，会不会更合理？……我在 Apollo Lake 上跑 Sway/wlroots 时踩到过同样的 -EBUSY 假阳性问题，尤其是光标 plane 被关掉的时候。……我还准备了 fake-only 准入行为的 KUnit 回归测试，有用的话我可以分享。
      - label: 用法
        text: >-
          Would it make sense to do X instead of Y? 是评审里提替代方案的标准开场：不说「你不对」，只问「这样是否更合理」，把选择权留给作者。I ran into the same … issue 用「我也踩过这个坑」建立共同立场，再顺势给方案。which I can share if useful 把材料备好但不强塞——需要再取。
      - label: 何时用
        text: >-
          想推翻对方方案又怕伤关系时；手里有复现/测试材料、想先挂个钩子再展开时。

  - type: divider
    label: "✍️ 今日练习"
    kind: section

  - type: exercise
    text: >-
      场景：组会上同事问你「What happened with that Tegra clock patch on dri-devel?」用 30 秒英语讲清三件事：① 补丁被 NAK 及原因（用 get NAKed / already sent … and reviewed）；② 作者怎么接的（用 be more careful / sorry for the duplicated workload / not his intention）；③ 评审最后怎么降温（用 do not take this personally / like the 4th or 5th report / take quite some time）。
    answer: >-
      参考口述（仿写示范，非原文）：Someone posted a two-line clock fix for Tegra114, and it got NAKed within two hours — the same fix had already been sent back in October and reviewed by the maintainer. The author said he'd be more careful and apologized for the duplicated workload; he made it clear it wasn't his intention. The reviewer told him not to take it personally — this is like the fourth or fifth report of the same issue, and integrating patches just takes quite some time.
    source: >-
      I will be more careful. My goal is to upstream some fixes (mixed of AI and hand made) for T114. I hope to submit without too much friction. Sorry for the duplicated workload this was not my intention.（Alexandre 回信，引于下封）/ Please do not take this personally, but this is like 4th or 5th report of same issue. Integrating patches may take quite some time unfortunately.（Svyatoslav Ryhel）
    link: "https://lore.kernel.org/dri-devel/<CAPVz0n1yQR0AU5gSHN-WUcjizFJgUXjzTMLdfSMLa29DmHx46w@mail.gmail.com>/"

  - type: closing
    tagline: "每日一句：Please do not take this personally — 批评给事实，收尾给温度。"
    source: "素材来源：lore.kernel.org · dri-devel（原句均带链接可溯源）"
---
