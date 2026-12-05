---
title: "阅读：开机 logo 怎么活到桌面——精读一封 RK3588 VOP2 IOMMU RFC"
date: "2026-12-05"
desc: "今日重点：阅读——精读 rockchip VOP2 保显 RFC：现象句的冒号展开、测试矩阵的控制变量、逐条回应评审的公式、主动划边界与 AI 披露。"
column: "english"
focus: "阅读"
tags: ["阅读", "标题解析"]
blocks:
  - type: hook
    text: >-
      <strong>今日重点：📖 阅读</strong>——今天精读一封只有一屏长的 RFC。故事很具体：
      ROCK 5B+（RK3588）上，固件点亮的那块屏，内核接管时要过两道 IOMMU 关卡，
      VOP 的 MMU 每关都报错，屏幕自然保不住。作者用三颗补丁把 bootloader 的 framebuffer
      在 IOMMU 里保住，顺手把「内核工程报告」的写法示范了一遍：
      <strong>现象一句话、证据一张表、回应逐条编号、边界主动划出</strong>。

  - type: divider
    label: "📖 深读一：开篇两段——现象一句话，系列一张地图"
    kind: primary

  - type: quote
    title: "真实原文 · 开篇：现象 + 三个补丁的分工（连续两段）"
    meta: "dri-devel · [RFC PATCH 0/3] rockchip: keep the bootloader framebuffer mapped behind the VOP IOMMU · Francesco Saverio Pavone · 〔12-04 16:01 北京〕"
    link: "https://lore.kernel.org/dri-devel/<cover.1796334467.git.pavone.lawyer@gmail.com>/"
    text: >-
      On a ROCK 5B+ (RK3588) started from EDK2 the firmware leaves one VOP2 window
      scanning out of its framebuffer, and the VOP MMU faults on it: first when the
      default DMA domain is installed with an empty page table and, with the fbdev
      client on, again when the VOP is moved to the private domain of the DRM driver.
      <br><br>
      Patch 1 makes rockchip-iommu report the reserved regions from the devicetree,
      so the core maps them 1:1 in the default domain. Patch 2 lets a VOP2 node
      carry memory-region. Patch 3 gives the same regions a 1:1 mapping in the DRM
      domain and keeps them out of the drm_mm.

  - type: paragraph
    text: >-
      开篇这一段是<strong>现象陈述的样板</strong>。主干只有两个分句：<code>the firmware leaves one
      VOP2 window scanning out of its framebuffer</code>——固件留下一个 VOP2 窗口，持续从它的
      framebuffer 扫描输出（VOP2 是 Rockchip 第二代显示控制器；scanning out 即 <strong>scanout，
      扫描输出</strong>：显示控制器不断读 framebuffer 送屏，不是「扫描出来」）；
      <code>and the VOP MMU faults on it</code>——VOP 的 MMU（显示控制器挂的那颗 IOMMU）就对它
      报错（fault 在这里是<strong>触发缺页/违例</strong>，不是「失败」）。谁在干什么、哪里出错，
      一句话立住。

  - type: paragraph
    text: >-
      冒号之后是总—分：<code>first when ... again when ...</code> 给出同一个错误的两个触发时机——
      先是默认 DMA 域装上、页表还是空的；打开 fbdev 客户端后，VOP 被切到 DRM 驱动的私有域时
      再报一次。读内核邮件遇到冒号别跳过，后面通常是作者认为最精确的展开；<code>EDK2</code>
      是 UEFI 固件的开源参考实现，这个定语交代了板子经 UEFI 引导，屏是固件先点亮的。

      紧接着三句话是整个系列的<strong>地图</strong>，句式统一为
      <code>Patch N + 动词 + 对象 + 结果</code>：Patch 1 让 rockchip-iommu 把设备树里的
      reserved regions（保留内存区）上报给核心，核心便在默认域里给它们建 <code>1:1</code> 映射
      （恒等映射：IOVA 与物理地址相同，IOMMU 对这段地址等于放行）；Patch 2 允许 VOP2 节点携带
      <code>memory-region</code> 属性（引用一块保留内存）；Patch 3 在 DRM 的私有域里也给同一批
      区域建恒等映射，并且 <code>keeps them out of the drm_mm</code>——不把它们交给 drm_mm
      （DRM 的地址区间分配器）管理，否则这段地址可能被分配给别人。先读懂这张地图，后面每颗
      补丁的细节都有挂靠处。
      <a href="https://lore.kernel.org/dri-devel/&lt;cover.1796334467.git.pavone.lawyer@gmail.com&gt;/">🔗 原文</a>

  - type: divider
    label: "📖 深读二：证据段——矩阵表先找控制变量"
    kind: section

  - type: code
    lang: "text"
    text: |-
      Boots with rk_iommu errors in the log:

                                    fbdev client off   fbdev client on
        v7.4-rc5                    3 of 3             2 of 2
        series, no node             2 of 2             2 of 2
        series, node                0 of 4             0 of 4

  - type: quote
    title: "真实原文 · 测试结果怎么读（说明段）"
    meta: "dri-devel · 同封面信测试节 · Francesco Saverio Pavone · 〔12-04 16:01 北京〕"
    link: "https://lore.kernel.org/dri-devel/<cover.1796334467.git.pavone.lawyer@gmail.com>/"
    text: >-
      The two "series" rows are the same kernel image with a different DTB. With the
      client off the errors are the two "Enable stall request timed out" lines at
      0.2 s. With the client on the same two lines come back when the compositor
      starts, in all four boots, and there are one to three page faults on the
      firmware buffer (0xe6810000 and up), at 0.4 s and in two of the four boots
      again at that point. With the node, the VOP group lists the region
      0xe6810000-0xe761ffff as direct in reserved_regions and the log has no
      rk_iommu line at all.

  - type: paragraph
    text: >-
      先读轴，再读格子。<code>Boots with rk_iommu errors in the log:</code> 是统计口径——
      「日志里出现 rk_iommu 报错的启动次数」。行是三种配置：基线 <code>v7.4-rc5</code>、
      带系列但没加节点（<code>series, no node</code>）、带系列且加节点（<code>series, node</code>）；
      列是 fbdev 客户端开、关；单元格 <code>N of M</code> = M 次启动里 N 次见到报错。三行读下来
      就是一条推理链：基线每次都错；只带系列、不加节点，仍然每次都错——<strong>说明补丁本身
      不治病</strong>；同一颗内核加一个设备树节点，两个配置各 4 次启动、<strong>全部零报错</strong>。

  - type: paragraph
    text: >-
      最关键的是紧接着这句<strong>控制变量声明</strong>：<code>The two "series" rows are the same
      kernel image with a different DTB.</code>——两行的内核镜像是同一个，只有设备树不同。
      没有这句，读者无从判断差异来自代码还是配置；有了它，两行的差异就<strong>只能归因于
      那个节点</strong>。再看时间精度：<code>at 0.2 s</code>、<code>when the compositor
      starts</code>、<code>in two of the four boots again at that point</code>——报现象精确到
      「哪一秒、哪个阶段、四次里几次复现」。末句给出<strong>两类证据</strong>：正向——VOP 的
      IOMMU 组在 <code>reserved_regions</code> 里把 <code>0xe6810000-0xe761ffff</code> 列为
      direct，配置里看得见；反向——日志里一条 rk_iommu 都没有，问题消失。「配置可见 +
      日志干净」，这是内核里报「修好了」的标准双证。
      <a href="https://lore.kernel.org/dri-devel/&lt;cover.1796334467.git.pavone.lawyer@gmail.com&gt;/">🔗 原文</a>

  - type: paragraph
    text: >-
      最后补一条人眼证据：<code>I watched one boot with the series, the node and the client
      on: the TV shows the firmware logo, then the kernel console, then the desktop, and
      never loses the signal.</code>——「我盯着一次启动看：电视上先是固件 logo，然后是内核
      控制台，再是桌面，信号一次没断。」两个 <code>then</code> 串起三样东西——logo、
      控制台、桌面，顺序清清爽爽。机器证据之外补一条人眼证据，读完你就知道这个补丁
      到底在修什么体验。

  - type: divider
    label: "📖 深读三：回应与边界——「我改了」和「我没改」分开说"
    kind: section

  - type: quote
    title: "真实原文 · 逐条回应评审（两小条完整）"
    meta: "dri-devel · 同封面信回应节 · Francesco Saverio Pavone · 〔12-04 16:01 北京〕"
    link: "https://lore.kernel.org/dri-devel/<cover.1796334467.git.pavone.lawyer@gmail.com>/"
    text: >-
      Robin, on the points you raised in [2]:<br><br>
      - rk_iommu_probe() does not touch the hardware. For the default domain the page
      table is first loaded from the runtime resume, when the VOP resumes through the
      device link, and by then the core has already created the direct mappings.
      rk_iommu_enable() still does a force reset first, with the window running;
      I have not changed that.<br><br>
      - The switch to the DRM domain is different: it happens with the VOP active, so
      rk_iommu_attach_device() turns paging off, resets and loads the new table.
      Patch 3 has the region mapped in that table before the attach. The logs above
      show no fault across it, but the reset with a live window is still there.

  - type: paragraph
    text: >-
      回应的开场是万能公式：<strong>名字 + <code>on the points you raised in [2]</code></strong>——
      「Robin，就你在 [2] 里提的那几点：」，逐条编号回应，[2] 指引用列表里那条讨论。每条回答
      的骨架都是三段：先给<strong>事实</strong>（<code>does not touch the hardware</code>——
      probe 阶段不碰硬件；<code>The switch to the DRM domain is different</code>——切 DRM 域
      是另一回事）；再给<strong>时序</strong>（页表第一次在 runtime resume 时加载，此时 VOP 经
      device link 恢复，而核心早已把 direct 映射建好）；最后<strong>主动亮出没改的部分</strong>
      （<code>I have not changed that</code>——这里我没动；<code>the reset with a live window
      is still there</code>——带活窗口复位的问题依然在）。<code>with the window running</code> /
      <code>with a live window</code> 是同一个意思：显示窗口正在扫描出图（屏幕亮着）时做
      IOMMU 复位，本就是有风险的操作。把「我改了什么」和「我没改什么」分开写，是对评审的
      诚实，也是把决策信息摆上桌。
      <a href="https://lore.kernel.org/dri-devel/&lt;cover.1796334467.git.pavone.lawyer@gmail.com&gt;/">🔗 原文</a>

  - type: quote
    title: "真实原文 · 主动划边界（三条完整）"
    meta: "dri-devel · 同封面信边界节 · Francesco Saverio Pavone · 〔12-04 16:01 北京〕"
    link: "https://lore.kernel.org/dri-devel/<cover.1796334467.git.pavone.lawyer@gmail.com>/"
    text: >-
      What this does not cover, and where I would like your opinion:<br><br>
      - Patch 1 uses of_iommu_get_resv_regions() directly, not
      iommu_dma_get_resv_regions(), so that patch 3 can read the regions on 32-bit
      ARM, where IOMMU_DMA is not there. On 32-bit ARM the core maps nothing (the
      default domain is the identity domain) and the ARM DMA mapping installed for
      the VOP is empty, so until the DRM attach nothing is mapped there.
      Compile-tested only on 32-bit ARM.<br><br>
      - The region is reported as direct, so the core keeps it as a required direct
      mapping for the life of the device. Is that acceptable for a buffer that is
      only needed until the first frame?<br><br>
      - Nothing in mainline writes the node. The address depends on the mode the
      firmware picked, so the firmware has to add it, the way the exynos7870 boards
      describe theirs for the decon.

  - type: paragraph
    text: >-
      边界段的标题本身就是一句话术：<code>What this does not cover, and where I would like
      your opinion:</code>——「这版不覆盖什么，以及哪些地方想听你的意见」。对评审来说，
      这一节往往比测试结果更值得先读。第一条是<strong>诚实的测试范围</strong>：
      <code>Compile-tested only on 32-bit ARM.</code>——<code>only</code> 的位置限定得死死的：
      <strong>只编译过</strong>，没在 32 位 ARM 硬件上跑过。前两句还给了原因链：32 位 ARM 上
      默认域是恒等域（identity domain），核心不建映射，给 VOP 装的那份 ARM DMA 映射也是空的，
      所以在 DRM attach 之前，那块区域根本没有映射。编译能过、行为没验证，两句话分得清清楚楚。

  - type: paragraph
    text: >-
      第二条是<strong>把设计取舍抛回评审</strong>：区域被报成 direct，核心就会把「设备持有期内
      始终保留这个 direct 映射」当成硬性要求，可这块 buffer 只用得到第一帧——<code>Is that
      acceptable for a buffer that is only needed until the first frame?</code>（对一个只用到
      第一帧的 buffer，这样要求能接受吗？）。第三条是<strong>反直觉事实</strong>：<code>Nothing
      in mainline writes the node.</code>——主线没有任何代码会写这个节点；地址取决于固件挑的
      模式，所以必须由固件自己添加（<code>the way the exynos7870 boards describe theirs for
      the decon</code>，就像 exynos7870 的板子给 decon 写的那样）。

  - type: paragraph
    text: >-
      信末还有一句值得单读的披露：<code>The patches were written with Claude (Anthropic). I ran
      the boots above on my board and checked the logs.</code>（补丁由 Claude 协助编写；
      上面的启动测试是我在自己板子上跑的，日志也查过。）两句话把责任分开：<strong>代码是谁
      写的</strong>，和<strong>谁验证了什么</strong>。读披露句，重点不在「用了什么工具」，
      而在后半句的验证承诺。
      <a href="https://lore.kernel.org/dri-devel/&lt;cover.1796334467.git.pavone.lawyer@gmail.com&gt;/">🔗 原文</a>

  - type: divider
    label: "✨ 辅助彩蛋：标题解析——keep X mapped behind Y"
    kind: primary

  - type: paragraph
    text: >-
      标题本身就是一堂语法课：<code>[RFC PATCH 0/3] rockchip: keep the bootloader framebuffer
      mapped behind the VOP IOMMU</code>。<code>[RFC PATCH 0/3]</code>：RFC = Request For
      Comments——先求设计意见、不求出货；<code>0/3</code> 是系列封面信（第 0 封，系列共 3 封）；
      <code>rockchip:</code> 是子系统/平台前缀。核心是 <code>keep the bootloader framebuffer
      mapped</code>：<strong>keep + 宾语 + 过去分词</strong>，keep 是状态动词，<code>mapped</code>
      是宾语保持的状态——「让 bootloader 的 framebuffer 保持在已映射状态」。若写成 <code>map
      the bootloader framebuffer</code>，就变成「映射一次」的动作，丢掉「接管之后持续保持」的
      意思。末尾 <code>behind the VOP IOMMU</code>：<code>behind</code> 是内核里描述「设备挂在
      IOMMU 后面、地址要经它转换」的惯用介词——<code>mapped behind the VOP IOMMU</code> 即
      「在 VOP 的 IOMMU 管辖之下依然保有映射」。读标题的顺序：先抓动词 keep，再读状态补语
      mapped，最后读介词短语 behind…——「在整个 IOMMU 接管的前提下，保住什么」，一句话读完。

  - type: divider
    label: "✍️ 今日练习"
    kind: primary

  - type: exercise
    text: >-
      以下四题全部取自这封 cover letter（链接直达那一封）：

      ① 表格行 series, no node、fbdev client 开着，几次启动里几次报错？紧接着的 The two
      "series" rows are the same kernel image with a different DTB. 为什么必须出现在测试报告里？

      ② With the node, the VOP group lists the region 0xe6810000-0xe761ffff as direct in
      reserved_regions and the log has no rk_iommu line at all.——这句话给出两类什么证据？

      ③ 翻译并说明排除了什么：On 32-bit ARM the core maps nothing (the default domain is the
      identity domain) and the ARM DMA mapping installed for the VOP is empty, so until the
      DRM attach nothing is mapped there. Compile-tested only on 32-bit ARM.

      ④ rk_iommu_enable() still does a force reset first, with the window running; I have not
      changed that.——with the window running 什么意思？作者为什么主动交代「没改这里」？
    answer: >-
      参考答案：① 2 of 2——两次启动两次都有报错。控制变量句声明两行用的是同一个内核镜像，
      唯一差别是设备树（DTB）；所以两行结果的差异只能归因于那个节点，而不是代码。没有这句，
      读者无法判断「有节点就修好」是内核改动的功劳还是配置的功劳。② 两类：正向的配置证据——
      VOP 的 IOMMU 组在 reserved_regions 里把该区域列为 direct，说明映射确实建起来了；
      反向的日志证据——整份日志里没有一行 rk_iommu 报错，说明问题确实消失了。配置可见 +
      日志干净，双证齐全。③ 「在 32 位 ARM 上，核心什么都不映射（默认域就是恒等域），给 VOP
      装的那份 ARM DMA 映射也是空的，所以在 DRM attach 之前那里没有任何映射。32 位 ARM 上
      只做过编译测试。」Compile-tested only 排除了「在 32 位 ARM 真实硬件上跑过」——only
      限定的是测试类型：编译过了，启动和运行没验证过。④ with the window running = 显示窗口
      还在扫描出图（屏幕亮着）的时候做复位，这是有风险的操作。作者改好了映射，但明确声明这个
      风险点没有动——把「已修」和「未消除」分开交代，让评审知道系列的边界在哪里。
    source: >-
      Boots with rk_iommu errors in the log: / v7.4-rc5 3 of 3 2 of 2 / series, no node 2 of 2
      2 of 2 / series, node 0 of 4 0 of 4 / The two "series" rows are the same kernel image
      with a different DTB. / With the node, the VOP group lists the region
      0xe6810000-0xe761ffff as direct in reserved_regions and the log has no rk_iommu line at
      all. / On 32-bit ARM the core maps nothing (the default domain is the identity domain)
      and the ARM DMA mapping installed for the VOP is empty, so until the DRM attach nothing
      is mapped there. Compile-tested only on 32-bit ARM. / rk_iommu_enable() still does a
      force reset first, with the window running; I have not changed that.
    link: "https://lore.kernel.org/dri-devel/<cover.1796334467.git.pavone.lawyer@gmail.com>/"

  - type: closing
    tagline: "Read the table for its control variable, and the caveats for what was never run."
    source: "素材：lore.kernel.org dri-devel 12-04 窗口（[RFC PATCH 0/3] rockchip: keep the bootloader framebuffer mapped behind the VOP IOMMU · cover letter）· 内核英语 · 每日一篇"
---
