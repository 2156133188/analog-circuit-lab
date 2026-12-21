# 仪器外观、尺寸与共射实验参考

核验日期：2026-12-02。尺寸仅供外形比例参考，所列型号不代表本项目仿真真实仪器全部功能。

| 仪器 | 官方产品页与正面图 | 厂商尺寸与依据 | 建模观察 |
| --- | --- | --- | --- |
| RIGOL DS1000Z 系列示波器 | [产品页](https://www.rigolna.com/products/digital-oscilloscopes/1000z/)、[官方产品图](https://www.rigolna.com/images/products/1000Z.jpg) | [数据手册](https://beyondmeasure.rigoltech.com/acton/attachment/1579/f-0504/1/-/-/-/-/MSO1000Z_Datasheet.pdf)，第 2、10 页：宽 × 高 × 深 = **313.1 × 160.8 × 122.4 mm**。 | 横向台式机壳，左侧宽屏，右侧旋钮及按键；产品页说明该系列有 7 英寸屏、4 通道型号，也有 DS1000Z-E 的 2 通道型号。 |
| RIGOL DG1000Z 系列函数 / 任意波形发生器 | [产品页](https://www.rigolna.com/products/waveform-generators/dg1000z/)、[官方产品图](https://www.rigolna.com/images/products/DG1000Z.jpg) | [数据手册](https://beyondmeasure.rigoltech.com/acton/attachment/1579/f-033c/1/-/-/-/-/file.pdf)，第 2、7 页：宽 × 高 × 深 = **261.5 × 112 × 318.4 mm**。 | 左侧屏幕，右侧操作区、旋钮和双通道输出；官方产品页描述双通道并支持正弦等波形。 |
| UNI-T UT61E+ 手持数字万用表 | [产品页](https://meters.uni-trend.com/product/ut61plus-series/)、[官方产品图](https://meters.uni-trend.com/wp-content/uploads/2022/04/UT61E_1.jpg) | 产品页 General Characteristics：**190 × 90 × 50 mm**；页面未在该行标明尺寸轴序，勿将轴序当作厂商明确标注。 | 屏幕、功能按键、中央旋转量程开关和下方输入插孔；产品页确认 UT61E+ 为该系列型号，22,000 counts。 |

三张官方图片链接均经 HTTP 200、image/jpeg 检查。图片仅用于外形参考，界面和型号可以做通用化处理。

## 高校教学实例

印度理工学院卡拉格普尔分校（IIT Kharagpur）Basic Electronics Lab 的 [Studies on BJT CE Amplifier](https://vlabs.iitkgp.ac.in/be/exp13/index.html)；[实验内容原文](https://vlabs.iitkgp.ac.in/be/exp13/content.html)。实验明确讲解共射反相、直流偏置工作点、输入输出耦合电容和发射极旁路电容；其 Procedure 以 1 kHz、50 mV 信号为起点，保持幅值并改变频率，记录并绘制幅频响应。该案例使用分压偏置，与本项目参考 exp2 的单电阻偏置不完全相同，因此只作为教学目标与操作流程依据，不作为本板元件值依据。此站点在当前环境证书链验证失败，内容通过忽略证书校验核验；浏览器访问时可能出现证书提示。
