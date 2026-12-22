---
title: "内核周报：视频链路上游化爆发周——Arm ISP 首秀、高通 AV1E、MTK 加固齐发"
date: "2026-12-21"
desc: "12-15~12-21 一周：Arm 官方 Mali-C720 ISP 首秀、高通 Glymur AV1 硬编码器首亮相、iris 固件修复 27 帖、MTK 解码加固 34 帖、多上下文操作 v3——视频链路一周集齐；安全侧 TPMKey 内嵌策略一周三版，TPM 核心函数翻新。"
column: "weekly"
tags: ["架构动向", "社区/生态"]
blocks:
  - type: hook
    text: >-
      本周是「视频链路上游化」的爆发周：Arm 官方把 <strong>Mali-C720 ISP</strong> 送进评审，
      高通把 <strong>Glymur AV1 硬编码器</strong>首次亮出来，iris 解码固件修复 27 帖，
      联发科解码加固 34 帖，media 框架还多出「多上下文操作」原语。安全侧同样热闹——
      <strong>TPMKey 内嵌策略一周三版</strong>，TPM 核心函数被系统性翻新。

  - type: image
    src: "http://kernelplayer.oss-cn-beijing.aliyuncs.com/kernel-blog/2026-12-21/cover-week.png"
    alt: "封面 · 12月21日 · 每周全局雷达"

  - type: divider
    label: "📌 本周导读"
    kind: primary
  - type: toc
    items:
      - label: "窗口"
        text: "12-15（周一）~ 12-21（周日）· 数据源 lore.kernel.org 全内核 13 列表"
      - label: "头条"
        text: "视频链路上游化爆发周 + TPM/KEYS 安全子系统活跃周"
      - label: "最活跃"
        text: "net 5271 帖全周第一；DRM 3507、mm 2297——合并窗口期的高位运行"
      - label: "趋势"
        text: "ISP/编解码器官方下场、TPM 标准化推进、AI 审查进入 stable 回移植"

  - type: divider
    label: "💡 本周头条"
    kind: primary

  - type: headline
    title: "视频链路上游化爆发周：Arm ISP 首秀、高通 AV1E 首亮相、MTK 加固 34 帖"
    meta: "〔本周〕· Mali-C720 ISP v2 · Glymur AV1E · iris 修复 · MTK 加固 · 多上下文 v3"
    points:
      - label: "现状"
        text: "视频链路（采集→处理→编解码）长期是上游化最难的一段：ISP 寄存器闭源、编解码器靠厂商私有栈，设备想跑主线就得放弃相机。"
      - label: "痛点"
        text: "没有上游驱动，厂商 SDK 就永远是黑盒——安全审计不可做、升级不可控、社区无法改进。"
      - label: "方案"
        text: "本周一口气集齐五路：Arm 官方 Mali-C720 ISP 驱动 v2（23 帖，ISP 上游首秀）、高通 Glymur AV1 硬编码器（36 帖，首版完整形态）、iris 解码固件崩溃修复（27 帖）、MTK 无状态解码加固（34 帖）、media 多上下文操作 v3（24 帖）。"
      - label: "为什么"
        text: "厂商官方下场（Arm、Qualcomm、MediaTek 都是 oss 邮箱）意味着这不是个人贡献者的试水，而是平台级的上游战略——视频链路的开源覆盖从「个别驱动」走向「整条链」。"
      - label: "效益"
        text: "设备厂商可以直接基于主线内核做相机产品；开发者社区拿到可审计、可改进的完整路径。"
      - label: "下一步"
        text: "Mali-C720 与 Glymur 都在评审早期；iris 修复与 MTK 加固更接近合入——盯下个合并窗口。"
    verdict: "视频链路最难啃的三段（采集/处理/编解码）本周同时松动——这是上游化史上的标志性一周。"
    link: "https://lore.kernel.org/linux-media/<20261217184700.2460913-1-dipayaan.roy@oss.qualcomm.com>/"

  - type: headline
    title: "TPM 安全子系统活跃周：TPMKey 内嵌策略一周三版，tpm_transmit_cmd 被翻新"
    meta: "〔本周〕· KEYS: trusted: Embedded TPMKey policy v2→v3→v4 · tpm: Refurbish tpm_transmit_cmd() · Jarkko Sakkinen"
    points:
      - label: "现状"
        text: "用 PCR 绑定的 trusted key 解锁磁盘，现在要靠 initramfs 自己搭 TPM 策略会话并把句柄传给内核——格式各家自定义，互不兼容。"
      - label: "痛点"
        text: "TPMKey 格式没有标准化，不同实现产出的文件互不相认——安全基础设施卡在「格式不统一」这种最原始的层面。"
      - label: "方案"
        text: "Embedded TPMKey policy 系列让 initramfs 直接加载 TPMKey 文件（内含密封密钥 + 策略命令），内核自己校验策略摘要并重放命令——一周三版（v2→v3→v4，37 帖）快速收敛。"
      - label: "为什么"
        text: "作者明言目标是推动 TPMKey 标准化：广泛实现草案的子集，用互操作性倒逼格式定稿。"
      - label: "效益"
        text: "磁盘加密、安全启动、设备身份的根设施走向统一格式——发行版和嵌入式厂商都能复用。"
      - label: "下一步"
        text: "v4 在评审中；同周 Jarkko 还翻新了 tpm_transmit_cmd（25 帖）并把废弃的 key_type_dead 删到 v9。"
    verdict: "安全基础设施的「标准化周」——格式统一比功能新增更根本。"
    link: "https://lore.kernel.org/linux-security-module/<20261217000802.3450604-1-jarkko@kernel.org>/"

  - type: divider
    label: "📊 板块热度"
    kind: section
  - type: image
    src: "http://kernelplayer.oss-cn-beijing.aliyuncs.com/kernel-blog/2026-12-21/board-heat-week.png"
    alt: "板块热度条形图 · 本周（12-15~12-21）累计"
  - type: paragraph
    text: >-
      本周 12 板块累计：net 5271 · DRM 3507 · mm 2297 · fs 1178 · media 1121 ·
      PCI 842 · LSM 711 · rt 605 · Rust 481 · block 444 · arch 134 · virtio 2（合计 14593）。
      net 依旧榜首；<strong>media 1121 的关键在质量而非数量</strong>——本周的五个大系列全是
      「官方下场」级别的。LSM 711 的高位来自 TPM/KEYS 系列群。

  - type: divider
    label: "📰 media 视频采集"
    kind: section

  - type: highlight
    title: "★ Arm Mali-C720 ISP 驱动 v2：Mali ISP 的官方上游首秀"
    meta: "〔12-15 21:27 北京〕· [PATCH v2 00/23] Add Arm Mali-C720 Image Signal Processor Driver · Arm"
    points:
      - label: "定位"
        text: "Mali 系列不止 GPU——C720 是面向嵌入式/移动的新 ISP；此前用它的厂商只能靠私有驱动栈。"
      - label: "做法"
        text: "23 帖送完整 ISP 驱动进评审，v2 已吸收过一轮意见。"
      - label: "效益"
        text: "用 Mali-C720 的 SoC 从此有上游驱动 + 标准 V4L2 接口，不再依赖厂商私有栈。"
    relevance: "和你相关：ISP 是相机链路最难上游化的部件；官方下场，这个系列值得长期盯。"
    link: "https://lore.kernel.org/linux-media/<20261215-b4-initial-upstream-candidate-v2-0-b8bde344bd84@arm.com>/"

  - type: highlight
    title: "★ iris 解码固件崩溃修复 27 帖：固件容错的教科书"
    meta: "〔12-17 07:15 北京〕· [PATCH 00/27] media: iris: fix decoder firmware crashes and stalls · Qualcomm"
    points:
      - label: "定位"
        text: "高通视频解码驱动 iris 的固件崩溃/卡死修复包——错误恢复、状态同步、边界条件一次收口。"
      - label: "效益"
        text: "「固件出错时驱动能识别、隔离、恢复」——这是量产稳定性的正解。"
    relevance: "和你相关：做视频解码稳定性时，这 27 帖是现成的容错范式参考。"
    link: "https://lore.kernel.org/linux-media/<20261217-iris-gen1-fixes-v1-0-8ee658176c5f@oss.qualcomm.com>/"

  - type: toc
    items:
      - label: "MTK 解码加固"
        text: "vcodec 无状态解码路径加固 34 帖——处理不可信码流的防御深度"
      - label: "多上下文操作 v3"
        text: "同一设备节点跑多个独立采集/编码上下文的框架能力（24 帖，Ideas on Board）"
      - label: "CAMSS SOF v5"
        text: "帧时间戳硬件打点到第五版——多摄同步的精度来源"
      - label: "mt8196 v11 / MT8189 v14"
        text: "联发科双平台编解码持续推进"

  - type: divider
    label: "📰 DRM 显示"
    kind: section
  - type: toc
    items:
      - label: "msm 新 GPU"
        text: "Hawi / Maili GPU 支持 v2（17 帖）——高通新平台的图形栈上游"
      - label: "DP DSC 双模式"
        text: "DisplayPort 显示流压缩 SST/MST 支持 v2（15 帖）——高分辨率显示的带宽解法"
      - label: "HDMI 清理 v4"
        text: "连接器 API 清理 + HDMI 2.0 测试覆盖（24 帖，Collabora）"
      - label: "ttm/xe 回收 v9"
        text: "高阶回收挪出前台到第九版（30 帖）"
      - label: "vGPU v8"
        text: "NVIDIA 虚拟 GPU 管理器第八版（32 帖）"

  - type: divider
    label: "📰 mm / 调度"
    kind: section
  - type: toc
    items:
      - label: "deadline v16"
        text: "带宽记账系列到 v16（58 帖）——从 v11 一路磨过来，跨两周的长线"
      - label: "mm fixes part 4"
        text: "非紧急修复第四批（28 帖）——常规收口"
      - label: "PG_folio 可映射标记"
        text: "用 PG_folio 标识可映射 folio（26 帖，瞄准 7.6）"
      - label: "coco 共享粒元分配器"
        text: "机密计算 guest 的共享内存分配器 v12（37 帖）"

  - type: divider
    label: "📰 PCI / net"
    kind: section
  - type: toc
    items:
      - label: "CPR v16"
        text: "高通 CPR3/CPR4/CPRh 电源管理 70 帖——四代老 SoC 的现代电源管理"
      - label: "Nord PCIe EP"
        text: "高通新 PCIe 端点控制器 v2（13 帖）——EP 模式是「SoC 做成卡」的方向"
      - label: "Homa v21"
        text: "Stanford 的 RPC 传输协议第 21 轮冲 net-next"
      - label: "ftgmac100 v2/v3"
        text: "Aspeed BMC 网卡的 TX SG、复位竞争修复"

  - type: divider
    label: "📰 fs"
    kind: section
  - type: toc
    items:
      - label: "ntfs 三版"
        text: "延迟分配记账修复 v10→v12——一个系列一周三版"
      - label: "fs-verity XFS v23"
        text: "只读完整性校验扩到 XFS（27 帖，长征系列）"
      - label: "smb 重连 v9"
        text: "SMB 客户端不在重连/卸载中睡眠（25 帖）"

  - type: divider
    label: "📰 Rust"
    kind: section
  - type: toc
    items:
      - label: "Ownable v24"
        text: "Rust 所有权抽象到第 24 版（5 帖）——驱动内存管理的 Rust 化基础件"
      - label: "rust dma v2"
        text: "DMA 必须先完成设备配置（RFC v2，10 帖）——Rust DMA 安全边界"

  - type: divider
    label: "🧭 合入状态"
    kind: section
  - type: toc
    items:
      - label: "在审"
        text: "⬜ 本周重点 8 个系列三镜像反查：Mali-C720 / Glymur AV1E / iris / MTK 加固 / TPMKey v4 / CPR v16 / vGPU v8 / 多上下文 v3——mainline 与 linux-next 均未命中"
      - label: "判读"
        text: "全部在近一周内发布，「未合入」是正常滞后；iris 修复、MTK 加固这类「加固包」比新驱动更接近合入"
      - label: "盯什么"
        text: "deadline v16 与 CPR v16 这类两位数版本的成熟系列最值得盯下个合并窗口"

  - type: divider
    label: "📰 架构动向"
    kind: section
  - type: toc
    items:
      - label: "视频链路的官方化"
        text: "Arm/Qualcomm/MediaTek 同一周官方送驱动——视频链路从「社区逆向」转向「厂商主导上游」"
      - label: "TPM 的标准化推进"
        text: "TPMKey 一周三版 + 核心函数翻新——用广泛实现倒逼格式定稿，是标准落地的正确打法"
      - label: "AI 审查进 stable"
        text: "Sashiko 审 landlock、AUTOSEL 挑回移植——AI 在内核维护里从「写代码」扩展到「挑代码」"
      - label: "老平台长尾"
        text: "CPR v16 给 2016 年的 SoC 补现代电源管理——上游内核的生命周期远长于厂商 BSP"

  - type: divider
    label: "📰 与你方向的交叉点"
    kind: section
  - type: toc
    items:
      - label: "camera 链路"
        text: "采集（CAMSS SOF v5）→ ISP（Mali-C720）→ 处理（多上下文 v3）→ 编解码（Glymur/iris/MTK）——整条链本周都有上游进展"
      - label: "显示"
        text: "DP DSC 双模式 + HDMI 清理 + msm 新 GPU——显示侧同样在补高端能力"
      - label: "面试素材"
        text: "「ISP 为什么难上游化」「TPMKey 标准化的意义」都是讲技术判断的好故事；CPR v16 是讲长尾维护的现成案例"

  - type: closing
    tagline: "如果对你有用，点个赞，或转给需要的朋友。"
    source: "数据来源：lore.kernel.org（全内核 13 列表）· 三镜像合入反查（mainline / next / stable）· 北京时间"
---
