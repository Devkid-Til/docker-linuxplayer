---
title: "标题解析：补丁标题的后半句——when / after / before / that / only if 给动作上条件"
date: "2026-12-02"
desc: "今日重点：标题解析——scope、介词、动词都拆过了，今天只看动词之后那截从句尾巴：when 触发、after 先后、before 顺序、that 限定、only if 守卫、when we can 机会式。六条真实标题，六种给动作上条件的方式。"
column: "english"
focus: "标题解析"
tags: ["标题解析", "写作"]
blocks:
  - type: hook
    text: >-
      <strong>今日重点：🔤 标题解析</strong>——前几期拆过方括号、scope、介词、动词。今天看最后一块：动词短语之后那截<b>从句尾巴</b>。内核标题常是两句合一：先说要做什么，再说<b>什么条件下才做、才成立</b>。今天从 12-01～02 的 radar 里挑六条真标题，六种尾巴：<code>when</code> 触发、<code>after</code> 先后、<code>before</code> 顺序、<code>that</code> 限定、<code>only if</code> 守卫、<code>when we can</code> 机会式。读完你写标题时会多问一句：这个动作，要不要给它加条件？

  - type: divider
    label: "🔤 六条尾巴 · 六条真实标题"
    kind: primary

  - type: quote
    title: "① when · 触发条件"
    meta: "linux-media · staging/cedrus 位读器 v1 系列 4/5 · 〔12-01 23:27 北京〕"
    link: "https://lore.kernel.org/linux-media/<20261201-b4-cedrus-bitreader-v1-4-678ded51faf1@gmail.com>/"
    text: >-
      [PATCH 4/5] media: staging: cedrus: h265: fail the job when the bit reader times out

  - type: quote
    title: "② after · 先后与因果"
    meta: "linux-media · i2c/qcom-cci 恢复 v2 系列封面 0/2 · 〔12-02 01:22 北京〕"
    link: "https://lore.kernel.org/linux-media/<20261201-i2c-qcom-cci-recovery-v2-0-48042f71b624@pm.me>/"
    text: >-
      [PATCH v2 0/2] i2c: qcom-cci: Recover after a target powers down under a running controller

  - type: quote
    title: "③ before · 顺序约束"
    meta: "linux-media · accel/rocket fixes v1 系列 2/2 · 〔12-01 15:28 北京〕"
    link: "https://lore.kernel.org/linux-media/<20261201-rocket-fixes-v1-2-986c3e5ceb44@gmail.com>/"
    text: >-
      [PATCH 2/2] accel/rocket: Reset the core before detaching its IOMMU

  - type: quote
    title: "④ that · 限定宾语"
    meta: "linux-media · iris 包大小校验 v3 系列 1/3 · 〔12-02 04:57 北京〕"
    link: "https://lore.kernel.org/linux-media/<20261201205642.32436-2-dennylin0707@gmail.com>/"
    text: >-
      [PATCH v3 1/3] media: iris: reject packets that are smaller than the size field

  - type: quote
    title: "⑤ only if · 唯一守卫"
    meta: "dri-devel · PCI BAR resize 系列 03/15 · 〔12-01 23:59 北京〕"
    link: "https://lore.kernel.org/dri-devel/<20261201155844.2278-4-ilpo.jarvinen@linux.intel.com>/"
    text: >-
      [PATCH 03/15] PCI: Abort BAR resize only if saving the resized BAR fails

  - type: quote
    title: "⑥ when we can · 机会式（最松的尾巴）"
    meta: "linux-media · panthor 依赖跳过 v1 单帖 · 〔12-01 21:59 北京〕"
    link: "https://lore.kernel.org/linux-media/<20261201-panhtor-dep-skip-v1-1-432f313dea0f@collabora.com>/"
    text: >-
      [PATCH] drm/panthor: Skip job dependencies when we can

  - type: divider
    label: "🔤 尾巴逐条拆"
    kind: primary

  - type: paragraph
    text: >-
      <b>① when = 触发条件。</b>Arun Iyengar 的 cedrus 位读器加固系列第 4 封。正文把因果写得直白：「<i>cedrus_h265_skip_bits() logs a timeout and goes on, and cedrus_h265_show_bits() ignores it, so the slice is set up from a wrong position. Return -ETIMEDOUT from both and fail the job.</i>」标题提炼成 <code>fail the job when the bit reader times out</code>：动作 <code>fail the job</code>，条件 <code>when the bit reader times out</code>。两个细节：从句用<b>一般现在时</b>（times out），内核标题不用 will；when 把失败限定在「超时」这一个触发点——事件名和正文里的 <code>-ETIMEDOUT</code> 一一对应，reviewer 扫一眼就能对上。

  - type: paragraph
    text: >-
      <b>② after = 先后与因果。</b>Birk Skyum 的 qcom-cci 恢复系列封面。痛点句在正文：「<i>On the Lenovo Yoga Slim 7x (X1E80100) the OV02C10 front camera on CCI1 master 1 fails to start whenever it is opened again within about a second of being closed.</i>」以及：「<i>If CCI stayed clocked across the target power cycle, the master stalls on its first command ... until cci_reset() runs.</i>」标题压成 <code>Recover after a target powers down under a running controller</code>，三个成分各司其职：动作 <b>Recover</b>；触发 <b>after a target powers down</b>（传感器掉电之后）；限定 <b>under a running controller</b>（而 CCI 控制器还活着——正好区别于普通的整机 resume）。after 强调「事件发生之后的时序」，when 强调「条件成立」；cover letter 选 after，因为痛点就是一个时序窗口。尾巴里还能再套介词短语，把场景锁死。

  - type: paragraph
    text: >-
      <b>③ before = 顺序约束。</b><code>Reset the core before detaching its IOMMU</code>：动作 <code>Reset the core</code>，尾巴交代先后——核心先复位、再解绑 IOMMU，顺序反了，core 可能在 IOMMU 解绑后还去访问已撤销的映射。这类尾巴不是条件，而是<b>顺序要求</b>；去掉它只剩 <code>Reset the core</code>，读者就不知道这行改动为什么必须排在这个位置。写法注意：before 后面接动名词（detaching），不是 detach。

  - type: paragraph
    text: >-
      <b>④ that = 限定宾语。</b><code>reject packets that are smaller than the size field</code>：reject 哪些包？that 从句给出定义——小于 size 字段的包。这是<b>限制性定语从句</b>，紧贴名词、不加逗号；若加逗号变成非限定，语义就从「拒绝这一类包」滑成「拒绝这些包（顺便说一句它们太小）」。同系列另外两条的尾巴各司其职：<a href="https://lore.kernel.org/linux-media/&lt;20261201205642.32436-3-dennylin0707@gmail.com&gt;/">check the packet size after reading from shared memory</a>（时间点）、<a href="https://lore.kernel.org/linux-media/&lt;20261201205642.32436-4-dennylin0707@gmail.com&gt;/">fix out-of-bounds read in gen1 sequence change event</a>（位置）——标题尾巴选什么，取决于你想让读者先确认哪个维度。

  - type: paragraph
    text: >-
      <b>⑤ only if = 唯一守卫。</b><code>Abort BAR resize only if saving the resized BAR fails</code>：Abort BAR resize 是很重的动作（整个 resize 走回滚），only if 把它限定在「保存调整后的 BAR 失败」这一种情形。if 是「如果」，only if 是「仅当」——少一个 only，读者会以为其他错误路径也会中止。还要注意 only 的位置：<code>only if</code> 贴住条件从句；挪到动词边上，修饰对象就变了。回滚、错误路径补丁里这种尾巴最常见，写之前先问：这个重动作是不是只在一种失败下发生？

  - type: paragraph
    text: >-
      <b>⑥ when we can = 机会式，最松的尾巴。</b><code>Skip job dependencies when we can</code>：什么时候跳？「能跳的时候」。和前五条不同，这里没有客观事件、没有精确判据——when we can 是主观能力判断，标题只承诺「有机会就优化」。好处是诚实，不承诺总能跳；代价是读者从标题看不出判据，正文必须补齐。它标出一个分工原则：<b>标题给意图，正文给判据</b>。如果你发现正文里有一条能写进标题的精确条件，就别停在 when we can——把它写出来。

  - type: divider
    label: "✨ 辅助彩蛋：同一个「删」，三种说法"
    kind: primary

  - type: paragraph
    text: >-
      今天的 radar 里正好凑齐内核「删除」动词的三档：<code>Drop</code>——删掉一个多余的小东西，最常用、最轻（<a href="https://lore.kernel.org/linux-media/&lt;20261201-kbug-l561-exynos4-is-v1-1-3d65e3367109@gmail.com&gt;/">Drop extra of_node_put() on endpoint</a>）；<code>remove</code>——移掉一整块设施（<a href="https://lore.kernel.org/linux-media/&lt;20261201152647.847238-3-shijiaqi_develop@163.com&gt;/">remove frame interval monitor</a>）；<code>get rid of</code>——口语「摆脱干净」，邮件列表里真的有人用在标题上（<a href="https://lore.kernel.org/linux-media/&lt;20261201165442.235578-2-benjamin.gaignard@collabora.com&gt;/">Get ride of hantro_av1_decoded_buffer_info structure</a>）。注意最后一条：<b>真实标题里拼成了 ride</b>——标准写法是 get rid of。口语动词可以进标题，拼写不会因为进了标题就豁免，发出前把标题拼一遍。写作建议：能用一个动词说清就用 drop / remove，get rid of 留给 commit 正文里的叙述。

  - type: divider
    label: "✍️ 今日练习"
    kind: primary

  - type: exercise
    text: >-
      下面贴出的是一封真实补丁邮件的正文（cedrus h265 位读器系列第 4 封）。正文说了两件事：位读超时被吞掉、切片从错误位置建立；方案是从两个函数都返回 -ETIMEDOUT 并失败整个 job。假设标题由你来写，格式是 <code>[PATCH] media: staging: cedrus: h265: ______</code>：<br>
      (a) 用 fail 作动词；<br>
      (b) 给动作加上今天的 when 从句尾巴；<br>
      (c) 尾巴必须点出正文里那个具体触发事件。<br>
      写好后点开答案，对照真实标题。
    answer: >-
      真实标题：<code>[PATCH 4/5] media: staging: cedrus: h265: fail the job when the bit reader times out</code><br><br>
      拆给你看：动作 <code>fail the job</code>；尾巴 <code>when the bit reader times out</code>——从句用一般现在时，事件名（bit reader times out）与正文的 <code>-ETIMEDOUT</code> 一一对应。<br><br>
      如果你写成 <code>fail the job on a timeout</code>（仿写示范）也读得通，但弱在两点：没说清是谁超时（bit reader），也丢了动作感（timeout 是名词，times out 才是「发生了这件事」）。把事件写成主谓结构，标题就有了画面。
    source: >-
      cedrus_h265_skip_bits() logs a timeout and goes on, and cedrus_h265_show_bits() ignores it, so the slice is set up from a wrong position. Return -ETIMEDOUT from both and fail the job.
    link: "https://lore.kernel.org/linux-media/<20261201-b4-cedrus-bitreader-v1-4-678ded51faf1@gmail.com>/"

  - type: closing
    tagline: "先写动作，再问一句：什么条件下？"
    source: "数据来源：lore.kernel.org（linux-media / dri-devel，2026-12-01～02 抓取）· 北京时间"
---
