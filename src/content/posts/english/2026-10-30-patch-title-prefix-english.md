---
title: "标题解析：冒号前那段地址——前缀写到哪一级，等于声明动了多大一片"
date: "2026-10-30"
desc: "今日重点：标题解析——同一条系列里，media: i2c: cvs: 与 media: i2c: 差一级；drm/msm 一条系列三种深度；一个 SoC 系列散成九个前缀。前缀不是格式，是影响范围声明。"
column: "english"
focus: "标题解析"
tags: ["标题解析", "地道表达"]
blocks:
  - type: hook
    text: >-
      <strong>今日重点：🔍 标题解析</strong>——前面几期拆过动词、限定语、方括号元信息；今天只盯冒号前那一截：<strong>前缀</strong>。
      它像地址：最左一栏是树，往右每加一级，范围缩一圈。
      今天四组真实补丁指向同一件事：<strong>前缀写到哪一级，取决于你动了谁的地</strong>——
      同一条系列里，改 1 个文件的补丁写到驱动名，改 25 个文件的补丁停在类别层；
      一个 SoC 支持系列，前缀散落在九个 binding 子系统里。

  - type: divider
    label: "📖 今日标题（真实清单，逐字引用）"
    kind: primary
  - type: quote
    text: >-
      [PATCH 0/5] media: use designated initializers for acpi_device_id

      [PATCH 3/5] media: i2c: cvs: Use named initializers for acpi_device_id

      [PATCH 4/5] media: i2c: Use named initializers for acpi_device_id

      [PATCH 5/5] media: pci: intel: Use named initializers for acpi_device_id
  - type: quote
    text: >-
      [PATCH v3 00/16] drm/msm/a8xx: GPU state capture support

      [PATCH v3 01/16] drm/msm: Import adreno_snapshot.h

      [PATCH v3 02/16] drm/msm/a8xx: Export aperture helpers

      [PATCH v3 08/16] drm/msm/adreno: Fix PROTECT span length
  - type: quote
    text: >-
      [PATCH v6 1/2] media: dt-bindings: imx908: Add Sony IMX908 sensor

      [PATCH v7 02/11] dt-bindings: iommu: qcom,iommu: Add MSM8952 IOMMU to SMMUv2 compatibles

      [PATCH v7 07/11] dt-bindings: display: msm: dsi-controller-main: Add MSM8952 compatible

      [PATCH v7 09/11] arm64: dts: qcom: Add initial support for MSM8952
  - type: paragraph
    text: >-
      出处：均取自 2026-10-29 投递到 linux-media / dri-devel 的真实邮件（本地雷达 2026-10-30 抓取）。
      <strong>每条引用都给了该邮件本身的链接</strong>，点开就是标题和正文所在的那一封。

  - type: divider
    label: "🔍 前缀的三种深度"
    kind: section
  - type: toc
    items:
      - label: "① 相邻两条差一级：动一个驱动 vs 动二十五个"
        text: >-
          先看 acpi_device_id 这条 5 补丁的清理系列。封面列出的五条标题，前缀一眼能看出分工：
          <code>media: cec: seco:</code>、<code>media: i2c: ccs:</code>、<code>media: i2c: cvs:</code>、
          <code>media: i2c:</code>、<code>media: pci: intel:</code>。
          <a href="https://lore.kernel.org/linux-media/&lt;20261029-acpi-media-v1-0-eb50f0a34e36@thegoodpenguin.co.uk&gt;/">封面原文</a>
          为什么第 3 条带 <b>cvs</b>、第 4 条不带？答案写在各自的 diffstat 里：<br><br>
          3/5 只改 <code>drivers/media/i2c/cvs/core.c</code>，合计「1 file changed, 4 insertions(+), 4 deletions(-)」——
          一个驱动，前缀写到驱动名。
          <a href="https://lore.kernel.org/linux-media/&lt;20261029-acpi-media-v1-3-eb50f0a34e36@thegoodpenguin.co.uk&gt;/">原文</a><br>
          4/5 改 25 个文件，从 <code>gc0310.c</code> 到 <code>t4ka3.c</code>，横跨二十多个 i2c 驱动，
          「25 files changed, 51 insertions(+), 51 deletions(-)」——没有哪个驱动名能覆盖全部改动，
          前缀只能停在类别层 <code>i2c</code>。
          <a href="https://lore.kernel.org/linux-media/&lt;20261029-acpi-media-v1-4-eb50f0a34e36@thegoodpenguin.co.uk&gt;/">原文</a><br>
          5/5 只改 <code>drivers/media/pci/intel/ipu-bridge.c</code>，前缀停在目录 <code>media: pci: intel:</code>，
          没写文件名——目录已经是最小公共范围。
          <a href="https://lore.kernel.org/linux-media/&lt;20261029-acpi-media-v1-5-eb50f0a34e36@thegoodpenguin.co.uk&gt;/">原文</a><br><br>
          读法：<b>前缀到哪一级，等于你要求哪一级的人来看</b>。写到驱动名，是告诉那位驱动维护者「这是你的私事」；
          停在 <code>i2c</code>，是告诉整个 i2c 类别「这是公共改动」。写深一级是越界，写浅一级会被当成别人的事。
      - label: "② 一条系列三种深度：前缀标归属，不照抄目录"
        text: >-
          drm/msm 的 GPU state capture 系列 16 条，前缀分三档：<code>drm/msm:</code> 2 条、
          <code>drm/msm/adreno:</code> 3 条、<code>drm/msm/a8xx:</code> 11 条（含封面）。三条典型：<br><br>
          <code>drm/msm: Import adreno_snapshot.h</code> 改的是 <code>adreno/adreno_snapshot.h</code>，321 行新头文件；
          文件明明在 adreno/ 目录下，前缀却停在 <code>drm/msm:</code>。正文给了理由：
          「Based on kgsl_snapshot.h from downstream KMD. We'll be re-using some of this for gen8 devcoredump.」——
          这份头文件服务整个 adreno 层和后续 gen8 的 devcoredump，不属于某一代 GPU。
          <a href="https://lore.kernel.org/dri-devel/&lt;20261029201730.151754-2-robin.clark@oss.qualcomm.com&gt;/">原文</a><br>
          <code>drm/msm/a8xx: Export aperture helpers</code> 改的是 <code>adreno/a6xx_gpu.h</code> 和
          <code>adreno/a8xx_gpu.c</code>，其中一个是 a6xx 的头文件，前缀却写 a8xx。正文：
          「We'll need these from gen8 gpu state snapshot code as well.」——需求来自 a8xx，归属就是 a8xx。
          <a href="https://lore.kernel.org/dri-devel/&lt;20261029201730.151754-3-robin.clark@oss.qualcomm.com&gt;/">原文</a><br>
          <code>drm/msm/adreno: Fix PROTECT span length</code> 只改 <code>adreno/a6xx_gpu.h</code>，前缀写 adreno——
          这是 Adreno 公共层的缺陷，不是 a8xx 专属。
          <a href="https://lore.kernel.org/dri-devel/&lt;20261029201730.151754-9-robin.clark@oss.qualcomm.com&gt;/">原文</a><br><br>
          结论：<b>目录是文件放在哪，前缀是改动属于谁</b>。两者一致是常态；不一致时以前缀为准，由正文解释为什么。
      - label: "③ 同一件事两套写法：binding 补丁放前缀哪一头"
        text: >-
          同样是只改设备树 binding 的补丁，今天两个树的写法不同：<br><br>
          linux-media：<code>media: dt-bindings: imx908: Add Sony IMX908 sensor</code>——子系统 media 在前，
          dt-bindings 在中间；文件是 <code>Documentation/devicetree/bindings/media/i2c/sony,imx908.yaml</code>。
          <a href="https://lore.kernel.org/linux-media/&lt;20261029050002.3880-2-lachlan.michael@sony.com&gt;/">原文</a><br>
          DRM/MSM：<code>dt-bindings: display: msm: dsi-controller-main: Add MSM8952 compatible</code>——
          dt-bindings 直接放最左，display 是子系统层。
          <a href="https://lore.kernel.org/dri-devel/&lt;20261030-msm8952-initial-support-v7-7-ad748ace375d@mainlining.org&gt;/">原文</a><br><br>
          没有全局标准，只有各树的惯例。判断方法很机械：<code>git log --oneline -- &lt;该文件&gt;</code>，
          看同目录最近合入的提交怎么写，照抄。自己发明前缀，等于让维护者先花一轮邮件纠正格式。
      - label: "④ 一个系列散到九个前缀：前缀跟文件走，不跟产品走"
        text: >-
          MSM8952 v7 是 11 补丁的 SoC 支持系列：9 条 dt-bindings 分别落在 nvmem、iommu、watchdog、sram、
          mailbox、clock、display、remoteproc、input 九个子系统，另外 2 条是 <code>arm64: dts: qcom:</code>。<br><br>
          <code>dt-bindings: nvmem: Add compatible for MSM8952</code> 改的是
          <code>bindings/nvmem/qcom,qfprom.yaml</code>，加 1 行。
          <a href="https://lore.kernel.org/dri-devel/&lt;20261030-msm8952-initial-support-v7-1-ad748ace375d@mainlining.org&gt;/">原文</a><br>
          <code>dt-bindings: iommu: qcom,iommu: Add MSM8952 IOMMU to SMMUv2 compatibles</code> 改的是
          <code>bindings/iommu/qcom,iommu.yaml</code>，同样 1 行。
          <a href="https://lore.kernel.org/dri-devel/&lt;20261030-msm8952-initial-support-v7-2-ad748ace375d@mainlining.org&gt;/">原文</a><br>
          <code>arm64: dts: qcom: Add initial support for MSM8952</code> 则归 arm64 设备树。
          <a href="https://lore.kernel.org/dri-devel/&lt;20261030-msm8952-initial-support-v7-9-ad748ace375d@mainlining.org&gt;/">原文</a><br><br>
          同一个产品，九块责任田。前缀不统一不是错误——<b>统一的是产品，分散的是所有权</b>。
          每条补丁由不同子系统的维护者接走，所以每条都按那块田的惯例起名。
          <a href="https://lore.kernel.org/dri-devel/&lt;20261030-msm8952-initial-support-v7-0-ad748ace375d@mainlining.org&gt;/">系列封面</a>
      - label: "⑤ 拿到一个标题，三步读出前缀"
        text: >-
          1. <b>找第一个冒号，左边是树</b>：<code>media</code>、<code>drm/msm</code>、<code>dt-bindings</code>、
          <code>net</code>、<code>arm64</code>。它决定谁评审、进哪棵树。<br>
          2. <b>往右逐级缩范围</b>：<code>media → i2c → cvs</code>；<code>drm/msm → a8xx</code>；
          <code>dt-bindings → display → msm → dsi-controller-main</code>。层级越深，承诺的改动面越小。<br>
          3. <b>斜杠和冒号都是分隔符</b>，别把 <code>drm/msm/a8xx:</code> 当目录硬读——同一棵树里两种写法可以混用，
          DRM 习惯斜杠，media 习惯冒号。<br><br>
          写的时候反过来：先确认所有被改文件的公共范围，再决定停在哪一级；拿不准就抄同目录最近提交的前缀。
          一整个系列允许不同深度——今天两个系列都这么干。

  - type: divider
    label: "✨ 辅助彩蛋：拆系列的理由，一句话说清"
  - type: highlight
    title: "That way the task can be fragmented into manageable and independent chunks of work and makes this effort easier to review."
    meta: "真实句子，来自 acpi_device_id 系列的封面信"
    points:
      - label: "拆解"
        text: >-
          <b>That way</b> 承接上文的拆分方案；<b>be fragmented into</b> 是被切成……；
          <b>manageable and independent</b> 两个形容词分工明确——manageable 管规模（每块小到能审），
          independent 管依赖（块与块可独立推进）；<b>makes this effort easier to review</b> 落点是评审成本，
          不是作者的方便。
      - label: "语境翻译"
        text: >-
          这样一来，整件事就能切成若干规模可控、可独立推进的块，评审起来也更容易。
      - label: "怎么用"
        text: >-
          在封面信里解释「为什么把一大批改动拆成多个补丁」时，这句话同时回答了「拆成什么样」和「对谁有好处」。
          比 This series is split into many patches 多两层信息：拆的标准（manageable / independent）和收益（easier to review）。
    relevance: "拆系列时给维护者一个可判断的理由：不是我想拆，是拆完你能更快审。"
    link: "https://lore.kernel.org/linux-media/<20261029-acpi-media-v1-0-eb50f0a34e36@thegoodpenguin.co.uk>/"

  - type: divider
    label: "✍️ 今日练习"
    kind: section
  - type: exercise
    text: >-
      两条真实标题，只差一个前缀层级：<br>
      <code>[PATCH 3/5] media: i2c: cvs: Use named initializers for acpi_device_id</code><br>
      <code>[PATCH 4/5] media: i2c: Use named initializers for acpi_device_id</code><br><br>
      已知：3/5 只改 <code>drivers/media/i2c/cvs/core.c</code>（1 file changed）；
      4/5 改 25 个 i2c 驱动文件（25 files changed）。<br>
      ① 4/5 为什么不写成 <code>media: i2c: &lt;某个驱动&gt;:</code>？
      ② 如果 4/5 硬写一个驱动名，会误导什么？
      ③ 你要发一条只改 <code>drivers/media/i2c/imx283.c</code> 的补丁，前缀怎么写，依据是什么？
    answer: >-
      ① 4/5 的改动不属于任何一个驱动：25 个文件横跨 gc0310 到 t4ka3 二十多个驱动，
      没有任何一个驱动名能覆盖全部改动，最小能覆盖全部改动的责任单位是类别层 i2c，所以前缀停在 media: i2c:。<br>
      ② 写一个驱动名，等于把公共改动说成单个驱动的私事：另外二十多个驱动的维护者不会注意到，
      i2c 类别的评审也不会按公共改动的标准看它；对那个被点名的驱动维护者则是越权。<br>
      ③ 写 media: i2c: imx283: &lt;祈使句&gt;。依据两条：被改文件全在 drivers/media/i2c/imx283.c，
      最小责任单位是 imx283 这个驱动；前缀形态照抄同目录最近合入提交的写法，不自创。
    source: >-
      Pawel Zalewski (5):
            media: cec: seco: Use named initializers for acpi_device_id
            media: i2c: ccs: Unify list terminator for acpi_device_id
            media: i2c: cvs: Use named initializers for acpi_device_id
            media: i2c: Use named initializers for acpi_device_id
            media: pci: intel: Use named initializers for acpi_device_id
    link: "https://lore.kernel.org/linux-media/<20261029-acpi-media-v1-0-eb50f0a34e36@thegoodpenguin.co.uk>/"
  - type: closing
    tagline: "每日一句：Read the prefix as an address — it tells you whose code you are touching, and how far the change reaches."
    source: "仿写示范"
---
