"""Mão direita articulada. Cada dedo: (base, meio, ponta, abrir) em graus; dobrar é positivo, abrir é positivo para o lado do polegar.
O polegar vai até um alvo (ponto na mão) por ajuste numérico. Letras do alfabeto manual da Libras; H, J, K, X e Z têm movimento e só entram como desenho parado."""
import numpy as np, math
D = ('index-finger', 'middle-finger', 'ring-finger', 'pinky-finger')
RETO, FECHA = (2, 4, 2, 0), (84, 100, 62, 0)
def f(i=RETO, m=RETO, a=RETO, n=RETO): return (i, m, a, n)
# alvo do polegar: (junta de referência, deslocamento em cm: para o polegar, para a ponta dos dedos, para fora da palma)
LETRAS = {
 'A': dict(d=f(FECHA, FECHA, FECHA, FECHA), t=('ip', 1.75, 1.2, .1)),                          # punho, polegar ao lado do indicador, para cima
 'B': dict(d=f((2, 4, 2, -2), RETO, (2, 4, 2, 2), (2, 4, 2, 5)), t=('mr', 0, -1.2, 2.0)),        # quatro dedos juntos, polegar cruzado na palma
 'C': dict(d=f((32, 48, 28, 0), (32, 48, 28, 0), (32, 48, 28, 1), (32, 48, 28, 3)), t=('ip', 1.0, 0.2, 7.2), g=-55),
 'D': dict(d=f(RETO, (52, 66, 32, 0), (56, 68, 34, 0), (60, 68, 34, 0)), t=('mt', .3, -.4, .9)),  # indicador em pé, os outros fazem um círculo com o polegar
 'E': dict(d=f((38, 104, 58, 0), (38, 104, 58, 0), (38, 104, 58, 0), (38, 104, 58, 2)), t=('mr', .6, -.6, 2.4)),
 'F': dict(d=f((58, 38, 14, 0), (4, 6, 4, 2), (2, 4, 2, -3), (2, 4, 2, -8)), t=('id', 1.3, .1, .6)),  # indicador inclinado, polegar por fora dele
 'G': dict(d=f(RETO, FECHA, FECHA, FECHA), t=('ip', 1.5, 1.7, .6)),                             # indicador em pé e polegar encostado
 'I': dict(d=f(FECHA, FECHA, FECHA, RETO), t=('mi', .2, .2, 1.5)),
 'L': dict(d=f(RETO, FECHA, FECHA, FECHA), t=('ip', 7.4, -1.6, .4)),
 'M': dict(d=f((8, 6, 4, 2), (8, 6, 4, 0), (8, 6, 4, -2), FECHA), t=('pi', .8, -1, 1.6), g=0, r=180),  # três dedos para baixo
 'N': dict(d=f((8, 6, 4, 0), (8, 6, 4, 0), FECHA, FECHA), t=('ri', .4, -.2, 1.5), r=180),
 'O': dict(d=f((52, 56, 28, 0), (52, 56, 28, 0), (54, 56, 28, 1), (56, 54, 28, 3)), t=('it', .3, -.2, .8), g=-55),
 'P': dict(d=f((8, 6, 4, 0), (62, 10, 6, 0), FECHA, FECHA), t=('mi', .5, -.4, .7), r=110),
 'Q': dict(d=f((8, 6, 4, 0), FECHA, FECHA, FECHA), t=('ip', 1.6, 1.7, .9), r=180),
 'R': dict(d=f((6, 6, 4, -15), (0, 4, 2, 13), FECHA, FECHA), t=('ri', .6, .2, 1.4)),
 'S': dict(d=f(FECHA, FECHA, FECHA, FECHA), t=('mi', .3, -.2, 1.6)),                           # punho, polegar cruzado na frente
 'T': dict(d=f((58, 38, 14, 0), (4, 6, 4, 2), (2, 4, 2, -3), (2, 4, 2, -8)), t=('id', -.9, -.6, 1.1)),  # como o F, com o polegar por dentro
 'U': dict(d=f((2, 4, 2, -3), (2, 4, 2, 2), FECHA, FECHA), t=('ri', .6, .2, 1.4)),
 'V': dict(d=f((2, 4, 2, 12), (2, 4, 2, -9), FECHA, FECHA), t=('ri', .6, .2, 1.4)),
 'W': dict(d=f((2, 4, 2, 13), RETO, (2, 4, 2, -12), FECHA), t=('pi', .8, .2, 1.4)),
 'Y': dict(d=f(FECHA, FECHA, FECHA, (2, 4, 2, -14)), t=('ip', 7.4, -1.2, .2)),
}
NUMEROS = { '1': dict(d=f(RETO, FECHA, FECHA, FECHA), t=('mi', .3, -.2, 1.6)), '2': dict(d=f((2, 4, 2, 10), (2, 4, 2, -8), FECHA, FECHA), t=('ri', .6, .2, 1.4)), '3': dict(d=f((2, 4, 2, 12), RETO, (2, 4, 2, -11), FECHA), t=('pi', .8, .2, 1.4)),
 '4': dict(d=f((2, 4, 2, 11), (2, 4, 2, 3), (2, 4, 2, -5), (2, 4, 2, -13)), t=('mr', 0, -1.2, 2.0)), '5': dict(d=f((2, 4, 2, 13), (2, 4, 2, 4), (2, 4, 2, -6), (2, 4, 2, -16)), t=('ip', 6.8, 0, .6)) }
