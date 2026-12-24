---
title: "PREEMPT_RT 落进 MIPS：最坏延迟 12ms→115µs；Kexec HandOver 同日三连加固"
date: "2026-12-25"
desc: "12-25 雷达：33 贴把 PREEMPT_RT 带上 MIPS，EyeQ5 最坏延迟 12ms→115µs；KHO 三连 14 贴焊死交接与 KASLR 边角；v7.5 合并窗持续。"
column: "daily"
tags: ["sched", "mm", "arch", "DRM", "media", "net", "PCI", "fs", "block"]
blocks:
  - type: hook
    text: >-
      今天值得花 3 分钟看两件事：<strong>PREEMPT_RT 版图扩到 MIPS</strong>——33 贴系列实测
      最坏延迟 12ms→115µs；以及 <strong>Kexec HandOver 同日三连</strong>，14 贴把 kexec
      交接与早期启动的边角漏洞挨个焊死。

  - type: image
    src: "http://kernelplayer.oss-cn-beijing.aliyuncs.com/kernel-blog/2026-12-25/cover.png"
    alt: "封面 · 12月25日 · MIPS 拿下 PREEMPT_RT 与 KHO 三连加固"

  - type: divider
    label: "📊 板块活跃度"
    kind: section
  - type: image
    src: "http://kernelplayer.oss-cn-beijing.aliyuncs.com/kernel-blog/2026-12-25/board-heat.png"
    alt: "板块活跃度条形图 · 12-25 近 24h"
  - type: paragraph
    text: >-
      近 24h 各板块真实计数：net 388 · DRM 221 · mm 111 · media 108 · fs 104 · rt 71 ·
      PCI 60 · block 27 · Rust 10 · LSM 10 · arch 9 · virtio 0（合计 1119）。
      <strong>合并窗第二日，PR 与修复节奏不减</strong>——rt 板块被 MIPS 33 贴大系列顶到前排，
      virtio T24 内零流量是低频板块常态。

  - type: divider
    label: "🎬 今日导读"
    kind: primary
  - type: toc
    items:
      - label: 头条
        text: MIPS 33 贴把 PREEMPT_RT 带进新架构——EyeQ5 最坏延迟 12ms→115µs
      - label: 头条
        text: Kexec HandOver 同日三连 14 贴——vmalloc 恢复、FDT 访问、KASLR 校验挨个焊死
      - label: 板块
        text: i915 DP symbol TG 19 贴、msm 色彩不再重排资源、iris 解码 drain、ntfs3 十贴、qdisc 销毁竞态
      - label: 机制
        text: iommu-ranges v9、NVIDIA vgsp 虚拟显卡 RFC、userns 权限边界、sched/cputime 计数冲刷
      - label: 合并窗
        text: v7.5 窗口持续——NFS client、gfs2、PCI、asm-generic、rust-i2c 等 PR 继续上路
      - label: 速查
        text: PREEMPT_RT、cyclictest、KHO、物理 KASLR、DP symbol TG

  - type: divider
    label: "💡 今日头条"
    kind: primary

  - type: headline
    title: "33 贴把 PREEMPT_RT 带进 MIPS：车载 SoC 最坏延迟 12ms→115µs"
    meta: "〔12-25 02:46 北京〕· [PATCH v2 00/33] MIPS: add PREEMPT_RT support · Bootlin"
    points:
      - label: 现状
        text: PREEMPT_RT（实时补丁集：把不可抢占临界区压到最小、中断处理强制线程化）已在 x86、arm64、riscv 等架构落地，MIPS 一直没开这个口子。
      - label: 痛点
        text: Mobileye EyeQ5/EyeQ6H 这类车载与工业 SoC 跑标准内核，cyclictest 最坏延迟在 12ms/35ms 量级——对实时控制回路不可接受，却一直没有成体系的上游修复。
      - label: 方案
        text: Bootlin 的 Théo Lebrun 通读 arch/mips，33 贴分五类：13 贴把各处自旋锁换 raw spinlock；7 贴修原子上下文（总线错误先开中断再发 SIGBUS 等）；7 贴修中断线程化（kthreadd 就绪前注册的中断打 IRQF_NO_THREAD）；4 贴修 KVM（GPA 页表释放、hrtimer 硬中断上下文、wired TLB 数组挪到 vCPU 创建时分配）；最后打开 Kconfig 允许 PREEMPT_RT。
      - label: 为什么
        text: 思路是「通读架构代码、把 glaring 问题一次扫清」，而不是只修自己用到的最小集——作者明确说大部分补丁超出自用需求，平台相关的修复属理论推断，标了星号的才在他的硬件上实测过。
      - label: 效益
        text: 实测 EyeQ5 最坏延迟 12ms→115µs、EyeQ6H 35ms→190µs（cyclictest -m -S -p90 -i200，混合负载 hackbench/mbw/iperf3），提升两个数量级。
      - label: 下一步
        text: v2 已吸收 sashiko、Sebastian、Florian 的评审意见；作者预告 MIPS hotplug 修复与 MACB IRQ 改进随后就到；合并要走 mips 与 rt-devel 两侧维护者。
    verdict: RT 这两年从「把老架构修干净」转向「给新架构开门」，这 33 贴是教科书式的架构接入——先扫雷、再开口子。
    link: "https://lore.kernel.org/linux-rt-devel/<20261224-rt-mips-preempt-rt-v2-0-be8ce9341ef3@bootlin.com>/"

  - type: headline
    title: "Kexec HandOver 同日三连：14 贴焊死交接数据、FDT 与 KASLR 的边角"
    meta: "〔12-25 04:28 北京〕· [PATCH v1 0/7] kho: fix vmalloc restore and harden early boot（等三系列） · Pasha Tatashin"
    points:
      - label: 现状
        text: Kexec HandOver（KHO）是 kexec 重启时把指定内存与状态（vmalloc 页面、memblock 保留、FDT 属性）原样交接给新内核的机制，是 live update（不中断业务的内核热升级）的地基，代码住在 liveupdate/next 分支。
      - label: 痛点
        text: 交接数据对继任内核是「盲信输入」：vmalloc 恢复失败漏释放页面、NR_VMALLOC 计数失真；FDT 里 64 位属性可能非对齐；memmap= 解析遇畸形条目直接停摆；KASLR 选槽前不校验 bootmem 数组——畸形交接记录能把早期启动带进沟里。
      - label: 方案
        text: 三连共 14 贴：0/7 修 vmalloc 恢复泄漏并校验 bootmem 与 KASLR 槽位；0/3 用 get_unaligned() 读 64 位 FDT 属性、清过期 kho 属性；0/4 修 memmap 解析四个边角（越过畸形条目继续解析、地址 0 起点的排除项、类型转换不进 KASLR）。
      - label: 为什么
        text: "按「有效数据也会踩的 bug 优先」排序——前两个 vmalloc 修复带 Fixes: 标签；加固类补丁刻意不带 tag，定位是抵御畸形记录而非修现存 bug，回传口径清楚。"
      - label: 效益
        text: KHO 从「能跑」走向「扛造」；同日 liveupdate v3 把传入会话状态暴露到 sysfs（chrisdown 参与评审），这条热升级链路整体在往可用推进。
      - label: 下一步
        text: 系列基于 liveupdate/next 等 review；memmap 与 KASLR 部分不依赖 KHO 主线化，可独立走 x86/boot 先合。
    verdict: 同一天作者三连、总计 14 贴全在 KHO/早期启动一线——机制还没进主线，先把地基里的暗雷扫一遍，这个节奏很稳。
    link: "https://lore.kernel.org/linux-mm/<20261224202839.438231-1-tatashin@kernel.org>/"

  - type: divider
    label: "📰 DRM"
    kind: section

  - type: highlight
    title: "i915 DP symbol TG v8：19 贴给 DP 链路换上符号级时序生成"
    meta: "〔12-24 17:02 北京〕· [PATCH v8 00/19] drm/i915/dp: Add support for the DP symbol based timing generator"
    points:
      - label: 定位
        text: i915 显示侧 / DP 链路时序——把链路时序的生成粒度从固定表换成符号（symbol）级。
      - label: 做法
        text: v8 共 19 贴：为 SST/MST 带宽计算引入 symbol TG 参与、按活动 PLL 选 Data M/N、音频侧配置 Hblank Early、DPLL 增加 SSC 查询钩子，并留 debugfs 开关可关。
      - label: 效益
        text: 高带宽模式（DSC 组合、MST 多流）的时序调度更精细；到 v8 仍在快速迭代，review 密度说明维护方在推。
    relevance: 做显示链路带宽/时序调试的人，这套机制会影响以后看 DP M/N 的方式。
    link: "https://lore.kernel.org/dri-devel/<20261224-vlk-64036-dp-symbol-tg-v8-0-c193173c6215@intel.com>/"

  - type: highlight
    title: "msm 色彩管理不再触发资源重排：CTL/LM swap 问题 v5 定稿冲刺"
    meta: "〔12-25 02:28 北京〕· [PATCH v5 0/4] drm/msm: fix CTL/LM swap on color management changes"
    points:
      - label: 定位
        text: msm DPU 资源分配 / 改色彩管理（CTM）时会错误触发 CRTC 资源重新分配，导致 mixer 状态串位。
      - label: 做法
        text: DSPP 与 mixer 的绑定关系固定保留；重分配时清陈旧 mixer 状态；色彩变化不再重排资源；顺手删掉 atomic_check 里的 CTM 临时补丁。
      - label: 效益
        text: 调色彩不再引发显示资源抖动；v5 已收 Qualcomm 侧评审回复，进入打磨后期。
    relevance: 做高通显示栈的人直接相关；这也是「状态机清理优先于打补丁」的好样本。
    link: "https://lore.kernel.org/dri-devel/<20261224-dpu-no-resource-swap-v3-v5-0-986dfb46f037@softbase.tech>/"

  - type: highlight
    title: "RK3576 HDMI 供电链补齐：hdptx PHY 学会自己管电源"
    meta: "〔12-24 21:07 北京〕· [PATCH 0/6] phy: rockchip: samsung-hdptx: Describe and manage the PHY supplies"
    points:
      - label: 定位
        text: RK3576 显示链路 / HDMI PHY 供电此前在设备树与驱动里都没被描述，靠运气上电。
      - label: 做法
        text: dt-binding 给 rk3588/rk3576 hdptx PHY 补 supplies 属性；PHY 驱动自己管理供电；dw_hdmi_qp 绑定期间保持 PHY 初始化；RK3576 EVB1/EVB2 与 Khadas Edge 2L 三块板子补上供电描述。
      - label: 效益
        text: HDMI 输出在 RK3576 上从「碰巧能用」变成「有据可依」。
    relevance: 瑞芯微平台显示相关——RK3588 用的正是同族 samsung-hdptx PHY，改动贴脸。
    link: "https://lore.kernel.org/dri-devel/<20261224-rk3576-hdmi-supplies-v1-0-de2670cf7eb9@flipper.net>/"

  - type: divider
    label: "📰 media"
    kind: section

  - type: highlight
    title: "iris v2：Gen1 解码器 drain 不再卡、序列没变不重启"
    meta: "〔12-24 18:52 北京〕· [PATCH v2 0/4] media: iris: fix Gen1 decoder drains and unneeded restarts"
    points:
      - label: 定位
        text: Qualcomm iris 视频解码驱动 / Gen1 硬件的 drain（排空）流程——seek 与切分辨率时容易卡死或多重启。
      - label: 做法
        text: 每次 drain 结束都返回 LAST buffer；V4L2_DEC_CMD_START 结束 drain 时重排 DPB；drain 期间暂存输入；序列未变化就不重启解码。
      - label: 效益
        text: 修复 seek/换分辨率场景的卡顿与帧丢失；同日 venus 侧也在讨论把 iris 已接手的平台从 venus 里撤下——高通视频栈两代驱动交接在收尾。
    relevance: 做 V4L2 状态机的人值得看这组状态转换的写法。
    link: "https://lore.kernel.org/linux-media/<20261224-iris-gen1-seq-unchanged-v2-0-82cafe095ddd@rapaille.org>/"

  - type: divider
    label: "📰 mm"
    kind: section

  - type: highlight
    title: "zswap 启用时 swap 优先选非满聚簇"
    meta: "〔12-25 02:15 北京〕· [PATCH v3] mm, swap: prefer nonfull clusters when zswap is enabled"
    points:
      - label: 定位
        text: swap 分配层 / zswap 场景下聚簇（cluster）选择策略与碎片。
      - label: 做法
        text: zswap 启用时优先挑选非满 cluster 分配，让回写与回收路径更顺。
      - label: 效益
        text: 降低 zswap 场景的碎片与回写抖动；v3 在收尾讨论中。
    relevance: 做内存回收与 swap 路径调优的人直接相关。
    link: "https://lore.kernel.org/linux-mm/<CAMgjq7AV3vHhZ=uJU8EVf2839q1KvU41UY71poidm_De=01wWg@mail.gmail.com>/"

  - type: highlight
    title: "内存热拔不再卡死在硬件中毒的大 folio 上"
    meta: "〔12-24 19:04 北京〕· [PATCH] mm/memory_hotplug: handle hwpoisoned large folios in do_migrate_range()"
    points:
      - label: 定位
        text: 内存热插拔迁移路径 / 遇到 hwpoison（硬件标记的中毒页）的大 folio 时的处理缺口。
      - label: 做法
        text: do_migrate_range() 识别中毒大 folio 并绕开，不再无脑迁移。
      - label: 效益
        text: 热拔操作不会被中毒页卡死，RAS 场景更稳。
    relevance: 服务器内存维护（热拔、离线）链路上的实际坑位修复。
    link: "https://lore.kernel.org/linux-mm/<20261224110420.1256975-1-zyhengzhang@gmail.com>/"

  - type: divider
    label: "📰 net"
    kind: section

  - type: highlight
    title: "qdisc 销毁期竞态两连修：定时器与 backlog 各自归位"
    meta: "〔12-25 04:45 北京〕· [PATCH net 0/2] net/sched: fix qdisc destroy-time timer and backlog races"
    points:
      - label: 定位
        text: 流量控制（tc）/ qdisc 销毁路径的定时器与 backlog 统计竞态。
      - label: 做法
        text: sfq 的扰动重哈希与 reset 串行化；backlog 汇总在已分离的父节点处止步。
      - label: 效益
        text: 消除销毁期的 UAF 隐患与统计错乱；属 net 紧急修复通道。
    relevance: 跑复杂 tc 策略的网关场景建议关注进展。
    link: "https://lore.kernel.org/netdev/<SER-QDTR.v1.r0.20261224151213@mojatatu.com>/"

  - type: divider
    label: "📰 PCI"
    kind: section

  - type: highlight
    title: "AMD 给 FPGA PCIe 端点提出 DT overlay 方案（RFC）"
    meta: "〔12-25 02:51 北京〕· [RFC PATCH 0/2] misc: Add AMD PCIe FPGA endpoint driver using DT overlays"
    points:
      - label: 定位
        text: PCI endpoint（端点）侧 / FPGA 加速卡的描述方式——设备身份目前得靠内核硬编码。
      - label: 做法
        text: PCI 核心为 AMD/Xilinx 端点（0x5720）自动创建 OF 节点，再用 DT overlay 动态挂上端点驱动。
      - label: 效益
        text: FPGA 端点即插即描述，免去为每块卡改内核；RFC 阶段，接口形态还可议。
    relevance: 做 FPGA 加速卡/自定义端点的人，这条路线值得提前表态。
    link: "https://lore.kernel.org/linux-pci/<20261224185051.160503-1-devegali@amd.com>/"

  - type: divider
    label: "📰 fs"
    kind: section

  - type: highlight
    title: "ntfs3 十贴：分配器、压缩文件与日志重放一轮整修"
    meta: "〔12-24 21:38 北京〕· [PATCH 00/10] fs/ntfs3: allocation, compressed files and log replay"
    points:
      - label: 定位
        text: NTFS3 文件系统 / 簇分配、压缩文件读取与日志重放三块。
      - label: 做法
        text: 移除 prealloc 挂载选项；压缩文件支持 fiemap；直接写失败恢复原大小；日志重放正确处理零填充的 redo/undo 数据。
      - label: 效益
        text: 压缩文件读取与异常恢复的正确性提升；Paragon 在持续维护节奏里。
    relevance: 用 Linux 读写 NTFS 双系统盘的人直接受益。
    link: "https://lore.kernel.org/linux-fsdevel/<20261224133825.4748-1-almaz.alexandrovich@paragon-software.com>/"

  - type: divider
    label: "📰 block"
    kind: section

  - type: highlight
    title: "分区写 plug 错误处理 v6：越界写在 plug 前拦下"
    meta: "〔12-24 21:01 北京〕· [PATCH v6 0/3] block: fix zone write plug error handling"
    points:
      - label: 定位
        text: ZNS/SMR 分区块设备 / 写 plug（zone write plug）错误路径。
      - label: 做法
        text: 修正最后一个小区容量计算；超过分区容量的写在 plug 之前直接拒绝；bio 失败时正确处理 plug 错误。
      - label: 效益
        text: 越界写不再卡死写 plug；v6 说明这条错误路径被反复打磨过。
    relevance: 玩 ZNS SSD 的人关注；错误路径是普通用户最容易踩的。
    link: "https://lore.kernel.org/linux-block/<20261224130101.599720-1-mc@raidlab.org>/"

  - type: more
    title: "更多动态 · 核心与架构"
    items:
      - text: "[PATCH v3 0/2] perf: 修复 ctx->task 的 use-after-free"
        time: "12-25 05:57"
        link: "https://lore.kernel.org/lkml/<20261224215738.418632-1-tristmd@gmail.com>/"
      - text: "[PATCH 0/3] KVM: nVMX: 修 SMM 下无当前 VMCS 时的 KVM_SET_NESTED_STATE"
        time: "12-25 01:50"
        link: "https://lore.kernel.org/lkml/<20261224-kvm-nvmx-smm-vmxon-v1-0-4be7f5c5a435@ahmedabdelfattah.dev>/"
      - text: "[PATCH 0/4] iommu/arm-smmu-qcom: 为 SDM630 MMSS SMMU 投票互联总线路径"
        time: "12-25 01:38"
        link: "https://lore.kernel.org/lkml/<20261224-sdm630-mmss-smmu-path-v1-0-59eb5f9fc6d7@gmail.com>/"
      - text: "[PATCH v4 0/7] IPQ8074 引入 APSS CPRv4 调压支持"
        time: "12-25 00:46"
        link: "https://lore.kernel.org/lkml/<20261224164554.970498-1-robimarko@gmail.com>/"
      - text: "[PATCH v2 0/4] wifi: mt76: mt7663s 修 WoWLAN 下系统挂起"
        time: "12-25 02:43"
        link: "https://lore.kernel.org/lkml/<20261224-rbrue-sheldon-upstreaming-mt76-sdio-suspend-v2-0-1ee107d895d8@gmail.com>/"
      - text: "[PATCH] landlock: 官方文档推荐 Rust 与 Go 用户态库"
        time: "12-25 02:36"
        link: "https://lore.kernel.org/linux-security-module/<ay1h46LbfEXzKyV9@suesslenovo>/"
      - text: "CLONE_CLEAR_NNP 讨论继续：userns 权限边界集方案"
        time: "12-25 06:21"
        link: "https://lore.kernel.org/linux-fsdevel/<ay2a7POv4chOaMaX@hallyn.com>/"
      - text: "[PATCH 0/2] PCI: acpiphp: 处理覆盖全部功能的通配 _ADR"
        time: "12-24 17:36"
        link: "https://lore.kernel.org/linux-pci/<20261224093611.1563820-1-zhangzihao@hieco.com.cn>/"

  - type: more
    title: "更多动态 · 网络/文件/块层"
    items:
      - text: "[PATCH net v7] ipv6: 给路由头递归加上界"
        time: "12-25 05:30"
        link: "https://lore.kernel.org/netdev/<20261224-ipv6-rthdr-bound-v7-v7-1-c79b075e5a85@certik.com>/"
      - text: "[PATCH RFC net-next] net: quic: 初版 inet_diag 支持"
        time: "12-24 18:06"
        link: "https://lore.kernel.org/netdev/<20261224100620.33781-1-nsvatoslav515@gmail.com>/"
      - text: "[PATCH net v10] tls: rx_list 上暂存的解密记录计入 socket 内存"
        time: "12-25 06:06"
        link: "https://lore.kernel.org/netdev/<CAFaZ9eq0EpQBFeX68nVXLw-Q3Tc0KAU=ZDg4avZAC8f1nx0VHg@mail.gmail.com>/"
      - text: "[PATCH v10] fuse: 避免 inode 驱逐时触碰已拆 DAX 页（当日 v3→v10 七连版）"
        time: "12-24 17:22"
        link: "https://lore.kernel.org/linux-fsdevel/<20261224092216.7588-1-zhuruofan.zrf@alibaba-inc.com>/"
      - text: "[PATCH v4] hfs: 删除后不再复用已占用 CNID"
        time: "12-25 02:49"
        link: "https://lore.kernel.org/linux-fsdevel/<20261224184921.772709-1-hengyul@cs.unc.edu>/"
      - text: "[PATCH v4 0/3] rbd: 新增 「full-force」 解映射选项"
        time: "12-24 09:32"
        link: "https://lore.kernel.org/linux-block/<1798075919.6B2C760F.000.4jvrv31qxFz3sxB@fangwg01>/"
      - text: "[PATCH 3/4] media: qcom: camss: 增加 SM8350 CAMSS 支持"
        time: "12-24 16:41"
        link: "https://lore.kernel.org/linux-media/<20261224084045.1345-1-arthur.woimbee@gmail.com>/"
      - text: "[PATCH v6 0/3] drm/fb-helper: 让熄屏输出在 restore 与翻页间保持关闭"
        time: "12-25 03:21"
        link: "https://lore.kernel.org/dri-devel/<cover.1798137943.git.j@gnu.org>/"

  - type: divider
    label: "⚙️ 机制雷达"
    kind: primary
  - type: toc
    items:
      - label: iommu-ranges v9
        text: "设备树给单个设备声明 IOMMU 地址窗口，已到 v9（四贴） <a href=\"https://lore.kernel.org/linux-media/<20261224-add_iommu_ranges-v9-0-9bf2b7ef71c7@oss.qualcomm.com>/\">原文</a>"
      - label: NVIDIA vgsp RFC
        text: "为 GSP 显卡提出 mediated vGPU（vgsp）虚拟化方案，讨论刚起 <a href=\"https://lore.kernel.org/dri-devel/<1c8f3bb7-d04e-429c-8f46-6588f7d75ee6@nvidia.com>/\">原文</a>"
      - label: userns 权限边界
        text: "user namespace 引入 capability bounding set，CLONE_CLEAR_NNP 方案讨论中 <a href=\"https://lore.kernel.org/linux-fsdevel/<ay2a7POv4chOaMaX@hallyn.com>/\">原文</a>"
      - label: sched/cputime
        text: "vtime 挂起计数在任务退出与 TASK_DEAD 时统一冲刷（v2） <a href=\"https://lore.kernel.org/linux-mm/<ceefbddb-50b1-4b62-b6f7-b7182b3bd539@inria.fr>/\">原文</a>"

  - type: divider
    label: "📖 本期概念速查"
    kind: primary
  - type: toc
    items:
      - label: PREEMPT_RT
        text: "实时补丁集：把不可抢占的部分（自旋锁临界区、硬中断处理）压到最小——锁换 raw spinlock、中断处理线程化，让「事件到任务运行」的延迟可预测。"
      - label: cyclictest
        text: "实时性的标准量测工具：以指定优先级周期性唤醒，统计每次的实际延迟，专抓最坏情况——本次 MIPS 实测即用它跑出 115µs/190µs。"
      - label: KHO
        text: "Kexec HandOver：kexec 换内核时把指定内存与状态（vmalloc 页、保留内存、FDT 属性）原样交接给新内核的机制，是 live update 热升级的地基。"
      - label: 物理 KASLR
        text: "内核镜像每次启动加载到随机物理地址，抬高利用门槛；memmap= 启动参数会约束可选槽位，解析错了随机化就歪。"
      - label: DP symbol TG
        text: "DisplayPort 链路上以符号为粒度生成时序的机制，替代固定时序表；本次 v8 系列让它参与 SST/MST 带宽计算、Data M/N 选择与音频 hblank 配置。"

  - type: closing
    tagline: "如果对你有用，点个赞或转给需要的朋友。"
    source: "数据来源：lore.kernel.org（全内核 13 列表）· 数据截至 12-25 06:50 北京时间"
---
