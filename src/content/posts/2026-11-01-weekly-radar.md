---
title: "mm 甩出 47 帖「急救包」；7.4-rc1 开闸，合并窗关门前最后一批大系列落地"
date: "2026-11-01"
desc: "本周内核雷达：mm 用 47 个补丁集中修 KSM/mremap/GUP/khugepaged 的一批正确性问题；7.4 合并窗口关闭、rc1 发布；connector reset 退役进 v3，dyndbg 与 fs 只读重挂各带 30+ 补丁大系列。"
column: "weekly"
tags: ["内存管理", "架构动向", "版本/发布"]
blocks:
  - type: hook
    text: >-
      本周两条主线：<strong>7.4 合并窗口关闭</strong>，rc1 已经发布——大系列赶在关门前的最后一批落地；
      以及 <strong>mm 甩出一份 47 帖的「急救包」</strong>，把 KSM、mremap、GUP、khugepaged
      攒着的一批正确性问题一次性摊到桌面上。标题里那个问号很诚实：
      <code>mm: various (urgent?) fixes</code>。
  - type: image
    src: "http://kernelplayer.oss-cn-beijing.aliyuncs.com/kernel-blog/2026-11-01/cover.png"
    alt: 封面 · 11月1日 · 每周全局雷达
  - type: divider
    label: "📊 板块热度"
    kind: section
  - type: image
    src: "http://kernelplayer.oss-cn-beijing.aliyuncs.com/kernel-blog/2026-11-01/board-heat.png"
    alt: 板块热度条形图 · 本周累计（6 天，10-29 缺数据）
  - type: paragraph
    text: >-
      本周 <strong>6 天数据</strong>（10-29 机器停机，无数据）：net 2236 · DRM 1909 · mm 1839 ·
      fs 1026 · media 799 · PCI 643 · arch 426 · LSM 363 · Rust 283 · block 266 · rt 35 · virtio 6。
      mm 排到第三，但<strong>单系列体量最大</strong>（47 帖急救包），日均只算 6 天会有偏差。
  - type: divider
    label: "🏆 本周头条：mm 的 47 帖「急救包」"
    kind: section
  - type: paragraph
    text: >-
      <code>[PATCH v3 00/47] mm: various (urgent?) fixes</code>——47 个补丁打在同一个系列里，
      覆盖 KSM、mremap、GUP、khugepaged、huge_memory、filemap、memfd、mglru 八个子模块。
      <strong>这不是新功能，是一次集中清账</strong>。
    source: ""
  - type: toc
    items:
      - label: "KSM 三连"
        text: "<code>ksm: fix use of a freed anon_vma at swap-in</code>（swap-in 时用了已释放的 anon_vma）、<code>ksm: reset the unstable trees of all nodes</code>、<code>ksm: check large swap-cache folios before mapping them</code>。KSM 的 rmap 与 unstable tree 是经典易错区。<a href=\"https://lore.kernel.org/linux-mm/&lt;20261031-fixes_core-v3-0-d6437171ecc3@kernel.org&gt;/\">原文</a>"
      - label: "mremap 四连"
        text: "<code>fix moving PUD leaves</code> / <code>recheck PUDs under the page table lock</code> / <code>use pudp_huge_get_and_clear() when moving huge PUDs</code> / <code>mm: fix deadlock of mremap() against UFFDIO_MOVE</code>。<strong>PUD 级别的移动与锁重检</strong>，都是被 syzbot 喂出来的那类问题。"
      - label: "GUP 四连"
        text: "<code>check for overflow when converting nr_pages to bytes</code>、<code>fix out-of-bounds write for nr_pages == 0</code>、<code>recheck the PUD under PTL in follow_pud_mask()</code>、<code>fix clearing folios in memfd_pin_folios()</code>。GUP 是老牌高危区，这四条都是边界条件。"
      - label: "khugepaged 四连"
        text: "<code>check if PTE table is empty</code> / <code>preserve dirty bits when collapsing PTE-mapped THPs</code> / <code>fix PMD table lock leak</code> / <code>always recheck the pmd</code>。<strong>「脏位丢失」那条最危险</strong>——折叠后数据可能不落盘。"
      - label: "其它"
        text: "huge_memory 五条（含 deferred_split 列表损坏、device-private folio 活锁）、filemap 四条（folio lock 唤醒丢失）、userfaultfd 四条（唤醒语义）、以及 <code>fork: take mmap_lock before copying mm_struct</code>。"
      - label: "怎么看这个系列"
        text: "标题带问号的 <code>urgent?</code> 本身就是信号：<strong>作者自己也在判断这些够不够「紧急」</strong>。对内核研究者来说，这 47 条是<strong>mm 子系统当下最脆弱点的清单</strong>——想找切入点，从这里挑一条读 commit message 就是最好的入口。"
  - type: divider
    label: "📰 本周其它重点"
    kind: section
  - type: toc
    items:
      - label: "7.4-rc1 已发布，合并窗关闭"
        text: "本周的 pull 请求全部挂着 <code>for v7.4-rc1</code>：drm fixes、fbdev、fsverity、vfs fixes 等。<strong>窗口关门前最后一批大系列都进来了</strong>，接下来两周是 rc 期的修 bug 节奏。<a href=\"https://lwn.net/Articles/1101211/\">LWN</a>"
      - label: "connector reset 退役进 v3（37 补丁）"
        text: "上周的 59 补贴片系列缩到 37 补丁，本周发 v3。i915/amdgpu/nouveau/tegra/vc4/vkms 等驱动逐个改走 <code>atomic_create_state</code>，并在 v3 里把 <code>drm/tests</code> 也一起迁了。<strong>KMS 里最后一个不可失败的初始化钩子，还剩最后一段路</strong>。<a href=\"https://lore.kernel.org/dri-devel/&lt;20261030-drm-no-more-connector-reset-v3-0-30e71d92c327@kernel.org&gt;/\">原文</a>"
      - label: "dyndbg 大整理 v13（39 补丁）"
        text: "修 classmaps API、扩展 query 语法、补 selftests；其中 <code>dyndbg: split multi-query strings with @</code> 与把 <code>mod_name</code> 从 <code>ddebug_table</code> 下移到 <code>_ddebug_info</code> 是结构性改动。<strong>调试点（dyndbg）自己的 API 在收敛</strong>。<a href=\"https://lore.kernel.org/linux-arch/&lt;20261027-dd-cmap-part2-clean-v13-0-9267923be612@gmail.com&gt;/\">原文</a>"
      - label: "fs 只读重挂 v2（34 补丁）"
        text: "<code>ext4: allow remounting read-only in the emergency state</code> + <code>ocfs2: don't set SB_RDONLY after filesystem errors</code>——<strong>统一「文件系统出错后如何进入只读」的语义</strong>，v2 已覆盖多个 fs。这类跨 fs 的一致性改造，往往是后续新 API 的前置。<a href=\"https://lore.kernel.org/linux-fsdevel/&lt;20261029-work-fs-sb_rdonly-v2-30-2f44f64f0b66@kernel.org&gt;/\">原文</a>"
      - label: "virtio-media v10：虚拟机相机直通定型"
        text: "Google 的 virtio-media 走到 v10，虚拟机里第一次有了像样的 V4L2 直通框架——设备侧 buffer 经 virtio 传给 guest，guest 侧按标准 V4L2 接口操作。"
      - label: "索尼 Starvis 2 六型合并（v7，18 补丁）"
        text: "imx678 被改写成通用 Sony Starvis 2 驱动，六款传感器共用一套代码，删掉大量重复。<strong>单驱动覆盖一族传感器</strong>的样板。"
      - label: "kTLS 在线换密钥（赶在 RFC 9846 前）"
        text: "内核 TLS 支持运行中更新密钥，不用断开重建连接——RFC 9846 对密钥更新有明确要求，这是个 deadline 驱动的补丁。"
      - label: "dma-buf：Phase out is_signaled() race"
        text: "RFC 6 补丁，要把 <code>is_signaled()</code> 的竞态从 API 层面消掉——上周的 skb_zerocopy 安全修复同源，都是「共享资源的完成语义」问题。"
      - label: "KVM：CoCo 客机首次能用 balloon"
        text: "机密计算（CoCo）客机的内存气球首次可用，配合本周 KVM 对 dying VM uaccess 的加锁修复。"
  - type: divider
    label: "📚 LWN 本周"
    kind: section
  - type: paragraph
    text: >-
      <a href="https://lwn.net/Articles/1102982/">Removing binder.c</a> ·
      <a href="https://lwn.net/Articles/1102593/">Containers as a recognized kernel object</a> ·
      <a href="https://lwn.net/Articles/1100873/">Guidelines for panics in kernel code</a> ·
      <a href="https://lwn.net/Articles/1101211/">The first part of the 7.4 merge window</a> ·
      <a href="https://lwn.net/Articles/1100271/">Seeking smaller kernel stacks</a> ·
      <a href="https://lwn.net/Articles/1102061/">The end of __get_user() and __put_user()</a>
  - type: divider
    label: "🧭 合入状态"
    kind: section
  - type: toc
    items:
      - label: "本周重点系列：全部未合入"
        text: "mm 47 帖急救包（v3，10-31）、connector reset v3（10-30）、dyndbg v13（10-27）、fs sb_rdonly v2（10-29）——<strong>经本地三镜像反查，四条都还在评审</strong>。7.4 窗口已关，这批新系列最早也只能进 7.5。"
      - label: "为什么现在查都是「未合入」"
        text: "合并窗刚关（rc1 阶段只收修复），新系列要等下一个窗口。这是正常节奏，不是漏报。<strong>真正的命运追踪要在下个月看</strong>：到 11 月底再查这四条，才能看出谁活下来了。"
  - type: divider
    label: "⚙️ 机制雷达"
    kind: section
  - type: toc
    items:
      - label: "KMS 状态创建路径的最后一战"
        text: "connector reset 从 59 补丁缩到 37 —— 不是缩水，是把已经合入的部分摘掉了。剩下的驱动改完，DRM 核心就再无「不可失败的初始化钩子」。"
      - label: "文件系统错误语义统一"
        text: "fs 只读重挂系列要统一「出错后怎么只读」——此前每个 fs 各行其是。跨 fs 语义统一通常预示着一个新的公共 API。"
      - label: "调试基础设施自身也在收敛"
        text: "dyndbg 39 补丁修 classmaps API、扩 query 语法、补 selftests。调试点这种「不起眼的基础设施」动 39 个补丁，说明它被用得太广、历史包袱已经碍事。"
  - type: divider
    label: "📰 与你方向的交叉点"
    kind: section
  - type: toc
    items:
      - label: "mm 急救包里的 GUP/khugepaged 条目"
        text: "如果你做 camera/DRM 的 dma-buf 或 pinned buffer 路径，<code>memfd_pin_folios()</code> 那条和 <code>GUP-fast 溢出</code> 两条值得读——它们直接影响长时 pin 的缓冲区。"
      - label: "virtio-media v10"
        text: "虚拟机相机直通框架——如果将来要在 VM 里跑相机链路，这是唯一的上游路径。"
      - label: "Starvis 2 六型合并"
        text: "单驱动覆盖一族传感器的样板，做 sensor 驱动的可直接对照。"
      - label: "connector reset v3"
        text: "碰 panel/bridge/connector 驱动的，迁移窗口就在眼前。"
  - type: divider
    label: "📖 本期概念速查"
    kind: primary
  - type: toc
    items:
      - label: "fixed_core（急救包系列名）"
        text: "mm 这批补丁的系列前缀，作者用「urgent?」带问号自我怀疑——内核里常见这种诚实的命名。"
      - label: "khugepaged"
        text: "后台把 4K 页折叠成 THP 的线程。折叠时若丢失 dirty 位，数据可能不写回磁盘。"
      - label: "PUD 级别 mremap"
        text: "比 PMD 再上一级的页表移动，涉及页表锁与 huge PUD 的拆分/重检。"
      - label: "dyndbg classmaps"
        text: "动态调试的「按类分组控制」机制，子系统可以给自己的一批调试点单独归类。"
      - label: "SB_RDONLY 语义"
        text: "超级块只读标志。fs 出致命错误后如何进入只读、能否重挂，各 fs 此前行为不一。"
  - type: closing
    tagline: "如果对你有用，点个赞，或转给需要的朋友。"
    source: ""
---
