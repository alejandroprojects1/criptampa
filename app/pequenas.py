# Versões pequenas das figuras grandes, para o site abrir rápido: python3 app/pequenas.py
import os
from PIL import Image, ImageOps
os.chdir(os.path.dirname(os.path.abspath(__file__)))
for n in ('hero', 'heroc', 'herom'):
    i = Image.open(f'img/{n}.webp'); i.resize((760, round(i.height * 760 / i.width)), Image.LANCZOS).save(f'img/{n}_p.webp', quality=80, method=6)
for n in ('exemplo-certa', 'exemplo-erro', 'exemplo-letras-certa', 'exemplo-letras-erro'):
    i = ImageOps.exif_transpose(Image.open(n + '.jpg')); i.resize((480, round(i.height * 480 / i.width)), Image.LANCZOS).save(f'img/{n}_p.webp', quality=78, method=6)
