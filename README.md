# Criptampa

Criptografia com tampinhas numeradas de 0 a 9. Cada letra usa duas tampinhas: linha e coluna.

| Arquivo | O que é |
|---|---|
| `apostila-numeros.pdf` | apostila A4 de teste: como jogar, professor, adesivos, exemplo, 6 fases e gabarito |
| `index.html` | o aplicativo inteiro em um arquivo |
| `gerador/cifra.js` | a cifra, as fases e as medidas da folha (vale para tudo) |
| `gerador/apostila.js` | faz o PDF e as prévias |
| `leitor/` | leitor da câmera e os scripts do treino |
| `testes/` | conferências por programa |

## Refazer

```sh
node gerador/apostila.js apostila-numeros.pdf previa
node app/montar.js            # gera index.html
node testes/fases.js          # cifra, fases e tampinhas por grupo
python3 testes/pdf.py PASTA   # confere o PDF
node testes/telas.js PASTA    # percorre as telas
```

## Imagens em 3D

Precisa de `bpy` (Blender) e Python 3.13: `sh imagens/tudo.sh PASTA`. O logotipo sai de `imagens/logo.py`.

## Treinar o leitor

Precisa de `jax optax numpy opencv-python-headless pillow fonttools brotli`. Na pasta `TRAB` ficam as páginas (`pdftoppm -r 150 -f 4 -l 10 -png apostila-numeros.pdf TRAB/pg`), `fredoka-700.ttf`, `gabarito-700.ttf` e `node_modules/mnist`.

```sh
export TRAB=...
for w in 1 2 3 4; do python3 gerar.py $w 1900 & done; python3 gerar.py 99 40; wait
python3 treinar.py 14
```

Para mudar uma palavra, edite `FASES` em `gerador/cifra.js` e rode os comandos de cima. As marcas dos cantos guardam o número da fase (até a 59).
