# imx415 AWB Gain 白平衡增益对比

- Experiment ID：`EXP-20261214-imx415-awb`
- Owner：jiaqishi
- Created：2026-12-14T19:57:10+08:00
- Board：`rk3588-atk`
- Platform：RK3588 / Buildroot 2024.02 / 6.1.141
- Sensor / Module / Lens：imx415 / CMK-OT2022-PX1 / IR0147-50IRC-8M-F20
- CSI：CSI2
- IQ：`/etc/iqfiles/imx415_CMK-OT2022-PX1_IR0147-50IRC-8M-F20.json`
- 流水线节点：RAW 前端 / AWB Gain 白平衡增益
- IQ 模块：wb_v21

## 1. 目的与假设

- **问题**：关闭 AWB 自动白平衡（固定单位增益）后，画面色偏如何变化？
- **假设**：固定单位增益后画面偏色，chroma_cast 上升、U/V 均值偏移
- **成功标准**：chroma_cast 可量化上升；U/V 均值可量化偏移；IQ 恢复 sha256 一致

## 结论摘要（自动生成，可编辑 experiment.json.conclusion）

awb-off（mode: AUTO→MANUAL 等2项）：整体色偏强度 +1347.4%（整体色偏增强）；整体 Cb/蓝青倾向 -49.3%（整体偏黄（Cb↓））；center_U -47.5%（下降）；整体 Cr/红暖倾向 -9.6%（整体偏绿/冷（Cr↓））。

## 2. 变量与控制组

| 类型 | 内容 |
| --- | --- |
| 自变量 | `wb_v21.control.mode`、`wb_v21.manualPara.cfg.mwbGain` |
| 控制变量 | 光照、色温、距离、帧率、分辨率、曝光/增益策略、IQ 其他模块 |
| 控制组 | B000-20261214-195711-baseline |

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
| `B000-20261214-195711-baseline` | baseline | 无 | pass | Ymean=112.53, HF_center_crop=4.19, flat_Ystd=6.14, flat_Ustd=2.33 | baseline: AWB auto, mean_U=131.25 mean_V=125.08 chroma_cast=4.37 |
| `B001-20261214-195729-awb-off` | awb-off | `wb_v21.control.mode`: CALIB_WB_MODE_AUTO→CALIB_WB_MODE_MANUAL；`wb_v21.manualPara.cfg.mwbGain`: [1.32703, 1, 1, 3.31432]→[1, 1, 1, 1] | pass | Ymean=120.88, HF_center_crop=4.45, flat_Ystd=5.94, flat_Ustd=5.31 | AWB off (manual unity gains): mean_U=66.54 mean_V=113.06 chroma_cast=63.25 |

## 6. 验收与恢复

- 客观：`analysis/metrics.json`（Ymean、HF、flat Ystd/Ustd 等）
- 主观：转换图/裁剪对比
- 恢复：批次结束后 IQ sha256 必须与 before 一致

## 7. 备注

—
