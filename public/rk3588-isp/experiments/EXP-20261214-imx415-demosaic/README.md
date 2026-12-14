# imx415 Demosaic 去马赛克对比

- Experiment ID：`EXP-20261214-imx415-demosaic`
- Owner：jiaqishi
- Created：2026-12-14T20:20:58+08:00
- Board：`rk3588-atk`
- Platform：RK3588 / Buildroot 2024.02 / 6.1.141
- Sensor / Module / Lens：imx415 / CMK-OT2022-PX1 / IR0147-50IRC-8M-F20
- CSI：CSI2
- IQ：`/etc/iqfiles/imx415_CMK-OT2022-PX1_IR0147-50IRC-8M-F20.json`
- 流水线节点：RAW → RGB 转换 / Demosaic 去马赛克
- IQ 模块：debayer

## 1. 目的与假设

- **问题**：细棋盘格下关闭 debayer 色度滤波/色度降噪后，伪彩/摩尔纹/高频色度如何变化？
- **假设**：关闭色度滤波或色度降噪后，棋盘格伪彩/高频色度上升
- **成功标准**：HF_chroma 可量化变化；IQ 恢复 sha256 一致

## 结论摘要（自动生成，可编辑 experiment.json.conclusion）

chroma-filter-off（debayer_filter_c_en: 1→0）：整体色偏强度 +8.1%（整体色偏增强）；高频色度/伪彩 +8.0%（高频色度上升（伪彩/彩边更强））。 debayer-cnr-0（debayer_cnr_strength: 5→0）：平坦区色度噪声 +9.3%（平坦区色度噪声上升）；高频色度/伪彩 +7.8%（高频色度上升（伪彩/彩边更强））。

## 2. 变量与控制组

| 类型 | 内容 |
| --- | --- |
| 自变量 | `debayer.param.debayer_filter_c_en`、`debayer.param.debayer_cnr_strength` |
| 控制变量 | 光照、色温、距离、帧率、分辨率、曝光/增益策略、IQ 其他模块 |
| 控制组 | B000-20261214-202058-baseline |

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
| 场景 | 手机全屏黑白棋盘格，固定机位 |
| 照度 lux | unknown |
| 色温 K | unknown |
| 距离 cm | unknown |
| 温度 ℃ | unknown |
| 光源类型 | unknown |

## 5. 批次计划与结果

| 批次 | slug | 参数改动 | 结果 | 关键指标 | 备注 |
| --- | --- | --- | --- | --- | --- |
| `B000-20261214-202058-baseline` | baseline | 无 | pass | Ymean=86.06, HF_center_crop=23.21, flat_Ystd=3.94, flat_Ustd=1.5 | baseline: checkerboard |
| `B001-20261214-202109-chroma-filter-off` | chroma-filter-off | `debayer.param.debayer_filter_c_en`: 1→0 | pass | Ymean=86.4, HF_center_crop=23.24, flat_Ystd=3.96, flat_Ustd=1.46 | chroma filter off |
| `B002-20261214-202121-debayer-cnr-0` | debayer-cnr-0 | `debayer.param.debayer_cnr_strength`: 5→0 | pass | Ymean=86.2, HF_center_crop=23.27, flat_Ystd=3.91, flat_Ustd=1.64 | debayer cnr strength 5→0 |

## 6. 验收与恢复

- 客观：`analysis/metrics.json`（Ymean、HF、flat Ystd/Ustd 等）
- 主观：转换图/裁剪对比
- 恢复：批次结束后 IQ sha256 必须与 before 一致

## 7. 备注

—
