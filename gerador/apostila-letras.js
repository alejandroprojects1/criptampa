// Apostila das letras (cifra de César), em PDF A4. Mesma folha e mesmas marcas da apostila dos números.
// Uso: node apostila-letras.js saida.pdf [pasta das prévias]
const { C, TINTA, CINZA, LIN, COL, num, img, LOGO, tampa, marca, seta, imprimir, grupo, item, lista, topoLivre } = require('./comum.js'), F = C.CESAR, ABC = [...C.ABC];
const [, , OUT, PREV] = process.argv, FUND = '#dceeee', FUNO = '#ffe9dc';
const tx = (x, y, s, t, c, w = 700, giro) => `<text x="${x.toFixed(2)}" y="${(y + s * .345).toFixed(2)}" font-size="${s}" text-anchor="middle" fill="${c}" font-weight="${w}"${giro != null ? ` transform="rotate(${giro.toFixed(2)} ${x.toFixed(2)} ${y.toFixed(2)})"` : ''}>${t}</text>`;
const pol = (r, i) => { const a = i / 26 * 2 * Math.PI; return [r * Math.sin(a), -r * Math.cos(a)]; };

// a roda: fora fica a letra secreta, dentro a original, já giradas na chave
function roda(k, D, realce) { const R = 60, M = 45.5, I = 31; let o = `<svg viewBox="-60.500 -60.500 121 121" width="${D}mm" height="${D}mm"><circle r="${R}" fill="${FUND}"/><circle r="${M}" fill="${FUNO}"/><circle r="${I}" fill="#fff"/>`;
  if (realce) { const i = C.ABC.indexOf(realce), a = i / 26 * 360, w = Math.PI / 26, p = (r, s) => `${(r * Math.sin(s * w)).toFixed(2)} ${(-r * Math.cos(s * w)).toFixed(2)}`; o += `<g transform="rotate(${a})"><path d="M${p(R, -1)}A${R} ${R} 0 0 1 ${p(R, 1)}L${p(M, 1)}A${M} ${M} 0 0 0 ${p(M, -1)}z" fill="${LIN}"/><path d="M${p(M, -1)}A${M} ${M} 0 0 1 ${p(M, 1)}L${p(I, 1)}A${I} ${I} 0 0 0 ${p(I, -1)}z" fill="${COL}"/></g>`; }
  for (let i = 0; i < 26; i++) { const [a, b] = pol(I, i + .5), [c, d] = pol(R, i + .5); o += `<path d="M${a} ${b}L${c} ${d}" stroke="#fff" stroke-width=".7"/>`; }
  o += `<circle r="${R}" fill="none" stroke="${LIN}" stroke-width=".7"/><circle r="${M}" fill="none" stroke="#fff" stroke-width="1.100"/><circle r="${I}" fill="none" stroke="${COL}" stroke-width=".7"/>`;
  ABC.forEach((x, i) => { const on = x === realce, [a, b] = pol(52.6, i), [c, d] = pol(38.2, i); o += tx(a, b, 9, x, on ? '#fff' : LIN, 800) + tx(c, d, 8, C.cesar(x, -k), on ? '#fff' : TINTA, 700); });
  return o + `${tx(0, -14, 6.5, 'Chave', CINZA, 500)}${tx(0, 5, 30, k, TINTA, 800)}</svg>`; }

