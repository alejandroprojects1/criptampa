"""python3 gerar.py semente quantas  ->  TRAB/dados/tr<semente>.npz, ou dados-c com JOGO=c (12 recortes por foto)"""
import sys,os;import cena;from recorte import *;cv2.setNumThreads(1);NC=len(cena.ALFA)+2;D=cena.T+('dados/' if cena.JOGO=='p' else 'dados-c/')
sem,n=int(sys.argv[1]),int(sys.argv[2]);X=[];Y=[];rng=np.random.default_rng(sem);d=[]
for k in range(n):
    im,H,cod,topos,f=cena.foto(sem*1000003+k,duro=rng.uniform(.2,1),teste=sem>=90);im=im.astype(np.float32)
    # as marcas nunca sao achadas com perfeicao
    q=np.float32([[m[0]+5,m[1]+5] for m in cena.MARCAS]);u=cv2.perspectiveTransform(q[None],H)[0]+rng.normal(0,.7,(4,2));T=topo(cv2.getPerspectiveTransform(q,u.astype(np.float32)),im.shape[1],im.shape[0]);Ti=np.linalg.inv(T)
    for i,c in enumerate(cod):
        X.append(recorte(im,T,*cena.LUG[i]));Y.append(NC-2 if c is None else NC-1 if c[0]=='x' else cena.ALFA.index(c))
        if c and c[0]!='x':d.append(np.hypot(*(cv2.perspectiveTransform(np.float32([[topos[i]]]),Ti)[0,0]-cena.LUG[i])))
os.makedirs(D,exist_ok=True);np.savez(D+f'tr{sem}.npz',x=np.stack(X).transpose(0,3,1,2),y=np.array(Y));print(sem,len(Y),'distancia do centro (mm) 50/95/100%',np.percentile(d,[50,95,100]).round(1))
