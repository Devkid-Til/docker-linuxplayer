---
title: "deadline 调度 21 连修：三个崩溃级的带宽错账"
date: "2026-11-05"
desc: "SCHED_DEADLINE 带宽记账 21 连修（3 个崩溃级）；v4l2-isp 新增 reset buffer；procfs 重构推进到 v2。"
column: "daily"
tags: ["sched", "media", "fs", "driver-core", "mm", "PCI"]
blocks:
  - type: hook
    text: >-
      今天值得花 3 分钟看两条主线：<strong>SCHED_DEADLINE 带宽记账一次修 17 处</strong>——其中 3 处能直接把内核干崩；以及 <strong>v4l2-isp 新增 reset buffer</strong>，Rockchip 相机挂起恢复后参数不再丢。
  - type: image
    src: "http://kernelplayer.oss-cn-beijing.aliyuncs.com/kernel-blog/2026-11-05/cover.png"
    alt: "封面 · 11月5日 · 内核日报"
  - type: divider
    label: "🎬 今日导读"
    kind: primary
  - type: toc
    items:
      - label: "头条"
        text: "deadline 调度带宽账 21 连修（3 处崩溃级）；v4l2-isp 引入 reset buffer，rkisp1 挂起恢复不丢参数"
      - label: "fs"
        text: "procfs 对齐 kernfs 重构 48 小时推进到 v2（约 172 补丁七部曲），威胁模型首次完整披露；XFS 试水按范围排空 DIO"
      - label: "driver-core"
        text: "devres 新增运行时检查 DEBUG_DEVRES_REFS：unbind 时仍有打开文件持有托管内存就告警"
      - label: "mm"
        text: "kswapd 学会主动解除 highatomic pageblock 保留，治「空转烧 CPU」顽疾"
      - label: "PCI"
        text: "dw-rockchip 系统挂起 v7：RK3576/RK3588 多板实测通过"
      - label: "机制雷达"
        text: "sysctl 类型化边界、iommufd 外部挂接、kbuild 提速、memcg 记 dma-buf 账、CoCo 共享粒度分配器"
      - label: "速查"
        text: "SCHED_DEADLINE、CBS、devres、highatomic pageblock、LTSSM、DIO"
  - type: divider
    label: "💡 今日头条"
    kind: primary
  - type: headline
    title: "deadline 调度的两本带宽账一次修 17 处：3 处能直接把内核干崩"
    meta: "〔11-05 05:12 北京〕· [PATCH v2 00/21] sched/deadline: bandwidth accounting fixes and selftests"
    points:
      - label: "现状"
        text: "SCHED_DEADLINE 按「运行时/周期」给实时任务预留 CPU 带宽：root domain 的 total_bw 决定准入（不超售），每个 runqueue 的 this_bw 决定本核还剩多少。两本账必须永远等于各任务预留之和。"
      - label: "痛点"
        text: "两本账在 CPU hotplug、亲和性变更、任务进出调度类等边界场景对不上。3 处直接崩溃：__dl_sub() 除零（debugfs 写 fair server 恰逢 CPU 上下线）、deadline 任务亲和性无活跃 CPU 时 BUG()（优先级继承 + hotplug 即可到达）、隔离 CPU 全离线后重建记账 BUG()；其余错账导致超售准入、拒绝一切新任务、或欠流警告。"
      - label: "方案"
        text: "Mathieu Desnoyers 的 21 补丁：17 个修复 + 3 个能复现问题的 selftests + 1 个在 sched_debug 显示 runqueue 带宽。v2 在 v1 评审基础上又加 9 个修复。"
      - label: "为什么"
        text: "作者罕见地明说这个系列由 LLM 辅助写成、自己逐条复核，并坦承「症状消失不代表修法是你想要的」，请熟手重点审修复本身——大模型参与内核贡献的透明度样本。"
      - label: "效益"
        text: "依赖 deadline 预留的实时负载（音视频管线、工业控制）拿到真正可预期的带宽保证；selftests 把 17 个边界行为锁进回归网。"
      - label: "下一步"
        text: "等 deadline 维护者 Juri Lelli 细审；带 reproducer 的崩溃级修复通常走得快。"
    verdict: "修崩溃级 bug 之外更值得记住的，是作者对 LLM 辅助开发的坦白——内核社区正在给「AI 参与贡献」立透明度的规矩。"
    link: "https://lore.kernel.org/linux-rt-devel/<20261104211207.1392343-1-mathieu.desnoyers@efficios.com>/"
  - type: headline
    title: "v4l2-isp 新增 reset buffer：挂起恢复后 ISP 参数不再丢"
    meta: "〔11-04 20:28 北京〕· [PATCH 0/7] Introduce v4l2-isp reset buffers"
    points:
      - label: "现状"
        text: "v4l2-isp 框架的参数 buffer 允许只携带部分参数块，libcamera 的惯例是镜头阴影校正表这类「全流配置」只在开流时发一次。"
      - label: "痛点"
        text: "设备 suspend-to-RAM 再 resume 后，这类只发一次的配置全部丢失——管线恢复后画面带着错参数跑。"
      - label: "方案"
        text: "引入 reset buffer 概念：用户态给参数块打「复位时需重放」标记，框架校验时把带标记的块存进专用 buffer，设备复位后自动重放。系列最后一补丁让 rkisp1 用上这套机制。"
      - label: "为什么"
        text: "权衡过的替代方案是无条件缓存所有参数块的最后值——但那意味着每帧都做拷贝，且 resume 后场景已变（AWB 增益之类本就过期），代价不值。"
      - label: "效益"
        text: "挂起恢复后 ISP 配置完整，Rockchip 平台相机合盖/唤醒不再丢调校；框架级方案对所有用 v4l2-isp 的驱动生效。"
      - label: "下一步"
        text: "标记语义仍在讨论（是否反转为「标记不需要重放」）；C3/Dreamchip 改动仅编译测试，有硬件的可以上手帮测。"
    verdict: "与 11-03 那条 rkisp1 流存活系列正好互补：一个保流不中断，一个保参数不丢——Rockchip 相机链路一周补两块板。"
    link: "https://lore.kernel.org/linux-media/<20261104-v4l2-isp-resume-v1-0-06aeb8cf2940@ideasonboard.com>/"
  - type: divider
    label: "📰 fs"
    kind: section
  - type: highlight
    title: "★ procfs 重构 48 小时推进到 v2：七部曲约 172 补丁，威胁模型首次完整披露"
    meta: "〔11-05 03:04 北京〕· [PATCH RESEND v2 0/7] proc: move procfs to what kernfs does"
    points:
      - label: "定位"
        text: "VFS 层——11-03 本报头条的 procfs 对齐 kernfs 重构，从 RFC（88 补丁五系列）推进到 RESEND v2（约 172 补丁七部曲）。"
      - label: "做法"
        text: "v2 把动机从「代码整洁」升级为完整威胁模型：procfs 读写时 pin 住条目直接拷贝用户态，本地用户可用 userfaultfd 或不应答的 FUSE 让拷贝永久卡页错误；而 200 多个 remove_proc_entry() 调用点很多持锁（RTNL、xt hashlimit_mutex、ext4 s_umount）——一个读者就能卡死网卡注册、网络命名空间乃至文件系统卸载。"
      - label: "效益"
        text: "数据路径收归 procfs 自有（bounce buffer）后，整个「读者卡死卸载」bug 类与攻击面连根拔起；Part 1 的 51 个老 bug 修复先行送 stable。"
    relevance: "做驱动 debugfs / proc 接口的都该看：这是「内核往用户态拷贝可以被打断多久」的范式转变。"
    link: "https://lore.kernel.org/dri-devel/<20261104-work-procfs-v2-0-b45cd5789ac5@brauner>/"
  - type: highlight
    title: "★ XFS 试水按范围排空 DIO：打洞不再阻塞整文件的并发读"
    meta: "〔11-05 02:12 北京〕· [RFC PATCH 0/6] fs: range-based admission for generation-drained DIO"
    points:
      - label: "定位"
        text: "文件系统并发层——同一 inode 上，hole punch（打洞）/间隙追加与并发读互相阻塞，现在靠整把 IOLOCK 排空在途 DIO（直接 I/O）。"
      - label: "做法"
        text: "引入按范围的代际排空：文件系统用 per-inode drain mutex 串行化兼容的打洞操作，seqcount latch 发布排除范围并翻转 DIO 代计数，旧代请求完成即唤醒排空者；不重叠的读全程无需等待。"
      - label: "效益"
        text: "并发读写争用下 XFS 读吞吐与 P99 延迟明显改善，纯读场景也白赚约 2-5%；不 opt-in 的文件系统零成本。"
    relevance: "RAW 视频大文件边写边整理、数据库/虚机镜像这类负载，吃的就是这种排空粒度。"
    link: "https://lore.kernel.org/linux-fsdevel/<cover.1793815542.git.vlovich@gmail.com>/"
  - type: divider
    label: "📰 driver-core"
    kind: section
  - type: highlight
    title: "★ devres 新增 UAF 运行时告警：unbind 时还有打开文件持有托管内存就 WARN"
    meta: "〔11-05 05:55 北京〕· [RFC PATCH 0/4] devres: warn about managed memory still held by open files at unbind"
    points:
      - label: "定位"
        text: "driver core 的 devres（托管资源）层——open file 可达的驱动状态（cdev、video_device 等）若用 devm 分配，文件比 unbind 活得久，下一次操作就是 UAF；这类 bug 一直在逐个驱动修（gpio 逻辑分析仪、cx231xx、xilinx_hwicap）。"
      - label: "做法"
        text: "新增 CONFIG_DEBUG_DEVRES_REFS：unbind 时在 devres_release_all() 前快照该设备的托管分配，遍历所有任务的 fd 表，发现打开的文件仍指向待释放内存就 WARN。"
      - label: "效益"
        text: "把潜伏的 UAF 变成开发期可见的告警；media 设备节点正是重灾区（cx231xx 到 7.4-rc1 仍有同款形态）。"
    relevance: "V4L2 的 /dev/video0「unbind 时还开着」是相机驱动经典坑，这个开关值得在调试内核里常开。"
    link: "https://lore.kernel.org/linux-media/<20261104215546.3990950-1-ca@modelmiser.com>/"
  - type: divider
    label: "📰 mm"
    kind: section
  - type: highlight
    title: "★ kswapd 学会主动解除 highatomic 保留：治「空转烧 CPU」顽疾"
    meta: "〔11-05 02:39 北京〕· [PATCH] mm, vmscan: make kswapd unreserve highatomic pageblocks"
    points:
      - label: "定位"
        text: "内存回收层——highatomic pageblock（给原子分配保留的页块）此前只有 direct reclaim 才会解除保留。"
      - label: "做法"
        text: "真实案例：KVM 宿主机内存几乎全被 1G 大页占满，一次压力尖峰触发保留后，某 NUMA 节点水位看似正常却永远 pgdat_balanced()=false，kswapd 空转烧 CPU；压力过后没有 direct reclaim，保留永远解不掉。补丁让 kswapd 自己也能 unreserve。"
      - label: "效益"
        text: "「kswapd 莫名 100%」类顽疾少一种成因；大页 + 网络突发负载场景的长稳性改善。"
    relevance: "边缘盒子跑视频业务加大页虚机正是这个场景，值得留意合入进度。"
    link: "https://lore.kernel.org/linux-mm/<20261104-kswapd-highatomic-unreserve-v1-1-38be5106adf5@kernel.org>/"
  - type: divider
    label: "📰 PCI"
    kind: section
  - type: highlight
    title: "★ dw-rockchip 系统挂起 v7：RK3576/RK3588 多板实测通过"
    meta: "〔11-05 02:56 北京〕· [PATCH v7 00/10] PCI: dw-rockchip: add system suspend support"
    points:
      - label: "定位"
        text: "Rockchip PCIe 主控驱动层——RK3576 平台系统挂起的最后一块短板，v7 已重基到 7.4-rc1。"
      - label: "做法"
        text: "10 个补丁实现完整 suspend/resume：VPCIE3V3 电源恢复、增强 LTSSM（链路训练状态机）控制、PME 关闭、L1SS 恢复标志修复；作者在多台 RK3576 与 RK3588 板上实测通过，并收集到 Shawn Lin 的 Reviewed-by。"
      - label: "效益"
        text: "Rockchip 设备合盖睡眠后 NVMe/网卡不再掉线；评审标签齐、版本成熟，合并相很高。"
    relevance: "RK3588 是相机链路的主平台——它的 PCIe 挂起恢复稳不稳，直接决定整机电源管理能不能开。"
    link: "https://lore.kernel.org/linux-pci/<20261104-rockchip-pcie-system-suspend-v7-0-6ae6875939a2@collabora.com>/"
  - type: more
    title: "更多动态"
    items:
      - text: "[PATCH 0/4] media: qcom: camss: Add SM8150 CAMSS support"
        time: "11-05 04:54"
        link: "https://lore.kernel.org/linux-media/<20261104-sm8150-v7-4-rc1-camss-v1-0-7a9534a9a22f@andrewgigena.dev>/"
      - text: "[PATCH 0/4] media: qcom: camss: fixes for SoCs without IOMMU, RDI and CSID1 streaming"
        time: "11-05 04:23"
        link: "https://lore.kernel.org/linux-media/<20261104202313.72494-1-allan@fatecpompeia.edu.br>/"
      - text: "[PATCH 0/7] drm/msm, media: define the UBWC buffer layout"
        time: "11-05 00:36"
        link: "https://lore.kernel.org/linux-media/<20261104-ubwc-format-docs-v1-0-389044012b4e@oss.qualcomm.com>/"
      - text: "[PATCH 0/3] media: i2c: ov8856: Power management fixes"
        time: "11-04 17:42"
        link: "https://lore.kernel.org/linux-media/<20261104-ov8856-pm-fixes-v1-0-1958b730ce66@tutamail.com>/"
      - text: "[PATCH v2] dma-buf/sw_sync: Avoid taking references to released fences"
        time: "11-05 06:41"
        link: "https://lore.kernel.org/linux-media/<CADZg-m0hnuZ+KpqkUgwZvkhjUdN24syvc8qxuR+oZC5rkJHSNw@mail.gmail.com>/"
      - text: "[PATCH v5 0/2] PCI: rockchip-host: Make the PERST# inactive delay configurable"
        time: "11-05 05:58"
        link: "https://lore.kernel.org/linux-pci/<20261104215848.2087944-1-ehbello@gmail.com>/"
      - text: "[PATCH v8 00/15] iommufd: TSM-backed virtual IOMMUs for confidential guests"
        time: "11-05 00:16"
        link: "https://lore.kernel.org/linux-pci/<20261104161632.3547423-1-aneesh.kumar@kernel.org>/"
      - text: "[PATCH v3 0/8] ovl: only sync what was written through the overlay"
        time: "11-05 04:45"
        link: "https://lore.kernel.org/linux-fsdevel/<20261104-b4-ovl-containerized-sync-v3-0-8daa20144f53@toxicpanda.com>/"
  - type: more
    title: "更多动态"
    items:
      - text: "[PATCH net-next v4 00/15] net: skbuff: follow-ups to the BUG_ON() removal"
        time: "11-05 04:47"
        link: "https://lore.kernel.org/netdev/<20261104-b4-skbuff-bug-on-followups-v4-0-b7ffeb364f5d@toxicpanda.com>/"
      - text: "[PATCH v1 00/15] Yunsilicon XSC ethernet and RDMA drivers"
        time: "11-04 23:57"
        link: "https://lore.kernel.org/netdev/<20261104155650.37053-1-tianx@yunsilicon.com>/"
      - text: "[PATCH net-next v2 0/4] net: dsa: qca8k: fix the MIB autocast and management frame handlers"
        time: "11-05 05:08"
        link: "https://lore.kernel.org/netdev/<20261104210757.467964-1-kuncy7@gmail.com>/"
      - text: "[PATCH 0/4] drm/ttm, drm/xe: Support partially backed-up ttm_tts"
        time: "11-05 04:14"
        link: "https://lore.kernel.org/dri-devel/<20261104201331.2462-1-thomas.hellstrom@linux.intel.com>/"
      - text: "[PATCH v2 00/27] landlock: Selftest fixes and cleanups"
        time: "11-05 05:08"
        link: "https://lore.kernel.org/linux-security-module/<20261104-selftests-refactor-v2-0-c52f23f7ce33@gmail.com>/"
      - text: "[PATCH 00/28] hazptr: shared-scan kthread, drain-assist, and stall detector"
        time: "11-05 00:55"
        link: "https://lore.kernel.org/linux-arch/<20261104165504.2430480-1-kunwu.chan@gmail.com>/"
      - text: "[RFC] PREEMPT_RT: livelock between lockless page cache lookup and the folio freeze->removal window"
        time: "11-04 11:45"
        link: "https://lore.kernel.org/linux-fsdevel/<de411f507b5f4f329ed3231cb824f014@xiaomi.com>/"
      - text: "[PATCH 0/2] ublk: don't let one stuck device block control of all ublk devices"
        time: "11-05 03:25"
        link: "https://lore.kernel.org/linux-block/<20261105-ublk-del-gendisk-hang-v1-0-913a91a4314d@gmail.com>/"
  - type: divider
    label: "📌 机制雷达：5 条跨域大改动"
    kind: primary
  - type: toc
    items:
      - label: "sysctl"
        text: "RFC 00/39：用类型化边界与上下文替换重载的 extra1/extra2 指针——proc 参数校验从约定俗成变成类型安全 · <a href=\"https://lore.kernel.org/linux-fsdevel/<01b45745-38e9-48b3-9ac5-b62e6d57db2b@linux.dev>/\">原文</a>"
      - label: "iommufd"
        text: "RFC 0/9：hypervisor external attach——允许 hypervisor 把设备外部挂接到 iommufd 域，机密计算与虚拟化交叉 · <a href=\"https://lore.kernel.org/linux-arch/<20261104170423.GR3889730@ziepe.ca>/\">原文</a>"
      - label: "kbuild"
        text: "v5 00/11：显著加速内核构建——增量编译链路的又一轮提速 · <a href=\"https://lore.kernel.org/rust-for-linux/<20261104-build-speedup-v5-0-0f6018be8dae@kernel.org>/\">原文</a>"
      - label: "memcg"
        text: "v4 0/8：dma-buf 的 cgroup 记账与 charge 转移——GPU/相机 buffer 的内存占用终于能算进 cgroup 限额 · <a href=\"https://lore.kernel.org/linux-media/<20261104-v2_20230123_tjmercier_google_com-v4-0-1819a017000b@redhat.com>/\">原文</a>"
      - label: "CoCo"
        text: "v9 00/14：机密计算 guest 的 host-shared 内存共享粒度分配器——AMD/ARM 机密虚机的内存管理底座 · <a href=\"https://lore.kernel.org/linux-media/<20261104164555.3555725-1-aneesh.kumar@kernel.org>/\">原文</a>"
  - type: divider
    label: "📖 本期概念速查"
    kind: primary
  - type: toc
    items:
      - label: "SCHED_DEADLINE"
        text: "内核最实时的调度类：按「运行时/周期」给任务预留 CPU 份额（EDF 调度 + CBS 限流），音视频/工控实时线程用它。"
      - label: "CBS"
        text: "恒定带宽服务器：deadline 任务本周期运行时用完即被节流、到补充点恢复——本次修复的两本「账」就是为它记的。"
      - label: "devres"
        text: "driver core 的托管资源机制：驱动 unbind 时自动释放绑定期分配的资源；被 open file 持有的状态绝不该放里面。"
      - label: "highatomic pageblock"
        text: "页分配器为原子上下文（如收包路径）保留的页块；保留后若不主动归还，会让 kswapd 误判水位、空转回收。"
      - label: "LTSSM"
        text: "PCIe 链路训练状态机：链路上电/恢复时要走完整训练流程，系统挂起恢复的核心就是让它正确重训。"
      - label: "DIO"
        text: "直接 I/O：绕过页缓存的文件读写；与打洞/截断等缓存侧操作之间必须「排空」在途请求才能保证一致性。"
  - type: closing
    tagline: "如果对你有用，点个赞，或转给需要的朋友。"
    source: "数据来源：lore.kernel.org（全内核 13 列表，数据截至 11-05 06:46 北京）· 北京时间"
---
