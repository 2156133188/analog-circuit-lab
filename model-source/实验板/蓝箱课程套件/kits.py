"""Authoritative wiring and mechanical placement for the removable analogue accessories.
Physical case resources are supplied by panel.json. All coordinates in this file are mm.
"""
from pathlib import Path
import json

ROOT = Path(__file__).resolve().parents[3]
ASSETS = ROOT / 'apps/lab3d/game/assets/real-case/kits'
ASSETS.mkdir(exist_ok=True, parents=True)

def port(name, net, label=None):
    return dict(id='KIT.' + name, net=net, label=label or name)

def part(ref, kind, value, nets):
    return dict(ref=ref, component_type=kind, value=str(value), terminals=nets)

def R(ref, val, nets):
    return part(ref, 'res', val, nets)
def Q(ref, nets):
    return part(ref, 'npn', 'NPN', nets)
def C(ref, val, nets):
    return part(ref, 'film' if val.startswith('0.') else 'can', val, nets)

def p(a,b):
    return ['KIT.' + a, b]

def ext(dual=False):
    rows=[port('VCC','vcc','+12 V'),port('GND','gnd','0 V')]
    return rows+[port('VEE','vee','-12 V')] if dual else rows

def kit(num,title,parts,ports,patches,instructions,**extra):
    return dict(course=num, title=title, asset='game/assets/real-case/kits/'+num+'.glb',
                width=.168,depth=.088, components=parts,ports=ports,
                defaultPatches=patches,instructions=instructions,controls=[],chip=None,
                caseConnections={},supply='外置直流电源，箱内 +5 V 独立使用。',
                configurations={},**extra)

KITS={}
KITS['01']=kit('01','分线和样品夹',
    [part('VD1','diode','1N4007','A|B'),part('VT1','sample','NPN','1|2|3')],
    [port('SIG','in'),port('COM','gnd'),port('A','A'),port('B','B'),
     port('1','1'),port('2','2'),port('3','3')],
    [p('SIG','UA.1'),p('COM','GND.1')],
    ['信号源接附件 SIG / COM，示波器探头可从 UA 的 1 号插孔并联取样，地夹接箱上 GND。',
     '交流毫伏表并联取样。二极管档交换 A / B 表笔测 1N4007，逐对测量 1、2、3 判断三极管管脚。'])
KITS['01']['supply']='信号分接及器件测试无需外置直流供电。'
KITS['02']=kit('02','分压偏置共射级',
    [R('R1',20000,'W|B'),R('RB2',20000,'B|GND'),R('RC1',2400,'VCC|C'),
     Q('V1','E|B|C'),R('RF1',100,'E|EF'),R('RE1',1000,'EF|GND'),
     C('CE1','100µF','EF|GND'),R('RS',10000,'S|Ui'),C('C1','10µF','B|Ui'),
     C('C2','10µF','C|Uo'),part('RL','removable_resistor','2400','Uo|GND'),
     R('RC2',2400,'RC_EXTRA|C')],
    ext()+[port('W','W'),port('S','in'),port('Ui','ui'),port('Uo','out'),
           port('B','b'),port('C','c'),port('E','e'),port('RC2','RC_EXTRA')],
    [p('VCC','POT3.A'),p('VCC','POT3.W'),p('W','POT3.B'),p('GND','GND.1')],
    ['接通外置 +12 V 和 0 V，用箱面 100 kΩ 电位器调工作点。测 B、C、E 对 0 V 的电压。',
     '信号源接 S，CH1 测 Ui、CH2 测 Uo。S 与 Ui 之间串有 10 kΩ，短接两孔可以旁路。',
     '点击 RL 更换或拔下载荷。把 RC2 跳接 +12 V，可将集电极电阻由 2.4 kΩ 改为 1.2 kΩ。'])
