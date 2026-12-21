from model import *
import model
def label_mat(key,path,alpha=False):
 m=material(key,'efefdf',.47);nt=m.node_tree
 tex=nt.nodes.new('ShaderNodeTexImage');tex.image=bpy.data.images.load(str(path));tex.image.pack()
 bs=nt.nodes.get('Principled BSDF');nt.links.new(tex.outputs['Color'],bs.inputs['Base Color'])
 if alpha:nt.links.new(tex.outputs['Alpha'],bs.inputs['Alpha'])
 model.mats[key]=m
 return m
def mapped(o,w,h,angle=0):
 mesh=o.data;uv=mesh.uv_layers.new(name='Print coordinates')
 for loop in mesh.loops:
  v=mesh.vertices[loop.vertex_index].co
  uv.data[loop.index].uv=(v.x*1000/w+.5,v.y*1000/h+.5)
def at(p,x,y,z=0):return ((x-p.w/2)*.001,(p.h/2-y)*.001,(Z0+z)*.001)
def lamp(c,n,pos,power,size,color,target=(0,0,.012)):
 a=bpy.data.lights.new(n,'AREA');a.energy=power;a.shape='DISK';a.size=size;a.color=color
 o=bpy.data.objects.new(n,a);c.objects.link(o);o.location=pos;o.rotation_euler=(Vector(target)-o.location).to_track_quat('-Z','Y').to_euler()
