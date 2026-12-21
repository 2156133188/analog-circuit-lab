"""Panel layout in millimetres, viewed from the student side."""
from dataclasses import dataclass, field
@dataclass
class Panel:
 id:str;title:str;english:str;source:str
 w:int=300;h:int=192
 parts:list=field(default_factory=list);regions:list=field(default_factory=list)
 legends:list=field(default_factory=list);lines:list=field(default_factory=list);figure:tuple=None
 def part(self,kind,ref,x,y,value='',nets='',angle=0,label=None,offset=None,color=None):
  self.parts.append(dict(kind=kind,ref=ref,x=x,y=y,value=value,nets=nets.split('|') if nets else [],angle=angle,label=label,offset=offset,color=color))
 def area(self,x,y,w,h,title,en='',green=False):
  self.regions.append((x,y,w,h,title,en,green))
 def txt(self,x,y,t,size=2.6,align='left',ink='dark'):
  self.legends.append((x,y,t,size,align,ink))
 def bus(self,*points):
  self.lines.append(points)
 def io(self,items,y=166):
  self.area(9,y-17,282,36,'仪器接线','PATCH TERMINALS')
  for i,(label,net,color) in enumerate(items):
   x=21+i*(257/max(1,len(items)-1))
   self.part('jack','J'+str(i+1),x,y+3,nets=net,label=label,color=color,offset=(0,9))
 def probe(self,x,y,net,label=None):
  self.part('loop','TP.'+net,x,y,nets=net,color='gold',label=label or net,offset=(0,5.6))
 def res(self,ref,x,y,value,nets,rotation=0):
  self.part('res',ref,x,y,value,nets,rotation,offset=(0,4.7))
 def cap(self,ref,x,y,value,nets,polar=False):
  self.part('can' if polar else 'film',ref,x,y,value,nets,offset=(0,6))
 def q(self,ref,x,y,nets):
  self.part('npn',ref,x,y,'NPN',nets,offset=(0,5))
 def pot(self,ref,x,y,value,nets):
  self.part('knob',ref,x,y,value,nets,offset=(0,10))
 def socket(self,ref,x,y,net1,net2,label):
  self.part('pair',ref,x,y,nets=net1+'|'+net2,label=label,offset=(0,4.7))

def make_one():
 p=Panel('01','常用电子仪器的使用','SIGNAL MEASUREMENT & COMPONENT IDENTIFICATION','教材 pp.4–6 · 图 1-1 / 表 1-1')
 p.area(9,31,133,109,'信号测量','SIGNAL DISTRIBUTION')
 p.area(148,31,143,51,'二极管辨识','DIODE FIXTURE',True)
 p.area(148,87,143,53,'三极管辨识','TRANSISTOR FIXTURE',True)
 p.part('bnc','X1',35,65,nets='SIG|COM',label='信号源输出',offset=(0,13))
 p.part('bnc','X2',112,65,nets='SIG|COM',label='示波器输入',offset=(0,13))
 p.part('bnc','X3',72,106,nets='SIG|COM',label='毫伏表输入',offset=(0,13))
 p.bus((46,65),(100,65));p.bus((72,65),(72,95))
 p.txt(15,126,'100 Hz  /  0.2 Vrms       1 kHz  /  0.8 Vrms',2.9)
 p.txt(15,134,'10 kHz  /  1 Vpp             50 kHz  /  3 Vpp',2.9)
 p.part('diode','VD',216,55,'1N4007','A|B',label='被测样品',offset=(0,7))
 p.part('pair','X.D',216,68,nets='A|B',label='可拔插',offset=(0,5))
 for x,net in [(170,'A'),(267,'B')]:p.part('jack2','X.'+net,x,60,nets=net,color='ivory',label=net,offset=(0,7))
 p.bus((173,60),(190,60),(195,55),(210,55));p.bus((222,55),(240,55),(245,60),(264,60))
 p.part('sample','VT',216,110,'','1|2|3',label='被测样品',offset=(0,7))
 for x,net in [(162,'1'),(184,'2'),(269,'3')]:p.part('jack2','X.'+net,x,116,nets=net,color='ivory',label=net,offset=(0,6))
 p.txt(216,131,'引脚按夹具编号',2.6,'center','light')
 p.io([('SIG','SIG','red'),('COM','COM','black'),('CH1','SIG','yellow'),('GND','COM','black'),('mV · HI','SIG','ivory'),('mV · LO','COM','black')])
 return p

