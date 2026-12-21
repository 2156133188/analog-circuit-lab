"""Rebuild local print artwork for the editable Blender materials. Run with Python + Pillow."""
from functools import lru_cache
from pathlib import Path
import math
import sys
from PIL import Image, ImageDraw, ImageFont

W,H=1400,1980
PAPER='#f5f2e7'
INK='#243337'
DIM='#556464'
GRID='#abb5a9'
LIGHT='#dee2d7'
CN='C:/Windows/Fonts/Deng.ttf'
BOLD='C:/Windows/Fonts/Dengb.ttf'
SERIF='C:/Windows/Fonts/simfang.ttf'
MONO='C:/Windows/Fonts/SourceCodePro-Regular.ttf'
ACC={'01':'#2f6d79','02':'#9e592f','05':'#547256','08':'#455989','09':'#85546c'}
DATA={
'01':('一','常用电子仪器的使用','信号测量与器件识别',
 ['设置正弦信号，以毫伏表和示波器交叉测量。','按四个频点记录幅值、周期和频率。','交换表笔方向，辨识二极管极性和三极管引脚。'],
 ['设定频率与幅值；仪表量程和读数','示波器的周期、频率、峰峰值及有效值','器件方向、引脚、管型和判定依据'],
 [('表 1-1　正弦信号测量',['设定 f','设定 Vpp','量程','Vrms (V)','T (ms)','f (Hz)','Vpp (V)','Vrms 示波'],['1 kHz','100 Hz','10 kHz','50 kHz']),
 ('器件辨识　双向读数与判断',['器件','表笔接法','正向压降','反向读数','判断依据'],['二极管 A / B','三极管 1 / 2 / 3'])],
 '记录波形、表笔接法或引脚草图'),
'02':('二','单级共射放大电路','静态工作点与交流放大',
 ['记录同一次偏置设定下的 B、C、E 对地电压。','观察空载时三组输入的输出幅值、相位与失真。','依次改变集电极电阻和负载，保持输入条件一致。','记录串联分压与空载、有载的测量，计算 Ri、Ro。'],
 ['表 2-1　静态工作点','表 2-2、2-3　空载放大倍数与四种负载条件','表 2-4　输入、输出电阻；附双通道波形'],
 [('表 2-1　静态工作点',['UBQ','UCQ','UEQ','UBEQ','UCEQ','ICQ','IEQ','IBQ','β'],['']),
 ('表 2-2　空载放大倍数',['Ui (mV)','Uo (V)','Au 实测','Au 理论'],['30','50','70']),
 ('表 2-3　集电极电阻及负载对增益的影响',['RC1 / RL (kΩ)','Ui (mV)','Uo (V)','Au'],['2.4 / 2.4','2.4 / 5.1','1.2 / 5.1','1.2 / 2.4']),
 ('表 2-4　输入与输出电阻',['Us','Ui','Ri 实测','Ri 理论','Uo 空载','UoL 有载','Ro 实测','Ro 理论'],[''])],
 '绘制原理或双通道波形，标注参考地、测点及档位'),
'05':('五','差分放大电路','差模、共模与抑制比',
 ['记录两只晶体管和公共尾部的静态读数。','在典型差分和恒流源差分配置下分别施加差模、共模输入。','比较单端与双端输出，记录测量下限，计算共模抑制比。'],
 ['表 5-1　两管静态工作点','表 5-2　典型与恒流源的差模、共模放大倍数','单端和双端输出、KCMR 及测量分辨率'],
 [('表 5-1　两管静态工作点',['管号','UCQ','UBQ','UEQ','URE','ICQ','IBQ','UCEQ'],['V1','V2']),
 ('表 5-2　放大倍数与共模抑制比',['测量项','典型差模','典型共模','恒流源差模','恒流源共模'],['Ui','Uo1 / Uo2','Uo','Ad1 / Ac1','Ad2 / Ac2','Ad / Ac','KCMR'])],
 '绘制激励与两路输出，注明单端及双端的测量方式'),
'08':('八','运算放大电路的线性应用','比例、加减及积分运算',
 ['分别配置反相比例与同相比例，比较理论及实测输出。','切换反相加法及减法配置，保留两输入条件。','施加方波，记录积分输出的幅值、频率及一至两个周期。'],
 ['表 8-1、8-2　比例运算的理论与实测','表 8-3、8-4　双输入条件、理论与实测输出','积分波形的一至两个周期和采集条件'],
 [('表 8-1　反相比例',['Ui (V)','U+ 理论','U− 理论','Uo 理论','U+ 实测','U− 实测','Uo 实测'],['−0.2','0.5']),
 ('表 8-2　同相比例',['Ui (V)','Uo 理论 (V)','Uo 实测 (V)'],['−0.2','0.5']),
 ('表 8-3　反相加法',['Ui1 (V)','Ui2 (V)','Uo 理论 (V)','Uo 实测 (V)'],['','']),
 ('表 8-4　减法',['Ui1 (V)','Ui2 (V)','U+ = U− 理论','Uo 理论','Uo 实测'],['','']),
 ('积分　方波输入与输出',['输入 Vpp','频率 f','输出 Vpp','周期 T','量程与时基'],[''])],
 '在方格内留取一至两个积分波形周期，注明电压与时间刻度'),
'09':('九','RC 正弦波振荡电路','选频、振荡及反馈测量',
 ['在 800 至 1300 Hz 的八个频点测 RC 网络输出。','测两级静态工作点并记录振荡的幅值和频率。','对比并入电阻、电容及两者同时并入时的输出。','记录反馈测量接法及参数，比较增益与反馈系数。'],
 ['表 9-1、9-2　选频网络与静态工作点','表 9-3、9-4　振荡波形、频率和改变 R/C 的结果','表 9-5　反馈网络的输入、输出与反馈量'],
 [('表 9-1　RC 串并联网络幅频特性',['f (Hz)','800','900','950','1000','1050','1100','1200','1300'],['Uo (V)']),
 ('表 9-2　两级静态工作点',['管号','UBQ (V)','UCQ (V)','UEQ (V)'],['V1','V2']),
 ('表 9-3　振荡输出',['Uo (Vpp)','f₀ (Hz)','波形与幅值口径'],['']),
 ('表 9-4　并联元件对振荡的影响',['配置','Uo (V)','f₀ (Hz)'],['并入 100 kΩ','并入 0.01 µF','电阻与电容均并入']),
 ('表 9-5　负反馈参数',['Ui','Uo','UF','RF + RP','AuF','F','AuF × F'],[''])],
 '自绘波形或记录接法，原报告引用的图 9-2 由课程指导书另附')
}

