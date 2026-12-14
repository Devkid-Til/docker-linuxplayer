---
title: "标题解析：前置、堆叠、后置——修饰语怎么把从句压进内核标题"
date: "2026-12-14"
desc: "今日重点：标题解析——七条真实标题（12-07～14 雷达），看修饰语的三层压缩：连字符前置把从句变形容词、名词堆叠让中心词殿后、介词短语后置补范围；附标题压缩练习。"
column: "english"
focus: "标题解析"
tags: ["标题解析", "地道表达"]
blocks:
  - type: hook
    text: >-
      <strong>今日重点：🔤 标题解析</strong>——方括号、scope、动词、从句尾巴、符号都拆过了，今天拆<b>修饰语的位置</b>。
      内核标题很少写完整从句，它把「什么样的」「哪一块的」「用来做什么的」压进名词短语，靠三层压缩：
      <b>前置</b>（<code>IPv6-only</code>）、<b>堆叠</b>（<code>Vmemmap optimization documentation updates</code>）、<b>后置</b>（<code>... for the MediaTek MT6983</code>）。
      今天七条真实标题来自 12-07～14 的雷达，外加一条彩蛋；读完你会多问一句：这个限定，该放前面还是后面？

  - type: divider
    label: "🔤 主课一：前置——连字符把从句压成形容词"
    kind: primary

  - type: quote
    title: "① 前置 · IPv6-only"
    meta: "netdev · [PATCH net-next v5 00/16] · Fernando Fernandez Mancera · 〔12-13 22:25 北京〕"
    link: "https://lore.kernel.org/netdev/<20261213142444.4623-1-fmancera@suse.de>/"
    text: >-
      [PATCH net-next v5 00/16] Allow compiling an IPv6-only kernel network stack

  - type: paragraph
    text: >-
      <code>IPv6-only</code> 展开是一整句从句：<code>a kernel network stack that supports IPv6 only</code>。
      连字符把「只支持 IPv6」压成一个前置形容词；去掉连字符写成 <code>IPv6 only kernel ...</code>，<code>only</code> 会先被读成副词去修饰 <code>compiling</code>，歧义立刻出现。
      <code>kernel network stack</code> 本身又是两层堆叠：中心词 <code>stack</code> 在最后，<code>network</code> 修饰它、<code>kernel</code> 再界定范围。
      动词选了 <code>Allow compiling</code>：<code>allow</code> 直接接动作时用动名词；对比封面正文第一句用的是 <code>enable the compilation of an IPv6-only kernel</code>——正文走名词化，标题走动名词，都是在说「放行一种编译配置」，而不是「打开一个运行时开关」。
      正文给了这套配置的分量：把 IPv4 依赖从核心网络栈上剥开后，系列把 <code>CONFIG_IPV4</code> 暴露为显式布尔项（默认 <code>y</code>），作者引用 2025 年以来 0.3%（32 个）严格与 IPv4 代码相关的 CVE，并给出 IPv6-only 构建的 bloat-o-meter 差值 −2750367 字节。
      <a href="https://lore.kernel.org/netdev/&lt;20261213142444.4623-1-fmancera@suse.de&gt;/">🔗 原文</a>

  - type: quote
    title: "② 前置 · multi-program"
    meta: "netdev · [PATCH bpf-next v2 00/12] · Nikolay Aleksandrov · 〔12-14 05:13 北京〕"
    link: "https://lore.kernel.org/netdev/<20261213211334.3483437-1-razor@blackwall.org>/"
    text: >-
      [PATCH bpf-next v2 00/12] bpf, xdp: multi-program XDP attachment

  - type: paragraph
    text: >-
      <code>multi-program</code> 是同一手法：连字符 + <code>multi-</code> 前缀，把「多个程序」压成一个形容词，修饰 <code>XDP attachment</code>。
      右到左拆：中心词 <code>attachment</code> ← 挂到哪 <code>XDP</code> ← 挂几个 <code>multi-program</code>。
      正文第一句几乎就是标题的散文版：「<i>This series lets several BPF programs share the XDP hook of a network device.</i>」——<code>lets several programs share</code> 压成 <code>multi-program</code>，<code>the XDP hook</code> 压成 <code>XDP attachment</code>。
      方括号里的 <code>bpf, xdp:</code> 是另一个逗号用法：两个 scope 并列（scope 层前面拆过，这里只记：位置不同，逗号的含义不同——scope 里是「两个子系统」，主体里是「并列清单」）。
      <a href="https://lore.kernel.org/netdev/&lt;20261213211334.3483437-1-razor@blackwall.org&gt;/">🔗 原文</a>

  - type: divider
    label: "🔤 主课二：堆叠——中心词在最后，修饰语从右往左装"
    kind: primary

  - type: quote
    title: "③ 堆叠 · 四个名词，一个中心词"
    meta: "linux-mm · [PATCH v2 0/3] · Muchun Song · 〔12-13 16:54 北京〕"
    link: "https://lore.kernel.org/linux-mm/<20261213085404.18807-1-songmuchun@bytedance.com>/"
    text: >-
      [PATCH v2 0/3] mm: Vmemmap optimization documentation updates

  - type: paragraph
    text: >-
      四个实词连读：<code>Vmemmap / optimization / documentation / updates</code>。中心词是 <code>updates</code>；什么 updates？<code>documentation</code>；什么 documentation？关于 <code>Vmemmap optimization</code> 的。
      中文会写成「Vmemmap 优化的文档更新」，英文标题倒着装——先给细节，最后才给中心词。
      这也解释了标题为什么没有动词：<code>updates</code> 在这里是复数名词（不是动词三单），整条标题承诺的是「一包文档更新」，不是「更新了某物」。
      正文第一句就是它的展开：「<i>This series updates the vmemmap optimization documentation to match the current design.</i>」；结尾一句 <code>No functional change.</code> 把承诺边界钉死。术语也在这封里统一：HVO 从只指 HugeTLB 扩展为 <b>H</b>ugepage <b>V</b>memmap <b>O</b>ptimization，覆盖普通大复合页（含 device DAX），所以 <code>Vmemmap</code> 作为术语名的首字母大写原样保留。
      <a href="https://lore.kernel.org/linux-mm/&lt;20261213085404.18807-1-songmuchun@bytedance.com&gt;/">🔗 原文</a>

  - type: quote
    title: "④ 堆叠 · 三个并列宾语，一个动词"
    meta: "netdev · [PATCH net-next 00/15] · Xin Long · 〔12-13 08:05 北京〕"
    link: "https://lore.kernel.org/netdev/<cover.1797120240.git.lucien.xin@gmail.com>/"
    text: >-
      [PATCH net-next 00/15] net: implement QUIC data path, socket APIs, and documentation

  - type: paragraph
    text: >-
      <code>implement</code> 后面挂三个宾语，每个都是名词短语：<code>QUIC data path</code>（<code>path ← data</code>）、<code>socket APIs</code>（<code>APIs ← socket</code>）、<code>documentation</code>（裸名词殿后）。
      这里 <code>data path</code> 作名词，两个词分开写；它若跑到名词前面当定语，内核里通常写 <code>data-path</code>。
      并列用了牛津逗号（A, B, and C），同日 msm 那条则不加（A, B and C）——两种都能读，关键是 <code>and</code> 之前的边界要清楚。
      标题的三个宾语正好是本批交付的三样东西：正文把整个系列分五部分，这封是第 3–5 部分——数据路径（帧、队列、包处理）、socket API（bind/listen/sendmsg…）、以及 <code>quic.rst</code> 文档；selftests 另发。
      所以标题不是整个项目的摘要，是<b>这一批</b>的清单——读系列标题时先看 <code>[00/15]</code> 这一批到底交了哪几样。
      <a href="https://lore.kernel.org/netdev/&lt;cover.1797120240.git.lucien.xin@gmail.com&gt;/">🔗 原文</a>

  - type: quote
    title: "⑤ 堆叠 · 三个名词共用一个复数中心词"
    meta: "dri-devel · [PATCH v9 0/7] · Jiwoo Kim · 〔12-13 20:31 北京〕"
    link: "https://lore.kernel.org/dri-devel/<20261213123131.1149-1-arpe1618@gmail.com>/"
    text: >-
      [PATCH v9 0/7] drm/msm: Fix VM_BIND job, queue and entity lifetimes

  - type: paragraph
    text: >-
      中心词 <code>lifetimes</code> 在最后；谁的？<code>job</code>、<code>queue</code>、<code>entity</code> 三个；哪个上下文？<code>VM_BIND</code>。
      右到左：<code>lifetimes ← (job, queue, entity) ← VM_BIND</code>；<code>VM_BIND</code> 一次修饰三个名词，不用写三遍。
      注意标题用单数 <code>job / queue / entity</code>，正文第一句用复数：「<i>These fix what happens to VM_BIND jobs, queues and entities when the file is closed while jobs are still pending...</i>」——名词作前置定语时通常用单数（a job lifetime），正文里才是真正的复数名词。
      这句正文也顺手把标题的隐含条件补全了：修的是「文件关闭时 job 还挂着」这类生命周期问题，以及 unmap 发现范围没映射全时把 VM 标记为不可用。标题只给名词清单，条件留在正文——标题负责分类，正文负责因果。
      <a href="https://lore.kernel.org/dri-devel/&lt;20261213123131.1149-1-arpe1618@gmail.com&gt;/">🔗 原文</a>

  - type: divider
    label: "🔤 主课三：后置——先把中心词放稳，再补范围"
    kind: primary

  - type: quote
    title: "⑥ 后置 · for + 平台"
    meta: "linux-media · [PATCH 0/6] · Venkat Yadlapati · 〔12-13 16:35 北京〕"
    link: "https://lore.kernel.org/linux-media/<20261213-aries-camera-v1-0-88d84cb310dc@yahoo.com>/"
    text: >-
      [PATCH 0/6] Add raw camera capture for the MediaTek MT6983

  - type: paragraph
    text: >-
      结构：<code>Add</code> + 宾语 <code>raw camera capture</code> + 后置 <code>for the MediaTek MT6983</code>。
      如果改成前置——<code>Add MediaTek MT6983 raw camera capture</code>——读起来也能懂，但 MediaTek / MT6983 / raw / camera 四个修饰语堆在中心词前面，读者要憋到最后才落地；后置之后，先在 <code>capture</code> 处落地，再补「哪块芯片的」。
      <code>raw camera capture</code> 内部同样是从右往左：capture ← camera ← raw（经相机链路捕获 raw 帧）。
      正文第一段把它展开成硬件路径：SENINF CSI-2 接收器、CAMSV DMA 引擎、HI1336 后摄、AW36515 闪光灯，并特意注明 ISP 不参与。
      这条标题没有写 <code>media:</code> scope，靠投递列表和上下文消歧；同日 IPv6-only 封面也没写 <code>net:</code>，而 QUIC 封面写了——封面信的 scope 可以省，但省之前要确认列表/树标签足够消歧，这是习惯不是硬规则。
      <a href="https://lore.kernel.org/linux-media/&lt;20261213-aries-camera-v1-0-88d84cb310dc@yahoo.com&gt;/">🔗 原文</a>

  - type: quote
    title: "⑦ 后置 · in + 实现语言"
    meta: "linux-pci 归档 · [PATCH bpf-next 00/12] · Alexei Starovoitov · 〔12-08 04:59 北京〕"
    link: "https://lore.kernel.org/linux-pci/<20261207205900.4033348-1-alexei.starovoitov@gmail.com>/"
    text: >-
      [PATCH bpf-next 00/12] net: NIC drivers in BPF

  - type: paragraph
    text: >-
      <code>in BPF</code> 是后置介词短语，补的是实现语言：用 BPF 写的 NIC 驱动。
      为什么不写 <code>BPF NIC drivers</code>？前置的 <code>BPF</code> 会被读成一个名词修饰语，读者要先猜它是「用 BPF 写的」还是「给 BPF 用的」；<code>in BPF</code> 明确指向实现语言。
      整条标题还是名词短语，没有动词——封面信在给一个提案起名字，不是在宣布一个动作；系列里每条补丁的标题才用动词，比如队列那一条 <a href="https://lore.kernel.org/linux-pci/&lt;20261207205900.4033348-12-alexei.starovoitov@gmail.com&gt;/"><code>net: bpf_nic: Add the queues</code></a>。
      围绕这个名字的争论也很实在：讨论里 Andrew Lunn 追问框架是否只适用于一类设备，Alexei 用缺陷统计回应——过去两年 mlx5 有 47 个提到内存 bug 的修复、ice 22、idpf 16，而 stmmac 只有 6。
      标题里的 <code>in BPF</code> 三个词，背后就是这条路线之争。
      <a href="https://lore.kernel.org/linux-pci/&lt;20261207205900.4033348-1-alexei.starovoitov@gmail.com&gt;/">🔗 封面</a> ·
      <a href="https://lore.kernel.org/linux-pci/&lt;DNJT7F7P195Y.2582RPGV96IVG@gmail.com&gt;/">🔗 回应</a>

  - type: divider
    label: "✨ 辅助彩蛋：Revert to using——退回一种做法，不是撤销一个提交"
    kind: primary

  - type: quote
    title: "⑧ 彩蛋 · Revert to + 动名词"
    meta: "linux-media · [PATCH v2] · Bryan O'Donoghue · 〔12-14 01:11 北京〕"
    link: "https://lore.kernel.org/linux-media/<20261213-contig-buf-fix-v2-1-cf293a717e6e@kernel.org>/"
    text: >-
      [PATCH v2] media: qcom: camss: Revert to using sg buffers when IOMMU is available

  - type: paragraph
    text: >-
      <code>revert to + 动名词</code> = 回到某种做法；<code>Revert &lt;commit&gt;</code> = 撤销某个提交。这条补丁不是 git revert，它让行为回到旧方法，所以标题写 <code>Revert to using sg buffers</code>，而被修的那个提交放在正文的 <code>Fixes:</code> 标签里，不进标题。
      语境翻译：有 IOMMU 时改回使用 sg（scatter-gather，散聚）缓冲。
      正文把取舍讲得很直白：「<i>The problem is contiguous buffers derived from vb2_dma_contig will also be uncached. This causes a massive performance collapse on some older platforms...</i>」——contiguous 缓冲保证物理连续，但同时是 uncached 的；老平台因此性能暴跌。有 IOMMU 的系统不需要物理连续，IOMMU 会把散页映射成连续 IOVA，于是用回可缓存的 sg 缓冲；没 IOMMU 的系统保留 contiguous，越界修复也保留。
      <code>when IOMMU is available</code> 是条件尾巴（when 层前面拆过），这里只提醒：先给动作，再把条件挂在句末，标题的主干仍然是 <code>Revert to using sg buffers</code>。
      <a href="https://lore.kernel.org/linux-media/&lt;20261213-contig-buf-fix-v2-1-cf293a717e6e@kernel.org&gt;/">🔗 原文</a>

  - type: divider
    label: "✍️ 今日练习"
    kind: primary

  - type: exercise
    text: >-
      下面贴的是 IPv6-only 封面的第一段（真实原文）。请把它压成一封系列封面信的标题，主体 ≤72 字符。三个要求：<br>
      (a) 用 <code>allow</code> 开头，并接对形式——<code>allow</code> 后面直接跟动作时用动名词；<br>
      (b) 把「只支持 IPv6」压成一个带连字符的前置修饰语；<br>
      (c) 中心词用 <code>kernel network stack</code>（不是 <code>kernel</code>），先写中心词再检查修饰语顺序。<br>
      写好后点开答案，对照真实标题。
    answer: >-
      真实标题：<code>[PATCH net-next v5 00/16] Allow compiling an IPv6-only kernel network stack</code><br><br>
      拆解：<code>Allow compiling</code>——<code>allow</code> + 动名词，放行一种编译配置；<code>IPv6-only</code>——连字符把 <code>that supports IPv6 only</code> 压成前置形容词，没有连字符 <code>only</code> 会被读成副词去修饰 <code>compiling</code>；<code>kernel network stack</code>——中心词 <code>stack</code> 在最后，<code>network</code> 修饰它、<code>kernel</code> 界定范围。<br><br>
      仿写示范（非真实标题）：<code>net: Enable to compile an IPv6-only kernel</code>——两处不对：<code>enable</code> 通常接名词（<code>enable the compilation of...</code>）或 <code>enable sb to do</code>，直接 <code>enable to compile</code> 不成立；中心词压成 <code>kernel</code> 丢掉了 <code>network stack</code> 这层范围，读者不知道裁的是网络栈而不是整个内核。
    source: >-
      The primary goal of this patch series is to enable the compilation of an IPv6-only kernel by decoupling the core networking infrastructure from the IPv4 protocol.
    link: "https://lore.kernel.org/netdev/<20261213142444.4623-1-fmancera@suse.de>/"

  - type: closing
    tagline: "写标题时多问一句：这个限定，放前面还是后面？"
    source: "数据来源：lore.kernel.org（netdev / linux-mm / dri-devel / linux-media / linux-pci，2026-12-07～14 抓取）· 北京时间"
---