def create(p):
 bpy.ops.wm.read_factory_settings(use_empty=True);palette();sc=bpy.context.scene
 sc.unit_settings.system='METRIC';sc.unit_settings.length_unit='MILLIMETERS'
 mech=coll('01 · 面板、机框与紧固件');parts=coll('02 · 插装元件与仪器端口');tags=coll('03 · 接触点与活动件轴心');studio=coll('04 · 审看相机与灯光')
 root=empty('BOARD_'+p.id,mech,(0,0,0));root['experiment']=p.title;root['reference']=p.source;root['dimensions_mm']=[p.w,p.h]
 root['construction']='按教材电气功能重建；板面尺寸、分区与通用封装为模型设计。'
 if p.id=='09':root['substitutions']='教材表9-4为20kΩ，报告表9-4与教材器材清单为100kΩ；板上预留可插拔并联插座与两组备件。'
 bezel=Mesh();bezel.box(0,0,2.7,p.w+2.2,p.h+2.2,8.1,'housing',4.85,.75)
 bezel.box(0,0,10.8,p.w+.4,p.h+.4,2.2,'ABS',4.15,.4)
 bezel.box(0,0,12.9,p.w+1,p.h+1,1.02,'tin',4.5,.20)
 bezel.box(0,0,14.0,p.w,p.h,1.98,'FR4',4,.18)
 bezel.object('绝缘机座 · 铝包边与层压板芯',mech,parent=root)
 label_mat('silkscreen',D/('front_'+p.id+'.png'))
 face=Mesh();face.box(0,0,15.95,p.w-.1,p.h-.1,.082,'silkscreen',3.95,.022)
 panel=face.object('元件面 · 丝印与阻焊层',mech,parent=root);mapped(panel,p.w,p.h)
 # Corner fasteners, washers and feet. The cross recess is polygonal, with actual depth.
 for x in (-p.w/2+4.15,p.w/2-4.15):
  for y in (-p.h/2+4.15,p.h/2-4.15):
   m=Mesh();m.spin(0,0,[(0,3.5),(.45,4.1),(2.65,4.4),(3.2,4.25)],'rubber')
   m.spin(0,0,[(16.035,2.65),(16.22,2.65)],'tin')
   m.spin(0,0,[(16.19,2.1),(16.53,2.26),(16.91,1.94),(17.00,1.71)],'tin')
   path=[(-.27,-1.33),(.27,-1.33),(.27,-.28),(1.33,-.28),(1.33,.28),(.27,.28),(.27,1.33),(-.27,1.33),(-.27,.28),(-1.33,.28),(-1.33,-.28),(-.27,-.28)]
   # Raised sloping head surface around the recessed cross.
   paths=[[(a,b,17.006) for a,b in path],[(a*1.22,b*1.22,17.20) for a,b in path]]
   m.shell(paths,'gray',False)
   for j in range(len(path)):
    k=(j+1)%len(path);u=Vector(path[j]).normalized()*1.76;v=Vector(path[k]).normalized()*1.76
    m.piece([paths[1][j],(u.x,u.y,17.06),(v.x,v.y,17.06),paths[1][k]],[(0,1,2,3)],'tin')
   m.object('面板螺钉与防滑脚',mech,(x*.001,y*.001,0),root)
 # Individually editable components; each object carries the exact textbook circuit terminals.
 if any(q['kind']=='dip' for q in p.parts):label_mat('marking',D/'dip-mark.png',True)
 netpoints={}
 for q in p.parts:
  m=Mesh();pins=m.component(q)
  o=m.object(q['ref']+' · '+(q['label'] or fmt(q['value']) or q['kind']),parts,at(p,q['x'],q['y']),root)
  o['ref']=q['ref'];o['component_type']=q['kind'];o['value']=str(q['value'])
  o['terminals']=' | '.join(q['nets'])
  if q['kind']=='dip':
   chip=Mesh();chip.piece([(-2.6,-1.1,5.64),(2.6,-1.1,5.64),(2.6,1.1,5.64),(-2.6,1.1,5.64)],[(0,1,2,3)],'marking')
   ink=chip.object('封装顶面丝印 · µA741',parts,parent=o);mapped(ink,5.2,2.2)
  if q['kind'] in ('jack','jack2','bnc','loop','pair','knob','trim','toggle','slide'):
   if q['kind']=='pair':locations=[(-3.81,0,1.24),(3.81,0,1.24)]
   else:locations=[(0,0,{'jack':3.72,'jack2':2.16,'bnc':8.5,'loop':3.75,'knob':9.3,'trim':6.1,'toggle':4,'slide':3}.get(q['kind'],0))]
   for j,(xx,yy,zz) in enumerate(locations):
    name=('接点' if q['kind'] in ('jack','jack2','bnc','loop','pair') else '控制轴')+'.'+q['ref']+('.'+str(j+1) if len(locations)>1 else '')
    mark=empty(name,tags,(xx*.001,yy*.001,zz*.001),o);mark['node']=q['nets'][min(j,len(q['nets'])-1)] if q['nets'] else ''
    if q['kind']=='bnc':mark['shield_node']=q['nets'][1]
  for j,(dx,dy) in enumerate(pins):
   node=q['nets'][min(j,len(q['nets'])-1)] if q['nets'] else ''
   if node and node!='NC':netpoints.setdefault(node,[]).append((q['x']+dx,q['y']-dy))
 # Fine mask-covered local tracks only inside the component fields, following actual electrical nodes.
 # The long inter-section buses run within the base. Faint top tracks stay below all component metalwork.
 tr=Mesh();via=Mesh()
 for node,points in netpoints.items():
  for x,y,w,h,_,_,green in p.regions:
   if not green:continue
   local=[pt for pt in points if x+4<pt[0]<x+w-3 and y+10<pt[1]<y+h-2]
   if len(local)<2:continue
   visited=[local.pop(0)]
   while local:
    _,ia,ib=min((math.dist(a,b),i,j) for i,a in enumerate(visited) for j,b in enumerate(local))
    a=visited[ia];b=local.pop(ib);visited.append(b)
    # Only fan out into internal layers; a plated via terminates each visible trace.
    for i,(start,end) in enumerate(((a,b),(b,a))):
     dx=end[0]-start[0];dy=end[1]-start[1];dist=math.hypot(dx,dy)
     if dist<4:continue
     sign=lambda t:1 if t>=0 else -1
     run=min(2.5,dist*.19);knee=(start[0]+sign(dx)*run,start[1]);tip=(knee[0]+sign(dx)*1.25,knee[1]+sign(dy)*1.25)
     def wp(t):return (t[0]-p.w/2,p.h/2-t[1],Z0+.051)
     tr.rod([wp(start),wp(knee),wp(tip)],.155,'mask',6)
     vx,vy,vz=wp(tip)
     via.spin(vx,vy,[(vz,.40),(vz+.035,.40)],'brass',12)
     via.spin(vx,vy,[(vz+.035,.20),(vz+.050,.20)],'recess',10)
 if tr.f:tr.object('阻焊覆盖的扇出走线',mech,parent=root)
 if via.f:via.object('镀铜过孔与孔壁',mech,parent=root)
 # Render setup stays outside the exported physical board.
 mat=material('摄影台面','465452',.79);model.mats['studio']=mat
 st=Mesh();st.box(0,0,-7.5,2200,1800,7.45,'studio',2,1)
 floor=st.object('审看台面',studio)
 world=bpy.data.worlds.new('摄影棚');world.use_nodes=True;world.node_tree.nodes.get('Background').inputs[0].default_value=(.55,.59,.61,1);world.node_tree.nodes.get('Background').inputs[1].default_value=.32;sc.world=world
 lamp(studio,'左前柔光',(-.20,-.14,.38),6,.30,(1,.935,.84))
 lamp(studio,'右上条形柔光',(.17,.16,.31),4.1,.22,(.84,.93,1))
 lamp(studio,'前沿反光',(.21,-.30,.13),1.9,.21,(1,.97,.91))
 cam=bpy.data.cameras.new('产品审看');camera=bpy.data.objects.new('产品审看',cam);studio.objects.link(camera)
 camera.location=(.028,-.305,.469);aim=Vector((0,0,.012));camera.rotation_euler=(aim-camera.location).to_track_quat('-Z','Y').to_euler()
 cam.type='ORTHO';cam.ortho_scale=.339;cam.clip_start=.001;sc.camera=camera
 sc.render.engine='CYCLES';sc.cycles.samples=20;sc.cycles.use_denoising=True
 try:
  pref=bpy.context.preferences.addons['cycles'].preferences;pref.compute_device_type='OPTIX';pref.get_devices()
  gpu=False
  for dev in pref.devices:dev.use=dev.type=='OPTIX';gpu=gpu or dev.use
  if gpu:sc.cycles.device='GPU'
 except Exception:pass
 sc.render.resolution_x=1700;sc.render.resolution_y=1100;sc.render.resolution_percentage=100
 sc.render.image_settings.file_format='PNG';sc.view_settings.view_transform='AgX'
 for area in bpy.context.screen.areas:
  if area.type=='VIEW_3D':
   sp=area.spaces.active;sp.region_3d.view_rotation=camera.rotation_euler.to_quaternion();sp.region_3d.view_distance=.36;sp.region_3d.view_location=aim;sp.clip_start=.0001
   sp.shading.color_type='TEXTURE';sp.overlay.show_overlays=False
 bpy.context.preferences.filepaths.save_version=0
 bpy.ops.object.select_all(action='DESELECT')
 for col in (mech,parts,tags):
  for o in col.objects:o.select_set(True)
 bpy.context.view_layer.objects.active=root
 stem=p.id+'_'+p.title
 bpy.ops.export_scene.gltf(filepath=str(OUT/'GLB'/(stem+'.glb')),export_format='GLB',use_selection=True,export_extras=True,export_texcoords=True,export_cameras=False,export_lights=False,export_yup=True)
 bpy.ops.object.select_all(action='DESELECT')
 sc.render.filepath='//../预览/'+stem+'.png'
 bpy.ops.wm.save_as_mainfile(filepath=str(OUT/'Blender'/(stem+'.blend')),compress=True)
 bpy.ops.render.render(write_still=True)
 print('DELIVERED',p.id,len(p.parts),len(netpoints),flush=True)
if __name__=='__main__':
 ids=sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else []
 for p in panels:
  if not ids or p.id in ids:create(p)

