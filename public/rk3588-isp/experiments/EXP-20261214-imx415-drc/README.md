# imx415 DRC/LTM 强逆光动态范围对比

- Experiment ID：`EXP-20261214-imx415-drc`
- Owner：jiaqishi
- Created：2026-12-14T20:31:45+08:00
- Board：`rk3588-atk`
- Platform：RK3588 / Buildroot 2024.02 / 6.1.141
- Sensor / Module / Lens：imx415 / CMK-OT2022-PX1 / IR0147-50IRC-8M-F20
- CSI：CSI2
- IQ：`/etc/iqfiles/imx415_CMK-OT2022-PX1_IR0147-50IRC-8M-F20.json`
- 流水线节点：RAW / 动态范围 / DRC / LTM
- IQ 模块：adrc_calib_v11

## 1. 目的与假设

- **问题**：强逆光下启用 DRC 后，高光压制/暗部提亮/局部对比如何变化？
- **假设**：启用 DRC 后高光区域亮度下降、暗部提亮、动态范围压缩更明显
- **成功标准**：Ymean/Y_p1/dark_Ymean 可量化变化；IQ 恢复 sha256 一致

## 结论摘要（自动生成，可编辑 experiment.json.conclusion）

drc-on-gain2（Enable: 0→1 等2项）：暗部均值 +33.9%（暗部/黑位抬升（发灰））；暗部黑位(1%) +33.3%（暗部/黑位抬升（发灰））；高频/细节 +19.0%（高频能量上升（更锐或噪声增强））；整体亮度 +18.9%（整体变亮）。

## 2. 变量与控制组

| 类型 | 内容 |
| --- | --- |
| 自变量 | `adrc_calib_v11.DrcTuningPara.Enable`、`adrc_calib_v11.DrcTuningPara.DrcGain.DrcGain` |
| 控制变量 | 光照、色温、距离、帧率、分辨率、曝光/增益策略、IQ 其他模块 |
| 控制组 | B000-20261214-203145-baseline |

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
| 场景 | 台灯强逆光（背景高光 + 前景暗） |
| 照度 lux | unknown |
| 色温 K | unknown |
| 距离 cm | unknown |
| 温度 ℃ | unknown |
| 光源类型 | unknown |

## 5. 批次计划与结果

| 批次 | slug | 参数改动 | 结果 | 关键指标 | 备注 |
| --- | --- | --- | --- | --- | --- |
| `B000-20261214-203145-baseline` | baseline | 无 | pass | Ymean=113.16, HF_center_crop=2.79, flat_Ystd=5.81, flat_Ustd=1.13 | baseline: DRC off, strong backlight |
| `B002-20261214-203230-drc-on-gain2` | drc-on-gain2 | `adrc_calib_v11.DrcTuningPara.Enable`: 0→1；`adrc_calib_v11.DrcTuningPara.DrcGain.DrcGain`: [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1]→[2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2] | pass | Ymean=134.54, HF_center_crop=3.32, flat_Ystd=5.62, flat_Ustd=1.29 | DRC Enable=1 + DrcGain=2: Ymean 113.2→134.5, dark_Ymean 48.8→65.3 |

## 6. 验收与恢复

- 客观：`analysis/metrics.json`（Ymean、HF、flat Ystd/Ustd 等）
- 主观：转换图/裁剪对比
- 恢复：批次结束后 IQ sha256 必须与 before 一致

## 7. 备注

—
