---
title: "从一块 RK3588 开发板读懂 ISP：两条通路与一套可复现实验流水线"
date: "2026-12-14"
desc: "站长手记：用正点原子 RK3588、imx415 和一份真实 IQ JSON，拆开 ISP 的像素数据通路与控制通路，并把每次上板调参固化成可追溯的实验档案。"
column: "journal"
tags: ["教程", "笔记"]
blocks:
  - type: hook
    text: >-
      很多人以为 ISP tuning 就是拖滑块、调参数、看效果。真正上手一块 RK3588 开发板之后，
      我更愿意把它拆成两件事：<strong>先看清像素怎么流，再看清参数怎么来控制这条流水线</strong>；
      然后把每次实验都记下来，让结论可复现，而不是靠截图和记忆。

  - type: divider
    label: "🎬 导读：这篇手记讲什么"
    kind: primary

  - type: toc
    items:
      - label: "两条通路"
        text: "像素数据通路（ISP 硬件顺序）与控制/配置通路（IQ JSON、3A、/dev/video78、/dev/video79、sensor I2C）。"
      - label: "核心概念"
        text: "标定数据 vs 调优参数、Bayer CFA（imx415 是 GBRG）、按场景/ISO 分档、LUT/Gamma 只是颜色与色调链路的一部分。"
      - label: "实验流水线"
        text: "Experiment → Batch → Capture → Metrics / Diff → Conclusion → Ledger → HTML 节点回顾，以及“只保留最终有效版本”的归档规则。"
      - label: "真实结果与踩坑"
        text: "20 个 ISP 节点实验中的代表数据、板端 /tmp 被占满的故障、固定场景对实验可比性的影响。"

  - type: highlight
    title: "🔗 三个在线交互 HTML（建议边看边点）"
    meta: "直接打开即可，不用装环境"
    points:
      - label: "① 两条通路动态流程图"
        text: "<a href=\"/rk3588-isp/docs/isp-two-paths.html\">打开动态流程图</a>：可播放/暂停/单步，只切像素通路或控制通路，点击任意节点查看它是什么、JSON 字段、怎么生效、最终结果。"
      - label: "② imx415 IQ JSON 逐项解读"
        text: "<a href=\"/rk3588-isp/docs/imx415-iq-walkthrough.html\">打开逐项解读</a>：按 imx415 真实 IQ JSON 的流水线顺序，逐节点列出标定数据、参数示例、生效方式和当前开关状态。"
      - label: "③ 实验流水线回顾报告"
        text: "<a href=\"/rk3588-isp/experiments/report.html\">打开实验回顾报告</a>：按 ISP 流水线节点分组展示 20 个实验，包含节点知识、批次数据表、并排对比图、100% 裁剪、单独 DIFF 图和自动结论。"
      - label: "用法"
        text: "先打开动态流程图建立两条通路的空间感，再配合 IQ 逐项解读查具体字段；下文是同一内容的文字版。"

  - type: divider
    label: "🧭 先分清两条通路"
    kind: primary

  - type: paragraph
    text: >-
      ISP 最容易被讲乱的地方，是把“配置数据”“控制算法”和“像素处理阶段”混成一条线。
      正确的拆法是两条通路：<mark>像素数据通路</mark>是图像真正流过的硬件节点；
      <mark>控制/配置通路</mark>是用户态 3A、IQ JSON 和标定数据，在每帧旁边决定这些节点用什么参数。

  - type: paragraph
    text: >-
      像素数据通路按 RK3588 ISP3.0 的顺序是：
      <code>Sensor RAW → CSI/DPHY → CIF → rkisp1-vir1 → BLC → DPCC → LSC → GIC → AWB gain
      → HDR Merge → DRC/LTM → Dehaze → CAC → Bayer 2DNR → Bayer 3DNR → Demosaic
      → CCM → DeGamma/Gamma → 3D LUT → CPROC/IE → CSM → YNR → CNR → Sharp → CGC → Scaler</code>，
      最终从 mainpath（当前 <code>/dev/video71</code>）输出 NV12。

  - type: paragraph
    text: >-
      控制通路则是：<code>rkaiq_3A_server</code> 加载 IQ JSON，读取 <code>/dev/video78</code> 的每帧统计，
      运行 AE/AWB/AF，按当前增益和光源选择或插值 IQ 参数表，然后把 ISP 参数写入 <code>/dev/video79</code>，
      同时把曝光时间/增益通过 sensor 子设备（最终 I2C）写给 sensor。

  - type: image
    src: "http://kernelplayer.oss-cn-beijing.aliyuncs.com/kernel-blog/2026-12-14/isp-two-paths.png"
    alt: "RK3588 ISP 两条通路：像素数据通路（蓝）与控制/配置通路（紫）"

  - type: paragraph
    text: >-
      配套的 HTML 页面已随站点发布，可直接打开交互查看：
      <a href="/rk3588-isp/docs/isp-two-paths.html">ISP 两条通路动态流程图</a>
      （可播放/单步/点击节点看详情）与
      <a href="/rk3588-isp/docs/imx415-iq-walkthrough.html">imx415 IQ JSON 逐项解读</a>
      （按流水线节点列出真实字段、生效方式与当前状态）。

  - type: highlight
    title: "两个最容易混的点"
    meta: "先把概念归位，再谈参数"
    points:
      - label: "标定数据不是像素节点"
        text: "sensor_calib、ablc_calib、adpcc_calib、lsc_v2、ccm_calib 等是标定/配置表，由对应模块使用；它们不是从 Sensor 流到 BLC 的前一个处理阶段。"
      - label: "AE 不是画面滤镜"
        text: "AE 是运行在用户态 rkaiq_3A_server 里的闭环算法：看 /dev/video78 统计，决定曝光/增益，给 sensor 和 ISP 下发控制；它不在像素通路里直接改像素。"
      - label: "AWB 算法与 AWB gain 是两个位置"
        text: "wb_v21 的光源检测和增益计算在 3A 算法里；真正在 RAW 像素上乘 R/B 增益的是像素通路的 AWB gain 节点。"
      - label: "video79 不直接写 sensor I2C"
        text: "/dev/video79 是 V4L2 META_OUTPUT，写的是 ISP 模块参数（BLS/LSC/CCM/Gamma/NR/Sharp 等）；sensor 曝光和增益由另一条 sensor 子设备控制路径经 I2C 写入。"

  - type: divider
    label: "🔧 控制通路：/dev/video78 与 /dev/video79"
    kind: section

  - type: paragraph
    text: >-
      在板端的 media graph 里，<code>rkisp-input-params</code>（<code>/dev/video79</code>）和
      <code>rkisp-statistics</code>（<code>/dev/video78</code>）是 <code>rkisp-isp-subdev</code> 的两个专用 pad：
      video79 是 <code>V4L2_CAP_META_OUTPUT</code>（格式 <code>RK1P</code>），video78 是
      <code>V4L2_CAP_META_CAPTURE</code>（格式 <code>RK1S</code>）。它们传的是定长 meta 结构体，不是图像帧。

  - type: code
    lang: text
    text: |-
      rkisp-input-params (/dev/video79)  ->  rkisp-isp-subdev pad1
      rkisp-isp-subdev pad2  ->  rkisp_mainpath (/dev/video71) 等像素输出
      rkisp-isp-subdev pad3  ->  rkisp-statistics (/dev/video78)

      每帧闭环：
      ISP 处理第 N 帧
        ├─ 像素 -> /dev/video71
        └─ 统计 -> /dev/video78（RAWAE / RAWHIST / RAWAWB / RAWAF）
                     -> rkaiq_3A_server（AE / AWB / AF + IQ 查表）
                        ├─ 写 /dev/video79 -> 下一帧 ISP 各模块参数
                        └─ 写 sensor 子设备/I2C -> 下一帧曝光与增益
      参数在 shadow 寄存器中通常有 1~2 帧延迟。

  - type: paragraph
    text: >-
      video79 的参数默认由 <code>rkaiq_3A_server</code> 自动生成：根据增益在 ISO 分档间插值，
      根据 AWB 判断的光源选择 LSC/CCM 表。用户要手动干预，正常走官方 PC tuning tool
      （通过 <code>rkaiq_tool_server</code> 实时改 IQ 参数），或者像我们做实验那样修改 IQ JSON 后重启
      <code>rkaiq_3A_server</code>。直接写 <code>/dev/video79</code> 也可以，但要停掉或协调 3A 服务，
      并自己构造完整合法的 params buffer，不适合日常调参。

  - type: highlight
    title: "IQ JSON 里到底有什么"
    meta: "imx415_CMK-OT2022-PX1_IR0147-50IRC-8M-F20.json 实测"
    points:
      - label: "场景树"
        text: "main_scene 有 normal、hdr 两套；sub_scene 当前是 day；scene_isp30 下共 31 个模块。"
      - label: "ISO 分档"
        text: "Bayer 2DNR、Bayer 3DNR、YNR、CNR、Sharp 都按 LSNR/lcg、HSNR/hcg 两组再乘 13 个 ISO 档（50 到 204800），运行时插值。"
      - label: "标定数据"
        text: "sensor_calib 含 Gain2Reg/Time2Reg/CISGainSet/CISTimeSet；LSC 有 16 组表（7 个光源 × 100/70 渐晕 + GRAY_0），每表四通道各 289 个网格系数；CCM 有 14 个矩阵和 7 组光源插值系数。"
      - label: "LUT/Gamma 不是全部"
        text: "Gamma 是 49 点 1D 曲线，3D LUT 是 9×9×9 的 R/G/B 729 点表；颜色/色调链路还包括 AWB、CCM、DeGamma、CPROC/IE、DRC、Dehaze、CSM、CGC 等。"

  - type: divider
    label: "📷 像素通路：从 RAW 到 NV12"
    kind: section

  - type: paragraph
    text: >-
      以当前 imx415 的默认 IQ 为例，像素通路可以分成五段。注意“生效”和“关闭”都是实际读 JSON 得到的，
      不是从概念上假设。

  - type: highlight
    title: "1. RAW 前端：BLC → DPCC → LSC → GIC"
    meta: "先把物理/光学偏差校平"
    points:
      - label: "BLC"
        text: "enable=1，按 ISO 分档减 R/Gr/Gb/B 黑电平，当前值约 200，高 ISO 升到 209；关闭后实验 dark_Ymean 从 28.37 升到 53.54，暗部明显发灰。"
      - label: "DPCC"
        text: "坏点校正：Fast_Mode 按 ISO 给 Single/Double/Triple 等级，Expert_Mode 有 RK/LC/PG/RND/RG/RO 等阈值组；去掉 hot/dead pixel，避免后面插值出亮斑或彩边。"
      - label: "LSC"
        text: "镜头阴影校正：16 组空间增益表，R/Gr/Gb/B 每通道 289 个系数；按光源/渐晕档选表后按空间网格乘增益，解决四角变暗和颜色 shading。"
      - label: "GIC"
        text: "Gr/Gb 失衡校正；当前 enable=0。打开实验在当前桌面场景变化很小，说明该场景绿失衡不严重。"

  - type: highlight
    title: "2. 白平衡与 RAW 动态范围"
    meta: "AWB gain → HDR Merge → DRC → Dehaze → CAC"
    points:
      - label: "AWB gain"
        text: "wb_v21 的 lightSources 定义 7 个光源的 UV/XY 区域和标准增益（如 A 光源 [1.33574,1,1,3.23439]，D65 [2.32272,1,1,1.76158]）；算法选出增益后经 video79 作用到 ISP 的 AWB gain。"
      - label: "HDR Merge"
        text: "amerge_calib_v11 有 Long/Short 帧的 OE/MD 曲线和阻尼；但当前板端驱动没有可用的 HDR/DOL sensor 模式控制，暂时不能做真实多帧实验。"
      - label: "DRC/LTM"
        text: "当前默认 Enable=0；强逆光实验里打开并把 DrcGain 从 1 提到 2，Ymean 113.16 → 134.54、dark_Ymean 48.77 → 65.32，暗部提升、高光压缩。"
      - label: "Dehaze / CAC"
        text: "Dehaze 总开关 Enable=1，但 dehaze 核心 en=0、仅 enhance 开启；CAC enable=0 且 /etc/iqfiles/cac_map_42x24x34.bin 缺失，无法做色差校正。"

  - type: highlight
    title: "3. RAW 降噪与 Demosaic"
    meta: "Bayer 2DNR → Bayer 3DNR → Demosaic"
    points:
      - label: "Bayer 2DNR"
        text: "空域保边降噪，按 LSNR/HSNR × 13 ISO 分档；ISO50 示例 filter_strength=0.2、edgesofts=1、ratio=0.01、weight=0.49、diff_thld=1024。"
      - label: "Bayer 3DNR"
        text: "时域递归降噪；关闭实验中 HF +110%、flat_Ystd +241%，是当前场景里作用最明显的节点之一。"
      - label: "Demosaic"
        text: "imx415 驱动声明的是 MEDIA_BUS_FMT_SGBRG10_1X10 / SGBRG12_1X12，即 GBRG Bayer 排列；debayer 参数含方向滤波、阈值、debayer_cnr_strength=5 和按 ISO 的细节表。关闭色度滤波或降低 debayer CNR，HF_chroma 和色噪会上升。"

  - type: highlight
    title: "4. RGB 颜色与色调"
    meta: "CCM → DeGamma/Gamma → 3D LUT → CPROC/IE"
    points:
      - label: "CCM"
        text: "control.enable=1；14 个矩阵 + 7 组 aCcmCof 光源插值。A_100 矩阵示例 [1.59955,-0.239432,-0.360121; -0.5704,1.7628,-0.192334; -0.0647613,-1.17086,2.23562]；按 AWB 光源选矩阵/插值。"
      - label: "DeGamma / Gamma"
        text: "degamma_en=0；Gamma_en=1，Gamma_curve 49 点（0…4095）。关闭 Gamma 后实验 Ymean 下降约 53%，暗部被压死。"
      - label: "3D LUT"
        text: "common.enable=0；Table 中 R/G/B 各 729 个值（9×9×9）。启用实验后亮度分布、HF 和暗部都有变化。"
      - label: "CPROC / IE"
        text: "cproc 开启但 brightness/contrast/saturation/hue 都是 128 中性值；IE 关闭；CPSL 是补光灯控制（LED/IR/MIX），不是颜色滤镜。"

  - type: highlight
    title: "5. YUV 细节与输出"
    meta: "CSM → YNR → CNR → Sharp → CGC → Scaler"
    points:
      - label: "CSM"
        text: "BT.601 系数 [0.299,0.587,0.114,...]、full_range=1、偏移 0，把 RGB 转成 YUV，决定输出范围和矩阵。"
      - label: "YNR / CNR / Sharp"
        text: "都按 2 种 SNR 模式 × 13 ISO 分档。Sharp 关闭实验 HF 下降 28.8%~44.1%，画面变软；YNR/CNR 在当前正常光照固定场景下变化较小，低光高增益下差异会更明显。"
      - label: "CGC / Scaler"
        text: "CGC 当前两个开关都是 0；最终从 mainpath /dev/video71 输出 1920×1080 NV12，同时统计回到 /dev/video78。"

  - type: divider
    label: "🧪 实验流水线：把每次上板变成可追溯档案"
    kind: primary

  - type: paragraph
    text: >-
      调参很容易陷入“改一下、看一眼、忘了之前是什么”的状态。我们给板端实验做了一个 skill + 脚本
      <code>board-exp</code>，核心模型是 <strong>Experiment → Batch → Capture → Ledger</strong>：
      一个实验回答一个问题，一个实验下面有基线批次和多个变体批次，每个批次把当时的板子、拓扑、日志、
      IQ 备份、抓帧、指标、对比、结论全部落盘。

  - type: image
    src: "http://kernelplayer.oss-cn-beijing.aliyuncs.com/kernel-blog/2026-12-14/experiment-pipeline.png"
    alt: "可复现的上板实验流水线：单次实验闭环、Experiment/Batch 档案结构、台账与 HTML 报告"

  - type: paragraph
    text: >-
      <a href="/rk3588-isp/experiments/report.html">打开完整实验回顾报告</a>：
      按 ISP 流水线节点分组，能看到节点覆盖卡片、节点知识、每个实验的指标表、并排对比图、100% 裁剪、单独 DIFF 图和自动结论。

  - type: code
    lang: text
    text: |-
      experiments/
        EXP-YYYYMMDD-slug/
          experiment.json        # 问题 / 假设 / 成功标准 / 节点 / IQ 模块
          README.md              # 自动汇总的说明与结论
          batches/
            B000-YYYYMMDD-HHMMSS-baseline__media7-imx415-2-001a-dphy0-csi2-cif1-rkisp1-vir1-video71/
              batch.json         # 板子身份 / media graph / 参数 delta / 状态
              logs/              # dmesg / syslog / rkaiq / topology / commands
              captures/yuv/      # 原始 NV12
              converted/         # 转换后的 PNG
              assets/iq/         # before.json / after.json / iq.diff
              analysis/metrics.json
              checksums.sha256
              result.md
          compare/               # 并排图、单独 DIFF、对比 JSON/MD
        LEDGER.jsonl / LEDGER.md
        report.html              # 按 ISP 流水线节点分组回顾
        _archive/                # 过期/失败批次归档

  - type: paragraph
    text: >-
      每个批次命名带完整 media graph 拓扑，例如
      <code>media7-imx415-2-001a-dphy0-csi2-cif1-rkisp1-vir1-video71</code>，
      看到目录名就知道是哪条 sensor/CSI/CIF/ISP 路径；批次里记录 IQ 修改前后的值和远端备份，
      执行后自动恢复 IQ 并校验 sha256。抓帧固定 60 帧取最后一帧，转 PNG 后计算 Ymean、HF_center_crop、
      平坦区亮度/色度噪声、四角/中心亮度比、色偏、暗部均值、孤立亮点/暗点等指标。

  - type: highlight
    title: "对比页怎么不让结论骗人"
    meta: "从“看一眼”到“能量化解释”"
    points:
      - label: "彩色并排 + 100% 裁剪"
        text: "并排图统一 NV12→RGB 色彩转换，上方全幅缩小图、下方中心 100% 裁剪；避免只看缩小图看不出纹理差异。"
      - label: "单独 DIFF 与倍数解释"
        text: "逐通道计算 |基线 - 变体|，按 99.9 分位自适应放大（1 到 32 倍），并单独输出 DIFF PNG；页面说明“黑色=无变化，亮度约等于原始差×N”。"
      - label: "自动结论 + 可覆盖"
        text: "按 node_key 选主指标生成结论，例如 Sharp 看 HF 和亮度噪声、Demosaic 看 HF_chroma 和色偏；人工有判断可以覆盖。"
      - label: "HTML 节点回顾"
        text: "26 个流水线节点覆盖卡片可点击跳转，节点知识（是什么/功能/工程需求/什么时候调/专业关注点/how to tuning）与实验数据、对比图、结论放在同一页。"

  - type: paragraph
    text: >-
      为了让回顾页不成为“旧数据垃圾场”，规则里明确：<mark>每个实验只保留最终有效版本</mark>；
      场景换了、参数无效或抓帧失败的旧批次及时归档到 <code>_archive/</code>，同时从台账和 HTML 移除。
      今天重跑 Sharp/YNR/CNR 综合实验时，先把旧场景的整组实验归档，再在固定场景重新建立 B000/B001/B002；
      期间一次抓帧失败也是先恢复 IQ、归档失败批次，再重跑。

  - type: highlight
    title: "今天踩到的两个真实坑"
    meta: "工程细节比概念更磨人"
    points:
      - label: "板端 /tmp 被占满"
        text: "v4l2 一次抓 60 帧会在 /tmp 留下上百 MB 临时 NV12，累积后 /tmp 100% 导致抓帧失败。处理：恢复原始 IQ、归档失败批次、清理旧临时文件，并给抓帧脚本增加“抽出最后一帧后删除大文件、下载后删除远端临时帧”的逻辑。"
      - label: "实验场景必须固定"
        text: "旧综合实验是在桌面/网格椅背场景拍的，后来换成固定果汁盒/瓶子视角；跨场景指标不可比，因此旧实验归档重跑，而不是拿旧结论凑数。"
      - label: "HTML 跳转与懒加载"
        text: "图片没有 width/height 时，懒加载会让锚点位置跳动；给所有报告图片写入真实宽高、关闭平滑滚动、用即时 window.scrollTo 后，点击节点一次到位。"

  - type: divider
    label: "📌 最后记住这几句"
    kind: primary

  - type: toc
    items:
      - label: "两条通路"
        text: "像素通路决定一帧图像按什么顺序被处理；控制/配置通路决定每个节点每帧拿什么参数。不要把标定数据、AE、IQ JSON 画成像素流水线上的处理阶段。"
      - label: "标定 vs 调优"
        text: "标定解决 sensor/镜头/模组/光源的固定偏差（BLC/DPC/LSC/GIC/CCM/AWB 白点）；调优解决 3A 策略、降噪/锐化、动态范围、颜色风格和按场景/ISO 的分档取舍。"
      - label: "LUT 不等于 Gamma"
        text: "1D Gamma、RGB 域 9×9×9 3D LUT、RAW 域 LSC 空间增益表都是查表，但位置和职责完全不同；画质调优远不止 LUT。"
      - label: "可复现优先"
        text: "官方 PC tuning tool 用来实时探索，board-exp 把每次改动固化成可追溯批次；能复现、能对比、能回归，比记住某个“最佳参数”更重要。"

  - type: closing
    tagline: "先看清像素怎么流，再看清参数怎么控制；每改一个参数，都留下一条能回去的路。"
    source: "站长手记 · RK3588 / imx415 ISP 实战笔记<br>实验数据来自当前板端 imx415 默认 IQ JSON 与实际对比实验"
---