const cx = (v, cor, a, f = '#fff') => `<i style="border-color:${cor};background:${f};color:${cor};width:${a}mm;height:${a}mm;font-size:${a * .72}mm">${v || ''}</i>`;
const lado = (f, ok) => { const a = f.s.length > 5 ? 13 : 14.5; return `<div class="ras" style="gap:${f.s.length > 5 ? 4 : 6}mm;padding-top:0"><p class="cab2"><span>secreta</span><span>original</span></p>${[...f.s].map((x, i) => `<div class="li">${cx(x, LIN, a, FUND)}<em>${seta}</em>${cx(ok ? f.r[i] : '', COL, a)}</div>`).join('')}</div>`; };
const palavra = (f, a = 19) => `<div class="gde">${[...f.s].map(x => `<div>${cx(x, LIN, a, FUND)}<svg viewBox="0 0 8 12" width="6mm"><path d="M4 1v9M1 7l3 3.500L7 7" fill="none" stroke="${CINZA}" stroke-width="1.200" stroke-linecap="round" stroke-linejoin="round"/></svg>${cx('', COL, a)}</div>`).join('')}</div>`;
// fases 1 a 4: só a chave e a palavra. A letra, o estudante descobre na roda de papel
const girar = f => `<div class="gi"><div class="cv"><i>${f.ch}</i><p><b>Chave ${f.ch}</b>Gire a sua roda até ela.</p></div><div><span>secreta</span>${palavra(f, f.s.length > 5 ? 24 : 27)}<span>original</span></div></div>`;
const faixa = () => `<div class="fx">${[0, 13].map(k => `<div>${ABC.slice(k, k + 13).map(x => `<b>${x}</b>`).join('')}</div>`).join('')}</div>`;
function contar(f) { const p = 14.1; let a = ''; for (let i = 0; i < f.ch; i++) a += `<path d="M${(7 + (6 - i) * p - 1).toFixed(1)} 9.500c-2-8-${(p - 4).toFixed(1)}-8-${(p - 2).toFixed(1)}-.6" fill="none" stroke="${COL}" stroke-width=".9" marker-end="url(#pt)"/>`;
  return `<div class="ct"><div class="volte"><strong>−${f.ch}</strong><p>Volte ${f.ch} letras.<br>Exemplo: G vira C.</p></div><div class="arcos"><svg viewBox="0 0 186 11" width="186mm"><defs><marker id="pt" viewBox="0 0 6 6" refX="4" refY="3" markerWidth="4" markerHeight="4" orient="auto"><path d="M0 0L6 3 0 6z" fill="${COL}"/></marker></defs>${a}</svg>${faixa()}</div>${palavra(f)}</div>`; }
const detetive = f => `<div class="ct det">${faixa()}<div class="dd"><div><h2>Teste as chaves</h2><p>Decifre as três primeiras letras com cada chave. Parou de parecer bagunça? Achou!</p><div class="sg">${[...f.s].map(x => cx(x, LIN, 15, FUND)).join('')}</div></div>
  <table>${[1, 2, 3, 4, 5, 6, 7, 8].map(k => `<tr><th>chave ${k}</th>${[0, 1, 2].map(i => `<td>${k === 1 ? C.cesar(f.s[i], -1) : ''}</td>`).join('')}</tr>`).join('')}</table></div></div>`;

function zona(f, ok) { let o = '<svg class="zona" viewBox="0 0 210 297" width="210mm" height="297mm">'; C.MARCAS.forEach(([x, y], c) => o += marca(4 * f.n + c, x, y));
  C.LUGARES_C.forEach((p, k) => { const s = f.s[k]; if (s) o += tx(p.x, p.y - 18.6, 7.5, s, LIN, 800); o += `<circle cx="${p.x}" cy="${p.y}" r="14.600" fill="#fff" stroke="${s ? COL : '#d3d8db'}" stroke-width=".55" stroke-dasharray="2.65 1.935"/>`; if (s && !ok) o += tx(p.x, p.y, 5, 'letra', '#f0b18f', 500); if (s && ok) o += tampa(f.r[k], p.x + [.3, -.4, .2, -.1][k % 4], p.y + [-.2, .3, .4, -.3][k % 4]); });
  return o + '</svg>'; }
const fase = (f, ok) => `<section class="page fase"><div class="ftop"><div><div class="mundo"><b>Mundo de César</b><span>${C.MUNDOS_C[f.m]}</span></div><h1>${f.m ? `Fase <b>${f.k}</b>` : 'Exemplo'}</h1></div>
  <div class="alvo"><span>${f.m === 4 ? 'Palavra secreta, chave ?' : `Palavra secreta, chave ${f.ch}`}</span><strong style="color:${LIN}">${f.s}</strong></div></div><p class="dica">${f.d}</p>
  <div class="meio">${f.m === 3 ? contar(f) : f.m === 4 ? detetive(f) : f.m ? girar(f) : roda(f.ch, 121, 'E') + lado(f, ok)}</div>
  <div class="pt"><b>Coloque a tradução aqui</b><span>uma tampinha por letra ${seta}</span></div>${zona(f, ok)}
  <footer>${LOGO}<span>${ok ? 'Monte com tampinhas de verdade para conferir.' : 'Terminou? Confira com a câmera do celular.'}</span></footer></section>`;

