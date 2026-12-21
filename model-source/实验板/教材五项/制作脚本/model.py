import bpy,math,sys,json
from pathlib import Path
from mathutils import Vector
from math import sin,cos,pi,tau
D=Path(__file__).parent
sys.path.insert(0,str(D))
from layout import panels,fmt
OUT=D.parent
Z0=16
def rgb(h):
 x=[int(h[i:i+2],16)/255 for i in (0,2,4)]
 return tuple(a/12.92 if a<.04045 else ((a+.055)/1.055)**2.4 for a in x)+(1,)
def material(name,h,rough,metal=0):
 m=bpy.data.materials.new(name);m.diffuse_color=rgb(h);m.use_nodes=True
 bs=m.node_tree.nodes.get('Principled BSDF')
 for key,val in [('Base Color',rgb(h)),('Roughness',rough),('Metallic',metal)]:bs.inputs[key].default_value=val
 return m
def palette():
 global mats
 mats={n:material(n,h,r,m) for n,h,r,m in [
 ('rubber','333d3c',.77,0),('housing','384b49',.47,0),('ABS','252a2a',.48,0),('black','28292c',.4,0),
 ('tin','c3c5bf',.28,.83),('brass','b39454',.31,.72),('gold','cfab5c',.27,.72),('solder','adb5af',.31,.84),
 ('FR4','ab9061',.54,0),('mask','2e6451',.46,0),('ink','e5e6cf',.51,0),('ivory','dddac5',.36,0),
 ('red','a8463d',.36,0),('blue','365e86',.4,0),('yellow','dfaf53',.37,0),('epoxy','30546c',.42,0),
 ('film','a64c36',.37,0),('resin','638b90',.42,0),('cap','284444',.33,.28),
 ('glass','b36337',.21,.13),('body','222825',.55,0),('recess','181c19',.66,0),
 ('brown','6d3a29',.49,0),('orange','c96730',.45,0),('green','4b704f',.50,0),('violet','765a83',.52,0),('gray','797c79',.55,0),('white','d9dade',.53,0)]}
def coll(n):
 c=bpy.data.collections.new(n);bpy.context.scene.collection.children.link(c);return c
def empty(n,collection,loc,parent=None):
 o=bpy.data.objects.new(n,None);collection.objects.link(o);o.empty_display_type='PLAIN_AXES';o.empty_display_size=.001;o.location=loc
 if parent:o.parent=parent
 return o
