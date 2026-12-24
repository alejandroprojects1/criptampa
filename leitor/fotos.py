"""python3 fotos.py quantas [tipo]: fotos simuladas para medir o leitor (JOGO=c para as letras), em TRAB/fotos e fotos.json"""
import sys,json,os
import cena;cena.cv2.setNumThreads(1)
from concurrent.futures import ProcessPoolExecutor
X='-c' if cena.JOGO=='c' else ''
def um(k):
    # tres niveis: facil, medio, dificil
    niv=k%3;im,H,cod,topos,f=cena.foto(990000000+k,teste=True,duro=[.2,.55,1][niv],tipo=(sys.argv[2] if len(sys.argv)>2 else None));a=cena.T+f'fotos{X}/{k}.jpg';cena.salvar(a,im);return dict(a=a,H=(H/H[2,2]).ravel().tolist(),cod=cod,fase=f,niv=niv)
if __name__=='__main__':
    os.makedirs(cena.T+'fotos'+X,exist_ok=True)
    with ProcessPoolExecutor(4) as e:json.dump(list(e.map(um,range(int(sys.argv[1])))),open(cena.T+f'fotos{X}.json','w'))
