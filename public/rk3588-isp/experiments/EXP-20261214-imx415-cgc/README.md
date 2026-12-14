# imx415 CGC 色域/范围限制对比

- Experiment ID：`EXP-20261214-imx415-cgc`
- Owner：jiaqishi
- Created：2026-12-14T20:17:08+08:00
- Board：`rk3588-atk`
- Platform：RK3588 / Buildroot 2024.02 / 6.1.141
- Sensor / Module / Lens：imx415 / CMK-OT2022-PX1 / IR0147-50IRC-8M-F20
- CSI：CSI2
- IQ：`/etc/iqfiles/imx415_CMK-OT2022-PX1_IR0147-50IRC-8M-F20.json`
- 流水线节点：YUV 域 / CGC / 范围
- IQ 模块：cgc

## 1. 目的与假设

- **问题**：开启 CGC yuv_limit 后，输出范围/极端亮度如何变化？
- **假设**：开启 yuv_limit 后输出 YUV 被限制，极端亮度/色度可能出现截断或变化
- **成功标准**：指标可量化变化；IQ 恢复 sha256 一致

## 结论摘要（自动生成，可编辑 experiment.json.conclusion）

cgc-limit-on（cgc_yuv_limit: 0→1）：暗部黑位(1%) +25.0%（暗部/黑位抬升（发灰））；暗部均值 +11.6%（暗部/黑位抬升（发灰））。

## 2. 变量与控制组

| 类型 | 内容 |
| --- | --- |
| 自变量 | `cgc.TuningPara.cgc_yuv_limit` |
| 控制变量 | 光照、色温、距离、帧率、分辨率、曝光/增益策略、IQ 其他模块 |
| 控制组 | B000-20261214-201709-baseline |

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
| 场景 | 手机全屏黑白棋盘格（CGC 抓帧时提前放置） |
| 照度 lux | unknown |
| 色温 K | unknown |
| 距离 cm | unknown |
| 温度 ℃ | unknown |
| 光源类型 | unknown |

## 5. 批次计划与结果

| 批次 | slug | 参数改动 | 结果 | 关键指标 | 备注 |
| --- | --- | --- | --- | --- | --- |
| `B000-20261214-201709-baseline` | baseline | 无 | pass | Ymean=70.68, HF_center_crop=4.08, flat_Ystd=4.86, flat_Ustd=0.77 | baseline；场景为手机棋盘格（A/B 同场景有效） |
| `B001-20261214-201720-cgc-limit-on` | cgc-limit-on | `cgc.TuningPara.cgc_yuv_limit`: 0→1 | pass | Ymean=70.91, HF_center_crop=4.06, flat_Ystd=4.8, flat_Ustd=0.78 | variant: cgc.TuningPara.cgc_yuv_limit=1；场景为手机棋盘格（A/B 同场景有效） |

## 6. 验收与恢复

- 客观：`analysis/metrics.json`（Ymean、HF、flat Ystd/Ustd 等）
- 主观：转换图/裁剪对比
- 恢复：批次结束后 IQ sha256 必须与 before 一致

## 7. 备注

CGC 两批次均使用手机黑白棋盘格场景；A/B 同场景同参数有效，但与桌面场景实验不可直接跨实验对比。
