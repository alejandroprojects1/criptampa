#!/bin/sh
# Renderiza e prepara todas as imagens (uns 20 minutos em 4 núcleos): sh tudo.sh pasta-temporaria
R=$1; set -e; cd "$(dirname "$0")"; mkdir -p "$R" ../gerador/img ../app/img
for n in ${TAMPAS:-0 1 2 3 4 5 6 7 8 9 A B C D E F G H I J K L M N O P Q R S T U V W X Y Z}; do python3 cena.py tampa$n $R/F-tampa$n.png 360 360 40; python3 limpa.py $R/F-tampa$n.png ../gerador/img/tampa$n.webp 330 c; done
for c in ${CENAS:-fechado aberto m1 m2 m3 m4 tocha c1 c2 c3 c4 louros}; do python3 cena.py $c $R/F-$c.png 760 760 64; python3 limpa.py $R/F-$c.png ../gerador/img/$c.webp 640; done
for c in ${MAOS:-g1 g2 g3 g4 e1 e2 e3 e4 e5 d1 d2 d3 d4 d5 sA sB sC sD sE sG sI sL sM sN sO sR sS sU sV sW sY}; do python3 cena.py $c $R/F-$c.png 600 600 48; python3 limpa.py $R/F-$c.png ../gerador/img/$c.webp 520; done
for h in ${HEROIS:-hero heroc herom}; do python3 cena.py $h $R/F-$h.png 1840 1610 72; python3 limpa.py $R/F-$h.png $R/$h.webp 1500; done
python3 - "$R" <<'P'
import sys,os;from PIL import Image
g=lambda n:Image.open(f'../gerador/img/{n}.webp')
def s(i,n,p='app',q=84):i.save(f'../{p}/img/{n}.webp',quality=q,method=6)
for n in '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ':i=g(f'tampa{n}');s(i.resize((170,round(170*i.height/i.width)),Image.LANCZOS),f'tampa{n}')
for n in('m1','m2','m3','m4','tocha','c1','c2','c3','c4','louros','g1','g2','g3','g4'):s(g(n).resize((460,460),Image.LANCZOS),n)
for n in [a+b for a in 'ed' for b in '12345']+['s'+x for x in 'ABCDEGILMNORSUVWY']:s(g(n).resize((230,230),Image.LANCZOS),n)
for n in('fechado','aberto'): # mesmo recorte nos dois, para a troca não pular
    i=g(n)
    if i.width==640:i=i.crop((160,50,570,562));s(i,n,'gerador',88)
    s(i,n)
for n in('hero','heroc','herom'):
    if os.path.exists(f'{sys.argv[1]}/{n}.webp'):h=Image.open(f'{sys.argv[1]}/{n}.webp');w,a=h.size;s(h.crop((20,int(a*.215),w-20,int(a*.885))),n)
P
echo pronto
