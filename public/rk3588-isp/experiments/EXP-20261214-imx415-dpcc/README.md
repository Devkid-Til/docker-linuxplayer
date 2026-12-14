# imx415 DPCC 坏点校正对比

- Experiment ID：`EXP-20261214-imx415-dpcc`
- Owner：jiaqishi
- Created：2026-12-14T19:49:27+08:00
- Board：`rk3588-atk`
- Platform：RK3588 / Buildroot 2024.02 / 6.1.141
- Sensor / Module / Lens：imx415 / CMK-OT2022-PX1 / IR0147-50IRC-8M-F20
- CSI：CSI2
- IQ：`/etc/iqfiles/imx415_CMK-OT2022-PX1_IR0147-50IRC-8M-F20.json`
- 流水线节点：RAW 前端 / DPCC 坏点校正
- IQ 模块：adpcc_calib

## 1. 目的与假设

- **问题**：关闭 DPCC 后画面中的孤立坏点/热像素如何变化？
- **假设**：关闭 DPCC 后孤立亮点/暗点计数增加
- **成功标准**：isolated 指标可量化变化；IQ 恢复 sha256 一致

## 结论摘要（自动生成，可编辑 experiment.json.conclusion）

dpcc-off（Enable: 1→0）：相关指标变化较小（最大 孤立暗点(死像素) +3.9%、孤立热点(热像素) +3.4%），当前场景下肉眼不明显；需要更合适的场景/更强参数或低光高增益条件验证。

## 2. 变量与控制组

| 类型 | 内容 |
| --- | --- |
| 自变量 | `adpcc_calib.DpccTuningPara.Enable` |
| 控制变量 | 光照、色温、距离、帧率、分辨率、曝光/增益策略、IQ 其他模块 |
| 控制组 | B000-20261214-194927-baseline |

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
| `B000-20261214-194927-baseline` | baseline | 无 | pass | Ymean=112.03, HF_center_crop=4.19, flat_Ystd=5.94, flat_Ustd=2.23 | baseline: DPCC on, isolated bright/dark 149/127 |
| `B001-20261214-194946-dpcc-off` | dpcc-off | `adpcc_calib.DpccTuningPara.Enable`: 1→0 | pass | Ymean=112.33, HF_center_crop=4.21, flat_Ystd=5.91, flat_Ustd=2.3 | DPCC off: isolated bright/dark 154/132 |

## 6. 验收与恢复

- 客观：`analysis/metrics.json`（Ymean、HF、flat Ystd/Ustd 等）
- 主观：转换图/裁剪对比
- 恢复：批次结束后 IQ sha256 必须与 before 一致

## 7. 备注

—
