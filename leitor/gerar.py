"""python3 gerar.py semente quantas  ->  TRAB/dados/tr<semente>.npz (12 recortes por foto)"""
import sys,os;import cena;from recorte import *;cv2.setNumThreads(1)
sem,n=int(sys.argv[1]),int(sys.argv[2]);X=[];Y=[];rng=np.random.default_rng(sem);d=[]
for k in range(n):
    im,H,cod,topos,f=cena.foto(sem*1000003+k,duro=rng.uniform(.2,1),teste=sem>=90);im=im.astype(np.float32)
    # as marcas nunca sao achadas com perfeicao
    q=np.float32([[m[0]+5,m[1]+5] for m in cena.MARCAS]);u=cv2.perspectiveTransform(q[None],H)[0]+rng.normal(0,.7,(4,2));T=topo(cv2.getPerspectiveTransform(q,u.astype(np.float32)),im.shape[1],im.shape[0]);Ti=np.linalg.inv(T)
    for i,c in enumerate(cod):
        X.append(recorte(im,T,*cena.LUG[i]));Y.append(10 if c is None else 11 if c[0]=='x' else int(c))
        if c and c[0]!='x':d.append(np.hypot(*(cv2.perspectiveTransform(np.float32([[topos[i]]]),Ti)[0,0]-cena.LUG[i])))
os.makedirs(cena.T+'dados',exist_ok=True);np.savez(cena.T+f'dados/tr{sem}.npz',x=np.stack(X).transpose(0,3,1,2),y=np.array(Y));print(sem,len(Y),'distancia do centro (mm) 50/95/100%',np.percentile(d,[50,95,100]).round(1))
