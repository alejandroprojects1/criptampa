// Apostila dos números (cifra de Políbio), em PDF A4, e as prévias em PNG.
// Uso: node apostila.js saida.pdf [pasta das prévias]
const { C, TINTA, CINZA, LIN, COL, num, img, LOGO, tampa, marca, seta, imprimir, cod, grupo, item, lista, topoLivre } = require('./comum.js'), F = C.FASES, TONS = [];
const [, , OUT, PREV] = process.argv;

// a grade: números das linhas em verde-petróleo à esquerda, das colunas em laranja em cima
function grade(ch, s, realce) { const g = s * .12; let o = `<svg viewBox="0 0 ${s * 7 + g + .4} ${s * 7 + g + .4}" width="${s * 7 + g + .4}mm" height="${s * 7 + g + .4}mm">`;
  const hl = realce ? [ch.l.indexOf(realce[0]), ch.c.indexOf(realce[1])] : [-1, -1], t = (x, y, z, f, c, w = 700) => `<text x="${x}" y="${y + z * .345}" font-size="${z}" text-anchor="middle" fill="${c}" font-weight="${w}">${f}</text>`;
  for (let i = 0; i < 6; i++) { const p = g + s * (i + 1);
    o += `<rect x="${p + s * .06}" y="0" width="${s * .88}" height="${s * .92}" rx="${s * .2}" fill="${COL}"/>${t(p + s / 2, s * .46, s * .62, ch.c[i], '#fff')}<rect x="0" y="${p + s * .06}" width="${s * .92}" height="${s * .88}" rx="${s * .2}" fill="${LIN}"/>${t(s * .46, p + s / 2, s * .62, ch.l[i], '#fff')}`; }
  o += `<rect x="${g + s}" y="${g + s}" width="${s * 6}" height="${s * 6}" rx="${s * .16}" fill="#fff"/>`;
  if (hl[0] >= 0) o += `<rect x="${g + s}" y="${g + s * (hl[0] + 1)}" width="${s * (hl[1] + 1)}" height="${s}" fill="${LIN}" opacity=".16"/><rect x="${g + s * (hl[1] + 1)}" y="${g + s}" width="${s}" height="${s * (hl[0] + 1)}" fill="${COL}" opacity=".18"/>`;
  for (let i = 1; i < 6; i++) o += `<path d="M${g + s * (i + 1)} ${g + s}v${s * 6}M${g + s} ${g + s * (i + 1)}h${s * 6}" stroke="#d9dde0" stroke-width=".35"/>`;
  o += `<rect x="${g + s}" y="${g + s}" width="${s * 6}" height="${s * 6}" rx="${s * .16}" fill="none" stroke="#8b959b" stroke-width=".6"/>`;
  [...C.LETRAS].forEach((x, i) => { const l = Math.floor(i / 6), c = i % 6, on = l === hl[0] && c === hl[1]; if (on) o += `<circle cx="${g + s * (c + 1.5)}" cy="${g + s * (l + 1.5)}" r="${s * .42}" fill="${TINTA}"/>`; o += t(g + s * (c + 1.5), g + s * (l + 1.5), s * .6, x, on ? '#fff' : TINTA, 600); });
  return o + '</svg>'; }

// coluna ao lado da grade: letra e quadradinhos para anotar a linha e a coluna
const caixa = (c, v, a, riscar) => `<i style="border-color:${c};color:${riscar ? TINTA : c};width:${a}mm;height:${a}mm;font-size:${a * .72}mm">${v || ''}</i>`;
function rascunho(f, resolvida) {
  if (f.m === 3) return `<div class="ras q">${f.q.split(' ').map(p => `<div class="pal">${C.cifrar(p, f.ch).map(k => `<div><b><u style="color:${LIN}">${k[0]}</u><u style="color:${COL}">${k[1]}</u></b><s></s></div>`).join('')}</div>`).join('')}</div>`;
  const pares = resolvida ? C.cifrar(f.r, f.ch) : f.errado || [];
  return `<div class="ras">${[...f.r].map((x, i) => `<div class="li"><b>${x}</b><em></em>${caixa(LIN, pares[i] && pares[i][0], 14)}${caixa(COL, pares[i] && pares[i][1], 14)}</div>`).join('')}</div>`; }

