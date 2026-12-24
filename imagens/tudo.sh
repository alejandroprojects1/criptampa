#!/bin/sh
# Renderiza e prepara todas as imagens (uns 8 minutos em 4 núcleos): sh tudo.sh pasta-temporaria
R=$1; set -e; cd "$(dirname "$0")"; mkdir -p "$R" ../gerador/img ../app/img
for n in 0 1 2 3 4 5 6 7 8 9; do python3 cena.py tampa$n $R/F-tampa$n.png 360 360 40; python3 limpa.py $R/F-tampa$n.png ../gerador/img/tampa$n.webp 330 c; done
for c in ${CENAS:-fechado aberto m1 m2 m3 m4 tocha}; do python3 cena.py $c $R/F-$c.png 760 760 64; python3 limpa.py $R/F-$c.png ../gerador/img/$c.webp 640; done
python3 cena.py hero $R/F-hero.png 1840 1610 72; python3 limpa.py $R/F-hero.png $R/hero.webp 1500
python3 - "$R" <<'P'
import sys;from PIL import Image
g=lambda n:Image.open(f'../gerador/img/{n}.webp')
def s(i,n,p='app',q=84):i.save(f'../{p}/img/{n}.webp',quality=q,method=6)
for n in range(10):i=g(f'tampa{n}');s(i.resize((170,round(170*i.height/i.width)),Image.LANCZOS),f'tampa{n}')
for n in('m1','m2','m3','m4','tocha'):s(g(n).resize((460,460),Image.LANCZOS),n)
for n in('fechado','aberto'): # mesmo recorte nos dois, para a troca não pular
    i=g(n)
    if i.width==640:i=i.crop((160,50,570,562));s(i,n,'gerador',88)
    s(i,n)
h=Image.open(sys.argv[1]+'/hero.webp');w,a=h.size;s(h.crop((20,int(a*.215),w-20,int(a*.885))),'hero')
P
echo pronto
