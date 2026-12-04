---
title: "地道表达：mm 评审现场的四声「不对劲」——请大神、慢半拍、捅窗户纸、先问是不是做梦"
date: "2026-12-04"
desc: "今日重点：地道表达——mm 列表两场真实评审里的怀疑话术：bring in the big guns、tread carefully、I hate to say it、Am I daydreaming or is that completely shaky? 和 strike me as，每个链接直达具体那一帖。"
column: "english"
focus: "地道表达"
tags: ["地道表达", "阅读"]
blocks:
  - type: hook
    text: >-
      <strong>今日重点：💬 地道表达</strong>——内核评审的功力，一半在把「怀疑」说出层次。
      今天 mm 列表两场真实评审凑出一套完整的怀疑话术：OOM 线程里，Lorenzo Stoakes 对一帖急着给
      <code>rcu_barrier()</code> 上位的补丁连出三招——先<strong>请大神</strong>
      （bring in the big guns，直接把 RCU 维护者 Paul McKenney 搬出来）、再<strong>提醒小心</strong>
      （tread carefully）、中间还捅破窗户纸（<strong>I hate to say it</strong> but AI …）；
      backing-file 线程里，David Hildenbrand 一句「<strong>我是做梦了，还是这东西根本不成立？</strong>」
      （Am I daydreaming or is that completely shaky?）直接把补丁打回重做。
      每个说法都从真实邮件原样摘出，链接直达那一帖——点开就能看到原句上下文。

  - type: divider
    label: "💬 场景一：不敢大意 —— OOM 线程"
    kind: primary

  - type: highlight
    title: "bring in the big guns · 请出大神"
    meta: >-
      linux-mm · Re: [PATCH v2] mm, oom: add rcu_barrier before hiding victim from the oom killer · Lorenzo Stoakes · 〔12-03 20:24 北京〕
    points:
      - label: "原句"
        text: >-
          <em>OK so for this one I think worth bringing in the big guns, i.e. Paul :)</em>
      - label: "语境翻译"
        text: >-
          「这一帖我看得把压箱底的大杀器搬出来了，也就是 Paul（McKenney，RCU 维护者）。」
          big guns 不是「大枪」——指<strong>最强的人 / 压箱底的资源</strong>。补丁要给 OOM 路径加
          <code>rcu_barrier()</code>，而这正是 RCU 的地盘，所以 Stoakes 直接把 RCU 的维护者搬出来。
      - label: "用法"
        text: >-
          高风险、跨领域、自己吃不准的改动，在邮件里公开请领域权威进场评审。这是熟人之间的玩笑口吻，
          句尾还放得下 <code>:)</code>。给不熟的维护者写信时，更稳妥的说法是
          <em>I'm adding Paul, who maintains RCU, for his opinion</em>（仿写示范）。读得懂比敢用更重要。
    relevance: >-
      「拿不准就请权威」是邮件列表的默认操作——评审不是考试，搬救兵不掉分，硬评才危险。
    link: "https://lore.kernel.org/linux-mm/<axE2JCDKYtHkXh0r@gremlin>/"

  - type: highlight
    title: "tread carefully · 小心行事"
    meta: >-
      linux-mm · 同上回复 · Lorenzo Stoakes · 〔12-03 20:24 北京〕
    points:
      - label: "原句"
        text: >-
          <em>We should definitely tread carefully here anyway.</em>
      - label: "语境翻译"
        text: >-
          「不管怎样，这里我们肯定得小心行事。」tread 是「踩」，tread carefully 是固定搭配——步步为营，别踩雷。
      - label: "用法"
        text: >-
          评审高风险改动时的标准提醒：不是反对，而是要求<strong>更慢、更审慎</strong>。
          同一封邮件里 Stoakes 先摆出前向进展（forward progress）疑问：
          <em>Both calls have no timeout and both take rcu_state.barrier_mutex I think so I fear that
          actually we _might_ have a forward-progress issue here?</em>，再补这句定调——先摆问题，再划节奏。
    relevance: >-
      调并发 / 锁 / 内存回收这类路径时，「会不会死等」永远值得先问一句——tread carefully 就是这句提问的邮件版。
    link: "https://lore.kernel.org/linux-mm/<axE2JCDKYtHkXh0r@gremlin>/"

  - type: highlight
    title: "I hate to say it · 真不想这么说"
    meta: >-
      linux-mm · 同上回复 · Lorenzo Stoakes · 〔12-03 20:24 北京〕
    points:
      - label: "原句"
        text: >-
          <em>Have you been able to somehow pressure test this? I hate to say it but AI is pretty good at
          coming up with this kind of thing and iterating on it.</em>
      - label: "语境翻译"
        text: >-
          「你做过某种压力测试吗？我真不想这么说，但 AI 很擅长生成这类东西，还很擅长反复迭代。」
          I hate to say it 字面是「我讨厌说」，作用是<strong>给一句不中听的话垫缓冲</strong>——先把丑话说在前头。
      - label: "用法"
        text: >-
          先问事实（有没有压测？），再给出尖锐判断。pressure test 这里动词化：不是「压力测试工具」，
          是「拿压力场景跑过没有」。当 AI 生成的补丁成为列表常客，这句就是礼貌版的
          「我怀疑这是 AI 编的，你验证过吗？」
    relevance: >-
      提问和判断分两步走——这一点在所有技术评审里都通用：事实问题先行，结论留后，对方才有辩解空间。
    link: "https://lore.kernel.org/linux-mm/<axE2JCDKYtHkXh0r@gremlin>/"

  - type: paragraph
    text: >-
      同一条线程还有两处值得抄进笔记本。第一处是 Stoakes 对 <code>rcu_barrier()</code> 的定性：
      <em>So this is a fairly heavyweight barrier I think, it waits for _all_ in-flight call_rcu() callbacks to complete.</em>
      ——heavyweight 译「重量级」（开销大），in-flight 译「在途 / 已发出未完成」，一句话说清「这个同步点很贵」。
      第二处是 Michal Hocko 的风险定级：<em>If that takes longer then still not anything really earth shattering
      as long as this cannot block for unbound amount of time.</em>——earth shattering 译「惊天动地」，
      「就算慢一点，也谈不上什么惊天动地的大事，只要不会无限期阻塞就行」。
      这是内核评审的经典句式：<strong>先说最坏情况有多坏，再给出边界条件</strong>。
      <a href="https://lore.kernel.org/linux-mm/&lt;axE2JCDKYtHkXh0r@gremlin&gt;/">🔗 原帖</a> ·
      <a href="https://lore.kernel.org/linux-mm/&lt;axGw2wieU-VXyFdF@tiehlicka&gt;/">🔗 Michal 的定级</a>

  - type: divider
    label: "💬 场景二：当头一棒 —— backing-file 线程"
    kind: section

  - type: highlight
    title: "Am I daydreaming or is that completely shaky? · 我是做梦，还是这根本不成立？"
    meta: >-
      linux-mm · Re: [PATCH] backing-file: enforce write seals and writable mapping in mmap · David Hildenbrand · 〔12-03 16:33 北京〕
    points:
      - label: "原句"
        text: >-
          <em>Ehm, what? Lorenzo am I daydreaming or is that completely shaky?</em>
      - label: "语境翻译"
        text: >-
          「呃，什么？Lorenzo，我是在做梦，还是这玩意儿根本站不住脚？」shaky 不是「摇晃」——
          技术评审里指<strong>不成立、靠不住</strong>。
      - label: "用法"
        text: >-
          双重修辞问句：先自嘲「是不是我看错了」，再给出判断「这东西不行」。比 This looks wrong 强烈得多，
          但把「可能是我错了」放在前面留了台阶——下一封邮件里 Stoakes 就接住了：
          <em>Yeah sorry Dominik, this is making changes to core incorrectly, mixing and matching a bunch of things.</em>
          「你没做梦，这确实把核心代码改错了，一堆东西混着拼在一起。」
    relevance: >-
      读维护者邮件时，问句形式不等于语气不确定：反问 + 自嘲的组合，往往是最重的否决信号。
    link: "https://lore.kernel.org/linux-mm/<e983d54f-bb4e-44ad-8aff-eb2c350082a6@kernel.org>/"

  - type: highlight
    title: "strike me as · 给我的印象是"
    meta: >-
      linux-mm · 同线程后续 · Lorenzo Stoakes · 〔12-03 20:14 北京〕
    points:
      - label: "原句"
        text: >-
          <em>This patch did strike me as fixing the issue in the wrong place.</em>
      - label: "语境翻译"
        text: >-
          「这个补丁给我的感觉，确实是在错误的位置修问题。」strike sb as = 给某人某种印象；
          did 在这里是强调——「我没改口，确实这么看」。
      - label: "用法"
        text: >-
          比 I think this is wrong 委婉：把判断包装成「第一印象」，字面上留了再讨论的余地，
          但方向性问题已经点透。评审开场先给结论时非常好用。
    relevance: >-
      先给印象（strike me as）、再给证据，是维护者邮件常见的论证顺序——别把开场第一段的委婉当成不确定。
    link: "https://lore.kernel.org/linux-mm/<axFcxdl_PG4kGvWG@gremlin>/"

  - type: paragraph
    text: >-
      这封回复的其余部分，是「打回一个补丁、又不打击人」的示范。Amir Goldstein 提出更简单的方向——
      <em>I believe the simplest thing is to not allow this from the start.</em>（「最省事的做法是从源头就不允许」）
      ——之后，Stoakes 回：<em>Oh perfect, this would be far more preferable thanks!</em>
      （far more preferable 译「这样就好太多了」，preferable 本身已含比较义，far more 再加码）；
      接着盖章：<em>So if we could just get fuse to not even possibly do the wrong thing then this resolves things beautifully :)</em>
      ——resolve 译「解决」，beautifully 在这里是「干净利落」，不是「美丽」。
      注意这一串的情绪曲线：<strong>先否定实现（shaky → mixing and matching → wrong place），再热情接受新方向（perfect → beautifully）</strong>——
      否定的是代码，不是人。
      <a href="https://lore.kernel.org/linux-mm/&lt;axFcxdl_PG4kGvWG@gremlin&gt;/">🔗 原帖</a> ·
      <a href="https://lore.kernel.org/linux-mm/&lt;CAOQ4uxgYLa1=HB2kM9L_6eMNARrqp53eRZ4=m+kJdgYbw3ObKQ@mail.gmail.com&gt;/">🔗 Amir 的新方向</a>

  - type: divider
    label: "✨ 辅助彩蛋 · 阅读：Paul McKenney 的两句定心丸"
    kind: section

  - type: quote
    text: >-
      Normal grace period latencies tend to be in the tens or hundreds of milliseconds. And RCU CPU
      stall warnings happen when a given grace period extends for more than 21 *seconds*, so long RCU
      grace periods can happen. On the other hand, grace periods this long are (and should be) treated
      as bugs.

  - type: paragraph
    text: >-
      这是 Paul McKenney 回答「rcu_barrier 会不会卡住」的段落。词都不难，要学的是<strong>读口径</strong>：
      先给正常值（tens or hundreds of milliseconds，几十到几百毫秒），再给告警阈值（超过 21 seconds 才报 stall 告警），
      最后一句里的括号插入语 <code>(and should be)</code> 才是立场所在——「这么长的宽限期<strong>（而且本来就该）</strong>当 bug 处理」：
      现象罕见，但性质严重，态度明确。读技术邮件要盯这种括号：主句给事实，插入语给判断。
      grace period 译「宽限期」；stall warning 译「停顿告警」。
      <a href="https://lore.kernel.org/linux-mm/&lt;d67a9553-e1db-47db-b6d2-203617c988cb@paulmck-laptop&gt;/">🔗 Paul 原帖</a>

  - type: divider
    label: "✍️ 今日练习"
    kind: section

  - type: exercise
    text: >-
      以下四题全部取自 Lorenzo Stoakes 那封 OOM 评审回复（12-03 20:24 北京）：
      ① "I think worth bringing in the big guns, i.e. Paul :)"——big guns 指什么？这一帖为什么要请他？
      ② 翻译并说明缓冲作用："I hate to say it but AI is pretty good at coming up with this kind of thing and iterating on it."
      ③ "We should definitely tread carefully here anyway."——tread carefully 在这里具体要求对方做什么？
      ④ 翻译并注释："So this is a fairly heavyweight barrier I think, it waits for _all_ in-flight call_rcu() callbacks to complete."
    answer: >-
      参考答案：① big guns 指最权威的评审人——这里是 RCU 维护者 Paul McKenney；补丁在 OOM 路径加
      rcu_barrier()，动的是 RCU 与前向进展，风险高，所以请领域权威进场。② 「我真不想这么说，但 AI
      很擅长生成这种东西，还很擅长反复迭代。」I hate to say it 是缓冲垫——先承认接下来这句不中听，
      再说不客气的话：既点出 AI 味，又不直接指控作者。③ 要求放慢：先做压力测试、验证最坏情况
      （是否可能无限期阻塞），确认安全之前别急着合入。④ 「这是一个相当重量级的屏障，
      它会等待全部在途的 call_rcu() 回调完成。」heavyweight 译「重量级 / 开销大」，in-flight 译「在途」。
    source: >-
      OK so for this one I think worth bringing in the big guns, i.e. Paul :) /
      Have you been able to somehow pressure test this? I hate to say it but AI is pretty good at coming up with this kind of thing and iterating on it. /
      We should definitely tread carefully here anyway. /
      So this is a fairly heavyweight barrier I think, it waits for _all_ in-flight call_rcu() callbacks to complete.
    link: "https://lore.kernel.org/linux-mm/<axE2JCDKYtHkXh0r@gremlin>/"

  - type: closing
    tagline: "Doubt in four gears: call the expert, slow down, say the hard thing — then ask if it's just shaky."
    source: "素材：lore.kernel.org linux-mm 12-03/04 窗口（OOM rcu_barrier v2 线程 · backing-file 线程）· 内核英语 · 每日一篇"
---
