# Peças e cenas em 3D: python cena.py <cena> <saida.png> <largura> <altura> <amostras>
# cenas: hero, fechado, aberto, tampa0..tampa9, tampaA..tampaZ, m1 m2 m3 m4, tocha; do jogo das letras: heroc, c1 c2 c3 c4, louros; das mãos: herom, g1 g2 g3 g4, e1..e5 (esquerda com pulseira), d1..d5, sA..sY (Libras)
import bpy, sys, math, os
from mathutils import Vector
CENA, OUT, RW, RH, SPP = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4]), int(sys.argv[5])
bpy.ops.wm.read_factory_settings(use_empty=True)
S = bpy.context.scene; COL = S.collection; rad = math.radians
LIN, LAR, INK, OURO = '#0b7d85', '#ee5f12', '#0c1b20', '#ffc940'
TONS = ['#2f3e46', '#e0332b', '#1f69da', '#12a064', '#f6b40e', '#8450d0', '#f26c13', '#0f9aa3', '#dd4192', '#96613a']

def lin(h):
    h = h.lstrip('#'); c = [int(h[i:i+2], 16)/255 for i in (0, 2, 4)]
    return [(v/12.92 if v <= .04045 else ((v+.055)/1.055)**2.4) for v in c] + [1]
_m = {}
def mat(col, rough=.35, metal=0, coat=0, sss=0, emit=0):
    k = (col, rough, metal, coat, sss, emit)
    if k in _m: return _m[k]
    m = bpy.data.materials.new(col); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']; i = b.inputs
    i['Base Color'].default_value = lin(col); i['Roughness'].default_value = rough; i['Metallic'].default_value = metal; i['Coat Weight'].default_value = coat; i['Coat Roughness'].default_value = .1
    if sss: i['Subsurface Weight'].default_value = sss; i['Subsurface Radius'].default_value = (.12, .1, .08)
    if emit: i['Emission Color'].default_value = lin(col); i['Emission Strength'].default_value = emit
    _m[k] = m; return m
def novo(nome, dado, m, pai=None, loc=(0, 0, 0), rot=(0, 0, 0)):
    o = bpy.data.objects.new(nome, dado); COL.objects.link(o)
    if m: dado.materials.append(m)
    o.parent = pai; o.location = loc; o.rotation_euler = [rad(a) for a in rot]; return o
def malha(V, F, m, pai=None, loc=(0, 0, 0), rot=(0, 0, 0), ang=35):
    me = bpy.data.meshes.new('m'); me.from_pydata(V, [], F); me.update()
    for p in me.polygons: p.use_smooth = True
    me.set_sharp_from_angle(angle=rad(ang)); return novo('m', me, m, pai, loc, rot)
def vazio(loc=(0, 0, 0), rot=(0, 0, 0), esc=1, pai=None):
    e = novo('e', None, None, pai, loc, rot); e.scale = (esc,)*3; return e
def torno(prof, n, m, pai=None, rf=None, ang=40, **k):
    V = [((r-(rf(2*math.pi*j/n, i) if rf else 0))*math.cos(2*math.pi*j/n), (r-(rf(2*math.pi*j/n, i) if rf else 0))*math.sin(2*math.pi*j/n), z) for i, (r, z) in enumerate(prof) for j in range(n)]
    F = [(i*n+j, i*n+(j+1) % n, (i+1)*n+(j+1) % n, (i+1)*n+j) for i in range(len(prof)-1) for j in range(n)] + [tuple(range((len(prof)-1)*n, len(prof)*n)), tuple(range(n))[::-1]]
    return malha(V, F, m, pai, ang=ang, **k)
def placa(w, h, z, r, m, pai=None, loc=(0, 0, 0), rot=(0, 0, 0), bv=.06):
    "caixa de cantos redondos, com a borda chanfrada"
    P = [(sx*(w/2-r)+r*math.cos(a), sy*(h/2-r)+r*math.sin(a)) for sx, sy, a0 in ((1, 1, 0), (-1, 1, 90), (-1, -1, 180), (1, -1, 270)) for a in [rad(a0+90*t/10) for t in range(11)]]
    n = len(P); V = [(x, y, 0) for x, y in P]+[(x, y, z) for x, y in P]; F = [tuple(range(n))[::-1], tuple(range(n, 2*n))]+[(i, (i+1) % n, n+(i+1) % n, n+i) for i in range(n)]
    o = malha(V, F, m, pai, loc, rot, 30); b = o.modifiers.new('b', 'BEVEL'); b.width = bv; b.segments = 4; b.limit_method = 'ANGLE'; b.angle_limit = rad(40); return o
