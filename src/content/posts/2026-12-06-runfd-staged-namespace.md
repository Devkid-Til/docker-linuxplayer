---
title: "先把容器搭好，再启动进程：runfd 把命名空间构建变成 fd 操作"
date: "2026-12-06"
desc: "runfd v10 把容器构建收进 fd；RK3588 NPU teardown 修复；20/24/28-bit Bayer 进 UAPI。"
column: "daily"
tags: ["mm", "fs", "net", "PCI", "media", "DRM", "Rust", "block", "driver-core"]
blocks:
  - type: hook
    text: >-
      今天最重的一封是 <strong>runfd</strong>：把容器的「搭环境」从进程内部挪到 fd 上——先搭好、再启动，
      多线程运行时不再需要 helper 进程；相机侧同时补上了 <strong>20/24/28-bit Bayer 的正式格式号</strong>。

  - type: image
    src: "http://kernelplayer.oss-cn-beijing.aliyuncs.com/kernel-blog/2026-12-06/cover.png"
    alt: "封面 · 12月6日 · runfd 先搭容器再启动进程"

  - type: divider
    label: "📊 板块活跃度"
    kind: section
  - type: image
    src: "http://kernelplayer.oss-cn-beijing.aliyuncs.com/kernel-blog/2026-12-06/board-heat.png"
    alt: "板块活跃度条形图 · 12-06 近 24h"
  - type: paragraph
    text: >-
      近 24h 各板块真实计数：net 460 · mm 303 · fs 169 · DRM 159 · PCI 105 · media 86 ·
      LSM 80 · arch 64 · rt 54 · Rust 36 · block 33 · virtio 0（合计 1549）。
      比昨日（2668）回落 42%：<strong>DRM -62%、Rust -76%、media -53%</strong> 回落最明显，
      <strong>arch 从 20 升到 64（+220%）</strong>是唯一大涨，LSM 基本持平（77→80）；net 仍是第一大板块。

  - type: divider
    label: "🎬 今日导读"
    kind: primary
  - type: toc
    items:
      - label: 头条
        text: runfd RFC v10——命名空间先构建、进程后启动，容器运行时可以只在 fd 上操作
      - label: media
        text: V4L2 补齐 20/24/28-bit Bayer；RK3588 NPU 驱动 teardown 修复
      - label: mm
        text: BPF 看到已释放 task 的 parent/leader；zram 大页压缩吞吐 +15–25%
      - label: PCI / fs
        text: CXL Type 2 复位 v18；fileattr 加 xflags 掩码；SMB 客户端一天 5 个内存安全 BUG
      - label: 机制
        text: HID 插件框架 v7、驱动信任授权 v5、KVM SMT 保护 v6、BPF arena 外部页导入
      - label: 速查
        text: runfd / NS_SET_IDMAP / MOVE_MOUNT_T_MNTNS / CLONE_INTO_RUN / HDM / xflags

  - type: divider
    label: "💡 今日头条"
    kind: primary

  - type: headline
    title: "容器不用再「一边启动一边搭牢房」：runfd 让命名空间先构建、进程后启动"
    meta: "〔12-05 11:26 北京〕· [RFC PATCH v10 00/28] runfd: Staged namespace execution"
    points:
      - label: 现状
        text: 容器运行时（runc、bubblewrap、systemd-nspawn 等）建隔离环境时，让一个短命 helper 进程进入新命名空间后用管道停住；父进程隔空写 /proc/<pid>/uid_map，把宿主整张挂载表 clone 一份再用 pivot_root 拆掉，最后 fork+exec。
      - label: 痛点
        text: 这些原语设计成从进程内部一步步调用（unshare/setns）；多线程运行时不能直接这么做——Go 写的 runc 只能塞一个 C trampoline 绕过。构建过程中环境是半成品：既难做可信度量（IMA 只测到某一步），也是容器安全的老大难。
      - label: 方案
        text: v10 反转顺序：runfd() 返回一个匿名 inode 控制 fd（RUNFD_INIT），一次性分配 user/mount/PID/UTS/IPC/net/cgroup（及 time）命名空间，挂载命名空间初始为空；构建期用已有 fd 接口配置——NS_SET_IDMAP ioctl 原子装 uid/gid 映射、FSCONFIG_SET_RUN 把 fsopen/fsmount 的实例建进目标命名空间、move_mount 新增 MOVE_MOUNT_T_MNTNS/MOVE_MOUNT_CLONE 直接把树装进去；最后 clone3() 的 CLONE_INTO_RUN 才 spawn PID 1，waitid(P_RUNFD) 收尸。
      - label: 为什么
        text: 不另造一套命名空间 API——复用 fsconfig/move_mount/clone3/waitid 这些 fd 化接口，runfd 只负责生命周期；构建期没有任何任务在命名空间里，所以多线程运行时也无需 helper；LSM/AppArmor/Landlock/BPF LSM 在分配、共享、进入、发信号四个点都有钩子。
      - label: 效益
        text: 运行时能用自身线程组搭容器；构建完成即可对最终环境做度量；run fd 可经 SCM_RIGHTS 传给特权 helper 只做 idmap。v10 已把新增系统调用收敛到 1 个、约 85 文件 2446 行；作者当晚仍在继续精简 LSM 钩子。
      - label: 下一步
        text: 仍是 RFC，没有合并信号；能否收敛取决于社区对 userns/mount 语义与 LSM 钩子面积的接受度。值得跟的是「namespace fd 化」这条线本身。
    verdict: "方向清晰：把容器搭建从进程内挪到 fd 上；但 RFC v10 还在形态讨论，先看社区对生命周期细节的态度。"
    link: "https://lore.kernel.org/linux-mm/<20261205032633.1702772-1-jarkko@kernel.org>/"

  - type: divider
    label: "📰 media"
    kind: section
  - type: highlight
    title: "相机 UAPI 补齐 20/24/28-bit Bayer：高比特深度的 raw 格式终于有正式编号"
    meta: "〔12-05 22:46 北京〕· [PATCH v3 0/3] media: uapi: videodev2: Add 20-, 24- and 28-bit bayer pixel formats"
    points:
      - label: 定位
        text: V4L2 UAPI 的 pixel format 层（videodev2.h）：现有标准 Bayer 格式到 8/10/12/14/16-bit 为止，20/24/28-bit 的高位深 sensor 只能用私有格式。
      - label: 做法
        text: v3 三封新增 SBGGR20/24/28 等格式编号、v4l2-common 与 ioctl 支持，并配三份 pixfmt-srggb20/24/28 文档；为 Renesas R-Car 采集管线（多个驱动将支持）先独立发 UAPI 系列，再上驱动。
      - label: 效益或下一步
        text: 高位深 sensor 可走标准管线，v4l2-ctl 等工具能识别；驱动侧工作按作者计划随后展开。
    relevance: "你的 sensor→CSI→ISP 链路里，pixel format 与 media bus format 必须成对；这种 UAPI 扩展是后续驱动支持的前置条件。"
    link: "https://lore.kernel.org/linux-media/<20261205-v4l2-add-raw-pix-v3-0-675e105dda32@ragnatech.se>/"

  - type: highlight
    title: "RK3588 NPU 驱动拆解修复：unbind、超时、close 都不再踩 IOMMU"
    meta: "〔12-05 14:51 北京〕· [PATCH v3 0/7] accel/rocket: Fix teardown with a job on the NPU"
    points:
      - label: 定位
        text: DRM accel 子系统里的 Rockchip NPU 驱动（accel/rocket），问题集中在 teardown 生命周期：file close、超时 reset、core unbind 三条路径与仍在跑 job 的交错。
      - label: 做法
        text: v3 七封：close 等最后一个真正上了 NPU 的 job；timeout/unbind 时先 reset core 再 detach IOMMU；停 scheduler 再释放 IOMMU group；probe/remove 串行化；scheduler teardown 释放残留 job；unbind 时把打开的文件迁到别的 core。
      - label: 效益或下一步
        text: Orange Pi 5（RK3588）KASAN 实测：修复前 10 次 SIGKILL 出现 12 次超时、IOMMU stall、iommu_detach_group oops、close 挂死与 drm_sched UAF；修复后 70 次 kill 全部无复现，推理性能不变。
    relevance: "直接是 RK3588 的内核代码；「先停硬件访问、再拆资源」的 teardown 顺序可供任何驱动参照。"
    link: "https://lore.kernel.org/linux-media/<20261205-rocket-fixes-v3-0-e5032fa408a3@gmail.com>/"

  - type: divider
    label: "📰 DRM"
    kind: section
  - type: highlight
    title: "V3D 3.3/4.1 退场：老树莓派 GPU 支持被删"
    meta: "〔12-05 23:22 北京〕· [PATCH v2 0/2] drm/v3d: Remove V3D 3.3 and 4.1 support"
    points:
      - label: 定位
        text: Broadcom V3D DRM 驱动同时养着多个 GPU 世代，3.3/4.1（BCM7268/BCM7278）已没有活跃使用者。
      - label: 做法
        text: v2 两封删掉 V3D 3.3/4.1 的支持路径，并从 DT bindings 移除对应兼容字符串。
      - label: 效益或下一步
        text: 驱动代码面缩小，后续重构不必再兼容老世代；老硬件留在旧内核。
    relevance: "看 DRM 如何做「硬件世代淘汰」，对维护下游 BSP 的人有参考。"
    link: "https://lore.kernel.org/dri-devel/<20261205-v3d-remove-33-41-v2-0-b87873c45c88@igalia.com>/"

  - type: highlight
    title: "virtio-gpu 旋转缓冲不再整帧重传：按已确认的 damage 增量上传"
    meta: "〔12-05 14:34 北京〕· [RFC PATCH 0/2] drm/virtio: avoid full uploads for rotating dumb buffers"
    points:
      - label: 定位
        text: virtio-gpu 的 dumb buffer 上传路径：旋转类缓冲每次把整帧 transfer 给 host，带宽都花在重复内容上。
      - label: 做法
        text: RFC 两封累积「host 已确认」的 damage 区域，只上传变化部分；配套 i-g-t 测试校验旋转缓冲的扫描结果。
      - label: 效益或下一步
        text: 虚拟显示带宽与延迟下降；还在 RFC，等 drm-misc 评审。
    relevance: "virtio-gpu 是虚拟机里显示默认路径，虚拟化场景会用得上。"
    link: "https://lore.kernel.org/dri-devel/<20261205063321.56168-1-tipreaditya@gmail.com>/"

  - type: divider
    label: "📰 mm"
    kind: section
  - type: highlight
    title: "幽灵父指针：BPF 能看到已释放 task 的 parent 和 group_leader"
    meta: "〔12-05 21:11 北京〕· [PATCH v2 0/8] fork, exit: fix use-after-frees on task pointers"
    points:
      - label: 定位
        text: 进程生命周期核心：task_struct 的 real_parent/parent/group_leader，与 BPF 可观测面的交界。内核只在 task 处于进程树时维护这些指针，而 BPF 在 fork 过程中、以及 release_task() 之后仍能读到。
      - label: 做法
        text: v2 八封不加引用，改为「树外只指向不会消失的 task」——fork 中指向正在 fork 的 task，释放后指向 init_task 或自身；release_task() 重置指针；taskstats（无 BPF 也会踩）与 amdkfd 两处同类 UAF 一并修；最后两封是可选的 RFC：按 Oleg 的思路把 group_leader 搬进 signal_struct。
      - label: 效益或下一步
        text: BPF 程序不再解引用已释放 task；配套 AI 生成测试在 v7.4-rc5 + KASAN 上复现原 bug，套上 1-5 封后消失。
    relevance: "进程退出路径与可观测性工具的经典竞态；release_task 的改动值得对照你的驱动/sched 阅读。"
    link: "https://lore.kernel.org/linux-mm/<20261204233428.14861-1-mason@kernel.org>/"

  - type: highlight
    title: "大页压缩进 zram：Android 语料实测 pageout 快 14–20%，swapin 快 18–26%"
    meta: "〔12-05 10:19 北京〕· [RFC PATCH v5 0/4] zram/zsmalloc: multi-page compression for large folios"
    points:
      - label: 定位
        text: mm 回收层的 zram 交换设备与 zsmalloc 分配器：现状是 large folio 一定被拆成 4KiB 块逐个压缩。
      - label: 做法
        text: RFC v5 让 zsmalloc 按 2 阶（16KiB，ZSMALLOC_MULTI_PAGES_ORDER 可调）粒度压缩存储大 folio；v5 继续讨论与 zram recompress、backing-device writeback 的兼容，暂时用 Kconfig 互斥。
      - label: 效益或下一步
        text: Pixel 6 上四个 App 语料：pageout 快 13.7–20.4%、swapin 快 17.5–25.6%（zstd 最多）；对象数降 74%，总内存反降（最坏合成场景 +5%）。
    relevance: "移动/嵌入式内存紧张场景的方向性优化，涉及 THP 与 swap 的协同。"
    link: "https://lore.kernel.org/linux-mm/<20261205021803.3704464-1-zhaonanzhe@xiaomi.com>/"

  - type: divider
    label: "📰 PCI"
    kind: section
  - type: highlight
    title: "CXL Type 2 设备终于能复位：HDM 解码器状态先缓存、复位后再恢复"
    meta: "〔12-05 12:15 北京〕· [PATCH v18 00/19] PCI/CXL: Add CXL reset support for Type 2 devices"
    points:
      - label: 定位
        text: PCI 复位框架与 CXL 内存设备：Type 2（带设备内存的加速器）此前没有标准复位路径，复位会丢 HDM 解码器配置，region 状态与硬件不同步。
      - label: 做法
        text: v18 十九封：枚举时缓存 endpoint HDM 状态；复位前关 CXL.cache、清 host 与设备缓存，复位后按缓存恢复解码器；reset_pending/regs_offline 防止复位中途 region commit/teardown 碰寄存器；把 CXL Reset 注册为 PCI reset method；KUnit 覆盖边界、零长、12-way interleave。
      - label: 效益或下一步
        text: 加速器可独立复位且不丢区域配置；但需要 CPU cache clean/invalidate 提供者（如 SMCCC 系列），没有时 cxl_reset 返回 -ENXIO、不回退 FLR。
    relevance: "PCIe 加速器生命周期 + 缓存一致性的组合题，GPU/加速器复位会碰到同类问题。"
    link: "https://lore.kernel.org/linux-pci/<20261205041453.3946529-1-smadhavan@nvidia.com>/"

  - type: highlight
    title: "释放桥窗口不再带走子资源：PCI 资源树加锁收紧"
    meta: "〔12-05 08:40 北京〕· [PATCH v2 00/16] PCI: Resource release fixes and improvements"
    points:
      - label: 定位
        text: kernel/resource.c 资源核心与 PCI 资源树：pci_release_resource() 不关心下面有什么，释放桥窗口会把驱动已申请的子区域一起带走，窗口重分配后资源树就乱了。
      - label: 做法
        text: v2 十六封：pci_release_resource() 拒绝带子节点的资源；新增 pci_release_resource_tree() 只释放 PCI 资源；检查与释放放在 resource_lock 下（resource core 首次暴露该锁）；前 5 封顺带修 BAR resize 回滚与固定资源保留。
      - label: 效益或下一步
        text: BAR resize 与桥窗口重分配更安全，也是「给已分配桥窗口重新 sizing」的前置；用 Resizable BAR 的 GPU 驱动需要关注。
    relevance: "和 DRM 的 BAR resize 直接搭界。"
    link: "https://lore.kernel.org/dri-devel/<20261205003957.3304-1-ilpo.jarvinen@linux.intel.com>/"

  - type: divider
    label: "📰 net"
    kind: section
  - type: highlight
    title: "TLS 设备卸载可能把明文发上线：三条路径被封"
    meta: "〔12-05 07:56 北京〕· [PATCH net v3 0/9] tls: device: don't put offload plaintext on the wire"
    points:
      - label: 定位
        text: net/tls 设备卸载路径上的 skb->decrypted 标记语义：标记表示数据还没被设备加密，而这个标记在路径切换时可能丢。
      - label: 做法
        text: v3 九封：1-3 封堵三条泄露路径——标记过的 skb 禁止 IPv4/IPv6 分片（分片会丢标记）；软件回退只加密带标记的 skb 并在输出清标记（bond slave 二次经过不再重复处理）；NIC 卸载要求标记，避免把上层设备的回退输出再加密一次。第 4 封清死代码，5-9 封用 bond/macvlan/nftables 做回归测试。
      - label: 效益或下一步
        text: 明文不上线；mlx5 双机复现并验证修复。作者注明明文暴露是代码推断、非线上抓包；1-3 封需成组回移。
    relevance: "「优化路径」里标记传播丢一下就是安全洞，卸载/RX 路径的标记纪律值得记住。"
    link: "https://lore.kernel.org/netdev/<20261204235642.36653-1-rjethwani@purestorage.com>/"

  - type: highlight
    title: "devmem 租借队列在设备注销时不再悬空"
    meta: "〔12-05 07:10 北京〕· [PATCH net-next v5 0/6] net: devmem: support leased RX and TX queues on netdev unregister"
    points:
      - label: 定位
        text: netdev 内存提供者（devmem：dma-buf 直收发）的租借 RX/TX 队列生命周期，与 netdev 注销的交错；虚拟设备（如 netkit）和物理 backing 设备都可能先消失。
      - label: 做法
        text: v5 六封：netdev_lock_if_alive() 守护租借队列操作；bind-rx 时把租借队列解析到物理设备与物理队列索引；注销时用 synchronize_net() 同步在途 lookup，并 unmap 剩余绑定。
      - label: 效益或下一步
        text: netkit/io_uring 等使用 devmem 的路径在设备注销时不 UAF，为完整生命周期管理铺路。
    relevance: "io_uring 网络与设备热拔路径的交集。"
    link: "https://lore.kernel.org/netdev/<20261204231030.3815575-1-almasrymina@google.com>/"

  - type: divider
    label: "📰 fs"
    kind: section
  - type: highlight
    title: "chattr 不用再读-改-写：fileattr API 增加 xflags 掩码"
    meta: "〔12-05 22:24 北京〕· [PATCH v5 00/12] Add f*_xflags_{rw,ro}_mask flags to the fileattr API"
    points:
      - label: 定位
        text: VFS fileattr API（chattr 背后的 file_getattr/file_setattr）：目前改一个 xflag 需要先读出全部位、改完再整体写回，存在 RMW 竞态。
      - label: 做法
        text: v5 十二封给 struct file_attr/file_kattr 加 xflags 掩码（fa_xflags_rw/ro_mask、fsx_xflags_*）与 AT_FILEATTR_MASKS；文件系统声明哪些位可改/只读，用户态只提交要改的位；新增 FS_XFLAG_PROJID/COMPR/ENCRYPT，ntfs 做首个转换示例。
      - label: 效益或下一步
        text: chattr 类工具免去 RMW、消除竞态，新 xflag 可扩展；作者自述 overlayfs 还有已知问题待处理。
    relevance: "VFS 接口变更，所有文件系统工具链都会碰。"
    link: "https://lore.kernel.org/linux-fsdevel/<20261205142411.164484-1-koray.fra@gmail.com>/"

  - type: highlight
    title: "同一个 24 小时里，SMB 客户端被报出 5 个内存安全问题"
    meta: "〔12-06 04:14 北京〕· [BUG]/[PATCH] smb/ksmbd 成对提交"
    points:
      - label: 定位
        text: cifs.ko 与 ksmbd 解析用户态与网络输入的内存安全边界。
      - label: 做法
        text: 一位研究者当天连发 5 组 [BUG]+[PATCH]：SMB2_set_info_init() 未检查数据长度致 slab 越界写；CIFSSMBSetCIFSACL() chmod 时越界写；ksmbd __query_dir() 读过目录项名；DFS 目标路径超 PATH_MAX 写出 UTF-16 缓冲；key-dump ioctl 与 session setup 竞态。补丁都是补长度检查或加锁。
      - label: 效益或下一步
        text: 本地/远程攻击面收紧；同日 Steve French 也发了 7.4-rc6 的 smb 修复 pull。
    relevance: "「外部输入先量长度」的补零范式，任何解析路径都适用。"
    link: "https://lore.kernel.org/lkml/<20261205201424.526865-1-piyus@iiitd.ac.in>/"

  - type: divider
    label: "📰 block"
    kind: section
  - type: highlight
    title: "错误注入的延迟 bio 要活到 disk 后面：引用、失败与标记传递三处修复"
    meta: "〔12-05 22:19 北京〕· [PATCH for-rc 0/3] block: error injection delay fixes"
    points:
      - label: 定位
        text: 块层错误注入的延迟 bio 生命周期：延迟期间 disk 可能被移除，bio 可能被 split 或改道到别的设备。
      - label: 做法
        text: for-rc 三封：延迟 bio 期间持有 disk 引用；disk 已移除时让延迟 bio 直接失败；BIO_ERROR_INJECTED 复制到 split，并在跨设备切换时清除。
      - label: 效益或下一步
        text: 错误注入测试不再因设备热拔挂起或 UAF，属 rc 阶段稳定性修复。同日 Jens 发了 7.4-rc6 的 block 修复 pull，hwmon/watchdog/smb 也各有 rc6 修复 pull——周末在收尾。
    relevance: "块层错误路径的引用计数纪律，做存储/热插拔测试的人会碰。"
    link: "https://lore.kernel.org/linux-block/<20261205141912.37608-1-haris.iqbal@linux.dev>/"

  - type: divider
    label: "📰 Rust"
    kind: section
  - type: highlight
    title: "Rust 版 DRM GEM shmem 修 PRIME 导入：不再错误释放导入对象的 SG table"
    meta: "〔12-05 21:17 北京〕· [PATCH v4 0/5] Fix import of dma-buf buffers as DRM GEM shmem objects"
    points:
      - label: 定位
        text: Rust DRM 抽象层（drm::gem::shmem）与 dma-buf PRIME 导入：导入对象的 SG table 归导出方所有，驱动不该释放。
      - label: 做法
        text: v4 五封：导入对象不再走 drm_gem_shmem_dumb_create()；新增 is_imported() 访问器；导入对象不释放 SG table；私有对象统一经 drm_gem_shmem_init() 初始化；实现 prime_import_sg_table 回调。
      - label: 效益或下一步
        text: Rust 驱动能安全导入 dma-buf，Asahi 等 Rust GPU 驱动方向受益。
    relevance: "Rust 抽象把「导入对象不拥有 SG table」这类 C 不变式编码进类型与生命周期，是读 Rust 驱动的好样本。"
    link: "https://lore.kernel.org/linux-media/<20261205-rust-drm-gem-shmem-imported-sgt-v4-0-f6ccbdafbb76@jannau.net>/"

  - type: divider
    label: "📌 机制雷达：今天值得记住的 5 条"
    kind: primary
  - type: toc
    items:
      - label: HID 插件框架 v7
        text: 把「按 HID usage page 工作」的驱动做成可插拔插件——hid-haptic 从只支持 hid-multitouch 改成通用插件；模块异步加载、插件注册后自动 reprobe（13 封） · <a href="https://lore.kernel.org/lkml/<20261206-hid-haptic-kmod-v7-0-3eea47035836@rong.moe>/">原文</a>
      - label: 驱动信任授权 v5
        text: 33 封系列：设备绑定驱动前先过信任授权策略（device_trust.default=bus/blocked/…），今天列表内继续有回复讨论 · <a href="https://lore.kernel.org/linux-pci/<20261205065417.GC31440@unreal>/">原文</a>
      - label: KVM SVM SMT 保护 v6
        text: AMD 主机侧支持 SMT 与 Enhanced SMT Protection，并重投从未注入的 SVM 事件（3 封） · <a href="https://lore.kernel.org/lkml/<cover.1796503783.git.prsampat@amd.com>/">原文</a>
      - label: BPF arena 外部页导入 v4
        text: arena 内存可以从外部页导入，让 arena 与设备/外部内存对接（5 封） · <a href="https://lore.kernel.org/linux-fsdevel/<20261205100518.687948-1-arighi@nvidia.com>/">原文</a>
      - label: livepatch v5
        text: 转换期间不丢掉正在退出的任务，补住 state 迁移的窗口（4 封） · <a href="https://lore.kernel.org/lkml/<20261205-klp-series-v3-v5-0-3d60c8ea9316@vt.edu>/">原文</a>

  - type: divider
    label: "📖 本期概念速查"
    kind: primary
  - type: toc
    items:
      - label: runfd / RUNFD_INIT
        text: 把一次容器运行的命名空间构建包装成匿名 inode 控制 fd；构建期处于 RUNFD_INIT、spawn 后进入 RUNFD_FORKING/RUNFD_RUNNING。
      - label: NS_SET_IDMAP
        text: 在 user namespace fd 上原子安装 uid/gid/projid 映射，替代往 /proc/<pid>/{uid,gid}_map 写文本。
      - label: FSCONFIG_SET_RUN
        text: fsconfig 时把文件系统实例直接建进某个 run 的命名空间，而不是调用者自己的命名空间。
      - label: MOVE_MOUNT_T_MNTNS / MOVE_MOUNT_CLONE
        text: move_mount 以挂载命名空间 fd 为安装目标；_CLONE 允许不带 OPEN_TREE_CLONE 递归 bind 克隆一棵树。
      - label: CLONE_INTO_RUN / waitid(P_RUNFD)
        text: clone3 把首个子进程直接 spawn 进已配置好的 run；waitid 用 run fd 收 init 的退出状态。
      - label: HDM decoder
        text: CXL 设备的内存解码器，把主机物理地址窗口映射到设备内存；复位前后必须缓存并恢复。
      - label: xflags
        text: fileattr 的可扩展 inode 属性位（chattr 的 FS_XFLAG_* 扩展）；新掩码接口让用户态只提交要改的位。
      - label: ZSMALLOC_MULTI_PAGES_ORDER
        text: zsmalloc 多页压缩的粒度配置，默认 2 阶（16KiB）——大 folio 按此粒度压缩存储。

  - type: more
    title: "更多动态"
    items:
      - link: "https://lore.kernel.org/linux-mm/<20261205032627.4745-1-songmuchun@bytedance.com>/"
        text: "mm：HVO vmemmap population 通用化 v2（7 封），PMD 可跨 section，powerpc 删掉私有实现"
        time: "12-05 11:26"
      - link: "https://lore.kernel.org/linux-mm/<20261204234637.93274-1-sj@kernel.org>/"
        text: "mm/damon：DAMOS core filters 升级为主目标选择方式 v3（3 封）"
        time: "12-05 07:46"
      - link: "https://lore.kernel.org/linux-media/<20261205212756.16953-1-devnexen@gmail.com>/"
        text: "media：Mali-C55 ISP 两处修复——未设置的 media bus code 不再误匹配、RGB bypass 的 resizer 源编码修正"
        time: "12-06 05:28"
      - link: "https://lore.kernel.org/linux-media/<20261205-vdpu2-errreset-v6-0-efd43e527e33@gmail.com>/"
        text: "media：Verisilicon VDPU2 错误处理 v6——错误不再报成功、出错后复位解码器"
        time: "12-05 14:51"
      - link: "https://lore.kernel.org/linux-media/<20261205-feat-udmabuf-huge-pfnmap-v4-0-c1e1a1d22e27@linux.dev>/"
        text: "media/dma-buf：udmabuf 大页 mmap 加速 v4（3 封），按 PMD 对齐大映射"
        time: "12-05 23:16"
      - link: "https://lore.kernel.org/linux-pci/<tencent_646202B910D8DCC6ADF5705708D37A8EA20A@qq.com>/"
        text: "PCI/DPC：恢复超时从默认值提到 60 秒 v3"
        time: "12-05 20:20"
      - link: "https://lore.kernel.org/linux-block/<8b442a4b-48b2-4c61-ba46-1517fc7dfd1c@kernel.dk>/"
        text: "block：7.4-rc6 修复 pull 发出（Jens Axboe）"
        time: "12-06 02:51"
      - link: "https://lore.kernel.org/lkml/<20261205-b4-ntfs3-extent-checks-v2-0-dc320696db6a@proton.me>/"
        text: "fs/ntfs3：接受 ntfs-3g 与 ntfs 写出的后续属性段 v2（3 封）"
        time: "12-06 02:27"

  - type: more
    title: "更多动态（续）"
    items:
      - link: "https://lore.kernel.org/netdev/<20261205012513.15379-1-mason@kernel.org>/"
        text: "net/bpf：解封装后重置 skb->transport_header，修 ESP offload 路径（2 封）"
        time: "12-05 20:56"
      - link: "https://lore.kernel.org/netdev/<20261205151201.2705110-1-julius@bairaktaris.de>/"
        text: "net/sched：sch_cake 两处整形记账修复——autorate 窗口与 SCTP GSO 计费"
        time: "12-05 23:12"
      - link: "https://lore.kernel.org/netdev/<20261205211954.22155-1-julius@bairaktaris.de>/"
        text: "netfilter：flowtable 不再把桥端口的 untagged pvid 算进 flow（2 封）"
        time: "12-06 05:19"
      - link: "https://lore.kernel.org/netdev/<20261205-sched-ematch-v1-1-24c0efb35d6d@certik.com>/"
        text: "net/sched：限制 ematch 容器求值次数，防超长链（安全加固）"
        time: "12-06 04:02"
      - link: "https://lore.kernel.org/dri-devel/<20261205-preemption_aware_hangcheck-v4-0-1df0153b07c2@gmail.com>/"
        text: "DRM/msm：hangcheck 感知抢占 v4（2 封），避免误判正在抢占的 GPU 为挂死"
        time: "12-06 00:02"
      - link: "https://lore.kernel.org/dri-devel/<20261205001701.1125045-1-sebastian.wick@redhat.com>/"
        text: "DRM/vkms：ConfigFS 设备移除的竞态修复 v2（2 封）"
        time: "12-05 08:17"
      - link: "https://lore.kernel.org/rust-for-linux/<20261204231941.2321126-1-tomo@flapping.org>/"
        text: "Rust：bug 宏支持 WARN_ON_ONCE() v3（2 封）"
        time: "12-05 07:19"
      - link: "https://lore.kernel.org/rust-for-linux/<tencent_414D76B86A62D41357EE01D2132CB1F24908@qq.com>/"
        text: "Rust：SPI 驱动抽象 v8 继续复审"
        time: "12-05 09:21"

  - type: closing
    tagline: "如果对你有用，点个赞，或转给需要的朋友。"
    source: "数据来源：lore.kernel.org（全内核 13 列表）· 北京时间"
---