function zona(f, pares = []) { const letras = f.m === 3 ? [] : [...f.r], n = f.m === 3 ? 6 : letras.length; let o = '<svg class="zona" viewBox="0 0 210 297" width="210mm" height="297mm">';
  C.MARCAS.forEach(([x, y], c) => o += marca(4 * f.n + c, x, y));
  C.LUGARES.forEach((p, k) => { const lin = k % 2 === 0, par = k >> 1, usa = par < n, d = pares[par] && pares[par][k % 2];
    if (lin) { const mx = (p.x + C.LUGARES[k + 1].x) / 2; if (letras[par]) o += `<text x="${mx}" y="${p.y - 16.4}" font-size="8" text-anchor="middle" font-weight="700" fill="${TINTA}">${letras[par]}</text>`; }
    o += `<circle cx="${p.x}" cy="${p.y}" r="14.600" fill="#fff" stroke="${usa ? (lin ? LIN : COL) : '#d3d8db'}" stroke-width=".55" stroke-dasharray="2.65 1.935"/>`;
    if (usa) o += `<text x="${p.x}" y="${p.y + 1.700}" font-size="5" text-anchor="middle" fill="${lin ? '#8fbcbf' : '#f0b18f'}" font-weight="500">${lin ? 'linha' : 'coluna'}</text>`;
    if (d) o += tampa(d, p.x + [.3, -.4, .2, -.1][k % 4], p.y + [-.2, .3, .4, -.3][k % 4], TONS[k % TONS.length]); });
  return o + '</svg>'; }

function fase(f, resolvida) { const nome = f.m ? `Fase <b>${f.n}</b>` : 'Exemplo', sob = f.m === 3 ? 'Decifre e responda' : f.m === 4 ? 'Ache o erro' : 'Cifre a palavra';
  return `<section class="page fase"><div class="ftop"><div><div class="mundo"><b>Mundo Números</b><span>${C.MUNDOS[f.m]}</span></div><h1>${nome}</h1></div>
  <div class="alvo"><span>${sob}</span><strong>${f.m === 3 ? '?' : f.r}</strong></div></div><p class="dica">${f.d}</p>
  <div class="meio">${grade(f.ch, 17.2)}${rascunho(f, resolvida)}</div>
  <div class="pt"><b>${f.m === 3 ? 'Responda aqui' : 'Coloque as tampinhas aqui'}</b><span>da esquerda para a direita ${seta}</span></div>${zona(f, resolvida ? C.cifrar(f.r, f.ch) : [])}
  <footer>${LOGO}<span>${resolvida ? 'Monte com tampinhas de verdade para conferir.' : 'Terminou? Confira com a câmera do celular.'}</span></footer></section>`; }

/* ---------- como jogar ---------- */
const BO = C.cifrar('B', C.SIMPLES)[0];
const jogar = `<section class="page jogar"><div class="cab">${LOGO}<span>Mundo Números</span></div><h1 class="tit">Como jogar</h1>
  <div class="um"><div>${grade(C.SIMPLES, 12.2, BO)}</div><div class="ex"><p>Onde está o</p><strong>B</strong><ul><li><i style="background:${LIN}">1</i>linha</li><li><i style="background:${COL}">2</i>coluna</li></ul></div></div>
  <ol class="passos"><li><svg viewBox="0 0 56 34">${tampa(1, 14.5, 17, TONS[1])}${tampa(2, 42, 17, TONS[4])}</svg><h3>1. Monte</h3><p>Duas tampinhas para cada letra: linha e coluna.</p></li>
  <li><svg viewBox="0 0 56 34"><rect x="17" y="0" width="22" height="34" rx="3.500" fill="${TINTA}"/><rect x="18.600" y="3" width="18.800" height="28" rx="1.200" fill="#fff"/>${tampa(1, 23.400, 17, TONS[1], 4)}${tampa(2, 32.600, 17, TONS[4], 4)}<path d="M20.500 11v-3h3M35.500 11v-3h-3M20.500 23v3h3M35.500 23v3h-3" stroke="${LIN}" stroke-width=".9" fill="none"/></svg><h3>2. Aponte a câmera</h3><p>Olhe de cima, com os quatro quadrados pretos aparecendo.</p></li>
  <li><svg viewBox="0 0 56 34"><image href="${img('aberto')}" x="14" y="0" width="28" height="34"/></svg><h3>3. Abra o cadeado</h3><p>Acertou? O cadeado abre!</p></li></ol>
  <h2>Quatro missões</h2><ul class="mundos"><li><img alt="" src="${img('m1')}"><h3>Cifrar</h3><p>Troque letras por números.</p></li><li><img alt="" src="${img('m2')}"><h3>Chave</h3><p>Os números da grade mudam.</p></li><li><img alt="" src="${img('m3')}"><h3>Decifrar</h3><p>Troque números por letras.</p></li><li><img alt="" src="${img('m4')}"><h3>Detetive</h3><p>Descubra o par errado.</p></li></ul></section>`;

