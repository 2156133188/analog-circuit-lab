import bpy,sys
from pathlib import Path
D=Path(__file__).resolve().parent;s=bpy.context.scene
args=sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else []
draft='draft' in args
s.cycles.device='CPU';s.cycles.samples=5 if draft else 18;s.cycles.use_denoising=True;s.render.resolution_percentage=100
renders=[('V03 · 入口全景','01_入口与实验室'),('V03 · 学生入座','02_学生入座'),('V03 · 台面测量位','03_台面近景'),('V03 · 封面母图','00_封面母图'),('V03 · 信号源下排接口','06_信号源下排接口'),('V03 · 交报告','07_报告台')]
for cam,name in renders:
    if draft and not name.startswith(('01','02')):continue
    s.render.resolution_x,s.render.resolution_y=(920,600) if draft else (1440,920)
    s.camera=bpy.data.objects[cam];s.render.filepath=str(D/((name+'_校样' if draft else name)+'.png'));bpy.ops.render.render(write_still=True)

for course in bpy.data.scenes:
    num=course.get('active_course')
    if num not in ['01','02','05','08','09']:continue
    bpy.context.window.scene=course
    lesson=next(c for c in course.collection.children if c.name.startswith('COURSE '))
    refs={o.instance_collection.name for o in lesson.objects if o.instance_collection}
    assert {'BOARD_'+num,'CHALK_'+num,'DOC_Record'+num}<=refs,(num,refs)
    assert ('DOC_Clipboard02' if num=='02' else 'DOC_Task'+num) in refs
    course.render.resolution_x=1080;course.render.resolution_y=740;course.render.resolution_percentage=100
    course.camera=bpy.data.objects['V03 · 实验选择样片'];course.cycles.samples=12;course.cycles.device='CPU';course.cycles.use_denoising=True
    course.render.filepath=str(D/('选课_'+num+'.png'))
    bpy.ops.render.render(write_still=True,scene=course.name)
