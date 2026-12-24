"""python3 treinar_maos.py pasta  ->  pesos-maos.json. Lê pontos-*.json (as sementes 90 em diante são só para teste)"""
import jax, jax.numpy as jnp, optax, numpy as np, glob, json, base64, sys, os
N = [*'ABCDEFGILMNOPQRSUVWY', 'outra']; DE = {'T': 'F', '2': 'V', '3': 'W', '1': None, '4': 'outra', '5': 'outra'}
def ler(teste):
    X, Y = [], []
    for a in sorted(glob.glob(sys.argv[1]+'/pontos-*.json')):
        if (int(a.split('-')[-1][:-5]) >= 90) != teste: continue
        for l in json.load(open(a)):
            q = DE.get(l['q'], l['q'])
            if not l.get('r') or q is None: continue
            p = np.array(l['r']['w']); p = p-p[0]; p /= np.linalg.norm(p[9]); p[:, 0] *= -1 if l['r']['m'] == 'Left' else 1; X.append(p); Y.append(N.index(q))
    return np.array(X, np.float32), np.array(Y)
X, Y = ler(False); XV, YV = ler(True); print(len(Y), len(YV)); rng = np.random.default_rng(0)
def giro(n, s):
    a = rng.normal(0, 1, (n, 3))*np.radians(s); c, e = np.cos(a), np.sin(a); o = np.zeros((n, 3, 3)); R = [np.tile(np.eye(3), (n, 1, 1)) for _ in range(3)]
    for k, (i, j) in enumerate(((1, 2), (0, 2), (0, 1))): R[k][:, i, i] = R[k][:, j, j] = c[:, k]; R[k][:, i, j] = -e[:, k]; R[k][:, j, i] = e[:, k]
    return R[0]@R[1]@R[2]
def aug(x): x = np.einsum('nij,nkj->nki', giro(len(x), [9, 11, 7]), x); return (x+rng.normal(0, 1, x.shape)*rng.uniform(.01, .09, (len(x), 1, 1))).astype(np.float32).reshape(len(x), 63)
F = [63, 72, 48, len(N)]; k = jax.random.split(jax.random.PRNGKey(0), 3); P = []
for i in range(3): P += [jax.random.normal(k[i], (F[i], F[i+1]))*np.sqrt(2/F[i]), jnp.zeros(F[i+1])]
def net(P, x):
    for i in range(3): x = x@P[2*i]+P[2*i+1]; x = jax.nn.relu(x) if i < 2 else x
    return x
C = np.bincount(Y, minlength=len(N)); W = jnp.array((C.mean()/np.maximum(C, 1))**.5, jnp.float32); EP, BS = 260, 128; st = len(Y)//BS; opt = optax.adamw(optax.cosine_onecycle_schedule(EP*st, 4e-3), weight_decay=1e-2); S = opt.init(P)
@jax.jit
def passo(P, S, x, y):
    f = lambda P: (optax.softmax_cross_entropy(net(P, x), optax.smooth_labels(jax.nn.one_hot(y, len(N)), .05))*W[y]).mean(); l, g = jax.value_and_grad(f)(P); u, S = opt.update(g, S, P); return optax.apply_updates(P, u), S, l
for e in range(EP):
    p = rng.permutation(len(Y))
    for i in range(st): j = p[i*BS:(i+1)*BS]; P, S, l = passo(P, S, aug(X[j]), Y[j])
b = b''; ls = []; Q = []
for a in P: a = np.array(a); s = float(np.abs(a).max()/127) or 1e-6; q = np.round(a/s).astype(np.int8); b += q.tobytes(); ls.append([list(a.shape), float(f'{s:.6g}')]); Q.append(jnp.array(q*ls[-1][1], jnp.float32))
json.dump({'nomes': N, 'l': ls, 'b': base64.b64encode(b).decode()}, open(os.path.dirname(os.path.abspath(__file__))+'/pesos-maos.json', 'w')); r = np.array(net(Q, XV.reshape(len(XV), 63))); pr = r.argmax(1); m = YV != len(N)-1
print('teste', (pr == YV).mean().round(3), 'só letras', (pr == YV)[m].mean().round(3)); M = {}
for a, c in zip(YV, pr):
    if a != c: M[N[a]+'->'+N[c]] = M.get(N[a]+'->'+N[c], 0)+1
print(sorted(M.items(), key=lambda v: -v[1])[:20])
