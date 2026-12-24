// Gera a apostila de teste (HTML -> PDF A4) e as prévias em PNG.
// Uso: node apostila.js saida.pdf [pasta das prévias]
const fs = require('fs'), path = require('path'), { chromium } = require('playwright');
const C = require('./cifra.js'), F = C.FASES;
const [, , OUT, PREV] = process.argv;
const fonte = f => fs.readFileSync(path.join(__dirname, 'fontes', f)).toString('base64');
const TINTA = '#14191d', CINZA = '#5a646c', LIN = '#0b6e75', COL = '#e2590e';
const TONS = ['#d8262c', '#1a62c9', '#f3f3f1', '#17915a', '#f2b90f', '#2b2e33', '#e8751a', '#7a4bb0'];

/* ---------- peças ---------- */
const num = (d, k = 1) => `<g transform="scale(${k})"><text y="5.4" font-size="18.5" text-anchor="middle" fill="#111" font-family="Fredoka" font-weight="700">${d}</text><rect x="-5.600" y="7.300" width="11.2" height="1.900" rx=".7" fill="#111"/></g>`;
const img = n => `data:image/webp;base64,${fs.readFileSync(path.join(__dirname, 'img', n + '.webp')).toString('base64')}`;
const LOGO = fs.readFileSync(path.join(__dirname, '../imagens/logo.svg'), 'utf8').replace('<svg ', '<svg class="logo" ');
// tampinha em 3D (render), com 28 mm de largura quando r = 14
const tampa = (d, x, y, _cor, r = 14) => `<image href="${img('tampa' + d)}" x="${x - r * 1.03}" y="${y - r * 1.04}" width="${r * 2.06}" height="${r * 2.12}"/>`;
const marca = (id, x, y) => { const u = C.MARCA / 6, b = C.BITS[id]; let o = `<rect x="${x}" y="${y}" width="${C.MARCA}" height="${C.MARCA}" fill="#000"/>`; for (let i = 0; i < 16; i++) if (b >> (15 - i) & 1) o += `<rect x="${x + (1 + i % 4) * u - .02}" y="${y + (1 + (i >> 2)) * u - .02}" width="${u + .04}" height="${u + .04}" fill="#fff"/>`; return o; };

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

const seta = '<svg viewBox="0 0 20 8" width="9mm" height="3.600mm"><path d="M1 4h17M14.500 1 18 4l-3.500 3" fill="none" stroke="currentColor" stroke-width="1.400" stroke-linecap="round" stroke-linejoin="round"/></svg>';
function zona(f, pares = []) { const letras = f.m === 3 ? [] : [...f.r], n = f.m === 3 ? 6 : letras.length; let o = '<svg class="zona" viewBox="0 0 210 297" width="210mm" height="297mm">';
  C.MARCAS.forEach(([x, y], c) => o += marca(4 * f.n + c, x, y));
  C.LUGARES.forEach((p, k) => { const lin = k % 2 === 0, par = k >> 1, usa = par < n, d = pares[par] && pares[par][k % 2];
    if (lin) { const mx = (p.x + C.LUGARES[k + 1].x) / 2; if (letras[par]) o += `<text x="${mx}" y="${p.y - 16.4}" font-size="8" text-anchor="middle" font-weight="700" fill="${TINTA}">${letras[par]}</text>`; }
    o += `<circle cx="${p.x}" cy="${p.y}" r="14.600" fill="#fff" stroke="${usa ? (lin ? LIN : COL) : '#d3d8db'}" stroke-width=".55" stroke-dasharray="2.65 1.935"/>`;
    if (usa) o += `<text x="${p.x}" y="${p.y + 1.700}" font-size="5" text-anchor="middle" fill="${lin ? '#8fbcbf' : '#f0b18f'}" font-weight="500">${lin ? 'linha' : 'coluna'}</text>`;
    if (d) o += tampa(d, p.x + [.3, -.4, .2, -.1][k % 4], p.y + [-.2, .3, .4, -.3][k % 4], TONS[k % TONS.length]); });
  return o + '</svg>'; }