/* ---------- professor ---------- */
const FIG = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9], KIT = [0, 0, 1, 1, 1, 2, 2, 2, 3, 3, 3, 4, 4, 5, 5, 5, 6, 6, 7, 7, 8, 8, 9, 9];
const prof = `<section class="page prof"><h1 class="tit">Para o professor</h1>
  <div class="hist"><img alt="" src="${img('tocha')}"><div><h2>Quem foi Políbio?</h2><p>Um historiador grego que viveu há mais de 2.100 anos. Ele descreveu como enviar mensagens de longe com tochas: as da esquerda diziam em qual tábua procurar, e as da direita, qual letra. Aqui, as tochas viraram tampinhas.</p></div></div>
  <h2>Preparar</h2><ul class="tp"><li>Cada grupo usa <b>22 tampinhas</b>: duas de cada número, e três do 1 e do 3.</li><li>Pode ser tampinha de garrafa PET de <b>qualquer cor</b>. O aplicativo lê só o desenho.</li><li>Cole os adesivos da próxima página, bem no meio. Para as fases 7 a 50, imprima <b>duas vezes</b> os adesivos. O aplicativo lê número impresso melhor que número escrito à mão.</li></ul>
  <div class="seis"><svg viewBox="0 0 64 30" width="64mm">${tampa(6, 15, 15, TONS[3])}${tampa(9, 47, 15, TONS[0])}</svg><p><b>O traço fica embaixo.</b> É ele que separa o 6 do 9, que são o mesmo desenho girado.</p></div>
  <h2>Conferir com o celular</h2><ul class="tp"><li>Aponte de cima para a parte das tampinhas. Os quatro quadrados pretos dizem qual é a fase.</li><li>O aplicativo mostra a palavra que saiu e aponta só o par errado.</li><li>Erro mais comum: trocar linha por coluna. No B, <b>12</b> vira <b>21</b>, que é G.</li></ul>
  <h2>O que se aprende</h2><ul class="tp"><li><b>Computação:</b> cifra, chave, codificar e decodificar.</li><li><b>Matemática:</b> linha, coluna e par ordenado, um passo antes do plano cartesiano.</li><li><b>Conversa:</b> nas fases 2 e 3 a palavra é a mesma. Por que o código mudou?</li><li>Sugestão: do 4º ao 7º ano. As palavras não levam acento nem ç.</li></ul></section>`;
const adesivos = `<section class="page"><h1 class="tit">Adesivos para recortar</h1><p class="sub">Uma folha para cada grupo. Imprima em tamanho real (100%).</p>
  <svg style="margin-top:9mm" viewBox="0 0 186 128" width="186mm" height="128mm">${Array.from({ length: 24 }, (_, i) => `<g transform="translate(${15.5 + (i % 6) * 31},${16 + Math.floor(i / 6) * 32})"><circle r="12.500" fill="#fff" stroke="#9aa1a6" stroke-width=".35" stroke-dasharray="1.400 1"/>${num(KIT[i])}</g>`).join('')}</svg>
  <div class="recorte"><div><b>1</b><p>Recorte na linha tracejada.</p></div><div><b>2</b><p>Cole bem no meio da tampinha.</p></div><div><b>3</b><p>O traço preto fica sempre embaixo.</p></div></div>
  <div class="todas"><svg viewBox="0 0 186 34" width="186mm">${[3, 0, 6, 9, 1, 8].map((d, i) => tampa(d, 15.5 + i * 31, 15, TONS[i])).join('')}</svg><p>Todas estas funcionam. Um 2 e um 5 são de reserva.</p></div></section>`;

