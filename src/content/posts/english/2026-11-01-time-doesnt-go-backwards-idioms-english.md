---
title: "地道表达：「Time doesn't go backwards」——Linus 拒拉 media 树的措辞课"
date: "2026-11-01"
desc: "今日重点：地道表达——从 Linus 拒拉 media 树的两封邮件与 Sasha 的追查，拆六处地道说法：playing games with、all over the map、off by、not until、more than、being funny。"
column: "english"
focus: "地道表达"
tags: ["地道表达", "术语卡"]
blocks:
  - type: hook
    text: >-
      <strong>今日重点：💬 地道表达</strong>——v7.4 合并窗里，Linus 发现 media 树有 11 个提交的
      提交日期比自己的父提交还早，直接在 GIT PULL 线程里撂话：<strong>I'm not pulling the
      media tree until this is dealt with</strong>（这事不解决，media 树我不拉）。一天之内三封邮件：
      两封措辞强硬的最后通牒，一封 Sasha 顺藤摸瓜的技术追查——强硬怎么强得有分寸、
      委婉怎么委婉得清楚，全是现成的教材。
  - type: divider
    label: "📖 原文现场（真实邮件，逐字引用）"
    kind: primary
  - type: quote
    text: >-
      Btw, there's something else *seriously* wrong with the whole media
      tree in a more fundamental way.

      The commit dates on those things are pure garbage, and all over the map.
  - type: paragraph
    text: >-
      出处：Linus Torvalds，<code>[GIT PULL for v7.4] media updates</code> 线程，linux-media，
      〔10-31 15:48 北京〕。背景：合并窗期间 Linus 发现 media 树有 11 个提交的 committer date
      早于其父提交（最离谱的差三天），而 git describe 的计数启发式依赖提交日期——时间戳一乱，
      describe 的计数就失真，他说这「actually broke git this merge window」（〔11-01 05:14 北京〕
      <a href="https://lore.kernel.org/linux-media/&lt;CAHk-=wixKLm5ahcYJ0tZNViP298RNJ_QwDcXN-AheH6uOfLZwA@mail.gmail.com&gt;/">第二封原文</a>，
      他已向 git 邮件列表发补丁修 describe 计数）。Sasha Levin 随后追查（〔11-01 10:25 北京〕）：
      describe 多算的 283 个提交其实全部来自 bpf-next-7.3 而非 media；media 侧的日期异常则是
      GitLab 合并机器人 Marge-bot 变基时用了 --keep-committers，把原始 committer date 原样复制到了
      变基后的提交上。
      <a href="https://lore.kernel.org/linux-media/&lt;CAHk-=wg0+RmcNDKQ4Qf82-miG4gjZ+CzqjTBET1ZZhkrPBp5Kw@mail.gmail.com&gt;/">原文</a>
  - type: divider
    label: "💬 逐句拆：六处地道说法"
    kind: section
  - type: toc
    items:
      - label: "playing games with X"
        text: >-
          Unless somebody is <b>playing games with</b> rewriting commit dates... / And if people are
          <b>playing games with</b> commit dates, they need to stop doing that. <b>NOW.</b>
          ——play games with 不是「玩游戏」，是<b>「在……上耍花样、动手脚」</b>，带指责但不带脏字，
          正是邮件列表能接受的火力上限。NOW. 单独成句＝立刻、没有商量余地——大写加句号，
          比 any more 之类的从句狠得多。
      - label: "all over the map"
        text: >-
          The commit dates on those things are pure garbage, and <b>all over the map</b>.
          ——字面「铺得满地图都是」，引申为<b>乱七八糟、毫无一致性</b>：有的早三天、有的晚三小时，
          对不上任何模式。口语和邮件都高频，比 chaotic / inconsistent 都生动。前半句 pure garbage
          定调，后半句给出乱象的具体形态——骂人的标准节奏：先定性，再画像。
      - label: "off by three days / dates completely off"
        text: >-
          ...dates that are several *days* <b>off</b>... the worst is <b>off by</b> three days. /
          a broken machine with dates completely <b>off</b>（第二封，〔11-01 05:14 北京〕）。
          ——off 作表语＝<b>有偏差、不对头</b>；off by N＝偏了 N 这么多。my clock is off、
          the numbers are off、you're not far off——报时、对账、核数据场景全都能用。
          一句 the worst is off by three days，把「11 个里最夸张的差三天」说得又短又清楚。
      - label: "not ... until this is dealt with"
        text: >-
          I'm <b>not</b> pulling the media tree <b>until</b> this is dealt with.
          ——维护者版最后通牒的标准句式：<b>not ... until ... 把「拒绝」和「解锁条件」装进一句话</b>，
          对方既知道被卡了，也知道怎么解卡。dealt with 用被动式，不点名谁去处理——责任留给
          对方自己领。对比 stop doing that 的直接，这句是「给条件的强硬」，更适合留有余地的场合。
      - label: "this is more than X"
        text: >-
          Note that <b>this is more than</b> "don't lie" (although that's the biggest issue to me
          personally). ——第二封开场（〔11-01 05:14 北京〕）。<b>把问题升格的句式</b>：这不只是
          「别撒谎」的问题（虽然撒谎是我个人最在意的）——它还真把 git 弄坏了。more than 一抬，
          讨论从态度问题升级到工程问题；括号里的 personally 顺带交代个人立场，主次分明。
      - label: "Funny enough / the tooling being funny"
        text: >-
          Sasha 的两处 funny（〔11-01 10:25 北京〕）：<b>Funny enough</b>, they all come from
          bpf-next-7.3 rather than media——句首的 funny enough＝<b>说来也巧</b>，引出反转；
          结尾 So in both cases it's <b>the tooling being funny</b>——be being funny 拟人化，
          ＝<b>（工具）在抽风、出怪癖</b>。措辞的妙处：既然 funny 的是工具，就不是人在撒谎——
          一个词把 Linus 怀疑的「人动手脚」降级成了「工具的毛病」，给双方都留了台阶。同一句里
          A bpf series <b>went in</b> with five commits in the same second 的 went in＝合入，
          口语里描述补丁进树就用它。
  - type: divider
    label: "✨ 辅助彩蛋：术语卡"
    kind: section
  - type: highlight
    title: "committer date（提交者日期）"
    meta: "定义取自 Sasha Levin 今天的追查邮件（〔11-01 10:25 北京〕）"
    points:
      - label: "原文描述"
        text: >-
          The media CI merges MRs with Marge-bot, a GitLab merge bot, which rebases each one
          onto next using --keep-committers. That copies the original committer date onto every
          rebased commit, so an MR landing after a newer one ends up older than its new parent.
      - label: "中文解释"
        text: >-
          git 每个提交有两个时间：author date（作者最初写下的时刻）和 committer date（这个提交对象
          <b>最后一次被创建/改写的时刻</b>）。变基（rebase）会生成新的提交对象，默认 committer date
          随之刷新；Marge-bot 加 --keep-committers 故意保留原始 committer date——于是后合入的 MR
          反而顶着更旧的日期，排在它比它「老」的父提交后面，日期就倒挂了。
      - label: "记忆钩子"
        text: >-
          author date 记「这孩子哪天生的」，committer date 记「这条记录哪天落进这本账」——变基相当于
          誊抄到账本新位置，--keep-committers 是誊抄时故意写回原来的落账日期。账本讲究先后有序，
          日期倒挂，git describe 这种靠日期抄近道的启发式就会算错。
    relevance: "和你相关：在 CI 自动变基的团队里推补丁时，如果有人说你的提交日期「不可能」，先查变基机器人是不是带了 --keep-committers 之类的选项——工具链的锅，别急着背。"
    link: "https://lore.kernel.org/linux-media/<20261101022524.1005227-1-sashal@kernel.org>/"
  - type: divider
    label: "✍️ 今日练习"
    kind: section
  - type: exercise
    text: "场景写作（英文，两三句）：你维护一个子系统，发现某个贡献者的 PR 里提交日期全部倒挂，CI 变基机器人嫌疑最大，但真相没查清前你不想指控任何人。请写一段回复：① 用 not ... until ... 给出阻塞条件（修复日期前不合并）；② 用 off by 描述你观察到的偏差；③ 学 Sasha 用 being funny 把怀疑对象从「人」挪到「工具」，给双方留台阶。"
    answer: "参考（仿写示范，非原文）：I'm not merging this until the commit dates are fixed — several of them are off by hours, with children older than their parents. That said, I suspect it's the tooling being funny rather than anyone playing games with the dates, so let's check what the CI rebase bot does to committer dates first."
    source: "And if people are playing games with commit dates, they need to stop doing that. NOW. Because I'm not pulling the media tree until this is dealt with."
    link: "https://lore.kernel.org/linux-media/<CAHk-=wg0+RmcNDKQ4Qf82-miG4gjZ+CzqjTBET1ZZhkrPBp5Kw@mail.gmail.com>/"
  - type: closing
    tagline: "每日一句：Time doesn't go backwards.（时间不会倒流。）"
    source: "素材：lore.kernel.org linux-media（[GIT PULL for v7.4] media updates 线程）· 北京时间"
---