function fase(f, resolvida) { const nome = f.m ? `Fase <b>${f.n}</b>` : 'Exemplo', sob = f.m === 3 ? 'Decifre e responda' : f.m === 4 ? 'Ache o erro' : 'Cifre a palavra';
  return `<section class="page fase"><div class="ftop"><div><div class="mundo">${f.m ? `<b>Mundo ${f.m}</b><span>${C.MUNDOS[f.m]}</span>` : '<b>Criptampa</b><span>Mensagens secretas</span>'}</div><h1>${nome}</h1></div>
  <div class="alvo"><span>${sob}</span><strong>${f.m === 3 ? '?' : f.r}</strong></div></div><p class="dica">${f.d}</p>
  <div class="meio">${grade(f.ch, 17.2)}${rascunho(f, resolvida)}</div>
  <div class="pt"><b>${f.m === 3 ? 'Responda aqui' : 'Coloque as tampinhas aqui'}</b><span>da esquerda para a direita ${seta}</span></div>${zona(f, resolvida ? C.cifrar(f.r, f.ch) : [])}
  <footer>${LOGO}<span>${resolvida ? 'Monte com tampinhas de verdade para conferir.' : 'Terminou? Confira com a câmera do celular.'}</span></footer></section>`; }

/* ---------- como jogar ---------- */
const BO = C.cifrar('B', C.SIMPLES)[0];
const jogar = `<section class="page jogar"><div class="cab">${LOGO}<span>Mensagens secretas com tampinhas</span></div><h1 class="tit">Como jogar</h1>
  <div class="um"><div>${grade(C.SIMPLES, 12.2, BO)}</div><div class="ex"><p>Onde está o</p><strong>B</strong><ul><li><i style="background:${LIN}">1</i>linha</li><li><i style="background:${COL}">2</i>coluna</li></ul></div></div>
  <ol class="passos"><li><svg viewBox="0 0 56 34">${tampa(1, 14.5, 17, TONS[1])}${tampa(2, 42, 17, TONS[4])}</svg><h3>1. Monte</h3><p>Duas tampinhas para cada letra: linha e coluna.</p></li>
  <li><svg viewBox="0 0 56 34"><rect x="17" y="0" width="22" height="34" rx="3.500" fill="${TINTA}"/><rect x="18.600" y="3" width="18.800" height="28" rx="1.200" fill="#fff"/>${tampa(1, 23.400, 17, TONS[1], 4)}${tampa(2, 32.600, 17, TONS[4], 4)}<path d="M20.500 11v-3h3M35.500 11v-3h-3M20.500 23v3h3M35.500 23v3h-3" stroke="${LIN}" stroke-width=".9" fill="none"/></svg><h3>2. Aponte a câmera</h3><p>Olhe de cima, com os quatro quadrados pretos aparecendo.</p></li>
  <li><svg viewBox="0 0 56 34"><image href="${img('aberto')}" x="14" y="0" width="28" height="34"/></svg><h3>3. Abra o cadeado</h3><p>Acertou? O cadeado abre!</p></li></ol>
  <h2>Quatro mundos</h2><ul class="mundos"><li><img alt="" src="${img('m1')}"><h3>Cifrar</h3><p>Troque letras por números.</p></li><li><img alt="" src="${img('m2')}"><h3>Chave</h3><p>Os números da grade mudam.</p></li><li><img alt="" src="${img('m3')}"><h3>Decifrar</h3><p>Troque números por letras.</p></li><li><img alt="" src="${img('m4')}"><h3>Detetive</h3><p>Descubra o par errado.</p></li></ul></section>`;