/* ---------- como jogar ---------- */
const jogar = `<section class="page jogar"><div class="cab">${LOGO}<span>Mundo de César</span></div><h1 class="tit">Como jogar</h1>
  <div class="um"><div>${roda(3, 88, 'E')}</div><div class="ex"><p>A letra secreta</p><strong style="color:${LIN}">E</strong><p>com a chave 3 é a letra</p><strong style="color:${COL}">B</strong></div></div>
  <ol class="passos"><li><svg viewBox="0 0 56 34">${tampa('O', 14.5, 17)}${tampa('I', 42, 17)}</svg><h3>1. Gire e decifre</h3><p>Ponha a roda na chave. Monte a palavra original.</p></li>
  <li><svg viewBox="0 0 56 34"><rect x="17" y="0" width="22" height="34" rx="3.500" fill="${TINTA}"/><rect x="18.600" y="3" width="18.800" height="28" rx="1.200" fill="#fff"/>${tampa('O', 23.4, 17, 0, 4)}${tampa('I', 32.6, 17, 0, 4)}<path d="M20.500 11v-3h3M35.500 11v-3h-3M20.500 23v3h3M35.500 23v3h-3" stroke="${LIN}" stroke-width=".9" fill="none"/></svg><h3>2. Aponte a câmera</h3><p>Olhe de cima, com os quatro quadrados pretos aparecendo.</p></li>
  <li><svg viewBox="0 0 56 34"><image href="${img('aberto')}" x="14" y="0" width="28" height="34"/></svg><h3>3. Abra o cadeado</h3><p>Acertou? O cadeado abre!</p></li></ol>
  <h2>Quatro missões</h2><ul class="mundos">${[['Roda', 'Leia a letra original na roda.'], ['Chave', 'A roda gira e o segredo muda.'], ['Contar', 'Volte as letras no alfabeto.'], ['Detetive', 'Descubra a chave.']].map(([a, b], i) => `<li><img alt="" src="${img('c' + (i + 1))}"><h3>${a}</h3><p>${b}</p></li>`).join('')}</ul></section>`;

/* ---------- professor ---------- */
const prof = `<section class="page prof"><h1 class="tit">Para o professor</h1>
  <div class="hist"><img alt="" src="${img('louros')}"><div><h2>Quem foi César?</h2><p>Júlio César foi um general romano que viveu há mais de 2.000 anos. Para esconder suas mensagens, ele trocava cada letra pela que vem três casas depois: A virava D. Quem recebia voltava três casas para ler.</p></div></div>
  <h2>Preparar</h2><ul class="tp"><li>Monte antes <b>uma roda por grupo</b>, na página 5. É com ela que a turma decifra as fases 1 a 4.</li><li>Cada grupo usa <b>26 tampinhas</b>, uma de cada letra. Nenhuma palavra repete letra.</li><li>As fases 7 a 50 usam a <b>folha livre</b>. Quem escolhe a fase é o jogador, no aplicativo.</li><li>Pode ser tampinha de garrafa PET de <b>qualquer cor</b>. O aplicativo lê só o desenho.</li><li>Cole os adesivos da próxima página, bem no meio. <b>Use os adesivos impressos</b>: letra escrita à mão a câmera ainda não lê bem.</li></ul>
  <div class="seis"><svg viewBox="0 0 96 30" width="80mm">${tampa('M', 15, 15)}${tampa('W', 48, 15)}${tampa('Z', 81, 15)}</svg><p><b>O traço fica embaixo.</b> Sem ele, o M virado parece W, e o N de lado parece Z.</p></div>
  <h2>Conferir com o celular</h2><ul class="tp"><li>O aplicativo é o mesmo do jogo dos números. Ele reconhece a folha sozinho.</li><li>Ele mostra a palavra que saiu e dá uma pista sobre a primeira letra errada, sem contar a resposta.</li><li>Erro mais comum: andar para a frente. Para decifrar, é preciso voltar.</li></ul>
  <h2>O que se aprende</h2><ul class="tp"><li><b>Computação:</b> cifra, chave, algoritmo e teste de todas as chaves.</li><li><b>Matemática:</b> operação inversa e contagem que dá a volta, como no relógio.</li><li><b>Conversa:</b> a fase 6 foi quebrada sem a chave. São só 25 chaves. Esse segredo é seguro?</li><li>Sugestão: do 3º ao 7º ano. As palavras não levam acento nem ç.</li></ul></section>`;

