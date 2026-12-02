---
title: "Linux 内核驱动知识地图：从扫盲到深入"
date: "2026-12-03"
desc: "16 个板块的驱动知识地图，每个子系统按「定位一句话 → 扫盲 → 进阶 → 深入 → 典型问题」组织；典型问题全部给症状、根因、定位三步。完整页面直接可读。"
column: "journal"
tags:
  - "笔记"
blocks:
  - type: "hook"
    text: >-
      内核驱动 = <strong>框架填表</strong>：每个子系统都定义了一张 ops 表，驱动的工作就是填表 + 在
      probe 里注册，框架负责并发、缓冲、生命周期这些公共逻辑。遇到任何子系统，先找它那张表——
      这份地图就是按这个心智模型把常见子系统串起来的。

  - type: "paragraph"
    text: >-
      完整页面（独立样式、带目录导航和阅读进度条）在这里：
      <a href="/kernel-driver-knowledge-map.html"><strong>打开《Linux 内核驱动知识地图》→</strong></a>
      。共 16 节：从全景分层、驱动模型基础，到 V4L2 / DRM / IIO / TTY / I2C / SPI / GPIO /
      USB / MMC / 网络 / WiFi / CAN / 时钟电源，最后是调试工具箱与典型问题速查表。

  - type: "divider"
    label: "📚 目录一览"
    kind: "section"
  - type: "toc"
    items:
      - label: "0 怎么用"
        text: "三种读法：10 分钟速览 / 单点补课 / 系统性过一遍"
      - label: "1 全景分层"
        text: "用户态 → VFS → 子系统 → 总线设备模型 → 具体驱动 → 硬件，六层视角"
      - label: "2 驱动模型基础"
        text: "字符设备、platform 与设备树、中断 / 并发 / DMA——所有子系统的地基"
      - label: "3 V4L2"
        text: "视频采集与编解码的中枢：subdev + media controller 管拓扑，vb2 管 buffer"
      - label: "4 DRM / KMS"
        text: "显示链路的正确姿势：对象模型、原子提交、VBlank、热插拔"
      - label: "5 IIO 与 Input"
        text: "传感器读数与输入设备：sysfs / 触发缓冲、MT Protocol B"
      - label: "6 TTY / 串口"
        text: "最古老也最容易翻车：DMA、流控、粘包拆包"
      - label: "7 I2C / SPI / GPIO / pinctrl"
        text: "低速控制总线与引脚复用：总线拉死恢复、SPI 模式、pinmux 冲突"
      - label: "8 USB"
        text: "host 与 gadget 两条线：枚举三板斧、UVC 带宽、configfs"
      - label: "9 MMC / SDIO"
        text: "存储与 WiFi 的物理层：HS200/HS400 tuning、CRC、SDIO 固件加载"
      - label: "10 网络子系统"
        text: "net_device 与 NAPI：收包轮询、RX drop、TX timeout"
      - label: "11 WiFi"
        text: "cfg80211 / mac80211 / fullMAC 三层结构"
      - label: "12 CAN"
        text: "工业与机器人总线：SocketCAN、位时序、bus-off 恢复"
      - label: "13 时钟 / 电源 / DVFS / 热"
        text: "clk/regulator、OPP 表、thermal throttling"
      - label: "14 调试工具箱"
        text: "dmesg、oops 分析、ftrace、perf、debugfs、示波器——按问题选工具"
      - label: "15 典型问题速查表"
        text: "按症状找子系统：每个症状给「先怀疑」和「第一步命令」"

  - type: "divider"
    label: "✍️ 写法说明"
    kind: "section"
  - type: "paragraph"
    text: >-
      每个子系统的结构统一为「定位一句话 → 扫盲 → 进阶 → 深入 → 典型问题」；
      典型问题全部是量产里真实出现的形态，按「症状 → 根因 → 定位命令」三段式给出，
      而不是教科书式的概念罗列。内容交叉验证自本地 linux-next 源码、Rockchip Linux 6.12 SDK
      文档与实际量产问题。

  - type: "closing"
    tagline: "如果这份地图帮你省了几个小时的摸索，点个赞，或转给需要的同事。"
    source: "站长手记 · 知识地图系列"
---
