"""Logotipo: Cript + tampinha-cadeado com a letra a + mpa. python3 logo.py -> logo.svg"""
import math;from fontTools.ttLib import TTFont;from fontTools.pens.svgPathPen import SVGPathPen;from fontTools.pens.transformPen import TransformPen
f=TTFont('fredoka700.ttf');g=f.getGlyphSet();cm=f.getBestCmap();x=0;o='';XH=f['OS/2'].sxHeight;CH=f['OS/2'].sCapHeight
def letra(c,x,e=1,dy=0):
    p=SVGPathPen(g,lambda v:'%g'%round(v));g[cm[ord(c)]].draw(TransformPen(p,(e,0,0,-e,x,dy)));return p.getCommands(),g[cm[ord(c)]].width*e
for i,c in enumerate('Criptampa'):
    if i==5:
        r=XH*.7;cx=x+r+8;cy=-XH/2;n=26;pt=[]
        for k in range(n*8):t=2*math.pi*k/n/8;q=r+r*.035*math.cos(n*t);pt.append(f'{cx+q*math.cos(t):.0f} {cy+q*math.sin(t):.0f}')
        s=r*.56;topo=cy-r*1.02;d,w=letra('a',0,.7);from fontTools.pens.boundsPen import BoundsPen;b=BoundsPen(g);g[cm[ord('a')]].draw(b);bx=b.bounds;k=.7;d,_=letra('a',cx-k*(bx[0]+bx[2])/2,k,cy+k*(bx[1]+bx[3])/2)
        o+=f'<path d="M{cx-s:.0f} {cy-r*.7:.0f}V{topo:.0f}a{s:.0f} {s:.0f} 0 0 1 {2*s:.0f} 0V{cy-r*.7:.0f}" fill="none" stroke="currentColor" stroke-width="{r*.27:.0f}"/><path d="M{"L".join(pt)}z" fill="#0b7d85"/><circle cx="{cx:.0f}" cy="{cy:.0f}" r="{r*.8:.0f}" fill="#fff"/><path d="{d}" fill="#0c1b20"/>';x=cx+r+14;continue
    d,w=letra(c,x);o+=f'<path d="{d}"/>';x+=w
T=XH/2+XH*.7*(1.12+.56+.14)+10;open('logo.svg','w').write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 {-T:.0f} {x:.0f} {T+260:.0f}" fill="currentColor" role="img" aria-label="Criptampa">{o}</svg>');print(x,T,XH,CH)
