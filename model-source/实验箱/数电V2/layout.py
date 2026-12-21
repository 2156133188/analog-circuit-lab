"""Panel drawing in reference-photo coordinates. All exported coordinates use glTF metres."""
import json
from pathlib import Path

HERE = Path(__file__).resolve().parent
WEB = HERE.parents[2] / 'apps' / 'lab3d' / 'game' / 'assets' / 'real-case'
W, H, SCALE = 1706, 1376, .219  # mm per rectified drawing pixel
DECK = .052

def uv(x,y):
    # The overhead photo has a small perspective taper towards the front edge.
    t=(y+148)/1420
    left=-94+84*t
    right=1730-60*t
    return ((x-left)/(right-left)*W,t*H)

def xyz(x,y,h):
    u,v=uv(x,y)
    return dict(x=round((u-W/2)*SCALE/1000,7), y=round(h/1000,7),
                z=round((v-H/2)*SCALE/1000,7))

def photo(x,z):
    t=(z/SCALE+H/2)/H
    left=-94+84*t; right=1730-60*t
    return left+(x/SCALE+W/2)/W*(right-left),t*1420-148

def table(x1,x2,n):
    return [x1+(x2-x1)*i/(n-1) for i in range(n)] if n>1 else [x1]

ports=[]; controls=[]; indicators=[]; sockets=[]; labels=[]; lines=[]; boxes=[]; circles=[]
def label(x,y,text,size=13,color='silk',angle=0,anchor='mm',font='sans'):
    labels.append((x,y,text,size,color,angle,anchor,font))
def line(points,width=1.5,color='silk'):
    lines.append((points,width,color))
def box(x1,y1,x2,y2,width=1.6,fill=None,color='silk'):
    boxes.append((x1,y1,x2,y2,width,fill,color))
def ring(x,y,r,width=1.4,color='silk'):
    circles.append((x,y,r,width,color))
def nid(prefix,key):
    return prefix+'_'+key.replace('.','_')
def port(key,x,y,zone,title='',net=None,style='socket'):
    h={'post':66,'socket':54.4}[style]
    ports.append(dict(id=key,**xyz(x,y,h),label=title or key,net=net or key,zone=zone,style=style,px=x,py=y))
def ctl(key,x,y,h,kind,title,size):
    controls.append(dict(id=key,**xyz(x,y,h),kind=kind,label=title,node=nid('CTL',key),
                         width=size[0]*.001,height=size[1]*.001,px=x,py=y))
def lamp(key,x,y,h,kind='led',tint='amber',title=None):
    indicators.append(dict(id=key,**xyz(x,y,h),kind=kind,tint=tint,label=title or key,
                           node=nid('IND',key),px=x,py=y))


# All positions are measured in the large overview photograph. The two close-ups
# overlap it and show the missing upper margin and lower right corner.
zones=[(-12,-106,954,196),(954,-106,1597,193),(1597,-106,1696,191),
       (5,218,424,432),(10,448,428,728),(17,737,474,998),
       (438,280,716,505),(716,279,993,505),(440,509,716,728),(718,508,992,728),
       (996,278,1328,505),(1332,277,1677,505),(994,509,1328,729),(1330,509,1674,730),
       (539,839,755,1000),(886,730,1668,850),(886,850,1012,1006),(1012,852,1668,1006),
       (16,1004,265,1125),(18,1125,265,1212),(265,1005,518,1212),(520,1005,779,1214),
       (781,1005,918,1214),(919,1007,1356,1219),(1356,1007,1667,1220)]
