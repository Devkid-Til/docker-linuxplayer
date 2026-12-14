# imx415 AE 曝光目标 Evbias 对比

- Experiment ID：`EXP-20261214-imx415-ae`
- Owner：jiaqishi
- Created：2026-12-14T20:17:33+08:00
- Board：`rk3588-atk`
- Platform：RK3588 / Buildroot 2024.02 / 6.1.141
- Sensor / Module / Lens：imx415 / CMK-OT2022-PX1 / IR0147-50IRC-8M-F20
- CSI：CSI2
- IQ：`/etc/iqfiles/imx415_CMK-OT2022-PX1_IR0147-50IRC-8M-F20.json`
- 流水线节点：控制面 / 3A：AE / AWB / AF
- IQ 模块：ae_calib

## 1. 目的与假设

- **问题**：AE Evbias 0→1 后，目标亮度/画面亮度如何变化？
- **假设**：Evbias +1 后 AE 目标提亮，Ymean/暗部/高光分布上升
- **成功标准**：指标可量化变化；IQ 恢复 sha256 一致

## 结论摘要（自动生成，可编辑 experiment.json.conclusion）

ae-evbias-1（Evbias: 0→1）：相关指标变化较小（最大 暗部均值 -0.2%、整体亮度 -0.0%），当前场景下肉眼不明显；需要更合适的场景/更强参数或低光高增益条件验证。

## 2. 变量与控制组

| 类型 | 内容 |
| --- | --- |
| 自变量 | `ae_calib.LinearAeCtrl.Evbias` |
| 控制变量 | 光照、色温、距离、帧率、分辨率、曝光/增益策略、IQ 其他模块 |
| 控制组 | B000-20261214-201734-baseline |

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
| `B000-20261214-201734-baseline` | baseline | 无 | pass | Ymean=112.45, HF_center_crop=4.34, flat_Ystd=5.9, flat_Ustd=2.14 | baseline |
| `B001-20261214-201744-ae-evbias-1` | ae-evbias-1 | `ae_calib.LinearAeCtrl.Evbias`: 0→1 | pass | Ymean=112.43, HF_center_crop=4.34, flat_Ystd=6.09, flat_Ustd=2.2 | variant: ae_calib.LinearAeCtrl.Evbias=1 |

## 6. 验收与恢复

- 客观：`analysis/metrics.json`（Ymean、HF、flat Ystd/Ustd 等）
- 主观：转换图/裁剪对比
- 恢复：批次结束后 IQ sha256 必须与 before 一致

## 7. 备注

—
