# Two racked probes terminate in the actual CH1 / CH2 sockets of the scope.
# Reuse the plated BNC ends, selector and ground jaw of the loose lead master.
k.C=main
scope_ob=next(o for o in main.objects if o.instance_collection==libs['INS_SCOPE'])
bpy.context.view_layer.update()
rackpos=Vector((-.034,-.902,.794))
for i,suffix in enumerate(['CH1','CH2']):
    co=libs['LEAD_SCOPE_'+suffix]
    hand=next(o for o in co.objects if o.name.endswith('.end.A'));end=next(o for o in co.objects if o.name.endswith('.end.B'))
    ground=next(o for o in co.objects if o.name.endswith('.end.ground'))
    def transplant(source,target,angle,name):
        new=group(name,False)
        # Parent-local axes: the unposed end is built along +X.
        cp=source.copy();new.objects.link(cp);cp.parent=None;cp.matrix_parent_inverse=Matrix.Identity(4);cp.matrix_basis=Matrix.Identity(4)
        mapping={source:cp}
        def childtree(parent):
            for child in parent.children:
                childcopy=child.copy();new.objects.link(childcopy);childcopy.parent=mapping[parent];mapping[child]=childcopy
                childtree(child)
        childtree(source);k.C=main
        return k.inst(name+' fitted',new,target,angle)
    anchor=sorted([o for o in libs['INS_SCOPE'].objects if o.name.startswith('anchor.BNC centre contact')],key=lambda o:o.name)[i]
    socket=scope_ob.matrix_world @ anchor.location
    # Original panel yaw is -13 degrees, with six degrees of inward assembly rotation.
    angle=83;forward=Vector((math.cos(angle*R),math.sin(angle*R),0))
    tail=socket-forward*.0346
    transplant(end,tail,angle,'PLUG_INSTALLED_'+suffix)
    row=i*.023-.023
    h=rackpos+Vector((-.057,row,.034))
    transplant(hand,h,0,'PROBE_PARKED_'+suffix)
    cablemat=next((m for m in bpy.data.materials if 'elastomer' in m.name.lower()),black)
    u=i*.022
    wire('Coaxial cable · '+suffix,[tail,tail-forward*.021+Vector((0,0,-.003)),(tail.x+.024,tail.y-.050-u,.798),(tail.x+.110,tail.y-.075-u,.796),(-.218,-.892-u,.796),(-.151,-.914-u,.797),(h.x-.022,h.y,.813),h],.0021,cablemat)
    # The separate short earth clip rests on the rack base beside its needle.
    g=rackpos+Vector((.022,row-.009,.015));transplant(ground,g,0,'GROUND_PARKED_'+suffix)
    tipground=h+Vector((.089,0,0))
    wire('Reference pigtail · '+suffix,[tipground,(tipground.x+.006,tipground.y-.007,.821),(tipground.x-.001,tipground.y-.012,.811),(g.x-.018,g.y,.807),g],.00094,black)
# Create one selectable Blender Scene for each actual course; room and instruments are shared datablocks.
S.name='02 · 单级共射放大电路'
S['active_course']='02'
S['course_switch']='Use the Blender Scene selector to switch the whole lesson, board, printed task and notes.'
for num,co in cs.items():
    co.hide_render=False;co.hide_viewport=False
    if num!='02':S.collection.children.unlink(co)
for num,title in [('01','常用电子仪器的使用'),('05','差分放大电路'),('08','运算放大电路的线性应用'),('09','RC正弦波振荡电路')]:
    other=bpy.data.scenes.new(num+' · '+title)
    for c in S.collection.children:
        if c!=cs['02']:other.collection.children.link(c)
    other.collection.children.link(cs[num])
    other.world=S.world;other.camera=seat;other.unit_settings.system='METRIC';other.render.engine='CYCLES';other.cycles.samples=S.cycles.samples;other.cycles.use_denoising=True
    other.cycles.device='CPU';other.render.resolution_x=1480;other.render.resolution_y=920;other.render.resolution_percentage=100
    other.view_settings.view_transform=S.view_settings.view_transform;other.view_settings.look=S.view_settings.look;other.view_settings.exposure=S.view_settings.exposure;other['active_course']=num