for bounds in zones: box(*bounds,width=2.7)
box(-16,-107,1696,1221,6)
label(810,1243,'数字电路实验系统',29,font='kai')
label(1639,1253,'V2.0',11)
label(387,46,'共阳数码管驱动译码显示',20,font='kai')
label(1258,173,'十三位逻辑电平指示',23,font='kai')
label(1335,911,'十二位逻辑电平输出',23,font='kai')
label(1641,128,'关',20,font='kai');label(1641,-66,'电源总开关',15,font='kai')
label(992,239,'电　源',20,font='kai')
label(168,1020,'直流电源',19,font='kai');label(167,1171,'备用单元',19,font='kai')
label(430,1022,'连续脉冲源',19,font='kai');label(650,1022,'单次脉冲源',19,font='kai')
label(856,1022,'逻辑笔',19,font='kai');label(1136,1025,'电位器',19,font='kai')
label(949,910,'报警指示',19,font='kai')
# Seven-segment packages and the plug-in decoder below each package.
display_x=[56,262,471,669,869]
for i,cx in enumerate(display_x,1):
    lamp(f'DISP{i}',cx,-56,59,'display','red',f'共阳七段显示 {i}')
    indicators[-1]['segments']={a:nid('SEG',f'{i}.{a}') for a in ('a','b','c','d','e','f','g','dp')}
    label(cx+51,-67,'D'+str(i),10)
    label(cx+63,83,'U'+str(i),11)
    xs=[21,68,116,163] if i==1 else [cx-53,cx-5,cx+44,cx+94] if i==2 else [cx-65,cx-17,cx+31,cx+77] if i==3 else [cx-78,cx-30,cx+18,cx+66] if i==4 else [cx-87,cx-39,cx+9,cx+57]
    for j,(bit,x) in enumerate(zip('DCBA',xs)):
        port(f'DISP{i}.{bit}',x,160,'display',f'显示{i} · {bit}')
        label(x,185,bit,13)
        line([(cx+(j-1.5)*23,102),(cx+(j-1.5)*23,118),(x,118),(x,153)],2)
for k,y in zip(('RBI','RBO','LT'),(-55,-3,52)):
    port('DISP5.'+k,781,y,'display','显示5 · '+k)
    label(748,y,k,12)
for i,x in enumerate(table(973,1556,13),1):
    label(x+10,16,'L'+str(i),11)
    port(f'LED{i}.IN',x,125,'indicator',f'L{i} 输入')
    lamp(f'LED{i}',x,-14,59,'led','red',f'L{i} 红色指示灯')
    label(x,152,str(i),13)
    # Printed resistor and inverter, exactly one schematic per channel.
    line([(x,-83),(x,-63)]);box(x-3,-63,x+3,-50,1.5)
    line([(x,-50),(x,-22)]);line([(x,-4),(x,38),(x-10,38),(x,59),(x+10,38),(x,38)])
    ring(x,63,3);line([(x,67),(x,78)]);box(x-4,78,x+4,98)
    line([(x,98),(x,118)])
line([(969,-83),(1559,-83)],2);label(983,-90,'VCC',10)
ctl('POWER',1642,50,62,'rocker','电源总开关',(12,17))
for i,x in enumerate(table(769,941,4),1):
    port(f'P5.{i}',x,237,'supply',f'+5 V 分配孔 {i}','+5V')
for i,x in enumerate(table(1055,1227,4),1):
    port(f'GND.{i}',x,236,'supply',f'GND 分配孔 {i}','0V')
for l,r,t in ((746,965,'+5V'),(1030,1250,'GND')):
    box(l,202,r,267,2);line([(l+21,237),(r-22,237)],2)
    label((l+r)/2,216,t,12)
# Remote patch points. Each through-connection has solder eyes on the panel.
for k,x in enumerate([488,544,600,656,713,1285,1341,1398,1456,1514,1572,1629],1):
    port(f'TIE.{k}',x,237,'terminal',f'自由接线点 {k}')
    for dy in (-23,26): ring(x,237+dy,4,1.1);line([(x,237),(x,237+dy)])
# DIP expansion sockets. Patches 1 and N lie beside the actual socket, not on the outer row.
def pins(k,n,cx,cy,top,bottom,high,low):
    so=dict(id=k,**xyz(cx,cy,58),pins=n,px=cx,py=cy,bodyWidth=(7.62 if n<=20 else 15.24)/1000,
            pitch=.00254,pin1='front-left')
    sockets.append(so)
    label(cx-56 if n<=16 else cx-78,cy,k,11);label(cx,cy+53,str(n)+'P',12)
    ports_now=[]
    for pin,coords in sorted({**top,**bottom,**high,**low}.items()):
        x,y=coords
        port(f'{k}.{pin}',x,y,'dip',f'{k} · 第{pin}脚')
        label(x-9,y+(-16 if y<cy else 17),str(pin),10)
        if pin in high or pin in low:line([(x,y),(cx+(1 if x>cx else -1)*26,y),(cx+(1 if x>cx else -1)*26,cy)],1.7)
