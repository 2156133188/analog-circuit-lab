# Additional physical fixtures. Host provides the panel coordinates and material palette.
k.C=c1
def clamp(x,y,t,three):
    box('Socket base '+t,(x,y,.026),(.026,.018,.006),dark,.001)
    box('Compression cap',(x,y,.0305),(.024,.016,.004),teal,.0011)
    for i in range(3 if three else 2):
        xx=x+(i-(1 if three else .5))*.006
        cyl('Lead well '+t,(xx,y,.0326),.00165,.0003,black)
        lathe('Contact ring',(xx,y,.0327),[(.0017,0),(.00165,.00025),(.0008,.00025)],gold,20)
        pin('anchor.lead.'+t+'.'+str(i+1),xx,y,.0325)
    wire('Cam lever',[(x+.012,y-.006,.030),(x+.015,y-.010,.033),(x+.014,y+.006,.041)],.00085,metal)
clamp(.078,.033,'AB',False);clamp(.055,-.022,'123',True)
lab('元件夹座',.078,.050,size=.0046,m=yellow)
# Vertical coax input for the signal source and compensated probe calibration hook.
lathe('BNC contact shield',(-.039,.031,.0228),[(.0065,0),(.0057,.002),(.0046,.003),(.0046,.012),(.0037,.012),(.0037,.006)],metal)
cyl('BNC PTFE',(-.039,.031,.029),.00365,.0018,cream);cyl('BNC center',(-.039,.031,.0303),.0011,.001,gold)
for dx in [-.0047,.0047]:cyl('Bayonet stud',(-.039+dx,.031,.032),.00095,.0015,metal,'X')
lab('BNC IN',-.039,.048);pin('port.BNC_IN',-.039,.031,.034)
tp('CAL',.002,.025)
k.C=c5
for x in [-.064,.064]:
    for yy,idx in [(.040,5),(-.001,7)]:axial(x,yy,idx+(x>0))
for x in [-.019,.019]:cap(x,.026,'C'+('1' if x<0 else '2'),True)
for side in [-1,1]:
    for j in range(3):
        x=side*(.044+j*.013);yp=-.025-j*.005
        wire('Differential trace',[(side*.047,.002,.02267),(x,.002-(j*.004),.02267),(x,yp,.02267),(side*(.035+j*.021),yp-.008,.02267),(side*(.035+j*.021),-.054,.02267)],.00052,track,False)
k.C=c8
for x,y,i in [(-.016,.028,3),(-.016,-.055,4),(-.060,-.076,5)]:axial(x,y,i)
for x in [-.118,-.080]:tp('TP'+('1' if x<-.1 else '2'),x,-.011)
cap(.072,.027,'C2',True)
for j,(code,zh) in enumerate(modes):
    k.C=mods[j]
    # Solder pads and feedback topology printed on replaceable insert.
    linepts=[(-.037,-.01),(-.026,-.01),(-.022,-.006),(.02,-.006),(.026,-.012),(.035,-.012)]
    wire('card.feedback.path',[(x,y,.00219) for x,y in linepts],.00037,track,False)
    dip(.028,.004,'U',.00215)
    if j in [2,3,4]:
        for xx in [-.031,-.018]:
            box('SMD capacitor' if j==4 else 'SMD resistance',(xx,.001,.003),(.006,.003,.0017),cer if j==4 else black,.0003)
k.C=c9
jack('NET IN',-.025,.032,yellow);jack('NET OUT',.026,.032,teal);cap(.127,-.024,'C3',True)
for i in range(3):axial(-.111+i*.032,.044,3+i)
for j in range(2):
    xx=-.105+j*.038
    for idx in range(3):
        y=-.019-idx*.020;xx0=xx-.012-idx*.003
        wire('Amplifier trace',[(xx+(idx-1)*.0025,.004,.02267),(xx0,-.011,.02267),(xx0,y+.005,.02267),(xx,y,.02267)],.00050,track,False)