FONTE = bpy.data.fonts.load(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'fredoka700.ttf'))
def texto(t, alt, m, pai=None, loc=(0, 0, 0), rot=(0, 0, 0), ex=.02):
    "texto centrado pela caixa; alt = altura das maiúsculas"
    c = bpy.data.curves.new('t', 'FONT'); c.body = t; c.font = FONTE; c.size = alt/.7; c.extrude = ex; c.bevel_depth = 0 if t in '8B' else min(.012, ex*.4); c.resolution_u = 16; o = novo('t', c, m, pai); bpy.context.view_layer.update()
    b = [Vector(v) for v in o.bound_box]; cx = (min(v.x for v in b)+max(v.x for v in b))/2; cy = (min(v.y for v in b)+max(v.y for v in b))/2; e = vazio(loc, rot, 1, pai); o.parent = e; o.location = (-cx, -cy, 0); return e
def esfera(r, m, pai, loc, esc=(1, 1, 1)):
    n, k = 48, 24; V = [(r*math.sin(math.pi*i/k)*math.cos(2*math.pi*j/n), r*math.sin(math.pi*i/k)*math.sin(2*math.pi*j/n), r*math.cos(math.pi*i/k)) for i in range(k+1) for j in range(n)]
    F = [((i+1)*n+j, (i+1)*n+(j+1) % n, i*n+(j+1) % n, i*n+j) for i in range(k) for j in range(n)]; o = malha(V, F, m, pai, loc, ang=180); o.scale = esc; return o
def tubo(P, r, m, pai=None, loc=(0, 0, 0), rot=(0, 0, 0)):
    c = bpy.data.curves.new('c', 'CURVE'); c.dimensions = '3D'; c.bevel_depth = r; c.bevel_resolution = 10; c.use_fill_caps = True; s = c.splines.new('POLY'); s.points.add(len(P)-1)
    for q, p in zip(s.points, P): q.co = (*p, 1)
    for s in c.splines: s.use_smooth = True
    return novo('c', c, m, pai, loc, rot)

ALT = 1.18
def tampinha(loc, cor, num=None, rot=(0, 0, 0), esc=1, pai=None, adesivo=True, anel=False):
    e = vazio(loc, rot, esc, pai); R, T, H = 1.4, 84, ALT
    prof = [(R*.95, 0), (R*.97, .03), (R*.97, .15), (R*.935, .18), (R*.935, .21), (R, .25), (R, .3), (R, H-.2), (R*.992, H-.11), (R*.967, H-.045), (R*.935, H-.012), (R*.9, H), (R*.875, H-.005), (R*.86, H-.03), (R*.845, H-.036), (.02, H-.036)]
    K = {5: .9, 6: 1, 7: 1, 8: .8, 9: .35, 10: .05}
    def rf(a, i):
        t = .5+.5*math.cos(a*T); return .045*t*t*(3-2*t)*K.get(i, 0)
    torno(prof, 672, mat(cor, .28, 0, .3, .05), e, rf, 50)
    if adesivo: torno([(1.13, 0), (1.13, .012), (1.12, .018)], 96, mat('#fbfbf9', .55), e, loc=(0, 0, H-.036))
    if num is not None: numero(num, e, H-.02)
    return e
def numero(n, e, z, m=None):
    m = m or mat(INK, .45); texto(str(n), 1.24, m, e, (0, .13, z), ex=.012); placa(1.1, .18, .018, .08, m, e, (0, -.8, z), bv=.004)

