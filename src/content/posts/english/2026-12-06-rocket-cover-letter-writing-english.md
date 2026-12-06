---
title: "写作：一封 RK3588 NPU 封面信的四件套——总述、清单、对照、账本"
date: "2026-12-06"
desc: "今日重点：写作——拆解 accel/rocket v3 封面信：一句话总述、七行编号清单、Before/After 证据与 Changes 账本，附仿写练习。"
column: "english"
focus: "写作"
tags: ["写作", "地道表达"]
blocks:
  - type: hook
    text: >-
      <strong>今日重点：✍️ 写作</strong>——今天不读 bug，读一封 cover letter。RK3588 的 NPU 驱动
      accel/rocket 发了 v3：七颗补丁，修「NPU 上还有任务时的收尾」。作者 Arun Iyengar 把七颗
      补丁讲成四样东西：<strong>一句话总述、七行编号清单、Before/After 测试对照、Changes
      账本</strong>。每一样都能直接拆成模板；这封信的 commit message 也正好是 Claude 写、作者
      逐条审查的——拿它当写作教材，再合适不过。

  - type: divider
    label: "✍️ 主课一：总述 + 编号清单——先给地图，再给每一站"
    kind: primary

  - type: quote
    title: "真实原文 · 总述句（cover letter 第一句）"
    meta: "dri-devel · [PATCH v3 0/7] accel/rocket: Fix teardown with a job on the NPU · Arun Iyengar · 〔12-05 14:51 北京〕"
    link: "https://lore.kernel.org/linux-media/<20261205-rocket-fixes-v3-0-e5032fa408a3@gmail.com>/"
    text: >-
      Fixes for teardown with a job on the NPU: at file close, in the timeout reset and at core unbind.

  - type: paragraph
    text: >-
      骨架是 <code>Fixes for &lt;问题&gt;: at &lt;场景 1&gt;, in &lt;场景 2&gt; and at
      &lt;场景 3&gt;.</code>。<code>teardown</code> 是名词：<strong>收尾拆除</strong>——把设备、
      调度器、IOMMU 这些资源按顺序拆干净的整个过程。<code>with a job on the NPU</code> 里的
      with 表<strong>伴随状态</strong>：不是「带着一个任务」，而是「NPU 上还有任务在跑的时候」。
      冒号后三个场景：<code>at file close</code>（文件关闭时）、<code>in the timeout reset</code>
      （超时复位的过程中）、<code>at core unbind</code>（core 解绑时）。介词跟着搭配走：时间点
      用 at，「在某过程中」用 in。
      <br><br>
      写作价值在<strong>第一句不铺垫</strong>：不从「我们发现了一个问题」开场，直接从「修什么 +
      在哪些场景修」开始。读者一行就知道这篇要不要细看。仿写模板（仿写示范）：
      <code>Fixes for &lt;问题&gt;: at &lt;场景 1&gt;, in &lt;场景 2&gt; and at &lt;场景 3&gt;.</code>
      <a href="https://lore.kernel.org/linux-media/&lt;20261205-rocket-fixes-v3-0-e5032fa408a3@gmail.com&gt;/">🔗 原文</a>

  - type: quote
    title: "真实原文 · 七行编号清单（cover letter 第 1-7 条）"
    meta: "dri-devel · 同封面信 · Arun Iyengar · 〔12-05 14:51 北京〕"
    link: "https://lore.kernel.org/linux-media/<20261205-rocket-fixes-v3-0-e5032fa408a3@gmail.com>/"
    text: >-
      1: wait for the file's jobs before its BOs are released.<br>
      2: reset the core before detaching its IOMMU (same change as Midgy Balon's RK3568 RFC, linked in the patch).<br>
      3: stop the scheduler before releasing the IOMMU group.<br>
      4: serialise core probe and removal (the slot part overlaps Igor Paunovic's pending patch, linked in the patch).<br>
      5: reset the core at unbind, which also cancels the job on the NPU.<br>
      6: free the jobs left at scheduler teardown.<br>
      7: move open files off a core at unbind, and back onto it at bind.

  - type: paragraph
    text: >-
      七行是同一个句式：<strong>编号 + 祈使动词 + 对象 + 条件</strong>。动词依次是
      wait / reset / stop / serialise / free / move——和 commit subject 一样，全部动词开头。
      第 1、2、3 行都带 <code>before</code>：<code>wait ... before its BOs are released</code>、
      <code>reset ... before detaching its IOMMU</code>、<code>stop ... before releasing the
      IOMMU group</code>。这里的 before 不是「顺便说个顺序」，而是<strong>正确性条件</strong>：
      先做 X 再做 Y，否则 Y 这条路径会踩到 X 还没就绪的状态。把时序依赖压进一句话，是内核
      写作最常用的句型之一。
      <br><br>
      第 1 行值得和它的 commit subject 对照：封面信写 <code>wait for the file's jobs before
      its BOs are released</code>，subject 写 <code>Wait for in-flight jobs before releasing
      the file's BOs</code>。同一件事，封面信用 <code>the file's jobs</code>（这个文件的任务）
      保持清单平实；subject 用 <code>in-flight jobs</code>（已提交、尚未完成的任务）更精确。
      <strong>详略可以变，动词开头和约束不变。</strong>
      <br><br>
      括号里放「与别的工作的关系」：<code>same change as Midgy Balon's RK3568 RFC</code>、
      <code>the slot part overlaps Igor Paunovic's pending patch</code>——先声明关系
      （same / overlaps），再说「细节在补丁里」。清单因此保持一行一条，不膨胀。
      <code>serialise</code> 是英式拼写，等于 serialize。
      <a href="https://lore.kernel.org/linux-media/&lt;20261205-rocket-fixes-v3-0-e5032fa408a3@gmail.com&gt;/">🔗 原文</a>

  - type: divider
    label: "✍️ 主课二：Before/After——测试证据怎么写"
    kind: section

  - type: quote
    title: "真实原文 · 测试段（实验条件 + Before + After + 边界）"
    meta: "dri-devel · 同封面信 · Arun Iyengar · 〔12-05 14:51 北京〕"
    link: "https://lore.kernel.org/linux-media/<20261205-rocket-fixes-v3-0-e5032fa408a3@gmail.com>/"
    text: >-
      Tested on an Orange Pi 5 (RK3588), 7.3, KASAN, unbinding the second of the three cores.
      Before: SIGKILL during inference timed out 12 times in 10 kills, faulting jobs gave IOMMU
      stall timeouts, an unbind during a timeout oopsed in iommu_detach_group(), close hung on a
      hung job, and an unbind with queued jobs hit a use-after-free in
      drm_sched_entity_select_rq(). After: none of these in 70 kills, 10 faulting jobs and 3-5
      runs of each unbind case (job running, hung, pending, idle, during a forced timeout or a
      slowed reset, two and three cores at once). Inference is unchanged after the rebinds in the
      tests of patches 3-5, and a file open across an unbind and rebind gets the core back. The
      NULL detach from the interrupt handler in patch 5 follows from the code; I could not
      trigger it.

  - type: paragraph
    text: >-
      第一句给<strong>实验条件</strong>：板子 Orange Pi 5（RK3588）、内核 7.3、KASAN
      （Kernel Address Sanitizer，内核地址消毒器，专门抓 UAF 这类内存错误）、操作
      <code>unbinding the second of the three cores</code>（解绑三个 core 里的第二个）。
      「在哪、跑什么、怎么操作」一句话交代完，别人能照着复现。
      <br><br>
      Before 列五个故障，每个都带定位信息：
      <code>SIGKILL during inference timed out 12 times in 10 kills</code>（推理中发 SIGKILL，
      10 次 kill 里超时 12 次——12 比 10 大，因为一次 kill 可能触发多次超时，作者照实写）；
      <code>faulting jobs gave IOMMU stall timeouts</code>（触发错误的 job 造成 IOMMU stall
      超时）；<code>an unbind during a timeout oopsed in iommu_detach_group()</code>（超时期间
      unbind，在 iommu_detach_group() 里触发 oops——oops 直接当动词用）；
      <code>close hung on a hung job</code>（close 卡在一个卡死的 job 上——hung 重复制造对照）；
      <code>an unbind with queued jobs hit a use-after-free in drm_sched_entity_select_rq()</code>
      （有排队 job 时 unbind，在 drm_sched_entity_select_rq() 里踩 UAF）。
      五个分句全是「场景 + 结果 + 具体函数/错误类型」，没有形容词，句句可核对。

  - type: paragraph
    text: >-
      After 用 <code>none of these</code> 回指 Before 的五条——不重复故障名，让读者自己对照；
      样本从 10 kills 放大到 70 kills。括号里是<strong>测试矩阵</strong>：
      <code>job running, hung, pending, idle, during a forced timeout or a slowed reset, two and
      three cores at once</code>——任务在跑 / 卡死 / 排队 / 空闲，强制超时 / 慢复位，两核 / 三核
      同时，所有状态都点名。这是在回答评审心里的问题：「你是不是只测了 happy path？」
      <br><br>
      然后是<strong>回归检查</strong>：<code>Inference is unchanged after the rebinds</code>——
      不只证明修好，还证明没修坏。修复类邮件里，这句和 Before/After 同等重要。最后是
      <strong>诚实边界</strong>：<code>The NULL detach from the interrupt handler in patch 5
      follows from the code; I could not trigger it.</code>——前半句给判断依据（从代码上推得
      出来），后半句交代证据缺口（我没能触发）。<strong>「推得出来」和「跑得出来」分开说</strong>，
      比一句含糊的「已修复」有用得多。
      <a href="https://lore.kernel.org/linux-media/&lt;20261205-rocket-fixes-v3-0-e5032fa408a3@gmail.com&gt;/">🔗 原文</a>

  - type: divider
    label: "✍️ 主课三：单补丁 commit message——三句话的因果链"
    kind: section

  - type: quote
    title: "真实原文 · patch 3/7 的 commit message（完整正文）"
    meta: "dri-devel · [PATCH v3 3/7] accel/rocket: Stop the scheduler before releasing the IOMMU group · Arun Iyengar · 〔12-05 14:51 北京〕"
    link: "https://lore.kernel.org/linux-media/<20261205-rocket-fixes-v3-3-e5032fa408a3@gmail.com>/"
    text: >-
      rocket_core_fini() disables runtime PM and drops the IOMMU group before it stops the
      scheduler. A job that times out in between runs rocket_reset(), which detaches a NULL group
      and drops a runtime PM reference of a disabled device.<br><br>
      Stop the scheduler first.

  - type: paragraph
    text: >-
      三句话，三种分工。第一句<strong>摆现状的顺序</strong>：<code>rocket_core_fini() disables
      runtime PM and drops the IOMMU group before it stops the scheduler.</code>——主语是函数名，
      读者能直接定位代码。第二句<strong>给后果链</strong>：<code>A job that times out in between
      runs rocket_reset(), which ...</code>——<code>in between</code> 指「放掉 IOMMU group」和
      「停调度器」之间；run 在这里是「执行」；which 从句展开两步后果：detach 一个为 NULL 的
      group、放掉一个已禁用设备的 runtime PM 引用。第三句<strong>给修复</strong>：
      <code>Stop the scheduler first.</code>——五个词，祈使句；理由已经在第二句，不重复。
      <br><br>
      翻译示范（意译，不逐字）：「rocket_core_fini() 先禁用 runtime PM、放掉 IOMMU group，然后
      才停调度器。在这两步之间超时的 job 会执行 rocket_reset()，而它会 detach 一个为 NULL 的
      group，并放掉一个已禁用设备的 runtime PM 引用。先停调度器。」
      <br><br>
      commit message 不是 changelog，也不是代码复述。它回答三个问题：<strong>现在什么顺序？
      这个顺序在哪一步会坏？改成什么顺序？</strong>仿写模板（仿写示范）：
      <code>&lt;函数&gt;() &lt;动作 A&gt; before &lt;动作 B&gt;. &lt;对象&gt; that &lt;条件&gt;
      runs &lt;函数&gt;(), which &lt;后果 1&gt; and &lt;后果 2&gt;. / &lt;祈使句修复&gt;.</code>
      <a href="https://lore.kernel.org/linux-media/&lt;20261205-rocket-fixes-v3-3-e5032fa408a3@gmail.com&gt;/">🔗 原文</a>

  - type: quote
    title: "真实原文 · patch 1/7 的 commit message（完整正文）"
    meta: "dri-devel · [PATCH v3 1/7] accel/rocket: Wait for in-flight jobs before releasing the file's BOs · Arun Iyengar · 〔12-05 14:51 北京〕"
    link: "https://lore.kernel.org/linux-media/<20261205-rocket-fixes-v3-1-e5032fa408a3@gmail.com>/"
    text: >-
      drm_release() drops the GEM handles before calling postclose, where the scheduler entity is
      torn down. Jobs already on the NPU can use any BO of the file by address, not only the ones
      they list, so a killed process gets its BOs unmapped under a running job. The job then times
      out.<br><br>
      Tear the entity down from the release fop instead, and wait there for the last job of the
      file that reached the NPU.

  - type: paragraph
    text: >-
      结构和上一颗同款，但多了两处值得学的细节。<code>not only the ones they list</code>——
      「不只是它们列出来的那些」：对比式限定，把「job 能按地址访问任意 BO」这个反直觉事实钉死；
      没有这半句，读者会以为 job 只碰自己声明的 buffer。<code>Tear the entity down from the
      release fop instead</code>——instead 标记「换一条路径」，there 回指 release fop：
      「改在 release 文件操作里把调度实体拆掉，并在那里等这个文件最后一个真正到达 NPU 的任务
      结束。」tear down 不直译成「撕下」，在内核语境里就是「拆掉、收掉」。
      <br><br>
      注意它的解释链：顺序（release 里先放 GEM 句柄）→ 为什么坏（job 能用任意 BO，被杀进程
      的 BO 在 job 运行时被 unmap）→ 结果（job 超时）→ 修复（换 release fop 拆实体并等待）。
      每一句都在回答上一句引出的问题，没有「此外」「另外」这类填充词。
      <a href="https://lore.kernel.org/linux-media/&lt;20261205-rocket-fixes-v3-1-e5032fa408a3@gmail.com&gt;/">🔗 原文</a>

  - type: divider
    label: "✍️ 主课四：Changes 账本——每条改动的出处"
    kind: section

  - type: quote
    title: "真实原文 · Changes in v3 / v2 + AI 披露"
    meta: "dri-devel · 同封面信 · Arun Iyengar · 〔12-05 14:51 北京〕"
    link: "https://lore.kernel.org/linux-media/<20261205-rocket-fixes-v3-0-e5032fa408a3@gmail.com>/"
    text: >-
      Changes in v3:<br>
      - Patch 1: wait for the last job that reached the NPU, set in rocket_job_run(), not the last one pushed: close no longer waits for killed jobs or their fences (Sashiko).<br>
      - New patch 4: serialise core probe and removal, take a free slot.<br>
      - Patch 5: timeouts during unbind leave the core to the unbind reset and do not restart the scheduler (Sashiko).<br>
      - Patch 5: the reset work sets reset.pending itself, so a concurrent timeout cannot skip the unbind reset (Sashiko).<br>
      - New patch 6: .cancel_job, so drm_sched_fini() frees the jobs left pending (Sashiko).<br>
      - New patch 7: move open files off a core at unbind (was "Not fixed"), and back at bind.<br><br>
      Changes in v2:<br>
      - New patch 3: stop the scheduler before releasing the IOMMU group (Sashiko).<br>
      - New patch 4: reset the core at unbind.<br>
      - Patch 1: drop a comment that repeated the commit message.<br>
      - Patch 2 unchanged.<br><br>
      Developed with Claude (Anthropic), which wrote the code and the commit messages. I reviewed every change.

  - type: paragraph
    text: >-
      格式是 <code>Patch N: &lt;改了什么&gt; (&lt;谁提的&gt;)</code>。新增补丁写
      <code>New patch N:</code>；没改的也要写 <code>Patch 2 unchanged</code>——这一行看着像
      废话，实际是在说「这条你不用重看」，帮评审省时间。
      <code>wait for the last job that reached the NPU, set in rocket_job_run(), not the last one
      pushed</code>——<code>not the last one pushed</code> 用对比划边界：等的是「已经到达
      NPU 的最后一个任务」，不是「最后入队的任务」。内核写作常用 <code>X, not Y</code> 把易混
      概念分开。<code>(was "Not fixed")</code> 记录状态演化：上一版标的是不修，这一版修了，
      读者能追溯为什么变。
      <br><br>
      <code>(Sashiko)</code> 是<strong>评审归属</strong>。Sashiko 是近期在 100+ 个内核列表上
      自动跑评审的 AI reviewer（Google 构建的 agentic review 系统，评审意见直接以邮件回复的
      形式发到列表）。把每条改动归给提出它的评审，评审扫一眼就知道自己的意见被处理了。
      <br><br>
      信末是 <strong>AI 披露</strong>：<code>Developed with Claude (Anthropic), which wrote the
      code and the commit messages. I reviewed every change.</code>——两个分句：工具做了什么
      （写代码和 commit message）、人做了什么（逐条审查）。披露的重点是责任归属，不是工具广告。
      今天这堂课正好在拆这封信的写作结构：commit message 是 Claude 写的，但结构规范摆在明面上，
      作者逐条审查后才发出去。<strong>能被检验的写作，谁写的都能被读懂</strong>——这是今天最
      值得带走的一句。
      <a href="https://lore.kernel.org/linux-media/&lt;20261205-rocket-fixes-v3-0-e5032fa408a3@gmail.com&gt;/">🔗 原文</a>

  - type: divider
    label: "✨ 辅助彩蛋：地道表达——in flight、tear down、drop、follows from the code"
    kind: primary

  - type: paragraph
    text: >-
      <code>in-flight jobs</code>（在途任务）：已提交、还没完成的任务。<code>Wait for in-flight
      jobs before releasing the file's BOs</code>——先等在途任务结束，再放 BO。
      <br><br>
      <code>tear down / teardown</code>（收尾拆除）：把资源按顺序拆掉。名词见
      <code>Fixes for teardown with a job on the NPU</code>；动词见 <code>Tear the entity down
      from the release fop instead</code>。
      <br><br>
      <code>drop</code>（放掉 / 释放 / 删掉）：<code>drops the GEM handles</code>（放掉 GEM
      句柄）、<code>drops a runtime PM reference</code>（放掉一个 runtime PM 引用）、
      <code>drop a comment that repeated the commit message</code>（删掉一条重复 commit message
      的注释）。三种「放下」，共同点是「不再持有」。
      <br><br>
      <code>oopsed</code>（触发 oops）：<code>an unbind during a timeout oopsed in
      iommu_detach_group()</code>——oops 是内核错误报告，这里直接当动词，比
      <code>caused an oops</code> 更利落。
      <br><br>
      <code>follows from the code</code>（从代码推得出来）：<code>The NULL detach ... follows
      from the code; I could not trigger it.</code>——判断有依据、证据有缺口，两件事分开说。
      <a href="https://lore.kernel.org/linux-media/&lt;20261205-rocket-fixes-v3-0-e5032fa408a3@gmail.com&gt;/">🔗 原文</a>

  - type: divider
    label: "✍️ 今日练习"
    kind: primary

  - type: exercise
    text: >-
      仿写题（场景为虚构，句型全部来自今天的真实原文）：

      某 V4L2 sensor 驱动在 remove() 里先清理 media entity、再注销 subdev；如果用户还在
      streaming，subdev 注销时会访问已释放的 entity，触发 use-after-free。你在 v4 改成
      「先停流、再清理 entity」；评审 Sashiko 指出错误路径也漏了，于是你新增补丁 3 一并处理。

      请写三样东西：① 一条 Changes in v4 条目（用 Patch N: ... (谁提的) 格式）；② 一个
      media: <sensor>: 开头的 commit subject，用 stop X before Y 句型；③ 两句 Before/After
      测试证据，要求含具体次数与函数名。
    answer: >-
      参考答案（以下为仿写示范，不是原文）：

      ① - New patch 3: stop streaming before cleaning up the media entity, including the error
      path (Sashiko)。要点：新增补丁用 New patch N:；一句话说清改了什么；括号归属提出意见的
      评审。

      ② media: imx219: Stop streaming before cleaning up the media entity。要点：动词开头
      （Stop）；before 从句给出正确性条件；不写 fix bug 这种无信息量的词。

      ③ Tested on a Raspberry Pi 5, KASAN, 20 remove/stream races. Before: use-after-free in
      media_entity_cleanup() 8 times in 20 runs. After: none of these in 100 runs, with
      streaming, idle and error-path variants. 要点：先给实验条件；Before 给次数 + 函数名；
      After 用 none of these 回指并放大样本；末尾补一句覆盖了哪些状态。

      对照原文可以看到同样的骨架：总述句给「修什么 + 三个场景」，清单每行「动词 + 对象 +
      before 条件」，测试段先给条件、再 Before/After、最后主动划边界。
    source: >-
      Fixes for teardown with a job on the NPU: at file close, in the timeout reset and at core
      unbind. / 1: wait for the file's jobs before its BOs are released. / 3: stop the scheduler
      before releasing the IOMMU group. / Tested on an Orange Pi 5 (RK3588), 7.3, KASAN, unbinding
      the second of the three cores. / Before: SIGKILL during inference timed out 12 times in 10
      kills, faulting jobs gave IOMMU stall timeouts, an unbind during a timeout oopsed in
      iommu_detach_group(), close hung on a hung job, and an unbind with queued jobs hit a
      use-after-free in drm_sched_entity_select_rq(). / After: none of these in 70 kills, 10
      faulting jobs and 3-5 runs of each unbind case (job running, hung, pending, idle, during a
      forced timeout or a slowed reset, two and three cores at once). / - New patch 3: stop the
      scheduler before releasing the IOMMU group (Sashiko).
    link: "https://lore.kernel.org/linux-media/<20261205-rocket-fixes-v3-0-e5032fa408a3@gmail.com>/"

  - type: closing
    tagline: "State the fix, prove it with numbers, and mark what you could not trigger."
    source: "素材：lore.kernel.org dri-devel / linux-media 12-05 窗口（[PATCH v3 0/7] accel/rocket: Fix teardown with a job on the NPU · cover letter 与 patch 1/3）· 内核英语 · 每日一篇"
---