KITS['05']=kit('05','匹配差分对与尾电流源',
    [Q('V1','E1|B1|C1'),R('RC1',10000,'VCC|C1'),R('RB1',10000,'A|B1'),
     Q('V2','E2|B2|C2'),R('RC2',10000,'VCC|C2'),R('RB2',10000,'B|B2'),
     R('R3',510,'A|GND'),R('R4',510,'GND|B'),
     part('RP','knob','100 Ω','E1|TAIL|E2'),
     part('K','toggle','SPDT','RE.TOP|TAIL|C3'),Q('V3','E3|B3|C3'),
     R('R1',68000,'VCC|B3'),R('R2',36000,'B3|VEE'),R('RE3',5100,'E3|VEE')],
    ext(True)+[port('A','in1'),port('B','in2'),port('Uo1','C1'),port('Uo2','C2'),
               port('RE','RE.TOP'),port('B1','B1'),port('B2','B2'),port('E1','E1'),port('E2','E2'),port('TAIL','TAIL')],
    [p('RE','R4.A'),p('VEE','R4.B'),p('GND','GND.1')],
    ['外置 ±12 V 接附件电源端，示波器及信号源共地。箱面 10 kΩ 电阻 R4 是尾电阻。',
     '将一侧输入接地后激励另一侧；共模实验可用跳线把 A、B 并接，再施加同一个输入。',
     '拨动附件 K 比较尾电阻与恒流支路，用 100 Ω 调零，分别测 Uo1、Uo2。'])
KITS['08']=kit('08','运放无源反馈与输入附件',
    [*[R('R'+str(i),v,f'R{i}a|R{i}b') for i,v in enumerate((10000,10000,9100,6200,100000,100000,100000,1000000),1)],
     C('C1','0.15µF','C1a|C1b'),C('C2','0.22µF','C2a|C2b'),
     part('K1','slide','SPST','K1a|K1b'),part('K2','slide','SPST','K2a|K2b')],
    ext(True)+[port('Ui1','in1'),port('Ui2','in2'),port('Uo','out'),port('INV','inv'),port('NON','non')]
    +[port(ref+suffix,ref+suffix) for ref in [*[f'R{i}' for i in range(1,9)],'C1','C2','K1','K2'] for suffix in 'ab'],
    [],
    ['UQ 装入 µA741，1 脚对应座上 1 号。外置 ±12 V 通过附件接 7、4 脚，0 V 接公共参考。',
     '反相接 2 脚、同相接 3 脚、输出取 6 脚；箱面 R4、R5 均为 10 kΩ。附件提供反馈电阻、电容及复位开关。',
     '预接反相电路，可拔除跳线并依教材图 8-2 至 8-7 重组。'])
# These are wiring recipes, not simulated gains. All settings operate via real socket pairs.
KITS['08']['chip']=dict(asset='game/assets/real-case/kits/UA741.glb',socket='UQ',label='µA741',pins=['NULL1','INV','NON','VEE','NULL5','OUT','VCC','NC'])
KITS['08']['caseConnections']={'UQ.1':'调零1','UQ.2':'inv','UQ.3':'non','UQ.4':'vee',
                               'UQ.5':'调零5','UQ.6':'out','UQ.7':'vcc','UQ.8':'NC'}
common=[p('VCC','UQ.7'),p('VEE','UQ.4'),p('INV','UQ.2'),p('NON','UQ.3'),p('Uo','UQ.6'),p('GND','GND.1'),
        ['UQ.1','POT3.A'],['UQ.5','POT3.B'],p('VEE','POT3.W')]
def branch(a, device, b, case=False):
    ends=[device+'.A',device+'.B'] if case else ['KIT.'+device+'a','KIT.'+device+'b']
    return [p(a,ends[0]),p(b,ends[1])]
def conf(label, wiring):
    return {'label':label,'patches':common+wiring}
