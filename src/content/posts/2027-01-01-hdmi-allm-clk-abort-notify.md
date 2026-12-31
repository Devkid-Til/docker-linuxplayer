---
title: "HDMI 学会「自动降延迟」：ALLM 首次落进 DRM 核心；时钟框架会给「被否决的父切换」发中止通知"
date: "2027-01-01"
desc: "01-01 雷达：HDMI ALLM 11 贴首进 DRM 核心；clk 父切换被否决可发中止通知 v7 25 贴；TLS 卸载明文泄漏修复 v6；v7.5-rc1 修复 PR 集中上路。"
column: "daily"
tags: ["media", "DRM", "mm", "PCI", "net", "fs", "Rust", "LSM", "driver-core"]
blocks:
  - type: hook
    text: >-
      跨年夜的内核圈没休息，值得花 3 分钟看两件事：<strong>HDMI 自动低延迟模式（ALLM）首次落进 DRM
      核心</strong>——游戏设备接电视的「自动游戏模式」终于有了内核统一开关；以及 <strong>时钟框架学会「叫停」</strong>——父时钟切换被否决时，clk
      核心现在会向相关驱动发中止通知。

  - type: image
    src: "http://kernelplayer.oss-cn-beijing.aliyuncs.com/kernel-blog/2027-01-01/cover.png"
    alt: "封面 · 1月1日 · HDMI ALLM 进 DRM 核心与时钟中止通知"

  - type: divider
    label: "📊 板块活跃度"
    kind: section
  - type: image
    src: "http://kernelplayer.oss-cn-beijing.aliyuncs.com/kernel-blog/2027-01-01/board-heat.png"
    alt: "板块活跃度条形图 · 01-01 近 24h"
  - type: paragraph
    text: >-
      近 24h 各板块真实计数：net 465 · DRM 167 · mm 87 · media 58 · fs 38 · PCI 32 ·
      LSM 23 · Rust 13 · block 9 · rt 3 · arch 2 · virtio 0（合计 897）。
      <strong>跨年夜流量不减反增，net 以近半占比领跑</strong>——大量修复赶在 v7.5-rc1 前上路，
      virtio 连续零流量。

  - type: divider
    label: "🎬 今日导读"
    kind: primary
  - type: toc
    items:
      - label: 头条
        text: HDMI ALLM 11 贴——自动低延迟模式首次落进 DRM 核心，HF-VSIF 全套打包/解包/测试
      - label: 头条
        text: clk 中止通知 v7 25 贴——父时钟切换被否决时通知驱动回滚
      - label: 板块
        text: media——camss 高通 X1E80100 全分辨率 NV12 采集 RFC、mc 并发析构二次解绑修复
      - label: 板块
        text: DRM——vc4 异步翻页生命周期 v2、msm Nord 平台第二颗 GPU（A735）点亮
      - label: 板块
        text: net——TLS 卸载明文泄漏修复 v6 10 贴、virtio_net XDP 两连修
      - label: 板块
        text: mm/PCI/fs/LSM——memcg 64K 页缓存 charge 瘦身、AER 寄存器串行化、userns setfcap v3
      - label: 机制
        text: v4l2-isp 提「reset buffer」新概念、析构生命周期大扫除、unwind_user 极简 DWARF 展开
      - label: 合并窗
        text: v7.5 窗口收尾——drm/networking/block/i3c 的 rc1 修复 PR 集中上路
      - label: 速查
        text: ALLM、HF-VSIF、clk reparent/veto、VFE、TLS device offload、memcg charge

  - type: divider
    label: "💡 今日头条"
    kind: primary

  - type: headline
    title: "HDMI 学会「自动降延迟」：ALLM 首次落进 DRM 核心"
    meta: "〔12-31 09:15 北京〕· [PATCH 00/11] drm: Add HDMI Auto Low-Latency Mode (ALLM) support · Collabora"
    points:
      - label: 现状
        text: ALLM（Auto Low-Latency Mode，HDMI 2.1 特性：信号源告诉电视「我是游戏内容，请自动切到低延迟模式」）在 DRM 里一直没有统一表达——用户空间能从 EDID 读到显示器支持它，但内核没有 connector 属性让合成器去开关。
      - label: 痛点
        text: 电视明明支持 ALLM，内核却不会发 HF-VSIF（HDMI Forum 厂商特定信息帧）里的 ALLM 位，显示器永远收不到切换信号；驱动想支持只能私下拼 infoframe，各家写法不一。
      - label: 方案
        text: Collabora 11 贴：video/hdmi 层新增 HF-VSIF 的打包/解包/日志（1/6/7/11）；drm/connector 新增 allm_mode 属性（3/11）；drm/edid 加从显示模式构建 HF-VSIF 的 helper（2/11）与 HDMI 1.4b 4K 模式到 CTA-861-G VIC 的映射（4/11）；display/hdmi 层在 ALLM 使能时真正发出 HF-VSIF（5/11）；KUnit 测试覆盖 EDID、VIC 与桥属性暴露（8-10/11）。
      - label: 为什么
        text: 把「谁来发 ALLM 信号」收口到 DRM 核心：infoframe 组包在 video/hdmi 层做一次，连接器属性统一暴露，驱动只声明支持。测试随系列同发，可验证性前置而不是事后补。
      - label: 效益
        text: 游戏主机、云游戏串流、桌面合成器拿到统一开关；HDMI 桥驱动直接复用 helper，不必各自拼帧。
      - label: 下一步
        text: 首轮发出当日已获逐贴评审回应（05/07/08/10 均有多轮回复），走 drm-misc 合并路径，进 7.6 窗口可期。
    verdict: 一个用户能直接感知的显示特性，从「驱动私活」变成「框架能力」——对做显示链路的人，这是该跟进的 uAPI 新成员。
    link: "https://lore.kernel.org/dri-devel/<20261231-hdmi21-allm-v1-0-e7318ba37732@collabora.com>/"

  - type: headline
    title: "时钟框架学会「叫停」：父切换被否决时给驱动发中止通知"
    meta: "〔12-31 08:54 北京〕· [PATCH v7 00/25] clk: send abort notifications when a parent change is vetoed"
    points:
      - label: 现状
        text: clk 框架里，时钟的父时钟切换（reparent，多路选择器换输入源）可能被时钟提供方或固件否决（veto）——比如频率/电压对不满足，或另一个使用方正依赖当前父时钟。
      - label: 痛点
        text: 切换被否决后，发起方只拿到一个失败返回值；而挂了 pre-change 通知、已经做了准备动作的驱动（如显示控制器的 pixel clock）不知道「这次切换其实没发生」，状态就此漂移。
      - label: 方案
        text: v7 共 25 贴：clk 核心在父切换被否决时发送中止（abort）通知，让注册过 notifier 的驱动收到「放弃这次变更」的回调并回滚已做的准备；系列同时带消费方适配，如 drm/ingenic 把 pixel clock 互斥锁的解锁时机改到准备完成之后（16/25）。
      - label: 为什么
        text: 用通知链补一个 abort 方向，而不是让每个驱动轮询时钟树状态——clk 核心本就有 pre/post change 通知，补齐第三个方向语义最自然，改动集中在核心。
      - label: 效益
        text: 多路时钟源切换失败时驱动能正确回滚；显示、摄像头这类对时钟敏感的子系统少一类「以为换了其实没换」的状态错乱。
      - label: 下一步
        text: 已迭代到 v7，成熟度接近收队；25 贴的消费方面是否覆盖到位，是 clk 维护者收编前的最后评审点。
    verdict: 框架补全「失败路径语义」的典型——成功路径谁都会写，把否决路径做成一等公民才是框架成熟的标志。
    link: "https://lore.kernel.org/dri-devel/<20261230-submit-clk-parent-abort-v1-v7-0-6d602ab83f8d@gmail.com>/"

  - type: divider
    label: "📰 media"
    kind: section

  - type: highlight
    title: "★ camss 打通 X1E80100 全分辨率 NV12 采集：VFE680 新路径 4 贴 RFC"
    meta: "〔01-01 02:16 北京〕· [RFC PATCH 0/4] media: qcom: camss: Add NV12 capture on X1E80100"
    points:
      - label: 定位
        text: Qualcomm CAMSS（相机子系统）在骁龙 X1E80100（笔记本 SoC）上的采集通路——VFE680 是新一代视频前端，原有完成中断与 buffer 映射管理对不上。
      - label: 做法
        text: 4 贴 RFC：VFE completion mappings 按 owner 释放（1/4）、CSID680 PIX 完成改经 IPP 路由（2/4）、VFE680 改用 output descriptors 驱动（3/4）、最终点亮 X1E80100 全分辨率 NV12 采集（4/4）。
      - label: 效益
        text: 新硬件路径首次打通，X1E80100 笔记本的摄像头采集向主线可用再进一步。
    relevance: "和你相关：做 camera ISP 驱动的人直接相关——新 VFE 硬件路径点亮的完整拆步，值得对照自己的 bring-up 流程看。"
    link: "https://lore.kernel.org/linux-media/<010601a2cd50e4d4-de8bba07-106b-4998-960e-898c50975ad1-000000@ap-northeast-1.amazonses.com>/"

  - type: highlight
    title: "★ media 核心：request 对象并发析构二次解绑修复"
    meta: "〔12-31 13:25 北京〕· [PATCH] media: mc: fix request object double unbind on concurrent teardown"
    points:
      - label: 定位
        text: media 框架核心层——request 对象（v4l2 request API 的载体）在并发 teardown 时被重复 unbind；syzbot 同日早些时候刚报了 media_request_object_unbind 的 list 损坏。
      - label: 做法
        text: 单贴修复并发析构路径上的二次解绑。
      - label: 效益
        text: 消掉一类难复现的并发崩溃；fuzz 报告与人工修复同日闭环，是 syzbot 流程的理想样本。
    relevance: "和你相关：用 request API 的 v4l2 驱动都走这条并发路径，值得确认自己内核版本是否包含修复。"
    link: "https://lore.kernel.org/linux-media/<tencent_C88ADCFDA4555898E4CB9ACE71CFC4702609@qq.com>/"

  - type: divider
    label: "📰 DRM"
    kind: section

  - type: highlight
    title: "★ vc4 异步翻页生命周期与校验 5 贴 v2"
    meta: "〔12-31 18:41 北京〕· [PATCH v2 0/5] drm/vc4: Fix async page flip lifetime and validation"
    points:
      - label: 定位
        text: 树莓派 VC4 驱动的 async page flip（不等 vblank 直接换帧）路径——翻页 work 的生命周期与前置校验都有缺口。
      - label: 做法
        text: 5 贴：workqueue 改为首次使用时创建（1/5）、翻页前校验 framebuffer 布局（2/5）、修 GEN_6_D 的指针更新（3/5）、拒绝 atomic 异步翻页（4/5）、拒绝非活动 CRTC 上的翻页（5/5）；配套单贴让 vblank_get() 失败时翻页直接失败。
      - label: 效益
        text: 把「能翻」的边界收紧到「该翻才翻」，堵住翻页到已下电 CRTC 的一类崩溃。
    relevance: "和你相关：写显示控制器驱动的，异步翻页的校验清单（布局、CRTC 状态、vblank 引用）可直接对照自查。"
    link: "https://lore.kernel.org/dri-devel/<20261231-vc4-async-flip-fixes-v2-0-a1f55b96d443@gmail.com>/"

  - type: highlight
    title: "★ msm 点亮 Nord 平台第二颗 GPU（Adreno 735）：10 贴"
    meta: "〔12-31 12:57 北京〕· [PATCH 00/10] drm/msm: Support for secondary GPU (A735) in Nord · Qualcomm"
    points:
      - label: 定位
        text: msm/adreno 驱动——Qualcomm Nord 平台除主 GPU 外还有第二颗 Adreno 735，双 GPU 的 zap shader 状态与供电轨此前按单 GPU 假设写死。
      - label: 做法
        text: 10 贴：zap shader 状态改按 GPU 跟踪（1/10）、加 quirk 识别第二颗 GPU（2/10）、第二颗用不同的 zap shader PAS ID（3/10）与独立 Gx 供电轨（4/10）、加入 a735 支持（5/10），余下为 dt-bindings 与 nord/nord-rrd/nord-ride-embedded 三份 DTS 落地。同日另有 3 贴 v3 系列补 Nord 基础 GPU 支持。
      - label: 效益
        text: 双 GPU 平台从「能认」到「能用」；按 GPU 跟踪状态为后续更多多 GPU 平台打底。
    relevance: "和你相关：做多 GPU/异构计算平台的，zap shader 与供电轨的 per-GPU 化是必须趟的一课。"
    link: "https://lore.kernel.org/dri-devel/<20261231-nord-gpu-2-v1-0-e21650131973@oss.qualcomm.com>/"

  - type: divider
    label: "📰 mm"
    kind: section

  - type: highlight
    title: "★ memcg 给 64K 页内核的缓存 charge 瘦身"
    meta: "〔12-31 09:38 北京〕· [PATCH 0/4] memcg: reduce cached charges on 64K-page kernels"
    points:
      - label: 定位
        text: memcg（内存控制组）计费路径——大页内核上 charge 缓存的批量大小仍按小页假设，缓存命中率低、原子操作频繁。
      - label: 做法
        text: 4 贴减少 64K 页内核上的缓存 charge 量，降低计费路径开销。
      - label: 效益
        text: ARM64 等 64K 页系统的容器密度场景，计费路径 CPU 开销直接受益。
    relevance: "和你相关：跑 ARM64 64K 页 + 容器的，这类计费开销会体现在高负载下的系统态占比里。"
    link: "https://lore.kernel.org/linux-mm/<e0a356c2f0bc4db08483e21f4409601e.0@linux-foundation.org>/"

  - type: divider
    label: "📰 PCI"
    kind: section

  - type: highlight
    title: "★ AER 寄存器更新与保存状态串行化 + sysfs 导出"
    meta: "〔01-01 03:19 北京〕· [PATCH 0/2] PCI/AER: Serialize AER register updates with saved state · Google"
    points:
      - label: 定位
        text: PCIe AER（高级错误报告）——错误掩码/严重度寄存器的运行时可被修改，与 AER 核心保存的状态可能互相踩。
      - label: 做法
        text: 两贴：更新与保存状态串行化（0/2 系列首贴），并把 AER mask 与 severity 寄存器导出到 sysfs（2/2）。
      - label: 效益
        text: 运维侧可直接读写 AER 策略而不用担心和内核内部状态打架，错误注入与排查更可控。
    relevance: "和你相关：做 PCIe 错误处理或服务器 RAS 的，AER 寄存器的 sysfs 化让现场调试少一次重编内核。"
    link: "https://lore.kernel.org/linux-pci/<20261231191856.396318-4-rathodpriyank@google.com>/"

  - type: divider
    label: "📰 net"
    kind: section

  - type: highlight
    title: "★ TLS 设备卸载：别把明文放上 wire——v6 10 贴"
    meta: "〔01-01 06:06 北京〕· [PATCH net v6 00/10] tls: device: don't put offload plaintext on the wire · Pure Storage"
    points:
      - label: 定位
        text: kTLS 设备卸载路径——网卡负责加密时，遇到无法卸载的记录要走软件兜底；兜底路径的边界没处理好，明文可能被直接发出去。
      - label: 做法
        text: v6 共 10 贴：tls_sw_fallback() 不再加密自己已处理的输出（2/10）、防止 NIC 把兜底输出再加密一遍（3/10）等，把「硬件加密/软件加密」的职责边界收紧。
      - label: 效益
        text: 修的是安全语义级 bug——明文上 wire 意味着卸载场景下机密性静默失效；迭代到 v6 说明评审抠得很细。
    relevance: "和你相关：用 kTLS 卸载做存储/数据中心加密的，这条直接决定链路机密性是否成立。"
    link: "https://lore.kernel.org/netdev/<20261231220634.2990932-1-rjethwani@purestorage.com>/"

  - type: highlight
    title: "★ virtio_net XDP 两连修：发送队列选择 + 与 tx ring reset 的 UAF"
    meta: "〔01-01 03:54 北京〕· [PATCH net v3 0/3] virtio_net: fix XDP send queue selection（等）"
    points:
      - label: 定位
        text: virtio_net 的 XDP（eXpress Data Path，绕过协议栈的快路径）发送路径——队列选择逻辑与 tx ring reset 之间存在并发窗口。
      - label: 做法
        text: v3 三贴修 XDP 发送队列选择；同日另有单贴修 XDP xmit 与 tx ring reset 之间的 use-after-free。
      - label: 效益
        text: 虚拟化网络快路径的并发正确性再补两块；云主机跑 XDP 程序的场景直接受益。
    relevance: "和你相关：在虚拟机上跑 XDP/eBPF 网络程序的，这两个修复决定快路径在重压下会不会偶发崩溃。"
    link: "https://lore.kernel.org/netdev/<20261231195354.463712-1-omermetekaya0@gmail.com>/"

  - type: divider
    label: "📰 fs"
    kind: section

  - type: highlight
    title: "★ userns 创建不再问 LSM 要 CAP_SETFCAP：v3"
    meta: "〔01-01 03:00 北京〕· [PATCH v3 0/2] userns: don't ask LSMs for CAP_SETFCAP on creation"
    points:
      - label: 定位
        text: user namespace 与 LSM 的权限边界——创建 userns 时是否检查 setfcap 能力，内核与 LSM 口径在持续收紧（前情见 12-26 日报 SELinux/AppArmor 收口）。
      - label: 做法
        text: v3 两贴继续推进 userns 创建路径上的 setfcap 检查移除。
      - label: 效益
        text: rootless 容器的行为跨 LSM 进一步统一，少一道语义分歧。
    relevance: "和你相关：跑 rootless 容器的，这条线决定你的环境在不同发行版/不同 LSM 下行为是否一致。"
    link: "https://lore.kernel.org/linux-fsdevel/<20261231190023.147890-1-danishkhateeb03@gmail.com>/"

  - type: divider
    label: "📰 Rust"
    kind: section

  - type: highlight
    title: "★ objtool 跟进 Rust 1.101 的 unwrap_failed 符号"
    meta: "〔12-31 13:00 北京〕· [PATCH] objtool/rust: match the generic `unwrap_failed` of Rust 1.101.0"
    points:
      - label: 定位
        text: 内核构建工具链——objtool 需要识别 Rust 编译器生成的特定符号，编译器版本升级后符号形态变化会导致匹配失效。
      - label: 做法
        text: 单贴匹配 Rust 1.101.0 的泛型 unwrap_failed 符号。
      - label: 效益
        text: Rust 工具链升级路径上的常规跟进，保证新编译器下构建不断。
    relevance: "和你相关：跟 Rust for Linux 的，工具链版本跟踪是常态维护成本，这类补丁是观察社区响应速度的窗口。"
    link: "https://lore.kernel.org/rust-for-linux/<20261231045949.48552-1-ojeda@kernel.org>/"

  - type: divider
    label: "📰 LSM"
    kind: section

  - type: highlight
    title: "★ KEYS：子树访问结果做缓存"
    meta: "〔12-31 11:20 北京〕· [PATCH 0/2] KEYS: Cache subtree visits · Jarkko Sakkinen"
    points:
      - label: 定位
        text: 内核密钥环（keyring）遍历——密钥按层次组织，重复遍历子树的开销在高频查询场景可见。
      - label: 做法
        text: 两贴给子树访问结果加缓存。
      - label: 效益
        text: 密钥环深、查询密的系统（如大规模容器宿主机）减少重复遍历。
    relevance: "和你相关：用内核 keyring 做凭证管理的，这条影响遍历路径的时延分布。"
    link: "https://lore.kernel.org/linux-security-module/<20261231031959.943157-1-jarkko@kernel.org>/"

  - type: divider
    label: "📌 机制雷达：3 条跨域大改动"
    kind: primary
  - type: toc
    items:
      - label: v4l2-isp 提「reset buffer」概念
        text: ISP 暂停/恢复系列引入 reset buffer 概念，当日获逐贴评审（v2 6/7），ISP 驱动的 runtime PM 语义在成型 · <a href="https://lore.kernel.org/linux-media/<azYtX022joiy5cNF@zed>/">原文</a>
      - label: 析构生命周期大扫除
        text: 同一作者横扫 teardown 漏洞：drm/sched、exynos、多座桥、tty/vt、xfrm、vhost-scsi 等十余处 IRQ/workqueue 释放顺序修正——资源释放顺序是跨子系统的通病 · <a href="https://lore.kernel.org/dri-devel/<20261231202943.3226501-1-0xbeac@gmail.com>/">原文</a>
      - label: unwind_user 极简 DWARF 展开
        text: v6 15 贴推进用户态 Minimal DWARF CFI 展开，当日 linux-arch 上继续评审——用户态堆栈展开的新选择 · <a href="https://lore.kernel.org/linux-arch/<20261231105236.675896e1@gandalf.local.home>/">原文</a>

  - type: more
    title: 更多动态
    items:
      - text: "OmniVision OV12A10 sensor 驱动一天两迭代（v3→v4）"
        time: "01-01 02:22"
        link: "https://lore.kernel.org/linux-media/<20261231182231.675655-1-franconbiasin@gmail.com>/"
      - text: "zswap：LRU_STOP 时停止收缩其他节点 v2"
        time: "12-31 10:40"
        link: "https://lore.kernel.org/linux-mm/<20261231030643.1408630-1-caixinchen1@huawei.com>/"
      - text: "pciehp：端口挂起期间不再添加设备"
        time: "01-01 05:18"
        link: "https://lore.kernel.org/linux-pci/<20261231-pciehp-no-hotadd-in-suspend-v1-1-f177211a5855@hsal.es>/"
      - text: "IP 分片套接字 use-after-free 修复 v2"
        time: "12-31 18:59"
        link: "https://lore.kernel.org/netdev/<20261231105903.1151-1-sbfmt06@gmail.com>/"
      - text: "RT：pinctrl ingenic GPIO 中断寄存器改用 raw spinlock（v2 13/33）"
        time: "01-01 02:07"
        link: "https://lore.kernel.org/linux-rt-devel/<5ee553db5681163417aeaa7b93f5c0131a76f1e1.camel@crapouillou.net>/"
      - text: "drm/tyr（Rust 写的 ARM Mali 驱动）日志格式修正 v2——新驱动持续打磨"
        time: "12-31 23:46"
        link: "https://lore.kernel.org/rust-for-linux/<20261231154651.3471217-1-bohdaq@gmail.com>/"
      - text: "null_blk：设置 zone 条件时拒绝越界扇区"
        time: "12-31 18:11"
        link: "https://lore.kernel.org/linux-block/<20261231-nullblk-zone-range-v1-1-685bd66e80ac@ncti-gba.cn>/"
      - text: "Pixelworks PX8618 桥支持 v3 八贴（Fairphone）"
        time: "12-31 16:14"
        link: "https://lore.kernel.org/dri-devel/<20261231-px8618-v3-0-6d62359c07c0@fairphone.com>/"

  - type: divider
    label: "📖 本期概念速查"
    kind: primary
  - type: toc
    items:
      - label: ALLM
        text: Auto Low-Latency Mode：HDMI 2.1 特性，信号源通知显示器「我是游戏内容」，电视据此自动切到低延迟模式（游戏模式），本期首次落进 DRM 核心。
      - label: HF-VSIF
        text: HDMI Forum Vendor-Specific InfoFrame：HDMI 论坛定义的厂商特定信息帧，ALLM、VRR 等 HDMI 2.1 特性的开关位都由它承载。
      - label: clk reparent / veto
        text: 时钟框架里多路选择器换父时钟叫 reparent；提供方或固件可因频率/电压约束否决（veto）这次切换，v7 系列补上了否决后的中止通知。
      - label: VFE / CAMSS
        text: CAMSS 是高通相机子系统驱动；VFE（Video Front End）是其中的图像前端硬件，VFE680 是骁龙 X1E80100 上的新一代。
      - label: TLS device offload
        text: kTLS 硬件卸载：网卡替 CPU 做 TLS 加解密；卸载不了的记录走软件兜底，兜底边界出错会导致明文直接上线——本期 v6 系列修的就是这个。
      - label: memcg charge
        text: 内存控制组计费单位：分配内存时先「充值」再使用，按批量缓存 charge 减少原子操作；64K 页内核上批量假设失配正是本期修复点。

  - type: closing
    tagline: 如果对你有用，点个赞，或转给需要的朋友。
    source: 数据来源：lore.kernel.org（全内核 13 列表）· 数据截至 01-01 06:52 北京时间
---