def mascote(loc, rot=(0, 0, 0), esc=1, aberto=False, cor=LIN, olhar=(0, 0)):
    "tampinha de pé que é um cadeado: arco de metal, olhos e a boca é o buraco da chave. Frente para -y, base em z=0"
    e = vazio(loc, rot, esc); c = vazio((0, .55, 1.4), (90, 0, 0), 1, e); tampinha((0, 0, 0), cor, None, pai=c, adesivo=False); f = ALT-.03
    torno([(1.15, 0), (1.15, .02), (1.13, .03)], 96, mat('#fdfdfb', .4, 0, .2), c, loc=(0, 0, f-.01)); f += .015
    for s in (-1, 1):
        x = s*.41; torno([(.34, 0), (.34, .03), (.31, .06), (.25, .075)], 64, mat(INK, .16, 0, .6), c, loc=(x, .26, f)).scale = (1, 1.16, 1)
        torno([(.115, 0), (.115, .012)], 48, mat('#ffffff', .3, emit=.4), c, loc=(x+.11+olhar[0], .41+olhar[1], f+.077)); torno([(.055, 0), (.055, .01)], 32, mat('#ffffff', .3, emit=.4), c, loc=(x-.1+olhar[0], .12+olhar[1], f+.077))
        torno([(.15, 0), (.15, .008)], 48, mat('#ff9d7a', .6), c, loc=(s*.83, -.13, f+.005)).scale = (1.15, .72, 1)
    k = mat(LAR, .35, 0, .3)
    if aberto: # sorriso de quem abriu
        P = [(.33*math.cos(a), .3*math.sin(a)) for a in [rad(180+180*t/24) for t in range(25)]]; n = len(P); malha([(x, y, 0) for x, y in P]+[(x, y, .04) for x, y in P], [tuple(range(n))[::-1], tuple(range(n, 2*n))]+[(i, (i+1) % n, n+(i+1) % n, n+i) for i in range(n)], k, c, (0, -.26, f))
    else:
        torno([(.155, 0), (.155, .03), (.14, .04)], 48, mat(INK, .3), c, loc=(0, -.34, f)); malha([(x, y, z) for z in (0, .036) for x, y in ((-.07, 0), (.07, 0), (.13, -.38), (-.13, -.38))], [(3, 2, 1, 0), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)], mat(INK, .3), c, (0, -.36, f))
    r, h = .82, .95; P = [(r, 0, -.3), (r, 0, h)]+[(r*math.cos(a), 0, h+r*math.sin(a)) for a in [rad(180*t/40) for t in range(1, 40)]]+[(-r, 0, h), (-r, 0, .62 if aberto else -.3)]
    tubo(P, .2, mat('#d5dbde', .2, 1), e, (0, -.02, 2.3+(.62 if aberto else 0)))
    return e

P = 1.62
def tecla(x, y, t, cor, tinta, z=0, h=.42, pai=None): placa(1.48, 1.48, h, .3, mat(cor, .32, 0, .25), pai, (x, y, z), bv=.09); texto(t, .72, mat(tinta, .4), pai, (x, y, z+h), ex=.012)
def tabuleiro(pai, n=6, marca=(0, 1), linhas='123456', cols='123456', L='ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'):
    w = (n+1)*P+.55; placa(w, w, .5, .75, mat('#0a2a33', .3, 0, .4), pai, (0, 0, 0), bv=.14); o = -n*P/2
    for i in range(n):
        tecla(o+(i+1)*P, -o, cols[i], LAR, '#ffffff', .42, .42 if i != marca[1] else .62, pai); tecla(o, -o-(i+1)*P, linhas[i], LIN, '#ffffff', .42, .42 if i != marca[0] else .62, pai)
        for j in range(n):
            q = (i, j) == marca; t = i == marca[0] and j < marca[1]; u = j == marca[1] and i < marca[0]
            tecla(o+(j+1)*P, -o-(i+1)*P, L[i*n+j], OURO if q else '#cdeaec' if i == marca[0] else '#ffdcc8' if j == marca[1] else '#fafaf7', INK, .42, .95 if q else .42, pai)
def chave(loc, rot, esc=1, cor=OURO):
    e = vazio(loc, rot, esc); m = mat(cor, .22, .55, .5); tubo([(.95*math.cos(a), .95*math.sin(a), 0) for a in [rad(9*t) for t in range(41)]], .27, m, e); tubo([(.9, 0, 0), (4, 0, 0)], .25, m, e)
    for x, h in ((3.05, .85), (3.75, 1.1)): placa(.42, h, .46, .1, m, e, (x, -h/2, -.23), bv=.05)
    return e
def lupa(loc, rot, esc=1):
    e = vazio(loc, rot, esc); tubo([(1.55*math.cos(a), 1.55*math.sin(a), 0) for a in [rad(6*t) for t in range(61)]], .23, mat(LAR, .25, 0, .5), e); tubo([(1.75, 0, 0), (2.25, 0, 0)], .17, mat('#d5dbde', .2, 1), e); tubo([(2.2, 0, 0), (4.3, 0, 0)], .32, mat(INK, .3, 0, .4), e)
    g = mat('#dff6ff', .3); g.node_tree.nodes['Principled BSDF'].inputs['Alpha'].default_value = .1; torno([(1.45, -.05), (1.45, .05)], 96, g, e); return e
