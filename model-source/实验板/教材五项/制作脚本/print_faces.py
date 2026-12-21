from PIL import Image,ImageDraw,ImageFont
from pathlib import Path
from functools import lru_cache
import numpy as np, cv2
from layout import panels,fmt
D=Path(__file__).parent;S=14
cream='#e9e7dc';dark='#203334';teal='#214f50';green='#31594f';light='#e3e8d8';muted='#687c75'
@lru_cache(None)
def font(sz,style):
 return ImageFont.truetype('C:/Windows/Fonts/'+{'zh':'msyh.ttc','bold':'msyhbd.ttc','en':'bahnschrift.ttf','mono':'consola.ttf'}[style],int(sz*S))
def draw_panel(p):
 im=Image.new('RGB',(p.w*S,p.h*S),cream);d=ImageDraw.Draw(im)
 def box(x,y,w,h,fill,stroke=None,rad=0):
  d.rounded_rectangle((int(x*S),int(y*S),int((x+w)*S),int((y+h)*S)),radius=int(rad*S),fill=fill,outline=stroke,width=4)
 def text(x,y,t,sz=2.8,align='left',col=dark,style='zh'):
  a={'left':'lm','center':'mm','right':'rm'}[align]
  d.text((x*S,y*S),t,font=font(sz,style),fill=col,anchor=a,stroke_width=0)
 def line(points,width=.32,ink=teal):
  d.line([(int(x*S),int(y*S)) for x,y in points],ink,max(1,int(width*S)),joint='curve')
 box(10,7,18,14,teal,rad=1)
 text(19,14,p.id,8.8,'center','#fff8dc','en')
 text(33,11.9,p.title,6.4,style='bold')
 text(33.3,20.0,p.english,2.35,col=teal,style='en')
 text(288,11.7,'模拟电子技术实验',3.3,'right',teal,'bold')
 text(288,18.5,p.source,2.55,'right',muted)
 line([(9,25),(291,25)],.55)
 for x,y,w,h,title,en,g in p.regions:
  box(x,y,w,h,green if g else '#f0efe5',None if g else '#a8b5a9',1.8)
  box(x+3,y+3.5,1.2,4.9,'#c4cda4' if g else '#608a76',rad=.15)
  text(x+6,y+5.8,title,3.5,col=light if g else teal,style='bold')
  text(x+w-3,y+5.8,en,2.05,'right','#d4decb' if g else muted,'en')
 if p.figure:
  key,rotation,fr,(x,y,w,h)=p.figure
  if key=='pinout':
   box(x+27,y+4,22,31,'#e1e2d6',teal,2)
   for j,(a,b) in enumerate([('1   调零','NC   8'),('2   U−','+V   7'),('3   U+','Uo   6'),('4   −V','调零   5')]):
    yy=y+8+j*7
    line([(x+23,yy),(x+27,yy)],.7);line([(x+49,yy),(x+53,yy)],.7)
    text(x+20,yy,a,2.9,'right');text(x+55,yy,b,2.9)
   text(x+38,y+21,'741',4.2,'center',teal,'en')
  else:
   src=next(Path('G:/桌面/Desktop/真实实验教材').glob(key+'*.jpg'))
   # Coordinates refer to the photographed spread displayed upright.
   orig=Image.open(src).convert('L').rotate(rotation,expand=True)
   sub=np.array(orig.crop(tuple(int(fr[i]*orig.size[i%2]) for i in range(4))))
   if key=='431474c1':
    # Clear the preceding slanted line of prose above the upper conductor.
    for col in range(sub.shape[1]):
     end=round(sub.shape[0]*(.068-.075*col/sub.shape[1]))
     if end>0:sub[:end,col]=sub[min(end+1,sub.shape[0]-1),col]
   background=cv2.GaussianBlur(sub,(0,0),13)
   rel=cv2.divide(sub,background,scale=245)
   alpha=np.clip((231-rel.astype(float))*2.5,0,255).astype('uint8')
   mask=Image.fromarray(alpha);mask.thumbnail((int(w*S),int(h*S)),Image.Resampling.LANCZOS)
   # Keep the textbook proportions and enlarge to the available area.
   k=min(w*S/mask.width,h*S/mask.height);mask=mask.resize((int(mask.width*k),int(mask.height*k)),Image.Resampling.LANCZOS)
   pos=(int((x+w/2)*S-mask.width/2),int((y+h/2)*S-mask.height/2))
   im.paste('#263e39',(pos[0],pos[1],pos[0]+mask.width,pos[1]+mask.height),mask)
 for pts in p.lines:line(pts,.32,'#789489')
 for x,y,t,s,a,c in p.legends:text(x,y,t,s,a,light if c=='light' else dark)
 for obj in p.parts:
  x,y=obj['x'],obj['y'];g=any(z[-1] and z[0]<x<z[0]+z[2] and z[1]<y<z[1]+z[3] for z in p.regions)
  c=light if g else dark; footprint='#89a398' if g else '#9faea4'; kind=obj['kind']
  ref=obj['ref'].split('.')[-1];v=fmt(obj['value'])
  if kind=='res':box(x-3.9,y-1.55,7.8,3.1,None,footprint,.35)
  if kind in ('can','knob','jack','jack2','bnc','trim','npn','sample','film'):
   R={'can':3.8,'knob':7.7,'jack':5.8,'jack2':3.4,'bnc':6.95,'trim':4.7,'npn':3.1,'sample':3.3,'film':3.6}[kind]
   d.ellipse(((x-R)*S,(y-R)*S,(x+R)*S,(y+R)*S),outline=footprint,width=3)
   if kind=='can':text(x-4.3,y-2.8,'+',2.3,'center',c,'en')
  if kind=='knob':
   import math
   for j in range(11):
    a=math.radians(130+j*28)
    line([(x+8.15*math.cos(a),y+8.15*math.sin(a)),(x+8.8*math.cos(a),y+8.8*math.sin(a))],.28,c)
  off=obj['offset'] or (0,5)
  label=obj['label'] if obj['label'] is not None else ref+'  '+v
  text(x+off[0],y+off[1],label,2.65 if kind in ('jack','bnc') else 2.15,'center',c,'zh')
 im.save(D/('front_'+p.id+'.png'),optimize=True)
 thumb=im.copy();thumb.thumbnail((1100,720));thumb.save(D/('face_'+p.id+'.jpg'))
for p in panels:draw_panel(p)