POSES = {**LETRAS, **NUMEROS}
SEG = ('metacarpal', 'phalanx-proximal', 'phalanx-intermediate', 'phalanx-distal', 'tip'); ST = ('metacarpal', 'phalanx-proximal', 'phalanx-distal', 'tip')
def rot(e, g):
    e = np.asarray(e, float); e = e/np.linalg.norm(e); a = math.radians(g); K = np.array([[0, -e[2], e[1]], [e[2], 0, -e[0]], [-e[1], e[0], 0]]); return np.eye(3)+math.sin(a)*K+(1-math.cos(a))*K@K
def T(R, c): M = np.eye(4); M[:3, :3] = R; M[:3, 3] = np.asarray(c)-R@np.asarray(c); return M  # gira em volta do ponto c
ap = lambda M, p: M[:3, :3]@p+M[:3, 3]
def pose(H, p, ruido=0, rng=None):
    """H: {osso: posição da junta em cm}. Devolve {osso: matriz 4x4 a aplicar no espaço da mão}"""
    n = np.array([-1., 0, 0]); out = {'wrist': np.eye(4)}; J = {}; q = (lambda s: rng.normal(0, s*ruido)) if ruido else (lambda s: 0)
    for k, (d, (a, b, c, ab)) in enumerate(zip(D, p['d'])):
        P = [H[f'{d}-{s}'] for s in SEG]; v = P[4]-P[1]; v /= np.linalg.norm(v); lado = np.cross(n, v); lado /= np.linalg.norm(lado); nn = np.cross(v, lado)
        eixo = lado if np.dot(rot(lado, 20)@v, n) > 0 else -lado; ab2 = ab+q(2.5)
        ea = nn if np.dot(rot(nn, 10)@v, [0, 1, 0]) > np.dot(v, [0, 1, 0]) else -nn
        M1 = T(rot(ea, ab2)@rot(eixo, a+q(5)-4), P[1]); M2 = M1@T(rot(eixo, b+q(7)-3), P[2]); M3 = M2@T(rot(eixo, c+q(6)+1), P[3])
        for s, M in zip(SEG, (np.eye(4), M1, M2, M3, M3)): out[f'{d}-{s}'] = M; J[f'{d}-{s}'] = ap(M, H[f'{d}-{s}'])
    # referências para o polegar: 1a letra o dedo (i, m, r, p); 2a: p base do dedo, i meio, d ponta, t a pontinha; mr e afins são a palma
    nome = dict(i=D[0], m=D[1], r=D[2], p=D[3]); a, x, y, z = p['t']; j = dict(p=SEG[1], i=SEG[2], d=SEG[3], t=SEG[4]); ref = (H[D[1]+'-'+SEG[1]]+H[D[2]+'-'+SEG[1]])/2 if a == 'mr' else J[f'{nome[a[0]]}-{j[a[1]]}']
    alvo = ref+np.array([-z, x, -y])+(rng.normal(0, .25*ruido, 3) if ruido else 0); B = [H['thumb-'+s] for s in ST]
    def pol(u):
        e2 = np.array([0, 0, 1.]); e1 = np.array([1., 0, 0]); v = B[3]-B[1]; v /= np.linalg.norm(v); fl = np.cross(v, n); fl /= np.linalg.norm(fl); fl = fl if (rot(fl, 20)@v)[1] < v[1] else -fl
        M0 = T(rot(e2, u[0])@rot(e1, u[1])@rot(v, u[4]), B[0]); M1 = M0@T(rot(fl, u[2]), B[1]); return M0, M1, M1@T(rot(fl, u[3]), B[2])
    def custo(u):
        M = pol(u); e = np.linalg.norm(ap(M[2], B[3])-alvo)**2; lim = ((-50, 50), (-45, 45), (-12, 60), (-15, 78), (-45, 45)); return e+.0006*np.dot(np.array(u)*[1, 1, .7, .7, .8], u)+sum(max(0, l-w, w-h)**2 for w, (l, h) in zip(u, lim))*.05
    best = None
    for u0 in ((0, 0, 10, 10, 0), (30, 20, 30, 30, 0), (-30, -20, 10, 10, 0), (30, -20, 30, 30, 0), (-30, 20, 30, 30, 0)):
        u = np.array(u0, float); s = 12.; c = custo(u)
        while s > .3:
            ok = False
            for i in range(5):
                for g in (s, -s):
                    w = u.copy(); w[i] += g; k = custo(w)
                    if k < c: u, c, ok = w, k, True
            if not ok: s /= 2
        if best is None or c < best[0]: best = (c, u)
    M = pol(best[1])
    for s, m in zip(ST, (M[0], M[1], M[2], M[2])): out['thumb-'+s] = m
    return out
