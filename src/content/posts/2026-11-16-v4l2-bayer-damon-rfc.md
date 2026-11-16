---
title: "V4L2 扩容高比特 Bayer：20/24/28-bit 原始格式进 UAPI；DAMON 27 帖 RFC 让用户上报数据属性"
date: "2026-11-16"
desc: "11-16 雷达：Renesas 的 Niklas Söderlund 用 3 帖给 videodev2 增加 20/24/28-bit Bayer 像素格式，高比特深原始 sensor 有了标准表述；DAMON 提交 27 帖 RFC，让用户上报数据属性发现；相机侧附 ipu6 Tiger Lake 实机 bug、UVC 元数据包加固。"
column: "daily"
tags: ["media", "mm", "DRM", "net", "Rust", "fs"]
blocks:
  - type: hook
    text: >-
      今天最实用的一条给相机：<strong>V4L2 的像素格式表扩容了</strong>——20-bit、24-bit、28-bit
      三种 Bayer 原始格式加进 videodev2 UAPI，高比特深 sensor 的出图终于有了标准表述。
      另一边 DAMON 甩出 27 帖 RFC，把「用户上报数据访问属性」做进内存监控框架。

  - type: image
    src: "http://kernelplayer.oss-cn-beijing.aliyuncs.com/kernel-blog/2026-11-16/cover.png"
    alt: "封面 · 11月16日 · Bayer 格式扩容与 DAMON RFC"

  - type: divider
    label: "📊 板块活跃度"
    kind: section
  - type: image
    src: "http://kernelplayer.oss-cn-beijing.aliyuncs.com/kernel-blog/2026-11-16/board-heat.png"
    alt: "板块活跃度条形图 · 11-16 近 24h"
  - type: paragraph
    text: >-
      近 24h 各板块真实计数：net 407 · mm 213 · DRM 93 · fs 69 · LSM 62 · block 50 ·
      media 38 · PCI 27 · Rust 11 · rt 11 · arch 7 · virtio 0（合计 988）。
      周日量级明显回落；media 只有 38 条但含一条重要的 UAPI 变更——格式表的扩容不看条数。

  - type: divider
    label: "🎬 今日导读"
    kind: primary
  - type: toc
    items:
      - label: 头条
        text: V4L2 新增 20/24/28-bit Bayer——高比特深 raw sensor 的标准出口
      - label: 头条
        text: DAMON 27 帖 RFC——从「内核监控」到「用户上报数据属性」
      - label: 板块
        text: ipu6 Tiger Lake 实机 bug、UVC 元数据加固、hantro AV1 修复、sun4i DE33
      - label: 机制
        text: UAPI 格式表的演进纪律、DAMON 的用户反馈回路
      - label: 速查
        text: Bayer 格式、pixfmt、DAMON、ipu6、d_real

  - type: divider
    label: "💡 今日头条"
    kind: primary

  - type: headline
    title: "V4L2 扩容：20/24/28-bit Bayer 格式进 UAPI，高比特深 raw 有了标准表述"
    meta: "〔11-16 03:11 北京〕· [PATCH v2 0/3] media: uapi: videodev2: Add 20-, 24- and 28-bit bayer pixel formats · Niklas Söderlund (Renesas)"
    points:
      - label: 现状
        text: V4L2 的 raw Bayer 格式此前覆盖 8/10/12/14/16-bit。新的高比特深 sensor（工业、车载 HDR）出 20-bit 以上的原始数据，用户态没有标准 fourcc 可用，只能走私有格式或旁路。
      - label: 方案
        text: 3 帖按位深逐个新增格式族：20-bit、24-bit、28-bit Bayer——每种位深覆盖各 Bayer 排布（RGGB/BGGR/GRBG/GBRG 的组合）。由 Renesas 的 Niklas Söderlund 提交，且明确说明是为 R-Car 采集管线多驱动支持这些格式先行铺路——UAPI 与驱动拆开送审是标准做法。
      - label: 为什么重要
        text: 像素格式是 V4L2 的 ABI——一旦定了就不能随意改。给 sensor 选型时，「驱动能不能用标准格式表述数据」直接影响用户态能不能零改动接入。高比特深格式入表，等于给这类 sensor 开了正门。
      - label: 下一步
        text: v2 刚发，评审重点是 fourcc 命名与各驱动的映射表；合入后对应 sensor/桥驱动按新格式上报即可。
    relevance: "和你相关：做高比特深 or HDR raw sensor 时，先看这套新 fourcc——用它就能让 GStreamer/自研用户态按标准路径拿数据。"
    link: "https://lore.kernel.org/linux-media/<20261115-v4l2-add-raw-pix-v2-0-f66dd83e5f85@ragnatech.se>/"

  - type: headline
    title: "DAMON 27 帖 RFC：让用户态上报「数据属性发现」"
    meta: "〔11-16 04:29 北京〕· [RFC PATCH 00/27] mm/damon: let users report their data attribute findings · SeongJae Park"
    points:
      - label: 现状
        text: DAMON 是内核的数据访问监控框架——追踪哪些内存被谁访问、冷热如何。但它只「观测访问」，不理解数据的业务属性（比如哪些页是相机帧、哪些是日志缓冲）。
      - label: 方案
        text: 27 帖 RFC 引入「用户上报数据属性发现」的通道：用户态可以把自己对内存区域的属性判断（冷热之外的信息）反馈给内核，DAMON 据此做更精准的决策。
      - label: 为什么
        text: 这是把 DAMON 从单向观测器变成双向反馈回路——内核提供观测数据，用户提供业务语义，两者结合才能做「按业务价值回收」这类策略。27 帖的规模说明这不只是加个接口，而是框架级扩展。
    relevance: "和你相关：相机管线的 buffer 池如果能标注「帧缓冲/控制面」属性，回收策略就能区别对待——这个 RFC 是往那个方向的第一步。"
    link: "https://lore.kernel.org/linux-mm/<20261115202849.99134-1-sj@kernel.org>/"

  - type: divider
    label: "📰 media"
    kind: section

  - type: highlight
    title: "★ ipu6 实机 bug：Tiger Lake 上 packed raw 抓帧永远不完成"
    meta: "〔11-16 01:54 北京〕· media: ipu6: packed raw capture never completes a frame on Tiger Lake (Surface Pro 7+)"
    points:
      - label: 问题
        text: IntelliSense IPU6 在 Tiger Lake（Surface Pro 7+）上，packed raw 采集永远等不到帧完成——这类「stream on 之后没有 frame」的 bug 在相机 bring-up 里最典型。
      - label: 价值
        text: 这是一份实机 bug 报告而非补丁，但它精确描述了硬件代际差异下的采集失败——对做 IPU6/笔记本相机的人是有用的线索。
    relevance: "和你相关：raw 采集不完成时，排查看格式协商（packed vs unpacked）与管线内各段配置是否一致——这类报告是最真实的排障教材。"
    link: "https://lore.kernel.org/linux-media/<20261115175422.8662-1-firassharary3@gmail.com>/"

  - type: highlight
    title: "★ UVC 元数据包加固：拒绝比头部还短的包"
    meta: "〔11-15 20:17 北京〕· [PATCH] media: uvcvideo: Reject metadata packets shorter than their header"
    points:
      - label: 做法
        text: UVC 驱动的元数据解析此前不检查包长——比 header 还短的畸形包会被继续解析。补丁在入口处直接拒收。
      - label: 意义
        text: USB 视频类设备的元数据来自外部，长度不可信；入口校验是驱动安全的基本功。
    relevance: "和你相关：解析设备上报的变长数据（metadata、私有描述符）时，先校验「够不够长」永远是第一条。"
    link: "https://lore.kernel.org/linux-media/<20261115121701.189-1-enscrpt@pm.me>/"

  - type: highlight
    title: "★ hantro AV1 解码：修两处参考帧读取"
    meta: "〔11-15 16:59 北京〕· [PATCH 0/2] media: verisilicon: av1: Fix two reference reads"
    points:
      - label: 做法
        text: 两帖修正 AV1 解码器读取参考帧的两处错误——其中一处是按参考帧的偏移读取分段图（segmentation map）。
      - label: 意义
        text: stateless 解码器的参考帧管理是最易错的地方；这类小修复是「老硬件长期可用」的日常维护。
    relevance: "和你相关：stateless 解码的复杂度全在用户态的参考帧描述，驱动侧读错偏移就是花屏/崩溃——修法值得对照。"
    link: "https://lore.kernel.org/linux-media/<20261115-b4-vpu981-av1-refs-v1-0-c65769715db9@gmail.com>/"

  - type: divider
    label: "📰 DRM / fs / net"
    kind: section

  - type: highlight
    title: "★ sun4i DE33 显示引擎支持 v3：老 Allwinner 平台的显示更新"
    meta: "〔11-15 14:11 北京〕· [PATCH v3 0/8] drm/sun4i: update DE33 support"
    points:
      - label: 定位
        text: DE33 是 Allwinner 的显示引擎一代；8 帖更新驱动以覆盖新的硬件配置。
      - label: 意义
        text: 老平台显示栈的持续维护，是「上游驱动不抛弃存量硬件」的又一例。
    relevance: "和你相关：小平台显示驱动的更新节奏，可对照 RK 平台的上游化路径。"
    link: "https://lore.kernel.org/dri-devel/<20261115061102.229680-1-jernej.skrabec@gmail.com>/"

  - type: highlight
    title: "★ d_real() 允许失败：overlayfs 的错误路径大修，13 帖"
    meta: "〔11-15 22:02 北京〕· [PATCH 00/13] fs: let d_real() fail"
    points:
      - label: 定位
        text: d_real() 是 overlayfs 的核心原语——把上层 dentry 解析到底层真实 dentry。它此前被假设「不会失败」，13 帖把它改成可失败并处理所有调用方。
      - label: 意义
        text: 「不可能失败的接口」是内核里的定时炸弹（和 DRM reset 退役同源）；让它可失败是正确性工程。
    relevance: "和你相关：自己写接口时，凡有失败可能就必须可返回错误——这 13 帖是反面教材转正的标准案例。"
    link: "https://lore.kernel.org/linux-fsdevel/<20261115-work-ovl-d_real-v1-0-ca155efbcb2e@kernel.org>/"

  - type: more
    title: "更多动态"
    items:
      - link: "https://lore.kernel.org/netdev/<20261115022607.348112-1-almasrymina@google.com>/"
        text: "[PATCH net-next v3 0/6] net: devmem: support leased RX and TX queues on netdev unregister"
        time: "11-15 10:26"
      - link: "https://lore.kernel.org/linux-block/<20261114-bug-block-elevator-unchanged-v2-0-5a1fe7d72fa0@linux.dev>/"
        text: "[PATCH v2 0/2] block: make changing to the current I/O scheduler cheap again"
        time: "11-15 09:58"
      - link: "https://lore.kernel.org/linux-mm/<20261115024455.1465726-1-zhaonanzhe@xiaomi.com>/"
        text: "[RFC PATCH v4 0/4] mTHP-friendly compression in zsmalloc and zram based on multi-pages"
        time: "11-15 10:46"
      - link: "https://lore.kernel.org/linux-mm/<20261115-b4-nfqueue-memory-accounting-v1-9-b9cc30819997@asgari.net>/"
        text: "[PATCH RFC nf-next 9/9] selftests: netfilter: exercise nfqueue memory accounting"
        time: "11-16 06:35"
      - link: "https://lore.kernel.org/rust-for-linux/<20261115-exp-phy-rs-maybelocked-v2-0-8fa7897a0352@gmail.com>/"
        text: "[PATCH RESEND v2 0/3] rust: net: phy: soft_reset may run without phy_device->lock"
        time: "11-15 14:47"
      - link: "https://lore.kernel.org/linux-fsdevel/<20261115180343.576773-1-koray.fra@gmail.com>/"
        text: "[RFC PATCH v4 00/10] add provenance time (ptime)——ptime 第四版，这次映射进 CIFS"
        time: "11-16 02:04"

  - type: divider
    label: "📌 机制雷达：今天值得记住的 3 条"
    kind: primary
  - type: toc
    items:
      - label: UAPI 格式表的演进纪律
        text: 像素格式是 ABI，新增走「维护者亲发、逐位深评审、fourcc 规范命名」的流程——比驱动补丁慢，但一次定对
      - label: DAMON 的反向通道
        text: 监控框架开始接受用户语义反馈——「内核观测 + 用户属性」的组合让内存策略能按业务价值做
      - label: 可失败的接口才是健康的接口
        text: d_real() 的 13 帖与 DRM reset 退役同思路：把「假设不会失败」改成「显式可失败」，错误路径才写得对

  - type: divider
    label: "📖 本期概念速查"
    kind: primary
  - type: toc
    items:
      - label: Bayer 格式 / fourcc
        text: sensor 原始数据的像素排布（RGGB 等）与位深组合，用 fourcc 编码；新增位深即新增格式族
      - label: DAMON
        text: 内核的数据访问监控框架；本 RFC 让它接受用户上报的数据属性，形成双向反馈
      - label: ipu6
        text: Intel 笔记本的 IPU（图像处理单元）驱动；Tiger Lake 的 packed raw 采集有实机 bug 在报
      - label: d_real()
        text: overlayfs 把上层 dentry 解析到真实底层 dentry 的原语；本系列允许它失败并修所有调用方
      - label: nfqueue 记账
        text: netfilter 队列的内存用量纳入 memcg 记账——排队的内存也该算在谁头上

  - type: closing
    tagline: "如果对你有用，点个赞，或转给需要的朋友。"
    source: "数据来源：lore.kernel.org（全内核 13 列表）· 北京时间"
---
