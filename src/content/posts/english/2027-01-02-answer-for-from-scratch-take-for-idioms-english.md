---
title: "地道表达：answer for、from scratch、take it for——求人、报障、划界三个场景"
date: "2027-01-02"
desc: "今日重点：地道表达——从 01-01 三封真实邮件（求接手驱动、igb 报障、三元架构 RFC）拔 9 个能直接搬走的表达，每条带原句与 lore 链接。"
column: "english"
focus: "地道表达"
tags: ["地道表达", "术语卡"]
blocks:
  - type: hook
    text: >-
      <strong>今日重点：🗣️ 地道表达</strong>——学表达不背词典，背<strong>邮件里的那一句</strong>。
      今天三个场景取自 01-01 radar 的真实邮件：一位用户<strong>求社区接手</strong>两款相机传感器驱动、
      一位工程师<strong>报障</strong> igb 网卡铜缆 SFP 死循环、一位研究者给平衡三元架构 RFC
      <strong>划清边界</strong>。求人、报障、划界——这是内核邮件列表里最常写的三类邮件，
      每个场景挑三句可以直接搬走的表达。

  - type: divider
    label: "🗣️ 场景一 · 求人接手：把话说得既诚恳又不越界"
    kind: primary

  - type: highlight
    title: "answer for · from scratch · at your disposal"
    meta: >-
      linux-media · GC5035 and GC8034 on the Chuwi Hi10 X1: looking for someone to take over the drivers · Nicola Fiorillo · 〔01-01 17:26 北京〕
    points:
      - label: "原句 ①"
        text: >-
          <em>I withdrew them because I am not a developer and cannot answer for that code.</em>
          ——「我撤回了那些驱动，因为我不是开发者，<strong>无法为那份代码负责</strong>。」
          <strong>answer for</strong> = 为……负责、担保，不是「回答」。
          内核语境里 review 的本质就是 answer for the code——签字的人要兜得住。
      - label: "原句 ②"
        text: >-
          <em>I am looking for someone who knows these sensors and would like to take on the drivers,
          starting from my material or from scratch.</em>
          ——<strong>take on</strong> = 接手、承担（任务）；
          <strong>from scratch</strong> = 从零开始。给对方两条路：基于我的材料，或推倒重写——
          把选择权交出去，是求助邮件的基本礼貌。
      - label: "原句 ③"
        text: >-
          <em>The repository and all the code are at your disposal: feel free to use, modify and
          submit to the kernel anything you need, without asking me.</em>
          ——<strong>at your disposal</strong> = 任你支配；
          <strong>feel free to … without asking me</strong> = 尽管用，不用打招呼。
          一句话把授权讲透，省掉来回确认的所有邮件。
      - label: "原句 ④"
        text: >-
          <em>If this is not for you, do you know whom I could ask?</em>
          ——「如果这不适合您，能指个路吗？」<strong>If this is not for you</strong> 给对方台阶，
          再顺势要一个转介——被拒绝了也有收获，这是求人邮件最体面的收尾。
      - label: "为什么地道"
        text: >-
          中文技术邮件常把「负责」写成 be responsible for，把「从零」写成 from zero——都对，
          但社区里真实在用的是 <strong>answer for</strong> 和 <strong>from scratch</strong>。
          这封邮件本身也值得学结构：先说明自己是谁、能做什么（测试、抓日志），
          再给出代码与授权，最后留转介出口。
    relevance: >-
      写「求 review / 求接手 / 移交驱动」类邮件时，这四句可以直接套用；
      尤其是 answer for——解释「为什么 AI 写的代码不能直接合入」时最准确的那个短语。
    link: "https://lore.kernel.org/linux-media/<CAJn-UjXmw2giYW_7x5PwZoWC6ZskMx4jcNkywx6Qri2RGJ_e7g@mail.gmail.com>/"

  - type: divider
    label: "🗣️ 场景二 · 报障：把分析讲清楚，把证据分好级"
    kind: section

  - type: highlight
    title: "take it for · What I think is going on · stays dead"
    meta: >-
      netdev · igb: I350 with MAS never links with a copper SFP, resets in a loop · Khoa Truong · 〔01-01 09:53 北京〕
    points:
      - label: "原句 ①"
        text: >-
          <em>igb_check_swap_media() sees copper and takes it for the internal PHY, so it swaps
          to fiber/serdes and resets.</em>
          ——「它看到铜缆，<strong>就把它当成了</strong>内置 PHY。」
          <strong>take X for Y</strong> = 把 X 误认为 Y。报障时描述「误判链」的专用句型，
          比 mistake X as Y 口语自然，比 misidentify 好读。
      - label: "原句 ②"
        text: >-
          <em>What I think is going on:</em>（后接 1/2/3 编号假设）
          ——「我的判断如下。」分析开场的标准句式：先声明<strong>这是推测</strong>（I think），
          再列编号假设，读者一眼知道哪些是事实、哪些是推断。
      - label: "原句 ③"
        text: >-
          <em>The RJ45 jack on the same port stays dead until the SFP is removed.</em>
          ——<strong>stays dead</strong> = 一直是死的。stay + 形容词表示「持续处于某状态」，
          同类高频搭配：stays down（链路起不来）、stays empty（队列一直空）。
      - label: "原句 ④"
        text: >-
          <em>That's based on reading the code, I didn't bisect it.</em>
          ——「这是读代码得出的，我没做二分定位。」一句话完成<strong>证据分级</strong>：
          结论哪来的、置信度多少，交代得清清楚楚。内核邮件里这种「方法论自报」非常加分——
          评审不用猜你 bisect 过没有。
      - label: "为什么地道"
        text: >-
          这封报障信是模板级的：现象（never links / resets in a loop）→
          复现路径（You may be able to reproduce it…）→ 编号假设 → 补丁 → 测试矩阵
          （3 of 3 reloads、20,500 pings, no loss）。每一步一句短话，没有一句废话。
    relevance: >-
      给社区报 bug 时直接套这个结构；take X for Y 和 stays dead 在写「误判」「状态卡死」
      类问题时出现频率极高。
    link: "https://lore.kernel.org/netdev/<CACh_WdwauToKD1OtWXLkJV1VCXTqDKpE7rUYe5e8jGO90ECkpw@mail.gmail.com>/"

  - type: divider
    label: "🗣️ 场景三 · 划界：防止别人过度解读你的工作"
    kind: section

  - type: highlight
    title: "Work is underway · This should not be interpreted as"
    meta: >-
      linux-arch · [RFC] arch/k3: Experimental Linux port to a 27-trit balanced ternary architecture · Deniz Gözen · 〔01-01 22:33 北京〕
    points:
      - label: "原句 ①"
        text: >-
          <em>Work is underway on an experimental port based on Linux 6.18.67.</em>
          ——「基于 6.18.67 的实验性移植<strong>正在进行</strong>。」
          <strong>Work is underway on X</strong> 是正式书面语里「在做 X」的标准说法，
          比 working on 庄重，适合 RFC 开场陈述进展。
      - label: "原句 ②"
        text: >-
          <em>This should not be interpreted as validation of the full Linux networking stack
          or a complete Linux boot.</em>
          ——「这<strong>不应被解读为</strong>对整个网络协议栈或完整启动的验证。」
          只跑通了 ICMP loopback，就明说这不等于网络栈可用——
          <strong>This should not be interpreted as …</strong> 是防止 claim 被放大的标准护栏句。
      - label: "原句 ③"
        text: >-
          <em>This is an early research discussion, not a request for mainline inclusion.</em>
          ——「这是早期研究讨论，<strong>不是</strong>求合入主线。」
          X, not Y 的对照结构一句话划清边界，评审不会误判你的意图。
      - label: "为什么地道"
        text: >-
          实验性工作最怕被误读成「已经能用了」。这位作者连用三道护栏：
          underway（还没做完）→ should not be interpreted as（别放大解读）→
          not a request for mainline inclusion（别当成合入请求）。
          写任何早期 RFC 都可以照这个顺序设防。
    relevance: >-
      发 RFC、汇报早期进展、展示 demo 时，这三句能帮你把「做到了什么」和
      「没做到什么」一次说清，避免被维护者纠正「你这个不算验证」。
    link: "https://lore.kernel.org/linux-arch/<CACtQf+5fRz3d7z4PBchPpT79jga0OAi4EXhcjGnr1r_yHG_8Tw@mail.gmail.com>/"

  - type: divider
    label: "✨ 辅助彩蛋 · 术语卡：bisect"
    kind: section

  - type: paragraph
    text: >-
      场景二那句 <em>That's based on reading the code, I didn't bisect it.</em> 里的
      <strong>bisect</strong> 值得单独一张卡：它指 <code>git bisect</code>——二分查找引入 bug 的那个 commit。
      报回归（regression）时，社区默认期待你 bisect 过：给出「好版本 → 坏版本」区间，
      工具自动二分，几步就能定位到具体提交。说 <em>I didn't bisect it</em> 等于声明
      「我的结论置信度低一档」——诚实，但也意味着维护者可能请你补这一步。
      配套表达：<em>It looks like this started with fb2308ba16bf ("igb: Enable media autosense for the i350.")</em>
      ——<strong>start with &lt;sha&gt;</strong> 指「问题从某个提交开始出现」。
      <a href="https://lore.kernel.org/netdev/&lt;CACh_WdwauToKD1OtWXLkJV1VCXTqDKpE7rUYe5e8jGO90ECkpw@mail.gmail.com&gt;/">🔗 原文</a>

  - type: divider
    label: "✍️ 今日练习"
    kind: section

  - type: exercise
    text: >-
      ① 你用 AI 辅助写了一个驱动，想交给社区但说明白：你不能为这份代码负责，欢迎别人基于你的材料或从零重写。请用 answer for 和 from scratch 各写一句。
    answer: >-
      参考答案：I cannot answer for this code because it was written with the help of an AI. / Feel free to take on the driver, starting from my material or from scratch.
    source: >-
      I withdrew them because I am not a developer and cannot answer for that code. / I am looking for someone who knows these sensors and would like to take on the drivers, starting from my material or from scratch.
    link: "https://lore.kernel.org/linux-media/<CAJn-UjXmw2giYW_7x5PwZoWC6ZskMx4jcNkywx6Qri2RGJ_e7g@mail.gmail.com>/"

  - type: exercise
    text: >-
      ② 用 take ... for ... 一句话解释 igb 死循环的根因：驱动把铜缆 SFP 误认成了内置 PHY，于是切到 fiber/serdes 并复位，复位后再次误认。
    answer: >-
      参考答案：The driver sees the copper SFP and takes it for the internal PHY, so it swaps to fiber/serdes and resets; after the reset it reads the same SFP and takes it for the internal PHY again.
    source: >-
      igb_check_swap_media() sees copper and takes it for the internal PHY, so it swaps to fiber/serdes and resets. The reset reads the same SFP, sets copper again, and it starts over.
    link: "https://lore.kernel.org/netdev/<CACh_WdwauToKD1OtWXLkJV1VCXTqDKpE7rUYe5e8jGO90ECkpw@mail.gmail.com>/"

  - type: exercise
    text: >-
      ③ 你的实验性移植目前只跑通了 IPv4 ICMP loopback，写一句话防止别人把它当成「整个网络栈已验证」，再写一句说明这不是合入请求。（用 This should not be interpreted as / not a request for mainline inclusion）
    answer: >-
      参考答案：This should not be interpreted as validation of the full Linux networking stack. This is an early research discussion, not a request for mainline inclusion.
    source: >-
      This should not be interpreted as validation of the full Linux networking stack or a complete Linux boot. / This is an early research discussion, not a request for mainline inclusion.
    link: "https://lore.kernel.org/linux-arch/<CACtQf+5fRz3d7z4PBchPpT79jga0OAi4EXhcjGnr1r_yHG_8Tw@mail.gmail.com>/"

  - type: closing
    tagline: "It takes someone who knows the code to review it and answer for it."
    source: "素材：lore.kernel.org 01-01 窗口（linux-media 求接手 Chuwi 驱动 · netdev igb 铜缆 SFP 报障 · linux-arch 三元架构 RFC）· 内核英语 · 每日一篇"
---