def tocha(loc, rot=(0, 0, 0), esc=1):
    e = vazio(loc, rot, esc); torno([(.2, 0), (.24, .1), (.4, 3.2), (.4, 3.3)], 64, mat('#a86a3a', .55), e); torno([(.42, 3.1), (.66, 3.3), (.7, 3.75), (.6, 3.85), (.5, 3.8)], 64, mat(INK, .3, 0, .4), e)
    for r, h, c, k, y in ((.78, 2.5, '#ff5a14', .9, 0), (.52, 1.65, '#ffb01f', 1.5, -.36), (.27, .95, '#fff0b0', 2.6, -.66)):
        F = [(r*(math.sin(math.pi*(t/20)**.62)**.85 if t < 20 else 0)+.004, 3.7+h*t/20) for t in range(21)]; o = torno(F, 64, mat(c, .4, emit=k), e, ang=180, loc=(0, y, 0)); o.scale = (1, .72, 1)
        for v in o.data.vertices: q = max(0, v.co.z-3.7)/h; v.co.x += .22*r*math.sin(q*5)*q
    return e

def roda(loc, rot=(0, 0, 0), esc=1, k=3, marca=3, centro=True):
    "roda de Cesar: fora a letra secreta, dentro a original, girada na chave k. marca: casa com o par dourado, que fica na frente"
    e = vazio(loc, rot, esc); L = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'; pr = lambda R, h: [(R-.12, 0), (R, .12), (R, h-.12), (R-.04, h-.04), (R-.12, h), (.02, h)]
    torno(pr(6.3, .5), 208, mat('#0a2a33', .3, 0, .4), e); torno([(6.05, .5), (6.05, .62), (5.99, .66), (.02, .66)], 208, mat(LIN, .3, 0, .3), e); torno(pr(4.55, .5), 208, mat('#ffe3d2', .35, 0, .25), e, loc=(0, 0, .6)); torno(pr(3.05, .3), 208, mat('#fdfdfb', .4, 0, .2), e, loc=(0, 0, 1))
    for i, x in enumerate(L):
        a = (i-marca)*2*math.pi/26; g = math.degrees(a); d = L[(i-k) % 26]; on = i == marca; p = lambda q, z: (q*math.sin(a), -q*math.cos(a), z)
        if on: placa(1.12, 1.2, .42, .24, mat(OURO, .3, 0, .3), e, p(5.3, .62), (0, 0, g), .07); placa(.98, 1.12, .42, .24, mat(OURO, .3, 0, .3), e, p(3.82, 1.06), (0, 0, g), .07)
        texto(x, .74, mat(INK if on else '#ffffff', .4), e, p(5.3, 1.04 if on else .67), (0, 0, g), .014); texto(d, .64, mat(INK, .4), e, p(3.82, 1.49 if on else 1.11), (0, 0, g), .014)
    if centro: tampinha((0, 0, 1.28), LAR, k, (0, 0, -rot[2]), 1.12, e)
    return e
def louros(loc, rot=(0, 0, 0), esc=1):
    "coroa de louros dourada, aberta em cima"
    e = vazio(loc, rot, esc); m = mat('#f2b52c', .24, .6, .4); R = 2.5
    for s in (-1, 1):
        A = [rad(-90+s*(6+148*t/40)) for t in range(41)]; tubo([(R*math.cos(a), R*math.sin(a), .1) for a in A], .07, m, e)
        for j in range(13):
            a = rad(-90+s*(12+11.6*j)); t = math.degrees(a)+s*90; h = .74-.018*j
            for q, dz in ((-1, .1), (1, .1)): o = esfera(h, m, e, ((R+q*.36)*math.cos(a), (R+q*.36)*math.sin(a), .16+dz), (1, .36, .16)); o.rotation_euler = (rad(q*14), 0, rad(t-s*q*-27))
    return e