const EXTRA = [...'AEIOAEOSRA'], KIT = [...ABC, ...EXTRA];
const adesivos = `<section class="page"><h1 class="tit">Adesivos para recortar</h1><p class="sub">Uma folha para cada grupo. Imprima em tamanho real (100%).</p>
  <svg style="margin-top:8mm" viewBox="0 0 186 186" width="186mm" height="186mm">${KIT.map((d, i) => `<g transform="translate(${15.5 + (i % 6) * 31},${15 + Math.floor(i / 6) * 31})"><circle r="12.500" fill="#fff" stroke="#9aa1a6" stroke-width=".35" stroke-dasharray="1.400 1"/>${num(d)}</g>`).join('')}</svg>
  <div class="recorte" style="margin:6mm 0 0"><div><b>1</b><p>Recorte na linha tracejada.</p></div><div><b>2</b><p>Cole bem no meio da tampinha.</p></div><div><b>3</b><p>O traço preto fica sempre embaixo.</p></div></div><p class="sub" style="margin-top:6mm;font-size:4.500mm">As dez últimas são de reserva, para inventar outras palavras.</p></section>`;

/* ---------- roda para montar: dois discos ---------- */
function disco(R, r, s, cor, f, dentro) { let o = `<svg viewBox="${-R - .5} ${-R - .5} ${2 * R + 1} ${2 * R + 1}" width="${2 * R + 1}mm"><circle r="${R}" fill="${f}" stroke="#9aa1a6" stroke-width=".4" stroke-dasharray="1.600 1.100"/>`; for (let i = 0; i < 26; i++) { const [a, b] = pol(dentro, i + .5), [c, d] = pol(R - .4, i + .5), [x, y] = pol(r, i); o += `<path d="M${a} ${b}L${c} ${d}" stroke="#fff" stroke-width=".7"/>` + tx(x, y, s, ABC[i], cor, 800, i / 26 * 360); } return o; }
const mont = `<section class="page monte"><h1 class="tit">Monte a sua roda</h1><div class="ds"><div>${disco(66, 57.5, 10.5, LIN, FUND, 49)}<circle r="49" fill="#fff"/><circle r="1.200" fill="${TINTA}"/>${tx(0, -14, 6, 'secreta', LIN, 600)}</svg></div>
  <div class="d2">${disco(48, 41, 8.6, TINTA, FUNO, 34)}<circle r="34" fill="#fff"/><circle r="1.200" fill="${TINTA}"/>${tx(0, -12, 6, 'original', COL, 600)}</svg><ol><li><b>1</b>Recorte os dois discos.</li><li><b>2</b>Ponha o menor em cima do maior.</li><li><b>3</b>Prenda no ponto do meio com um colchete.</li><li><b>4</b>Chave 3: ponha o A de dentro embaixo do D.</li></ol></div></div></section>`;

const gab = `<section class="page gab"><h1 class="tit">Gabarito</h1>${F.map(f => `<div class="g gc"><div><span>${f.m ? `Fase ${f.k}, ${C.MUNDOS_C[f.m]}` : 'Exemplo'}</span><h2>${f.r}</h2></div><div class="gp">${[...f.s].map((x, i) => `<div><span class="pg" style="color:${LIN}">${x}</span><b>${f.r[i]}</b></div>`).join('')}</div><p>Chave ${f.ch}</p></div>`).join('')}</section>`;

/* ---------- fases 7 a 50 ---------- */
const X = C.MAIS.c, de = m => X.filter(f => f.m === m), VAZIA = '      ';
const livre = `<section class="page fase">${topoLivre('Mundo de César', ['Fase', 'Chave'], `<div class="gi"><div><span>secreta</span>${palavra({ s: VAZIA }, 24)}<span>original</span></div></div>`)}
  <div class="pt"><b>Coloque a tradução aqui</b><span>uma tampinha por letra ${seta}</span></div>${zona({ n: C.LIVRES[1].n, s: VAZIA, r: '' })}<footer>${LOGO}<span>Terminou? Confira com a câmera do celular.</span></footer></section>`;
