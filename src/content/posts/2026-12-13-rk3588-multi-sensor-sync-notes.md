---
title: "多传感器同步手记：多目采集里，难的不是带宽，是时间"
date: "2026-12-13"
desc: "四到六路相机加 IMU 同时采集，带宽好算、硬盘好买，真正卡住进度的是「这一帧到底发生在哪一刻」。这篇手记讲 RK3588 上两套相机方案怎么选、时间戳该信谁，以及为什么硬件触发这件事绕不过去。"
column: "journal"
tags: ["笔记", "日志"]
blocks:
  - type: hook
    text: >-
      做机器人数据采集，四到六路相机、IMU、激光雷达要同时录。带宽可以算，硬盘可以买，
      真正卡住进度的是另一个问题：<strong>这一帧画面，究竟发生在哪一刻？</strong>
      这篇手记记录我在 RK3588 上做多传感器同步的思路——两套相机方案怎么选、时间戳该信谁、为什么硬件触发绕不过去。

  - type: image
    src: "http://kernelplayer.oss-cn-beijing.aliyuncs.com/kernel-blog/2026-12-13/fig1-system.png"
    alt: "系统框架 · 同一方案内成组同型号：数据通路、IMU 通路与同步控制"

  - type: highlight
    title: "🔗 核心 HTML 文档与交互演示（建议先看）"
    meta: "与本文同源，直接打开即可，不用装环境"
    points:
      - label: "① 两套相机方案对比"
        text: "<a href=\"/rk3588-multi-sensor-sync/docs/camera-schemes.html\">打开方案对比与数据契约</a>：两套相机路线、数据格式、时间戳口径和 P0–P5 实施计划。"
      - label: "② 硬件拓扑"
        text: "<a href=\"/rk3588-multi-sensor-sync/docs/hardware-topology.html\">打开参考硬件拓扑</a>：可勾选模块、调帧率与曝光，查看触发/采集/IMU 的连接关系。"
      - label: "③ 交互时间轴"
        text: "<a href=\"/rk3588-multi-sensor-sync/docs/timeline-interactive.html\">打开多模块同步与交互时间轴</a>：从 60 秒会话级缩放到 10 毫秒单帧级，直接看触发、曝光、读出和 IMU 的时序；F 区补了 ToF 帧中点、LiDAR 逐点时间，以及它们到 t_cam 的对齐。"
      - label: "阅读顺序"
        text: "先看方案与硬件拓扑，再看交互时间轴；下面的正文是同一内容的文字解释。"

  - type: divider
    label: "一 · 问题不是带宽，是「同时」"
    kind: section

  - type: paragraph
    text: >-
      训练模型时，我们要把同一时刻的画面、IMU 读数、点云对齐成一条样本。如果相机 A 的画面晚了 5 毫秒，
      IMU 早了 3 毫秒，模型看到的就是一个<mark>从未真实存在过的世界</mark>。
      手抖、碰撞、快速旋转这些关键时刻，几毫秒的错位足以让「因果关系」变成「巧合」。

  - type: paragraph
    text: >-
      更麻烦的是，错位不会报错。录像看起来正常，回放也流畅，只有训练效果莫名变差。
      等到怀疑到同步上，往往已经采了几十个小时的废数据。所以我做的第一件事不是写驱动，
      而是先把「时间」这条线设计清楚：<strong>每一帧的时间戳从哪里来、精度是多少、可信到什么程度</strong>。

  - type: divider
    label: "二 · 两套相机，两条路线"
    kind: section

  - type: paragraph
    text: >-
      相机按快门方式分两类。一类是<strong>全局快门</strong>：所有像素同时曝光，整幅画面是同一个瞬间。
      另一类是<strong>卷帘快门</strong>：逐行曝光，画面上方和下方相差几毫秒到几十毫秒。
      手机拍高速旋转的风扇会看到「弯掉的扇叶」，就是卷帘快门造成的。

  - type: paragraph
    text: >-
      对应地，项目里准备了两套方案。方案 A 用全局快门传感器（SC233HGS 这一类），
      靠硬触发让四到六路相机在同一时刻曝光，定位是<mark>生产数据主线</mark>。
      方案 B 用卷帘快门的 ISX031 或 AR0820，靠外部触发加共享时钟对齐，
      定位是<strong>可部署的辅助和预训练数据</strong>——成本低、货期短，但时间精度让一档。

  - type: highlight
    title: "一条不能破的规则：同组必须同型号"
    points:
      - label: "为什么"
        text: "不同型号、不同镜头、不同固件，曝光延迟和读出时序都不一样，混成一组等于给每一路引入不同的系统误差。"
      - label: "结论"
        text: "A 组统一用 SC233HGS 或 AR0234，B 组统一用 ISX031 或 AR0820，各自成组采购。两路只用于双目调试，不参与正式采集。"

  - type: divider
    label: "三 · 时间戳该信谁"
    kind: section

  - type: paragraph
    text: >-
      这是整件事的核心。相机采集链路上有十几个时间点：触发信号到达、曝光开始、曝光结束、数据读出完成、
      驱动上报。每个环节都能「打个时间戳」，但它们的含义完全不同。

  - type: paragraph
    text: >-
      最直觉的做法是读取驱动里的时间戳。但 RK3588 的 RKCIF/RKISP 上报的
      <code>fs/fe_timestamp</code>，本质是驱动收到中断时调用的内核时间函数，
      它记录的是<strong>「软件知道这件事的时刻」</strong>，不是「硬件发生这件事的时刻」。
      中断有排队、调度有延迟，几毫秒的抖动很常见。

  - type: image
    src: "http://kernelplayer.oss-cn-beijing.aliyuncs.com/kernel-blog/2026-12-13/fig3-timing.png"
    alt: "硬件时间戳链路 · 触发硬件锁存 → 曝光 → 读出 → FS/FE → VB2 诊断"

  - type: highlight
    title: "真正的基准只有一处：硬件锁存"
    points:
      - label: "做法"
        text: "触发板输出 PWM 信号，信号的上升沿同时做两件事：启动相机曝光，以及把当前的精确计时器（PHC/GPS/RTC）数值锁存下来。这个被锁存的数，就是 trigger_ts。"
      - label: "为什么可靠"
        text: "锁存发生在硬件电路里，不经过操作系统。无论 CPU 当时在忙什么，这个数都不会变。"
      - label: "推论"
        text: "FS/FE 只有在引脚能引出、并由 MCU 或 FPGA 在同一个计时器上锁存时才有意义；做不到，就干脆不记录，只用触发时刻推导。"

  - type: divider
    label: "四 · 把一帧拆开看"
    kind: section

  - type: paragraph
    text: >-
      有了基准，剩下的就是算术。一次曝光可以用一条时间轴完整描述：
      <code>trigger_ts</code> 是触发沿锁存的时刻，加上传感器固定延时得到曝光起点，
      再加上曝光时间得到曝光终点，加上读出时间得到数据读完的时刻。
      全局快门和卷帘快门的差别，就体现在读出的那一段——卷帘要逐行扫过去，整帧读完比全局快门晚得多。

  - type: image
    src: "http://kernelplayer.oss-cn-beijing.aliyuncs.com/kernel-blog/2026-12-13/fig5-timeline.png"
    alt: "全链路时间轴 · 会话级 0–60 秒与单帧 0–33.3 毫秒两个尺度"

  - type: paragraph
    text: >-
      上面这张图有两层：上半部分是一次采集会话的六十秒，从 GPS 对时、PTP 收敛到相机开始录制；
      下半部分是单帧的三十三毫秒，把触发、曝光、读出、IMU 采样放在同一个尺度上看。
      有意思的是，<strong>IMU 并不是「读到就记」</strong>——它的采样也落在同一个硬件时基上，
      否则高频振动的相位会整段错开。

  - type: divider
    label: "五 · ToF 和 LiDAR 怎么和相机对齐"
    kind: section

  - type: paragraph
    text: >-
      ToF 和 LiDAR 不能用“数据包什么时候到”去配相机。ToF 更像一帧一帧曝光的相机，
      用积分/帧中点作为 <code>t_tof</code>；机械或半固态 LiDAR 则必须保留逐点或逐行的
      <code>point_time</code>，固态 LiDAR 可以用积分/帧窗口。融合时统一选相机的曝光中点
      <code>t_cam</code> 做参考时刻，不要求帧号相同，也不要求采样率相同。

  - type: paragraph
    text: >-
      对齐的顺序是：先让各设备处在同一个时间域，再用 IMU 插值得到 <code>t_cam</code> 时刻的姿态，
      把不同时间的点搬过来，最后用外参和内参做投影。LiDAR 逐点可写成
      <code>p_cam(t_cam) = T_cw(t_cam) · T_wl(t_l) · p_lidar(t_l)</code>；ToF 可写成
      <code>p_cam(t_cam) = T_cw(t_cam) · T_wt(t_tof) · p_tof(t_tof)</code>。
      自车运动由 IMU 补偿，目标自身运动还需要跟踪或 Doppler，不能靠时间戳解决。

  - type: highlight
    title: "交互演示现在放在主图之前"
    meta: "不再把 ToF/LiDAR 对齐埋在页尾"
    points:
      - label: "看时间关系"
        text: "交互页 F 区已移到主时间轴之前：ToF 按积分/帧中点，LiDAR 按 point_time，和 t_cam 对齐。"
      - label: "打开方式"
        text: '<a href="/rk3588-multi-sensor-sync/docs/timeline-interactive.html#fusion">打开“从时间同步到数据融合”</a>，再切到上面的主时间轴看触发、曝光和读出。'

  - type: paragraph
    text: >-
      还对照了 ATK RK3588 的 6.12 SDK：GMAC 的 stmmac 支持 PTP/PHC 和 MAC 硬件时间戳，
      但 PHY 时间戳没有启用；RKCIF/RKISP 的 FS/FE 时间戳仍是 ktime，不是硬件事件锁存。
      所以真实工程里仍然用 MCU/FPGA 触发时间戳板，SoC 负责接收和融合，不能用 SDK 的默认配置替代它。

  - type: divider
    label: "六 · 多台机器怎么对齐"
    kind: section

  - type: paragraph
    text: >-
      单机之内靠触发板，多机之间靠网络对时。RK3588 的以太网控制器支持硬件时间戳，
      可以跑 PTP 协议，让每台机器的本地时钟跟主时钟对齐；再进一步，用 GPS 的秒脉冲
      加恒温晶振驯服，把长期漂移也压住。这一层的目标是：不同机器录下的数据，
      放到同一根时间轴上仍然对得上。

  - type: divider
    label: "七 · 工程上真正花时间的地方"
    kind: section

  - type: paragraph
    text: >-
      同步方案定下来之后，工作量的大头在「让它稳定地跑」：统一的采集格式（MCAP 与 LeRobot v3）、
      掉帧检测、磁盘写满时的降级策略、设备掉线后的自动恢复，以及每一段数据旁边那份
      会话元数据——设备型号、固件版本、镜头参数、标定结果、时钟偏移，缺一样都会让事后分析变成猜谜。

  - type: paragraph
    text: >-
      目前的进度是：两套方案的对比、系统框架、硬件时间戳链路和 IMU 方案已经定型，
      时间轴从手绘改成模型驱动——事件公式写进脚本，帧率、曝光时间、触发相位都能调，
      图跟着模型重算，不再靠手工对时刻。

  - type: closing
    tagline: "同步精度买不来，也补不回来。它只能在设计的第一天被决定。"
    source: "RK3588 多传感器采集与同步 · 设计与实施记录（2026-12-11 至 2026-12-12）"
---