PELE = '#c98d64'
def mao(qual, loc=(0, 0, 0), rot=(0, 0, 0), esc=.5, vira=False, pulseira=False, cor=PELE):
    "mão com a palma para -y e os dedos para cima, pulso em z=0. vira: espelha"
    import numpy as np; from mathutils import Matrix
    A = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, A+'/maos'); import poses
    antes = set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=A+'/maos/mao-direita.glb'); novos = [o for o in bpy.data.objects if o not in antes]
    arm = [o for o in novos if o.type == 'ARMATURE'][0]; me = max((o for o in novos if o.type == 'MESH'), key=lambda o: len(o.data.vertices)); H = {b.name: np.array(b.head_local)*100 for b in arm.data.bones}; R0 = {b.name: b.matrix_local.copy() for b in arm.data.bones}; M = poses.pose(H, poses.POSES[qual])
    for b in arm.pose.bones: m = Matrix(M.get(b.name, np.eye(4)).tolist()); m.translation *= .01; b.matrix = m@R0[b.name]
    q = me.modifiers.new('w', 'WELD'); q.merge_threshold = .00001; q = me.modifiers.new('s', 'SUBSURF'); q.levels = q.render_levels = 2; bpy.context.view_layer.update(); d = bpy.data.meshes.new_from_object(me.evaluated_get(bpy.context.evaluated_depsgraph_get()))
    k = -1 if vira else 1
    for v in d.vertices: x, y, z = (me.matrix_world@v.co)*100; v.co = (k*(y+.9), x-3.9, 6.6-z)
    if vira: d.flip_normals()
    for p in d.polygons: p.use_smooth = True
    for o in novos: bpy.data.objects.remove(o)
    d.materials.clear(); m = mat(cor, .5, 0, 0, .15); e = vazio(loc, rot, esc); novo('mao', d, m, e)
    if pulseira:
        o = torno([(1, -.62), (1.08, -.62), (1.13, -.5), (1.13, .5), (1.08, .62), (1, .62)], 96, mat('#0aa3a0', .3, 0, .4), e, loc=(0, -.1, 1.15)); o.scale = (2.72, 2.12, 1)
    return e

def olho(de, para, lente):
    c = bpy.data.cameras.new('c'); c.lens = lente; o = novo('c', c, None, None, de); o.rotation_euler = (Vector(para)-Vector(de)).to_track_quat('-Z', 'Y').to_euler(); S.camera = o
