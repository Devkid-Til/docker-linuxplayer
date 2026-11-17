---
title: "口语：一句 Ping? 换来两封否决——拆 Linus 说「不」的六个动作"
date: "2026-11-17"
desc: "今日重点：口语——Sasha Levin 一句 Ping?，1 小时 22 分钟后 Linus 回信，5 分钟后又补一封，把「内核 API 规范框架」整个否决。六个能直接搬上评审会的「说不」动作，逐句拆解。"
column: "english"
focus: "口语"
tags: ["口语", "地道表达"]
blocks:
  - type: hook
    text: >-
      <strong>今日重点：🗣️ 口语</strong>——Sasha Levin 10-25 发出的 pull request，11-17 只在邮件线程里补了一句
      <strong>Ping?</strong>。1 小时 22 分钟后 Linus 回了第一封，又过 5 分钟补了第二封，把「内核 API 规范框架」
      整个否决。两封邮件没有任何寒暄，第一句就是结论，然后逐层钉死「什么不行、什么才算行」。
      这是「怎么在评审里说不」的完整口语范本——今天拆六个动作，每个都能搬到你的下一次评审会。
      三封邮件全部逐字摘自 lore 原文（11-17 02:14 / 03:36 / 03:41 北京）。

  - type: divider
    label: "🗣️ 现场：一句 Ping? 与两封否决"
    kind: primary

  - type: paragraph
    text: >-
      背景：Sasha Levin 在 10-25 为 v7.4 发出 <b>[GIT PULL] Kernel API specification framework</b>——
      把 API 规范写成源码里的结构化 kerneldoc，构建时转成 vmlinux 里的数据，再通过 debugfs 暴露给用户态。
      11-17 02:14（北京），他在线程里补了一个词加一个问号：<b>Ping?</b>。
      1 小时 22 分钟后，Linus 在 03:36 回了第一封，03:41 又补了第二封。先看第一封正文全文——注意它没有「感谢提交」之类的客套，
      第一句就是结论。

  - type: quote
    title: "真实原文 · 第一封否决（正文全文）"
    meta: "linux-mm · Re: [GIT PULL] Kernel API specification framework for v7.4 · Linus Torvalds · 〔11-17 03:36 北京〕"
    link: "https://lore.kernel.org/linux-mm/<CAHk-=wgCX4=ZSPALxR7VHKKAKipU1nD_Am-Q-0z1SRKxr-VRRQ@mail.gmail.com>/"
    text: >-
      <p>So honestly, I really don't like it. I don't think *any* of this should be inside the kernel.
      I don't think the in-kernel side helps at all: the comments are too big, nobody will read them,
      and the whole - and only - real use of them would be outside validation, not at run-time.</p>

      <p>IOW, I see only downsides to polluting the kernel source code with comments that aren't useful to humans.</p>

      <p>If this was a spec that is maintained in some automated format - not in C comments in source files
      that aren't useful as comments anyway purely inside something like tools/kernel-api/ (or Documentation,
      or even an outside repository entirely), together with the scripts to then validate it, that would be one thing.</p>

      <p>But polluting source code with huge comments that aren't for humans is right out. Particularly when it
      clearly is a "first step" and the intent is to make those comments bigger and more extended in the future.</p>

      <p>And I see *no* upside to any /sys/kernel/debug/kapi interface. Nobody cares, and any excuse to make it
      dynamic ("We might update the API in the future") is actually the complete opposite of the whole point of
      a stable API and not something I want to make easier or support in any way what-so-ever.</p>

      <p>So all of the in-kernel side to me looks like actively detrimental to the whole idea.</p>

      <p>What I think *can* work is an external spec that is written so that tools (read: AI) can actually then
      verify it against kernel sources, and that can be used to also drive automated testing. But putting any
      of it inside the kernel is bad.</p>

      <p>Linus</p>

  - type: divider
    label: "🗣️ 六个动作"
    kind: primary

  - type: paragraph
    text: >-
      <b>① 定调：So honestly, I really don't like it.</b><br>
      语境翻译：说实话，我真心不喜欢这个东西。<br>
      要点：三个词各干一件事——<b>So</b> 是口语里的收线词，把前面的对话收起来，表示「我要说正事了」；
      <b>honestly</b> 提前声明「下面不绕弯」；<b>really</b> 把 dislike 加重。整句没有一个术语，却是全场最重的表态。
      语序更值得学：结论放在最前，理由在后面（下一段才讲 comments 太大、没人读）。口语里这叫「先落锤、再举证」——
      评审会上最常见的错误是先铺垫三分钟背景，听的人已经不知道你要说什么了。<br>
      复述引导：用同样的语序说一句你自己的否决——「So honestly, I really don't like ［具体东西］.」
      重音落在 <b>really</b> 和 <b>don't</b> 上，<b>So</b> 后面停半拍。<br>
      来源：<a href="https://lore.kernel.org/linux-mm/&lt;CAHk-=wgCX4=ZSPALxR7VHKKAKipU1nD_Am-Q-0z1SRKxr-VRRQ@mail.gmail.com&gt;/">Linus Torvalds，11-17 03:36 北京</a>

  - type: paragraph
    text: >-
      <b>② 钉死范围：I don't think *any* of this should be inside the kernel.</b><br>
      语境翻译：我认为这里头没有任何一样东西该进内核。<br>
      要点：邮件里用星号包住 <b>*any*</b>，等于说话时重读 any——邮件没有声调，就用星号代替重音。
      这一个重音把否定的范围从「有些地方要改」扩到「整个方向都不该在这里」。紧接着三条理由全是口语短句：
      <b>the comments are too big</b>、<b>nobody will read them</b>、
      <b>the whole - and only - real use of them would be outside validation, not at run-time</b>。
      三个短句连排，中间用 <b>- and only -</b> 插入强调——写出来像停顿，念出来就是放慢语速、一字一顿。<br>
      复述引导：说「I don't think any of this should be ［你认为不该在的位置］.」，后面接三个短理由，
      每个不超过八个词。练的是短句连排的节奏，不是词汇量。<br>
      来源：<a href="https://lore.kernel.org/linux-mm/&lt;CAHk-=wgCX4=ZSPALxR7VHKKAKipU1nD_Am-Q-0z1SRKxr-VRRQ@mail.gmail.com&gt;/">同第一封</a>

  - type: paragraph
    text: >-
      <b>③ 一句话收口：IOW, I see only downsides to ...</b><br>
      语境翻译：换句话说，用对人类没用的注释去污染内核源码，我只看到坏处。<br>
      要点：<b>IOW</b> = in other words，邮件里的口语缩写，念出来就是「换句话说」。这是评审发言里最实用的动作：
      讲完几条理由，用一句 IOW 把论证压成一句可复述的话，对方没法装听不懂。这句最重的词是
      <b>polluting</b>——不是 adding，不是 putting；选了 polluting 就等于给这件事定了性。
      但后面马上用 <b>comments that aren't useful to humans</b> 把定性限定在具体对象上：否定的是做法，不是人。<br>
      复述引导：先给两条理由，再说「IOW, I see only downsides to ［动名词短语］.」——
      IOW 后面接动名词结构，这是把动作名词化的英语习惯。<br>
      来源：<a href="https://lore.kernel.org/linux-mm/&lt;CAHk-=wgCX4=ZSPALxR7VHKKAKipU1nD_Am-Q-0z1SRKxr-VRRQ@mail.gmail.com&gt;/">同第一封</a>

  - type: paragraph
    text: >-
      <b>④ 划边界再关门：that would be one thing ... is right out.</b><br>
      原句：<b>If this was a spec that is maintained in some automated format ... together with the scripts to then validate it, that would be one thing. But polluting source code with huge comments that aren't for humans is right out.</b><br>
      语境翻译：如果这是一份用自动化格式维护的规范……再配上校验脚本，那倒另说。但拿大段不是给人看的注释污染源码，绝对不行。<br>
      要点：整封邮件里最值得背的句式。<b>that would be one thing</b> = 「那倒另说」，
      先给对方留一条出路，表明「我不是否定你的目标」；<b>is right out</b> = 英式口语「绝对不行、直接出局」，
      比 unacceptable 更口语，也把讨论空间关得更死。两个动作连起来：先划出可接受边界
      （外部仓库 / tools/kernel-api / Documentation + 校验脚本），再把当前形式关在门外。
      否决提案最忌只说「不行」；这句给的是「这样不行，那样可以」。<br>
      复述引导：说「If this was ［可接受的形式］, that would be one thing. But ［当前形式］ is right out.」——
      中间必须具体到可执行的形式，不能只说「换个方式」。<br>
      来源：<a href="https://lore.kernel.org/linux-mm/&lt;CAHk-=wgCX4=ZSPALxR7VHKKAKipU1nD_Am-Q-0z1SRKxr-VRRQ@mail.gmail.com&gt;/">同第一封</a>

  - type: paragraph
    text: >-
      <b>⑤ 短句连击：Nobody cares. / Completely pointless.</b><br>
      原句：<b>And I see *no* upside to any /sys/kernel/debug/kapi interface. Nobody cares, and any excuse to make it dynamic ("We might update the API in the future") is actually the complete opposite of the whole point of a stable API and not something I want to make easier or support in any way what-so-ever.</b><br>
      语境翻译：那个 /sys/kernel/debug/kapi 接口我看不到任何好处。没人在乎。而且任何把它做成动态接口的借口（「我们以后可能会更新 API」），恰恰和稳定 API 的初衷完全相反——我不但不想让它更容易，任何形式的支持都不想要。<br>
      要点：<b>Nobody cares.</b> 三个词独立成句。口语里短句不代表话少，是收掉音量反而更重——
      前面刚说完长句，突然三个词一顿，听众会本能地重视。后面 <b>in any way what-so-ever</b>
      把 what-so-ever 拆开加连字符，念的时候一字一顿。注意他质疑的不是实现，而是需求本身：
      「没人需要它」比「它写得不好」更难反驳。<br>
      复述引导：两句连说——「I see no upside to ［东西］. Nobody cares.」第二句刻意放慢、降调。<br>
      来源：<a href="https://lore.kernel.org/linux-mm/&lt;CAHk-=wgCX4=ZSPALxR7VHKKAKipU1nD_Am-Q-0z1SRKxr-VRRQ@mail.gmail.com&gt;/">同第一封</a>

  - type: paragraph
    text: >-
      <b>⑥ 对仗收尾：The spec needs to match reality, we're not changing reality to match a spec.</b><br>
      原句（第二封）：<b>The kernel API has grown over time, and pretending anything else would make the whole project be just a fever dream. We are *NEVER* going to change the API _to_ some spec. The spec needs to match reality, we're not changing reality to match a spec. ... But neither of those phases are ever going to involve any humans, because competent humans have better things to do.</b><br>
      语境翻译：内核 API 是一路长出来的，假装不是这样，整个项目就成了高烧时的梦话。我们永远不会为了让 API 符合某份规范去改 API。规范要对齐现实，我们不会改现实去对齐规范。……而且这两个阶段都不会涉及任何人，因为能干的人有更要紧的事做。<br>
      要点：三个口语技巧叠在一起。<b>fever dream</b>（高烧时的梦）是形象化比喻，比 unrealistic 更有画面；
      <b>*NEVER*</b> 全大写加星号 = 说话时把这个词砸出来；最后一句是英语口语里最好用的修辞——
      <b>正着说一遍，再反着说一遍</b>（spec matches reality / not changing reality to match spec），
      结构对称，听众一次就记住。收尾的 <b>competent humans have better things to do</b> 是幽默式否定：
      不直说「人工检查不现实」，而说「能干的人有更要紧的事做」。<br>
      复述引导：把对仗句念三遍，直到能脱口而出——「X needs to match Y, we're not changing Y to match X.」
      再把 X/Y 换成你的场景，例如「The driver needs to match the DT binding, we're not changing the DT binding to match the driver.」<br>
      来源：<a href="https://lore.kernel.org/linux-mm/&lt;CAHk-=wg-5cWvYgmnE2WH4yys8tB5AwwRQU6kW0r5VoRYBLT7TA@mail.gmail.com&gt;/">Linus Torvalds，11-17 03:41 北京</a>

  - type: paragraph
    text: >-
      <b>为什么这六个动作值得背。</b>否决不是把话说重，而是把话说准：先给结论（①），把范围钉死（②），
      一句话收口（③），划出唯一可接受的形式（④），直接质疑需求本身（⑤），最后用对仗句给整件事定调（⑥）。
      全程没有一句「I think maybe」——口语化的英语不等于含糊的英语。

  - type: divider
    label: "✨ 辅助彩蛋：四个能直接搬走的词"
    kind: section

  - type: highlight
    title: "四个词，各管一种语气"
    meta: "全部出自这两封真实邮件，不是仿写"
    points:
      - label: "① what-so-ever"
        text: >-
          拆成 in any way what-so-ever——「任何形式的」的加强版，念的时候一字一顿。比 at all 更重，常用于否定句尾。
          原文：...and not something I want to make easier or support in any way what-so-ever.
      - label: "② right out"
        text: >-
          英式口语「绝对不行、直接出局」。比 unacceptable 更口语，也比 no 更不留讨论空间。
          原文：But polluting source code with huge comments that aren't for humans is right out.
      - label: "③ fever dream"
        text: >-
          高烧时做的梦——形容一厢情愿、不切实际的构想，比 unrealistic 更有画面。
          原文：...and pretending anything else would make the whole project be just a fever dream.
      - label: "④ Ping?"
        text: >-
          追问的极简式：等太久没回音，就一个词加问号，不解释、不道歉。语气随关系变化——
          熟人之间直接用 Ping?，对不熟的维护者用 Friendly ping? 更稳。原文：Sasha Levin 在 pull request
          线程里自己写的内容只有 Ping?。
      - label: "记忆钩子"
        text: >-
          <b>right out 关门、what-so-ever 到底、fever dream 说幻想、Ping? 催进度。</b>
      - label: "溯源"
        text: >-
          ①②③出自
          <a href="https://lore.kernel.org/linux-mm/&lt;CAHk-=wgCX4=ZSPALxR7VHKKAKipU1nD_Am-Q-0z1SRKxr-VRRQ@mail.gmail.com&gt;/">Linus 第一封</a>
          与
          <a href="https://lore.kernel.org/linux-mm/&lt;CAHk-=wg-5cWvYgmnE2WH4yys8tB5AwwRQU6kW0r5VoRYBLT7TA@mail.gmail.com&gt;/">第二封</a>；
          ④出自
          <a href="https://lore.kernel.org/linux-mm/&lt;CA+1xoqcxAsRij1j10TyhNX9JXNXNkdWO3sMaVRXCqYdEXi45fg@mail.gmail.com&gt;/">Sasha Levin 的 Ping?</a>。
    relevance: "下次评审会上要否决一个提案时，先给结论、再钉范围、最后留一扇门；这套语序比「I have some concerns」有效得多。"
    link: "https://lore.kernel.org/linux-mm/<CAHk-=wgCX4=ZSPALxR7VHKKAKipU1nD_Am-Q-0z1SRKxr-VRRQ@mail.gmail.com>/"

  - type: divider
    label: "✍️ 今日练习"
    kind: section

  - type: exercise
    text: "评审场景（英文作答）：有人给你的子系统提了一个 RFC，把调试用的 trace 直接写进生产 I/O 路径。请写 4 句英文回复：① 用「So honestly, I really don't like it.」的语序定调（结论必须在最前，保留 really / don't 的重音位置）；② 用 *any* 把范围钉死，并给两个不超过八个词的理由；③ 用「... that would be one thing. But ... is right out.」先划出可接受的形式再关门；④ 用一句对仗句收尾（X needs to match Y, we're not changing Y to match X）。不许用 I think / maybe / perhaps 削弱结论。"
    answer: "参考作答（仿写示范，非原文）：So honestly, I really don't like it. I don't think *any* of this belongs in the production path. The traces are too noisy, and nobody enables them in the field. If this was a separate debugfs knob, together with a selftest to validate it, that would be one thing. But writing trace records into the I/O path is right out. The fast path needs to match the hardware, we're not changing the hardware to match the fast path. 讲法要点：① 结论句重音落在 really 和 don't，So 后面停半拍；② *any* 在口语里要重读，后面两个理由都要短；③ that would be one thing 后面必须给出具体可执行的形式，right out 放句尾、降调；④ 对仗句先正后反，中间停半拍。"
    source: "So honestly, I really don't like it. I don't think *any* of this should be inside the kernel. ... If this was a spec that is maintained in some automated format ... together with the scripts to then validate it, that would be one thing. ... But polluting source code with huge comments that aren't for humans is right out. ... The spec needs to match reality, we're not changing reality to match a spec."
    link: "https://lore.kernel.org/linux-mm/<CAHk-=wgCX4=ZSPALxR7VHKKAKipU1nD_Am-Q-0z1SRKxr-VRRQ@mail.gmail.com>/"

  - type: closing
    tagline: "每日一句：Say no in three moves — name it, bound it, leave one door open."
    source: "素材：lore.kernel.org · linux-mm 11-17 窗口（Sasha Levin 的 Ping? · Linus 两封否决）· 内核英语 · 每日一篇"
---
