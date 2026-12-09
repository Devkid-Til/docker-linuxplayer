---
title: "术语卡：V4L2_SUBDEV_FL_PM_RUNTIME、MGLRU-FG、objcg map、fdinfo——内核的四本账"
date: "2026-12-09"
desc: "今日重点：术语卡——四张从 12-08/09 上清单真实补丁里拔出来的卡片：subdev 的运行时电源标志位、MGLRU 的频率引导晋升、memcg 的 objcg 归属图、V4L2 的 fdinfo 用量接口。每张配一句可背原文，链接直达具体那一帖。"
column: "english"
focus: "术语卡"
tags: ["术语卡", "地道表达"]
blocks:
  - type: hook
    text: >-
      <strong>今日重点：🗂️ 术语卡</strong>——今天四张卡串一条暗线：<strong>记账</strong>。
      电源引用要记账（<code>V4L2_SUBDEV_FL_PM_RUNTIME</code>），页面热度要记账（<code>MGLRU-FG</code>），
      容器里每个槽属于哪个 cgroup 要记账（<code>objcg map</code>），每个 fd 用了多少资源要记账（<code>fdinfo</code>）。
      四张卡全部取自 12-09 当天解锁的真实补丁，链接直达具体那一帖（不是系列封面）。

  - type: divider
    label: "🗂️ 卡一：V4L2_SUBDEV_FL_PM_RUNTIME —— 一对 get/put 从驱动收进核心"
    kind: primary

  - type: highlight
    title: "V4L2_SUBDEV_FL_PM_RUNTIME · 运行时电源管理标志位"
    meta: >-
      linux-media · [PATCH 2/5] media: v4l2-subdev: Add V4L2_SUBDEV_FL_PM_RUNTIME flag · Hans de Goede (Qualcomm) · 〔12-09 03:34 北京〕
    points:
      - label: "原文 · 定义"
        text: >-
          <em>Set this flag to make the v4l2-core automatically call pm_runtime_resume_and_get() on v4l2_subdev.dev before the first stream is enabled through the enable_streams() op and call pm_runtime_put_autosuspend() after the last stream is disabled.</em>
      - label: "原文 · 动机"
        text: >-
          <em>Most sensor drivers duplicate code to call pm_runtime_resume_and_get() as the first thing in their enable_streams() v4l2-subdev op and call pm_runtime_put[_autosuspend]() as the last thing in their disable_streams() v4l2-subdev op. Add a new V4L2_SUBDEV_FL_PM_RUNTIME flag to make the v4l2-core handle this.</em>
      - label: "拆解"
        text: >-
          <strong>V4L2_SUBDEV_FL_*</strong> 是 subdev 的一组 flags 位（FL = flags）：设上 <code>V4L2_SUBDEV_FL_PM_RUNTIME</code>，
          就由 v4l2-core 在<strong>第一条 stream 使能之前</strong>替你调 <code>pm_runtime_resume_and_get()</code>、
          在<strong>最后一条 stream 关闭之后</strong>调 <code>pm_runtime_put_autosuspend()</code>。
          注意时机是「first / last」而不是每次 stream on/off——多条流并发时，引用计数的配对由核心保证。
          此前这段代码在每个 sensor 驱动里重复一遍，错误路径也各写各的；现在收进核心，传感器驱动只剩自己的业务逻辑。
      - label: "记忆钩子"
        text: >-
          「FL 位 = 让 core 替你管电源」。一对 resume/put 从每个传感器驱动收回 v4l2-core；
          这个系列随后把同一位扩到 VCM（对焦马达）——同一位管两类设备，说明模式是通用的。
      - label: "语境翻译"
        text: >-
          duplicate code 译「重复代码」；runtime PM 译「运行时电源管理」；autosuspend 译「自动挂起」（延迟一段时间无活动才挂起，区别于立即 suspend）；
          <code>pm_runtime_put_autosuspend()</code> 里的 put 是「释放一个电源引用」，不是「放下」；make the v4l2-core handle this 译「交给 v4l2-core 处理」。
    relevance: >-
      GMSL2 / camera 链路里 sensor 的 stream on 电源时序正落在这一层；VCM 也纳入后，整条 camera pipeline 的运行时电源都可以由 core 统一管。
    link: "https://lore.kernel.org/linux-media/<20261208193448.28807-3-johannes.goede@oss.qualcomm.com>/"

  - type: divider
    label: "🗂️ 卡二：MGLRU-FG —— 物理引用有界，逻辑热度分层"
    kind: section

  - type: highlight
    title: "MGLRU-FG · 频率引导的工作集晋升"
    meta: >-
      linux-mm · [PATCH v9 07/19] mm/mglru: frequency guided workingset promotion (MGLRU-FG) · Kairui Song (Tencent) · 〔12-09 04:26 北京〕
    points:
      - label: "原文 · 定义"
        text: >-
          <em>Complement MGLRU's eviction-time tier-PID protection with access-time frequency-guided promotion. Introduce a unified set of helpers based on the referenced (access) count of a folio.</em>
      - label: "原文 · 规则"
        text: >-
          <em>Like LFU, this uses access frequency to distinguish hotter folios, but it still reclaims by generation: the generation and the bounded refs together form a “logical refs” count. Accesses increase refs; refs crossing a threshold trigger promotion, which moves the folio one generation newer and caps its refs at a lower threshold, so a folio in a newer generation with lower refs is hotter than a folio in an older generation with higher refs.</em>
      - label: "拆解"
        text: >-
          MGLRU（multi-gen LRU，多代 LRU）把页面按 generation 分层回收。原设计只在<strong>回收扫描时</strong>（eviction time）用 tier-PID 保护工作集；
          FG（frequency guided，频率引导）补上<strong>访问时</strong>（access time）的主动晋升：每次访问令 folio 的 refs 增加，refs 越过阈值就晋升一代，
          并把 refs <strong>封顶到更低的阈值</strong>。于是物理 refs 保持有界（LRU_REFS_MAX = 7），而「代」编码了更早积累的热度——
          新代低 refs 比旧代高 refs 更热。代老化（gen aging）只需整体降代数、不必逐个 folio 更新计数，所以额外开销几乎为零。
          Like LFU 指它借鉴「最不经常使用」（least frequently used）的频率思路。
      - label: "记忆钩子"
        text: >-
          「热度 = 代号 + refs」：粗粒度看你在哪一代，细粒度看 refs 多高；晋升时 refs 被重置到低阈值、代数加一——
          一次加法换来大得多的热度区分范围。
      - label: "语境翻译"
        text: >-
          promotion 译「晋升」；workingset 译「工作集」（首次出现保留英文并括注）；bounded refs 译「有界引用数」；
          hotter folios 译「更热的 folio」（folio 是内核页帧抽象，保留英文）；at close to no overhead 译「几乎零额外开销」。
    relevance: >-
      folio 的「热不热」决定回收时谁先走；MGLRU-FG 之后热度编码从「tier 号」变成「generation + 有界 refs」，
      读懂这一点才能读懂 MGLRU 回收路径里的取舍。
    link: "https://lore.kernel.org/linux-mm/<20261209-mglru-fg-v9-7-9a20fce0c70d@tencent.com>/"

  - type: paragraph
    text: >-
      封面信把设计定位说得很直白：<em>The new MGLRU-FG's design is kind of a mixture with LFU, it uses unified access frequency to distinguish hotter folios, but it still reclaims by generation.</em>
      动机之一是<strong>可观测性</strong>：MGLRU 此前对 Active 工作集的统计偏低、PSI 读数失真，Kubernetes 这类云平台从它推算 pod 的工作集并据此做驱逐决策，
      用户只好关掉 MGLRU 绕开问题——这成了 MGLRU 大规模部署的主要障碍。FG 把热度编码做细之后，工作集读数也稳了。
      <a href="https://lore.kernel.org/linux-mm/&lt;20261209-mglru-fg-v9-0-9a20fce0c70d@tencent.com&gt;/">🔗 系列封面</a>

  - type: divider
    label: "🗂️ 卡三：objcg map —— 一张容器归属图，替掉每槽一个 ID"
    kind: section

  - type: highlight
    title: "objcg map · 对象 cgroup 归属图"
    meta: >-
      linux-mm · [PATCH RFC 1/9] mm/memcontrol: introduce objcg map · Kairui Song (Tencent) · 〔12-09 03:25 北京〕
    points:
      - label: "原文 · 定义"
        text: >-
          <em>Introduce a compact per-container ownership map (struct objcg_map) for fixed-size slot containers (64-slot XArray nodes and 512-slot swap clusters) to associate each slot with a pinned struct obj_cgroup without packing a private memcg ID into every slot.</em>
      - label: "拆解"
        text: >-
          先拆三个词：<strong>objcg</strong> = struct obj_cgroup，memcg 的<strong>对象级记账句柄</strong>——页面缓存、交换槽这类对象离开了任务上下文，
          也要记清「我属于哪个 memcg」；<strong>per-container</strong> = 归属信息不再内嵌到每个槽，而是每个容器（64 槽的 XArray 节点、512 槽的 swap cluster）挂一张小图；
          <strong>pinned</strong> = 被引用计数钉住的 obj_cgroup 指针，映射期间对象不会被回收。
          旧方案往每个槽里打包一个 16-bit 的私有 memcg ID，ID 空间只有 64K，耗尽后创建新 memcg 直接报 -EBUSY。
      - label: "记忆钩子"
        text: >-
          「一个容器一张图，不是每槽一个 ID」——归属从「每槽内嵌」变成「每容器外挂」，省下的不只是字节：
          整个 16-bit 私有 ID 空间都可以删掉。
      - label: "语境翻译"
        text: >-
          ownership map 译「归属图」（不是「所有权地图」）；slot container 译「槽容器」；swap cluster 译「交换簇」；
          XArray node 保留英文（XArray 节点）；pinned 译「钉住 / 引住」；private memcg ID 译「私有 memcg ID」。
    relevance: >-
      云上按 cgroup 切分的密度一高，64K memcg 就是硬墙；这条 RFC 把墙拆了，还给 swap 元数据和 shadow entry 各瘦了一次身。
      多租户内存记账是云内核的基本功。
    link: "https://lore.kernel.org/linux-mm/<20261209-b4-objcg-map-v1-1-a896dc7ca970@tencent.com>/"

  - type: paragraph
    text: >-
      封面信把这笔账算得很具体：<em>This series introduces a per-container objcg ownership map (objcg_map), killing several birds with one stone.</em>
      常见场景下 swap 元数据从每个槽 10 字节降到约 8.20 字节（512 槽的簇用 96 B，替代原来的 1 KiB 表），swap slab 的 SUnreclaim 降 55.5%；
      上限方面 <em>Verified with 67,000 swap-pinned memcgs, whereas baseline fails with -EBUSY at 65,496.</em>——基线在 65,496 个 memcg 处失败，新方案过了 67,000。
      <a href="https://lore.kernel.org/linux-mm/&lt;20261209-b4-objcg-map-v1-0-a896dc7ca970@tencent.com&gt;/">🔗 系列封面</a>

  - type: divider
    label: "🗂️ 卡四：fdinfo —— 每个 fd 一本用量账"
    kind: section

  - type: highlight
    title: "fdinfo · 文件描述符用量统计接口"
    meta: >-
      linux-media · [PATCH v6 2/6] docs: media: add documentation for V4L2 driver usage metrics · Detlev Casanova (Collabora) 代投 · Christopher Healy (Amazon) 原作 · 〔12-09 04:55 北京〕
    points:
      - label: "原文 · 定义"
        text: >-
          <em>Document the V4L2 fdinfo interface for per-file-descriptor usage metrics exposed by V4L2 drivers via /proc/&lt;pid&gt;/fdinfo/&lt;fd&gt;.</em>
      - label: "原文 · 约定"
        text: >-
          <em>The specification defines “v4l2-” prefixed keys for per-core engine utilization time and operating frequency, following the same conventions as the DRM fdinfo mechanism documented in drm-usage-stats.rst.</em>
      - label: "拆解"
        text: >-
          fdinfo 是内核暴露「这个打开的文件描述符用了多少资源」的标准位置（<code>/proc/&lt;pid&gt;/fdinfo/&lt;fd&gt;</code>）。
          GPU 侧早有 <code>drm-usage-stats.rst</code> 约定的 <code>drm-</code> 前缀键，V4L2 这次照搬同一套：
          标准键用 <code>v4l2-</code> 前缀（必选 <code>v4l2-driver</code>、<code>v4l2-driver-type</code>），驱动私有键用 <code>&lt;driver_name&gt;-</code> 前缀。
          首个 type 段瞄准 stateless 编解码器：<em>With stateless codecs the kernel driver explicitly submits each frame to the hardware and receives a completion interrupt, providing a clean per-job metrics update.</em>
          ——每帧下发、每帧完成中断，天然对齐「每作业记一笔」。计数语义是自 fd 创建起累计、单调递增。
      - label: "记忆钩子"
        text: >-
          「fdinfo = 每 fd 一本用量账」。DRM 立了规矩、V4L2 照着抄——跨子系统复用同一套 proc 接口约定，是内核 ABI 设计的常用手法：
          用户态工具写一次解析，处处能用。
      - label: "语境翻译"
        text: >-
          per-file-descriptor 译「按文件描述符」；usage metrics 译「用量指标」；stateless codec 译「无状态编解码器」（参数逐帧提交、驱动不保留跨帧状态）；
          request API 保留英文；a clean per-job metrics update 意译「每完成一个作业就能干净地记一笔」（clean 指计量边界清晰）；
          monotonically increasing 译「单调递增」。
    relevance: >-
      这个系列随后在 rkvdec、hantro（Rockchip 平台上常见的解码驱动）落地 per-context 指标；
      做视频解码性能分析时，这类 fdinfo 键就是用户态工具的数据源。
    link: "https://lore.kernel.org/linux-media/<20261208-v4l2-add-fdinfo-v6-2-f73e7cd756ba@collabora.com>/"

  - type: divider
    label: "✨ 辅助彩蛋 · 地道表达"
    kind: section

  - type: quote
    text: >-
      This series introduces a per-container objcg ownership map (objcg_map), killing several birds with one stone.

  - type: paragraph
    text: >-
      「一石多鸟」是 cover letter 里的高频开场习语：一个设计同时办成五件事（省内存、抬 64K 上限、给 shadow 省 26 bit、删私有 ID 空间、还更快），
      作者用习语一句收住，再按 1–5 编号列点展开。比 This series does many things 具体得多。
      仿写示范（基于上述真实句式）：<em>This series kills several birds with one stone: it shrinks the swap metadata, lifts the 64K memcg limit, and removes the private ID space.</em>
      <a href="https://lore.kernel.org/linux-mm/&lt;20261209-b4-objcg-map-v1-0-a896dc7ca970@tencent.com&gt;/">🔗 原文</a>

  - type: divider
    label: "✍️ 今日练习"
    kind: section

  - type: exercise
    text: >-
      ① 这个新 flag 把哪段重复代码收进了 v4l2-core？设了 V4L2_SUBDEV_FL_PM_RUNTIME 之后，core 具体在什么时机调 pm_runtime_resume_and_get() 和 pm_runtime_put_autosuspend()？（用 the first thing in … / before the first stream … 作答）
    answer: >-
      参考答案：It replaces the duplicated pattern of calling pm_runtime_resume_and_get() as the first thing in enable_streams() and pm_runtime_put[_autosuspend]() as the last thing in disable_streams(). With the flag set, v4l2-core automatically calls pm_runtime_resume_and_get() on v4l2_subdev.dev before the first stream is enabled, and pm_runtime_put_autosuspend() after the last stream is disabled.
    source: >-
      Most sensor drivers duplicate code to call pm_runtime_resume_and_get() as the first thing in their enable_streams() v4l2-subdev op and call pm_runtime_put[_autosuspend]() as the last thing in their disable_streams() v4l2-subdev op. / Set this flag to make the v4l2-core automatically call pm_runtime_resume_and_get() on v4l2_subdev.dev before the first stream is enabled through the enable_streams() op and call pm_runtime_put_autosuspend() after the last stream is disabled.
    link: "https://lore.kernel.org/linux-media/<20261208193448.28807-3-johannes.goede@oss.qualcomm.com>/"

  - type: exercise
    text: >-
      ② 「像 LFU，但按 generation 回收」：generation 和 bounded refs 合起来构成什么？一次 promotion 对 folio 的「代」和「refs」各做了什么？
    answer: >-
      参考答案：The generation and the bounded refs together form a “logical refs” count. Promotion moves the folio one generation newer and caps its refs at a lower threshold — so a folio in a newer generation with lower refs is hotter than a folio in an older generation with higher refs.
    source: >-
      Like LFU, this uses access frequency to distinguish hotter folios, but it still reclaims by generation: the generation and the bounded refs together form a “logical refs” count. / Accesses increase refs; refs crossing a threshold trigger promotion, which moves the folio one generation newer and caps its refs at a lower threshold, so a folio in a newer generation with lower refs is hotter than a folio in an older generation with higher refs.
    link: "https://lore.kernel.org/linux-mm/<20261209-mglru-fg-v9-7-9a20fce0c70d@tencent.com>/"

  - type: exercise
    text: >-
      ③ objcg map 用「每容器一张归属图」替代了什么做法？（用 without packing a private memcg ID into every slot 作答）它覆盖的两种固定大小容器各有多少槽？
    answer: >-
      参考答案：It associates each slot with a pinned struct obj_cgroup without packing a private memcg ID into every slot. The two fixed-size containers are 64-slot XArray nodes and 512-slot swap clusters.
    source: >-
      Introduce a compact per-container ownership map (struct objcg_map) for fixed-size slot containers (64-slot XArray nodes and 512-slot swap clusters) to associate each slot with a pinned struct obj_cgroup without packing a private memcg ID into every slot.
    link: "https://lore.kernel.org/linux-mm/<20261209-b4-objcg-map-v1-1-a896dc7ca970@tencent.com>/"

  - type: exercise
    text: >-
      ④ fdinfo 接口把用量指标暴露在哪个路径下？这个系列为什么先从 stateless codec 做起？计数器的语义是什么？
    answer: >-
      参考答案：The metrics are exposed via /proc/<pid>/fdinfo/<fd> (per-file-descriptor usage metrics). It starts with stateless codecs because the kernel driver explicitly submits each frame to the hardware and receives a completion interrupt, providing a clean per-job metrics update. Counter values are cumulative since the file descriptor was created and monotonically increasing.
    source: >-
      Document the V4L2 fdinfo interface for per-file-descriptor usage metrics exposed by V4L2 drivers via /proc/<pid>/fdinfo/<fd>. / With stateless codecs the kernel driver explicitly submits each frame to the hardware and receives a completion interrupt, providing a clean per-job metrics update. / Counter values are cumulative since the file descriptor was created and monotonically increasing.
    link: "https://lore.kernel.org/linux-media/<20261208-v4l2-add-fdinfo-v6-2-f73e7cd756ba@collabora.com>/"

  - type: closing
    tagline: "Four subsystems, four kinds of bookkeeping — quote the sentence that defines the term."
    source: "素材：lore.kernel.org 12-08/09 窗口（v4l2-subdev PM 2/5 · mglru-fg v9 7/19 与 0/19 · objcg-map RFC 1/9 与 0/9 · v4l2 fdinfo v6 2/6）· 内核英语 · 每日一篇"
---