/* ---------- professor ---------- */
const FIG = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9], KIT = [0, 0, 1, 1, 1, 2, 2, 2, 3, 3, 3, 4, 4, 5, 5, 5, 6, 6, 7, 7, 8, 8, 9, 9];
const prof = `<section class="page prof"><h1 class="tit">Para o professor</h1>
  <div class="hist"><img alt="" src="${img('tocha')}"><div><h2>Quem foi Políbio?</h2><p>Um historiador grego que viveu há mais de 2.100 anos. Ele descreveu como enviar mensagens de longe com tochas: as da esquerda diziam em qual tábua procurar, e as da direita, qual letra. Aqui, as tochas viraram tampinhas.</p></div></div>
  <h2>Preparar</h2><ul class="tp"><li>Cada grupo usa <b>22 tampinhas</b>: duas de cada número, e três do 1 e do 3.</li><li>Pode ser tampinha de garrafa PET de <b>qualquer cor</b>. O aplicativo lê só o desenho.</li><li>Cole os adesivos da próxima página, bem no meio. O aplicativo lê número impresso melhor que número escrito à mão.</li></ul>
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

const css = `${[400, 500, 600, 700, 800].map(p => `@font-face{font-family:Gabarito;font-weight:${p};src:url(data:font/woff2;base64,${fonte(`gabarito-${p}.woff2`)}) format('woff2')}`).join('')}
@font-face{font-family:Fredoka;font-weight:700;src:url(data:font/woff2;base64,${fonte('fredoka-700.woff2')}) format('woff2')}
@page{size:A4;margin:0}*{box-sizing:border-box;margin:0;padding:0}
body{font:400 4.500mm/1.38 Gabarito,sans-serif;color:${TINTA};-webkit-print-color-adjust:exact;print-color-adjust:exact}
b{font-weight:600}.logo{color:${TINTA};flex:none}ul,ol{list-style:none}svg{display:block}svg text{font-family:Gabarito}svg text[font-family=Fredoka]{font-family:Fredoka}u,s,em,i{text-decoration:none;font-style:normal}
.page{width:210mm;height:297mm;padding:13mm 12mm 0;page-break-after:always;position:relative;overflow:hidden;background:#fff}
.tit{font:800 17mm/1 Gabarito;letter-spacing:-.4mm;margin-bottom:8mm}h2{font:700 7.400mm/1.1 Gabarito;letter-spacing:-.1mm;margin-bottom:4mm}h3{font:700 5.600mm/1.15 Gabarito}.sub{color:${CINZA};font-size:4.900mm}
.mundo{display:flex;align-items:center;gap:3mm;font-size:5.200mm;line-height:1}.mundo b{background:${LIN};color:#fff;border-radius:2mm;padding:1.700mm 3mm 1.900mm}.mundo span{color:${CINZA}}
footer{position:absolute;left:28mm;right:28mm;top:281mm;display:flex;align-items:center;justify-content:space-between;color:${CINZA};font-size:4.300mm}footer .logo{height:9mm;margin:-3.500mm 0 -1.600mm}
.fase{padding-top:11mm}.ftop{display:flex;justify-content:space-between;align-items:flex-start}
.fase h1{font:800 21mm/.95 Gabarito;letter-spacing:-.7mm;margin:2.600mm 0 1.600mm -.8mm}.fase h1 b{font-weight:800;color:${LIN}}
.dica{font-size:5.200mm;line-height:6.500mm;color:${CINZA};white-space:nowrap}
.alvo{text-align:right}.alvo span{display:block;color:${CINZA};font-size:4.900mm;line-height:1;margin-top:1.800mm}.alvo strong{display:block;font:800 21mm/.95 Gabarito;letter-spacing:.6mm;margin-top:3.500mm}
.meio{position:absolute;left:12mm;right:12mm;top:54mm;height:122.500mm;display:flex;justify-content:space-between;align-items:stretch}
.ras{width:50mm;display:flex;flex-direction:column;justify-content:center;gap:6mm;padding-top:17mm}.li{display:flex;align-items:center;gap:2.500mm}.li b{font:800 14mm/1 Gabarito;width:15mm}.li em{flex:1}.li i{display:grid;place-items:center;border:.7mm solid;border-radius:3mm;font-weight:700;line-height:1;flex:none}
.ras.q{gap:7mm}.pal{display:flex;gap:3mm}.pal div{width:14.500mm;text-align:center}.pal b{display:block;font:800 10mm/1 Gabarito;letter-spacing:.3mm}.pal s{display:block;height:10mm;border-bottom:.6mm solid #8b959b}
.pt{position:absolute;left:26mm;right:26mm;top:183.500mm;height:9mm;display:flex;align-items:center;justify-content:space-between}.pt b{font:700 6.400mm/1 Gabarito}.pt span{display:flex;align-items:center;gap:2mm;color:${CINZA};font-size:4.300mm}
.zona{position:absolute;left:0;top:0}
.jogar .tit{margin:5mm 0 7mm;font-size:15mm}.um{display:flex;justify-content:space-between;align-items:center;margin-bottom:7mm}.ex{width:72mm;text-align:center}.ex p{font-size:7mm;color:${CINZA}}.ex strong{display:block;font:800 40mm/1 Gabarito}.ex ul{display:flex;justify-content:center;gap:5mm;margin-top:3mm}.ex li{font-size:5mm;color:${CINZA}}.ex i{display:grid;place-items:center;width:22mm;height:22mm;border-radius:6mm;color:#fff;font:800 15mm/1 Gabarito;margin-bottom:1.500mm}
.passos{display:grid;grid-template-columns:repeat(3,1fr);gap:7mm;margin-bottom:8mm}.passos svg{width:100%;margin-bottom:3mm}.passos p,.mundos p{color:${CINZA};line-height:1.3;margin-top:.8mm}
.mundos{display:grid;grid-template-columns:repeat(4,1fr);gap:6mm}.mundos img{width:36mm;height:36mm;margin:-5mm 0 -3mm -2mm}.cab{display:flex;align-items:flex-end;justify-content:space-between;color:${CINZA};font-size:5.200mm;line-height:1}.cab .logo{height:13mm}
.hist{display:flex;gap:8mm;align-items:center;margin-bottom:8mm}.hist img{flex:none;width:46mm;margin:-6mm -2mm -4mm -6mm}.hist h2{margin-bottom:2mm}.hist p{color:${CINZA};font-size:4.700mm}
.tp{margin-bottom:7mm}.tp li{padding-left:5mm;position:relative;margin-bottom:1.600mm;line-height:1.3}.tp li:before{content:'';position:absolute;left:0;top:2mm;width:2mm;height:2mm;border-radius:50%;background:${LIN}}
.seis{display:flex;align-items:center;gap:7mm;margin:-1mm 0 8mm}.seis p{font-size:5mm}.seis svg{flex:none}
.recorte{display:grid;grid-template-columns:repeat(3,1fr);gap:6mm;margin:9mm 0 10mm}.recorte div{display:flex;gap:3mm;align-items:center}.recorte b{font:800 11mm/1 Gabarito;color:${LIN}}.recorte p{line-height:1.2}
.todas p{color:${CINZA};text-align:center;margin-top:1mm}
.g{display:grid;grid-template-columns:52mm 1fr 38mm;align-items:center;gap:4mm;padding:4.500mm 0;border-bottom:.3mm solid #d9dde0}.g span{color:${CINZA}}.g h2{font:800 9mm/1 Gabarito;margin:1mm 0 0}.g p{color:${CINZA};line-height:1.25}.gp{display:flex;gap:5mm}.gp div{text-align:center}.gp b{color:${CINZA}}.pg{font:800 9mm/1 Gabarito;letter-spacing:.3mm}`;

(async () => {
  const pag = [jogar, prof, adesivos, fase(F[0], true), ...F.slice(1).map(f => fase(f)), gab];
  const doc = c => `<!doctype html><html lang="pt-BR"><meta charset="utf-8"><title>Criptampa</title><style>${css}</style><body>${c}</body></html>`;
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 794, height: 1123 }, deviceScaleFactor: 2 });
  const abrir = async h => { await p.setContent(h, { waitUntil: 'load' }); await p.evaluate(() => document.fonts.ready); };
  if (PREV) { fs.mkdirSync(PREV, { recursive: true });
    const vazia = { ...F[0], d: 'Primeiro a linha, depois a coluna.' }, chave = { ...F[3], n: 0, r: 'BOLA', m: 2, d: 'Os números da grade mudaram. O código também.' };
    for (const [n, h] of [['bola-vazia', fase(vazia)], ['bola-resolvida', fase(F[0], true)], ['bola-chave', fase({ ...chave }, true).replace(/Fase <b>0<\/b>/, 'Exemplo')]]) { await abrir(doc(h)); await p.screenshot({ path: path.join(PREV, n + '.png') }); } }
  await abrir(doc(pag.join('')));
  // nada pode passar da borda da página
  const fora = await p.evaluate(() => [...document.querySelectorAll('.page')].flatMap((s, i) => { const q = s.getBoundingClientRect(); return [...s.querySelectorAll('p,h1,h2,h3,li,b,span,strong,footer,i,svg:not(.zona)')].filter(e => { const r = e.getBoundingClientRect(); return r.width && (r.right > q.right - 30 || r.bottom > q.bottom - 25 || r.left < q.left + 30); }).map(e => `pág ${i + 1}: ${e.tagName} ${e.textContent.trim().slice(0, 30)}`); }));
  console.log(fora.length ? fora : 'margens ok');
  await p.pdf({ path: OUT, printBackground: true, preferCSSPageSize: true }); await b.close(); console.log(OUT, (fs.statSync(OUT).size / 1e6).toFixed(2) + ' MB');
})();
