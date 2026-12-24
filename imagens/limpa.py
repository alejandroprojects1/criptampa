"""python3 limpa.py entrada.png saida.webp largura [corta]: tira a névoa da sombra, apaga a borda e converte"""
import sys;import numpy as np;from PIL import Image
im=np.asarray(Image.open(sys.argv[1]).convert('RGBA')).astype(np.float32)/255;h,w=im.shape[:2];rgb,a=im[...,:3],im[...,3]
somb=np.clip(1-rgb.max(-1)*12,0,1)*(a<.9);b=np.clip((a-.1)/.9,0,1)*.8
y,x=np.mgrid[0:h,0:w];d=np.minimum.reduce([x/w,(w-1-x)/w,y/h,(h-1-y)/h]);b=b*np.clip(d/.09,0,1)
o=im.copy();o[...,3]=a*(1-somb)+b*somb;o=Image.fromarray((o*255+.5).astype(np.uint8))
if len(sys.argv)>4:o=o.crop(Image.fromarray((np.asarray(o)[...,3]>12).astype(np.uint8)*255).getbbox())
W=int(sys.argv[3]);o=o.resize((W,round(o.height*W/o.width)),Image.LANCZOS);o.save(sys.argv[2],quality=86,method=6);print(sys.argv[2],o.size)