@lru_cache(maxsize=None)
def f(size,face):
    return ImageFont.truetype(face, size)

def write(draw,xy,s,size,fill=INK,font=CN,anchor='la',max_width=None):
    while max_width and draw.textlength(s,font=f(size,font))>max_width and size>11:
        size-=1
    draw.text(xy,s,font=f(size,font),fill=fill,anchor=anchor,stroke_width=0)

def ln(d,x1,y1,x2,y2,color=GRID,n=2):
    d.line((x1,y1,x2,y2),fill=color,width=n)

def grid(d,rect,step=35):
    x,y,r,b=rect
    for i,xx in enumerate(range(x,r+1,step)): ln(d,xx,y,xx,b,'#bdcec1' if i%5==0 else '#d6ded0',2 if i%5==0 else 1)
    for i,yy in enumerate(range(y,b+1,step)): ln(d,x,yy,r,yy,'#bdcec1' if i%5==0 else '#d6ded0',2 if i%5==0 else 1)
    d.rectangle(rect,outline=GRID,width=2)

def header(d,key,kind):
    num,title,sub,*_=DATA[key]
    a=ACC[key]
    ln(d,96,106,1304,106,a,7)
    write(d,(96,132),'模拟电子技术实验　/　学生用纸',30,DIM,BOLD)
    write(d,(1304,132),'ANALOG ELECTRONICS',27,DIM,MONO,'ra')
    write(d,(94,224),'实验'+num,53,a,SERIF)
    write(d,(1304,220),kind,38,a,BOLD,'ra')
    write(d,(92,300),title,81,INK,BOLD,max_width=1210)
    write(d,(96,423),sub,33,DIM)
    ln(d,96,507,1304,507,a,3)
    return a

def footer(d,key,kind,index):
    ln(d,96,1853,1304,1853,DIM)
    write(d,(96,1884),f'AE / {key}     {kind}',27,DIM,MONO)
    write(d,(1304,1884),index,27,DIM,MONO,'ra')

def section(d,x,y,label,a):
    d.rectangle((x,y+6,x+9,y+49),fill=a)
    write(d,(x+28,y),label,42,INK,BOLD)

