# 可插拔元件与线材对象清单

文件
- components_assets.blend 可编辑 Blender 5.3 资产文件
- build_components.py 可重复生成脚本
- components_preview.png 预览图

集合
- PARTS_PLUGGABLE 可插元件
- LEADS_CABLES 线材、插头、探头和连接器
- INSERT_MARKERS 插入定位空对象
- LABELS 元件值和标题

主要元件
- RES_2K4 2.4 kΩ 电阻
- RES_100K_A / RES_100K_B 100 kΩ 电阻两只
- CAP_0.01uF_A / CAP_0.01uF_B 0.01 μF 瓷片电容两只
- DIODE_1N4007 二极管
- TRANSISTOR_9011 三极管
- IC_UA741 DIP-8 运放芯片，带缺口和 8 个独立引脚

线材与探头
- PATCH_RED / PATCH_BLUE / PATCH_YELLOW 蓝箱跳线
- BNC_COAX BNC 同轴线与两端连接器
- SCOPE_PROBE_CH1 示波器探头
- MULTIMETER_RED / MULTIMETER_BLACK 万用表表笔
- BANANA_RED / BANANA_BLACK 独立香蕉插头样件

约束
- 默认没有与蓝箱或仪器预接的导线
- 各插头和元件均有独立对象
- INSERT_POINT / TIP_INSERT_POINT 标记后续插入定位
- 尺寸为高可信近似，待实物线材和插接端头测量后校正
