---
title: "地道表达：一封 cover letter 的「人味」——从 happily 到 (is that a word?)"
date: "2026-11-14"
desc: "今日重点：地道表达——Christian Brauner 的伪文件存储 cover letter 是本周最口语化的一封：happily 拟人、fun examples 反讽、(is that a word?) 自我吐槽、Fwiw 缩写。学会这些「人味」表达，邮件才不像机器写的。"
column: "english"
focus: "地道表达"
tags: ["地道表达", "写作"]
blocks:
  - type: hook
    text: >-
      <strong>今日重点：💬 地道表达</strong>——内核邮件不全是公文腔。Christian Brauner 这封
      「伪文件当存储」的 cover letter 在讲一个<strong>真实的提权漏洞</strong>，用的却是一套
      带人味的表达：<code>happily</code>、<code>fun examples</code>、<code>(is that a
      word?)</code>、<code>Fwiw</code>。这类词不是花边——它们控制语气：让「我要封你的路」
      这件得罪人的事，读起来像同事聊天。

  - type: divider
    label: "💬 真实原文 · 从漏洞描述到吐槽"
    kind: primary

  - type: quote
    title: "真实原文 · cover letter 节选一"
    meta: "linux-mm · [PATCH RFC v2 00/42] fs: don't use pseudo filesystem files as storage · Christian Brauner · 〔11-14 21:05 北京〕"
    link: "https://lore.kernel.org/linux-mm/<20261114-work-loop-pseudo-v2-0-98639a2286fb@kernel.org>/"
    text: >-
      It's not just silly. It's abusable (is that a word?). Loop calls
      ->read_iter() and ->write_iter() of the backing file directly from its
      kworker which runs with kernel credentials.

      But pseudo files enforce part of their access rules at read and write
      against the caller. So dozens of sysfs ->show() and ->store() methods
      call capable().

      But setting up a loop device requires no capabilities. It only requires
      access to the device nodes. So whoever has a loop device skips all of
      the capable() checks.

      A couple of fun examples:

  - type: paragraph
    text: >-
      <strong>① It's not just silly. It's abusable.</strong>——「这不只是犯傻，是可被利用」。
      <code>not just X. It's Y.</code> 是递进句式的标准形态：先承认对方可能的轻视（silly），
      再把严重性抬到下一级（abusable）。<strong>写安全报告时最好用的开场之一</strong>：
      先自嘲，再警告。括号里的 <code>(is that a word?)</code>（这算个词吗？）是
      <strong>自我吐槽式插入语</strong>——作者造了 abusable 这个词，顺手吐个槽。这种幽默在
      内核邮件里很常见，作用是<strong>降低对抗感</strong>：他要禁掉一堆历史用法。

  - type: paragraph
    text: >-
      <strong>② A couple of fun examples:</strong>——「几个好玩的例子」。<code>fun</code>
      在这里是<strong>反讽</strong>：后面举的每个例子都是提权漏洞（改 THP 设置、触发 MCE
      杀进程）。用「好玩」形容「可怕」，是英文技术写作里的经典反差修辞。
      <code>a couple of</code>（两三个）也是口语里比 <code>several</code> 更随意的量词。

  - type: paragraph
    text: >-
      <strong>③ skips all of the capable() checks</strong>——「跳过全部权限检查」。
      <code>skip</code> 是「(本该做却)不经过」，比 <code>bypass</code> 口语；
      <code>capable()</code> 是内核的「进程是否有某 capability」检查函数。整句的主语
      <code>whoever has a loop device</code>（谁拿着 loop 设备）也是口语化的 whoever 结构。

  - type: quote
    title: "真实原文 · cover letter 节选二"
    meta: "同 cover letter · 收尾与对比"
    link: "https://lore.kernel.org/linux-mm/<20261114-work-loop-pseudo-v2-0-98639a2286fb@kernel.org>/"
    text: >-
      Aaaand zloop, the nvme target's file backend, the scsi target's fileio
      backend, fuse passthrough and the usb mass storage gadget have the same
      problem. erofs takes pseudo files as images for file-backed mounts as
      well. It reads them with the mounter's credentials though so that's just
      silly and not abusable.

      Fwiw, device mapper doesn't need anything. It only takes block devices.

  - type: paragraph
    text: >-
      <strong>④ Aaaand</strong>——拉长音的 and，纯口语书写。作用是把「受害者名单」用
      拖长音的方式甩出来，读起来像叹气。正式文档里不用；邮件里常见，因为它<strong>传达了
      作者的疲惫</strong>（「还有一堆呢」）。

      <strong>⑤ Fwiw</strong> = for what it's worth（不管有没有用/顺便一说）。缩写体在
      内核邮件里高频出现（还有 imho、afaict、tbh、iirc）。<code>Fwiw, device mapper
      doesn't need anything.</code> = 「顺便说下，device mapper 不受影响」——用一个缩写
      把「这不归我管」说得轻松。

      <strong>⑥ that's just silly and not abusable</strong>——「那只是犯傻，不能被利用」。
      与开头的 <code>It's not just silly. It's abusable.</code> 首尾呼应：同一个句式，
      反过来用，区分「糊弄」和「漏洞」。<strong>一套句式，两种判断</strong>——这种回环是
      好文章的骨架。

  - type: divider
    label: "✨ 辅助彩蛋（阅读）"
    kind: section

  - type: quote
    title: "真实原文 · 另一个动词：cope with"
    meta: "linux-mm · xfs 重挂只读 33/33 · 〔11-13 20:03 北京〕"
    link: "https://lore.kernel.org/linux-mm/<20261113-work-fs-sb_rdonly-v3-33-0be92bb73709@kernel.org>/"
    text: >-
      Going read-only doesn't need to write anything. So ignore the errors
      from flushing and from freeing the COW and post-EOF blocks once xfs is
      shut down, also if the flush shut it down itself. The rest of
      xfs_remount_ro() copes with a shutdown like unmount does.

  - type: paragraph
    text: >-
      <code>cope with</code>（应付、扛住）是写「代码如何面对异常状态」时最自然的动词：
      <code>The rest of xfs_remount_ro() copes with a shutdown like unmount
      does.</code> = 「remount_ro 的剩余部分处理 shutdown 的方式和 unmount 一样」。
      比 <code>handles</code> 多一层「在不利条件下还能运转」的含义——描述错误恢复路径时，
      比 handle 精确。

  - type: divider
    label: "✍️ 今日练习"
    kind: section

  - type: exercise
    text: "句式改写（英文作答）：① 用「It's not just X. It's Y.」把你的一个 bug 描述升级成「不只是不好用，是危险」。② 把「顺便说下，这个驱动不受影响」用 Fwiw 开头写一句。③ 用 cope with 描述「suspend 路径要能应付设备无响应的情况」。"
    answer: "参考答案（仿写示范，言之成理即可）：① It's not just an annoyance. It's a data-loss bug. / It's not just noisy. It's a use-after-free. ② Fwiw, the driver doesn't need any changes. ③ The suspend path must cope with a device that stops responding."
    source: "It's not just silly. It's abusable (is that a word?). ... A couple of fun examples: ... Fwiw, device mapper doesn't need anything. It only takes block devices."
    link: "https://lore.kernel.org/linux-mm/<20261114-work-loop-pseudo-v2-0-98639a2286fb@kernel.org>/"

  - type: closing
    tagline: "Tone is a technique: self-deprecation before the alarm, a joke before the list of victims."
    source: "素材：lore.kernel.org 11-13/11-14 窗口（loop-pseudo v2 cover letter · xfs remount-ro 33/33）· 内核英语 · 每日一篇"
---