def task(key):
    a=ACC[key]
    im=Image.new('RGB',(W,H),PAPER); d=ImageDraw.Draw(im)
    header(d,key,'实验任务单')
    section(d,96,589,'操作与观察',a)
    for i,t in enumerate(DATA[key][3]):
        y=705+i*116
        write(d,(101,y),f'{i+1:02}',37,a,MONO)
        write(d,(200,y),t,37,INK,max_width=1100)
        ln(d,200,y+69,1304,y+69,LIGHT)
    section(d,96,1236,'提交前核对',a)
    for i,t in enumerate(DATA[key][4]):
        y=1349+i*96
        d.rectangle((107,y+9,135,y+37),outline=a,width=3)
        write(d,(170,y),t,34,INK,max_width=1100)
    ln(d,96,1700,1304,1700,GRID)
    write(d,(96,1740),'姓名',29,DIM); ln(d,186,1786,566,1786,GRID)
    write(d,(684,1740),'日期',29,DIM); ln(d,774,1786,1304,1786,GRID)
    footer(d,key,'TASK SHEET','01 / 02')
    return im

def tab(d,y,title,headers,rows,a,hrow):
    write(d,(96,y),title,33,a,BOLD)
    top=y+51; head=48; x0=96; x1=1304; w=(x1-x0)/len(headers)
    d.rectangle((x0,top,x1,top+head),fill='#e4e8dd')
    bottom=top+head+len(rows)*hrow
    for i,title in enumerate(headers):
        xx=round(x0+i*w)
        ln(d,xx,top,xx,bottom,GRID)
        write(d,(xx+w/2,top+head/2),title,26,INK,BOLD,'mm',w-12)
    ln(d,x1,top,x1,bottom,GRID)
    for i,row in enumerate(rows):
        yy=top+head+i*hrow
        ln(d,x0,yy,x1,yy,GRID)
        write(d,(x0+w/2,yy+hrow/2),row,25,DIM,CN,'mm',w-10)
    ln(d,x0,top,x1,top,GRID); ln(d,x0,bottom,x1,bottom,GRID)
    return bottom+28

def record(key):
    im=Image.new('RGB',(W,H),PAPER); d=ImageDraw.Draw(im);a=header(d,key,'原理与数据记录')
    groups=DATA[key][5]; sumrows=sum(len(g[2]) for g in groups)
    rowh=min(66,int((1555-552-len(groups)*127)/sumrows))
    y=552
    for name,headers,rows in groups: y=tab(d,y,name,headers,rows,a,rowh)
    y+=5
    write(d,(96,y),'原理绘图与观察',32,a,BOLD)
    write(d,(1304,y+4),'手绘区',26,DIM,anchor='ra')
    grid(d,(96,y+58,1304,1750),31)
    write(d,(96,1773),DATA[key][6],27,DIM,max_width=1205)
    footer(d,key,'RECORD SHEET','02 / 02')
    return im

def note(side):
    im=Image.new('RGB',(W,H),'#f0ecdf'); d=ImageDraw.Draw(im); a='#295d62'
    ln(d,98,108,1302,108,a,6)
    write(d,(98,144),'模拟电子技术实验',32,DIM,BOLD)
    write(d,(1302,147),f'{17 if side=="left" else 18:02}',31,DIM,MONO,'ra')
    write(d,(96,266),'实测记录' if side=='left' else '波形与观察',80,INK,BOLD)
    write(d,(98,391),'单级共射放大电路  /  实验二',38,a)
    if side=='left':
        write(d,(98,548),'采集条件',40,a,BOLD)
        for i,title in enumerate(['日期 / 时间','偏置设置','仪表量程','参考地']):
            y=661+i*86;write(d,(99,y),title,34,DIM);ln(d,375,y+49,1304,y+49,GRID)
        tab(d,1139,'原始读数',['测点','对地电压 (V)','单位 / 档位'],['B','C','E'],a,112)
        write(d,(99,1725),'签名',32,DIM);ln(d,256,1777,1304,1777,GRID)
    else:
        write(d,(98,546),'CH1 / CH2　测点、幅值、相位',35,DIM)
        grid(d,(98,660,1302,1180),40)
        write(d,(98,1286),'观察与复测',41,a,BOLD)
        for y in (1450,1570,1690,1810):ln(d,98,y,1302,y,GRID)
    ln(d,98,1875,1302,1875,a,2)
    return im

