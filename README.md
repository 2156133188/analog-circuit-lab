# 模拟电子技术实验室

在浏览器中练习接线、调整仪器、读取波形与填写实验记录。3D 版的五项实验均使用模拟电路实验系统 V2.0，提供引导和自由练习。2D 版提供实验二和蓝箱认孔。

| 编号 | 3D 实验 |
| --- | --- |
| 01 | 常用电子仪器的使用 |
| 02 | 单级共射放大电路 |
| 05 | 差分放大电路 |
| 08 | 运算放大电路的线性应用 |
| 09 | RC 正弦波振荡电路 |

## 启动与开发

Windows 上双击 [启动实验台.cmd](apps/lab3d/启动实验台.cmd) 或 [启动二维实验台.cmd](apps/lab2d/启动二维实验台.cmd)。3D 版需要浏览器硬件 WebGL 2。2D 启动脚本需要 Python 3。

也可在仓库根目录运行 `python -m http.server 8000 --bind 127.0.0.1`，然后访问本地服务器的 `/apps/lab3d/` 或 `/apps/lab2d/`。3D 版用鼠标接线和操作仪器，Esc 返回总览，T 打开讲义，J 打开记录表。记录保存在当前浏览器。

运行 `npm ci` 安装构建工具。修改 3D JavaScript 后运行 `npm run build`。网页已有构建后的运行文件，可直接试玩。运行 `npm run check:analog` 验证模电箱的端子映射和五项实验的仿真结果。旧版套件可用 `npm run check:kits` 检查。

## 新应用（lab-next）

五课重写版位于 [`apps/lab-next/`](apps/lab-next/)，纯前端静态应用，启动与静态托管说明见 [`docs/deepseek/DELIVERY.md`](docs/deepseek/DELIVERY.md)；最终验收清单与已知未决项见 [`docs/deepseek/FINAL_ACCEPTANCE.md`](docs/deepseek/FINAL_ACCEPTANCE.md)。

| 路径 | 内容 |
| --- | --- |
| `apps/lab3d` | 3D 源码、仿真、引导、记录表与 GLB 运行资源（旧版） |
| `apps/lab2d` | 2D 共射实验与认孔页（旧版） |
| `apps/lab-next` | 五课重写版应用源码、仿真、引导、报告评分与静态资源 |
| `model-source` | 实验板、仪器、场景、蓝箱的 Blender 源工程 |
| `docs` | 项目交接、设计资料、仪器资料 |

模电箱使用箱内电源和面板跳线。实验 08 支持安装 µA741，实验 09 支持闭环起振和并联阻容测量。可编辑模型位于 [模电 V2.0](model-source/实验箱/模电V2/)。

[项目交接](docs/项目交接.md) · [贡献指南](CONTRIBUTING.md) · [素材来源与许可](THIRD_PARTY_NOTICES.md)
