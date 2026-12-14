# imx415 Gamma/GOC 色调曲线对比

- Experiment ID：`EXP-20261214-imx415-gamma`
- Owner：jiaqishi
- Created：2026-12-14T20:08:27+08:00
- Board：`rk3588-atk`
- Platform：RK3588 / Buildroot 2024.02 / 6.1.141
- Sensor / Module / Lens：imx415 / CMK-OT2022-PX1 / IR0147-50IRC-8M-F20
- CSI：CSI2
- IQ：`/etc/iqfiles/imx415_CMK-OT2022-PX1_IR0147-50IRC-8M-F20.json`
- 流水线节点：RGB 域 / Gamma / GOC
- IQ 模块：agamma_calib_v11

## 1. 目的与假设

- **问题**：关闭 Gamma/GOC 后画面亮度/对比如何变化？
- **假设**：关闭 Gamma 后线性输出映射异常，画面明显变暗/对比变化
- **成功标准**：指标可量化变化；IQ 恢复 sha256 一致

## 结论摘要（自动生成，可编辑 experiment.json.conclusion）

gamma-off（Gamma_en: 1→0）：暗部黑位(1%) -100.0%（暗部/黑位下降）；暗部均值 -97.8%（暗部/黑位下降）；中位亮度 -62.3%（中位亮度下降）；整体亮度 -53.1%（整体变暗）。

## 2. 变量与控制组

| 类型 | 内容 |
| --- | --- |
| 自变量 | `agamma_calib_v11.GammaTuningPara.Gamma_en` |
| 控制变量 | 光照、色温、距离、帧率、分辨率、曝光/增益策略、IQ 其他模块 |
| 控制组 | B000-20261214-200827-baseline |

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
| `B000-20261214-200827-baseline` | baseline | 无 | pass | Ymean=112.35, HF_center_crop=4.24, flat_Ystd=6.13, flat_Ustd=2.27 | baseline |
| `B001-20261214-200838-gamma-off` | gamma-off | `agamma_calib_v11.GammaTuningPara.Gamma_en`: 1→0 | pass | Ymean=52.73, HF_center_crop=3.09, flat_Ystd=6.97, flat_Ustd=1.97 | variant: agamma_calib_v11.GammaTuningPara.Gamma_en=0 |

## 6. 验收与恢复

- 客观：`analysis/metrics.json`（Ymean、HF、flat Ystd/Ustd 等）
- 主观：转换图/裁剪对比
- 恢复：批次结束后 IQ sha256 必须与 before 一致

## 7. 备注

—
