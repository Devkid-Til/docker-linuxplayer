# imx415 BLC 黑电平校正对比

- Experiment ID：`EXP-20261214-imx415-blc`
- Owner：jiaqishi
- Created：2026-12-14T19:46:57+08:00
- Board：`rk3588-atk`
- Platform：RK3588 / Buildroot 2024.02 / 6.1.141
- Sensor / Module / Lens：imx415 / CMK-OT2022-PX1 / IR0147-50IRC-8M-F20
- CSI：CSI2
- IQ：`/etc/iqfiles/imx415_CMK-OT2022-PX1_IR0147-50IRC-8M-F20.json`
- 流水线节点：RAW 前端 / BLC / BLS 黑电平校正
- IQ 模块：ablc_calib

## 1. 目的与假设

- **问题**：关闭 BLC 后，暗部黑位和整体亮度如何变化？
- **假设**：关闭 BLC 后暗部抬升、黑位发灰，Y_p1/dark_Ymean 上升
- **成功标准**：Y_p1/dark_Ymean 可量化上升；IQ 恢复 sha256 一致

## 结论摘要（自动生成，可编辑 experiment.json.conclusion）

blc-off（enable: 1→0）：暗部黑位(1%) +122.7%（暗部/黑位抬升（发灰））；暗部均值 +88.7%（暗部/黑位抬升（发灰））；暗部亮度 +56.4%（暗部变亮）；Ystd -25.3%（下降）。

## 2. 变量与控制组

| 类型 | 内容 |
| --- | --- |
| 自变量 | `ablc_calib.BlcTuningPara.enable` |
| 控制变量 | 光照、色温、距离、帧率、分辨率、曝光/增益策略、IQ 其他模块 |
| 控制组 | B000-20261214-194657-baseline |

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
| `B000-20261214-194657-baseline` | baseline | 无 | pass | Ymean=112.12, HF_center_crop=4.18, flat_Ystd=5.91, flat_Ustd=2.3 | baseline: BLC on, dark_Ymean 28.37, Y_p1 22 |
| `B001-20261214-194717-blc-off` | blc-off | `ablc_calib.BlcTuningPara.enable`: 1→0 | pass | Ymean=112.41, HF_center_crop=3.17, flat_Ystd=4.34, flat_Ustd=2.45 | BLC off: dark_Ymean 28.37→53.54, Y_p1 22→49, Ystd 50.9→38.1 |

## 6. 验收与恢复

- 客观：`analysis/metrics.json`（Ymean、HF、flat Ystd/Ustd 等）
- 主观：转换图/裁剪对比
- 恢复：批次结束后 IQ sha256 必须与 before 一致

## 7. 备注

—
