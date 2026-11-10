---
title: "写作：一封 6 行 diff 的 cover letter，凭什么一次过——Ilpo 的三段式论证拆解"
date: "2026-11-10"
desc: "今日重点：写作——精读 Ilpo Järvinen 删掉 PCIe BAR resize 后冗余 resource assignment 的 cover letter。6 行代码删除，却用三段话把「为什么能删」「万一不能删怎么办」「谁拿走哪部分」全说清，Bjorn 一句「all applied」收下。学会这个三段式，你写的每一封 cover letter 都会更硬。"
column: "english"
focus: "写作"
tags: ["写作", "地道表达"]
blocks:
  - type: hook
    text: >-
      <strong>今日重点：✍️ 写作</strong>——内核里最难写的一种 cover letter，不是「加新功能」，而是「删旧代码」。
      加功能只要证明「它有用」，删代码要同时证明「它没用」<strong>和</strong>「删了不会出事」。
      Intel 的 Ilpo Järvinen 这封 <strong>[PATCH 0/3] PCI: remove redundant resource assignments
      done after BAR resize</strong> 是教科书：三段话、45 个单词的正文，把这两个证明一次做完，
      维护者 Bjorn Helgaas 回复一句「All applied to pci/resource for v7.5, thank you!」直接收下。

  - type: divider
    label: "✍️ 写作：三段式论证逐段拆解"
    kind: primary

  - type: paragraph
    text: >-
      <strong>第一段：事实陈述，不带判断。</strong>原文：<em>「The BAR resize rework removed the resource
      assignment call that followed the BAR resize in amdgpu. The xe and i915 drivers and the PCI sysfs
      resize interface still make the same call.」</em>两句对仗：前一句说 <strong>amdgpu 已经删了</strong>，
      后一句说 <strong>xe / i915 / sysfs 还在做同样的事</strong>。注意作者没有说「这三个地方写错了」，
      只用了中性的「still make the same call」——把「该不该删」的判断留给读者，自己只摆事实。
      这是技术写作里的<strong>低成本开局</strong>：先建立共识，再推进论证。

  - type: paragraph
    text: >-
      <strong>第二段：论点 + 可证伪边界。</strong>原文：<em>「The current BAR resize code should properly
      assign all resources and handle fallback gracefully so a driver-side call to assign resource right
      after BAR resize is just duplicate work (no-op). If that isn't the case somewhere, the fix belongs
      either the BAR resize code or the code that left the resource unassigned (e.g. a hotplug race or
      whatever left an resource unassigned prior to resize).」</em>前一句给论点：<strong>driver 侧的调用
      是 no-op</strong>。后一句是这封信最妙的地方——作者主动承认「<strong>如果</strong>某处不成立」，
      并且立刻指出「那也说明 bug 在别处（BAR resize 代码本身，或之前漏分配的那段），不在这封信删掉的
      这行」。这叫<strong>可证伪的论证</strong>（falsifiable argument）：不是「相信我」，而是「如果我错，
      错在哪里、由谁负责」都提前讲清楚。维护者看到这一句，review 的兜底成本就被作者主动接了。

  - type: paragraph
    text: >-
      <strong>第三段：后勤安排，一句话。</strong>原文：<em>「If drm wants to take their patches out of
      these, it's fine with me (either drm+pci or through pci tree only works for me).」</em>跨子系统的
      patch 永远有一个隐形问题——「这封走哪棵树？」作者不等问题被问出来，先一句话把两条路径（drm+pci
      分别合，或整体走 pci 树）都摆出来，并明确表态「我都行」。这是<strong>给维护者减负</strong>的写法：
      你替他把选项和取舍都想好了，他只要回一个「pci only」就完事。

  - type: paragraph
    text: >-
      <strong>三段式总结成一张卡</strong>：① 事实（无判断）→ ② 论点 + 可证伪边界 → ③ 后勤安排。
      整个正文 45 个英文单词，对应 6 行代码删除。<strong>密度</strong>才是这封 cover letter 真正厉害
      的地方——没有一句客套、没有一句背景科普、没有一句「请大家多指教」。每个句子都在为「让维护者
      少花一分钟」服务。

  - type: divider
    label: "✨ 辅助彩蛋：维护者怎么回"
    kind: primary

  - type: paragraph
    text: >-
      Bjorn Helgaas 的回复只有一句：<em>「All applied to pci/resource for v7.5, thank you!」</em>
      三个信息一个不漏——<strong>收了</strong>（All applied）、<strong>收在哪</strong>（pci/resource 分支）、
      <strong>目标是哪个版本</strong>（v7.5）。这是 maintainer 侧的标准「收下确认」写法，你下次收到
      这种一句话回复，就知道背后意味着 patch 已经进入维护者队列、等下个 merge window。

  - type: divider
    label: "✍️ 今日练习"
    kind: primary

  - type: exercise
    text: >-
      假设你发现：某个子系统里的 driver 都在 probe 末尾手动调用一次 <code>pm_runtime_put()</code>，
      但核心层其实已经在 <code>really_probe()</code> 返回路径上做过对应的 put，driver 侧是重复的。
      请用<strong>三段式</strong>给一封想象中的「[PATCH 0/N] &lt;subsys&gt;: remove redundant
      pm_runtime_put after probe」cover letter 写正文——三段各 1-2 句英文，分别对应
      ① 事实、② 论点+可证伪边界、③ 后勤安排。
    answer: >-
      参考范文（仿写示范，非真实邮件）：<br><br>
      ① <em>「The probe path in &lt;subsys&gt; core already drops the runtime PM reference on the
      success and failure paths of really_probe(). Most drivers still call pm_runtime_put() at the
      end of their own probe().」</em><br>
      ② <em>「The core-side put makes the driver-side call a no-op (the usage count simply drops to
      zero one line earlier). If a code path exists where the core does not put the reference, the
      bug belongs to really_probe(), not to the per-driver cleanup this series removes.」</em><br>
      ③ <em>「Happy to split this per-subsystem if any maintainer prefers to take their own piece;
      otherwise the whole series can go through the &lt;subsys&gt; tree.」</em><br><br>
      评分要点：① 只摆事实不带判断词（wrong / broken / bad 之类）；② 给出「如果我错，错在哪」
      的指向；③ 主动给出路由选项，不让维护者猜。
    source: >-
      The BAR resize rework removed the resource assignment call that followed the BAR resize in
      amdgpu. The xe and i915 drivers and the PCI sysfs resize interface still make the same call.<br><br>
      The current BAR resize code should properly assign all resources and handle fallback gracefully
      so a driver-side call to assign resource right after BAR resize is just duplicate work (no-op).
      If that isn't the case somewhere, the fix belongs either the BAR resize code or the code that
      left the resource unassigned (e.g. a hotplug race or whatever left an resource unassigned prior
      to resize).<br><br>
      If drm wants to take their patches out of these, it's fine with me (either drm+pci or through
      pci tree only works for me).
    link: https://lore.kernel.org/dri-devel/<20261109131011.1815-1-ilpo.jarvinen@linux.intel.com>/

  - type: closing
    tagline: "删代码的 cover letter：先证它没用，再证删了不出事。"
    source: "素材：linux-pci · Ilpo Järvinen · 2026-11-09"
---
