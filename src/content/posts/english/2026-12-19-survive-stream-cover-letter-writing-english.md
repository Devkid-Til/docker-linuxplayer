---
title: "写作：让流「挺过」挂起——rkisp1 封面信的动词选择与编号列表"
date: "2026-12-19"
desc: "今日重点：写作——拆 Daniel Scally 的 rkisp1 v2 封面信：标题动词 survive、开篇 is dead 的直白、attempt to 的谦虚、编号列表的分点结构、I think 的主观标记。"
column: "english"
focus: "写作"
tags: ["写作", "地道表达"]
blocks:
  - type: hook
    text: >-
      <strong>今日重点：✍️ 写作</strong>——今天读一封短短 20 行的封面信：Daniel Scally 的
      <code>[PATCH v2 00/16] Allow a running stream to survive suspend and resume in rkisp1</code>。
      它要做的事一句话就能讲完——让 rkisp1 上正在跑的视频流在系统挂起再唤醒之后<strong>还能接着跑</strong>。
      但它值得学的是<strong>怎么用 20 行英文把「问题—方案—实现—边界」四件事都讲到位</strong>：
      一个生动的动词、一段直白的现状、一个谦虚的开场、一组编号的方案、一句标明主观的判断。
      这五个写作动作，正好对得上内核邮件里最常用的五种「句式零件」。

  - type: divider
    label: "✍️ 主课一：标题动词——survive 让流「活」起来"
    kind: primary

  - type: quote
    title: "真实原文 · 标题 + 开篇两句"
    meta: "linux-media · [PATCH v2 00/16] Allow a running stream to survive suspend and resume in rkisp1 · Daniel Scally · 〔12-18 05:41 北京〕"
    link: "https://lore.kernel.org/linux-media/<20261217-rkisp1-suspend-and-resume-v2-0-bcabd822c335@ideasonboard.com>/"
    text: >-
      [PATCH v2 00/16] Allow a running stream to survive suspend and resume in rkisp1<br><br>
      At the moment a stream that's running from the rkisp1 when the device is suspended to RAM or disk is dead when the device is resumed. This series is an attempt to make the stream survive that event so that if it was running before the device is suspended, it will continue running once it is resumed.

  - type: paragraph
    text: >-
      先看标题里的 <code>survive</code>。换成 <code>fix suspend/resume for running streams</code> 也通，但 <code>survive</code> 把流<strong>拟人化</strong>了——它不再是一个被修的「对象」，而是一个要在挂起事件里<strong>挺过来</strong>的生命。这个动词一出现，读者立刻知道这篇的目标不是「让挂起流程正确」，而是「保住流的命」。
      <br><br>
      再看开篇第一句的收尾形容词：<code>is dead</code>。没有用 <code>fails</code>、<code>breaks</code>、<code>stops working</code> 这类「工作出问题」的中性动词，直接上 <code>dead</code>——把流的下场说成「死」，和标题里的 <code>survive</code>（活下来）形成<strong>生死对仗</strong>。写作效果：问题陈述与方案承诺在同一个隐喻里，读者不需要任何内核背景就能抓住主旨。
      <br><br>
      句式模板（仿写示范）：<code>At the moment a &lt;主体&gt; ... is dead when &lt;触发条件&gt;. This series is an attempt to make the &lt;主体&gt; survive that event so that ...</code>
      <br><br>
      词汇：<code>suspend to RAM or disk</code> 是挂起的两种形态——挂内存（STR，省电恢复快）和挂盘（STD/hibernate，断电也能恢复）；<code>rkisp1</code> 是瑞芯微 RK3399/RK356x/RK3588 系列 SoC 上的 ISP（图像信号处理器），V4L2 子系统下的采集管道。
      <a href="https://lore.kernel.org/linux-media/&lt;20261217-rkisp1-suspend-and-resume-v2-0-bcabd822c335@ideasonboard.com&gt;/">🔗 原文</a>

  - type: divider
    label: "✍️ 主课二：开场姿态——attempt to 的谦虚"
    kind: section

  - type: quote
    title: "真实原文 · 方案开场"
    meta: "linux-media · 同封面信 · Daniel Scally · 〔12-18 05:41 北京〕"
    link: "https://lore.kernel.org/linux-media/<20261217-rkisp1-suspend-and-resume-v2-0-bcabd822c335@ideasonboard.com>/"
    text: >-
      This series is an attempt to make the stream survive that event so that if it was running before the device is suspended, it will continue running once it is resumed.

  - type: paragraph
    text: >-
      注意作者没说 <code>This series makes the stream survive ...</code>，而是 <code>This series is an attempt to make ...</code>。把「做成」说成「<strong>尝试做</strong>」，看起来只是把肯定句降级，实际是内核邮件里很稳的开场姿态——你交的是 v2 补丁，不是已合入的特性，留一分余地，评审才好接。
      <br><br>
      同样的效果在另一个单词上：<code>if it was running before the device is suspended</code>——条件从句限定生效范围（只保「挂起前就在跑」的流）；<code>it will continue running once it is resumed</code>——<code>once</code> 表示「一旦……就」，把 resume 触发和流恢复串成时间链。整个长句只一个动词承诺（continue），剩下都是条件和时间限定。<strong>承诺给得很小，但路径给得很清</strong>。
      <br><br>
      句式模板（仿写示范）：<code>This series is an attempt to &lt;动词短语&gt; so that if &lt;前置条件&gt;, &lt;主体&gt; will &lt;结果&gt; once &lt;触发&gt;.</code>
      <a href="https://lore.kernel.org/linux-media/&lt;20261217-rkisp1-suspend-and-resume-v2-0-bcabd822c335@ideasonboard.com&gt;/">🔗 原文</a>

  - type: divider
    label: "✍️ 主课三：方案分点——To achieve that this series: 1./2./3."
    kind: section

  - type: quote
    title: "真实原文 · 编号列表（三条做法）"
    meta: "linux-media · 同封面信 · Daniel Scally · 〔12-18 05:41 北京〕"
    link: "https://lore.kernel.org/linux-media/<20261217-rkisp1-suspend-and-resume-v2-0-bcabd822c335@ideasonboard.com>/"
    text: >-
      To acheieve that this series:<br><br>
      1. Creates device links between the notifer and subdevices in v4l2 async. This is to ensure that the Power Management .suspend() and .resume() operations happen in the right order. I think this is a universally applicable change so it's in core rather than the driver specific .bound() callbacks.<br>
      2. Updates the rkisp1 driver to cleanly stop stream across the pipe line on .suspend() and resume it (assuming it was running before the device was suspended) on .resume()<br>
      3. Updates the rkisp1 driver to store and re-apply the last of the params buffers on resume.

  - type: paragraph
    text: >-
      起句 <code>To achieve that this series:</code>——<code>achieve that</code> 回指上段的「让流挺过挂起」，用不定式把目的顶到句首，然后一个冒号引出编号。三条都以动词原型开头（Creates / Updates / Updates），每条自成一句，方便评审逐条引用回复（<code>Re: point 2 ...</code>）。这是内核封面信里最常见的「方案概览」结构，比写成一段连贯文字<strong>好读、好引、好回</strong>。
      <br><br>
      条目 2 里有个细节值得学：<code>(assuming it was running before the device was suspended)</code>——用括号把「生效条件」插进句子，不打断主句节奏。这种「括号塞条件」比另起一句 <code>Note that this only applies if ...</code> 紧凑得多。
      <br><br>
      原文有两处拼写错误：<code>acheieve</code> 应为 <code>achieve</code>、<code>notifer</code> 应为 <code>notifier</code>——真实邮件里也会出现，列出来不是挑错，而是提醒：<strong>评审看技术不看拼写</strong>，别让小错拖住你发信的手。
      <br><br>
      背景：<code>device links</code> 是 driver core 的依赖描述机制，用来保证挂起/唤醒按依赖顺序执行；<code>v4l2 async</code> 是 V4L2 异步子设备注册框架；<code>.bound() callbacks</code> 是子设备绑定回调——作者认为「通知器与子设备之间建 device link」是普适改动，所以放在 v4l2-async 核而不是各家驱动里。
      <a href="https://lore.kernel.org/linux-media/&lt;20261217-rkisp1-suspend-and-resume-v2-0-bcabd822c335@ideasonboard.com&gt;/">🔗 原文</a>

  - type: divider
    label: "✍️ 主课四：标记主观——I think X so Y"
    kind: section

  - type: quote
    title: "真实原文 · 设计决策的归属（条目 1 末句）"
    meta: "linux-media · 同封面信 · Daniel Scally · 〔12-18 05:41 北京〕"
    link: "https://lore.kernel.org/linux-media/<20261217-rkisp1-suspend-and-resume-v2-0-bcabd822c335@ideasonboard.com>/"
    text: >-
      I think this is a universally applicable change so it's in core rather than the driver specific .bound() callbacks.

  - type: paragraph
    text: >-
      一句话三层：<code>I think</code> 标记这是<strong>作者判断</strong>而非既成事实；<code>this is a universally applicable change</code> 给出判断内容（这是个普适改动）；<code>so it's in core rather than the driver specific .bound() callbacks</code> 给出由判断推出的<strong>放置决策</strong>（所以放核心，不放驱动特定回调里）。
      <br><br>
      为什么这一句重要：「把 device link 建在 v4l2-async 核里」是个架构层面的选择，评审完全可以争论「应该放各家驱动的 .bound() 里」。作者用 <code>I think</code> 先声明这是自己的判断，再用 <code>so</code> 推出结论——<strong>邀请评审挑战「判断」本身，而不是把决策当成不可动的事实</strong>。这种「标记主观 + 给出推理」的写法，比直接写 <code>this is a universally applicable change</code>（容易被当成武断）或 <code>I put it in core because ...</code>（只讲动机不讲判断性质）都更稳。
      <br><br>
      句式模板（仿写示范）：<code>I think this is a &lt;普适性判断&gt; so it's in &lt;层 A&gt; rather than &lt;层 B&gt;.</code>
      <br><br>
      对照写法：<code>It's in core rather than the driver callbacks.</code> 只给结论；加上 <code>I think ... so</code>，就把「判断 + 推理」同时交付，评审能精准指出分歧点在哪一环。
      <a href="https://lore.kernel.org/linux-media/&lt;20261217-rkisp1-suspend-and-resume-v2-0-bcabd822c335@ideasonboard.com&gt;/">🔗 原文</a>

  - type: divider
    label: "✨ 辅助彩蛋：地道表达 · There's also / There are also"
    kind: section

  - type: quote
    title: "真实原文 · 补充次要改动（封面信倒数第二段）"
    meta: "linux-media · 同封面信 · Daniel Scally · 〔12-18 05:41 北京〕"
    link: "https://lore.kernel.org/linux-media/<20261217-rkisp1-suspend-and-resume-v2-0-bcabd822c335@ideasonboard.com>/"
    text: >-
      There's also a change to videobuf2 core without which I found it more complicated to do the "was a stream running" check. There are also a number of commits that do some tidying and preparatory work to make the later commits cleaner.

  - type: paragraph
    text: >-
      主方案三条说完，用 <code>There's also ... / There are also ...</code> 把「次要但必要」的改动挂到末尾。两个 <code>also</code> 告诉评审：这不是主干，但你不能装看不见。
      <br><br>
      第一句的 <code>without which I found it more complicated to do ...</code> 是<strong>定语从句嵌形式宾语</strong>：<code>without which</code> 指「没有 videobuf2 core 这个改动」；<code>I found it more complicated to do X</code> 里 <code>it</code> 是形式宾语，真正的宾语是不定式 <code>to do the "was a stream running" check</code>。整句意思：没有那个 core 改动，「判断流是否在跑」这件事会变得麻烦得多——把「为什么需要这个辅助改动」用一个从句交代完。
      <br><br>
      第二句 <code>do some tidying and preparatory work</code>——<code>tidying</code> 是「整理性改动」，<code>preparatory work</code> 是「预备工作」，两者加起来就是内核里常说的「cleanups and preparations」，为后面的主改动铺路。<code>to make the later commits cleaner</code> 给目的：让后面的补丁更好看。
      <br><br>
      背景：<code>videobuf2</code>（vb2）是 V4L2 的视频缓冲框架，几乎所有采集驱动都用它管 buffer 队列；<code>params buffer</code> 是 rkisp1 用来下发 ISP 参数的缓冲（曝光、白平衡、统计配置等），挂起前最后一次下发的参数需要在 resume 时重新套用，所以补丁 5 先存起来。
      <a href="https://lore.kernel.org/linux-media/&lt;20261217-rkisp1-suspend-and-resume-v2-0-bcabd822c335@ideasonboard.com&gt;/">🔗 原文</a>

  - type: divider
    label: "✍️ 今日练习"
    kind: primary

  - type: exercise
    text: >-
      仿写题（场景为虚构，句型全部来自今天的真实原文）：

      你维护一个虚拟摄像头驱动（就叫 vcam）。问题：系统挂起再唤醒后，正在进行的采集会拿到<strong>时间戳错乱</strong>的一帧，用户态看到的画面是「跳一帧」。你发 v1 系列（4 个补丁），目标是让唤醒后的第一帧时间戳正确、画面连续。

      请写三样东西：

      ① 一段<strong>开篇两句</strong>（问题 + 方案）：用 At the moment ... is dead / broken / jumps 收尾形容词，再用 This series is an attempt to ... so that ... 把方案的目的讲清楚（可以参考今天 survive / is dead 的对仗思路，但动词换成你选的那个）。

      ② 一组<strong>编号方案</strong>：To achieve that this series: 接 2~3 条做法，每条以动词原型开头（Creates / Updates / Switches / Adds ...），其中一条用括号 (assuming ...) 插入生效条件。

      ③ 一句<strong>设计决策的归属</strong>：用 I think X so it's in Y rather than Z 的句式，说明你把某个改动放在 core 还是 driver 的理由（层归属可虚构）。
    answer: >-
      参考答案（以下为仿写示范，不是原文）：

      ① At the moment the first frame after resume carries a stale timestamp, so userspace sees the picture jump. This series is an attempt to make resume pick up the clock where suspend left it, so that if a stream was running before suspend, it will come back with correct timestamps once the device is resumed.

      要点：问题用现在时陈述，收尾形容词（stale / jump）把症状点出来；方案用 an attempt to 起头，so that 引出条件 + 结果；once ... is resumed 复用原文时间链。

      ② To achieve that this series:

      1. Records the monotonic timestamp at suspend time in the driver state.

      2. Recomputes the first-frame timestamp after resume (assuming the stream was running before suspend).

      3. Exposes a V4L2 control so userspace can query whether a frame carries a recomputed timestamp.

      要点：三条都以动词原型开头；条目 2 用括号插条件；条目 3 是「给用户态的能力」，放最后当扩展。

      ③ I think this is a universally applicable problem for capture drivers so the timestamp recompute should live in videobuf2 core rather than in each driver's .resume() callback.

      要点：I think 标记主观判断 + so 推出放置决策 + rather than 给对照方案。评审如果不同意，能直接指出「不同意的是 universally applicable 这个判断，还是放 core 这个决策」。

      对照原文：原文用 survive / is dead 做生死对仗；参考答案用 pick up the clock / jump 做症状-方案对照。结构是同一套：开篇两句定调（问题直白 + 方案谦虚）→ 编号分点（动词原型 + 括号条件）→ 主观标记（I think ... so ... rather than ...）。
    source: >-
      [PATCH v2 00/16] Allow a running stream to survive suspend and resume in rkisp1 / At the moment a stream that's running from the rkisp1 when the device is suspended to RAM or disk is dead when the device is resumed. This series is an attempt to make the stream survive that event so that if it was running before the device is suspended, it will continue running once it is resumed. / To acheieve that this series: 1. Creates device links between the notifer and subdevices in v4l2 async. This is to ensure that the Power Management .suspend() and .resume() operations happen in the right order. I think this is a universally applicable change so it's in core rather than the driver specific .bound() callbacks. 2. Updates the rkisp1 driver to cleanly stop stream across the pipe line on .suspend() and resume it (assuming it was running before the device was suspended) on .resume() 3. Updates the rkisp1 driver to store and re-apply the last of the params buffers on resume. / There's also a change to videobuf2 core without which I found it more complicated to do the "was a stream running" check. There are also a number of commits that do some tidying and preparatory work to make the later commits cleaner.
    link: "https://lore.kernel.org/linux-media/<20261217-rkisp1-suspend-and-resume-v2-0-bcabd822c335@ideasonboard.com>/"

  - type: closing
    tagline: "Write like the stream has a life to save."
    source: "素材：lore.kernel.org linux-media 12-18 窗口（[PATCH v2 00/16] Allow a running stream to survive suspend and resume in rkisp1 封面信）· 内核英语 · 每日一篇"
---
