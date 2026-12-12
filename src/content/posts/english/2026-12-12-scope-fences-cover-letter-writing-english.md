---
title: "写作：先画边界，再谈评审——dma-buf 封面信的三类边界句"
date: "2026-12-12"
desc: "今日重点：写作——拆 dma-buf v1 封面信的目的句、切分句、否定句：把「这版不做什么」写成评审能直接回答的句子，附仿写练习。"
column: "english"
focus: "写作"
tags: ["写作", "地道表达"]
blocks:
  - type: hook
    text: >-
      <strong>今日重点：✍️ 写作</strong>——今天读的不是补丁正文，是一封封面信：
      Alistair Popple 的 dma-buf 17 补丁系列，目标是让 sg_table 能从 dma-buf 里彻底退场。
      这封信最值得学的不是它做了什么，而是<strong>它怎么写「不做什么」</strong>：
      三句话把范围钉死，45 分钟后 Thomas Hellström 的追问正好落在作者画的线上，
      作者再用两段回答把「以后做什么、什么条件下合回去」补齐。

  - type: divider
    label: "✍️ 主课一：目的句——先说这封信求什么"
    kind: primary

  - type: quote
    title: "真实原文 · 开篇两句（前史 + 目的）"
    meta: "linux-media · [PATCH 00/17] dma-buf: Introduce dma_shared_buf and dma_addr_list to replace sg_table · Alistair Popple · 〔12-11 16:32 北京〕"
    link: "https://lore.kernel.org/linux-media/<20261211-dmabuf_shared_buf-v1-0-7bb2331c1de5@nvidia.com>/"
    text: >-
      This series is a continuation and rework of the DMA-buf mapping types series based on feedback from the DMA-buf maintainers.<br><br>
      It aims to allow removing sg_table usage from dma-buf whilst also removing the private interconnect hack in iommufd. This also allows iommufd to map other dma-bufs. The aim of this initial version is to gather further feedback on the design direction.

  - type: paragraph
    text: >-
      第一句先交前史：<code>a continuation and rework</code>——这是上一轮映射类型系列的延续与重做，不是横空出世的提案；<code>based on feedback from the DMA-buf maintainers</code> 把「为什么长这样」归到维护者的反馈上。读者一上来就知道该拿什么标准看它。
      <br><br>
      第二句给诉求：<code>The aim of this initial version is to gather further feedback on the design direction.</code>——本版目的是就<strong>设计方向</strong>收集意见，不是求合入。写作动作在这里：<strong>评审标准由作者第一段设定</strong>。求设计意见的信如果不说清这一点，评委会默认按合入标准逐行挑细节，作者想听的方向性问题反而收不到。
      <br><br>
      词汇：<code>whilst</code> 是英式 <code>while</code>；<code>hack</code> 在这里指 iommufd 里那条绕开通用路径的私有捷径；<code>sg_table</code>（scatter-gather table，分散/聚集页表）是 dma-buf 沿用至今的映射载体，描述缓冲区由哪些物理页拼成；<code>iommufd</code> 是 IOMMU 的用户态接口子系统。
      <a href="https://lore.kernel.org/linux-media/&lt;20261211-dmabuf_shared_buf-v1-0-7bb2331c1de5@nvidia.com&gt;/">🔗 原文</a>

  - type: divider
    label: "✍️ 主课二：切分句——Instead of A and B, focus on A（B 以后再说）"
    kind: section

  - type: quote
    title: "真实原文 · 切分句（第三段）"
    meta: "linux-media · 同封面信 · Alistair Popple · 〔12-11 16:32 北京〕"
    link: "https://lore.kernel.org/linux-media/<20261211-dmabuf_shared_buf-v1-0-7bb2331c1de5@nvidia.com>/"
    text: >-
      It is a simplification of the dma mapping types series [1]. Instead of trying to solve both the data-type and buffer placement problem in a single series it focusses on the data-types and the usage model for those. Buffer placement can be dealt with at a later time.

  - type: paragraph
    text: >-
      三句话，三个动作：<code>It is a simplification of the dma mapping types series [1].</code> 给血统——从哪个系列简化而来；<code>Instead of trying to solve both X and Y in a single series it focusses on X.</code> 切范围——一个系列只答一道题；<code>Y can be dealt with at a later time.</code> 给承诺——另一道题不丢，只是排到后面。
      <br><br>
      句式模板（仿写示范）：<code>Instead of trying to solve both &lt;A&gt; and &lt;B&gt; in a single series it focusses on &lt;A&gt;. &lt;B&gt; can be dealt with at a later time.</code>
      注意 <code>can be dealt with</code> 的分寸：被动加情态，说的是「可以以后再处理」，没有把「以后一定由我做完」写死。<code>focusses</code> 是英式拼写，美式写作 <code>focuses</code>。
      <a href="https://lore.kernel.org/linux-media/&lt;20261211-dmabuf_shared_buf-v1-0-7bb2331c1de5@nvidia.com&gt;/">🔗 原文</a>

  - type: quote
    title: "真实原文 · 同日另一封封面信的范围句（rkvdec v3）"
    meta: "linux-media · [PATCH v3 0/6] media: rkvdec: Enable multi-core support · Detlev Casanova · 〔12-11 22:26 北京〕"
    link: "https://lore.kernel.org/linux-media/<20261211-rkvdec-multicore-v3-0-4046795546a1@collabora.com>/"
    text: >-
      Instead of exposing 2 v4l2 devices to userspace, the driver will only expose one and handle the 2 cores transparently.

  - type: paragraph
    text: >-
      同一天、同一个列表，<code>Instead of</code> 还能用来切<strong>方案选型</strong>：不做「向用户态暴露两个 v4l2 设备」的方案，选「只暴露一个设备、由内核透明管理两颗解码核」。用户态接口不变，复杂度留在内核——一句话交代完，评审也就不会追着要「两个设备节点的接口语义」。
      <br><br>
      同一封封面信的后文还有一句 <code>To avoid complex scheduling, only different streams can use cores at the same time.</code>——「目的 + 限制」：先给理由（避免复杂调度），再给限制（只有不同码流能并行）。限制带上理由，才不会被读成偷懒。背景：RK3588 的 rkvdec 有两颗相同的解码核；同一码流有参考帧依赖，只能单核解码，所以并行只发生在不同码流之间。
      <a href="https://lore.kernel.org/linux-media/&lt;20261211-rkvdec-multicore-v3-0-4046795546a1@collabora.com&gt;/">🔗 原文</a>

  - type: divider
    label: "✍️ 主课三：否定句——每个 doesn't 后面跟「谁的要求」或「instead 加了什么」"
    kind: section

  - type: quote
    title: "真实原文 · 边界段（两个 doesn't）"
    meta: "linux-media · 同封面信 · Alistair Popple · 〔12-11 16:32 北京〕"
    link: "https://lore.kernel.org/linux-media/<20261211-dmabuf_shared_buf-v1-0-7bb2331c1de5@nvidia.com>/"
    text: >-
      This series deals with isolating importer and exporter data-types from each other. It also doesn't change the overall flow of DMA-buf - exporters still create the mappings on behalf of importers and do the unmap which was a requirement from Christian König and Dave Airlie. It also doesn't add any kind of middle-layer, instead adding a low-level API in the form of dma-shared-buf which exporters can call to create mappings and unmap.

  - type: paragraph
    text: >-
      顺序是先肯定句立主轴（<code>This series deals with isolating importer and exporter data-types</code>），再两条否定句划线。<strong>先做什么、再不做什么</strong>，读者才不会把「不做」误读成「没想好」。
      <br><br>
      第一个 <code>doesn't</code>：不改 dma-buf 的整体流程。后半句 <code>which was a requirement from Christian König and Dave Airlie</code> 把约束归到两位维护者——这不是作者的偏好，而是既有共识。写作效果：评审不会在这里重开战场。
      <br><br>
      第二个 <code>doesn't</code>：不加中间层。紧跟着 <code>instead adding a low-level API ...</code>——否定之后立刻给替代方案，读者知道你要的形状。
      <br><br>
      句式模板（仿写示范）：<code>It also doesn't change &lt;X&gt;, which was a requirement from &lt;维护者&gt;. It also doesn't add &lt;Y&gt;, instead adding &lt;Z&gt;.</code>
      背景：<code>importer</code> / <code>exporter</code> 是 dma-buf 的两端——导出方创建并映射缓冲区（如 DRM 驱动），导入方把缓冲区映射给自家设备使用（如 VFIO、RDMA）。
      <a href="https://lore.kernel.org/linux-media/&lt;20261211-dmabuf_shared_buf-v1-0-7bb2331c1de5@nvidia.com&gt;/">🔗 原文</a>

  - type: divider
    label: "✍️ 主课四：边界句的回报——评审按你画的线提问"
    kind: section

  - type: quote
    title: "真实原文 · 45 分钟后的追问（Thomas Hellström）"
    meta: "linux-media · Re: [PATCH 00/17] dma-buf… · Thomas Hellström · 〔12-11 17:17 北京〕"
    link: "https://lore.kernel.org/linux-media/<429082c4b6a5f340439c77b864eb01df518cec56.camel@linux.intel.com>/"
    text: >-
      Does this mean that any interconnect negotiation and re-negotiation is intended to bolted on top of this if implemented? That is, included in "Buffer placement" in the above sentence?

  - type: paragraph
    text: >-
      封面信发出 45 分钟后，评审的追问就到了。问题的落点不是泛泛的架构质疑，而是作者自己划的线：<code>interconnect negotiation and re-negotiation</code>（互连上的协商与再协商）算不算上一段说的 <code>Buffer placement</code>？<strong>好边界句的回报，是让第一轮评审就问出可回答的问题</strong>。
      <br><br>
      问法本身也值得学：先 <code>Does this mean that ...?</code>（是不是这个意思），再 <code>That is, included in ...?</code>（换句话说，归在某某里面吗）——<strong>换一种说法确认同一件事</strong>。内核邮件里这种复述式确认很常见，比只抛一个开放式问题更容易得到明确回答。
      <br><br>
      原文把 <code>intended to be bolted on</code> 写成了 <code>intended to bolted on</code>（原文如此，动词形式掉了 be），意思不变：是否打算把互连协商外挂在这套接口之上。<code>Buffer placement</code> 指缓冲区放在哪类内存、走哪条互连的选择与协商。
      <a href="https://lore.kernel.org/linux-media/&lt;429082c4b6a5f340439c77b864eb01df518cec56.camel@linux.intel.com&gt;/">🔗 原文</a>

  - type: quote
    title: "真实原文 · 作者的回答（近两小时后）"
    meta: "dri-devel · Re: [PATCH 00/17] dma-buf… · Alistair Popple · 〔12-11 19:14 北京〕"
    link: "https://lore.kernel.org/dri-devel/<axvYkrDfjZNDE5pl@nvdebian.thelocal>/"
    text: >-
      Right. We haven't really managed to get to any sort of consensus on most of the issues around mapping types. So I want to start building that consensus and I think that's easier if the scope is limited.<br><br>
      I do intend to do the interconnect negotiation/re-negotiation though, and I wouldn't be opposed to re-integrating it into a single series if we can at least start to get some agreement on what an acceptable implementation of mapping types looks like.

  - type: paragraph
    text: >-
      回答分三层：承认分歧（<code>haven't really managed to get to any sort of consensus</code>）→ 说策略（<code>start building that consensus ... easier if the scope is limited</code>）→ 给承诺（<code>I do intend to do ... though</code>；<code>wouldn't be opposed to re-integrating it into a single series if ...</code>）。
      <br><br>
      写作价值：边界不是把问题丢出去，而是在回答里补上「以后会做」和「什么条件下能合回一个系列」。<code>I do intend to</code> 的 do 是强调，意思是「我确实打算做」；<code>wouldn't be opposed to X if Y</code> 是委婉的「可以，前提是 Y」。
      <br><br>
      这三层也是给整个线程的信号：分歧没有消失，只是被切成了可以逐步达成共识的小块。<strong>先把范围限住，再谈共识，最后才谈合并</strong>——这就是封面信三类边界句想换来的讨论顺序。
      <a href="https://lore.kernel.org/dri-devel/&lt;axvYkrDfjZNDE5pl@nvdebian.thelocal&gt;/">🔗 原文</a>

  - type: divider
    label: "✨ 辅助彩蛋：地道表达 · bolted on"
    kind: section

  - type: paragraph
    text: >-
      <code>bolt</code> 本义是螺栓，<code>bolt on</code> 就是「用螺栓拧上去」，引申为<strong>外挂式地附加</strong>；写成 <code>bolted-on</code> 作形容词时，常带「非原生、事后补上去」的意味。Thomas 原句里问的就是：互连协商是长在主设计里，还是事后外挂上去？
      <br><br>
      配套句式：<code>Right.</code> 开场表示「对，你理解得没错」——Alistair 用 Right. 起句，先确认对方理解，再展开；<code>That is, ...?</code> 用来换句话确认。两个都是评审对话里的高频小件。

  - type: divider
    label: "✍️ 今日练习"
    kind: primary

  - type: exercise
    text: >-
      仿写题（场景为虚构，句型全部来自今天的真实原文）：

      你维护一个 V4L2 采集驱动，有一组 20 补丁的 RFC 同时解决两件事：① 把 buffer 管理从驱动私有链表换成 vb2 框架；② 引入多平面（multiplanar）格式支持。评审反馈「两件事混在一起看不清」，你决定拆成两个系列，先发第①部分。

      请写三样东西：① 一句目的句，说明本版只求设计方向意见；② 一组切分句，用 Instead of trying to solve both ... 与 can be dealt with at a later time 拆范围；③ 一句否定边界，用 doesn't change ... which was a requirement from ... 与 doesn't add ... instead adding ... 说明你刻意不碰的部分（维护者可虚构）。
    answer: >-
      参考答案（以下为仿写示范，不是原文）：

      ① The aim of this initial version is to gather further feedback on the design direction, not to request a merge.

      要点：the aim ... is to ... 直接声明目的；补一句 not to request a merge 把「不求合入」说透（今日原文只写前半句，后半句是仿写补充）。

      ② It is a simplification of the earlier RFC. Instead of trying to solve both the vb2 buffer management and multiplanar format support in a single series it focusses on the vb2 conversion. Multiplanar support can be dealt with at a later time.

      要点：先给血统（simplification of the earlier RFC）；Instead of trying to solve both A and B in a single series it focusses on A；B can be dealt with at a later time。三个动作一步不少。

      ③ It also doesn't change the existing format negotiation path, which was a requirement from the V4L2 maintainers. It also doesn't add any new private buffer type, instead adding a thin vb2 wrapper.

      要点：每个 doesn't 后面都有交代——前者把约束归到维护者要求，后者用 instead adding 给出替代方案。

      对照原文：目的句给「求什么」，切分句给「这版答哪道题、另一道何时处理」，否定句给「边界 + 归因 + 替代」。边界越具体，评审越容易问出可回答的问题。
    source: >-
      This series is a continuation and rework of the DMA-buf mapping types series based on feedback from the DMA-buf maintainers. / The aim of this initial version is to gather further feedback on the design direction. / It is a simplification of the dma mapping types series [1]. Instead of trying to solve both the data-type and buffer placement problem in a single series it focusses on the data-types and the usage model for those. Buffer placement can be dealt with at a later time. / This series deals with isolating importer and exporter data-types from each other. It also doesn't change the overall flow of DMA-buf - exporters still create the mappings on behalf of importers and do the unmap which was a requirement from Christian König and Dave Airlie. It also doesn't add any kind of middle-layer, instead adding a low-level API in the form of dma-shared-buf which exporters can call to create mappings and unmap.
    link: "https://lore.kernel.org/linux-media/<20261211-dmabuf_shared_buf-v1-0-7bb2331c1de5@nvidia.com>/"

  - type: closing
    tagline: "Draw the boundary first — reviewers will ask sharper questions inside it."
    source: "素材：lore.kernel.org linux-media / dri-devel 12-11 窗口（[PATCH 00/17] dma-buf 封面信、Thomas Hellström 追问与 Alistair Popple 回答；[PATCH v3 0/6] rkvdec 封面信）· 内核英语 · 每日一篇"
---
