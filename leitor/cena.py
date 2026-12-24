"""Monta "fotos" da folha com tampinhas de verdade em 3D simples (a tampinha tem altura) e com os defeitos de uma foto.
Precisa de TRAB (pasta de trabalho) com pg-04.png... (150 dpi), as fontes .ttf e node_modules/mnist."""
import numpy as np, cv2, json, glob, math, random, os
from PIL import Image, ImageDraw, ImageFont
T=os.environ['TRAB']+'/'
MM=150/25.4
JOGO=os.environ.get('JOGO','p') # p: numeros, c: letras (cifra de Cesar)
ALFA='0123456789' if JOGO=='p' else 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'
LUG=[(26.9+(k%6)*(29.8 if JOGO=='p' else 31.24)+((k%6)//2*3.6 if JOGO=='p' else 0), 215 if k<6 else 252) for k in range(12)]
MAOS=sorted(glob.glob(T+'maos/*.ttf')) # fontes de letra de mao (uma em cada seis so entra no teste)
def letra_mao(ch,r,teste):
    f=r.choice([a for i,a in enumerate(MAOS) if (i%6==5)==teste]);im=Image.new('L',(S*2,S*2));ImageDraw.Draw(im).text((S,S),ch,font=fonte(f,S),fill=255,anchor='mm');m=np.asarray(im,np.float32)/255;y,x=np.nonzero(m>.3);m=m[y.min():y.max()+1,x.min():x.max()+1]
    h=S*r.uniform(.42,.6);k=h/m.shape[0];w=min(m.shape[1]*k*r.uniform(.85,1.2),S*.68);m=cv2.resize(m,(max(3,int(w)),int(h)),interpolation=cv2.INTER_AREA);o=np.zeros((S,S),np.float32);y0=int(S*.44-h/2);x0=int(S/2-w/2);o[y0:y0+m.shape[0],x0:x0+m.shape[1]]=m
    d=[cv2.resize(np.random.normal(0,1,(4,4)).astype(np.float32),(S,S),interpolation=cv2.INTER_CUBIC)*r.uniform(0,4.5) for _ in range(2)];yy,xx=np.mgrid[0:S,0:S].astype(np.float32);o=cv2.remap(o,xx+d[0],yy+d[1],cv2.INTER_LINEAR);n=r.choice([0,3,3,5,5,7,9]) # mao tremida e caneta de varias grossuras
    return np.clip(cv2.dilate(o,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(n,n)))*1.5,0,1) if n else np.clip(o*1.5,0,1)
MARCAS=[(12,183),(188,183),(188,279),(12,279)]
OUTRAS=sorted(glob.glob('/usr/share/fonts/truetype/*/*Bold.ttf'));OUTRAS=[f for f in OUTRAS if any(s in f for s in('DejaVuSans','FreeSansBold','LiberationSans','LiberationSerif','Carlito','Caladea','JetBrains'))]+[T+'gabarito-700.ttf']
_c={}
def fonte(f,s):
    k=(f,s)
    if k not in _c:_c[k]=ImageFont.truetype(f,s)
    return _c[k]
def mnist(d,teste):
    if d not in _c:
        a=np.array(json.load(open(T+f'node_modules/mnist/src/digits/{d}.json'))['data'],np.float32).reshape(-1,28,28);_c[d]=a
    a=_c[d];n=int(len(a)*.85);return a[n:] if teste else a[:n]
S=128 # textura do topo da tampinha: 128 px = 28 mm
def girar(m,rot,esc=1,dx=0,dy=0,sh=0):
    a=math.radians(rot);A=np.array([[math.cos(a),-math.sin(a)],[math.sin(a),math.cos(a)]])*esc@np.array([[1,sh],[0,1]]);c=np.array([S/2,S/2]);t=c+[dx*S,dy*S]-A@c
    return cv2.warpAffine(m,np.hstack([A,t[:,None]]).astype(np.float32),(S,S),flags=cv2.INTER_LINEAR)
def desenho(ch,r,tipo,teste):
    """mascara do numero com o traco embaixo. tipo: adesivo, fonte, mao, maosem"""
    im=Image.new('L',(S,S));d=ImageDraw.Draw(im);k=S/28
    if tipo=='adesivo':
        d.text((S/2,S/2+5.0*k),ch,font=fonte(T+'fredoka-700.ttf',int(17.2*k)),fill=255,anchor='ms');d.rounded_rectangle([S/2-5.2*k,S/2+6.8*k,S/2+5.2*k,S/2+8.55*k],.6*k,fill=255)
    elif tipo=='fonte':
        q=r.uniform(15,20)*k;y=r.uniform(4.5,6)*k;d.text((S/2,S/2+y),ch,font=fonte(r.choice(OUTRAS),int(q)),fill=255,anchor='ms');w=r.uniform(4,7)*k;d.rectangle([S/2-w,S/2+y+1.6*k,S/2+w,S/2+y+r.uniform(2.8,3.8)*k],fill=255)
    else:
        if JOGO=='c':
            m=letra_mao(ch,r,teste)
            if tipo=='maosem':m=np.roll(m,int(S*.06),0)
            else:
                y=S*r.uniform(.78,.84);p=[(S*r.uniform(.24,.32),y+S*r.uniform(-.03,.03)),(S*.5,y+S*r.uniform(-.02,.02)),(S*r.uniform(.68,.76),y+S*r.uniform(-.03,.03))];cv2.polylines(m,[np.int32(np.array(p)*16)],False,1.,r.randint(5,10),cv2.LINE_AA,4)
            return m
        a=mnist(int(ch),teste);g=a[r.randrange(len(a))];g=g/(g.max() or 1);n=int(S*r.uniform(.72,.92));g=np.clip((cv2.resize(g,(n,n),interpolation=cv2.INTER_CUBIC)-.3)*4,0,1);m=np.zeros((S,S),np.float32);o=(S-n)//2;up=int(S*(.07 if tipo=='mao' else 0));yy=max(0,o-up);m[yy:yy+n,o:o+n]=g[:min(n,S-yy)]
        if r.random()<.5:m=cv2.dilate(m,np.ones((r.choice([3,5]),)*2,np.uint8))
        if tipo=='mao':
            y=S*r.uniform(.76,.82);p=[(S*r.uniform(.24,.32),y+S*r.uniform(-.03,.03)),(S*.5,y+S*r.uniform(-.02,.02)),(S*r.uniform(.68,.76),y+S*r.uniform(-.03,.03))];cv2.polylines(m,[np.int32(np.array(p)*16)],False,1.,r.randint(5,10),cv2.LINE_AA,4)
        return m
    return np.asarray(im,np.float32)/255
hsv=lambda h,s,v:cv2.cvtColor(np.float32([[[h%360,np.clip(s,0,1),np.clip(v,0,1)]]]),cv2.COLOR_HSV2RGB)[0,0]
Y=lambda c:float(np.dot(c,[.3,.59,.11]))
yy,xx=np.mgrid[0:S,0:S].astype(np.float32);U=(xx+.5)/S*2-1;V=(yy+.5)/S*2-1;RR=np.hypot(U,V);TH=np.arctan2(V,U)
aa=lambda d:np.clip(d*S/2+.5,0,1)[...,None]
def corpo(r):
    q=r.random()
    if q<.18:return hsv(0,r.uniform(0,.06),r.uniform(.82,.97))
    if q<.3:return hsv(r.uniform(0,360),r.uniform(0,.2),r.uniform(.06,.3))
    return hsv(r.uniform(0,360),r.uniform(.45,.95),r.uniform(.3,.95))
def topo(ch,r,teste,tipo=None):
    """textura RGBA do topo, e a cor do corpo. ch None = tampinha sem numero ou com outro desenho"""
    cor=corpo(r);tipo=tipo or r.choices(['adesivo','fonte','mao','maosem'],[55,13,22,10])[0]
    rot=r.gauss(0,9) if tipo=='maosem' else (r.uniform(-180,180) if r.random()<.4 else r.gauss(0,16))
    o=np.zeros((S,S,4),np.float32);o[...,:3]=cor*(1-.1*(U+V))[...,None]*(.9+.1*(RR<.88))[...,None];o[...,3]=aa(.99-RR)[...,0]
    dx,dy=r.gauss(0,.018),r.gauss(0,.018);papel=tipo in('adesivo','fonte') or r.random()<.5;esc=r.uniform(.92,1.04)
    if papel:
        k=r.randint(2,5);ph=r.uniform(0,6);R=np.hypot(U-2*dx,V-2*dy);a=aa((25/28*esc if tipo=='adesivo' else r.uniform(.7,.95))*(1+.015*np.cos(k*TH+ph))-R);pc=hsv(r.uniform(0,360),r.choice([0,0,0,.04,.12]),r.uniform(.88,1));o[...,:3]=o[...,:3]*(1-a)+pc*a;fundo=pc
        if r.random()<.5:o[...,:3]*=1-.25*np.clip(1-np.abs(R-25/28*esc)*S/3,0,1)[...,None]
    else:fundo=cor
    if tipo in('adesivo','fonte'):t=np.float32([.07]*3)*r.uniform(.5,2.2)
    else:
        op=[c for c in([.07,.07,.08],[.1,.15,.55],[.7,.1,.12],[.05,.35,.15],[.96,.96,.94]) if abs(Y(c)-Y(fundo))>.3];t=np.float32(r.choice(op or [[.03]*3 if Y(fundo)>.4 else [.97]*3]))
    if ch is None:
        q=r.random();m=np.zeros((S,S),np.float32)
        if q<.45 :
            im=Image.new('L',(S,S));ImageDraw.Draw(im).text((S/2,S/2),r.choice('ABCDEFHKMNPRTWXY?&@' if JOGO=='p' else '34679?&@#%+=!*'),font=fonte(r.choice(OUTRAS),int(S*r.uniform(.45,.7))),fill=255,anchor='mm');m=np.asarray(im,np.float32)/255
        elif q<.6:
            for _ in range(3):cv2.line(m,(r.randrange(S),r.randrange(S)),(r.randrange(S),r.randrange(S)),1.,r.randint(3,9),cv2.LINE_AA)
    else:m=desenho(ch,r,tipo,teste)
    m=girar(m,rot,esc if tipo=='adesivo' else r.uniform(.85,1.05),dx,dy,0 if tipo in('adesivo','fonte') else r.uniform(-.12,.12))*(RR<.95);m=m[...,None]*r.uniform(.85,1)
    o[...,:3]=o[...,:3]*(1-m)+t*m
    if r.random()<.45: # brilho
        gx,gy=r.uniform(-.7,.7),r.uniform(-.7,.7);sg=r.uniform(.08,.25);o[...,:3]+=(np.exp(-((U-gx)**2+((V-gy)/r.uniform(.4,1))**2)/sg**2)*r.uniform(.15,.7))[...,None]
    o[...,:3]=np.clip(o[...,:3],0,1);return o,cor
PG={}
def pagina(n):
    if n not in PG:PG[n]=cv2.imread(T+(f'pg-{n+5:02d}.png' if JOGO=='p' else f'pgc-{n-4:02d}.png'))[...,::-1].astype(np.float32)/255
    return PG[n]
def foto(seed,teste=False,duro=.6,fase=None,codigo=None,tipo=None,tam=None,bom=False):
    """devolve imagem RGB 0..1, homografia folha(mm)->pixel, e o que ha em cada um dos 12 lugares"""
    r=random.Random(seed);np.random.seed(seed%2**31);fase=r.randint(1,6)+(10 if JOGO=='c' else 0) if fase is None else fase
    W,Hh=tam or r.choice([(960,1280),(1080,1440),(720,1280),(1280,960)])
    # camera: posicao de cima com inclinacao
    f=max(W,Hh)*r.uniform(.72,1.0);ocupa=r.uniform(.72,.96);esc=min(W/196,Hh/116)*ocupa;dist=f/esc
    inc=math.radians(abs(r.gauss(0,3+9*duro)));az=r.uniform(0,2*math.pi);gi=math.radians(r.gauss(0,3+5*duro)+(r.choice([90,180,270]) if r.random()<.12 and not bom else 0))
    Rz=lambda a:np.array([[math.cos(a),-math.sin(a),0],[math.sin(a),math.cos(a),0],[0,0,1]]);Rx=np.array([[1,0,0],[0,math.cos(inc),-math.sin(inc)],[0,math.sin(inc),math.cos(inc)]])
    R=Rz(gi)@Rz(az)@Rx@Rz(-az);K=np.array([[f,0,W/2],[0,f,Hh/2],[0,0,1]]);C0=np.array([105+r.gauss(0,3),236+r.gauss(0,3),0])
    def P(z):M=np.column_stack([R[:,0],R[:,1],R@(np.array([0,0,-z])-C0)+[0,0,dist]]);H=K@M;return H/H[2,2]  # z para cima, em direcao a camera
    H0=P(0);mesa=np.float32(hsv(r.uniform(15,45),r.uniform(0,.55),r.uniform(.25,.92)));img=np.ones((Hh,W,3),np.float32)*mesa
    n=cv2.resize(np.random.normal(0,1,(Hh//40+2,W//6+2)).astype(np.float32),(W,Hh),interpolation=cv2.INTER_CUBIC);img*=(1+.04*n)[...,None]
    pg=pagina(fase);
    if r.random()<.35:pg=np.repeat((pg@np.float32([.3,.59,.11]))[...,None],3,2)
    pp=H0@np.diag([1/MM,1/MM,1]);q=esc/MM
    if q<.8:pg=cv2.GaussianBlur(pg,(0,0),.45/q)
    m=cv2.warpPerspective(np.ones(pg.shape[:2],np.float32),pp,(W,Hh))[...,None];img=img*(1-m)+cv2.warpPerspective(pg,pp,(W,Hh),flags=cv2.INTER_LINEAR)*m*r.uniform(.9,1)
    if codigo is None:
        k=r.random();codigo=[]
        for i in range(12):codigo.append(None if r.random()<.22 else ('x' if r.random()<.06 else r.choice(ALFA)))
    h=r.triangular(4,18,12.5);sa=r.uniform(0,6.3);sl=r.uniform(.1,.8);sf=r.uniform(.15,.5)
    circ=lambda H,x,y,rad:np.int32(np.round(cv2.perspectiveTransform(np.float32([[[x+rad*math.cos(a),y+rad*math.sin(a)] for a in np.linspace(0,2*math.pi,40,endpoint=False)]]),H)[0]*16))
    pos=[]
    sh=np.zeros((Hh,W),np.float32)
    for i,c in enumerate(codigo):
        s=1.2 if bom else 1.5;pos.append((LUG[i][0]+np.clip(r.gauss(0,s),-3.2,3.2),LUG[i][1]+np.clip(r.gauss(0,s),-3.2,3.2)))
        if c is not None:cv2.fillPoly(sh,[circ(H0,pos[i][0]+math.cos(sa)*h*sl*.5,pos[i][1]+math.sin(sa)*h*sl*.5,14)],1.,cv2.LINE_AA,4)
    sh=cv2.GaussianBlur(sh,(0,0),r.uniform(1,3)*esc);img*=(1-sh*sf)[...,None]
    Ht=P(h);topos=[]
    for i,c in enumerate(codigo):
        if c is None:topos.append(None);continue
        tx,cor=topo(None if c=='x' else c,r,teste,tipo);x,y=pos[i]
        for j,z in enumerate(np.linspace(0,h,7)):cv2.fillPoly(img,[circ(P(z),x,y,13.9)],[float(v) for v in cor*(.55+.05*(j%2)+.25*j/7)],cv2.LINE_AA,4)
        k=28/S;A=Ht@np.array([[k,0,x-14],[0,k,y-14],[0,0,1]]);g=esc*k
        if g<.8:tx=cv2.GaussianBlur(tx,(0,0),.4/g)
        w=cv2.warpPerspective(tx*np.concatenate([tx[...,3:]]*3+[np.ones_like(tx[...,3:])],2),A,(W,Hh),flags=cv2.INTER_LINEAR);a=w[...,3:];img=img*(1-a)+w[...,:3]
        topos.append(cv2.perspectiveTransform(np.float32([[[x,y]]]),Ht)[0,0])
    img=img.astype(np.float32)
    if r.random()<.25*duro and not bom: # dedo
        x,y=r.uniform(0,W),r.choice([0,Hh]);l=np.zeros((Hh,W),np.float32);cv2.ellipse(l,(int(x),int(y)),(int(12*esc),int(r.uniform(25,60)*esc)),r.uniform(-30,30),0,360,1.,-1,cv2.LINE_AA);img=img*(1-l[...,None])+np.float32(r.choice([(.87,.66,.53),(.62,.42,.3),(.4,.26,.18)]))*l[...,None]
        for i,p in enumerate(topos):
            u=p if p is not None else cv2.perspectiveTransform(np.float32([[pos[i]]]),H0)[0,0];X,Yy=int(np.clip(u[0],0,W-1)),int(np.clip(u[1],0,Hh-1));a=int(12*esc)
            if l[max(0,Yy-a):Yy+a,max(0,X-a):X+a].max(initial=0)>.1:codigo[i]='x?'
    # luz, sombra do celular, cor, foco, tremido, ruido
    Yg,Xg=np.mgrid[0:Hh,0:W].astype(np.float32);a=r.uniform(0,6.3);L=1+((Xg/W-.5)*math.cos(a)+(Yg/Hh-.5)*math.sin(a))*r.uniform(0,.6*duro)
    if r.random()<.3+.3*duro:
        s=np.zeros((Hh,W),np.float32);c=[r.uniform(0,W),r.uniform(0,Hh)];rr=r.uniform(.25,.6)*max(W,Hh);cv2.fillPoly(s,[np.int32([[c[0]+rr*r.uniform(.6,1.1)*math.cos(t),c[1]+rr*r.uniform(.6,1.1)*math.sin(t)] for t in np.linspace(0,6.28,6,endpoint=False)])],1.);s=cv2.resize(cv2.GaussianBlur(cv2.resize(s,(W//8,Hh//8)),(0,0),r.uniform(.8,8)),(W,Hh));L=L*(1-s*r.uniform(.15,.2+.35*duro))
    wb=r.uniform(-1,1)*.2*duro;img=img*L[...,None]*np.float32([1+wb*.8,1,1-wb])*r.uniform(.95-.4*duro,1.02+.08*duro)
    img=cv2.GaussianBlur(img,(0,0),r.uniform(.4,.7+1.1*duro)*W/960)
    if r.random()<.35*duro:
        l=int(r.uniform(3,9));Q=np.zeros((l,l),np.float32);an=r.uniform(0,3.14);c=(l-1)/2;cv2.line(Q,(round(c-math.cos(an)*c),round(c-math.sin(an)*c)),(round(c+math.cos(an)*c),round(c+math.sin(an)*c)),1.);img=cv2.filter2D(img,-1,Q/Q.sum())
    img=np.clip(img+np.random.normal(0,r.uniform(.004,.01+.02*duro),img.shape).astype(np.float32),0,1)**r.uniform(.88,1.15)
    return img,H0,codigo,topos,fase
def salvar(p,im,q=82):cv2.imwrite(p,(np.clip(im,0,1)[...,::-1]*255).astype(np.uint8),[cv2.IMWRITE_JPEG_QUALITY,q])
