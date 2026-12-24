"""python3 render.py saida.png lado amostras pose [pose...]: desenha a mão com a palma para quem olha. Cada pose vira saida-POSE.png"""
import bpy, sys, os, math, numpy as np
from mathutils import Matrix, Vector
A = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, A); import poses
OUT, L, SPP, QUAIS = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), sys.argv[4:]
bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.gltf(filepath=A+'/mao-direita.glb'); S = bpy.context.scene
arm = bpy.data.objects['Armature']; me = [o for o in bpy.data.objects if o.type == 'MESH' and len(o.data.vertices) > 500][0]
for o in list(bpy.data.objects):
    if o not in (arm, me): bpy.data.objects.remove(o)
H = {b.name: np.array(b.head_local)*100 for b in arm.data.bones}; R0 = {b.name: b.matrix_local.copy() for b in arm.data.bones}
lin = lambda h: [(v/12.92 if v <= .04045 else ((v+.055)/1.055)**2.4) for v in (int(h[i:i+2], 16)/255 for i in (1, 3, 5))]+[1]
def pele(cor):
    m = bpy.data.materials.new('p'); m.use_nodes = True; i = m.node_tree.nodes['Principled BSDF'].inputs; i['Base Color'].default_value = lin(cor); i['Roughness'].default_value = .5; i['Subsurface Weight'].default_value = .18; i['Subsurface Radius'].default_value = (.012, .005, .003); return m
me.data.materials.clear(); me.data.materials.append(pele(os.environ.get('PELE', '#c98d64')))
for p in me.data.polygons: p.use_smooth = True
w = me.modifiers.new('w', 'WELD'); w.merge_threshold = .00001; s = me.modifiers.new('s', 'SUBSURF'); s.levels = s.render_levels = 2
def aplicar(p, ruido=0, rng=None):
    M = poses.pose(H, p, ruido, rng)
    for b in arm.pose.bones:
        m = Matrix(M.get(b.name, np.eye(4)).tolist()); m.translation *= .01; b.matrix = m@R0[b.name]
    bpy.context.view_layer.update()
cen = Vector((.03, -.008, -.022)); c = bpy.data.cameras.new('c'); cam = bpy.data.objects.new('c', c); S.collection.objects.link(cam); S.camera = cam; c.lens = 85
def luz(v, tam, e, cor=(1, 1, 1)):
    l = bpy.data.lights.new('l', 'AREA'); l.size = tam; l.energy = e; l.color = cor; o = bpy.data.objects.new('l', l); S.collection.objects.link(o); o.location = cen+Vector(v); o.rotation_euler = (-Vector(v)).to_track_quat('-Z', 'Y').to_euler()
luz((-.5, .45, -.55), .35, 7); luz((-.6, -.6, .1), .5, 2.2, (1, .93, .87)); luz((.5, .1, -.5), .3, 5, (.85, .97, 1))
wd = bpy.data.worlds.new('w'); S.world = wd; wd.use_nodes = True; wd.node_tree.nodes['Background'].inputs[0].default_value = (.93, .97, 1, 1); wd.node_tree.nodes['Background'].inputs[1].default_value = .5
S.render.engine = 'CYCLES'; S.cycles.samples = SPP; S.cycles.use_denoising = True; S.render.film_transparent = True; S.view_settings.view_transform = 'Standard'; S.render.resolution_x = S.render.resolution_y = L; S.render.image_settings.file_format = 'PNG'; S.render.image_settings.color_mode = 'RGBA'
def camera(giro=0, sobe=0, rola=0, dist=.95):
    "olha a palma (que aponta para -x) com os dedos (-z) para cima"
    a, b = math.radians(giro), math.radians(sobe); d = Vector((-math.cos(a)*math.cos(b), math.sin(a)*math.cos(b), -math.sin(b))); cam.location = cen+d*dist; z = d; y = Vector((0, 0, -1)); x = y.cross(z).normalized(); y = z.cross(x); cam.matrix_world = Matrix.Translation(cam.location)@Matrix((x, y, z)).transposed().to_4x4()@Matrix.Rotation(math.radians(rola), 4, 'Z')
if __name__ == '__main__':
    for q in QUAIS:
        p = poses.POSES[q]; aplicar(p); camera(p.get('g', 0)+8, 6, p.get('r', 0)); S.render.filepath = os.path.abspath(OUT.replace('.png', f'-{q}.png')); bpy.ops.render.render(write_still=True)