def row(numbers,x1,x2,y):return dict(zip(numbers,[(x,y) for x in table(x1,x2,len(numbers))]))
for k,n,cx,cy,x1,x2,yt,yb,mx1,mx2 in [
 ('UA',14,571,391,460,684,303,483,487,657),('UB',14,857,390,742,967,304,483,770,940),
 ('UC',14,573,614,466,685,537,707,490,658),('UD',14,858,615,744,968,537,707,770,940),
 ('UH',16,1166,389,1022,1310,302,482,1052,1281),('UG',16,1511,391,1368,1657,302,482,1396,1624),
 ('UI',16,1166,617,1023,1307,536,707,1049,1278),('UJ',16,1508,616,1364,1649,536,709,1390,1618),
 ('UK',16,1507,1128,1375,1643,1041,1199,1396,1613)]:
    half=n//2
    pins(k,n,cx,cy,row(range(n-1,half+1,-1),x1,x2,yt),row(range(2,half),x1,x2,yb),
         {n:(mx1,cy-30),half+1:(mx2,cy-30)},{1:(mx1,cy+30),half:(mx2,cy+30)})
pins('UM',20,213,322,row(range(19,11,-1),27,396,242),row(range(2,10),34,401,411),
     {20:(54,296),11:(373,297)},{1:(56,355),10:(373,355)})
pins('UO',24,214,585,row(range(22,14,-1),35,403,469),row(range(3,11),43,405,705),
     {23:(38,511),24:(89,553),13:(351,554),14:(399,510)}, {1:(92,623),12:(352,623),2:(40,653),11:(406,653)})
pins('UP',28,242,867,row(range(25,17,-1),45,447,760),row(range(4,12),53,457,975),
     {26:(75,798),27:(47,834),28:(121,834),15:(380,834),16:(450,834),17:(421,798)},
     {1:(122,901),2:(50,901),3:(79,940),12:(422,939),13:(451,902),14:(380,902)})
pins('UQ',8,643,931,row(range(8,4,-1),562,728,866),row(range(1,5),562,728,978),{}, {})
for n,x in enumerate(table(1054,1638,12),1):
    port(f'SW{n}.OUT',x,885,'switch',f'K{n} 逻辑输出')
    label(x,861,str(n),13);label(x,999,'K'+str(n),10)
    ctl(f'SW{n}',x,967,59,'toggle',f'K{n} 高低电平开关',(6.8,12))
label(1025,934,'高',12);label(1025,987,'低',12)
for n,y,r in ((1,760,'1K'),(2,816,'5.1K'),(3,871,'5.1K'),(4,926,'10K'),(5,980,'10K')):
    port(f'R{n}.A',785,y,'passive',f'R{n} {r}Ω · A');port(f'R{n}.B',854,y,'passive',f'R{n} {r}Ω · B')
    line([(792,y),(808,y)]);box(808,y-4,832,y+4);line([(832,y),(848,y)])
    label(819,y-16,r,11)
for n,x,y,val in ((1,540,759,'0.1uF'),(2,664,759,'0.1uF'),(3,540,814,'0.01uF'),(4,664,814,'0.01uF')):
    port(f'C{n}.A',x,y,'passive',f'C{n} {val} · A');port(f'C{n}.B',x+70,y,'passive',f'C{n} {val} · B')
    line([(x+8,y),(x+30,y)]);line([(x+30,y-10),(x+30,y+10)],2);line([(x+39,y-10),(x+39,y+10)],2)
    line([(x+39,y),(x+62,y)]);label(x+35,y+19,val,10)
port('X1.A',501,787,'passive','石英晶体 A'); port('X1.B',502,881,'passive','石英晶体 B')
line([(501,794),(501,822)]);box(489,828,514,838,2);line([(488,822),(514,822)],2);line([(488,844),(514,844)],2)
line([(501,844),(501,874)]);label(505,902,'32768Hz',10)
for r,y in enumerate((754,816),1):
    for j,x in enumerate((909,1010,1057,1161,1206,1311,1356,1448,1493,1556,1613),1):
        if j>8 and r==2:continue
        port(f'AUXROW{r}.{j}',x,y,'terminal',f'自由元件接点 {r}-{j}')
        dx=28 if (j%2) else -28
        ring(x+dx,y,3.8);line([(x,y),(x+dx,y)])
for j,(x,y) in enumerate(((1492,838),(1556,836),(1612,795),(1612,837)),1):
    port(f'DISC.{j}',x,y,'terminal',f'自由器件接点 {j}')
    ring(x+22,y-12,4);line([(x,y),(x+22,y),(x+22,y-12)])