KITS['08']['configurations']={
 'INV':conf('反相比例 · 图8-2',branch('Ui1','R4','INV',True)+branch('INV','R5','Uo')+branch('NON','R3','GND')),
 'NONINV':conf('同相比例 · 图8-4',branch('GND','R4','INV',True)+branch('INV','R5','Uo')+branch('NON','R3','Ui1')),
 'SUM':conf('反相求和 · 图8-3',branch('Ui1','R4','INV',True)+branch('Ui2','R5','INV',True)+branch('INV','R5','Uo')+branch('NON','R4','GND')),
 'DIFF':conf('减法 · 图8-5',branch('Ui1','R4','INV',True)+branch('Ui2','R5','NON',True)+branch('INV','R5','Uo')+branch('NON','R6','GND')),
 'INT':conf('积分 · 图8-6',branch('Ui1','R5','INV')+branch('INV','C1','Uo')+branch('NON','R6','GND')+
            [p('INV','KIT.R8a'),p('R8b','KIT.K1a'),p('K1b','KIT.Uo')]+branch('INV','K2','Uo')),
 'DIFFERENTIATOR':conf('微分 · 图8-7',branch('Ui1','C2','INV')+branch('INV','R4','Uo',True)+branch('NON','R5','GND',True))}
KITS['08']['defaultPatches']=KITS['08']['configurations']['INV']['patches']
KITS['09']=kit('09','双管放大与文氏桥',
    [R('RB1',1000000,'VCC|B1'),R('RC1',3900,'VCC|C1'),Q('V1','E1|B1|C1'),
     C('C3','10µF','B1|B'),C('C4','10µF','B2|C1'),R('RE1',1200,'E1|GND'),
     R('RB21',100000,'VCC|B2'),R('RB22',15000,'B2|GND'),Q('V2','E2|B2|C2'),
     R('RC2',5100,'VCC|C2'),C('C5','10µF','C2|C'),R('RE21',82,'E2|EX'),
     R('RE22',420,'EX|GND'),C('C6','47µF','EX|GND'),R('R1',16000,'C|SER'),
     R('R2',16000,'A|GND'),R('RF',1000,'F|E1'),R('Rparallel',20000,'Ra|Rb'),
     C('Cparallel','0.01µF','Ca|Cb')],
    ext()+[port('C','out','C/Uo'),port('A','netout'),port('B','netin'),port('SER','SER'),port('F','F'),
           port('Ra','Ra'),port('Rb','Rb'),port('Ca','Ca'),port('Cb','Cb'),
           port('B1','B1'),port('C1','C1'),port('E1','E1'),port('B2','B2'),port('C2','C2'),port('E2','E2')],
    [p('SER','C3.A'),p('A','C3.B'),p('A','C4.A'),p('GND','C4.B'),
     p('C','POT2.A'),p('C','POT2.W'),p('F','POT2.B'),p('GND','GND.1')],
    ['箱面两只 0.01 µF 接附件 16 kΩ 电阻组成选频网络；箱上 10 kΩ 电位器调反馈。',
     '断开 A–B，在 C 与 0 V 之间输入信号，观察 A 对 0 V 的响应。闭环实验拔下信号源，连接 A–B 并接 +12 V。',
     '附件的 Ra/Rb 为 20 kΩ，Ca/Cb 为 0.01 µF，可分别并入两臂比较。两级放大器静态测点位于附件。'])

# Map simulation node back to the printed net names when solderless wiring is laid out.
ALIASES={
 '01':{'SIG':'in','COM':'gnd'},'02':{'VCC':'vcc','GND':'gnd','S':'in','Ui':'ui','B':'b','C':'c','E':'e','Uo':'out','EF':'ef'},
 '05':{'VCC':'vcc','VEE':'vee','GND':'gnd','A':'in1','B':'in2'},'08':{'GND':'gnd'},
 '09':{'VCC':'vcc','GND':'gnd','A':'netout','B':'netin','C':'out'}}
if __name__=='__main__':
    print({cid:(len(k['ports']),len(k['components'])) for cid,k in KITS.items()})

