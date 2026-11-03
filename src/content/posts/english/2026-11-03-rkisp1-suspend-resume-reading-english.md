---
title: "阅读：3 段话讲清 16 个补丁——rkisp1 suspend/resume cover letter 精读"
date: "2026-11-03"
desc: "今日重点：阅读——精读 Daniel Scally 的 rkisp1 挂起/恢复 cover letter，3 段话撑起 16 个补丁的叙事骨架：现状/目标/三步计划/补遗，一眼看穿的 cover letter 结构模板。"
column: "english"
focus: "阅读"
tags: ["阅读", "写作"]
blocks:
  - type: hook
    text: >-
      <strong>今日重点：📖 阅读</strong>——今天 linux-media 来了一封教科书级的 cover letter：
      Daniel Scally（Ideas on Board）的 <strong>[PATCH 00/16] Allow a running stream to
      survive suspend and resume in rkisp1</strong>。Rockchip ISP 在内核挂起/恢复时把正在跑的
      视频流弄死的问题，他用 16 个补丁修，但 cover letter 只用了 <strong>3 段话</strong>就把
      「现状、目标、怎么修」讲清楚。精读这一封，你以后读任何大系列的 cover letter 都知道
      该往哪儿看。

  - type: divider
    label: "📖 阅读：3 段话 = 一篇完整叙事"
    kind: primary

  - type: quote
    title: "真实原文 · cover letter 正文（完整无删节）"
    meta: "linux-media · [PATCH 00/16] Allow a running stream to survive suspend and resume in rkisp1 · Daniel Scally 〔11-03 15:41 北京〕"
    link: "https://lore.kernel.org/linux-media/<20261103-rkisp1-suspend-and-resume-v1-0-08f863b6fdc5@ideasonboard.com>/"
    text: >-
      At the moment a stream that's running from the rkisp1 when the device is
      suspended to RAM or disk is dead when the device is resumed. This series is
      an attempt to make the stream survive that event so that if it was running
      before the device is suspended, it will continue running once it is resumed.

      To acheieve that this series:

      1. Creates device links between the notifer and subdevices in v4l2 async.
         This is to ensure that the Power Management .suspend() and .resume()
         operations happen in the right order. I think this is a universally
         applicable change so it's in core rather than the driver specific
         .bound() callbacks.
      2. Updates the rkisp1 driver to cleanly stop stream across the pipe line
         on .suspend() and resume it (assuming it was running before the device
         was suspended) on .resume()
      3. Updates the rkisp1 driver to store and re-apply the last of the params
         buffers on resume.

      There's also a change to videobuf2 core without which I found it more
      complicated to do the "was a stream running" check. There are also a
      number of commits that do some tidying and preparatory work to make the
      later commits cleaner.

  - type: paragraph
    text: >-
      这封 cover letter 的骨架极其工整，三段各管一件事——<strong>第一段 = 现状+目标</strong>。
      开头 <code>At the moment</code>（眼下、目前）是「现状陈述」的标志性开场，紧跟一个长句
      把 bug 描述完：从 rkisp1 跑的流，在设备挂起到 RAM 或磁盘后，恢复时已经死了。注意他
      不堆术语，也不解释什么是 suspend-to-RAM——默认读者懂。第二句立刻切到目标：
      <code>This series is an attempt to make the stream survive that event</code>
      （本系列试图让这条流能撑过这个事件）。<code>an attempt to</code> 是 cover letter 的
      高频套话，比 <code>this series makes</code> 谦逊，比 <code>this series tries to</code>
      正式——<strong>「试图做成」不等于「已经做成」</strong>，给评审留了余地。
      <code>so that if it was running before ..., it will continue running once ...</code>
      是一个工整的条件结果句，把「修复成功的验收标准」也顺手写出来了。

  - type: paragraph
    text: >-
      <strong>第二段 = 三步计划</strong>。<code>To achieve that this series:</code>
      一个冒号引出编号列表，三条动宾结构——Creates / Updates / Updates，每条开头动词对齐，
      读者扫一眼就知道系列要动哪三处。第一条最关键：他不只报「做了什么」，还顺手交代
      「<strong>为什么放在 core 而不是 driver</strong>」——<code>I think this is a
      universally applicable change so it's in core rather than the driver specific
      .bound() callbacks</code>。<code>universally applicable</code>（普遍适用）+
      <code>rather than</code>（而不是）这组搭配是「设计决策辩护」的标准句式，
      等于在 cover letter 里预演了一次评审问答。<strong>第三段 = 补遗</strong>，
      用 <code>There's also ...</code> 引出两个收尾信息：一个对 videobuf2 core 的辅助改动，
      一句「还有一些 tidying/preparatory commits」。<code>There's also</code> 出现两次
      是作者的真实口语习惯，不算修辞错误，但正式写作里更稳的是
      <code>Additionally</code> / <code>Separately</code>。顺带两处原文拼写
      <code>acheieve</code>（应为 achieve）与 <code>notifer</code>（应为 notifier）
      是作者的笔误——lore 上的邮件没人改，引用时保持原样，自己写时别学。

  - type: highlight
    title: "阅读拆点 · 四个值得内化的信号词"
    meta: "同 cover letter · 学会抓重点"
    link: "https://lore.kernel.org/linux-media/<20261103-rkisp1-suspend-and-resume-v1-0-08f863b6fdc5@ideasonboard.com>/"
    points:
      - label: "At the moment（现状标记）"
        text: "一句开场把读者锚到「现在的世界是什么样」。cover letter 第一段几乎必有它或同义替换：<code>Currently / At present / Right now</code>。读到这词就知道后面在描述 bug 或缺失能力，不是问题诊断。"
      - label: "This series is an attempt to X（目标句模板）"
        text: "<code>an attempt to</code> 比 <code>makes / fixes / implements</code> 多一分克制——承认「路是我铺的，但能不能成要看评审」。这是内核 cover letter 里出现频率最高的目标句型之一，直接背下来可复用。"
      - label: "To achieve that, this series:（计划句模板）"
        text: "<code>To achieve that</code> 回扣上一段的目标，<code>this series:</code> 冒号引出编号列表。三步以内写完——多于三条读者就开始跳读。如果你的系列真有 10 步，应该合并同类项，不是把列表拉长。"
      - label: "I think this is a universally applicable change（辩护句式）"
        text: "<code>I think</code> 软化断言、<code>universally applicable</code> 把改动从「我这个驱动需要」升格到「大家都该用」、<code>rather than</code> 显式排除被否掉的替代方案。三件套一起用，等于在文字里完成了「为什么这么做」的辩护，不让评审追着问。"

  - type: divider
    label: "✨ 辅助彩蛋（写作）"
    kind: section

  - type: highlight
    title: "写作彩蛋 · 「问题→动作→原因」的复句模板"
    meta: "同系列 [PATCH 16/16] · 真正的修复补丁 · 〔11-03 15:41 北京〕"
    link: "https://lore.kernel.org/linux-media/<20261103-rkisp1-suspend-and-resume-v1-16-08f863b6fdc5@ideasonboard.com>/"
    points:
      - label: "原文（commit message 首两段）"
        text: "<code>At present the rkisp1 driver makes no provision in its suspend and resume operations for a live stream. The effect of this is that if userspace is streaming images through the ISP and suspends to RAM, upon resuming the system that stream has died, but userspace has no visibility of that. // To resolve the problem check if a VB2 queue is streaming in runtime suspend and if so, tell connected subdevices to stop streaming and mark all buffers as returned to userspace.</code>"
      - label: "可复用的句骨架"
        text: "<code>At present &lt;driver&gt; makes no provision in &lt;X&gt; for &lt;Y&gt;. The effect of this is that ..., but ... has no visibility of that. // To resolve the problem &lt;verb phrase&gt;.</code>——「目前 X 在 Y 上没做任何准备；其影响是 A，但 B 看不到这一点。// 为解决这个问题，[做 Z]」。三句话讲完痛点、影响、方案，commit message 的开场黄金三句。"
      - label: "为什么单独讲"
        text: "<code>makes no provision for</code>（未做任何准备/未做处理）比 <code>doesn't handle</code> 正式、比 <code>lacks support for</code> 准确——它强调的是「连预案都没有」，不只是「没实现」。写 bug fix 类 commit message 时直接套用，评审一眼就看出这是「缺失能力」而非「实现错了」。"
    relevance: "和你相关：你写任何 camera / ISP / bridge 驱动的 bug fix commit message，这套「At present ... makes no provision ... The effect ... To resolve the problem ...」的骨架都能直接用，比中文版「目前... 导致... 所以...」更贴社区习惯。"

  - type: divider
    label: "✍️ 今日练习"
    kind: section

  - type: exercise
    text: "阅读理解（基于 cover letter 原文回答，每题一句话英文）：① 系列要解决的具体问题是什么？（提示：用 At the moment ... 那句的信息压缩成一句）② 作者为什么把 device links 加到 v4l2-async core，而不是放在 rkisp1 驱动自己的 .bound() 回调里？（提示：找 universally applicable 那一句）③ 编号列表第 2 步和第 3 步的分工区别是什么？（提示：一个管 stream，一个管 params buffer）"
    answer: "参考答案（仿写示范，言之成理即可）：① A stream that is running from the rkisp1 when the device is suspended dies on resume, and this series makes it survive that event. ② Because he thinks the change is universally applicable — it benefits every driver using v4l2-async, not just rkisp1 — so it belongs in core rather than in the driver's .bound() callback. ③ Step 2 stops and restarts the stream itself across the pipeline on suspend/resume; step 3 saves and re-applies the params buffer so the ISP's configuration survives the power cycle. The first is about stream lifecycle, the second about hardware state."
    source: "At the moment a stream that's running from the rkisp1 when the device is suspended to RAM or disk is dead when the device is resumed. This series is an attempt to make the stream survive that event so that if it was running before the device is suspended, it will continue running once it is resumed. To acheieve that this series: 1. Creates device links between the notifer and subdevices in v4l2 async. This is to ensure that the Power Management .suspend() and .resume() operations happen in the right order. I think this is a universally applicable change so it's in core rather than the driver specific .bound() callbacks. 2. Updates the rkisp1 driver to cleanly stop stream across the pipe line on .suspend() and resume it (assuming it was running before the device was suspended) on .resume() 3. Updates the rkisp1 driver to store and re-apply the last of the params buffers on resume."
    link: "https://lore.kernel.org/linux-media/<20261103-rkisp1-suspend-and-resume-v1-0-08f863b6fdc5@ideasonboard.com>/"

  - type: closing
    tagline: "Read the skeleton, not the words — every cover letter answers three questions: what's broken, what's the goal, what's the plan."
    source: "素材：lore.kernel.org linux-media · rkisp1 suspend/resume 系列 cover letter + 16/16 补丁（Daniel Scally，〔11-03 15:41 北京〕）· 内核英语 · 每日一篇"
---
