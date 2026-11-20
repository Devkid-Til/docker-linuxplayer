---
title: "地道表达：Reviewer 的语气工具箱——从 cut corner 到 Ack."
date: "2026-11-20"
desc: "今日重点：地道表达——Nicolas Dufresne 一口气 review 了 Arm Mali-V76 RFC 前 10 帖，留下一整套 reviewer 语气样本：成语 cut corner、强陈述 It's not like、单字 Ack.、前缀 nit:、过渡 Before I move on。学会这套轻词汇，写 review 才不像公文。"
column: "english"
focus: "地道表达"
tags: ["地道表达", "术语卡"]
blocks:
  - type: hook
    text: >-
      <strong>今日重点：💬 地道表达</strong>——review 的语气不靠长难句，靠一套<strong>轻词汇</strong>。
      Arm 昨天给自家 Mali-V76 VPU 投了 28 帖 RFC，Nicolas Dufresne（GStreamer/stateful 解码方向
      资深 reviewer）连发 9 封 review。这 9 封里几乎每封都用到一个<strong>内核 reviewer 的
      标志性表达</strong>：成语 <code>cut corner</code>、强陈述 <code>It's not like</code>、
      单字收尾 <code>Ack.</code>、前缀 <code>nit:</code>、对冲 <code>may or may not</code>。
      它们不传达技术信息，但<strong>控制对话温度</strong>——把「你这不对」说成「我们一起把
      它推对」。

  - type: divider
    label: "💬 真实原文 · 开场与强度（cover letter review）"
    kind: primary

  - type: quote
    title: "真实原文 · cover letter 总评"
    meta: "linux-media · Re: [RFC PATCH 00/28] media: add arm Mali-V76 video decoder driver · Nicolas Dufresne · 〔11-20 03:44 北京〕"
    link: "https://lore.kernel.org/linux-media/<fe3f3912af33f1afed3459671fdf93a5a6764c27.camel@ndufresne.ca>/"
    text: >-
      Hi,

      its nice to see ARM working on upstream drivers.

      [...]

      Is that a real hardware limitation, or you are just skipping it in firmware
      or even in this driver? Its not like you have a compliant decoder without
      it. I've recently asked Amlogic to not cut corner also, and they accepted
      to fix their new driver.

  - type: paragraph
    text: >-
      <strong>① its nice to see ARM working on upstream drivers</strong>——「很高兴看到 Arm
      在做上游驱动」。<code>nice to see ... working on</code> 是内核 reviewer 开场的高频
      句型：先肯定动作（working on upstream），再进批评。<strong>顺序不能反</strong>——先夸
      再批是 review 礼仪。注意 Nicolas 写的是 <code>its</code>（少一撇），这种小语法瑕疵
      在内核邮件里很常见，没人挑——说明这种开场是真随手写的。

      <strong>② Its not like you have a compliant decoder without it.</strong>——「没有它
      （interlaced 支持）你这解码器可算不上合规」。<code>It's not like ...</code> 是英文
      口语里的<strong>强陈述句型</strong>，字面是「又不是……」，实际意思是「事实是……」
      或「别忘了……」。比 <code>Without it, the decoder is not compliant</code> 这种陈述
      句多一层「提醒对方别自欺」的意味。

      <strong>③ asked Amlogic to not cut corner</strong>——「让 Amlogic 别偷工减料」。
      <code>cut corner</code>（字面：切拐角）是英语成语，本义是「走最近的路线穿路口」，
      引申为「为省事牺牲质量」。在技术邮件里它和 <code>take shortcuts</code> 同义但更
      口语。Nicolas 顺手把这条成语用在另一家厂商（Amlogic）身上做类比——「我刚劝过别
      人，现在也劝你」，<strong>用先例软化当下的批评</strong>。

  - type: divider
    label: "💬 真实原文 · 单字 Ack."
    kind: primary

  - type: quote
    title: "真实原文 · cover letter 收尾（10-bit 讨论后）"
    meta: "同上 review · 〔11-20 03:44 北京〕"
    link: "https://lore.kernel.org/linux-media/<fe3f3912af33f1afed3459671fdf93a5a6764c27.camel@ndufresne.ca>/"
    text: >-
      > 2 test vectors fail due to 10bit bitstream. 10 bit decoding support to
      > be enabled in subequent patches.
      > Test vectors: FREH10-1 FREH10-2

      Ack.

      Nicolas

  - type: paragraph
    text: >-
      <strong>④ Ack.</strong>——单独成段、句号收尾，就是「收到 / 同意」。
      <code>Ack</code> 源自 ACK（TCP acknowledgment），内核 reviewer 用它表示
      「看到了，没有反对意见」。它的姊妹形式是 Reviewed-by/Acked-by 标签；
      单独一个 <code>Ack.</code> 落在正文里比标签更轻——「这件事我认可了，不用
      再展开」。<strong>这是内核邮件里最有辨识度的单字回复之一</strong>，新手
      第一次看到常以为是漏了字。

  - type: divider
    label: "💬 真实原文 · 过程管理（patch 10 firmware cache review）"
    kind: primary

  - type: quote
    title: "真实原文 · firmware cache 一帖的总评"
    meta: "linux-media · Re: [RFC PATCH 10/28] media: mali-vpu: add firmware cache infrastructure · Nicolas Dufresne · 〔11-20 05:34 北京〕"
    link: "https://lore.kernel.org/linux-media/<0fe8752a8e772928ed9c86b022b4770a5c65a05f.camel@ndufresne.ca>/"
    text: >-
      Before I move on, since I think you have enough early feedback,

      [...]

      Your firmware will have to be published into linux-firmware project for
      your driver to be accepted upstream. Depending on the state, feedback and
      clarity of your driver, I may or may not ask to ship some HW to verify
      your work. No immediate action needed. Since you only offered a generic
      DT binding, its not clear what upstream SoC can actually make use of this
      driver. Some information about this would be appreciated in your next
      cover letter.

  - type: paragraph
    text: >-
      <strong>⑤ Before I move on</strong>——「在我往下走之前」。<code>move on</code>（继续
      前进）是过渡词，这里 Nicolas 用它告诉作者「我先停下来给一句总体反馈，再接着读后面
      的帖子」。比 <code>In conclusion</code> 之类的总结词轻得多——它表达的是「暂停」
      而非「盖棺」。

      <strong>⑥ I may or may not ask to ship some HW</strong>——「我可能会、也可能不会要
      你寄硬件」。<code>may or may not</code> 是英文对冲（hedge）里最直给的一种：
      <strong>明说不确定，不强行表态</strong>。下面马上要硬件做验证是件重事，他先把这个
      可能性放在桌上让作者有心理准备。

      <strong>⑦ No immediate action needed.</strong>——「不需要立刻动手」。四个词单独成
      句，是内核邮件里典型的<strong>截断句</strong>：用来划清「这条反馈现在不用处理」的
      边界，避免作者误解为「要马上返工」。这种短句在评审里非常重要——它明确告诉对方
      「这条不是必须改」。

      <strong>⑧ Some information about this would be appreciated</strong>——「（如果
      你下封 cover letter 能补点这个信息）我会很感激」。<code>would be appreciated</code>
      是被动式礼貌请求，比 <code>Please tell me</code> 委婉，比 <code>Could you
      provide</code> 更正式。<strong>内核 reviewer 用它表达「这是请求，不是命令」</strong>。

  - type: divider
    label: "💬 真实原文 · 极简词（patch 3/7 review）"
    kind: primary

  - type: quote
    title: "真实原文 · nit: 前缀 + Reviewed-by（patch 3 querycap）"
    meta: "linux-media · Re: [RFC PATCH 03/28] media: mali-vpu: register V4L2 decoder device and add querycap ioctl · Nicolas Dufresne · 〔11-20 04:10 北京〕"
    link: "https://lore.kernel.org/linux-media/<91e8a132f2ddff24b30c244dff0a8389afa313fa.camel@ndufresne.ca>/"
    text: >-
      nit: I'd say rename to mali-vpu-v4l2.c to be consistent with nearly all
      other drivers.

      Reviewed-by: Nicolas Dufresne <nicolas.dufresne@collabora.com>

  - type: paragraph
    text: >-
      <strong>⑨ nit:</strong>——nitpick（挑小刺）的缩写前缀，用来标记「这是个小问题，
      不阻塞合入」。一条 <code>nit:</code> 告诉作者「可改可不改，但我提一下」。
      紧接着的 <code>I'd say</code>（我要说 / 我建议）也是一个对冲——把建议语气再
      降一档。<strong>nit + I'd say + Reviewed-by 一起出现</strong>，是「通过 + 提个
      小建议」的标准结构：标签给通过，正文给改进方向。

  - type: quote
    title: "真实原文 · patch 7 TRY_FMT/S_FMT 开场"
    meta: "linux-media · Re: [RFC PATCH 07/28] media: mali-vpu: implement TRY_FMT and S_FMT ioctls · Nicolas Dufresne · 〔11-20 04:44 北京〕"
    link: "https://lore.kernel.org/linux-media/<3415e7b52c3d05214ec125b2b4f8612129c53ae0.camel@ndufresne.ca>/"
    text: >-
      Hi,

      skipped a bit, while I remember...

  - type: paragraph
    text: >-
      <strong>⑩ skipped a bit, while I remember...</strong>——「跳过了几帖，凭印象
      写一下」。<code>skip a bit</code> 字面「跳了一小段」，作 review 开场是
      <strong>非正式声明</strong>：告诉作者「我不是按顺序读下来的，可能漏了上下文，
      后面的评论以印象为准」。<code>while I remember</code>（趁我还记得）再加一层
      口语感。整句的作用是<strong>降低后续评论的权威性预期</strong>——「如果我下面说
      错了，别奇怪，因为我没全读」。

  - type: divider
    label: "✨ 辅助彩蛋（术语卡）"
    kind: section

  - type: quote
    title: "真实原文 · Arm Mali-V76 cover letter 自介"
    meta: "linux-media · [RFC PATCH 00/28] media: add arm Mali-V76 video decoder driver · Charvi Mehta（Arm）· 〔11-19 23:38 北京〕"
    link: "https://lore.kernel.org/linux-media/<20261119153758.1426673-1-charvi.mehta@arm.com>/"
    text: >-
      This series introduces support for the Arm Mali-V76 Video Processing
      Unit (VPU), providing H.264 video stream decoding through the V4L2
      stateful memory-to-memory interface.

      The Mali-V76 offloads video decoding from the application processor. The
      host driver loads and manages the codec firmware, communicating with it
      through asynchronous message queues, interrupts and RPC requests.

  - type: paragraph
    text: >-
      <strong>stateful decoder</strong>（有状态解码器）与 <strong>stateless
      decoder</strong>（无状态解码器）相对：stateful 把码流解析、参考帧管理、序列
      参数集跟踪都放在<strong>固件/硬件</strong>里，驱动只搬 buffer；stateless 把
      这些工作交给<strong>用户态</strong>（如 GStreamer 的解析器），驱动每次都要被告知
      完整状态。V4L2 的 <code>stateful memory-to-memory interface</code> 就是前者的
      标准接入点。<strong>记忆钩子</strong>：stateful = 设备自己「记得」之前解码了什么；
      stateless = 设备每次都「从零开始」。

      <code>memory-to-memory</code>（内存到内存，m2m）指设备从内存取输入、把输出写
      回内存，不涉及摄像头/屏幕这种真实物理接口——编解码器、缩放器都是 m2m 设备。

  - type: divider
    label: "✍️ 今日练习"
    kind: section

  - type: exercise
    text: "仿写练习（英文作答）：① 用 nice to see ... working on upstream 写一句欢迎句，对象换成 RISC-V 团队。② 用 It's not like ... 写一句强陈述，指出「不写错误处理就等于没做完 probe」。③ 用 cut corner 描述「为了赶 v6.19 合入窗口跳过了 runtime PM 测试」。④ 给你的 reviewer 写一句 nit: 开头的小建议（对象自定，比如命名或注释）。"
    answer: "参考答案（仿写示范，言之成理即可）：① Its nice to see the RISC-V folks working on upstream drivers. ② It's not like the probe is done without handling the error path. ③ We cut corner on runtime PM testing to make the v6.19 merge window. ④ nit: I'd say rename this helper to match the rest of the file."
    source: "its nice to see ARM working on upstream drivers. ... Its not like you have a compliant decoder without it. I've recently asked Amlogic to not cut corner also ... Ack. ... nit: I'd say rename to mali-vpu-v4l2.c to be consistent with nearly all other drivers."
    link: "https://lore.kernel.org/linux-media/<fe3f3912af33f1afed3459671fdf93a5a6764c27.camel@ndufresne.ca>/"

  - type: closing
    tagline: "Tone is a skill: warm the opener, hedge the ask, and end with Ack."
    source: "素材：lore.kernel.org linux-media 11-19 窗口（Arm Mali-V76 RFC 00-10 号补丁的 Nicolas Dufresne review）· 内核英语 · 每日一篇"
---
