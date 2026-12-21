"""Correct the four legacy instrument collections in the open assembly, in memory."""
def _correct_legacy_instruments():
    import bpy
    from mathutils import Matrix, Vector

    def placement(obj):
        # Asset collections may only appear through instances in the current scene.
        if obj.parent is None:
            return obj.matrix_basis.copy()
        return placement(obj.parent) @ obj.matrix_parent_inverse @ obj.matrix_basis

    def scales(matrix):
        return Vector([matrix.to_3x3().col[i].length for i in range(3)])

    def inverse_scale(xyz):
        return Matrix.Diagonal(Vector((1 / xyz.x, 1 / xyz.y, 1 / xyz.z, 1)))

    def local_bounds(obj):
        points = [p.co for p in obj.data.vertices]
        low = Vector([min(p[i] for p in points) for i in range(3)])
        high = Vector([max(p[i] for p in points) for i in range(3)])
        return low, high

    def seat_mesh(part, owner, at, size, turn):
        low, high = local_bounds(part)
        center = (low + high) * .5
        mesh_scale = Vector([size[i] / (high[i] - low[i]) for i in range(3)])
        part.parent = owner
        part.matrix_parent_inverse = inverse_scale(scales(placement(owner)))
        part.matrix_basis = (Matrix.Translation(at) @ turn @ Matrix.Diagonal(mesh_scale.to_4d())
                             @ Matrix.Translation(-center))

    def repair_fittings(collection, chassis, low, high):
        # These companion fittings lost their unapplied location and orientation
        # in the same legacy copy. Offsets reproduce research_room.py in metres.
        def parts(prefix):
            return sorted((o for o in collection.objects if o.name.startswith(prefix)),
                          key=lambda o: o.name)

        strips, screws = parts('Corner elastomer strip'), parts('Service screw')
        if len(strips) != 4 or len(screws) != 4:
            raise ValueError(f'{collection.name}: unexpected side hardware')
        for i, side in enumerate((-1, 1)):
            outer = low.x if side < 0 else high.x
            for j, z in enumerate((high.z - .010, low.z + .0055)):
                seat_mesh(strips[2*i+j], chassis, (outer-side*.002, low.y+.0048, z),
                          (.0085, .016, .0044), Matrix.Identity(4))
            screw_axis = Vector((side, 0, 0)).to_track_quat('Z', 'Y').to_matrix().to_4x4()
            for j, y in enumerate((low.y + .0268, high.y - .020)):
                seat_mesh(screws[2*i+j], chassis, (outer+side*.00045, y, low.z+.0218),
                          (.0046, .0046, .0014), screw_axis)

        knobs, caps = parts('Ribbed adjustment knob'), parts('Dual-shot dial insert')
        if len(knobs) != len(caps):
            raise ValueError(f'{collection.name}: missing dial insert or adjustment knob')
        for knob, cap in zip(knobs, caps):
            lo, hi = local_bounds(knob)
            scale = scales(placement(knob))
            diameter = (hi.x-lo.x)*scale.x*.80
            front = ((lo.x+hi.x)*.5*scale.x, (lo.y+hi.y)*.5*scale.y, hi.z*scale.z+.00015)
            seat_mesh(cap, knob, front, (diameter,diameter,.00055), Matrix.Identity(4))

    def repair_seams(collection):
        chassis, = [o for o in collection.objects if o.name.startswith('Instrument chassis')]
        seams = sorted((o for o in collection.objects if o.name.startswith('Service cover seam')),
                       key=lambda o: o.name)
        if len(seams) != 2:
            raise ValueError(f'{collection.name} has {len(seams)} service seams, expected two')
        scale = scales(placement(chassis))
        # Work in metric coordinates along the housing's own axes.
        corners = [Vector([p.co[i] * scale[i] for i in range(3)]) for p in chassis.data.vertices]
        low = Vector([min(p[i] for p in corners) for i in range(3)])
        high = Vector([max(p[i] for p in corners) for i in range(3)])
        z = low.z + (high.z - low.z) * .60
        repair_fittings(collection, chassis, low, high)
        for side, old in zip((-1, 1), seams):
            if old.type == 'CURVE':
                seam = old
            else:
                if old.type != 'MESH' or old.children:
                    raise ValueError(f'Unexpected service seam structure on {old.name}')
                name = old.name
                old_data = old.data
                memberships = tuple(old.users_collection)
                data = bpy.data.curves.new(name + '.curve', 'CURVE')
                for material in old_data.materials:
                    data.materials.append(material)
                bpy.data.objects.remove(old, do_unlink=True)
                if old_data.users == 0:
                    bpy.data.meshes.remove(old_data)
                seam = bpy.data.objects.new(name, data)
                for membership in memberships:
                    membership.objects.link(seam)
            seam.parent = chassis
            seam.matrix_parent_inverse = Matrix.Identity(4)
            seam.matrix_basis = inverse_scale(scale)
            data = seam.data
            data.dimensions = '3D'
            data.resolution_u = 1
            data.bevel_depth = .00030
            data.bevel_resolution = 2
            data.use_fill_caps = True
            data.splines.clear()
            line = data.splines.new('POLY')
            line.points.add(1)
            # 0.08 mm proud at the centre, so this 0.60 mm bead intersects the sidewall.
            x = (low.x if side < 0 else high.x) + side * .00008
            line.points[0].co = (x, low.y + .0144, z, 1)
            line.points[1].co = (x, high.y - .0124, z, 1)

    def repair_ports(collection, hole_prefix, definitions):
        bores = [o for o in collection.objects if o.type == 'MESH' and o.name.startswith(hole_prefix)]
        labels = [o for o in collection.objects if o.type == 'FONT']
        if len(bores) != len(definitions):
            raise ValueError(f'{collection.name}: expected {len(definitions)} bores, found {len(bores)}')
        points = {o: placement(o).translation for o in bores}
        matches = []
        for node_name, legend in definitions:
            marks = [o for o in labels if o.data.body.strip() == legend]
            if not marks:
                raise ValueError(f'{collection.name}: missing panel legend {legend}')
            distance, _, bore = min(((points[hole] - placement(mark).translation).length, hole.name, hole)
                                    for mark in marks for hole in bores)
            if distance > .018 or bore in [m[1] for m in matches]:
                raise ValueError(f'{collection.name}: ambiguous hole for {legend}')
            matches.append((node_name, bore, legend))
        for node_name, bore, legend in matches:
            # Both legacy cylinder builders put the circular front cap on local +Z.
            # Average the front rim to preserve the bore centre even for an offset mesh origin.
            verts = [v.co for v in bore.data.vertices]
            highest = max(p.z for p in verts)
            rim = [p for p in verts if abs(p.z - highest) < 1e-5]
            if len(rim) < 12:
                raise ValueError(f'{bore.name}: cannot identify front circular rim')
            center = sum(rim, Vector((0, 0, 0))) / len(rim)
            anchor = collection.objects.get(node_name)
            if anchor is None:
                if bpy.data.objects.get(node_name):
                    raise ValueError(f'Anchor name already owned by another collection: {node_name}')
                anchor = bpy.data.objects.new(node_name, None)
                collection.objects.link(anchor)
            if anchor.type != 'EMPTY':
                raise ValueError(f'Expected socket anchor empty: {node_name}')
            anchor.parent = bore
            anchor.matrix_parent_inverse = Matrix.Identity(4)
            anchor.matrix_basis = Matrix.Translation(center) @ inverse_scale(scales(placement(bore)))
            anchor.empty_display_type = 'ARROWS'
            anchor.empty_display_size = .003
            anchor['source_mesh'] = bore.name
            anchor['panel_label'] = legend
            anchor['outward_axis'] = '+Z'
            anchor['insertion_axis'] = '-Z'

    for name in ('INS_SCOPE', 'INS_GENERATOR', 'INS_PSU'):
        repair_seams(bpy.data.collections[name])
    repair_ports(bpy.data.collections['INS_PSU'], 'Dielectric / socket bore', [
        ('anchor.psu.negative', '−'), ('anchor.psu.chassis_ground', 'GND'), ('anchor.psu.positive', '+')])
    repair_ports(bpy.data.collections['INS_DMM'], 'Lead cavity', [
        ('anchor.dmm.a', 'A'), ('anchor.dmm.ma', 'mA'), ('anchor.dmm.com', 'COM'), ('anchor.dmm.v_ohm', 'V Ω')])
    bpy.context.view_layer.update()

_correct_legacy_instruments()
del _correct_legacy_instruments
