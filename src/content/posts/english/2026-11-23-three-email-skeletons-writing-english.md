---
title: "写作：三种内核邮件的骨架——两段式 cover letter、章节式 RFC、维护者回执"
date: "2026-11-23"
desc: "今日重点：写作——拆三封刚到 lore 的真实邮件：Qiliang 的 udmabuf 封面信用「用例 + 量化痛点 / 分帖动词 + 量化收益」两段式讲完 3 帖系列；Jarkko 的 userland v7 用六个大写章节撑起 26 帖 RFC；Danilo 的「Applied, thanks!」演示维护者回执的标准五要素。"
column: "english"
focus: "写作"
tags: ["写作", "地道表达"]
blocks:
  - type: hook
    text: >-
      <strong>今日重点：✍️ 写作</strong>——内核邮件不是自由作文，是按场景选骨架。今天拆三封
      真实邮件，对应三种写作任务：<strong>udmabuf 封面信</strong>（3 帖小系列，两段讲完）、
      <strong>userland v7 RFC</strong>（26 帖大改造，六个章节撑起）、<strong>Danilo 的
      「Applied, thanks!」回执</strong>（维护者接收邮件，五要素一个不少）。三种骨架都能直接套用。

  - type: divider
    label: "✍️ 主菜一：小系列封面信——两段式"
    kind: primary

  - type: quote
    title: "真实原文 · cover letter 正文（完整两段，无删节）"
    meta: "linux-media · [PATCH 0/3] udmabuf: speed up mmap() of huge page backed buffers · Qiliang Yuan · 〔11-22 15:37 北京〕"
    link: "https://lore.kernel.org/linux-media/<20261122-feat-udmabuf-huge-pfnmap-v1-0-dcba888940c2@linux.dev>/"
    text: >-
      QEMU and crosvm export virtio-gpu blob resources from guest memory as
      udmabufs, which the host renderer and display mmap(). The guest memory is
      often backed by 2 MiB huge pages, yet udmabuf maps it 4 KiB at a time:
      mapping and touching a 4 GiB buffer inserts a million PTEs and takes over
      200 ms.

      Patch 1 has mmap() of a dma-buf align large mappings to PMD boundaries,
      which any exporter mapping contiguous memory with PMDs needs, such as the
      proposed VFIO dma-buf mmap() [1]. Patch 2 maps the huge page backed
      ranges of a udmabuf with PMDs, which cuts the time to map and touch it
      by 87-90% for hugetlb and shmem THP backed buffers and leaves 4 KiB
      backed ones as they are. Patch 3 adds selftests.

  - type: paragraph
    text: >-
      两段各有职责。<strong>第一段 = 用例 + 量化痛点</strong>：前两句摆用例——QEMU/crosvm
      把 guest 内存导出为 udmabuf 给 host renderer 用；第三句一个 <code>yet</code> 转折
      指出<strong>现状与理想不匹配</strong>：guest 内存常是 2 MiB 大页，udmabuf 却按 4 KiB
      逐页映射。收尾用具体数字定锚：<code>inserts a million PTEs and takes over 200 ms</code>——
      不说「太慢」，而说「一百万个 PTE、超过 200ms」。<strong>量化是这段的灵魂</strong>：
      评审一看数字就知道值不值得做，不需要再回信问「到底多慢」。

  - type: paragraph
    text: >-
      <strong>第二段 = 分帖动词 + 量化收益</strong>。<code>Patch 1 has …</code> /
      <code>Patch 2 maps …</code> / <code>Patch 3 adds …</code>——每帖一个动词（has / maps / adds），
      分工一眼看清。然后给收益数字 <code>cuts the time … by 87-90%</code>，并主动圈定
      适用范围 <code>for hugetlb and shmem THP backed buffers</code> 与不受影响者
      <code>leaves 4 KiB backed ones as they are</code>。<strong>先把边界说清楚，评审
      就不用追问</strong>——这一句省掉的是一整轮邮件往返。

  - type: divider
    label: "✍️ 主菜二：大型 RFC——章节化"
    kind: primary

  - type: quote
    title: "真实原文 · OVERVIEW 章节（完整三段 + 三点列表）"
    meta: "linux-mm · [RFC PATCH v7 00/26] userland: Userland containers · Jarkko Sakkinen · 〔11-23 03:35 北京〕"
    link: "https://lore.kernel.org/linux-mm/<20261122193539.3334213-1-jarkko@kernel.org>/"
    text: |-
      OVERVIEW
      ========

      A userland is an anonymous-inode control object with separate build and
      live phases that binds together:

      1. A full set of detached namespaces owned by a fresh user namespace,
         with optional build-phase opt-in sharing (USERLAND_SHARE_NSFD).
      2. A dedicated PID namespace for spawning processes into, signaling
         members, and polling or waiting on PID 1 exit.
      3. An initially empty mount namespace (CLONE_EMPTY_MNTNS) populated
         directly in its target user namespace before going live, without
         inheriting host mounts or cloning staged trees, while still allowing
         new mounts to be attached at runtime.

      Work on this feature started in 2025 after reviewing David Howells'
      container object patch set [1], whose underlying mechanics made sense to
      me as a continuation of earlier container object efforts [2]. The
      lifecycle follows a staircase initialization model similar to the Intel
      SGX driver, without an embryonic task state or a parallel namespace
      syscall API, pairing a compact policy-agnostic implementation with an
      allow-list security model (with LSM hooks) and runtime mount hotplug.

      While the patch set is manually written, the original motivation came
      from isolating LLM agents. Running untrusted agent workloads made it
      clear that OCI runtimes need to minimize their live configuration
      surface.

  - type: paragraph
    text: >-
      26 帖大 RFC 用<strong>纯文本章节骨架</strong>撑住——整封信的章节链是
      <code>OVERVIEW</code> / <code>IMPLEMENTATION</code> / <code>SYSCALLS</code> /
      <code>HOTPLUG</code> / <code>CHANGES</code> / <code>VERSIONS</code>，大写标题加下划线
      就是视觉锚点，评审扫一眼能直接跳到自己关心的部分。OVERVIEW 内部三步走：
      <strong>先一句定义</strong>——<code>A userland is an anonymous-inode control object
      with separate build and live phases</code>，一句话给类型（anonymous-inode 控制对象）、
      给关键属性（build/live 两相）；<strong>再用 1/2/3 列绑定的资源</strong>；
      <strong>最后讲「来源 + 动机」</strong>——RFC 才需要这两步，小系列直接进 IMPLEMENTATION。

  - type: paragraph
    text: >-
      动机段是 RFC 特有的写法，值得逐句学。<code>Work on this feature started in 2025 after
      reviewing David Howells' container object patch set [1], whose underlying mechanics made
      sense to me as a continuation of earlier container object efforts [2].</code>——先承认
      站在前人肩膀上，用 <code>[1] / [2]</code> 编号引文（文末附 lore 链接）。<code>While the
      patch set is manually written, the original motivation came from isolating LLM agents.</code>——
      <code>While</code> 让步从句先拆掉一个潜在质疑（「这不是 AI 生成的」），主句再抛真正的
      动机。<strong>先拆质疑、再讲动机</strong>——在 AI 生成补丁泛滥的当下，这一句澄清价值千金。

  - type: divider
    label: "✍️ 主菜三：维护者回执——五要素"
    kind: primary

  - type: quote
    title: "真实原文 · 维护者接收回执（完整无删节）"
    meta: "dri-devel · Re: [PATCH v4 0/9] Add __must_init and require explicit kobj_type::release · Danilo Krummrich · 〔11-23 06:02 北京〕"
    link: "https://lore.kernel.org/dri-devel/<DN22U90WCTGB.1REAOP1PQUMIQ@kernel.org>/"
    text: |-
      Applied, thanks!

        Branch: driver-core-testing
        Tree:   git://git.kernel.org/pub/scm/linux/kernel/git/driver-core/driver-core.git

      [1/9] Compiler Attributes: Add __must_init macro
            commit: b8a53320a885
      [2/9] powerpc/secvar: Add missing kobject release callback to secvar_ktype
            commit: 4d5d4dd2a2e2
      [3/9] sh: sq: Add missing kobject release callback to ktype_percpu_entry
            commit: d19384f2f3c7
      [4/9] cpufreq: governor: Initialize kobj_type release callback statically
            commit: 009365942c15
      [5/9] dlm: Wait for kobject release before freeing dlm_ls
            commit: 48ae948f4285
      [6/9] xen/sys-hypervisor: Add release callback to hyp_sysfs_kobj_type
            commit: ecaf88d385c1
      [7/9] ubifs: sysfs: Use kset_create_and_add() for ubifs_kset
            commit: 25d952902dee
      [8/9] drm/amdkfd: Free queue in procfs_queue_type kobject release callback
            commit: 6d4ff4a020cf
      [9/9] kobject: Require explicit initialization of struct kobj_type::release
            commit: 45eeed1f8094

      The patches will appear in the next linux-next integration (typically within 24
      hours on weekdays).

      The patches are in the driver-core-testing branch and will be promoted to
      driver-core-next after validation.

      I've now picked this up; I will keep this series in driver-core-testing for a
      few more days before moving it to driver-core-next. Please let me know if there
      are any concerns with the series, particularly the comments in patch 9.

  - type: paragraph
    text: >-
      维护者回执是内核里最公式化的文体，五要素一个不能少。<strong>① 开场两字</strong>
      <code>Applied, thanks!</code>——干脆，不客套。<strong>② Branch + Tree</strong>：告诉
      投稿者代码落在哪个分支、从哪个仓库能拉到。<strong>③ 逐帖 commit 列表</strong>：
      <code>[N/M] 标题 + commit 短哈希</code>——投稿者一眼对得上自己发的版本、确认没漏帖。
      <strong>④ 时间预期</strong>：<code>will appear in the next linux-next integration
      (typically within 24 hours on weekdays)</code>——说清楚什么时候能在 linux-next 看到。
      <strong>⑤ 后续计划 + 异议窗口</strong>：<code>I will keep this series in driver-core-testing
      for a few more days before moving it to driver-core-next.</code> 接 <code>Please let me
      know if there are any concerns with the series, particularly the comments in patch 9.</code>
      ——给升级路径，同时把反馈引导到<strong>具体位置</strong>（patch 9 的注释），而不是泛泛的
      「有问题告诉我」。

  - type: divider
    label: "✨ 辅助彩蛋（地道表达）"
    kind: section

  - type: highlight
    title: "地道表达 · 「请审阅」如何落到实处"
    meta: "dri-devel · 同维护者回执"
    link: "https://lore.kernel.org/dri-devel/<DN22U90WCTGB.1REAOP1PQUMIQ@kernel.org>/"
    points:
      - label: "原句"
        text: "<code>Please let me know if there are any concerns with the series, particularly the comments in patch 9.</code>"
      - label: "中文"
        text: "对整个系列有任何顾虑请告知，尤其是 patch 9 里的注释。"
      - label: "用法"
        text: "<code>Please let me know if there are any concerns</code> 是维护者邀请反馈的标准开头；真正的功夫在后半句——<code>particularly + 具体位置</code> 把开放性引导到具体点上，既表达欢迎反馈，又避免收到一堆无关意见。"
      - label: "可复用句式"
        text: "下次发 patch 系列时，结尾用 <code>particularly + 你最不确定的点</code>：<code>particularly the locking in patch 3</code> / <code>particularly the UAPI choice in patch 1</code>。比泛泛的 <code>any feedback welcome</code> 有效得多——你告诉评审在哪用力，他们就更愿意用力。"
    relevance: "和你相关：每个人写补丁都有自己拿不准的地方。把它写进结尾的 particularly 从句里，既邀请反馈又把讨论引到最需要输入的位置。"

  - type: divider
    label: "✍️ 今日练习"
    kind: section

  - type: exercise
    text: "写作练习（英文作答）：假设你刚完成一个 sensor 驱动修复——GC5565 的自动曝光（AE）在场景突变时要 800 ms 才收敛，用户看到的是一段短暂过曝。你改了三帖把它降到 180 ms：① 把曝光表按档位拆开、只重算活动档；② VTS/HTS 从目标帧率推导、不再每帧重读寄存器；③ 加 kselftest 用 V4L2 测试框架合成场景突变。请用 udmabuf 的「用例 + 量化痛点 / 分帖动词 + 量化收益 + 边界」两段式写一段 cover letter 开头。"
    answer: "参考示例：The GC5565 sensor driver recomputes the full exposure table on every frame, so a sudden scene change takes over 800 ms to converge and the user sees a brief over-exposed flash. Patch 1 splits the exposure table into per-band entries so only the active band is recomputed. Patch 2 derives VTS/HTS from the target framerate instead of re-reading them per frame, which cuts the AE convergence time by ~78% (800 ms → 180 ms) on the GC5565 and leaves the gain path as it is. Patch 3 adds a kselftest that drives a synthetic scene change through the V4L2 test framework."
    source: |-
      QEMU and crosvm export virtio-gpu blob resources from guest memory as
      udmabufs, which the host renderer and display mmap(). The guest memory is
      often backed by 2 MiB huge pages, yet udmabuf maps it 4 KiB at a time:
      mapping and touching a 4 GiB buffer inserts a million PTEs and takes over
      200 ms.

      Patch 1 has mmap() of a dma-buf align large mappings to PMD boundaries,
      which any exporter mapping contiguous memory with PMDs needs, such as the
      proposed VFIO dma-buf mmap() [1]. Patch 2 maps the huge page backed
      ranges of a udmabuf with PMDs, which cuts the time to map and touch it
      by 87-90% for hugetlb and shmem THP backed buffers and leaves 4 KiB
      backed ones as they are. Patch 3 adds selftests.
    link: "https://lore.kernel.org/linux-media/<20261122-feat-udmabuf-huge-pfnmap-v1-0-dcba888940c2@linux.dev>/"

  - type: closing
    tagline: "Three skeletons for three jobs: pitch with numbers, structure with sections, ack with five moves."
    source: "素材：lore.kernel.org linux-media / linux-mm / dri-devel · udmabuf huge page 封面信（Qiliang Yuan，〔11-22 15:37 北京〕）+ userland v7 RFC 封面信 OVERVIEW 章节（Jarkko Sakkinen，〔11-23 03:35 北京〕）+ __must_init Applied 回执（Danilo Krummrich，〔11-23 06:02 北京〕），均经 lore git 协议逐字提取 · 内核英语 · 每日一篇"
---
