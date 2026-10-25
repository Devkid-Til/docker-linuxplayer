---
title: "ZDI 误发六枚内核 0day；KMS 的 connector reset 被连根拔掉"
date: "2026-10-25"
desc: "本周内核雷达：ZDI 把六个未修补 0day 误发到公开邮件列表，skb_zerocopy 页缓存写穿当天出修复；7.4 合并窗口里 connector reset 彻底移除、Landlock 长出 namespace/capability 两个新维度。"
column: "weekly"
tags: ["内存管理", "架构动向", "版本", "发布"]
blocks:
  - type: hook
    text: >-
      本周两条主线：<strong>一场意外泄露的安全事件</strong>——ZDI 把六个未修补的内核 0day
      发到了公开邮件列表，社区当天就接力出了修复；
      以及 <strong>7.4 合并窗口的收尾</strong>——KMS 的 connector reset 钩子被彻底移除，
      Landlock 一次长出了 namespace 和 capability 两个新维度。
  - type: image
    src: "http://kernelplayer.oss-cn-beijing.aliyuncs.com/kernel-blog/2026-10-25/cover.png"
    alt: 封面 · 10月25日 · 每周全局雷达
  - type: divider
    label: "📊 板块热度"
    kind: section
  - type: image
    src: "http://kernelplayer.oss-cn-beijing.aliyuncs.com/kernel-blog/2026-10-25/board-heat.png"
    alt: 板块热度条形图 · 本周累计（10-19~10-25，完整 7 天）
  - type: paragraph
    text: >-
      本周 <strong>7 天数据齐全</strong>（10-19~10-25）：net 3567 · DRM 1747 · mm 1554 ·
      fs 795 · media 690 · PCI 669 · LSM 479 · Rust 274 · block 271 · rt 183 · arch 164 · virtio 4。
      周环比看，<strong>LSM 日均从 37.0 涨到 68.4（+85%）</strong>是唯一显著变化——
      对应下面 Landlock 与 namespace hook 的落地；其余板块多在 ±10% 内浮动。
  - type: divider
    label: "🔐 本周头条：ZDI 误发六个未修补 0day"
    kind: section
  - type: paragraph
    text: >-
      ZDI（Zero Day Initiative）把六个<strong>尚未修补</strong>的内核漏洞报告误发到了
      netdev / LKML 等公开列表。这本身是个流程事故，但它逼出了一场罕见的公开协作：
      社区在漏洞细节已经泄露的情况下，<strong>当天就接力写出了修复</strong>。
  - type: paragraph
    text: >-
      其中危害最大的是 <code>skb_zerocopy</code> 的页缓存写穿（ZDI-CAN-33367）：
      它在共享 packet data 时<strong>没有把 <code>SKBFL_SHARED_FRAG</code> 标记传给目标 skb</strong>，
      于是 ESP 解密路径会把 <code>splice(2)</code> 进来的<strong>只读文件页就地改写</strong>——
      等价于本地未授权用户写任意只读文件，进而拿 root。
  - type: paragraph
    text: >-
      修复只有一行（把 shared-frag 标志补传），但它揭示的是
      <strong>skb 共享语义在多层转发路径上的系统性漏洞</strong>。
      Eric Dumazet 已 Reviewed-by 并 Cc: stable；AlmaLinux 抢先 backport 到 8/9/10 测试仓库。
      <a href="https://lore.kernel.org/netdev/<20261022104217.1852191-1-pointerliu@126.com>/">原文</a>
  - type: divider
    label: "📰 显示 / DRM"
    kind: section
  - type: toc
    items:
      - label: "connector reset 被彻底移除（v2，59 补丁）"
        text: '本周最热线程。把 <code>connector-&gt;reset</code> 从框架里整体删掉：i915/amdgpu/nouveau/tegra/vc4/vkms/ast/gud/meson/sun4i/tiny 系全部改走 <code>atomic_create_state</code>，最后两封删除 <code>__drm_atomic_helper_connector_reset()</code> 与 <code>drm_atomic_helper_connector_reset()</code>。这是继 plane/crtc 之后 KMS 状态创建路径的最后一块统一。<a href="https://lore.kernel.org/dri-devel/&lt;20261022-drm-no-more-connector-reset-v2-0-0b7e4e85b1e8@kernel.org&gt;/">原文</a>'
      - label: "新增 DRM_MODE_ATOMIC_RESET（v6，15 补丁）"
        text: '与上一条同源：允许 userspace 用<strong>一次 commit 把整棵状态树重置为驱动默认值</strong>。配套加了 <code>drm_atomic_commit_fill_with_defaults()</code>。对 compositor 会话恢复、「显示状态一键归零」是直接受益方。<a href="https://lore.kernel.org/dri-devel/&lt;20261022-drm-reset-state-flag-v6-0-f36d640b7e76@kernel.org&gt;/">原文</a>'
      - label: "amdgpu SVM 落地通用 GPU SVM 框架（v10，22 补丁）"
        text: 'Danilo Krummrich 的 <code>drm_gpusvm</code> 迎来首个大客户：amdgpu 基于它实现完整 SVM——UAPI、range 属性树、notifier/GC、fault handler，以及基于 <code>drm_pagemap</code> 的 VRAM migration。Phase 1 限定单 GPU + XNACK on，是多 GPU SVM 的前哨。<a href="https://lore.kernel.org/dri-devel/&lt;20261021025915.2433837-1-ray.huang@amd.com&gt;/">原文</a>'
      - label: "drm/xe：把 wedged 设备与硬件访问彻底隔离（RFC v3，17 补丁）"
        text: "GPU 卡死后，从 IRQ、TTM（拒绝 wedged 设备的 VRAM 分配）、GGTT、VM work 等路径全面切断硬件访问；开头先给 drm core 导出 <code>drm_dev_srcu_synchronize()</code> 作为设备 I/O 门。"
  - type: divider
    label: "📰 网络"
    kind: section
  - type: toc
    items:
      - label: "skb_zerocopy 共享页标记修复（见头条）"
        text: "一行修复，但揭示了多层转发路径上的系统性共享语义漏洞。Eric Dumazet 已 Reviewed-by。"
      - label: "Networking for 7.4 已合入"
        text: 'Paolo Abeni 的 7.4 网络整批拉取已在 10-23 进主线（merge <code>734bef548a96</code>）。<strong>值得注意的流程信号</strong>：Phoronix 直接点出「AI 辅助贡献让单批 PR 体量持续膨胀」，这是 netdev 维护者公开讨论的评分制审查压力。<a href="https://www.phoronix.com/news/Linux-Net-Significantly-Bigger">报道</a>'
      - label: "netdev_ops 赋值点统一前移（00/10）"
        text: "v7.3-rc1 引入 <code>CONFIG_NET_SHAPER</code> 时埋的雷：<code>netdev_need_ops_lock()</code> 会读 <code>dev-&gt;netdev_ops-&gt;net_shaper_ops</code>，但很多老驱动在 probe 早期还没赋值 → NULL 解引用。10 个补丁统一把赋值点前移。"
  - type: divider
    label: "📰 内存管理"
    kind: section
  - type: toc
    items:
      - label: "MGLRU-FG：给多代 LRU 加「频率导引提升」（RFC v3，00/17）"
        text: 'Kairui Song 接棒 Yu Zhao 的这条线。把 <code>PG_referenced</code>/<code>PG_workingset</code> 吸进 3-bit 的 per-folio 引用计数，<strong>在访问路径上就完成晋升</strong>，还顺手释放一个 page flag。LevelDB GET/SCAN <strong>+41%</strong>、MongoDB YCSB +16.8%、zRAM 工作集最多 +76%。<a href="https://lore.kernel.org/linux-mm/&lt;20261003-mglru-fg-v3-16-cbd4546a5bd9@tencent.com&gt;/">原文</a>'
      - label: "arm64 异常入口大改：overflow stack 进 SP_EL1（v2，00/21）"
        text: "Will Deacon 在 LPC 2026「Reducing kernel stack memory」的代码落地。让 <code>SP_EL0</code> 指向 overflow stack、<code>SP_EL1</code> 指向内核栈，借 <code>SPSel</code> 在异常入口直接切换——后续可把内核栈做薄，不再为每个 task 预留超额空间。全球 DRAM 缺货的大背景下，这题突然变得重要。"
      - label: "NFSD 直写不再回读共享页（v9，00/6）"
        text: "mm / iomap / NFSD 三处联动，消除 uncached write 的共享页回读。"
  - type: divider
    label: "📰 安全 / LSM"
    kind: section
  - type: toc
    items:
      - label: "namespace LSM hook 合入（v7.4 窗口）"
        text: "新增 <code>namespace_init</code>/<code>namespace_free</code>/<code>namespace_install</code> 三个 hook，给 <code>ns_common</code> 加安全 blob，新增 <code>LSM_AUDIT_DATA_NS</code>。<strong>此前 LSM 没有 namespace 生命周期这一层</strong>，现在所有 LSM（Landlock、SELinux、BPF LSM）都有了新策略面。合并 commit <code>a804c5742bff</code>（10-20）。"
      - label: "Landlock 扩展到 namespace + capability（ABI 12）"
        text: '接上一条，成为首个 in-tree 消费者：新增 <code>LANDLOCK_RULE_NAMESPACE</code> / <code>LANDLOCK_RULE_CAPABILITY</code>，namespace 侧覆盖 unshare/clone/clone3/setns/open_tree/fsmount，capability 侧限制进程已有 capability 的使用。<strong>Landlock 从「文件/网络沙箱」变成「privilege/namespace 沙箱」</strong>，59 文件、6437 行插入。合并 commit <code>3815f7d55ae1</code>（10-22）。<a href="https://lore.kernel.org/linux-security-module/&lt;20261021162538.1852602-1-mic@digikod.net&gt;/">原文</a>'
      - label: "landlock：规则可覆盖「未来创建」的文件（RFC 00/3）"
        text: "把访问权延伸到 <code>inode_init_security</code> 路径，让规则能约束之后才创建的对象。"
  - type: divider
    label: "📰 媒体 / 相机"
    kind: section
  - type: toc
    items:
      - label: "CAMSS：VFE 从 RDI-based 转向 Output-based API（74 补丁 RFC）"
        text: "在 <code>struct vfe_hw_ops</code> 里新增 <code>vfe_output_start/stop/buf_done/update</code>，把「VFE 输出」从单例 write-master 提升为一等 <code>struct vfe_output</code>，允许一个 output group 挂多个 write-master。SM8650 的 PIX 接口要同时支持 YUV + Stats + Params，必须有这层抽象。<strong>是观察 vendor 与社区磨合的好样本</strong>。"
      - label: "videobuf2：dmabuf 导出补上 producer fence（RFC 00/3）"
        text: "新增 <code>release_fence</code> 到 <code>struct vb2_buffer</code>，让 V4L2 驱动作为 dmabuf producer 在 <code>VB2_BUF_STATE_DONE</code> 时 signal exclusive fence。补齐了「Wayland compositor 拿到 V4L2 导出的 dmabuf 只能看到 stub fence」这个长期缺口；隐式 vs 显式 fencing 的路线之争仍在进行。"
      - label: "CVE-2026-68205 批量下沉"
        text: "<code>v4l2_async_register_subdev_sensor()</code> 是<strong>宏</strong>，展开位置在 v4l2-fwnode.c，导致 <code>THIS_MODULE</code> 解析错 → <code>sd-&gt;owner</code> 被覆盖、sensor 模块引用计数不增 → 仍被持有时可 rmmod → UAF。本周经 Oracle ELSA 与 stable 6.18.51 / 5.15.217 批量回移植。<strong>写 v4l2 子设备驱动的人都会踩这个「宏 + THIS_MODULE」陷阱。</strong>"
      - label: "ipu-bridge / IPU7 传感器使能密集落地"
        text: "Dell XPS 13 Plus IR 摄像头（OV01A1B）、Surface Pro 11 后摄 upside-down quirk、ThinkPad X1 Carbon Gen 14 的 ST VD55G1 on IPU7——Intel 笔记本摄像头正在批量进入「开箱即用」。"
  - type: divider
    label: "📰 文件系统 / 块层"
    kind: section
  - type: toc
    items:
      - label: "zram 压缩后端重构（v7，00/15）"
        text: '把读（解压）与写（压缩）上下文从每 CPU 的 stream 里拆开，解决可抢占内核下的优先级反转。数据很硬：独占 zstd 读 IOPS <strong>391k→1064k</strong>，最大读延迟 <strong>3.2 s→5.9 ms</strong>。影响全部 7 种压缩后端。<a href="https://lore.kernel.org/linux-block/&lt;20261025021839.1542805-1-senozhatsky@chromium.org&gt;/">原文</a>'
      - label: "blk-mq：hctx cpumask 为空时派发到 housekeeping CPU（v4）"
        text: "<code>a46c27026da1</code> 把 isolated CPU 从 hctx cpumask 摘除后，空 cpumask 返回 <code>WORK_CPU_UNBOUND</code>，kblockd 仍可能落到隔离 CPU 上被 SCHED_FIFO 任务饿死。Ming Lei 质疑问题本质在 <code>schedule_work()</code>，线程未收敛。"
      - label: "fs：让等 s_umount 的系统调用可被杀死（00/5）"
        text: "super_lock 重构 + 把等待 mount 锁的系统调用变成 killable，缓解「NFS 卡死时进程杀不掉」。"
      - label: "proc：阻止挂载 /proc/<pid>/net 与 /proc/self 下的链接（00/7）"
        text: "堵住一条通过 procfs 链接绕过命名空间限制的路径。"
  - type: divider
    label: "📰 PCI / 架构 / Rust / virtio / RT"
    kind: section
  - type: toc
    items:
      - label: "PCI liveupdate：保留设备跨 Live Update 仍可访问（00/10）"
        text: '基座系列只允许 preserved device 继续 DMA，但下一个内核仍会 sizing/probing BAR、甚至重分配桥窗口。本系列逐一关掉 BAR sizing、bridge window probing、资源分配/释放与 INTx 使能。自述目标 <strong>Linux 7.6（可行则 7.5）</strong>。<a href="https://lwn.net/Articles/1101629/">LWN</a>'
      - label: "PCI 资源放置算法修复（v4，00/7）"
        text: "不再为单个特例打补丁，而是让放置算法「尽量少阻塞空闲区间」，同时考虑对齐与剩余空间连续性。改动 <code>setup-res.c</code> 约 223 行。"
      - label: "arch：UUID/GUID 作 uid/gid 的 *_r 系统调用（RFC 00/41）"
        text: '把 <code>kuid_t</code>/<code>kgid_t</code> 改成 tagged union，新增 20 字节的 <code>__kernel_uid_r_t</code>。<strong>反对声很强</strong>：Lionel Cons 类比 Windows SID 并警告 128 位哈希碰撞，Ted Ts''o 直称 non-starter。<a href="https://lore.kernel.org/linux-arch/&lt;cover.1792552161.git.jan.koester@tuxist.de&gt;/">原文</a>'
      - label: "Rust：VFIO PCI 支持 + NVIDIA vGPU 驱动（v2，00/12）"
        text: "把 Rust PCI 从「能 probe 一个设备」推进到「能实现完整 VFIO variant driver」：reset/AER/runtime-PM 全部下沉到共享适配器，用真实 vGPU 驱动验证。<strong>Rust 驱动跨 PCI/VFIO/DRM 三子系统协作的样板。</strong>"
      - label: "virtio：vhost CPR 与 VHOST_RESET_OWNER 合入（10-24）"
        text: "新增 checkpoint-restore 支持，重划 device reset 与 callback 的同步契约；virtio_pci 在 reset 后 synchronize_cbs、AVQ cleanup 从 reset 移到 del_vqs。guest checkpoint/restore 期间 AF_VSOCK 连接不丢。"
      - label: "RT：提议拆掉 RT throttling 那套老旋钮（RFC）"
        text: '旧 throttler 在 PREEMPT_RT 上会把驱动线程（同样是 SCHED_FIFO）一起节流，导致 SSH/网络/USB 停摆。v6.12 已把默认带宽控制藏到 <code>CONFIG_RT_GROUP_SCHED</code> 后面，v7.2 更把默认 runtime 改成 no-op。现在提议<strong>直接删除 <code>/proc/sys/kernel/sched_rt_*</code> 与 <code>CONFIG_RT_GROUP_SCHED</code></strong>，Tejun Heo 明确不反对。<a href="https://lore.kernel.org/linux-rt-devel/&lt;20261023161348.t3lpPLQZ@linutronix.de&gt;/">原文</a>'
  - type: divider
    label: "📚 LWN 本周"
    kind: section
  - type: paragraph
    text: >-
      <a href="https://lwn.net/Articles/1101211/">The first part of the 7.4 merge window</a> ·
      <a href="https://lwn.net/Articles/1100271/">Seeking smaller kernel stacks</a> ·
      <a href="https://lwn.net/Articles/1102061/">The end of __get_user() and __put_user()</a> ·
      <a href="https://lwn.net/Articles/1100026/">Hash-based module integrity for reproducible distributions</a> ·
      <a href="https://lwn.net/Articles/1100520/">Discussing a rewrite of XArray</a> ·
      <a href="https://lwn.net/Articles/1100241/">Development statistics for the 7.3 kernel</a> ·
      <a href="https://lwn.net/Articles/1099596/">Cross-crate forward declarations in Rust</a>
  - type: divider
    label: "🧭 合入状态"
    kind: section
  - type: toc
    items:
      - label: "已合入 mainline"
        text: "<strong>LSM namespace hooks</strong>（<code>a804c5742bff</code>，10-20）· <strong>Landlock ABI 12</strong>（<code>3815f7d55ae1</code>，10-22）· <strong>networking 7.4 整批</strong>（<code>734bef548a96</code>，10-22）· <strong>vhost/virtio CPR</strong>（<code>9f2516f45b7c</code>，10-24，本地镜像 HEAD 为 10-23，尚未同步）"
      - label: "在 linux-next 排队"
        text: "本周主要系列（connector reset v2、MGLRU-FG、P2PDMA、CAMSS output-based）均未进 next —— 多为本周新发，属正常滞后。"
      - label: "稳定版回移植"
        text: "<strong>CVE-2026-68205</strong>（v4l2-fwnode owner 覆盖）已进 stable 6.18.51 / 5.15.217 及 Oracle ELSA-2026-500385/395/398。<strong>如果你维护带 sensor 驱动的 BSP，值得核对是否带上这个 fix。</strong>"
  - type: divider
    label: "⚙️ 机制雷达"
    kind: section
  - type: toc
    items:
      - label: "KMS 状态创建路径完成统一"
        text: "connector reset 删除后，plane/crtc/connector 三类对象的「创建初始状态」全部走 <code>atomic_create_state</code>（可失败、无副作用）。<strong>树外的 connector 驱动必须跟着改</strong>。"
      - label: "LSM 拿到 namespace 生命周期"
        text: "三个新 hook + <code>ns_common</code> 安全 blob，让 LSM 第一次能在 namespace 创建/安装/释放时做策略判断。Landlock 是首个消费者，SELinux 预计下个窗口跟进。"
      - label: "IO 与内存的边界在重划"
        text: "本周三条指向同一处：NFSD 直写不回读共享页、dma-buf 补 producer fence、CAMSS 把 VFE 输出提升为一等对象。<strong>「谁拥有这块缓冲区、谁能动它」正在被逐层重新定义。</strong>"
      - label: "AI 贡献开始改变审查流程"
        text: "net 7.4 单批 PR 体量持续膨胀，维护者公开讨论评分制审查。这不是技术变更，但它会影响「什么补丁能被看见」。"
  - type: divider
    label: "📰 与你方向的交叉点"
    kind: section
  - type: toc
    items:
      - label: "C-PHY / CAMSS 继续推进"
        text: "CAMSS 的 VFE output-based 重构 + 上周的 C-PHY 系列，是 Qualcomm 开放 ISP 驱动的一条连续演进线。"
      - label: "v4l2-async 的宏陷阱（CVE-2026-68205）"
        text: "如果你写 sensor 驱动、且用 <code>v4l2_async_register_subdev_sensor()</code>，<strong>务必确认 BSP 里带上了这个修复</strong>——owner 被覆盖会导致模块可被提前 rmmod，进而 UAF。"
      - label: "dma-buf 同步模型的补课"
        text: "V4L2 导出 dmabuf 终于能带真正的 producer fence。做 camera → display 直通链路时，这条会影响你能否在 capture 完成前正确等待。"
      - label: "DRM connector 生命周期"
        text: "如果你碰 panel/bridge/connector 驱动，<code>reset</code> 钩子正在被删——迁到 <code>atomic_create_state</code>。"
  - type: divider
    label: "📖 本期概念速查"
    kind: primary
  - type: toc
    items:
      - label: "atomic_create_state"
        text: "DRM connector 的新状态创建钩子：可失败、无副作用，取代一钩两用且不能失败的 <code>reset</code>。"
      - label: "MGLRU-FG"
        text: "多代 LRU 的「频率导引提升」：把引用位压成 per-folio 计数，访问时就晋升，不等淘汰时再救。"
      - label: "SKBFL_SHARED_FRAG"
        text: "标记 skb 的数据片段是共享的（可能来自 splice 进来的只读文件页）；不传这个标记，下游就会以为可以就地改。"
      - label: "drm_gpusvm / drm_pagemap"
        text: "通用的 GPU 共享虚拟内存框架与页映射抽象；amdgpu 是首个基于它实现完整 SVM 的大客户。"
      - label: "CPR（checkpoint-restore）"
        text: "vhost 新增的检查点/恢复支持；配合 <code>VHOST_RESET_OWNER</code>，让 guest 在 checkpoint 期间不丢 AF_VSOCK 连接。"
      - label: "feature header ABI（liveupdate）"
        text: "把整体版本字符串换成分结构的 feature flags，让相邻内核版本的前滚/回滚不必因加字段而整体升版本。"
  - type: closing
    tagline: "如果对你有用，点个赞，或转给需要的朋友。"
---
