"""python3 treinar.py epocas  ->  pesos.json (int8), ou pesos-letras.json com JOGO=c. Le TRAB/dados/tr*.npz"""
import jax,jax.numpy as jnp,optax,numpy as np,glob,sys,json,base64,time,os
EP=int(sys.argv[1]);CES=os.environ.get('JOGO')=='c';D=os.environ['TRAB']+('/dados-c/' if CES else '/dados/');C1,C2,C3,DN=(16,32,56,96) if CES else (16,32,48,64);NC=28 if CES else 12
L=[np.load(f) for f in sorted(glob.glob(D+'tr[1-9].npz'))];X=np.concatenate([d['x'] for d in L]);Y=np.concatenate([d['y'] for d in L]).astype(np.int32);V=np.load(D+'tr99.npz');XV,YV=V['x'],V['y']
rng=np.random.default_rng(0);print(len(Y),np.bincount(Y),flush=True);prep=lambda x:(x.astype(np.float32)-128)/32
def init(k):
    ks=jax.random.split(k,5);he=lambda k,s,f:jax.random.normal(k,s)*np.sqrt(2/f)
    return [he(ks[0],(C1,3,3,3),27),jnp.zeros(C1),he(ks[1],(C2,C1,3,3),9*C1),jnp.zeros(C2),he(ks[2],(C3,C2,3,3),9*C2),jnp.zeros(C3),he(ks[3],(DN,C3*25),C3*25),jnp.zeros(DN),he(ks[4],(NC,DN),DN)*.5,jnp.zeros(NC)]
def cp(x,W,b):
    x=jax.lax.conv_general_dilated(x,W,(1,1),'SAME',dimension_numbers=('NCHW','OIHW','NCHW'))+b[None,:,None,None];return jax.lax.reduce_window(jax.nn.relu(x),-jnp.inf,jax.lax.max,(1,1,2,2),(1,1,2,2),'VALID')
def net(P,x,k=None):
    x=cp(cp(cp(x,P[0],P[1]),P[2],P[3]),P[4],P[5]).reshape(len(x),-1)
    if k is not None:x=x*jax.random.bernoulli(k,.8,x.shape)/.8
    return jax.nn.relu(x@P[6].T+P[7])@P[8].T+P[9]
def aug(x):
    x=prep(x);n=len(x);s=rng.integers(-2,3,(n,2));o=x.copy()
    for a in range(-2,3):
        for b in range(-2,3):
            m=(s[:,0]==a)&(s[:,1]==b)
            if a or b:o[m]=np.roll(x[m],(a,b),(2,3))
    o=o[np.arange(n)[:,None],np.argsort(rng.random((n,3)),1)] # troca os canais: a cor nao pode importar
    return o*rng.uniform(.8,1.2,(n,1,1,1)).astype(np.float32)*np.where(rng.random(n)<.06,-1,1).astype(np.float32)[:,None,None,None]
loss=lambda P,x,y,k:optax.softmax_cross_entropy(net(P,x,k),optax.smooth_labels(jax.nn.one_hot(y,NC),.03)).mean()
P=init(jax.random.PRNGKey(1));BS=256;st=len(Y)//BS;opt=optax.adamw(optax.cosine_onecycle_schedule(EP*st,3e-3,.15),weight_decay=2e-3);S=opt.init(P)
@jax.jit
def passo(P,S,x,y,k):
    l,g=jax.value_and_grad(loss)(P,x,y,k);u,S=opt.update(g,S,P);return optax.apply_updates(P,u),S,l
f=jax.jit(net);key=jax.random.PRNGKey(3);pv=lambda P:np.array(f(P,prep(XV))).argmax(1)
for e in range(EP):
    t=time.time();p=rng.permutation(len(Y));l=0
    for i in range(st):j=p[i*BS:(i+1)*BS];key,k=jax.random.split(key);P,S,a=passo(P,S,aug(X[j]),Y[j],k);l+=float(a)
    print(e,round(l/st,4),'val',round(float((pv(P)==YV).mean()),4),round(time.time()-t,1),flush=True)
b=b'';ls=[];Q=[]
for a in P:
    a=np.array(a);s=float(np.abs(a).max()/127) or 1e-6;q=np.clip(np.round(a/s),-127,127).astype(np.int8);b+=q.tobytes();ls.append([list(a.shape),float(f'{s:.6g}')]);Q.append(jnp.array(q*ls[-1][1],jnp.float32))
json.dump({'l':ls,'b':base64.b64encode(b).decode()},open('pesos-letras.json' if CES else 'pesos.json','w'));pr=pv(Q);M=np.zeros((NC,NC),int);np.add.at(M,(YV,pr),1);print('int8',(pr==YV).mean(),len(b));N='ABCDEFGHIJKLMNOPQRSTUVWXYZ_x' if CES else '0123456789_x';print('confusoes',sorted([(int(M[i,j]),N[i]+'->'+N[j]) for i in range(NC) for j in range(NC) if i!=j and M[i,j]],reverse=True)[:14])