def luz(loc, para, tam, w, cor='#ffffff'):
    l = bpy.data.lights.new('l', 'AREA'); l.size = tam; l.energy = w; l.color = lin(cor)[:3]; o = novo('l', l, None, None, loc); o.rotation_euler = (Vector(para)-Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
def chao(): malha([(-60, -60, 0), (60, -60, 0), (60, 60, 0), (-60, 60, 0)], [(0, 1, 2, 3)], mat('#ffffff', .9)).is_shadow_catcher = True
def estudio(k=1, e=1):
    "k aumenta tudo para cenas grandes"
    luz((-7*k, -5*k, 11*k), (0, 0, 0), 7*k, 900*k*k*e); luz((9*k, -6*k, 6*k), (0, 0, k), 6*k, 260*k*k*e, '#ffe9d6'); luz((2*k, 9*k, 7*k), (0, 0, k), 5*k, 420*k*k*e, '#d8f3ff')

if CENA == 'hero':
    chao(); t = vazio((-.6, 1.4, 0), (0, 0, 14)); tabuleiro(t); mascote((5.5, -5.4, 0), (0, 0, 17), 1.75, olhar=(-.03, 0))
    tampinha((-5.3, -7.3, 0), '#e0332b', 1, (0, 0, 8), 1.12); tampinha((-1.75, -7.75, 0), '#1f69da', 2, (0, 0, -6), 1.12)
    tampinha((-8.6, -3.7, 0), '#f6b40e', 8, (0, 0, 24)); tampinha((8.9, .2, 0), '#8450d0', 5, (0, 0, -20)); tampinha((8.4, 5.6, 0), '#12a064', 3, (0, 0, 12));
    olho((-3.2, -25, 20.5), (.1, -1.15, .5), 48); estudio(1.7, .62)
elif CENA in ('fechado', 'aberto'):
    chao(); mascote((0, 0, 0), (0, 0, 14), 1, CENA == 'aberto'); olho((-1.2, -14, 4.3), (0, 0, 2.15 if CENA == 'aberto' else 1.95), 75 if CENA == 'aberto' else 80); estudio(1, .8)
elif CENA.startswith('tampa'):
    n = CENA[5:]; tampinha((0, 0, 0), TONS[int(n) if n.isdigit() else (ord(n)-64)*3 % 10], n); olho((0, -3.6, 14), (0, -.12, .6), 128); estudio(1, .8)
elif CENA == 'm1':
    chao(); e = vazio((0, 0, 0), (0, 0, 16)); placa(5.5, 5.5, .5, .75, mat('#0a2a33', .3, 0, .4), e, bv=.14)
    for i, (x, y, l, c, q) in enumerate([(1, 1, '2', LAR, '#ffffff'), (0, 1, '1', LAR, '#ffffff'), (-1, 0, '1', LIN, '#ffffff'), (0, 0, 'A', '#cdeaec', INK), (1, 0, 'B', OURO, INK), (-1, -1, '2', LIN, '#ffffff'), (0, -1, 'G', '#fafaf7', INK), (1, -1, 'H', '#ffdcc8', INK)]): tecla(x*P, y*P, l, c, q, .42, .95 if l == 'B' else .42, e)
    olho((-1.5, -13, 11.5), (0, 0, .4), 74); estudio(1, .75)
elif CENA == 'm2':
    chao(); chave((-1.9, 1.05, .28), (0, 0, -31), 1.1); tampinha((1.6, 1.9, 0), LAR, 7, (0, 0, 14), .95); tampinha((-1.9, -1.8, 0), LIN, 0, (0, 0, -12), .95); olho((-1.5, -13, 11.5), (0, 0, .3), 74); estudio(1, .75)
elif CENA == 'm3':
    chao(); mascote((.1, .5, 0), (0, 0, 16), 1.12, True); tampinha((-2.2, -1.6, 0), '#e0332b', 1, (0, 0, 10), .85); tampinha((.3, -2.4, 0), '#1f69da', 3, (0, 0, -8), .85); olho((-1.5, -13, 8.5), (-.1, -.2, 2.15), 56); estudio(1, .75)
elif CENA == 'm4':
    chao(); tampinha((-.75, .55, 0), '#e0332b', 9, (0, 0, 6), 1.2); lupa((-.7, .45, 2.1), (6, 0, -42), 1.05); tampinha((-2.4, -2.1, 0), '#12a064', 0, (0, 0, -14), .85); tampinha((2.6, 1.9, 0), '#8450d0', 6, (0, 0, 14), .85); olho((-1.5, -13, 11.5), (.3, -.1, .8), 70); estudio(1, .75)
elif CENA == 'tocha':
    chao(); tocha((-1.15, .3, 0), (0, -6, 0)); tocha((1.15, .2, 0), (0, 7, 0), .92); olho((-1, -17, 6), (0, 0, 2.9), 80); estudio(1, .7)
elif CENA == 'heroc':
    chao(); roda((-1.1, .9, 0), (0, 0, -24), 1.13); mascote((5.7, -5.2, 0), (0, 0, 17), 1.75, olhar=(-.03, 0))
    for x, y, c, l, g in ((-5.4, -7.5, '#e0332b', 'S', 8), (-2.1, -8.0, '#1f69da', 'O', -6), (1.2, -7.7, '#12a064', 'L', 5)): tampinha((x, y, 0), c, l, (0, 0, g), 1.12)
    tampinha((-9.1, -3.6, 0), '#f6b40e', 'A', (0, 0, 24)); tampinha((9.1, .6, 0), '#8450d0', 'E', (0, 0, -20)); tampinha((8.2, 6, 0), '#dd4192', 'M', (0, 0, 12)); olho((-3.2, -25, 20.5), (.1, -1.15, .5), 47); estudio(1.7, .62)
elif CENA == 'c1':
    chao(); roda((0, 0, 0), (0, 0, -20), .5); olho((-1.5, -13, 11.5), (0, 0, .3), 88); estudio(1, .75)
elif CENA == 'c2':
    chao(); roda((-.55, .55, 0), (0, 0, -34), .45, 7, 7); chave((-.2, -2.35, .3), (0, 0, 14), .85); olho((-1.5, -13, 11.5), (.15, -.25, .3), 80); estudio(1, .75)
elif CENA == 'c3':
    chao(); e = vazio((0, 0, 0), (0, 0, 14))
    for i, (x, c) in enumerate(zip('YZABC', ['#fafaf7', OURO, '#fafaf7', '#cdeaec', '#ffdcc8'])): a = rad(200-i*55); tecla(1.95*math.cos(a), 1.75*math.sin(a)-.1, x, c, INK, 0, .95 if x == 'Z' else .45, e)
    olho((-1.5, -13, 11.5), (0, -.1, .4), 88); estudio(1, .75)
elif CENA == 'c4':
    chao(); tampinha((-.75, .55, 0), '#1f69da', '?', (0, 0, 6), 1.2, adesivo=True); lupa((-.7, .45, 2.1), (6, 0, -42), 1.05); tampinha((-2.4, -2.1, 0), '#f6b40e', 'M', (0, 0, -14), .85); tampinha((2.6, 1.9, 0), '#dd4192', 'A', (0, 0, 14), .85); olho((-1.5, -13, 11.5), (.3, -.1, .8), 70); estudio(1, .75)
elif CENA == 'louros':
    chao(); louros((0, .2, 0), (0, 0, 0), 1.05); tampinha((0, .2, 0), '#b3202a', 'C', (0, 0, 0), 1.1); olho((-1, -11, 14), (0, 0, .4), 78); estudio(1, .7)
elif CENA[0] in 'eds' and len(CENA) == 2:
    q = CENA[1]; costas = CENA[0] == 's' and q in 'MN'; e = mao(q, (0, 0, 0), (0, 0, {'C': 48, 'O': 48}.get(q, -8) if CENA[0] == 's' else -6 if CENA[0] == 'd' else 6), 1, vira=CENA[0] == 'd' , pulseira=CENA[0] == 'e')
    if costas: e.rotation_euler = (rad(180), 0, 0); e.location = (0, 0, 15.5)
    z = 7.6; olho((0, -60, z+3), (0, 0, z), 112); estudio(5, .8)
elif CENA == 'herom':
    chao(); t = vazio((0, 3.6, 0), (62, 0, 0)); tabuleiro(t, 5, (2, 1), L='ABCDEFGHIKLMNOPQRSTUVWXYZ'); t.location = (0, 2.6, 4.7)
    mao('3', (-6.9, -.6, 0), (0, 0, 10), .5, pulseira=True); mao('2', (6.9, -.6, 0), (0, 0, -10), .5, vira=True); mascote((2.5, -4.6, 0), (0, 0, 10), 1.0); tampinha((-2.2, -5.6, 0), OURO, 'M', (0, 0, -8), 1.05); olho((-2.6, -29, 11.5), (0, -.6, 4.75), 45); estudio(1.8, .66)
elif CENA == 'g1':
    chao(); mao('4', (-1.6, 0, 0), (0, 0, 8), .27, pulseira=True); mao('2', (1.6, 0, 0), (0, 0, -8), .27, vira=True); olho((-1.2, -14, 5), (0, 0, 2.1), 74); estudio(1, .75)
elif CENA == 'g2':
    chao(); mao('L', (-.3, 0, 0), (0, 0, 6), .3); olho((-1.2, -14, 5), (.2, 0, 2.3), 74); estudio(1, .75)
elif CENA == 'g3':
    chao(); mao('3', (-1.5, .3, 0), (0, 0, 8), .26, pulseira=True); chave((-.3, -2, .3), (0, 0, 12), .72); mao('1', (1.7, .3, 0), (0, 0, -8), .26, vira=True); olho((-1.2, -14, 6), (.2, -.2, 1.8), 70); estudio(1, .75)
elif CENA == 'g4':
    chao(); mascote((-1.45, .4, 0), (0, 0, 12), .92, True); mao('V', (1.75, 0, 0), (0, 0, -4), .26); olho((-1.2, -14, 5.5), (.1, 0, 2.5), 70); estudio(1, .75)
w = bpy.data.worlds.new('w'); S.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (.93, .97, 1, 1); w.node_tree.nodes['Background'].inputs[1].default_value = .55
S.render.engine = 'CYCLES'; S.cycles.samples = SPP; S.cycles.use_denoising = True; S.cycles.use_adaptive_sampling = True; S.cycles.max_bounces = 6; S.render.film_transparent = True; S.view_settings.view_transform = 'Standard'
S.render.resolution_x, S.render.resolution_y = RW, RH; S.render.image_settings.file_format = 'PNG'; S.render.image_settings.color_mode = 'RGBA'; S.render.filepath = os.path.abspath(OUT); bpy.ops.render.render(write_still=True)
