"""Create the high-resolution silkscreen from editable labels and component outlines."""
from PIL import Image,ImageDraw,ImageFont
from functools import lru_cache
from layout import *

Q=4096/W
SIZE=(round(W*Q),round(H*Q))
palette={'silk':'#e7ede3','lime':'#c3db53','red':'#ba3638','ink':'#292c29',
         'white':'#d5d4c1','cobalt':'#105987'}
canvas=Image.new('RGB',SIZE,palette['cobalt'])
draw=ImageDraw.Draw(canvas)
def coord(x,y):
    u,v=uv(x,y)
    return round(u*Q),round(v*Q)
def pbox(x1,y1,x2,y2):
    return [coord(x1,y1),coord(x2,y2)]
for x1,y1,x2,y2,width,fill,tint in boxes:
    draw.rectangle(pbox(x1,y1,x2,y2), fill=palette.get(fill),outline=palette[tint] if width else None,width=max(1,round(width*Q)))
for pts,thickness,tint in lines:
    draw.line([coord(*p) for p in pts],fill=palette[tint],width=max(1,round(thickness*Q)),joint='curve')
for x,y,r,w,col in circles:
    draw.ellipse(pbox(x-r,y-r,x+r,y+r),outline=palette[col],width=max(1,round(w*Q)))
@lru_cache(None)
def font(name,sz):
    path='C:/Windows/Fonts/'+('simkai.ttf' if name=='kai' else 'msyh.ttc')
    return ImageFont.truetype(path,sz)
for x,y,t,size,col,angle,anchor,face in labels:
    f=font(face,round(size*Q))
    if angle:
        l,b,r,bt=f.getbbox(t,anchor='mm')
        im=Image.new('RGBA',(r-l+12,bt-b+12))
        d=ImageDraw.Draw(im)
        d.text((-l+6,-b+6),t,font=f,fill=palette[col],anchor='mm')
        im=im.rotate(angle,expand=True)
        px,py=coord(x,y)
        canvas.paste(im,(px-im.width//2,py-im.height//2),im)
    else: draw.text(coord(x,y),t,font=f,fill=palette[col],anchor=anchor)
canvas.save(HERE/'面板丝印.png',optimize=True)
export()
