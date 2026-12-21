from pathlib import Path
D=Path(__file__).parent
p=D/'layout.py';s=p.read_text(encoding='utf-8').replace("p.txt(17,128,'正弦波   1 kHz   /   0.800 V RMS',3.3)","p.txt(15,126,'100 Hz  /  0.2 Vrms       1 kHz  /  0.8 Vrms',2.9)\n p.txt(15,134,'10 kHz  /  1 Vpp             50 kHz  /  3 Vpp',2.9)").replace("p.part('diode','VD',216,55,'','A|B'","p.part('diode','VD',216,55,'1N4007','A|B'")
s=s.replace("p.probe(123,132,'E1','UF');p.io", """p.probe(123,132,'E1','UF')
 for i,value in enumerate([20000,20000,100000,100000]):
  ref='备件.R'+str(i+1);p.part('spare',ref,187+i*17,132,value,ref+'a|'+ref+'b',label=fmt(value),offset=(0,5))
 for i in range(2):
  ref='备件.C'+str(i+1);p.part('film',ref,260+17*i,132,'0.01µF',ref+'a|'+ref+'b',label='0.01µF',offset=(0,5))
 p.io""").replace("(180,48,108,83)","(180,45,108,78)")
p.write_text(s,encoding='utf-8')
p=D/'model.py';s=p.read_text(encoding='utf-8').replace("'glass' if kind=='diode' else 'resin'","'body' if kind=='diode' else 'resin'").replace("[(-2.35,rr+.025),(-1.73,rr+.025)],'black'","[(-2.35,rr+.025),(-1.73,rr+.025)],'tin'")
p.write_text(s,encoding='utf-8')
from PIL import Image,ImageFont,ImageDraw
a=Image.new('RGBA',(640,256),(0,0,0,0));d=ImageDraw.Draw(a)
d.text((55,40),'µA741',font=ImageFont.truetype('C:/Windows/Fonts/bahnschrift.ttf',104),fill='#d1d2bd')
d.text((58,157),'DIP–8',font=ImageFont.truetype('C:/Windows/Fonts/consola.ttf',56),fill='#adb2a4')
a.save(D/'dip-mark.png')