for n,(cx,r) in enumerate(((989,'1K'),(1135,'10K'),(1279,'100K')),1):
    for s,dx in zip('AWB',(-51,0,51)):
        port(f'POT{n}.{s}',cx+dx,1054,'passive',f'{r} 电位器 · {s}')
    line([(cx-51,1062),(cx-51,1099),(cx-21,1099)]);box(cx-21,1093,cx+21,1106)
    line([(cx+21,1099),(cx+51,1099),(cx+51,1062)]);line([(cx,1062),(cx,1091)])
    line([(cx-3,1084),(cx,1091),(cx+3,1084)]);label(cx,1118,r,13)
    ctl(f'POT{n}',cx,1162,63,'rotary',r+' 电位器',(9,10))
port('ALARM.IN',910,882,'alarm','报警输入','ALARM.IN');port('ALARM.RET',977,882,'alarm','报警输入复接','ALARM.IN')
label(942,885,'输入',13);lamp('ALARM',909,969,58,'led','red')
label(940,942,'+',12)
port('PSU.5V',218,1071,'supply','+5 V','+5V');port('PSU.GND',149,1070,'supply','GND','0V')
label(215,1047,'+5V',14);label(149,1046,'GND',14);lamp('PSU',217,1114,58,'led','red')
for k,x in (('B',94),('A',219)):
    port('AUX.'+k,x,1161,'spare','备用 '+k)
    lamp('AUX.'+k,x,1196,58,'led','green' if k=='B' else 'amber')
label(74,1161,'−B',12);label(246,1161,'+A',12)
port('CLK.OUT',476,1053,'clock','连续脉冲输出')
ctl('CLK.FREQ',325,1089,64,'rotary','频率调节',(11,13))
label(374,1076,'RNP1',10);label(382,1110,'频率调节',12)
line([(289,1046),(301,1040),(315,1036),(333,1036),(349,1041)],3)
for i,x in enumerate((423,435,447,459),1):
    ctl(f'CLK.K{i}',x,1167,58,'slide',f'频段 K{i}',(2.6,4))
    label(x,1190,str(i),9)
for i,y in enumerate((1130,1149,1166,1183,1199)):
    label(344,y,('K1K2K3K4  CLOCK','0 0 0 1   1–10Hz','0 0 1 0   100–1KHz','0 1 0 0   1K–10KHz','1 0 0 0   10K–100KHz')[i],10)
    line([(286,y+9),(404,y+9)],1)
box(284,1119,406,1208)
for n,p,q,cx in ((1,557,614,580),(2,688,745,711)):
    port(f'PULSE{n}.Q',p,1053,'pulse',f'单次脉冲 {n} · Q')
    port(f'PULSE{n}.NQ',q,1053,'pulse',f'单次脉冲 {n} · Q̅')
    line([(p-12,1070),(p-5,1070),(p-5,1080),(p+3,1080),(p+3,1070),(p+10,1070)])
    line([(q-12,1080),(q-5,1080),(q-5,1070),(q+3,1070),(q+3,1080),(q+10,1080)])
    ctl(f'PULSE{n}',cx,1191,61,'momentary',f'单次脉冲 {n}',(15,8))
port('PROBE.IN',850,1053,'probe','逻辑笔输入端')
label(850,1078,'输入端',14)
for x,k,c in ((806,'Z','amber'),(851,'H','red'),(894,'L','green')):
    lamp('PROBE.'+k,x,1115,58,'led',c)
label(850,1156,'逻辑笔指示灯',13)
for i,t in enumerate(('Z：高阻态','H：高电平','L：低电平')):label(850,1174+i*15,t,12)
def export():
    WEB.mkdir(exist_ok=True,parents=True)
    def clean(obj):return {k:v for k,v in obj.items() if k not in ('px','py')}
    data=dict(version=2,units='m',width=.391,depth=.322,deckHeight=DECK,model='数字电路实验系统 V2.0',
        calibration='Same blue trainer in three overlapping reference photographs; outline and every accessible port located in photo space. Scale estimated from 2.54 mm DIP pin spacing. Depth and hidden parts are estimates.',
        ports=[clean(p) for p in ports],controls=[clean(c) for c in controls],indicators=[clean(i) for i in indicators],sockets=[clean(s) for s in sockets])
    (WEB/'panel.json').write_text(json.dumps(data,ensure_ascii=False,separators=(',',':')),encoding='utf8')
if __name__=='__main__':export()


