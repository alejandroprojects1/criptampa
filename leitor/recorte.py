"""Da foto para o recorte 40 x 40 de cada lugar. Mesma conta das funcoes topo e recorte de leitor.js.
As quatro marcas dao a posicao da camera; com ela, a janela e tirada na altura do topo da tampinha (12 mm), nao no papel."""
import numpy as np, cv2
M,LADO,ALT,FOCO=40,38.,12.,.85
_o=(np.arange(M)+.5-M/2)*LADO/M;Q=LADO/M/4
def topo(H,W,Hh):
    f=FOCO*max(W,Hh);Ki=np.array([[1/f,0,-W/2/f],[0,1/f,-Hh/2/f],[0,0,1]]);B=Ki@H
    if B[2]@[105,236,1]<0:B=-B
    s=(np.linalg.norm(B[:,0])+np.linalg.norm(B[:,1]))/2;r3=np.cross(B[:,0],B[:,1])/s   # aponta para dentro do papel
    B[:,2]-=r3*ALT;K=np.array([[f,0,W/2],[0,f,Hh/2],[0,0,1]]);return K@B
def recorte(im,T,x,y):
    ac=0
    for sx in(-Q,Q):
        for sy in(-Q,Q):
            X,Y=np.meshgrid(x+_o+sx,y+_o+sy);w=T[2,0]*X+T[2,1]*Y+T[2,2]
            ac=ac+cv2.remap(im,((T[0,0]*X+T[0,1]*Y+T[0,2])/w).astype(np.float32),((T[1,0]*X+T[1,1]*Y+T[1,2])/w).astype(np.float32),cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)
    p=ac/4;p=p-p.mean((0,1));return np.clip(p/(p.std()+.02)*32+128,0,255).astype(np.uint8)
