---
title: "7.5 开窗与「伪文件当存储」176 条激辩；高通相机双平台齐进，RK 显示三连送审"
date: "2026-11-15"
desc: "本周内核雷达：7.5 合并窗口开闸，Mira220/Mira016 全局快门首批进城；循环设备写伪文件系统的边界之争单日 176 条讨论；高通 CAMSS Kaanapali v25 与 SM8750 v7 双线推进，瑞芯微 DP/HDMI/反交错三连落地评审。全周 14,430 条。"
column: "weekly"
tags: ["内存管理", "架构动向", "版本/发布"]
blocks:
  - type: hook
    text: >-
      本周主线三条：<strong>7.5 合并窗口开闸</strong>，媒体的首批 pull 带着 Mira220/Mira016
      全局快门进城；一条「<strong>伪文件系统文件不许当存储</strong>」的 RFC 升到 v2，单日
      <strong>176 条</strong>讨论——本周最有争议的话题；嵌入式侧，高通相机双平台（Kaanapali v25 /
      SM8750 v7）与瑞芯微显示三连同时推进。全周（6 天完整窗口）<strong>14,430 条</strong>。

  - type: image
    src: "http://kernelplayer.oss-cn-beijing.aliyuncs.com/kernel-blog/2026-11-15/cover-weekly.png"
    alt: 封面 · 11月15日 · 每周全局雷达

  - type: divider
    label: "📊 板块热度"
    kind: section
  - type: image
    src: "http://kernelplayer.oss-cn-beijing.aliyuncs.com/kernel-blog/2026-11-15/board-heat-weekly.png"
    alt: 板块热度条形图 · 本周累计（11-09～11-14，6 天）
  - type: paragraph
    text: >-
      本周 <strong>6 天完整窗口</strong>：net 4201 · mm 2783 · DRM 2273 · fs 1225 ·
      media 935 · PCI 889 · LSM 715 · block 569 · Rust 408 · arch 230 · rt 200 · virtio 2。
      net 以 4201 条独自领跑——合并窗口的网卡驱动更新与安全修复双密集；mm 的 2783 条由
      PISA、gmem、sb_rdonly、mglru 四线撑起；Rust 408 维持「实验项之后」的最强势头。

  - type: divider
    label: "🏆 本周头条：「伪文件当存储」之争升到 v2"
    kind: section
  - type: paragraph
    text: >-
      <code>[PATCH RFC v2 00/42] fs: don't use pseudo filesystem files as storage</code>——
      42 个补丁，从 loop/zloop 设备一路封堵到 nvmet、fuse、target fileio、USB gadget 大容量存储：
      <strong>伪文件系统（procfs/sysfs）里的文件不许当存储后端</strong>。单日 176 条讨论，
      本周最大的架构辩论。
    source: ""
  - type: toc
    items:
      - label: 为什么吵
        text: 有人拿 loop 挂伪文件做测试、有人当轻量沙箱——都是「未定义行为的侥幸」。封堵意味着与历史用法正面相遇，评审要回答「哪些是真需求」。<a href="https://lore.kernel.org/linux-mm/<20261114-work-loop-pseudo-v2-42-98639a2286fb@kernel.org>/">原文</a>
      - label: 怎么做
        text: 每个后端入口单独拒收伪文件系统文件（acct/erofs/fuse/target/nvmet/zloop/gadget），并配一整套 backing file 行为 selftests——「先划线、再测试、最后让用法显形」。
      - label: 怎么看
        text: 与 guest_memfd「替代提供者」同周推进，指向同一个趋势：<strong>内核在重新定义「什么能当什么」的契约边界</strong>——存储后端、DMA 来源、内存提供者都在被显式化。
  - type: divider
    label: "📰 本周其它重点"
    kind: section
  - type: toc
    items:
      - label: 7.5 合并窗口开闸，Mira220/Mira016 全局快门进城
        text: 媒体树向 Linus 发出 7.5 首批 pull，AMS-OSRAM Mira220 与 Mira016 全局快门 sensor 驱动随车进主干——合并窗口第一天就落地的相机硬件。<a href="https://lore.kernel.org/linux-media/<avSh-mkOAZpq6swU@zed>/">原文</a>
      - label: 高通相机双平台：Kaanapali v25 + SM8750 v7
        text: 新一代旗舰 Kaanapali 的 CAMSS 支持磨到第 25 版（PHY/CSID 1080/VFE 1080/TPG 2.4/DTS 全链路）；SM8750 到 v7 并带 IMX577 overlay。两条线并行，表示新一代手机相机栈在同时上游化。
      - label: fs 紧急只读语义统一 v3（33 帖、68 条讨论）
        text: xfs/ext4/btrfs/gfs2/ubifs 统一「出错后怎么进只读、能不能重挂」——跨 fs 语义对齐，通常是公共错误处理 API 的前置工程。<a href="https://lore.kernel.org/linux-mm/<20261113-work-fs-sb_rdonly-v3-33-0be92bb73709@kernel.org>/">原文</a>
      - label: PISA：IOVA 预映射超页（25 帖、78 条讨论）
        text: Google 的预映射 IOVA 分配器，把 DMA 映射从「每次分配都付」变成「一次预先付」——CoCo 场景是主要推手。<a href="https://lore.kernel.org/linux-mm/<20261109182533.3594984-1-lrizzo@google.com>/">原文</a>
      - label: device trust v2：绑定驱动前先判定设备可信
        text: 19 帖把「设备可不可信」的检查收进 driver core——「先绑定后防护」的旧模型被替换。<a href="https://lore.kernel.org/linux-pci/<20261109-device-trust-core-v2-0-3b12d9a9f861@nvidia.com>/">原文</a>
      - label: Squashfs 22 帖清 AI 补丁
        text: 维护者集中修 AI 生成补丁引入的边界与风格问题（越界检查、S64_MAX 防线、索引表内存安全）——AI 贡献的维护成本第一次以系列形式摊开。<a href="https://lore.kernel.org/linux-fsdevel/<20261111234402.252354-1-phillip@squashfs.org.uk>/">原文</a>
      - label: Rust 四线并进
        text: PCI SR-IOV v6（36 条讨论）、SPI 抽象 v8、移除 unbind 回调、drm::JobQueue——Rust for Linux 从总线到调度的抽象在逐层补齐。<a href="https://lore.kernel.org/dri-devel/<20261111223337.508989-1-xinmengs@nvidia.com>/">原文</a>
      - label: 瑞芯微显示三连
        text: DW DP 改进 v12（23 帖）、HDMI connector 初始化清理（25 帖）、IEP2 反交错驱动（RK3568/RK3588）——RK 显示栈的上游化继续。
  - type: divider
    label: "📚 LWN 本周"
    kind: section
  - type: paragraph
    text: >-
      <a href="https://lwn.net/Articles/1102549/">Synaptics patent claims stop work on DisplayLink drivers</a> ·
      <a href="https://lwn.net/Articles/1103190/">Locking down hibernation for the winter</a> ·
      <a href="https://lwn.net/Articles/1103429/">User namespaces + file capabilities = trouble</a> ·
      <a href="https://lwn.net/Articles/1100894/">Managing the kernel CVE flood</a> ·
      <a href="https://lwn.net/Articles/1102982/">Removing binder.c</a> ·
      <a href="https://lwn.net/Articles/1102593/">Containers as a recognized kernel object</a>
  - type: divider
    label: "🧭 合入状态"
    kind: section
  - type: toc
    items:
      - label: 本周四条重点系列：全部未合入
        text: 伪文件存储 v2、fs 只读 v3、Kaanapali v25、PISA v2——经本地三镜像反查（索引构建于 11-12，主线 HEAD 11-10、next HEAD 11-11），四条均未进主线、未进 linux-next。
      - label: 索引时效说明
        text: 反查基于 11-12 的镜像索引，11-12 之后新发的版本（Kaanapali v25 等）与索引之后的新合入无法观测——这是时间快照的固有边界，不是漏报。
      - label: 下周看的点
        text: 7.5 窗口尚开——本周新系列最早进 7.5；Kaanapali/SM8750 走 media 树需等窗口内提交，PISA 这类跨 mm/net 的 RFC 还要过数轮。
  - type: divider
    label: "⚙️ 机制雷达"
    kind: section
  - type: toc
    items:
      - label: 「什么能当什么」的契约显式化
        text: 伪文件不许当存储、guest_memfd 可插拔提供者、dma-buf 映射类型——三条本周线索指向同一件事：模糊的历史用法正在被显式契约替换。
      - label: 安全默认从「防错误」转向「防恶意」
        text: device trust（绑定前判信任）、PSP 明文外发修复、mlx5 对抗模式——默认不信任对端，正在成为核心层的公共姿态。
      - label: 长系列梯队的评审强度
        text: Kaanapali v25、PISA v2（78 条）、fs 只读 v3（68 条）、rocket v17——越是横跨多层的系列，版本号越吓人；版本高不是坏消息，是「方向已定、细节在磨」。
  - type: divider
    label: "📰 与你方向的交叉点"
    kind: section
  - type: toc
    items:
      - label: 相机：一周四平台
        text: Kaanapali v25、SM8750 v7、SM8150 四摄套件（11-10）、Mira220 全局快门随媒体树 pull 进主干——高通相机栈与全局快门 sensor 同时发力，相机方向的选型窗口正在打开。
      - label: RK 平台：显示与后处理
        text: DW DP v12、HDMI connector 清理、IEP2 反交错、dw-rockchip PCIe 挂起 v8——RK3588 的「工业盒子/大屏」链路在上游逐块补齐。
      - label: GMSL 与红外
        text: GMSL 同类解串器 ds90ub960 的 guard(mutex) 清理、ov7251 红外补光进 Surface Book 2、VD55G0/VD55G1 连续修正——多相机链路与红外场景的驱动维护活跃。
  - type: divider
    label: "📖 本期概念速查"
    kind: primary
  - type: toc
    items:
      - label: 合并窗口（merge window）
        text: 每个开发周期开头约两周，新功能在此合入；之后 rc 期只收修复。7.5 窗口本周开启。
      - label: 伪文件系统 / 存储后端
        text: procfs/sysfs 的内容由内核现场生成、无持久语义；本周围绕「能否当 loop/nvmet 等的后端」展开大辩论。
      - label: PISA
        text: 预映射 IOVA 超页分配器——把 DMA 映射成本从运行期挪到预先映射阶段，服务 CoCo 等场景。
      - label: device trust
        text: 设备可信判定；v2 把检查前移到驱动绑定之前，防止不可信设备在防护生效前就被配置。
      - label: Kaanapali / VFE 1080
        text: 高通新旗舰平台及其新一代 ISP 硬件版本；CAMSS 系列本周到第 25 版。
      - label: IEP2
        text: Rockchip 第二代图像增强处理器，本周以 V4L2 反交错驱动形式进入上游评审。
  - type: closing
    tagline: "如果对你有用，点个赞，或转给需要的朋友。"
    source: "数据来源：lore.kernel.org（全内核 13 列表）· 北京时间 · 三镜像反查索引 11-12"
---
