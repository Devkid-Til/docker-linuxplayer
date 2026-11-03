---
title: "阅读：一封要「杀掉」前辈的 cover letter——qda 替换 FastRPC 的说辞结构"
date: "2026-11-02"
desc: "今日重点：阅读——精读高通 Ekansh Gupta 的 qda v4 cover letter。新增驱动的 cover letter 好写，「替换一个活着的老驱动」难写：要说服评审、安抚用户、给出退役路径。这封信把三件事都做了。"
column: "english"
focus: "阅读"
tags: ["阅读", "写作"]
blocks:
  - type: hook
    text: >-
      <strong>今日重点：📖 阅读</strong>——cover letter 里最难写的一类不是「我加了什么新东西」，
      而是「<strong>我要替换一个还活着的老驱动</strong>」：评审会问「为什么不在原地上改」，
      用户会问「我的程序还能跑吗」，发行版会问「切换那天会不会断」。高通 Ekansh Gupta 的
      <strong>[PATCH v4 00/25] accel/qda: Qualcomm DSP Accelerator driver</strong>（替换
      drivers/misc/fastrpc.c）把这三个问题全答了。精读它的说辞结构。

  - type: divider
    label: "📖 阅读：开场两段，各管一件事"
    kind: primary

  - type: quote
    title: "真实原文 · cover letter 开场两段（完整无删节）"
    meta: "linux-media · [PATCH v4 00/25] accel/qda: Qualcomm DSP Accelerator driver · Ekansh Gupta (Qualcomm) 〔11-02 06:21 北京〕"
    link: "https://lore.kernel.org/linux-media/<20261102-v4-v4-0-88f2f24a5f0b@qti.qualcomm.com>/"
    text: >-
      This series adds QDA, a DRM accel driver for the Hexagon DSPs on
      Qualcomm SoCs. It is meant to replace drivers/misc/fastrpc.c. It speaks
      the same FastRPC protocol to the same DSP firmware over the same RPMsg
      channel, and it binds the same device-tree nodes. It adds no new DT
      binding or compatible.

      Existing user space keeps working. The series also adds a separate
      module, qda_fastrpc_shim, which serves the full /dev/fastrpc-* ioctl
      interface on top of QDA. A distribution can therefore switch from
      CONFIG_QCOM_FASTRPC to CONFIG_DRM_ACCEL_QDA without breaking FastRPC
      users.

  - type: paragraph
    text: >-
      <strong>第一段 = 宣告 + 消除戒心。</strong>第二句 <code>It is meant to replace
      drivers/misc/fastrpc.c</code> 直接亮出「替代宣言」——<code>be meant to</code>
      是「意图宣告」的标准句式，比 <code>replaces</code>（陈述事实，还没发生）诚实，
      比 <code>will replace</code>（打包票）留有余地。紧接着是整封信最漂亮的一句：
      <code>the same FastRPC protocol to the same DSP firmware over the same RPMsg
      channel</code>——<strong>三个 the same 排比</strong>，把「换驱动」听起来像
      「什么都没换」；再补一刀 <code>It adds no new DT binding or compatible</code>，
      告诉设备树维护者「没你的事」。替代类 cover letter 的第一要务：
      <strong>先消灭「变化感」，再谈变化</strong>。

  - type: paragraph
    text: >-
      <strong>第二段 = 安抚，用了一个单句段开场。</strong><code>Existing user space
      keeps working.</code> 一句话独立成句、五个词——在正式技术写作里，<strong>单句段
      是刻意为之的强调位</strong>，意思是「这条最重要，先看这条」。然后才引出
      qda_fastrpc_shim（兼容层模块），并给出发行版视角的关键句：<code>A distribution
      can therefore switch from CONFIG_QCOM_FASTRPC to CONFIG_DRM_ACCEL_QDA without
      breaking FastRPC users</code>——注意 <code>therefore</code>（因此）把 shim 的
      存在和「切换无感」接成因果链，落脚点是两个内核配置项，发行版维护者一看就懂
      自己要做的事只是改一个 Kconfig。

  - type: divider
    label: "📖 阅读：「Why a new driver」——先定罪，再引判决"
    kind: section

  - type: quote
    title: "真实原文 · Why a new driver 一节（完整无删节）"
    meta: "同 cover letter · 论证章"
    link: "https://lore.kernel.org/linux-media/<20261102-v4-v4-0-88f2f24a5f0b@qti.qualcomm.com>/"
    text: >-
      drivers/misc/fastrpc.c predates the accel subsystem. As a miscdevice it
      implements its own buffer tracking, buffer sharing and per-process
      state, all of which DRM already provides as common, well-reviewed code.
      It keeps buffers in driver-private per-file lists. It accepts raw
      DMA-BUF fds, user pointers and inline data as invocation arguments. It
      keys state on the calling process. Each of these has needed
      driver-specific fixes over time, and none of the code is shared with
      any other driver.

      Converting fastrpc.c in place into an accel driver was discussed on v3.
      The conclusion was to build the core cleanly on accel, and to keep the
      historical interface in a separate shim module that can later be
      deprecated and dropped.

  - type: paragraph
    text: >-
      这一节是「为什么要新驱动」的辩护章，结构是<strong>先定罪、再引判决</strong>。
      定罪从第一个词开始：<code>predates the accel subsystem</code>——一个
      <code>predate</code>（早于……存在）把老驱动定位成「历史遗留」，不骂人但立场
      已明。接着四个排比短句列罪状：buffer 管理自带一套、参数接受裸指针、状态
      按进程键控——每条都是一行一个 <code>It ...</code>，节奏像起诉书。收尾句
      <code>Each of these has needed driver-specific fixes over time, and none of
      the code is shared</code> 把「罪状」换算成「维护成本」：这才是评审真正关心
      的论据——<strong>不是丑，是贵</strong>。

  - type: paragraph
    text: >-
      判决部分两句解决战斗。<code>Converting fastrpc.c in place ... was discussed
      on v3. The conclusion was to ...</code>——<strong>引用历史评审记录</strong>是
      替代类 cover letter 的关键动作：它把「另起炉灶」从作者的个人主张变成
      <strong>社区已有共识</strong>，后面再用被动语态 <code>The conclusion was
      to</code> 隐去主语，谁提的方案已经不重要，重要的是「这事讨论过、有结论」。
      顺手注意一个写作惯例：本信的章节标题用 <code>====</code> 下划线（Why a new
      driver / Design overview / Changes in v4 / Testing），是纯文本邮件里的
      「章节号」，读长 cover letter 时先扫这些下划线就能拿到目录。

  - type: highlight
    title: "阅读拆点 · 四个值得内化的说法"
    meta: "同 cover letter · 学会抓重点"
    link: "https://lore.kernel.org/linux-media/<20261102-v4-v4-0-88f2f24a5f0b@qti.qualcomm.com>/"
    points:
      - label: "It is meant to replace X（替代宣言模板）"
        text: "<code>be meant to do</code> 表「意图/设计目标」，自带「还没做死、欢迎评审」的谦逊。替换/移除类系列的封面信几乎都能找到它或同义句 <code>is intended to replace / aims to replace</code>。读到它就知道：后面一定跟着「为什么老的该走」。"
      - label: "Existing user space keeps working.（单句安抚段）"
        text: "五个词独立成段。内核 ABI 红线是「不破坏用户空间」，所以替代类系列必须在开场就给这句保证——<strong>位置越靠前，说明作者越懂评审怕什么</strong>。变体：<code>No user-space breakage is expected.</code>"
      - label: "predates（一个词送进历史）"
        text: "<code>X predates Y</code>（X 早于 Y 而存在）是「这个东西出生在好时代之前」的礼貌说法，言下之意「它没见过后来的最佳实践」。比 <code>is outdated / is a mess</code> 体面得多，批评既有代码时的首选动词。"
      - label: "No flag day（没有断代日）"
        text: "本信一个章节标题 <code>No flag day for users or distributions</code>。flag day 源自 1983 年 ARPANET 切 NCP 到 TCP 的「一刀切日」，后来泛指「某天起旧东西全废」的硬切换。<code>No flag day</code> = 新旧并存、平滑迁移——读替代类方案时看到这个词，等于作者承诺「不会某天醒来发现不能用了」。"

  - type: divider
    label: "✨ 辅助彩蛋（写作）"
    kind: section

  - type: highlight
    title: "写作彩蛋 · 「退役路径」一句话模板 + 两个署名惯例"
    meta: "同 cover letter · 兼容性章节与文末"
    link: "https://lore.kernel.org/linux-media/<20261102-v4-v4-0-88f2f24a5f0b@qti.qualcomm.com>/"
    points:
      - label: "原文（退役路径句）"
        text: "<code>Proposed plan: merge QDA together with the shim, then remove drivers/misc/fastrpc.c, then deprecate the shim and eventually drop it once user space has moved to the accel interface.</code>"
      - label: "可复用的句骨架"
        text: "<code>Proposed plan: merge &lt;A&gt;, then remove &lt;B&gt;, then deprecate &lt;C&gt; and eventually drop it once &lt;condition&gt;.</code>——「合并 → 移除 → 弃用 → 最终删除」四段式，每个阶段一个 then，最后用 <code>once + 完成时</code>（once user space has moved）给出最终阶段的触发条件。任何「逐步退役旧实现」的方案都能套这条链。"
      - label: "署名惯例一：变更日志里给评审记名"
        text: "本信 Changes in v4 一节几乎每条末尾都有括号署名，如 <code>Rewrite commit messages to explain why ... (Dmitry)</code>、<code>... (Krzysztof)</code>。这是内核评审的记功惯例：哪条修改响应了哪位评审的意见，括号里写他的名字——既致谢，也让评审秒查「我上次的意见处理了吗」。"
      - label: "署名惯例二：AI 辅助披露"
        text: "文末一句 <code>Parts of this patch were written with the help of an AI coding assistant (Claude, claude-sonnet-5) and reviewed by the author.</code>——写明工具与模型、并强调「作者已人工评审」。这正是社区正在形成的 AI 辅助披露格式：<strong>披露 + 人工负责</strong>，两要素缺一不可。"
    relevance: "和你相关：哪天你要上游替换/退役一个驱动或接口，「merge A → remove B → deprecate C → drop once ...」这条链和括号记名惯例可以直接照抄——评审对这套语言有肌肉记忆。"

  - type: divider
    label: "✍️ 今日练习"
    kind: section

  - type: exercise
    text: "阅读理解（基于上方两段引文回答，每题一句话英文）：① 作者承诺「不变」的三样东西是什么？（提示：找三个 the same）② 作者为什么没有选择「把 fastrpc.c 原地改造成 accel 驱动」？（提示：找 was discussed on v3 之后的结论句）③ 第二段开头的单句段「Existing user space keeps working.」在说服谁？（提示：谁最怕换驱动）"
    answer: "参考答案（仿写示范，言之成理即可）：① It speaks the same FastRPC protocol to the same DSP firmware over the same RPMsg channel (and it binds the same device-tree nodes). ② Because the approach was already discussed on v3, and the conclusion was to build the core cleanly on accel while keeping the historical interface in a separate shim module that can later be deprecated and dropped. ③ It reassures user space and distributions that their existing FastRPC programs keep running — the people with the most to lose from a driver swap hear the guarantee first."
    source: "This series adds QDA, a DRM accel driver for the Hexagon DSPs on Qualcomm SoCs. It is meant to replace drivers/misc/fastrpc.c. It speaks the same FastRPC protocol to the same DSP firmware over the same RPMsg channel, and it binds the same device-tree nodes. It adds no new DT binding or compatible. Existing user space keeps working. ... Converting fastrpc.c in place into an accel driver was discussed on v3. The conclusion was to build the core cleanly on accel, and to keep the historical interface in a separate shim module that can later be deprecated and dropped."
    link: "https://lore.kernel.org/linux-media/<20261102-v4-v4-0-88f2f24a5f0b@qti.qualcomm.com>/"

  - type: closing
    tagline: "Replacing a living driver is a sales job: kill the fear of change first, then argue cost, then show the exit path."
    source: "素材：lore.kernel.org linux-media · qda v4 cover letter（Ekansh Gupta，〔11-02 06:21 北京〕，原文经 lore git 协议逐字提取）· 内核英语 · 每日一篇"
---
