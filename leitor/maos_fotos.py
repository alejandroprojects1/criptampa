"""python3 maos_fotos.py pasta semente quantas-por-pose: mãos em 3D com posições, câmeras, peles e fundos variados. Escreve jpg e lista-<semente>.json"""
import sys, os, json, math, random
P, SEM, N = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]); A = os.path.dirname(os.path.abspath(__file__)); os.makedirs(P, exist_ok=True); sys.argv = ['r', P+'/x.png', '256', '10']; sys.path.insert(0, A+'/../imagens/maos')
import render as R, poses, numpy as np, bpy
from PIL import Image, ImageFilter
rng = np.random.default_rng(SEM); r = random.Random(SEM); PELES = ['#f0c8a8', '#dca27c', '#c98d64', '#a86b45', '#7d4a2e', '#4f2e1e']; mats = [R.pele(c) for c in PELES]; L = []; bpy.context.preferences.system.memory_cache_limit = 512
R.S.cycles.samples = 10; tmp = f'{P}/tmp{SEM}.png'; R.S.render.filepath = os.path.abspath(tmp)
def outra():
    d = tuple((r.choice([r.uniform(0, 12), r.uniform(20, 60), r.uniform(75, 88)]), r.uniform(0, 100), r.uniform(0, 60), r.uniform(-8, 8)) for _ in range(4)); return dict(d=d, t=(r.choice(['ip', 'mi', 'ri', 'mr']), r.uniform(-1, 5), r.uniform(-2, 2), r.uniform(.8, 3)))
for k in range(N):
    for q in [*poses.POSES, 'outra']:
        p = outra() if q == 'outra' else poses.POSES[q]; R.aplicar(p, r.uniform(.4, 1.3), rng); R.me.data.materials[0] = r.choice(mats)
        cost = q in 'MNPQ' and r.random() < .75; R.camera(p.get('g', 0)*r.uniform(.6, 1.2)+r.gauss(0, 15)+(180 if cost else 0), r.gauss(4, 11), (-1 if cost else 1)*p.get('r', 0)+r.gauss(0, 10), r.uniform(.8, 1.25))
        bpy.ops.render.render(write_still=True); im = Image.open(tmp).convert('RGBA')
        W = Image.fromarray(np.uint8(np.clip(np.array([r.randint(20, 235) for _ in range(3)])+rng.normal(0, 40, (6, 6, 3)), 0, 255))).resize((480, 360), Image.BICUBIC).filter(ImageFilter.GaussianBlur(3)); z = r.uniform(.95, 1.35); im = im.resize((int(256*z),)*2, Image.LANCZOS); W.paste(im, (r.randint(0, 480-im.width), r.randint(-10, 370-im.height)), im)
        esq = r.random() < .5; W = W.transpose(Image.FLIP_LEFT_RIGHT) if esq else W; W = W.point(lambda v, g=r.uniform(.75, 1.2): min(255, int(v*g))).filter(ImageFilter.GaussianBlur(r.uniform(0, .9))); n = f'{SEM}-{k}-{q}.jpg'; W.save(f'{P}/{n}', quality=85); L.append(dict(a=n, q=q, esq=esq))
    json.dump(L, open(f'{P}/lista-{SEM}.json', 'w'))
