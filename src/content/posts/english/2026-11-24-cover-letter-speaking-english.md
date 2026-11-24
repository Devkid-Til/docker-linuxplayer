---
title: "口语：怎么把「先别让我顺手大改」说得体面——Laurent cover letter 七句读"
date: "2026-11-24"
desc: "今日重点：口语——拆 Laurent Pinchart 给复杂相机立 API 规矩的 cover letter，七句话讲完动机、取舍、局限、不确定与请求，最后一句「:-)」是内核邮件的标准体面收尾。"
column: "english"
focus: "口语"
tags: ["口语", "术语卡"]
blocks:
  - type: hook
    text: >-
      <strong>今日重点：🗣️ 口语</strong>——Laurent Pinchart 给复杂相机立 API 文档规矩，cover
      letter 只有三段、七句，却把所有「不好说的事」都说清楚了：为什么写、怎么取舍、
      哪里有坑、还有一句很内核的「:-)」。今天学这七句，下周你写 cover letter 就能直接套。

  - type: divider
    label: "📖 原文节选（cover letter 正文，逐字引用）"
    kind: primary

  - type: quote
    title: "完整 cover letter（三段，无删节）"
    meta: "linux-media · [PATCH] Documentation: media: Document API requirements for complex cameras · Laurent Pinchart · 〔11-23 10:00 北京〕"
    link: "https://lore.kernel.org/linux-media/<20261123020052.2990492-1-laurent.pinchart@ideasonboard.com>/"
    text: >-
      A recent discussion regarding the tegra-video driver ([1]) reminded me
      that documentation about what APIs drivers for complex camera should
      implement is still missing. This is an attempt to start such a document.
      I have tried to keep it relatively short, and focus on the issues that
      immediately came to my mind. As the scope is large, I believe extending
      the documentation as issues arise is a good strategy.

      Part of the userspace requirements is not specific to complex cameras.
      The section could be generalized and moved to a different location, but
      I wasn't sure what a suitable location could be. I would appreciate if
      this patch could get merged without first refactoring large parts of the
      V4L2 documentation :-)

  - type: divider
    label: "🗣️ 逐句读：七句「说清楚但不得罪人」的说法"
    kind: section

  - type: toc
    items:
      - label: "A recent discussion ... reminded me that ..."
        text: "交代动机最体面的起头。不说「我决定写」，说「最近一场讨论提醒了我」——动机是外部来的，不是我拍脑袋。念的时候 A recent discussion 轻读，reminded me 放慢加重。开会解释「我为什么做这个」时，比 I decided to 稳，因为你顺手把讨论上下文也指给听众了。"
      - label: "This is an attempt to start such a document."
        text: "把「我写了」说成「这是一个尝试」，姿态立刻降下来。attempt to 是内核邮件里最高频的谦辞——它不等于「我没把握」，是「我不把它当定稿，欢迎推翻」。念的时候 attempt 重读，后面的 to start 连读带过。投稿前都想说一句这个，能少很多心理压力。"
      - label: "I have tried to keep it relatively short"
        text: "承认局限的第一句式：keep it short 是「我没把所有事讲完」，relatively 又给自己留一格（「相对短，不是绝对短」）。念的时候 tried 和 relatively 各停半拍。翻译成中文语气约等于「我尽量控制篇幅，只挑了最先想到的几条」——读者立刻知道这是范围声明，不是借口。"
      - label: "As the scope is large, I believe ... is a good strategy."
        text: "给后续留空间的标准说法。先承认范围大（As the scope is large），再给方向（as issues arise，「问题冒出来再扩」）。念的时候 scope is large 重读，as issues arise 连读。这句的作用是告诉维护者：我知道没写完，但我打算 incremental 补，不是一次憋大招——内核社区吃这一套。"
      - label: "Part of ... is not specific to ..."
        text: "承认「这部分不专属于这里」的委婉句式。Laurent 用它承认 userspace 要求那节其实通用、不只是复杂相机用。念的时候 Part of 轻读、not specific to 重读。比直接说 This section is in the wrong place 稳——它先承认事实，再引出下一句「但我不确定放哪」。"
      - label: "I wasn't sure what a suitable location could be."
        text: "暴露不确定的教科书说法。wasn't sure + what ... could be，把「我不知道」说成「我当时拿不准」。念的时候 wasn't sure 轻读、suitable location 重读。比 I don't know 多一分「我考虑过」的分量，比 I had no idea 少一分推卸。cover letter 里承认局限的必备句。"
      - label: "I would appreciate if ... could ... :-)"
        text: "全场最佳。请求的最内核写法：I would appreciate if 把请求包装成「如果你做我会感激」，后面跟 without first refactoring 明确说不希望自己被要求先做大改，结尾一个 :-) 把语气拉回轻松。念的时候 appreciate 放慢、without first refactoring 重读、:-) 落一个微笑的语气。学它——下次你想说「别让我顺手重构别的」，这就是模板。"

  - type: divider
    label: "✨ 辅助彩蛋：术语卡——complex camera 是什么"
    kind: section

  - type: highlight
    title: "complex camera（复杂相机）"
    meta: "全称与定义取自本文档补丁正文 <a href=\"https://lore.kernel.org/linux-media/<20261123020052.2990492-1-laurent.pinchart@ideasonboard.com>/\">原文</a>"
    points:
      - label: 定义
        text: "由 sensor（图像传感器）、transmitter（发射器，如 GMSL serializer）、receiver（接收器，如 GMSL deserializer / CSI-2 RX）、处理单元（ISP）与 DMA engine 组合而成、每个组件都需要用户态单独控制的相机。"
      - label: 反例
        text: "所有组件由一个固件统一管、只对外暴露 webcam-like 高层 API 的，不算 complex camera——普通 USB webcam 就是这种。"
      - label: 典型代表
        text: "手机/笔记本里的 MIPI 相机：raw sensor 经 MIPI CSI-2 接 SoC，sensor、CSI-2 receiver、ISP 全部由用户态直接驱动。你做 GMSL + ISP 的项目正在这个范畴里。"
      - label: 为什么单独立规矩
        text: "V4L2 + Media Controller API 很宽，各驱动用自己的方式暴露同一能力，用户态应用适配成本爆炸。这份文档就是给复杂相机的「什么该暴露、什么不该暴露」立约定，对标 DRM 那边的 drm-uapi.rst。"

  - type: divider
    label: "✍️ 今日练习"
    kind: section

  - type: exercise
    text: "场景：你投了一个 GMSL 相机驱动补丁，reviewer 在邮件里说「你顺手把 media-ctl 的文档也更新一下吧」。你想礼貌地推掉——这次只合驱动，文档改造留到下一波。请用今天学的句式写两句口语化的英文：一句承认「这是个更大的事」，一句委婉请求「这次先不动它」。"
    answer: "参考作答（仿写示范，非原文）：Updating media-ctl documentation is a broader cleanup, and I believe addressing it as a follow-up is a good strategy. I would appreciate if this patch could get merged without first refactoring that section :-)  注意三处：先承认范围（broader cleanup）、再给方向（as a follow-up）、最后 I would appreciate if 委婉请求 + :-) 收尾。"
    source: "A recent discussion regarding the tegra-video driver ([1]) reminded me that documentation about what APIs drivers for complex camera should implement is still missing. This is an attempt to start such a document. I have tried to keep it relatively short, and focus on the issues that immediately came to my mind. As the scope is large, I believe extending the documentation as issues arise is a good strategy. Part of the userspace requirements is not specific to complex cameras. The section could be generalized and moved to a different location, but I wasn't sure what a suitable location could be. I would appreciate if this patch could get merged without first refactoring large parts of the V4L2 documentation :-)"
    link: "https://lore.kernel.org/linux-media/<20261123020052.2990492-1-laurent.pinchart@ideasonboard.com>/"

  - type: closing
    tagline: "每日一句：When you want to say \"not this time\", say \"I would appreciate if ... without ...\" and end with a smile."
    source: "仿写示范"
---
