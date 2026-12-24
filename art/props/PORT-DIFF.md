# Lane 6 props 端口 / 节点对齐报告

- 校验对象：`apps/lab-next/public/assets/props/props.json`
- 旧源：`apps/lab3d/game/assets/`（geometry.json / panel.json / kits/*.json / 仪器 GLB extras）
- 结论：**全部对齐（差异 0）**

| 分区 | 旧源数量 | props 数量 | 缺失 | 多余 | 备注 |
| --- | ---: | ---: | --- | --- | --- |
| trainer.ports | 354 | 354 | — | — |  |
| trainer.controls | 15 | 15 | — | — |  |
| case.ports | 348 | 348 | — | — |  |
| case.controls | 23 | 23 | — | — |  |
| case.indicators | 25 | 25 | — | — |  |
| seats | 13 | 13 | — | — |  |
| kits.01.nodes | 7 | 7 | — | — |  |
| kits.01.controls | 0 | 0 | — | — |  |
| kits.01.components | 2 | 2 | — | — |  |
| kits.01.boardParts | 0 | 0 | — | — |  |
| kits.02.nodes | 10 | 10 | — | — |  |
| kits.02.controls | 1 | 1 | — | — |  |
| kits.02.components | 11 | 11 | — | — |  |
| kits.02.boardParts | 0 | 0 | — | — |  |
| kits.05.nodes | 13 | 13 | — | — |  |
| kits.05.controls | 2 | 2 | — | — |  |
| kits.05.components | 15 | 15 | — | — |  |
| kits.05.boardParts | 0 | 0 | — | — |  |
| kits.08.nodes | 32 | 32 | — | — |  |
| kits.08.controls | 2 | 2 | — | — |  |
| kits.08.components | 1 | 1 | — | — |  |
| kits.08.boardParts | 12 | 12 | — | — |  |
| kits.09.nodes | 17 | 17 | — | — |  |
| kits.09.controls | 0 | 0 | — | — |  |
| kits.09.components | 17 | 17 | — | — |  |
| kits.09.boardParts | 0 | 0 | — | — |  |
| instruments.scope.controls | 11 | 11 | — | — |  |
| instruments.scope.terminals | 2 | 2 | — | — |  |
| instruments.afg.controls | 23 | 23 | — | — |  |
| instruments.afg.terminals | 1 | 1 | — | — |  |
| instruments.psu.terminals | 3 | 3 | — | — |  |
| instruments.psu.controls(mesh) | 4 | 4 | — | — | control node must exist in psu GLB or be flagged missingMesh |
| instruments.dmm.controls(gameKey) | 5 | 5 | — | — |  |
| instruments.dmm.controls(mesh) | 5 | 5 | — | — | button/dial node must exist in dmm GLB |
| instruments.millivolt.controls(needle) | 1 | 1 | — | — |  |
| chips.uA741.seatRef | 1 | 1 | — | — | chip.seat must exist in seats |
| leads.ids | 15 | 15 | — | — |  |
| leads.anchors | 149 | 149 | — | — | anchor node must exist in lead GLB |
| boards.ids | 5 | 5 | — | — |  |
| boards.anchors | 118 | 118 | — | — | anchor node must exist in board GLB |
| glb.files | 40 | 40 | — | — | referenced GLB must exist on disk |

## 数量汇总

- trainer.ports: 旧源 354 / props 354
- trainer.controls: 旧源 15 / props 15
- case.ports: 旧源 348 / props 348
- case.controls: 旧源 23 / props 23
- case.indicators: 旧源 25 / props 25
- seats: 旧源 13 / props 13
- kits.01.nodes: 旧源 7 / props 7
- kits.01.controls: 旧源 0 / props 0
- kits.01.components: 旧源 2 / props 2
- kits.01.boardParts: 旧源 0 / props 0
- kits.02.nodes: 旧源 10 / props 10
- kits.02.controls: 旧源 1 / props 1
- kits.02.components: 旧源 11 / props 11
- kits.02.boardParts: 旧源 0 / props 0
- kits.05.nodes: 旧源 13 / props 13
- kits.05.controls: 旧源 2 / props 2
- kits.05.components: 旧源 15 / props 15
- kits.05.boardParts: 旧源 0 / props 0
- kits.08.nodes: 旧源 32 / props 32
- kits.08.controls: 旧源 2 / props 2
- kits.08.components: 旧源 1 / props 1
- kits.08.boardParts: 旧源 12 / props 12
- kits.09.nodes: 旧源 17 / props 17
- kits.09.controls: 旧源 0 / props 0
- kits.09.components: 旧源 17 / props 17
- kits.09.boardParts: 旧源 0 / props 0
- instruments.scope.controls: 旧源 11 / props 11
- instruments.scope.terminals: 旧源 2 / props 2
- instruments.afg.controls: 旧源 23 / props 23
- instruments.afg.terminals: 旧源 1 / props 1
- instruments.psu.terminals: 旧源 3 / props 3
- instruments.psu.controls(mesh): 旧源 4 / props 4
- instruments.dmm.controls(gameKey): 旧源 5 / props 5
- instruments.dmm.controls(mesh): 旧源 5 / props 5
- instruments.millivolt.controls(needle): 旧源 1 / props 1
- chips.uA741.seatRef: 旧源 1 / props 1
- leads.ids: 旧源 15 / props 15
- leads.anchors: 旧源 149 / props 149
- boards.ids: 旧源 5 / props 5
- boards.anchors: 旧源 118 / props 118
- glb.files: 旧源 40 / props 40
