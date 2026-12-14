# imx415 LSC 镜头阴影校正对比（固定场景）

- Experiment ID：`EXP-20261214-imx415-lsc`
- Owner：jiaqishi
- Created：2026-12-14T19:28:05+08:00
- Board：`rk3588-atk`
- Platform：RK3588 / Buildroot 2024.02 / 6.1.141
- Sensor / Module / Lens：imx415 / CMK-OT2022-PX1 / IR0147-50IRC-8M-F20
- CSI：CSI2
- IQ：`/etc/iqfiles/imx415_CMK-OT2022-PX1_IR0147-50IRC-8M-F20.json`
- 流水线节点：RAW 前端 / LSC 镜头阴影校正
- IQ 模块：lsc_v2

## 1. 目的与假设

- **问题**：固定场景下关闭 LSC 后，四角亮度和角落/中心色差如何变化？
- **假设**：关闭 LSC 后四角变暗、corner_Y_ratio 下降
- **成功标准**：corner_Y_ratio 可量化下降；IQ 恢复 sha256 一致

## 结论摘要（自动生成，可编辑 experiment.json.conclusion）

lsc-off（enable: 1→0）：四角亮度 -21.5%（四角变暗）；四角相对中心亮度 -19.9%（四角相对中心变暗）；角落/中心色差 -19.3%（角落/中心色差减小）。

## 2. 变量与控制组

| 类型 | 内容 |
| --- | --- |
| 自变量 | `lsc_v2.common.enable` |
| 控制变量 | 光照、色温、距离、帧率、分辨率、曝光/增益策略、IQ 其他模块 |
| 控制组 | B000-20261214-192805-baseline |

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
| `B000-20261214-192805-baseline` | baseline | 无 | pass | Ymean=112.37, HF_center_crop=4.17, flat_Ystd=6.09, flat_Ustd=2.35 | baseline: LSC on, corner/center Y ratio 1.21 baseline: LSC on, corner/center Y r |
| `B001-20261214-192821-lsc-off` | lsc-off | `lsc_v2.common.enable`: 1→0 | pass | Ymean=98.45, HF_center_crop=4.08, flat_Ystd=5.64, flat_Ustd=2.0 | LSC off: corner/center Y ratio 0.97 (corner 118.2→92.7) LSC off: corner/center Y |

## 6. 验收与恢复

- 客观：`analysis/metrics.json`（Ymean、HF、flat Ystd/Ustd 等）
- 主观：转换图/裁剪对比
- 恢复：批次结束后 IQ sha256 必须与 before 一致

## 7. 备注

—