def manualcover():
    im=Image.new('RGB',(W,H),'#244e53');d=ImageDraw.Draw(im)
    a='#e6e6cc'; b='#afd0bc'
    d.rectangle((75,0,87,H),fill='#345f60')
    ln(d,182,135,1285,135,b,5)
    write(d,(183,190),'模拟电子技术实验室',42,b,BOLD)
    write(d,(178,385),'仪器',171,a,BOLD)
    write(d,(178,592),'使用手册',148,a,BOLD)
    write(d,(184,855),'INSTRUMENT HANDBOOK',53,b,MONO)
    # Draw a graticule with one sample trace as a cover engraving.
    for i in range(13):ln(d,183+90*i,1127,183+90*i,1527,'#578079')
    for i in range(6):ln(d,183,1127+80*i,1263,1127+80*i,'#578079')
    pts=[(183+i*3,1327-129*math.sin((i/360)*math.pi*4)) for i in range(361)]
    d.line(pts,fill=a,width=8)
    ln(d,183,1690,1285,1690,b,4)
    write(d,(183,1751),'量程   /   耦合   /   倍率   /   触发',46,a)
    return im

def manualpage(index):
    im=Image.new('RGB',(W,H),PAPER);d=ImageDraw.Draw(im);a='#286469'
    topics=[('量程与幅值',['抄录仪表量程、单位和有效读数。','在正弦信号未失真时核对 Vpp 与 RMS。','改变输入或量程后，重新记录测量条件。']),
            ('耦合与探头',['测量前核对探头倍率与仪器设置。','写下探头尖端的测点和地夹参考位置。','记录耦合方式，比较两通道时保留设置。']),
            ('时基与触发',['先确定每格时间并观察完整周期。','选取对应的触发源和沿，检查波形稳定性。','保存波形时同时留取通道、档位和倍率。'])]
    title,rows=topics[index]
    ln(d,120,122,1280,122,a,6)
    write(d,(120,194),'仪器使用手册',43,a,BOLD)
    write(d,(117,370),title,110,INK,BOLD)
    for i,row in enumerate(rows):
        y=646+i*231
        write(d,(120,y),f'{i+1:02}',39,a,MONO)
        write(d,(120,y+63),row,43,INK,max_width=1145)
        ln(d,120,y+144,1280,y+144,GRID)
    write(d,(120,1619),'操作笔记',40,a,BOLD)
    for y in (1752,1840):ln(d,120,y,1280,y,GRID)
    write(d,(1280,1900),f'{index+1:02}',32,DIM,MONO,'ra')
    return im

def terminal():
    im=Image.new('RGB',(1920,1080),'#e9ede6');d=ImageDraw.Draw(im)
    d.rectangle((0,0,1919,91),fill='#233f41')
    write(d,(72,24),'模拟电子技术实验室',39,'#f2f3e9',BOLD)
    write(d,(1849,31),'本地工作站',28,'#c8d6bd',anchor='ra')
    d.rectangle((0,92,328,H),fill='#d6dfd5')
    write(d,(52,174),'报告工作台',41,'#263e3f',BOLD)
    for i,s in enumerate(['当前报告','原始记录','提交历史']):
        y=296+i*98
        if i==0:
            d.rectangle((0,y-12,327,y+55),fill='#bdcec3');d.rectangle((0,y-12,9,y+55),fill='#35716a')
        write(d,(58,y),s,32,'#2e4946',BOLD if i==0 else CN)
    write(d,(424,181),'实验二',39,'#507067',BOLD)
    write(d,(418,253),'单级共射放大电路',83,'#263e3d',BOLD)
    write(d,(424,394),'实验报告草稿',36,'#526660')
    ln(d,424,503,1825,503,'#879d92',3)
    write(d,(424,563),'报告内容',39,'#2f4743',BOLD)
    rows=['实验原理','预习思考','实验内容与数据处理','课后思考']
    for i,row in enumerate(rows):
        y=660+i*77
        write(d,(427,y),f'0{i+1}',29,'#69837b',MONO)
        write(d,(526,y),row,33,'#304944',BOLD)
        write(d,(1806,y),'待填写',27,'#778985',anchor='ra')
        ln(d,424,y+54,1825,y+54,'#c0ccc2')
    return im

def make(out):
    out.mkdir(exist_ok=True,parents=True)
    pairs={**{f'task{k}':task(k) for k in DATA},**{f'record{k}':record(k) for k in DATA},
           'note_left':note('left'),'note_right':note('right'),'manual':manualcover(),'terminal':terminal(),
           **{f'manual{i}':manualpage(i) for i in range(3)}}
    for k,img in pairs.items():img.save(out/(k+'.png'),optimize=False)

if __name__=='__main__':
    make(Path(sys.argv[1]))
