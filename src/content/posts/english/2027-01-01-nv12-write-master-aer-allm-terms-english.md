---
title: "术语卡：NV12、write master、AER、ALLM——四张卡，从相机像素格式到 HDMI 游戏模式"
date: "2027-01-01"
desc: "今日重点：术语卡——四张从 12-31 真实补丁邮件拔出来的卡片：相机像素格式 NV12、ISP 写主控 write master、PCIe 的 AER 错误上报、HDMI 的 ALLM 自动低延迟。每张配可背原文，链接直达具体那一帖。"
column: "english"
focus: "术语卡"
tags: ["术语卡", "地道表达"]
blocks:
  - type: hook
    text: >-
      <strong>今日重点：🗂️ 术语卡</strong>——术语不背字典，背<strong>补丁里的那一句</strong>。
      今天四张卡取自 12-31 radar 的真实邮件：相机链路最常见的像素格式 <strong>NV12</strong>、
      ISP 里真正往内存写帧的 <strong>write master</strong>、PCIe 设备的错误病历本 <strong>AER</strong>、
      以及让电视自己切游戏模式的 <strong>ALLM</strong>。
      四张卡分属 media、PCI、DRM 三个板块，原文链接都指向具体那一帖。

  - type: divider
    label: "🗂️ 卡一：NV12 —— 一个亮度平面 + 一个色度平面"
    kind: primary

  - type: highlight
    title: "NV12 · 半平面 YUV 4:2:0 像素格式（semi-planar）"
    meta: >-
      linux-media · [RFC PATCH 4/4] media: qcom: camss: Enable full-resolution NV12 on X1E80100 · Jizhou Tong · 〔01-01 02:35 北京〕
    points:
      - label: "原文 · 布局"
        text: >-
          <em>For NV12 the chroma client uses the luma stride and half the height.</em>
      - label: "原文 · 能力"
        text: >-
          <em>Accept the four RAW10 Bayer orders and produce NV12 without cropping or scaling.</em>
      - label: "拆解"
        text: >-
          <strong>NV12</strong> 是 semi-planar（半平面）的 YUV 4:2:0：Y（亮度）一个平面、全分辨率；
          UV（色度）交错存放在第二个平面、宽高各半。这就解释了原文那句布局规则——色度写通道
          <strong>沿用亮度的 stride</strong>（两个色度分量交错，一行字节数正好等于亮度一行）、
          <strong>高度取一半</strong>（4:2:0 垂直方向抽掉一半）。
          和 packed（打包式，如 YUYV 所有分量挤一个平面）相对，NV12 两个平面所以叫「半」平面。
          这个系列让高通 X1E80100 的 IFE680 从四种 RAW10 拜耳序直接出 NV12，不裁剪不缩放。
      - label: "记忆钩子"
        text: >-
          名字里藏着规格：<strong>12 = 平均每像素 12 bit</strong>——亮度 8 bit 全分辨率，
          色度 4:2:0 摊下来每像素 4 bit，合计 12。看到 NV16/NV24 同理可推（16/24 bit）。
          布局口诀：<strong>luma 全尺寸，chroma 半高度、同 stride</strong>。
      - label: "语境翻译"
        text: >-
          luma 译「亮度」；chroma 译「色度」；stride 译「行距」（一行占的字节数，含对齐填充）；
          Bayer orders 译「拜耳序」；cropping 译「裁剪」；scaling 译「缩放」；
          memory plane 译「内存平面」；multiplanar capture API 译「多平面采集 API」。
    relevance: >-
      看任何 camera/ISP 驱动的格式协商（VIDIOC_S_FMT）都绕不开 NV12——它是 Android/高通相机链路的
      默认中间格式；camss、rkisp 这些 ISP 驱动都在出它。
    link: "https://lore.kernel.org/linux-media/<010601a2cd6313e6-c16e7f2f-18fb-4a78-bcbf-4ccc427b3f29-000000@ap-northeast-1.amazonses.com>/"

  - type: paragraph
    text: >-
      封面信给了实机数据：<em>On the laptop I captured 180 consecutive 1928x1092 NV12 frames at 29.94 fps
      through CSID0 and IFE0, with a 1936-byte stride and one memory plane.</em>
      注意 <strong>1936 这个数字</strong>：宽 1928 不是 16 的倍数，向上对齐到 16 字节正好 1936——
      和 4/4 补丁说的 <code>16-byte aligned stride</code> 严丝合缝。stride ≠ width，对齐填充就藏在这。
      <a href="https://lore.kernel.org/linux-media/&lt;010601a2cd50e4d4-de8bba07-106b-4998-960e-898c50975ad1-000000@ap-northeast-1.amazonses.com&gt;/">🔗 0/4 封面</a> ·
      <a href="https://lore.kernel.org/linux-media/&lt;010601a2cd6313e6-c16e7f2f-18fb-4a78-bcbf-4ccc427b3f29-000000@ap-northeast-1.amazonses.com&gt;/">🔗 4/4 原文</a>

  - type: divider
    label: "🗂️ 卡二：write master —— ISP 里真正往内存写帧的那位"
    kind: section

  - type: highlight
    title: "write master · 写主控（ISP 的 DMA 写通道）"
    meta: >-
      linux-media · [RFC PATCH 3/4] media: qcom: camss: Drive VFE680 through output descriptors · Jizhou Tong · 〔01-01 02:35 北京〕
    points:
      - label: "原文 · 编程方式"
        text: >-
          <em>Program each write master from its output descriptor using byte addresses.</em>
      - label: "原文 · 坑"
        text: >-
          <em>Stopping PIX can remove the mappings for RDI0 and RDI1 because the write master numbers differ from the completion port.</em>
      - label: "拆解"
        text: >-
          <strong>write master</strong> 是 ISP 里把像素数据 DMA 进内存的硬件通道——「master」指它在总线上
          是主设备（主动发起写传输），对应 AXI master。每个 write master 由一张
          <strong>output descriptor</strong>（输出描述符）编程：格式、地址、尺寸都写在描述符里，
          地址粒度是字节。坑在编号体系：<strong>写通道的编号和中断完成口的编号不一致</strong>——
          停 PIX 时按错的号去释放映射，把 RDI0/RDI1 的也一起摘了。这类「编号表对不齐」的 bug
          在 ISP 驱动里极其典型。
      - label: "记忆钩子"
        text: >-
          master/slave 是总线世界的老词：<strong>master 发起事务，slave 被动响应</strong>。
          ISP 对内存是 master——它主动把帧写进你给的 buffer，不需要 CPU 搬。
          配套词：<strong>descriptor（描述符）= 给硬件看的工单</strong>，人从描述符读意图，硬件从描述符拿参数。
      - label: "语境翻译"
        text: >-
          write master 译「写主控」（DMA 写通道）；output descriptor 译「输出描述符」；
          completion 译「完成事件」（中断语境）；byte addresses 译「字节地址」；
          RDI 保留原名（高通 camss 的直出通道，原文未展开缩写，不猜）。
    relevance: >-
      调任何 ISP 驱动（camss / rkisp / c3-isp）的丢帧、花屏，最后都会落到 write master 的
      地址与 stride 编程上；「descriptor 编程 + completion 回收」是这类硬件的通用两段式。
    link: "https://lore.kernel.org/linux-media/<010601a2cd627411-c3b91831-5380-48e3-8918-4126e6222f99-000000@ap-northeast-1.amazonses.com>/"

  - type: paragraph
    text: >-
      同一补丁还有一句值得背：<em>Writing the IFE880 value leaves the IFE680 gains at zero and produces
      black frames even when the write masters complete at the sensor rate.</em>
      写错代次的寄存器值（把 IFE880 的白平衡字段写到 IFE680 上）：write master 按传感器速率正常完成、
      中断全对，但增益是 0，出来全黑帧。<strong>中断完成 ≠ 图像正确</strong>——调 ISP 的人对这句话应该很有体感。
      <a href="https://lore.kernel.org/linux-media/&lt;010601a2cd627411-c3b91831-5380-48e3-8918-4126e6222f99-000000@ap-northeast-1.amazonses.com&gt;/">🔗 3/4 原文</a> ·
      <a href="https://lore.kernel.org/linux-media/&lt;010601a2cd50e4d4-de8bba07-106b-4998-960e-898c50975ad1-000000@ap-northeast-1.amazonses.com&gt;/">🔗 0/4 封面</a>

  - type: divider
    label: "🗂️ 卡三：AER —— PCIe 设备的「错误病历本」"
    kind: section

  - type: highlight
    title: "AER · Advanced Error Reporting（PCIe 高级错误上报）"
    meta: >-
      linux-pci · [PATCH] PCI/AER: Expose AER mask and severity registers in sysfs · Priyank Rathod · 〔01-01 03:19 北京〕
    points:
      - label: "原文 · 现状"
        text: >-
          <em>The AER Uncorrectable Error Mask, Uncorrectable Error Severity, and Correctable Error Mask
          registers (PCIe r7.0, sec 7.8.4.3, 7.8.4.4, 7.8.4.6) can currently only be inspected with setpci.</em>
      - label: "原文 · 做法"
        text: >-
          <em>Add admin-only read-only uncorrectable_mask, uncorrectable_severity, and correctable_mask
          attributes to /sys/bus/pci/devices/&lt;dev&gt;/aer/ for devices with an AER Capability</em>
      - label: "拆解"
        text: >-
          <strong>AER = Advanced Error Reporting</strong>，PCIe 原生的错误上报机制。硬件把错误分两类：
          <strong>correctable</strong>（可纠正，协议层自己重传搞定）和 <strong>uncorrectable</strong>（不可纠正）。
          控制它们的是三个寄存器：<strong>mask</strong>（屏蔽位——这类错误报不报）、
          <strong>severity</strong>（严重度——按致命还是非致命处理）。
          以前只能 root 用 setpci 裸读配置空间；这个补丁把三个寄存器挂到 sysfs 的
          <code>aer/</code> 目录，只读、仅管理员。读取还考虑了电源状态：
          <strong>D3cold</strong>（深度休眠，配置空间不可读）返回 <code>-EACCES</code>，
          设备被意外热拔（surprise removal）返回 <code>-ENODEV</code>。
      - label: "记忆钩子"
        text: >-
          AER 三件套记法：<strong>correctable vs uncorrectable</strong> 是「能不能自愈」，
          <strong>mask</strong> 是「报不报告」，<strong>severity</strong> 是「按多严重处理」。
          errno 也有语境：<code>-EACCES</code> 本义「没权限」，这里引申为「这个电源状态下不许访问」；
          <code>-ENODEV</code> = 设备已经不在了。
      - label: "语境翻译"
        text: >-
          Advanced Error Reporting 译「高级错误上报」；correctable/uncorrectable 译「可纠正/不可纠正」；
          mask 译「掩码」；severity 译「严重度」；surprise removal 译「意外移除」（热拔）；
          D3cold 保留原名（电源状态）；setpci 保留原名（配置空间工具）。
    relevance: >-
      排 PCIe 链路疑难（相机外接桥片、SerDes 转 PCIe 的场景）时，AER 寄存器是第一手证据；
      sysfs 化之后写采集脚本不再需要 setpci。
    link: "https://lore.kernel.org/linux-pci/<20261231191901.396714-2-rathodpriyank@google.com>/"

  - type: divider
    label: "🗂️ 卡四：ALLM —— 让电视自己切「游戏模式」"
    kind: section

  - type: highlight
    title: "ALLM · Auto Low-Latency Mode（自动低延迟模式）"
    meta: >-
      dri-devel · [PATCH 00/11] drm: Add HDMI Auto Low-Latency Mode (ALLM) support · Cristian Ciocaltea · 〔12-31 09:15 北京〕
    points:
      - label: "原文 · 定义"
        text: >-
          <em>This series adds support for the HDMI Auto Low-Latency Mode (ALLM) to the DRM HDMI connector
          framework, allowing the source to request the sink's low-latency presentation mode,
          commonly labelled "Game Mode" on TVs.</em>
      - label: "原文 · 信令"
        text: >-
          <em>ALLM is signalled via the HDMI Forum Vendor Specific InfoFrame (HF-VSIF), introduced in
          HDMI 2.0 and extended by HDMI 2.1.</em>
      - label: "拆解"
        text: >-
          <strong>ALLM</strong> 让信号源（source，比如游戏机）告诉接收端（sink，电视）
          「切到低延迟模式」——电视上常标 Game Mode：关掉画质后处理换响应速度。
          信令走 <strong>HF-VSIF</strong>（HDMI 论坛厂商特定信息帧）。注意架构分层：
          ALLM 这个 bit 是 HDMI 2.1 才定义的，但<strong>承载它的 HF-VSIF 在 2.0 就有</strong>——
          所以这个系列不依赖 FRL（Fixed Rate Link，2.1 的高速链路）。
          用户空间通过新增的 <code>allm_mode</code> connector 属性控制：
          Auto（默认，跟随 Gaming VRR）/ Disabled（永不）/ Enabled（总是）。
      - label: "记忆钩子"
        text: >-
          <strong>source/sink</strong> 是显示栈的固定搭档：source 发信号（主机），sink 收信号（显示器）。
          <strong>InfoFrame = 随视频流夹带的小纸条</strong>，周期性告诉对端「接下来的帧是什么格式/模式」。
          三个取值记「跟 VRR 走 / 永不 / 总是」。
      - label: "语境翻译"
        text: >-
          Auto Low-Latency Mode 译「自动低延迟模式」；sink 译「接收端」、source 译「信号源」；
          InfoFrame 译「信息帧」；HF-VSIF 译「HDMI 论坛厂商特定信息帧」；
          connector property 译「连接器属性」（DRM 用户空间控制面）；
          EDID 保留原名（显示器自报能力的数据块）；VRR = Variable Refresh Rate 译「可变刷新率」。
    relevance: >-
      做 DRM 显示驱动，connector property 是用户空间控制面；ALLM 系列是
      「新增一个 connector 属性 + 状态帮手自动发 InfoFrame」的标准范本——
      以后给 HDMI 加任何 2.1 特性都是这个套路。
    link: "https://lore.kernel.org/dri-devel/<20261231-hdmi21-allm-v1-0-e7318ba37732@collabora.com>/"

  - type: paragraph
    text: >-
      03/11 把属性语义写成了 uAPI 文档级别的三行：<em>"Auto" (default): follow Gaming VRR, as required by
      the HDMI 2.1 specification, section 7.6.6 · "Disabled": never signal ALLM · "Enabled": always signal ALLM</em>。
      引用规范时带上章节号（sec 7.6.6）是 uAPI 补丁的标准做法——评审可以按号索骥，不用猜。
      <a href="https://lore.kernel.org/dri-devel/&lt;20261231-hdmi21-allm-v1-3-e7318ba37732@collabora.com&gt;/">🔗 03/11 原文</a> ·
      <a href="https://lore.kernel.org/dri-devel/&lt;20261231-hdmi21-allm-v1-0-e7318ba37732@collabora.com&gt;/">🔗 00/11 封面</a>

  - type: divider
    label: "✨ 辅助彩蛋 · 地道表达"
    kind: section

  - type: quote
    text: >-
      Would you prefer to describe the IFE680 stages using William's per-version approach [2]? Wenmeng's Gen3 series [3] also changes the RDI backend. Which base should I use for the next revision?

  - type: paragraph
    text: >-
      这是 camss RFC 封面信的收尾——作者向资深贡献者（Bryan）请教路线选择，三句话三个 RFC 高频句型：
      ① <code>Would you prefer X?</code>——给对方选项而不是伸手要答案，是 RFC 阶段的正确姿态；
      ② 先摆事实约束 <code>Wenmeng's Gen3 series also changes the RDI backend</code>——
      别人的在途系列也动这块，存在冲突面，先声明再提问；
      ③ <code>Which base should I use for the next revision?</code>——「下一版基于谁」是内核协作里
      最实际的问题，<strong>base 指基线</strong>（基于哪个分支/哪个系列继续改）。
      仿写示范（基于上述真实句式）：<em>Would you prefer to split the media controller changes into a
      separate series? Mauro's cleanup series also touches this file. Which tree should I base v2 on?</em>
      <a href="https://lore.kernel.org/linux-media/&lt;010601a2cd50e4d4-de8bba07-106b-4998-960e-898c50975ad1-000000@ap-northeast-1.amazonses.com&gt;/">🔗 0/4 封面原文</a>

  - type: divider
    label: "✍️ 今日练习"
    kind: section

  - type: exercise
    text: >-
      ① IFE680 接受哪四种 RAW10 输入？产出 NV12 时做裁剪或缩放吗？multiplanar 采集 API 宣告几个内存平面、stride 怎么对齐？（用 four RAW10 Bayer orders / without cropping or scaling / one contiguous memory plane / 16-byte aligned stride 作答）
    answer: >-
      参考答案：It accepts the four RAW10 Bayer orders and produces NV12 without cropping or scaling. For the multiplanar capture API, it advertises one contiguous memory plane with a 16-byte aligned stride.
    source: >-
      Accept the four RAW10 Bayer orders and produce NV12 without cropping or scaling. / For the multiplanar capture API, advertise one contiguous memory plane with a 16-byte aligned stride.
    link: "https://lore.kernel.org/linux-media/<010601a2cd6313e6-c16e7f2f-18fb-4a78-bcbf-4ccc427b3f29-000000@ap-northeast-1.amazonses.com>/"

  - type: exercise
    text: >-
      ② 封面信里提到的 completion mapping 问题：停止 PIX 时为什么可能误删 RDI0 和 RDI1 的 mappings？（用 write master numbers differ from the completion port 作答）
    answer: >-
      参考答案：Stopping PIX can remove the mappings for RDI0 and RDI1 because the write master numbers differ from the completion port.
    source: >-
      Patch 1 fixes a completion mapping issue I found along the way. Stopping PIX can remove the mappings for RDI0 and RDI1 because the write master numbers differ from the completion port.
    link: "https://lore.kernel.org/linux-media/<010601a2cd50e4d4-de8bba07-106b-4998-960e-898c50975ad1-000000@ap-northeast-1.amazonses.com>/"

  - type: exercise
    text: >-
      ③ AER 补丁把哪三个寄存器暴露成了 sysfs 属性？属性名各是什么？D3cold 状态下和意外热拔后读它们分别返回什么 errno？（用 uncorrectable_mask / uncorrectable_severity / correctable_mask / -EACCES / -ENODEV 作答）
    answer: >-
      参考答案：The patch exposes the Uncorrectable Error Mask, Uncorrectable Error Severity, and Correctable Error Mask registers as uncorrectable_mask, uncorrectable_severity, and correctable_mask attributes under /sys/bus/pci/devices/&lt;dev&gt;/aer/. Reads fail with -EACCES in D3cold and -ENODEV after a surprise removal.
    source: >-
      Add admin-only read-only uncorrectable_mask, uncorrectable_severity, and correctable_mask attributes to /sys/bus/pci/devices/&lt;dev&gt;/aer/ for devices with an AER Capability, along with their ABI documentation. Reads follow existing PCI config sysfs readers using pci_config_pm_runtime_get() and pci_user_read_config_dword(), failing with -EACCES in D3cold and -ENODEV after a surprise removal.
    link: "https://lore.kernel.org/linux-pci/<20261231191901.396714-2-rathodpriyank@google.com>/"

  - type: exercise
    text: >-
      ④ allm_mode 属性三个取值各自什么语义？ALLM 通过哪种 InfoFrame 承载、为什么这个系列不需要 FRL？（用 follow Gaming VRR / never signal ALLM / always signal ALLM / HF-VSIF / introduced in HDMI 2.0 作答）
    answer: >-
      参考答案："Auto" (the default) follows Gaming VRR as required by the HDMI 2.1 specification; "Disabled" never signals ALLM; "Enabled" always signals ALLM. ALLM is signalled via the HF-VSIF, which was introduced in HDMI 2.0 and does not depend on FRL.
    source: >-
      "Auto" (default): follow Gaming VRR, as required by the HDMI 2.1 specification, section 7.6.6 / "Disabled": never signal ALLM; may be rejected while Gaming VRR is enabled / "Enabled": always signal ALLM / Although the ALLM bit was only defined in HDMI 2.1, it is carried by the HF-VSIF, which was introduced in HDMI 2.0 and does not depend on FRL.
    link: "https://lore.kernel.org/dri-devel/<20261231-hdmi21-allm-v1-3-e7318ba37732@collabora.com>/"

  - type: closing
    tagline: "A term you can quote from the patch is a term you own."
    source: "素材：lore.kernel.org 12-31 窗口（linux-media camss RFC 0/4·3/4·4/4 · linux-pci AER sysfs · dri-devel ALLM 00/11·03/11）· 内核英语 · 每日一篇"
---
