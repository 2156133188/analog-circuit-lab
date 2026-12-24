# Wave 5/6 props 回归校验报告

- 校验对象：apps/lab-next/public/assets/props/
- D 批 14 件 / E 批 4 件散件

| 批次 | 文件 | 节点 | 网格 | 字节 | 扩展 | 结论 | 问题 / 告警 |
| --- | --- | ---: | ---: | ---: | --- | --- | --- |
| D | trainer.glb | 20 | 12 | 6452776 | EXT_meshopt_compression+KHR_materials_specular | PASS | — |
| D | case.glb | 90 | 90 | 6559548 | KHR_materials_transmission | PASS | — |
| D | instruments/scope.glb | 16 | 12 | 4159260 | KHR_materials_transmission | PASS | — |
| D | instruments/afg.glb | 27 | 24 | 3310808 | — | PASS | — |
| D | instruments/psu.glb | 166 | 161 | 1224584 | KHR_materials_clearcoat+KHR_materials_transmission | PASS | — |
| D | instruments/millivolt.glb | 244 | 238 | 1405432 | — | PASS | — |
| D | kits/01.glb | 1 | 1 | 967148 | — | PASS | — |
| D | kits/02.glb | 2 | 2 | 1620096 | — | PASS | — |
| D | kits/05.glb | 3 | 3 | 1699740 | — | PASS | — |
| D | kits/08.glb | 3 | 3 | 1940008 | — | PASS | — |
| D | kits/09.glb | 1 | 1 | 2144232 | — | PASS | — |
| D | kits/UA741.glb | 1 | 1 | 38108 | — | PASS | — |
| D | trays/sample-tray.glb | 41 | 15 | 114716 | — | PASS | — |
| D | trays/rc-substitution.glb | 68 | 47 | 329908 | — | PASS | — |
| E | discrete/discrete-resistor.glb | 30 | 30 | 582552 | — | PASS | — |
| E | discrete/discrete-capacitor.glb | 8 | 8 | 96292 | — | PASS | — |
| E | discrete/discrete-diode.glb | 5 | 5 | 75152 | — | PASS | — |
| E | discrete/discrete-transistor.glb | 5 | 5 | 95480 | — | PASS | — |

## 汇总

- PASS：18/18；FAIL：0；告警：0