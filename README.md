# Criptampa

Mensagens secretas com tampinhas de garrafa. O estudante monta a resposta na folha impressa e a câmera do celular confere. No jogo das mãos, a resposta é feita com os dedos.

| Mundo | Tampinhas | O que se faz | Folhas |
|---|---|---|---|
| **Números** (cifra de Políbio) | 0 a 9 | cifrar: cada letra vira duas tampinhas, linha e coluna | `apostila-numeros.pdf` |
| **César** (cifra de César) | A a Z | decifrar: a palavra vem em segredo e cada tampinha é uma letra da original | `apostila-cesar.pdf` |
| **Mãos** (grade 5 x 5 e Libras) | nenhuma | cifrar: mão esquerda é a linha, direita é a coluna; decifrar: fazer a letra em Libras | `apostila-maos.pdf` |

## Usar

**Na tela:** abra `index.html`, escolha um mundo, toque em **Jogar na tela** e arraste as tampinhas até o lugar.

**No papel:**

1. Imprima a apostila em tamanho real (100%). A capa é colorida; para economizar tinta, imprima a partir da página 2.
2. Cole os adesivos nas tampinhas. A cor da tampinha não importa. No jogo das letras, use os adesivos impressos: letra escrita à mão ainda falha.
3. Abra o aplicativo (`index.html`) e toque em **Ler a folha**. Ele reconhece sozinho o jogo e a fase.

**Com as mãos:** entre no **Mundo Mãos**, abra a câmera e fique a mais ou menos um metro. Também dá para jogar sem câmera, tocando nas figuras. Os sinais foram desenhados sem revisão de uma pessoa surda ou intérprete: peça essa conferência antes de usar em aula.

A câmera ao vivo só abre em endereço `https`, e o jogo das mãos também precisa da pasta `maos/` ao lado do `index.html`. No GitHub: **Settings → Pages → Deploy from a branch → main → / (root)**. As fotos são lidas no próprio aparelho e não são enviadas.

Cada mundo tem 50 fases. As 6 primeiras têm folha própria; as fases 7 a 50 usam a **folha livre**: abra a fase no jogo, monte na folha e toque em Ler a folha. As palavras ficam em `gerador/cifra.js` (`MAIS`).

Para abrir direto no mundo das letras, use `#cesar` no fim do endereço; para os outros mundos, `#numeros` e `#maos`.

## Arquivos

| Pasta ou arquivo | O que é |
|---|---|
| `index.html` | o aplicativo (gerado, não edite). Usa as figuras de `app/img/` e os dados de `app/dados/`, que ficam ao lado |
| `maos/` | reconhecedor de mãos (MediaPipe 0.10.14, licença Apache 2.0); roda no aparelho e só abre no jogo das mãos |
| `gerador/cifra.js` | as três cifras, as fases, as dicas e as medidas da folha |
| `gerador/apostila.js`, `gerador/apostila-letras.js`, `gerador/apostila-maos.js` | fazem os PDFs. As peças comuns ficam em `comum.js` |
| `app/modelo.html` | o código do aplicativo |
| `leitor/` | leitor da câmera e os programas do treino |
| `imagens/` | cenas em 3D e logotipo |
| `testes/` | conferências por programa |

## Refazer

Precisa de Node com `playwright`.

```sh
node gerador/apostila.js apostila-numeros.pdf previa
node gerador/apostila-letras.js apostila-cesar.pdf previa
node gerador/apostila-maos.js apostila-maos.pdf
sh app/capas.sh   # miniaturas das capas, para a área de download
python3 app/pequenas.py              # versões pequenas das figuras grandes
node app/montar.js                   # gera index.html e app/dados/
node app/montar.js --unico criptampa.html   # opcional: tudo em um arquivo só, para usar sem internet
node testes/fases.js && node testes/letras.js
python3 testes/pdf.py PASTA          # confere os PDFs
node testes/telas.js PASTA && node testes/telas-letras.js PASTA && node testes/arrastar.js PASTA && node testes/maos.js PASTA && node testes/mundos.js PASTA && node testes/sinais.js PASTA && node testes/sons.js && node testes/palavras.js && node testes/cinquenta.js PASTA && node testes/defeitos.js
```

Para mudar uma palavra, edite `FASES` (números), `CESAR` (letras) ou `MAOS` (mãos) em `gerador/cifra.js` e rode os comandos de cima. Nas letras, prefira palavras sem letra repetida: assim basta uma tampinha de cada.

## Imagens em 3D

Precisa de `bpy` (Blender) e Python 3.13: `sh imagens/tudo.sh PASTA`. O logotipo sai de `imagens/logo.py` (fonte Sora, licença OFL em `imagens/sora-LICENSE.txt`).

## Treinar o leitor

Precisa de `jax optax numpy opencv-python-headless pillow fonttools brotli`. Na pasta `TRAB` ficam:

- as folhas: `pdftoppm -r 150 -f 5 -l 11 -png apostila-numeros.pdf TRAB/pg` e `pdftoppm -r 150 -f 6 -l 12 -png apostila-cesar.pdf TRAB/pgc`;
- `fredoka-700.ttf` e `gabarito-700.ttf`;
- `node_modules/mnist` (números à mão) e `maos/*.ttf` (fontes de letra de mão).

```sh
export TRAB=...  JOGO=p     # JOGO=c para as letras
cd leitor
for w in 1 2 3 4; do python3 gerar.py $w 2700 & done; python3 gerar.py 99 60; wait
python3 treinar.py 16
```

### Leitor de mãos

As fotos simuladas usam a mão em 3D de `imagens/maos/` (WebXR Input Profiles, licença MIT). As sementes 90 em diante ficam só para o teste.

```sh
for s in 1 2 90; do python3 leitor/maos_fotos.py PASTA $s 22 && node leitor/maos_pontos.js PASTA $s; done
python3 leitor/treinar_maos.py PASTA
```
