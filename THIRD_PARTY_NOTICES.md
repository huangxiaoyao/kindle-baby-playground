# 第三方素材与图片授权清单（THIRD_PARTY_NOTICES）

本项目的**程序代码**采用 MIT License（见根目录 `LICENSE`）。
图片素材分属以下两类授权，请在使用、修改或再分发时一并遵守：

## 1. 项目原创插画与线稿 — CC BY 4.0

- 授权全文：[`LICENSES/CC-BY-4.0.txt`](LICENSES/CC-BY-4.0.txt)（https://creativecommons.org/licenses/by/4.0/）
- 适用范围：
  - 程序绘制的黑白认知线稿、场景图与派生剪影；
  - `app/img/pb_bear_*.png`（11 张“小熊的一天”AI 原创插画）；
  - `app/img/pb_cat_*.png`、`pb_cat2_*.png`、`pb_cat3_*.png`（24 张程序绘制的原创小猫绘本插画，生成脚本见 `scripts/generate_original_cat_art.py`）。
- 署名建议：`Baby Inky Playground contributors`（https://github.com/huangxiaoyao/kindle-baby-playground ）。

## 2. 基于 OpenMoji 改编的图标与剪影 — CC BY-SA 4.0

- 来源：OpenMoji 开源 emoji 项目（Hochschule für Gestaltung Schwäbisch Gmünd / hfg gmuend Informatik）
- 官方网址：https://openmoji.org/
- 原始素材仓库：https://github.com/hfg-gmuend/openmoji
- 授权：**CC BY-SA 4.0**（https://creativecommons.org/licenses/by-sa/4.0/ ），协议全文见 `LICENSES/CC-BY-SA-4.0.txt`。
- 本项目中做的修改：将彩色图标转换为 240×240 白底灰度 PNG；部分图标的衍生剪影（`shadow_*`）由阈值化并填充内部白色生成。根据 CC BY-SA 4.0 的 ShareAlike 条款，**下列文件及由它们改编的衍生图片继续按 CC BY-SA 4.0 授权**：

### 2.1 直接由 OpenMoji 转为灰度的图标（44 张）

| 项目文件（位于 `baby-playground/app/img/`） | 对应 OpenMoji 十六进制编号 |
|---|---|
| `airplane.png` | `2708` |
| `apple.png` | `1F34E` |
| `ball.png` | `1F3C0` |
| `banana.png` | `1F34C` |
| `blueberry.png` | `1FAD0` |
| `boat.png` | `1F6F3` |
| `boiled_egg.png` | `1F95A` |
| `bowl.png` | `1F963` |
| `broccoli.png` | `1F966` |
| `bus.png` | `1F68C` |
| `car.png` | `1F697` |
| `carrot.png` | `1F955` |
| `cherry.png` | `1F352` |
| `chopsticks.png` | `1F962` |
| `corn.png` | `1F33D` |
| `crane.png` | `1F3D7` |
| `cucumber.png` | `1F952` |
| `cup.png` | `1F964` |
| `drumstick.png` | `1F357` |
| `eggplant.png` | `1F346` |
| `firetruck.png` | `1F692` |
| `fish.png` | `1F41F` |
| `grape.png` | `1F347` |
| `mango.png` | `1F96D` |
| `meat.png` | `1F969` |
| `milk.png` | `1F37C` |
| `moon.png` | `1F319` |
| `noodles.png` | `1F35C` |
| `orange.png` | `1F34A` |
| `peach.png` | `1F351` |
| `pear.png` | `1F350` |
| `pineapple.png` | `1F34D` |
| `potato.png` | `1F954` |
| `rice.png` | `1F35A` |
| `shoe.png` | `E14B` |
| `shrimp.png` | `1F990` |
| `spoon.png` | `1F944` |
| `strawberry.png` | `1F353` |
| `sun.png` | `2600` |
| `tomato.png` | `1F345` |
| `toothbrush.png` | `1FAA5` |
| `train.png` | `1F683` |
| `watermelon.png` | `1F349` |
| `wok.png` | `1F373` |

### 2.2 由 OpenMoji 图标生成的衍生剪影（15 张）

| 项目剪影文件（位于 `baby-playground/app/img/`） | 原型 OpenMoji 编号 |
|---|---|
| `shadow_airplane.png` | `2708` |
| `shadow_apple.png` | `1F34E` |
| `shadow_banana.png` | `1F34C` |
| `shadow_boat.png` | `1F6F3` |
| `shadow_bus.png` | `1F68C` |
| `shadow_carrot.png` | `1F955` |
| `shadow_corn.png` | `1F33D` |
| `shadow_crane.png` | `1F3D7` |
| `shadow_cup.png` | `1F964` |
| `shadow_firetruck.png` | `1F692` |
| `shadow_grape.png` | `1F347` |
| `shadow_pear.png` | `1F350` |
| `shadow_strawberry.png` | `1F353` |
| `shadow_tomato.png` | `1F345` |
| `shadow_train.png` | `1F683` |

> 未出现在上述两张表中的其他 PNG 文件，均不属于 OpenMoji 素材，适用第 1 节 CC BY 4.0。