/* ---------- gabarito ---------- */
const parG = p => `<span class="pg"><u style="color:${LIN}">${p[0]}</u><u style="color:${COL}">${p[1]}</u></span>`;
const gab = `<section class="page gab"><h1 class="tit">Gabarito</h1>${F.map(f => `<div class="g"><div><span>${f.m ? `Fase ${f.n}, ${C.MUNDOS[f.m]}` : 'Exemplo'}</span><h2>${f.r}</h2></div><div class="gp">${C.cifrar(f.r, f.ch).map((p, i) => `<div>${parG(p)}<b>${f.r[i]}</b></div>`).join('')}</div>${f.q ? '<p>Pergunta: cor do céu</p>' : f.errado ? `<p>Par errado: ${f.errado.map((p, i) => p !== C.cifrar(f.r, f.ch)[i] ? `${p} (${C.letra(p, f.ch)})` : '').join('')}</p>` : '<p></p>'}</div>`).join('')}</section>`;

/* ---------- fases 7 a 50 ---------- */
const X = C.MAIS.p, de = (m, ch) => X.filter(f => f.m === m && (!ch || f.ch === ch)), ABCD = ['A', 'B', 'C'], qual = f => 'chave ' + ABCD[C.CHAVES.indexOf(f.ch)], quadro = (c, w) => `<i style="width:${w}mm;height:${w}mm;border-color:${c}"></i>`;
const livre = `<section class="page fase">${topoLivre('Mundo Números', ['Fase', 'Palavra'], `<div class="liv"><span>Escreva a letra. Embaixo, a linha e a coluna.</span><div class="r">${`<div>${quadro('#8b959b', 24)}<p>${quadro(LIN, 12.5)}${quadro(COL, 12.5)}</p></div>`.repeat(6)}</div></div>`)}
  <div class="pt"><b>Coloque as tampinhas aqui</b><span>da esquerda para a direita ${seta}</span></div>${zona({ n: C.LIVRES[0].n, m: 3, r: '' })}<footer>${LOGO}<span>Terminou? Confira com a câmera do celular.</span></footer></section>`;
const bloco = (t, ch, l) => `<div><h2>${t}</h2>${grade(ch, 11)}<ul>${l.map(f => `<li><i>${f.k}</i>${f.r}</li>`).join('')}</ul></div>`;
const listas = [lista('Mais palavras', `<div class="gs">${bloco('Cifrar', C.SIMPLES, de(1))}${C.CHAVES.map((ch, i) => bloco('Chave ' + ABCD[i], ch, de(2, ch))).join('')}</div>`),
  lista('Mais segredos', grupo('Decifrar', 'Use a grade de Cifrar. Responda à pergunta.', de(3).map(f => item(f, f.q.split(' ').map(p => cod(C.cifrar(p, f.ch))).join('<s class="es"></s>'))), 1) + grupo('Detetive', 'Um par está errado. Monte o código certo.', de(4).map(f => item(f, `${f.r}<br>${cod(f.errado)}`, qual(f))), 2))];
const gab2 = lista('Gabarito, fases 7 a 50', `<div class="gb">${grupo('', '', X.map(f => item(f, `${f.r}<br>${cod(C.cifrar(f.r, f.ch))}`)), 3)}</div>`);

const vazia = { ...F[0], d: 'Primeiro a linha, depois a coluna.' }, chave = { ...F[3], n: 0, r: 'BOLA', m: 2, d: 'Os números da grade mudaram. O código também.' };
imprimir('p', [jogar, prof, adesivos, fase(F[0], true), ...F.slice(1).map(f => fase(f)), livre, ...listas, gab, gab2], OUT, PREV, [['bola-vazia', fase(vazia)], ['bola-resolvida', fase(F[0], true)], ['bola-chave', fase(chave, true).replace(/Fase <b>0<\/b>/, 'Exemplo')]], '.es{display:inline-block;width:6mm}.lis .gb li{min-height:0;padding:1mm 2.500mm}.lis .gb li div{font-size:4.700mm;line-height:1.05}.lis .gb .cod{font-size:4.400mm;gap:1.500mm}.lis .gb h2{display:none}.lis .gb ul{gap:1.300mm 3mm}');