def make_two():
 p=Panel('02','单级共射放大电路','COMMON-EMITTER AMPLIFIER','教材 pp.7–12 · 图 2-1')
 p.area(9,31,168,79,'分压偏置与共射放大级','AMPLIFIER',True)
 p.area(9,114,168,29,'外接电阻','LOAD / COLLECTOR')
 p.area(182,31,109,112,'单级共射放大器','FIG. 2-1')
 p.figure=('39182e11',90,(.115,.173,.351,.467),(187,46,99,89))
 p.res('Rs',23,55,10000,'S|Ui');p.cap('C1',46,55,'10µF','B|Ui',True)
 p.res('R1',74,55,20000,'W|B');p.res('RC1',104,55,2400,'+12V|C')
 p.cap('C2',128,55,'10µF','C|Uo',True)
 p.pot('RP1',154,65,'100k','+12V|W|W')
 p.res('RB2',27,81,20000,'B|GND');p.q('V1',53,81,'E|B|C')
 p.res('RF1',80,81,100,'E|EF');p.res('RE1',108,81,1000,'EF|GND')
 p.cap('CE1',135,81,'100µF','EF|GND',True)
 for x,n in [(24,'B'),(54,'C'),(83,'E'),(108,'EF')]:p.probe(x,100,n)
 p.socket('XP.RC',31,131,'+12V','C','RC1 并联插座');p.socket('XP.RL',83,131,'Uo','GND','RL 负载插座')
 for x,val in [(123,2400),(153,5100)]:p.part('spare','RL.'+str(val),x,131,val,'PARK'+str(val)+'a|PARK'+str(val)+'b',label=fmt(val)+' 备用',offset=(0,5))
 p.io([('S','S','yellow'),('Ui','Ui','ivory'),('B','B','ivory'),('C','C','ivory'),('E','E','ivory'),('Uo','Uo','yellow'),('GND','GND','black'),('+12 V','+12V','red')])
 return p

def make_five():
 p=Panel('05','差分放大电路','DIFFERENTIAL AMPLIFIER','教材 pp.21–24 · 图 5-1')
 p.area(9,31,166,66,'对称差分级','DIFFERENTIAL PAIR',True)
 p.area(9,101,166,42,'尾电流与调零','TAIL BIAS')
 p.area(180,31,111,112,'长尾差分对','FIG. 5-1')
 p.figure=('5ea0adf4',0,(.20,.54,.755,.892),(187,45,97,92))
 for side,x in [(1,48),(2,130)]:
  n=str(side)
  p.res('RC'+n,x,51,10000,'+12V|C'+n);p.q('V'+n,x,70,'E'+n+'|B'+n+'|C'+n)
  p.res('RB'+n,x+20 if side==1 else x-20,69,10000,('A' if side==1 else 'B')+'|B'+n)
  for dx,nn in [(-13,'B'),(0,'C'),(13,'E')]:p.probe(x+dx,86,nn+n)
 p.res('R3',23,54,510,'A|GND');p.res('R4',153,54,510,'GND|B')
 p.pot('RP',88,56,'100Ω','E1|TAIL|E2')
 p.part('toggle','K',28,124,'SPDT','RE.TOP|TAIL|VC3',label='K  尾电路',offset=(0,10))
 p.res('RE',55,121,10000,'RE.TOP|−12V');p.q('V3',80,122,'E3|B3|VC3')
 p.res('R1',104,117,68000,'+12V|B3');p.res('R2',104,132,36000,'B3|−12V')
 p.res('RE3',131,121,5100,'E3|−12V');p.probe(155,119,'RE.TOP','RE 上端')
 p.io([('A','A','yellow'),('B','B','ivory'),('Uo1','C1','yellow'),('Uo2','C2','blue'),('0 V','GND','black'),('−12 V','−12V','blue'),('+12 V','+12V','red')])
 return p