class Mesh:
 def __init__(self):self.v=[];self.f=[];self.mi=[];self.roles=[];self.smooth=[]
 def piece(self,v,faces,mat,smooth=False):
  idx=len(self.v);self.v.extend(v)
  if mat not in self.roles:self.roles.append(mat)
  for face in faces:
   self.f.append(tuple(idx+j for j in face));self.mi.append(self.roles.index(mat));self.smooth.append(smooth)
 def object(self,n,c,loc=(0,0,0),parent=None):
  me=bpy.data.meshes.new(n);me.from_pydata([tuple(x*.001 for x in pt) for pt in self.v],[],self.f)
  for mat in self.roles:me.materials.append(mats[mat])
  me.polygons.foreach_set('material_index',self.mi);me.polygons.foreach_set('use_smooth',self.smooth);me.update()
  o=bpy.data.objects.new(n,me);c.objects.link(o);o.location=loc
  if parent:o.parent=parent
  return o
 def shell(self,rings,mat,cap=True,smooth=False):
  n=len(rings[0]);L=len(rings);fs=[]
  for i in range(L-1):
   for j in range(n):fs.append((i*n+j,i*n+(j+1)%n,(i+1)*n+(j+1)%n,(i+1)*n+j))
  if cap:fs.extend([tuple(reversed(range(n))),tuple(range((L-1)*n,L*n))])
  self.piece([v for ring in rings for v in ring],fs,mat,smooth)
 def spin(self,x,y,profile,mat,n=36,axis='z',z=0,cap=True,ribs=0):
  rings=[]
  for h,r in profile:
   ring=[]
   for j in range(n):
    a=tau*j/n;rr=r*(1-(.055 if ribs and j%2 else 0))
    if axis=='z':ring.append((x+rr*cos(a),y+rr*sin(a),z+h))
    else:ring.append((x+h,y+rr*cos(a),z+rr*sin(a)))
   rings.append(ring)
  self.shell(rings,mat,cap,n>9 and not ribs)
 def box(self,x,y,z,w,d,h,mat,r=.3,b=.18):
  b=min(b,h*.4,w*.09,d*.09);r=min(r,.46*d,.46*w)
  rings=[]
  for zz,inset in [(z,b),(z+b,0),(z+h-b,0),(z+h,b)]:
   ww=w-2*inset;dd=d-2*inset;rr=max(.015,min(r-inset,.45*min(ww,dd)))
   ring=[]
   for i,(sx,sy) in enumerate([(1,1),(-1,1),(-1,-1),(1,-1)]):
    for j in range(5):
     a=(i+j/4)*pi/2;ring.append((x+sx*(ww/2-rr)+rr*cos(a),y+sy*(dd/2-rr)+rr*sin(a),zz))
   rings.append(ring)
  self.shell(rings,mat)
 def rod(self,pts,r,mat,n=10):
  pts=[Vector(v) for v in pts];rings=[];ref=Vector((0,1,0))
  for i,p in enumerate(pts):
   t=(pts[min(i+1,len(pts)-1)]-pts[max(0,i-1)]).normalized()
   u=t.cross(ref if abs(t.dot(ref))<.89 else Vector((1,0,0))).normalized();v=t.cross(u).normalized()
   rings.append([tuple(p+r*(u*cos(tau*j/n)+v*sin(tau*j/n))) for j in range(n)])
  self.shell(rings,mat,True,True)
 def pad(self,x,y,r=1.05):
  self.spin(x,y,[(-2.07,r),(-1.95,r)],'brass',20)
  self.spin(x,y,[(-2.95,.28),(-2.65,r*.54),(-2.22,r*.77),(-2.09,r*.89)],'solder',18)
  self.spin(x,y,[(.005,r),(.095,r)],'brass',20)
 def socket(self,x,y,large,color):
  o=1 if large else .58
  self.spin(x,y,[(.02,5.25*o),(.55*o,5.48*o),(1.25*o,5.48*o),(1.64*o,4.78*o),(3.3*o,4.25*o),(3.72*o,3.8*o),(3.72*o,2.61*o),(3.11*o,2.34*o),(.35*o,2.34*o)],color,48,cap=False)
  self.spin(x,y,[(1.0*o,2.36*o),(3.09*o,2.36*o),(3.20*o,2.20*o),(2.90*o,2.02*o),(.32*o,2.02*o)],'brass',40,cap=False)
  self.spin(x,y,[(.14,1.99*o),(.20,1.99*o)],'recess')
  self.spin(x,y,[(-4.2,3.7*o),(-2.05,3.7*o)],'brass',6)
  self.rod([(x,y,-3.2),(x,y,-5.7)],.66*o,'tin')
 def component(self,q):
  kind=q['kind'];color=q['color'] or 'ivory';pins=[]
  if kind in ('jack','jack2'):
   self.socket(0,0,kind=='jack',color);pins=[(0,0)]
  elif kind=='bnc':
   self.spin(0,0,[(.0,6.9),(1.7,6.9)],'tin',6)
   self.spin(0,0,[(1.65,5.4),(2,5.58),(2.35,5.35),(7.9,4.82),(8.5,4.55),(8.5,4.08),(8.12,3.89),(2.18,3.89)],'tin',48,cap=False)
   self.spin(0,0,[(2.2,3.86),(5.7,3.86),(5.81,1.25),(2.4,1.25)],'ivory',40,cap=False)
   self.spin(0,0,[(2,.95),(5.7,.93),(5.74,.60),(2.1,.60)],'gold',24,cap=False)
   for s in (-1,1):self.rod([(s*4.63,0,5.65),(s*5.75,0,5.65)],.94,'tin',16)
   pins=[(0,0),(4,4)]
  elif kind in ('res','diode','spare'):
   rr=1.18 if kind!='diode' else 1.02
   if kind=='spare':
    for x in [-5,5]:self.socket(x,0,False,'black')
   elev=3.7 if kind=='spare' else 1.65
   for s in [-1,1]:
    self.rod([(s*2.75,0,elev),(s*4.25,0,elev),(s*4.78,0,elev-.16),(s*5,0,elev-.61),(s*5,0,-2.75)],.255,'tin')
   self.spin(0,0,[(-3.05,.44),(-2.89,.90),(-2.5,rr),(-1.95,rr),(-1.55,rr*.88),(1.54,rr*.88),(1.94,rr),(2.53,rr),(2.9,.87),(3.04,.44)],'body' if kind=='diode' else 'resin',24,'x',elev)
   if kind=='diode':self.spin(0,0,[(-2.35,rr+.025),(-1.73,rr+.025)],'tin',24,'x',elev)
   else:
    val=int(q['value']);ex=int(math.floor(math.log10(val)))-2;digits=int(round(val/10**ex));idxs=[digits//100,(digits//10)%10,digits%10,ex,1]
    codes=['black','brown','red','orange','yellow','green','blue','violet','gray','white']
    for j,(x,idx) in enumerate(zip([-2.3,-1.35,-.45,.48,2.12],idxs)):
     rad=rr*(1 if j in (0,4) else .88)+.018
     self.spin(0,0,[(x-.14,rad),(x+.14,rad)],codes[idx] if idx>=0 else 'gold',20,'x',elev)
   pins=[(-5,0),(5,0)]
  elif kind=='pair':
   self.box(0,0,.05,9.8,3.32,1.0,'ABS',.7)
   for x in [-3.81,3.81]:
    self.spin(x,0,[(.9,1.25),(1.22,1.25),(1.24,.74),(.43,.64)],'gold',24,cap=False)
   pins=[(-3.81,0),(3.81,0)]
  elif kind in ('npn','sample'):
   # Flat-moulded TO-92, with staggered bent and tinned leads.
   if kind=='sample':self.box(0,0,.1,9.2,3.3,2.4,'ABS',.55)
   for j,x in enumerate([-2.54,0,2.54]):
    self.rod([(x,0,-2.8),(x,0,2.3),(x*.50,0,3.8),(x*.5,0,5.5)],.235,'tin')
   profile=[(2.3*cos(a),2.3*sin(a)) for a in [(-pi/5)+(pi+2*pi/5)*i/28 for i in range(29)]]
   self.shell([[(x*k,y*k,z) for x,y in profile] for z,k in [(4.9,.91),(5.12,1),(9.27,.97),(9.52,.91)]],'body')
   pins=[(-2.54,0),(0,0),(2.54,0)]
  elif kind=='can':
   r=3.05 if q['value']=='100µF' else (2.6 if q['value']=='47µF' else 2.45);h=9 if r>=3 else 7.8
   self.spin(0,0,[(.15,r*.88),(.55,r),(.92,r*.94),(1.40,r*.93),(1.78,r),(h-.5,r),(h,r*.90)],'cap')
   self.spin(0,0,[(h-.2,r*.79),(h+.03,r*.79)],'tin')
   for a in (0,2.094,4.189):self.rod([(0,0,h+.053),(1.52*cos(a),1.52*sin(a),h+.053)],.09,'gray',6)
   for i in range(4):
    z=2.1+1.15*i;self.box(r-.10,0,z,.20,1.44,.32,'ivory',.05,.03)
   pins=[(-1.25,0),(1.25,0)]
  elif kind=='film':
   for x in (-2.5,2.5):self.rod([(x,0,-2.7),(x,0,1.25)],.26,'tin')
   self.box(0,0,1.05,7.4,3.45,5.25,'film',.68,.33);pins=[(-2.5,0),(2.5,0)]
  elif kind=='loop':
   for x in [-1.4,1.4]:self.spin(x,0,[(.1,.74),(.75,.69)],'red' if q['nets']==['E1'] else 'ivory',20)
   pts=[(-1.4,0,-2.6),(-1.4,0,2.35)]+[(1.4*cos(pi-i*pi/12),0,2.35+1.4*sin(pi-i*pi/12)) for i in range(1,13)]+[(1.4,0,-2.6)]
   self.rod(pts,.31,'gold');pins=[(-1.4,0),(1.4,0)]
  elif kind=='knob':
   self.spin(0,0,[(0,6.6),(.55,6.6)],'tin');self.spin(0,0,[(.5,5.30),(1.65,5.30)],'brass',6)
   self.spin(0,0,[(1.6,6.55),(2.2,7),(3.15,7),(3.52,6.55),(8.5,5.88),(9.05,5.55)],'ABS',70,ribs=1)
   self.spin(0,0,[(9.05,5.15),(9.27,5.05)],'housing')
   self.box(0,3.74,9.26,.54,2.64,.12,'ivory',.09,.04)
   pins=[(-2.54,-3),(0,-3),(2.54,-3)]
  elif kind=='trim':
   self.box(0,0,.5,9.45,4.65,5.2,'epoxy',.52)
   self.spin(2.9,0,[(5.68,1.36),(6.1,1.28)],'brass')
   self.box(2.9,0,6.10,1.99,.26,.055,'recess',.05,.02)
   pins=[(-2.54,0),(0,0),(2.54,0)]
  elif kind=='dip':
   self.box(0,0,.1,7.3,10.6,2.00,'ABS',.5)
   self.box(0,0,2.55,6.35,9.15,3.05,'body',.68,.36)
   self.spin(-2.05,3.31,[(5.58,.52),(5.625,.52)],'gray',20)
   # Pin 1 starts at the notched end and the numbering is anticlockwise in top view.
   pins=[]
   for j in range(8):
    s=-1 if j<4 else 1; yy=(1.5-(j if j<4 else 7-j))*2.54
    self.rod([(s*2.74,yy,3.65),(s*3.55,yy,3.53),(s*3.81,yy,3.16),(s*3.81,yy,-2.65)],.27,'tin',6)
    pins.append((s*3.81,yy))
  elif kind=='slide':
   self.box(0,0,.2,8.5,3.6,2,'tin',.35);self.box(0,0,2.22,6.3,2.8,.4,'ABS',.24)
   self.box(-1.6,0,2.53,2.5,2.25,2,'black',.22)
   for x in [-2.2,-1.6,-1.0]:self.box(x,0,4.41,.19,1.95,.22,'housing',.04)
   pins=[(-2,0),(2,0)]
  elif kind=='toggle':
   self.spin(0,0,[(.05,4.85),(.49,4.85)],'tin');self.spin(0,0,[(.48,4.2),(2.1,4.2)],'tin',6)
   self.spin(0,0,[(2.1,3.0),(3.55,2.9),(4.1,2.25)],'tin')
   self.rod([(0,0,3.25),(-2.45,0,11.4)],1.1,'tin',20)
   self.rod([(-2.25,0,10.55),(-2.8,0,12.45)],1.32,'ABS',20)
   pins=[(-2.54,0),(0,0),(2.54,0)]
  for x,y in pins:self.pad(x,y,.94 if kind not in ('jack','bnc') else 1.55)
  return pins

