# imx415 Sharp/YNR/CNR 综合对比（固定场景）

- Experiment ID：`EXP-20261214-imx415-sharp-nr`
- Owner：jiaqishi
- Created：2026-12-14T20:51:46+08:00
- Board：`rk3588-atk`
- Platform：RK3588 / Buildroot 2024.02 / 6.1.141
- Sensor / Module / Lens：imx415 / CMK-OT2022-PX1 / IR0147-50IRC-8M-F20
- CSI：CSI2
- IQ：`/etc/iqfiles/imx415_CMK-OT2022-PX1_IR0147-50IRC-8M-F20.json`
- 流水线节点：YUV 域后处理 / Sharp / YNR / CNR
- IQ 模块：sharp_v4, ynr_v3, cnr_v2

## 1. 目的与假设

- **问题**：固定场景下关闭 Sharp、YNR、CNR 后，高频细节、亮度噪声和色度噪声如何变化？
- **假设**：关闭 Sharp 后 HF 下降、画面变软；关闭 YNR 后平坦区亮度噪声上升；关闭 CNR 后平坦区色度噪声上升
- **成功标准**：指标可量化；IQ 恢复 sha256 一致；目视对比可解释

## 结论摘要（自动生成，可编辑 experiment.json.conclusion）

sharp-off（enable: 1→0）：高频/细节 -44.1%（高频能量下降（细节/边缘变软））；平坦区亮度噪声 +15.3%（平坦区亮度噪声上升）；平坦区色度噪声 -7.1%（平坦区色度噪声下降）。 nr-off（enable: 1→0 等2项）：相关指标变化较小（最大 平坦区色度噪声 -2.0%、高频/细节 +1.8%），当前场景下肉眼不明显；需要更合适的场景/更强参数或低光高增益条件验证。

## 2. 变量与控制组

| 类型 | 内容 |
| --- | --- |
| 自变量 | `sharp_v4.TuningPara.enable`、`ynr_v3.TuningPara.enable`、`cnr_v2.TuningPara.enable` |
| 控制变量 | 光照、色温、距离、帧率、分辨率、曝光/增益策略、IQ 其他模块 |
| 控制组 | B000-20261214-205151-baseline |

## 3. 数据链路

- 拓扑 ID：`media7-imx415-2-001a-dphy0-csi2-cif1-rkisp1-vir1-video71`
- media graph：`/dev/media7`（完整拓扑见各批次 `logs/topology.txt`）
- sensor entity：m03_b_imx415 2-001a
- dphy / csi / cif / isp vir：dphy0 / csi2 / cif1 / rkisp1-vir1
- video mainpath：/dev/video71
- video selfpath：/dev/video72
- statistics / params：/dev/video78 / /dev/video79

## 4. 环境

| 项 | 值 |
| --- | --- |
| 场景 | 桌面固定视角（果汁盒/瓶子，镜头已摆正） |
| 照度 lux | unknown |
| 色温 K | unknown |
| 距离 cm | unknown |
| 温度 ℃ | unknown |
| 光源类型 | unknown |

## 5. 批次计划与结果

| 批次 | slug | 参数改动 | 结果 | 关键指标 | 备注 |
| --- | --- | --- | --- | --- | --- |
| `B000-20261214-205151-baseline` | baseline | 无 | pass | Ymean=110.08, HF_center_crop=6.01, flat_Ystd=5.7, flat_Ustd=1.96 | 固定场景基线 |
| `B001-20261214-205400-sharp-off` | sharp-off | `sharp_v4.TuningPara.enable`: 1→0 | pass | Ymean=110.16, HF_center_crop=3.36, flat_Ystd=6.57, flat_Ustd=1.82 | 关闭 Sharp/EE（固定场景重跑） |
| `B002-20261214-205420-nr-off` | nr-off | `ynr_v3.TuningPara.enable`: 1→0；`cnr_v2.TuningPara.enable`: 1→0 | pass | Ymean=110.32, HF_center_crop=6.12, flat_Ystd=5.67, flat_Ustd=1.92 | 同时关闭 YNR/CNR（固定场景重跑） |

## 6. 验收与恢复

- 客观：`analysis/metrics.json`（Ymean、HF、flat Ystd/Ustd 等）
- 主观：转换图/裁剪对比
- 恢复：批次结束后 IQ sha256 必须与 before 一致

## 7. 备注

—
