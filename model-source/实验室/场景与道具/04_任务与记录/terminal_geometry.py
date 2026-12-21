"""Metric, forward-facing desktop report station for the laboratory prop library."""

import math
import bpy
from mathutils import Vector


def build_terminal(api):
    box, mesh, tube = (api[k] for k in ("box", "mesh", "tube"))
    material, quad, empty = (api[k] for k in ("material", "quad", "empty"))
    plastic = material("Terminal | graphite PC-ABS", "#343E43", .40)
    black = material("Terminal | aperture and rubber", "#1A2227", .57)
    trim = material("Terminal | anodised aluminium", "#909B9D", .33, .67)
    base_metal = material("Terminal | powder coat", "#617076", .44, .28)
    letters = material("Terminal | warm white key print", "#E1E6DB", .58)
    keymat = material("Terminal | alpha keycaps", "#414B4C", .47)
    modmat = material("Terminal | modifiers", "#697675", .48)
    green = material("Terminal | enter key", "#2F6968", .44)
    amber = material("Terminal | escape key", "#B2613E", .47)
    led = material("Terminal | soft green indicator", "#83DBAB", .3)
    cable = material("Terminal | cable TPE", "#262F30", .57)
    shell = box("terminal.monitor.rear.shell", (0, .087, .246), (.426,.041,.244), plastic,.009)
    group = shell.users_collection[0]

    def label(name, body, location, height, ink=letters, rotation=(0,0,0), parent=None):
        data = bpy.data.curves.new(name + ".type", "FONT")
        data.body, data.size = body, height
        data.align_x, data.align_y = "CENTER", "CENTER"
        data.resolution_u = 4
        obj = bpy.data.objects.new(name, data)
        group.objects.link(obj)
        obj.parent = parent
        obj.location = location
        obj.rotation_euler = rotation
        obj.data.materials.append(ink)
        return obj

    def rounded_rect(width, depth, radius):
        coords = []
        for corner, (sx, sy) in enumerate(((1,1),(-1,1),(-1,-1),(1,-1))):
            for i in range(5):
                a = math.pi * (.5 * corner + .125 * i)
                coords.append((sx*(width/2 - radius) + radius*math.cos(a),
                               sy*(depth/2 - radius) + radius*math.sin(a)))
        return coords

    def moulding(name, rings, surface):
        verts = [p for ring in rings for p in ring]
        n, layers = len(rings[0]), len(rings)
        faces = [list(reversed(range(n)))]
        for j in range(layers-1):
            for k in range(n):
                q = (k+1)%n
                faces.append((j*n+k,j*n+q,(j+1)*n+q,(j+1)*n+k))
        faces.append(list(range((layers-1)*n, layers*n)))
        obj = mesh(name, verts, faces, surface)
        for face in list(obj.data.polygons)[1:-1]:
            face.use_smooth = True
        return obj

    def desk_profiles(name, x, y, sizes, surface):
        rings = [[(a,b,z) for a,b in rounded_rect(w,d,r)] for z,w,d,r in sizes]
        obj = moulding(name, rings, surface)
        obj.location = (x,y,0)
        return obj

    # Slightly protruding front frame, a dark glass border and the flat replaceable LCD.
    box("terminal.monitor.front.seam", (0,.0702,.246), (.424,.009,.242), black,.0042)
    box("terminal.monitor.front.bezel", (0,.0678,.246), (.422,.007,.240), plastic,.0034)
    box("terminal.monitor.glass.border", (0,.06635,.250), (.389,.0045,.222), black,.0021)
    x0, h, z0 = .1904,.1071,.25
    lcd = quad("screen.main", [(-x0,.0639,z0-h),(x0,.0639,z0-h),
                               (x0,.0639,z0+h),(-x0,.0639,z0+h)], api["printmat"]("terminal"))
    lcd["active_width_m"] = .3808
    lcd["active_height_m"] = .2142
    lcd["front_axis"] = "-Y"
    empty("terminal.anchor.focus", (0,.0639,.25))
    label("terminal.chin.print", "REPORT  TERMINAL", (-.145,.06425,.1338), .0031,
          letters,(math.pi/2,0,0))
    box("terminal.status.lightpipe", (.187,.06405,.1338), (.0052,.0008,.0015), led,.00035)
    box("terminal.underside.power", (.178,.078,.12325), (.01,.006,.0025), black,.001)

    # AIO compute enclosure on the rear. Both peripheral plugs physically meet the rear ports.
    box("terminal.compute.rear", (0,.112,.235), (.306,.031,.165), plastic,.012)
    box("terminal.compute.port.inset", (.096,.1267,.192), (.085,.003,.040), black,.001)
    for number, x in enumerate((.078,.105), 1):
        box("terminal.io.usb.surround." + str(number), (x,.1288,.193), (.015,.003,.008),trim,.0007)
        box("terminal.io.usb.plug." + str(number), (x,.136,.193), (.013,.014,.007),cable,.0016)
        box("terminal.io.usb.relief." + str(number), (x,.145,.193), (.006,.007,.005),black,.001)
        label("terminal.io.usb.legend." + str(number), "USB " + str(number),
              (x,.1284,.204),.0028,letters,(math.pi/2,0,math.pi))
    for x in (-.127,-.121,-.115,-.109,-.103,-.097,-.091,-.085,-.079,-.073):
        box("terminal.compute.vent", (x,.12745,.245), (.0023,.0013,.033), black,.00055)
    for x in (-.13,.13):
        for z in (.169,.297):
            box("terminal.rear.captive.fastener", (x,.1274,z), (.0044,.0014,.0044),base_metal,.00066)
            box("terminal.rear.screw.drive", (x,.12818,z), (.0026,.0004,.00065),black,.00016)

    # Stand parts have a raised metal upper shell and a continuous contact rim on the tabletop.
    desk_profiles("terminal.base.elastomer",0,.071,
                 [(0,.181,.119,.013),(.004,.183,.120,.013)],black)
    desk_profiles("terminal.base.formed.plate",0,.071,
                 [(.003,.185,.122,.014),(.006,.189,.124,.014),(.011,.183,.117,.012)],base_metal)
    box("terminal.stand.pivot.collar", (0,.101,.014), (.076,.045,.010), black,.004)
    box("terminal.stand.column", (0,.102,.100), (.054,.034,.177), trim,.009)
    box("terminal.stand.adjustment.track", (0,.120,.104), (.025,.0035,.120), base_metal,.0016)
    box("terminal.stand.hinge", (0,.122,.186), (.077,.030,.036), base_metal,.009)

    def curved_route(name, knots, thickness):
        points = [Vector(p) for p in knots]
        path = []
        for i in range(len(points)-1):
            p0,p1,p2,p3 = points[max(0,i-1)],points[i],points[i+1],points[min(len(points)-1,i+2)]
            for j in range(6):
                t = j/6
                p = .5*((2*p1)+(-p0+p2)*t+(2*p0-5*p1+4*p2-p3)*t*t+(-p0+3*p1-3*p2+p3)*t*t*t)
                path.append((p.x,p.y,max(thickness,p.z)))
        path.append(tuple(points[-1]))
        return tube(name,path,thickness,cable)

    # 60% ANSI, 15 key units wide. Sculpted caps and their legends can be edited independently.
    kx,ky,pitch = -.061,-.108,.0183
    desk_profiles("terminal.keyboard.lower",kx,ky,
                 [(0,.285,.103,.007),(.003,.287,.104,.008),(.010,.287,.104,.008)],black)
    desk_profiles("terminal.keyboard.upper",kx,ky,
                 [(.007,.287,.104,.008),(.011,.287,.104,.008),(.014,.283,.100,.007)],base_metal)
    desk_profiles("terminal.keyboard.switch.plate",kx,ky,
                 [(.013,.278,.094,.004),(.0144,.278,.094,.004)],plastic)
    rows = [
        [("Esc",1),*[(c,1) for c in "1234567890-="],("Back",2)],
        [("Tab",1.5),*[(c,1) for c in "QWERTYUIOP[]"],(chr(92),1.5)],
        [("Caps",1.75),*[(c,1) for c in "ASDFGHJKL;'"],("Enter",2.25)],
        [("Shift",2.25),*[(c,1) for c in "ZXCVBNM,./"],("Shift",2.75)],
        [("Ctrl",1.25),("Sys",1.25),("Alt",1.25),("",6.25),("Alt",1.25),("Fn",1.25),("Menu",1.25),("Ctrl",1.25)]
    ]
    for row, entries in enumerate(rows):
        assert sum(width for _,width in entries) == 15
        pos = kx-7.5*pitch
        for col,(key,units) in enumerate(entries):
            width = units*pitch-.0013
            x,y = pos+.5*units*pitch,ky+(2-row)*pitch
            face_mat = green if key=="Enter" else amber if key=="Esc" else modmat if units>1.05 else keymat
            name = "terminal.key.%d.%02d" % (row,col)
            cap = desk_profiles(name,x,y,
                [(0,width,.0169,.0019),(.0007,width,.0169,.0019),(.0058,width-.0028,.0141,.0018),
                 (.0064,width-.0035,.01345,.00165)], face_mat)
            cap.location.z = .0145
            cap["legend"] = key if key else "Space"
            if key:
                label(name + ".legend", key, (0,0,.00649), .0047 if len(key)==1 else .0032,
                      parent=cap)
            pos += pitch*units
    box("terminal.keyboard.strain.relief",(-.112,-.053,.007),(.008,.012,.007),cable,.0027)

    # Mouse shell uses section curves with varying width and crown. The right and left palm
    # mouldings share an accurately profiled joint running through the scroll-wheel position.
    mx,my=.151,-.110
    profiles = [(-.048,.005,.011),(-.046,.015,.018),(-.04,.024,.027),
                (-.028,.028,.033),(-.015,.0295,.036),(.001,.0295,.034),
                (.016,.028,.029),(.03,.026,.022),(.041,.023,.016),
                (.046,.013,.0135),(.047,.006,.013)]
    base_ring = [(mx+w,my+y,.003) for y,w,ht in profiles]
    base_ring += [(mx-w,my+y,.003) for y,w,ht in reversed(profiles)]
    # CCW from lower right to upper right in XY, then back along the left.
    moulding("terminal.mouse.grip", [
        [(mx+(x-mx)*.96, my+(y-my)*.96, .0002) for x,y,_ in base_ring],
        base_ring, [(x,y,.008) for x,y,_ in base_ring]], black)
    for side, sign in (("left",-1),("right",1)):
        verts,faces=[],[]
        divisions=8
        for y,w,ht in profiles:
            for i in range(divisions+1):
                t=i/divisions
                a=math.pi/2*t
                xx=.00055+(w-.00055)*math.sin(a)
                verts.append((mx+sign*xx,my+y,.0078+(ht-.0078)*math.cos(a)))
        for j in range(len(profiles)-1):
            for i in range(divisions):
                a=j*(divisions+1)+i
                face=[a,a+1,a+divisions+2,a+divisions+1]
                faces.append(face if sign==1 else face[::-1])
        # underside/end strips and the longitudinal centre-seam wall make each half solid.
        outer_idx=[j*(divisions+1)+divisions for j in range(len(profiles))]
        inner_idx=[j*(divisions+1) for j in range(len(profiles))]
        base_idx=[]
        for j,(y,w,ht) in enumerate(profiles):
            base_idx.append(len(verts))
            verts.append((mx+sign*.00055,my+y,.0078))
        for j in range(len(profiles)-1):
            quad_indices=[inner_idx[j],inner_idx[j+1],base_idx[j+1],base_idx[j]]
            bottom=[base_idx[j],base_idx[j+1],outer_idx[j+1],outer_idx[j]]
            faces.extend([quad_indices,bottom] if sign==1 else [quad_indices[::-1],bottom[::-1]])
        first=list(range(divisions+1))+[base_idx[0]]
        last=[(len(profiles)-1)*(divisions+1)+k for k in range(divisions+1)]+[base_idx[-1]]
        faces.extend([first[::-1],last] if sign==1 else [first,last[::-1]])
        body=mesh("terminal.mouse."+side+".shell",verts,faces,plastic)
        for f in list(body.data.polygons)[:(len(profiles)-1)*divisions]:
            f.use_smooth=True
    wheel_verts, wheel_faces=[],[]
    wy,wz=my+.021,.0254
    for dx in (-.00325,.00325):
        for i in range(48):
            angle=2*math.pi*i/48
            radius=.008-(i%2)*.00028
            wheel_verts.append((mx+dx,wy+radius*math.cos(angle),wz+radius*math.sin(angle)))
    wheel_faces=[list(reversed(range(48))),list(range(48,96))]
    for i in range(48):
        nxt=(i+1)%48
        wheel_faces.append([i,nxt,nxt+48,i+48])
    mesh("terminal.mouse.scroll.encoder", wheel_verts, wheel_faces, black)
    box("terminal.mouse.strain.relief", (mx,my+.048,.009), (.007,.012,.005), cable,.0019)

    curved_route("terminal.cable.keyboard", [
        (-.112,-.053,.007),(-.112,-.044,.005),(-.113,-.022,.0021),(-.122,.037,.0021),
        (-.108,.111,.0021),(-.069,.148,.0021),(.014,.155,.0021),(.062,.156,.015),
        (.078,.151,.074),(.078,.153,.160),(.078,.153,.184),(.078,.148,.193)],.00175)
    curved_route("terminal.cable.mouse", [
        (mx,my+.048,.009),(.151,-.049,.005),(.148,-.024,.002),(.153,.019,.002),
        (.171,.067,.002),(.183,.110,.002),(.167,.146,.002),(.135,.154,.008),
        (.107,.156,.036),(.105,.153,.131),(.105,.153,.178),(.105,.148,.193)],.00152)
