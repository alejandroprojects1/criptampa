"""Logotipo: tampinha vista de cima, com fechadura, e o nome em Sora. Uma cor só. python3 logo.py -> logo.svg"""
import math,os
from fontTools.ttLib import TTFont;from fontTools.pens.svgPathPen import SVGPathPen;from fontTools.pens.transformPen import TransformPen
D=os.path.dirname(os.path.abspath(__file__))+'/';f=TTFont(D+'sora-700.woff2');g=f.getGlyphSet();cm=f.getBestCmap();XH=f['OS/2'].sxHeight
E=1000/f['head'].unitsPerEm;XH*=E;R=XH*.98;cy=-XH/2;k=R/48
def tampa(cx,cy,k,n=21,r=48,a=2.6):
    p=[]
    for i in range(n*10):t=2*math.pi*i/n/10;q=r-a+a*math.cos(n*t);p.append(f'{cx+k*q*math.sin(t):.1f} {cy-k*q*math.cos(t):.1f}')
    P=lambda x,y:f'{cx+k*(x-50):.1f} {cy+k*(y-50):.1f}';c=10.5*k
    return 'M'+'L'.join(p)+f'zM{P(50,31)}a{c:.1f} {c:.1f} 0 0 1 {5.6*k:.1f} {19.4*k:.1f}L{P(59,69)}L{P(41,69)}L{P(44.4,50.4)}A{c:.1f} {c:.1f} 0 0 1 {P(50,31)}z'
o=f'<path fill-rule="evenodd" d="{tampa(R,cy,k)}"/>';x=2*R+XH*.42
for c in 'criptampa':
    p=SVGPathPen(g,lambda v:'%g'%round(v));n=cm[ord(c)];g[n].draw(TransformPen(p,(E,0,0,-E,x,0)));o+=f'<path d="{p.getCommands()}"/>';x+=g[n].width*E-32
x+=6;open(D+'logo.svg','w').write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 {cy-R-4:.0f} {x:.0f} {2*R+8:.0f}" fill="currentColor" role="img" aria-label="Criptampa">{o}</svg>')
print(round(x),round(2*R+8),'icone:',tampa(16,16,15.6/48,n=16,a=3))