const mais = lista('Mais segredos', [['Roda e chave', 'Gire a roda até a chave.', [...de(1), ...de(2)]], ['Contar', 'Sem roda. Volte no alfabeto.', de(3)]].map(([a, b, l]) => grupo(a, b, l.map(f => item(f, f.s, 'chave ' + f.ch)))).join('') + grupo('Detetive', 'Ache a chave. A pista ajuda.', de(4).map(f => item(f, f.s, f.pista)), 2));
const gab2 = lista('Gabarito, fases 7 a 50', `<div class="gb">${grupo('', '', X.map(f => item(f, f.r, 'chave ' + f.ch)))}</div>`);

const css = `.lis .gb h2{display:none}.li em{display:grid;place-items:center;color:${CINZA}}.cab2{display:flex;justify-content:space-between;color:${CINZA};font-size:4.300mm;line-height:1;margin-bottom:-2mm}.ras{width:48mm}
.gde{display:flex;justify-content:center;gap:9mm;margin-top:5mm}.gde div{display:grid;justify-items:center;gap:2.500mm}.gde i,.sg i{display:grid;place-items:center;border:.7mm solid;border-radius:4mm;font-weight:800;line-height:1}
.gi{width:186mm;display:flex;flex-direction:column;justify-content:space-evenly;align-items:center}.gi>div:last-child{text-align:center}.gi span{color:${CINZA};font-size:5mm;line-height:1}.gi .gde{margin:3mm 0;gap:7mm}.cv{display:flex;align-items:center;gap:7mm}.cv i{display:grid;place-items:center;width:34mm;height:34mm;border-radius:50%;background:var(--mu);color:#fff;font:700 19mm/1 Sora;letter-spacing:-.04em}.cv p{font-size:6mm;line-height:1.3;color:${CINZA}}.cv p b{display:block;font:700 10.500mm/1.15 Sora;letter-spacing:-.04em;color:${TINTA}}
.ct{width:186mm;display:flex;flex-direction:column;justify-content:space-between;padding:2mm 0 5mm}.fx{display:grid;gap:1.500mm}.fx div{display:grid;grid-template-columns:repeat(13,1fr);gap:1.300mm}.fx b{height:12.500mm;border-radius:2.600mm;background:#f1f4f5;display:grid;place-items:center;font:700 8.400mm/1 Gabarito}
.volte{display:flex;align-items:center;gap:6mm}.volte strong{font:800 16mm/1 Gabarito;color:${COL}}.volte p{font-size:5.600mm;line-height:1.3;color:${CINZA}}.arcos svg{margin-bottom:.6mm}
.dd{display:flex;justify-content:space-between;align-items:flex-start;margin-top:5mm}.dd>div{width:90mm}.dd p{color:${CINZA};font-size:5mm;line-height:1.35}.sg{display:flex;gap:2.500mm;margin-top:8mm}.det{justify-content:flex-start}
table{border-collapse:separate;border-spacing:1.500mm}th{font:500 5mm/1 Gabarito;color:${CINZA};padding-right:3mm;text-align:right}td{width:14mm;height:8.900mm;border:.45mm solid #b9c2c7;border-radius:2mm;text-align:center;font:700 6.200mm/1 Gabarito}
.jogar .um{margin-bottom:6mm}.jogar .tit{margin:4mm 0 5mm}.jogar .ex p{font-size:6mm}.jogar .ex strong{font-size:30mm}.jogar .passos{margin-bottom:6mm}
.ds{display:grid;gap:7mm}.monte .tit{margin-bottom:5mm}.ds>div:first-child svg{margin:auto}.d2{display:flex;align-items:center;gap:9mm}.d2 li{display:flex;gap:4mm;align-items:center;font-size:5.200mm;line-height:1.25;margin-bottom:5mm}.d2 li b{font:800 10mm/1 Gabarito;color:${LIN};width:7mm;flex:none}.d2 svg{flex:none}`;
imprimir('c', [jogar, prof, adesivos, mont, fase(F[0], true), ...F.slice(1).map(f => fase(f)), livre, mais, gab, gab2], OUT, PREV, [['letras-vazia', fase({ ...F[0], d: 'Ache a letra secreta fora. Leia a original dentro.' })]], css);
