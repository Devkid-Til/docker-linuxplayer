---
title: "XDP 多程序挂载吵到性能路线：JIT 映像顶住 dispatcher 循环；rkcif 学会从 MIPI 丢行中自愈"
date: "2026-12-13"
desc: "XDP 多程序挂载的路线之争有了数据；Rockchip rkcif 用行计数发现 MIPI 丢行并自愈；DW-DP v13 补齐 USB-C DP AltMode。"
column: "daily"
tags: ["net", "media", "DRM", "mm", "fs", "PCI", "LSM", "block", "arch", "sched"]
blocks:
  - type: hook
    text: >-
      今天两条主线：<strong>XDP 多程序挂载从「能跑」进入「怎么跑最快」的评审</strong>——Alexei 想把 JIT 直调映像砍掉改用 dispatcher 循环，
      Nikolay 用新基准证明映像仍有优势；以及 <strong>Rockchip rkcif 学会发现 MIPI 丢行并自动重启采集</strong>——相机长跑一夜后画面慢慢错位的 bug，有了内核侧的自愈路径。

  - type: image
    src: "http://kernelplayer.oss-cn-beijing.aliyuncs.com/kernel-blog/2026-12-13/cover.png"
    alt: "封面 · 12月13日 · XDP 多程序与 rkcif 丢行自愈"

  - type: divider
    label: "📊 板块活跃度"
    kind: section
  - type: image
    src: "http://kernelplayer.oss-cn-beijing.aliyuncs.com/kernel-blog/2026-12-13/board-heat.png"
    alt: "板块活跃度条形图 · 12-13 近 24h"
  - type: paragraph
    text: >-
      近 24h 各板块真实计数：net 435 · DRM 201 · mm 165 · fs 115 · media 87 · PCI 74 · block 34 · LSM 29 · rt 26 · arch 16 · Rust 8 · virtio 0（合计 1190；数据截至 12-13 06:23 北京）。
      与昨日相比全板块回落：DRM 561→201、net 842→435、mm 456→165、rt 136→26、Rust 121→8。
      周末窗口的邮件量约为前一天的一半，但机制级讨论没有停——XDP 多程序、jump_label 批量更新、block 去 RCU 都在推进。

  - type: divider
    label: "🎬 今日导读"
    kind: primary
  - type: toc
    items:
      - label: 头条
        text: XDP 多程序挂载进入设计评审——JIT 直调映像 vs dispatcher 循环，用数据定路线
      - label: 头条
        text: rkcif 从 MIPI 丢行中自愈——读行计数、连续两帧偏移就重启采集
      - label: media
        text: ON Semiconductor LC89821x VCM 新驱动；mali-c55 回指顺序修复
      - label: DRM
        text: Rockchip DW-DP v13 补 USB-C DP AltMode、RPM 与音频；Amlogic HDMI PLL 转 CCF
      - label: mm
        text: zram 按 16KiB 大块压缩 v6；init_on_free=1 去掉用户 folio 的重复清零
      - label: fs
        text: Integrity Digest Cache v7 的设计之争；fs/dax PMD 降级修复 v4
      - label: net
        text: virtio_net 在 resume 后恢复 XDP 与接收过滤器
      - label: 机制
        text: jump_label 批量更新 static key；block 去 RCU；arm64 fixmap TLB 批量失效

  - type: divider
    label: "💡 今日头条"
    kind: primary
  - type: headline
    title: "一张网卡要跑多个 XDP 程序：JIT 直调映像还是 dispatcher 循环，作者用基准数据顶住了简化提议"
    meta: "〔12-13 05:39 北京〕· [PATCH bpf-next 00/15] bpf, xdp: multi-program XDP attachment（评审续）"
    points:
      - label: 现状
        text: >-
          XDP 的挂载模型是「每个网卡、每个模式只能有一个程序」：用 netlink 挂，后来者悄悄顶掉前者；
          用 BPF_XDP link 挂，第一个持有者把其他人锁在门外。可 XDP 早已被负载均衡、DDoS 清洗、防火墙、CNI、观测等多个独立应用共用；
          用户态只能靠 libxdp dispatcher 用 freplace 串联——前提是所有人都走 libxdp 的约定，内核并不阻止别人替换 dispatcher。
          tc 侧的同类问题，已经用 tcx + bpf_mprog 以「内核仲裁的多程序挂载」解决。
      - label: 痛点
        text: >-
          多应用共享一块网卡时，没有内核层面的归属、顺序和自省：谁先挂、谁在前、谁把谁顶掉，全靠用户态约定。
          应用崩溃后的挂载残留、陌生程序替换 dispatcher，都是安全与运维上的真实风险。
      - label: 方案
        text: >-
          15 个补丁把 XDP 接入同一套模型：每个程序用自己的 bpf_link，新增 attach type BPF_XDP_INGRESS；
          顺序与查询复用 bpf_mprog（tcx/netkit 同款，支持 BPF_F_BEFORE/AFTER、revision 和 BPF_PROG_QUERY）；
          新增 XDP_NEXT verdict 把包交给下一个程序（最后一个返回 XDP_NEXT 等同 XDP_PASS）；
          核心通过 XDP_SETUP_PROG 装一个 wrapper 程序，驱动仍只看到一个普通 XDP 程序，bond 等 stacked 设备原样传播；
          旧的 netlink/BPF_XDP 程序保留独立槽位并最后运行，只有旧程序的设备完全不走 wrapper；
          成员用 RCU 发布的双缓冲快照，快路径只读一个指针、无锁无分配；另有 JIT 生成的直调映像（kernel/bpf/mprog.c），按架构门控，目前只启用 x86-64。
      - label: 为什么
        text: >-
          Alexei Starovoitov 质疑：成员既然能注册进 XDP dispatcher 做静态直调，C 循环也可以很快，何必再维护 JIT 映像和快照？
          建议把成员加进 dispatcher、像 tcx_run() 那样走 bpf_mprog_entry，顺带砍掉两条补丁。
          Nikolay 复测后给出数据：成员进 dispatcher 后，1/2/4/6 个程序的循环分别是 9.0/13.4/22.1/31.1 ns，v1 映像是 10.8/14.3/21.8/29.6 ns；
          去掉 xdp_clear_redirect() 的映像为 9.0/10.9/15.2/19.0 ns——程序越多差距越大。而且每个设备要占两个 dispatcher 槽位（BPF_DISPATCHER_MAX 为 48，24 个 veth 就占满）——把成员塞进 dispatcher 同样有代价。
          结论是 v2 保留映像，但吸收其余简化：去掉查询模式、BPF_XDP_LEGACY_PROG、CAP_NET_ADMIN 检查，删除 xdp_clear_redirect，接受 XDP_NEXT 作为 bpf_redirect_map 的回退，wrapper 删除失败时释放链。
      - label: 效益
        text: >-
          多个应用可以各自 attach、排序、查询，XDP 拥有与 tcx 相同的所有权模型；驱动零改动；
          x86-64 上多程序开销可以接近单程序（映像路径每多一个程序约 2 ns）。
          对只会用一段逻辑做转发/清洗/采样的部署，这是把「合并成巨型程序」变成「按职责拆分」的前提。
      - label: 下一步
        text: >-
          系列与 net-next 里 Jakub 的 dev_xdp_* 改动（dev_xdp_set_link/dev_xdp_set_prog 上移）有 1 处文本冲突。
          Nikolay 先以为只能等 7.5-rc1，随后确认冲突可避免：保持 dev_xdp_install 原样、只加 early return，v2 即可无冲突合入；
          他将 rebase、复测后「明天」发 v2。arm64 因为 JIT 映像地址偏移放不进 s32，暂时走 C 循环，等内核内部调用形式或实测收益。
    verdict: >-
      这轮评审把一个性能直觉修正成了有数据的取舍：不是「不要映像」，而是「保留映像、砍掉其他复杂度」。
      多程序 XDP 是云网络组合式部署的地基，v2 明显更小，方向也更清楚了。
    link: "https://lore.kernel.org/netdev/<f6bf778d-0dc4-47c9-95c9-0d0ef48fcf33@blackwall.org>/"

  - type: headline
    title: "MIPI 丢一行，画面从此慢慢错位：rkcif 现在能发现并主动重启采集"
    meta: "〔12-13 00:00 北京〕· [PATCH v2 0/6] media: rockchip: rkcif: recover from a lost MIPI line"
    points:
      - label: 现状
        text: >-
          Rockchip VICAP 的 MIPI DMA 按「配置的行数」结束一帧，而 sensor 的帧起始并不重置这个计数。
          CSI-2 链路上只要丢一行，后续每个 buffer 都由上一帧的尾和下一帧的头拼成；偏移为奇数时 Bayer 相位翻转，直到采集被重启才恢复。
      - label: 痛点
        text: >-
          这类故障在长时间流式后才偶发——作者在 RV1126 + IMX415 上跑了一夜才看到；把 D-PHY settle 时间缩短一秒就能稳定复现。
          驱动完全无感，用户看到的只是画面缓慢错位、偏色，排查成本极高。
      - label: 方案
        text: >-
          v2 六个补丁：1）stop 路径先停 capture 再停 source，并把 stop 路径上的 subdev mutex 换成保护共享中断寄存器的 spinlock；
          2）按 stream 使用的源写 MIPI 中断使能掩码（芯片复位值 27 个源全开）；
          3）打开 VICAP 错误中断并在 debugfs 计数；4）每帧起始读行计数，连续两帧出现偏移就沿现有 stop/start 路径重启流；
          5）按厂商驱动设置 MIPI DMA 写优先级；6）Synopsys dw-mipi-csi2rx 处理 err1/err2 中断并在 debugfs 分类计数。
      - label: 为什么
        text: >-
          不去猜「丢行」的每个来源，而是让硬件把看到的状态暴露出来（行计数、错误中断），再用现有的 stop/start 路径做最小恢复。
          RK3576 没有错误表和行计数，就保持原行为；RK3588/RK3568 的寄存器布局取自厂商内核，作者明确标注「未在此实测」。
      - label: 效益
        text: >-
          RV1126 上按补丁 4 的故障注入验证可自动恢复；RK3568 上 v1 的 stop 死锁已由报告者 Alex Mihaylov 验证修复；
          错误中断与行计数进入 debugfs，以后这类链路的丢包/错行有据可查。
      - label: 下一步
        text: >-
          v2 已按 Mehdi Djait、Michael Riesch 的评审意见收敛（stop 顺序、stream 掩码、spinlock 命名）；
          等 Rockchip 平台维护者进一步评审，RK3588/RK3568 的实测是最可能的下一轮问题。
    verdict: >-
      「错误可观测 + 最小恢复路径」是相机链路健壮性的正确姿势；作者主动标注未测试平台，让评审知道该在哪里要数据。
      对做 MIPI 相机的人，这个系列值得逐条读。
    link: "https://lore.kernel.org/linux-media/<cover.1797085955.git.daniel@makrotopia.org>/"

  - type: divider
    label: "📰 media"
    kind: section
  - type: highlight
    title: "ON Semiconductor LC89821x VCM 进主线：自动对焦马达又多一个通用驱动"
    meta: "〔12-13 04:04〕· [PATCH 0/2] media: i2c: Add ON Semiconductor LC89821x VCM driver"
    points:
      - label: 定位
        text: >-
          V4L2 I2C 子设备层的 VCM（Voice Coil Motor，音圈马达）驱动——负责镜头自动对焦的线圈电流控制。
      - label: 做法
        text: >-
          两个补丁：一是设备树 bindings，二是 I2C 驱动本身，走标准 V4L2 subdev 接口。
      - label: 效益或下一步
        text: >-
          又一颗 VCM 有主线驱动，模组 bring-up 时不用再背一棵厂商树；v1 刚投递，进入评审。
    relevance: >-
      VCM 与 sensor 同属一条 media pipeline，对焦链路可复用的驱动越多，新模组适配越轻。
    link: "https://lore.kernel.org/linux-media/<20261212-lc89821x-v1-0-6cf5f1e1f5e0@altlinux.org>/"

  - type: more
    title: "更多动态"
    items:
      - link: "https://lore.kernel.org/linux-media/<20261212144843.3796806-1-yuanfuxie@stu.pku.edu.cn>/"
        text: "media：mali-c55 在发布 video 节点前补好回指（0/2）"
        time: "12-12 22:48"
      - link: "https://lore.kernel.org/linux-media/<20261212035339.4046385-1-nirvanahyj@gmail.com>/"
        text: "media：exynos-gsc 修 selection 处理与校验（0/4）"
        time: "12-12 11:53"
      - link: "https://lore.kernel.org/linux-media/<20261212001916.12054-1-dev@ryangregg.com>/"
        text: "media：ipu6 的 IPU4P 硬件支持 RFC v2（0/12）"
        time: "12-12 08:19"
      - link: "https://lore.kernel.org/linux-media/<20261212075515.69048-1-lsa.uz@pm.me>/"
        text: "media：ST VD55G0 全局快门传感器 v5（0/6）"
        time: "12-12 15:55"

  - type: divider
    label: "📰 DRM"
    kind: section
  - type: highlight
    title: "Rockchip 的 USB-C DP AltMode 补最后几块：DW-DP v13 补 follow-up bridge、RPM 和音频"
    meta: "〔12-13 02:26〕· [PATCH v13 00/23] Synopsys DisplayPort Controller improvements for Rockchip platforms"
    points:
      - label: 定位
        text: >-
          Synopsys DesignWare DisplayPort bridge（RK3576/RK3588 的 DP 控制器）。最初上游的驱动没有音频、没有 runtime PM，
          USB-C DP AltMode 也缺 follow-up bridge（PHY、USB-C connector）这条链。
      - label: 做法
        text: >-
          23 个补丁三块：follow-up bridge 机制（参考 Qualcomm 驱动）、runtime PM（没插显示器时不白耗电）、
          单流传输音频；另含 DT bindings 与 sound DAI cells 修正。两条 USBDP 系列是软依赖。
      - label: 效益或下一步
        text: >-
          RK3588/RK3576 的 USB-C 接显示器/扩展坞可以走完整的 DP AltMode，音频随 DP 一起出；v13 已迭代 13 轮，成熟度较高。
    relevance: >-
      Rockchip 板子上「USB-C 一口出图 + 出声」的直接基础，做板级显示栈的人绕不开。
    link: "https://lore.kernel.org/dri-devel/<20261212-synopsys-dw-dp-improvements-v13-0-0570a9844237@collabora.com>/"

  - type: highlight
    title: "Amlogic 的 HDMI PLL 交给 CCF：18 个补丁把私有时钟树拆开"
    meta: "〔12-13 04:46〕· [PATCH RFC/RFT v2 00/18] clk: meson: gxbb: let CCF drive the HDMI PLL and the VPU VCLK tree"
    points:
      - label: 定位
        text: >-
          Amlogic meson 的显示时钟——HDMI PLL 与 VPU VCLK 目前由 drm/meson 私有代码直接编程，不在 Common Clock Framework 下，
          其它驱动看不见、也没法复用。
      - label: 做法
        text: >-
          18 个补丁把 PLL/VCLK 转成 CCF 时钟提供者：视频 PLL 分频器支持 set_rate/determine_rate、HDMI PLL 支持分数模式、
          修复 PLL 回滚时的无限递归、DT 增加 clocks 属性、drm/meson 改用 CCF，并保留旧 DT 的兼容查找。
      - label: 效益或下一步
        text: >-
          时钟树可见、可复用、可调试，为更高带宽的 HDMI 模式铺路；RFC/RFT 阶段，需要 Amlogic 板子实测反馈。
    relevance: >-
      显示时钟是 HDMI 稳定性的地基，CCF 化是架构上正确的一步。
    link: "https://lore.kernel.org/dri-devel/<20261212-aml_pll_clock-v2-0-e23b60e8a3d8@aliel.fr>/"

  - type: divider
    label: "📰 mm"
    kind: section
  - type: highlight
    title: "zram 按 16KiB 大块压缩：mTHP 不再被拆成 4KiB 小块"
    meta: "〔12-12 19:06〕· [RFC PATCH v6 0/4] zram/zsmalloc: multi-page compression for large folios"
    points:
      - label: 定位
        text: >-
          zram/zsmalloc 的压缩粒度——mTHP 换出时总被拆成 nr_pages 个 4KiB 块，压缩率与 CPU 效率都损失在这个粒度上。
      - label: 做法
        text: >-
          zsmalloc 支持把大 folio 按 2 的 order（默认 2，即 16KiB）切块：16KiB folio 压成一个块，64KiB folio 压成四个块；
          连续 slot 组成 multi-page group，head slot 持有位锁与对象句柄；zram 据此压缩/解压；swapin 时 order-2 分配失败的回退允许 reclaim。
      - label: 效益或下一步
        text: >-
          Pixel 6 微信语料实测：lz4 换出 -14.8%、换入 -17.6%，zstd 换出 -20.4%、换入 -25.6%；对象数下降约 74%，
          部分解压从 235k 次降到 218 次。代价是 zsmalloc 内部碎片在极端合成用例最多 +5%；v6 仍是 RFC。
    relevance: >-
      手机与瘦终端的内存压缩直接受益；mTHP 普及后，「大块压缩」会越来越重要。
    link: "https://lore.kernel.org/linux-mm/<20261212110548.2540976-1-nzzhao.sigma@gmail.com>/"

  - type: highlight
    title: "init_on_free=1 不再重复清零用户 folio：多页分配释放路径提速"
    meta: "〔12-13 00:32〕· [PATCH 0/2] mm: Skip zeroing user folios under init_on_free=1"
    points:
      - label: 定位
        text: >-
          init_on_free=1 的释放路径——用户页释放时会被 folio_zero_user() 清零，但这些页在重新交给用户前本来就会再清零，等于做两遍。
      - label: 做法
        text: >-
          两个补丁整理 user_alloc_needs_zeroing() 的注释与流程，并把 folio_zero_user() 用 !want_init_on_free() 守卫；
          在 Pixel（Tensor G3～G6）上用 mmap(MAP_POPULATE) 基准测量，安全语义仍由分配侧保证。
      - label: 效益或下一步
        text: >-
          arm64 上 mTHP 64KiB 提速 1.2～1.8 倍，PMD 2MiB 提速 2.3～8.4 倍（冷启动最高 8.36 倍）；
          系列基于 6.12 回移测量，主线评审中。
    relevance: >-
      init_on_free 是加固内核的常见开关，释放路径的常数开销会落在所有进程退出与 munmap 上。
    link: "https://lore.kernel.org/linux-mm/<117514fe-739b-41a8-8a51-8a6725bd6169@kernel.org>/"

  - type: divider
    label: "📰 net"
    kind: section
  - type: highlight
    title: "virtio_net 在 resume 后找回自己的 XDP 和接收过滤器"
    meta: "〔12-12 22:07〕· [PATCH net v2 0/3] virtio_net: restore the receive filters and XDP on resume"
    points:
      - label: 定位
        text: >-
          virtio_net 的电源恢复路径——suspend/resume 后设备侧的接收过滤器与 XDP 程序状态可能丢失。
      - label: 做法
        text: >-
          v2 三个补丁：恢复 receive filters；让 XDP 程序跨 suspend 保持。
      - label: 效益或下一步
        text: >-
          虚拟机休眠/热迁移恢复后不用重新下发过滤规则与 XDP；走 net 修复通道。
    relevance: >-
      virtio-net 是云主机与虚拟化的第一块网卡，恢复语义影响所有 guest。
    link: "https://lore.kernel.org/netdev/<20261212140643.47640-1-yanhaishuang@cmss.chinamobile.com>/"

  - type: divider
    label: "📰 fs"
    kind: section
  - type: highlight
    title: "内核要在 LSM 钩子里开文件查摘要表：Integrity Digest Cache 的设计之争"
    meta: "〔12-13 04:24〕· Re: [PATCH v7 00/20] fs: Introduce the Integrity Digest Cache（评审）"
    points:
      - label: 定位
        text: >-
          IMA/IPE 等完整性子系统的「摘要清单」——今天要么把全部清单常驻内存，要么没法在任意文件打开、exec、mmap 的钩子里按需查询。
      - label: 做法
        text: >-
          v7 用 20 个补丁引入内核内的 digest cache：按需从文件系统加载摘要表，可随 inode 回收，
          用 fsnotify 与 xattr 世代号处理失效。
      - label: 效益或下一步
        text: >-
          争议核心：Eric Biggers 认为在任意 VFS/LSM 钩子里由内核打开文件、遍历目录、加载模块，会带来重入和锁问题，
          主张改成用户态显式「推送」；作者回应旧方案（IMA Digest Lists）必须全量常驻内存，效率低。
          这是设计方向之争，短期不会有结论。
    relevance: >-
      完整性/安全启动链路的设计风向，落在 fs 与 LSM 的交界处，做安全模块的人值得跟。
    link: "https://lore.kernel.org/linux-fsdevel/<20261212202451.GA8422@quark>/"

  - type: highlight
    title: "DAX 共享读不再替换已有项：v4 修 PMD 降级与缺页语义"
    meta: "〔12-13 03:28〕· [PATCH v4 0/2] fs/dax: fix PMD downgrade on PTE CoW and shared read fault replacement"
    points:
      - label: 定位
        text: >-
          DAX 缺页路径——PMD 级大页在 PTE CoW 写缺页时如何降级，以及共享读缺页遇到已有 DAX 项时的处理。
      - label: 做法
        text: >-
          v4 两个补丁：PTE CoW 写缺页时正确降级 PMD 项；读缺页不再替换已有的共享 DAX 项。
      - label: 效益或下一步
        text: >-
          减少大页映射被错误拆分的性能损失，以及共享映射被覆盖导致的不一致；v4 评审中。
    relevance: >-
      持久内存/DAX 是存储栈的边角地带，但这种边角 bug 往往最难复现。
    link: "https://lore.kernel.org/linux-fsdevel/<20261212-dax-shared-read-v2-v4-0-3de41170dc3a@echophase.com>/"

  - type: more
    title: "更多动态"
    items:
      - link: "https://lore.kernel.org/linux-pci/<20261212-b4-sg2042-port-services-v2-0-1743d0a56c9a@iscas.ac.cn>/"
        text: "PCI：在 Sophgo SG2042 根端口及其下禁用原生 PCIe port services v2"
        time: "12-12 21:41"
      - link: "https://lore.kernel.org/linux-security-module/<20261212212049.3904104-1-jarkko@kernel.org>/"
        text: "LSM：keyctl 增加可选的 CONFIG_ASYMMETRIC_KEY_PKEY v2"
        time: "12-13 05:24"
      - link: "https://lore.kernel.org/linux-arch/<20261212110432.59937-1-mhiramat@kernel.org>/"
        text: "arch：kprobes 修 optprobe 冷却、复用与 disarm 后的 enable v6"
        time: "12-12 21:34"
      - link: "https://lore.kernel.org/linux-rt-devel/<20261212085118.67875-1-shanshanzhang711@gmail.com>/"
        text: "rt：Hi6421v600 让 IRQ chip 访问满足 RT（0/3）"
        time: "12-12 16:51"
      - link: "https://lore.kernel.org/linux-fsdevel/<20261212074308.558818-1-hi@tychen.cc>/"
        text: "sched/fs：flock 争用时推进 cgroup 组运行时间 RFC（0/2）"
        time: "12-12 15:43"
      - link: "https://lore.kernel.org/rust-for-linux/<20261213041004.P0uwNVqi-lkp@intel.com>/"
        text: "Rust：workqueue 抽象 v5 的构建机器人反馈"
        time: "12-13 04:20"
      - link: "https://lore.kernel.org/linux-fsdevel/<20261212170915.92524-1-thdwjdgkr123@gmail.com>/"
        text: "fs：hfs/hfsplus 损坏卷在 remount 后保持只读 v2"
        time: "12-13 01:11"
      - link: "https://lore.kernel.org/linux-mm/<20261212091933.58467-1-baohua@kernel.org>/"
        text: "mm/mglru：在 mm_list->lock 下重置 Bloom 过滤器，修内存泄漏"
        time: "12-12 17:19"

  - type: divider
    label: "📌 机制雷达：3 条跨域大改动"
    kind: primary
  - type: toc
    items:
      - label: jump_label 批量更新
        text: >-
          动态调试一次开关多条分支时，static key 逐条 text_poke 会产生大量 CAL IPI；
          v6 增加批量 API、同步 x86 队列上限、dyndbg 跨查询批量更新——空闲桌面墙钟时间快 5～6 倍、系统级 text-poke IPI 降约 234～253 倍。
          · <a href="https://lore.kernel.org/lkml/<20261212-jump-batch-261128-v6-0-3c6a1664e80e@gmail.com>/">原文</a>
      - label: block 去 RCU
        text: >-
          set->tag_list 的访问已由 set->quiesce_lock 串行化，v3 删掉多余的 RCU 保护，并给 blk_mq_tag_set 补锁上下文注释；
          Jens 要求 7.5-rc1 后在 for-7.5/block-post 上 rebase 再发。
          · <a href="https://lore.kernel.org/linux-block/<87cd7c16-8c55-4289-baaf-bf9327ec8802@kernel.dk>/">原文</a>
      - label: arm64 fixmap TLB 批量失效
        text: >-
          arm64 建线性映射时用 fixmap 逐页填 PTE；系列保留在 pte_set/clear_fixmap 内批量失效，把 TLB 刷新推迟到槽位复用前。
          Firecracker VM 生命周期基准在最高并发下提升 19.22%。
          · <a href="https://lore.kernel.org/linux-arch/<20261212031551.3120295-1-linu.cherian@arm.com>/">原文</a>

  - type: divider
    label: "📖 本期概念速查"
    kind: primary
  - type: toc
    items:
      - label: XDP_NEXT
        text: >-
          XDP 的新 verdict，表示「把这个包交给链上的下一个程序」；最后一个程序返回 XDP_NEXT 等同 XDP_PASS，类似 tcx 的 TCX_NEXT。
      - label: bpf_mprog
        text: >-
          内核管理多程序挂载的框架：顺序（BPF_F_BEFORE/AFTER）、revision、查询；tcx 与 netkit 已在用，本系列让 XDP 复用。
      - label: libxdp dispatcher
        text: >-
          用户态的 XDP 程序串联方案，靠 freplace 和固定状态工作，要求所有应用配合，内核无法仲裁。
      - label: JIT 直调映像
        text: >-
          内核 JIT 生成的包装程序，直接 call 每个成员，避免逐次间接调用的 retpoline/IBT 开销；目前只在 x86-64 启用。
      - label: VICAP
        text: >-
          Rockchip 平台的视频采集硬件块（rkcif 驱动）；其 MIPI DMA 按配置行数结束一帧，不随 sensor 帧起始重置。
      - label: D-PHY settle
        text: >-
          MIPI D-PHY 从低功耗态进入高速传输前的建立时间；过短会导致数据采样错误或丢行。
      - label: init_on_free
        text: >-
          内核加固选项：释放内存时清零，防止敏感数据泄漏给后续使用者；与 init_on_alloc 可独立配置。
      - label: fixmap
        text: >-
          内核的固定虚拟地址映射区，用于早期启动和临时映射；arm64 建线性映射时借它逐页填 PTE。

  - type: closing
    tagline: "如果对你有用，点个赞，或转给需要的朋友。"
    source: "数据来源：lore.kernel.org（全内核 13 列表）· 北京时间"
---