def make_eight():
 p=Panel('08','运算放大电路的线性应用','LINEAR OP-AMP APPLICATIONS','教材 pp.31–36 · 图 8-2 至 8-7')
 cells=[('反相比例','INV','8-2'),('同相比例','NON-INV','8-4(a)'),('反相求和','SUM','8-3'),('减法运算','DIFFERENCE','8-5'),('积分运算','INTEGRATOR','8-6'),('微分运算','DIFFERENTIATOR','8-7')]
 for i,(zh,en,fig) in enumerate(cells):
  row,col=divmod(i,3);x=9+col*95;y=30+row*65;s=chr(65+i)+'.'
  p.area(x,y,92,62,zh,en,True)
  p.txt(x+86,y+12,'图 '+fig,2,'right','light')
  p.part('dip',s+'U1',x+13,y+24,'μA741','|'.join([s+'N1',s+'−',s+'+','−12V',s+'N5',s+'OUT','+12V','NC']),label='µA741',offset=(0,9))
  p.part('trim',s+'RP',x+33,y+24,'100k',s+'N1|−12V|'+s+'N5',offset=(0,7))
  if i==0: rs=[('R1',10000,'IN1','−'),('Rf',100000,'OUT','−'),('R2',9100,'+','GND')]
  elif i==1:rs=[('R1',10000,'GND','−'),('Rf',100000,'OUT','−'),('R2',9100,'IN1','+')]
  elif i==2:rs=[('R1',10000,'IN1','−'),('R2',10000,'IN2','−'),('Rf',100000,'OUT','−'),('R3',6200,'+','GND')]
  elif i==3:rs=[('R1',10000,'IN1','−'),('R2',10000,'IN2','+'),('Rf',100000,'OUT','−'),('R3',100000,'+','GND')]
  elif i==5:rs=[('Rf',10000,'OUT','−'),('R',10000,'+','GND')]
  else:rs=[('R1',100000,'IN1','−'),('R2',1000000,'K1A','−'),('R3',100000,'+','GND')]
  net=lambda a:a if a=='GND' else s+a
  for j,(ref,val,a,b) in enumerate(rs):
   p.part('res',s+ref,x+52+(j%2)*22,y+17+(j//2)*13,val,net(a)+'|'+net(b),label=ref+' '+fmt(val),offset=(0,4.5))
  if i==5:p.cap(s+'C',x+61,y+31,'0.22µF',s+'IN1|'+s+'−')
  if i==4:
   p.cap(s+'C',x+14,y+44,'0.15µF',s+'−|'+s+'OUT')
   p.part('slide',s+'K1',x+34,y+42,'',s+'K1A|'+s+'OUT',label='K1 调零',offset=(0,4.8))
   p.part('slide',s+'K2',x+54,y+42,'',s+'−|'+s+'OUT',label='K2 复位',offset=(0,4.8))
  ports=['IN1']+(['IN2'] if i in (2,3) else [])+['+','−','OUT']
  for j,n in enumerate(ports):
   xx=x+10+j*(70/(len(ports)-1)); yy=y+(54 if i==4 else 48)
   p.part('jack2',s+'J.'+n,xx,yy,nets=net(n),label={'IN1':'Ui1' if i in (2,3) else 'Ui','IN2':'Ui2','+':'U+','−':'U−','OUT':'Uo'}[n],offset=(0,4.9),color='yellow' if n=='OUT' else 'ivory')

 p.io([('Ui1 母线','EXT1','yellow'),('Ui2 母线','EXT2','blue'),('Ui1 分接','EXT1','yellow'),('Ui2 分接','EXT2','blue'),('0 V','GND','black'),('−12 V','−12V','blue'),('+12 V','+12V','red')],y=173)
 return p

def make_nine():
 p=Panel('09','RC 正弦波振荡电路','WIEN-BRIDGE OSCILLATOR','教材 pp.37–40 · 图 9-2')
 p.area(9,31,163,60,'两级共射放大器','TWO-STAGE AMPLIFIER',True)
 p.area(9,95,163,48,'文氏桥与反馈支路','FREQUENCY / FEEDBACK')
 p.area(177,31,114,112,'RC 串并联振荡器','FIG. 9-2')
 p.figure=('431474c1',90,(.06,.242,.439,.571),(180,45,108,78))
 for j,(ref,v,n) in enumerate([('RB1',1000000,'+12V|B1'),('RC1',3900,'+12V|C1'),('RE1',1200,'E1|GND'),('RB21',100000,'+12V|B2'),('RB22',15000,'B2|GND'),('RC2',5100,'+12V|C2'),('RE21',82,'E2|EX'),('RE22',420,'EX|GND')]):
  p.res(ref,20+(j%4)*23,49+(j//4)*13,v,n)
 p.q('V1',115,49,'E1|B1|C1');p.q('V2',145,49,'E2|B2|C2')
 p.cap('C3',113,68,'10µF','B1|B',True);p.cap('C4',132,68,'10µF','C1|B2',True);p.cap('C5',151,68,'10µF','C2|C',True)
 for j,n in enumerate(['B1','C1','E1','B2','C2','E2']):p.probe(20+j*14,81,n)
 p.cap('C6',155,83,'47µF','EX|GND',True)
 p.res('R1',23,112,16000,'C|RC.S');p.res('R2',47,112,16000,'A|GND')
 p.cap('C1',73,111,'0.01µF','RC.S|A');p.cap('C2',100,111,'0.01µF','A|GND')
 for x,ref,a,b in [(23,'R1','C','RC.S'),(47,'R2','A','GND'),(73,'C1','RC.S','A'),(100,'C2','A','GND')]:
  p.socket('XP.'+ref,x,133,a,b,ref+' 并联')
 p.res('RF',125,111,1000,'F|E1');p.pot('RP',148,119,'10k','C|F|F')
 p.probe(123,132,'E1','UF')
 for i,value in enumerate([20000,20000,100000,100000]):
  ref='备件.R'+str(i+1);p.part('spare',ref,187+i*17,132,value,ref+'a|'+ref+'b',label=fmt(value),offset=(0,5))
 for i in range(2):
  ref='备件.C'+str(i+1);p.part('film',ref,260+17*i,132,'0.01µF',ref+'a|'+ref+'b',label='0.01µF',offset=(0,5))
 p.io([('A','A','ivory'),('B','B','ivory'),('C / Uo','C','yellow'),('D / 0 V','GND','black'),('UF','E1','blue'),('GND','GND','black'),('+12 V','+12V','red')])
 return p

def fmt(v):
 if isinstance(v,int):
  if v>=1e6:return ('%g'%(v/1e6))+'M'
  if v>=1000:return ('%g'%(v/1000))+'k'
  return str(v)+'Ω'
 return str(v)
panels=[make_one(),make_two(),make_five(),make_eight(),make_nine()]

