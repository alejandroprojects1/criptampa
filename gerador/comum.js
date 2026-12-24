// Peças das duas apostilas: fontes, cores, tampinhas, marcas dos cantos, estilo e impressão em PDF
const fs = require('fs'), path = require('path'), { chromium } = require('playwright'), C = require('./cifra.js');
const fonte = f => fs.readFileSync(path.join(__dirname, 'fontes', f)).toString('base64');
const TINTA = '#14191d', CINZA = '#5a646c', LIN = '#0b6e75', COL = '#e2590e';

/* ---------- peças ---------- */
const num = (d, k = 1) => `<g transform="scale(${k})"><text y="5.4" font-size="18.5" text-anchor="middle" fill="#111" font-family="Fredoka" font-weight="700">${d}</text><rect x="-5.600" y="7.300" width="11.2" height="1.900" rx=".7" fill="#111"/></g>`;
const img = n => `data:image/webp;base64,${fs.readFileSync(path.join(__dirname, 'img', n + '.webp')).toString('base64')}`;
const LOGO = fs.readFileSync(path.join(__dirname, '../imagens/logo.svg'), 'utf8').replace('<svg ', '<svg class="logo" ');
// tampinha em 3D (render), com 28 mm de largura quando r = 14
const tampa = (d, x, y, _cor, r = 14) => `<image href="${img('tampa' + d)}" x="${x - r * 1.03}" y="${y - r * 1.04}" width="${r * 2.06}" height="${r * 2.12}"/>`;
const marca = (id, x, y) => { const u = C.MARCA / 6, b = C.BITS[id]; let o = `<rect x="${x}" y="${y}" width="${C.MARCA}" height="${C.MARCA}" fill="#000"/>`; for (let i = 0; i < 16; i++) if (b >> (15 - i) & 1) o += `<rect x="${x + (1 + i % 4) * u - .02}" y="${y + (1 + (i >> 2)) * u - .02}" width="${u + .04}" height="${u + .04}" fill="#fff"/>`; return o; };

const seta = '<svg viewBox="0 0 20 8" width="9mm" height="3.600mm"><path d="M1 4h17M14.500 1 18 4l-3.500 3" fill="none" stroke="currentColor" stroke-width="1.400" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const css = `${[400, 500, 600, 700, 800].map(p => `@font-face{font-family:Gabarito;font-weight:${p};src:url(data:font/woff2;base64,${fonte(`gabarito-${p}.woff2`)}) format('woff2')}`).join('')}
@font-face{font-family:Fredoka;font-weight:700;src:url(data:font/woff2;base64,${fonte('fredoka-700.woff2')}) format('woff2')}
@font-face{font-family:Sora;font-weight:700;src:url(data:font/woff2;base64,${fs.readFileSync(path.join(__dirname, '../imagens/sora-700.woff2')).toString('base64')}) format('woff2')}
@page{size:A4;margin:0}*{box-sizing:border-box;margin:0;padding:0}
body{font:400 4.500mm/1.38 Gabarito,sans-serif;color:${TINTA};-webkit-print-color-adjust:exact;print-color-adjust:exact}
b{font-weight:600}.logo{color:${TINTA};flex:none}ul,ol{list-style:none}svg{display:block}svg text{font-family:Gabarito}svg text[font-family=Fredoka]{font-family:Fredoka}u,s,em,i{text-decoration:none;font-style:normal}
.page{width:210mm;height:297mm;padding:13mm 12mm 0;page-break-after:always;position:relative;overflow:hidden;background:#fff}
.tit{font:800 17mm/1 Gabarito;letter-spacing:-.4mm;margin-bottom:8mm}h2{font:700 7.400mm/1.1 Gabarito;letter-spacing:-.1mm;margin-bottom:4mm}h3{font:700 5.600mm/1.15 Gabarito}.sub{color:${CINZA};font-size:4.900mm}
.mundo{display:flex;align-items:center;gap:3mm;font-size:5.200mm;line-height:1}.mundo b{background:${LIN};color:#fff;border-radius:2mm;padding:1.700mm 3mm 1.900mm}.mundo span{color:${CINZA}}
footer{position:absolute;left:28mm;right:28mm;top:281mm;display:flex;align-items:center;justify-content:space-between;color:${CINZA};font-size:4.300mm}footer .logo{height:6.400mm}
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
.mundos{display:grid;grid-template-columns:repeat(4,1fr);gap:6mm}.mundos img{width:36mm;height:36mm;margin:-5mm 0 -3mm -2mm}.cab{display:flex;align-items:flex-end;justify-content:space-between;color:${CINZA};font-size:5.200mm;line-height:1}.cab .logo{height:9.500mm}
.hist{display:flex;gap:8mm;align-items:center;margin-bottom:8mm}.hist img{flex:none;width:46mm;margin:-6mm -2mm -4mm -6mm}.hist h2{margin-bottom:2mm}.hist p{color:${CINZA};font-size:4.700mm}
.tp{margin-bottom:7mm}.tp li{padding-left:5mm;position:relative;margin-bottom:1.600mm;line-height:1.3}.tp li:before{content:'';position:absolute;left:0;top:2mm;width:2mm;height:2mm;border-radius:50%;background:${LIN}}
.seis{display:flex;align-items:center;gap:7mm;margin:-1mm 0 8mm}.seis p{font-size:5mm}.seis svg{flex:none}
.recorte{display:grid;grid-template-columns:repeat(3,1fr);gap:6mm;margin:9mm 0 10mm}.recorte div{display:flex;gap:3mm;align-items:center}.recorte b{font:800 11mm/1 Gabarito;color:${LIN}}.recorte p{line-height:1.2}
.todas p{color:${CINZA};text-align:center;margin-top:1mm}
.g{display:grid;grid-template-columns:52mm 1fr 38mm;align-items:center;gap:4mm;padding:4.500mm 0;border-bottom:.3mm solid #d9dde0}.g span{color:${CINZA}}.g h2{font:800 9mm/1 Gabarito;margin:1mm 0 0}.g p{color:${CINZA};line-height:1.25}.gp{display:flex;gap:5mm}.gp div{text-align:center}.gp b{color:${CINZA}}.pg{font:800 9mm/1 Gabarito;letter-spacing:.3mm}`;

/* ---------- visual: cada mundo tem a sua cor. A capa é colorida, com a roda de cifra em linhas finas; as folhas ficam brancas, com um filete da cor do mundo ---------- */
// mu: cor cheia, mt: texto sobre ela, mx: a mesma cor para texto no branco, mf: fundo bem claro
const MUNDOS = { p: { nome: 'Números', sub: 'Cada letra vira duas tampinhas: linha e coluna.', mu: '#d2500a', mu2: '#bb4204', mt: '#fff', mx: '#c94a06', mf: '#fdf0e8', hero: 'hero', t: '73K9' }, c: { pre: 'Mundo de', nome: 'César', sub: 'A palavra chega em segredo. Você monta a original.', mu: '#3350c6', mu2: '#22379a', mt: '#fff', mx: '#3350c6', mf: '#edf0fc', hero: 'heroc', t: 'RQMA' }, m: { nome: 'Mãos', sub: 'As suas mãos são a cifra. A câmera confere na hora.', mu: '#ffc63a', mu2: '#f5a90f', mt: '#0d1b20', mx: '#946200', mf: '#fff7df', hero: 'herom', t: '52LV' } };
const capa = j => { const m = MUNDOS[j], livre = (r, i) => { const a = i * 2 * Math.PI / 26, x = 118 + r * Math.sin(a), y = 146 - r * Math.cos(a); return x > 142 || y > 138; }, // longe do título
  anel = (r, k, o) => [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'].map((x, i) => !livre(r, i + k) ? '' : `<text transform="rotate(${(i + k) * 360 / 26}) translate(0 ${-r})" y="1.600" font-size="5" text-anchor="middle" fill="${m.mt}" fill-opacity="${o}" style="font-family:Sora;font-weight:700">${x}</text>`).join(''),
  aro = `<svg class="zona" style="left:0;top:0" width="210mm" height="227mm" viewBox="0 0 210 227"><linearGradient id="fio" gradientUnits="userSpaceOnUse" x1="-20" y1="-45" x2="50" y2="0"><stop stop-color="${m.mt}" stop-opacity="0"/><stop offset="1" stop-color="${m.mt}" stop-opacity=".32"/></linearGradient><g transform="translate(118 146)" fill="none" stroke="url(#fio)" stroke-width=".3">${[74, 87, 100, 122, 146].map(r => `<circle r="${r}"/>`).join('')}${Array.from({ length: 104 }, (_, i) => !livre(98, i / 4 + .5) ? '' : `<path stroke="${m.mt}" stroke-opacity=".28" d="M0-100v${i % 4 ? 1.6 : 3.4}" transform="rotate(${i * 360 / 104 + 360 / 52})"/>`).join('')}<g stroke="none">${anel(92.5, 0, .5)}${anel(79.5, 3, .34)}</g></g></svg>`;
  return `<section class="page capa"><div class="cor"></div>${aro}${[...m.t].slice(0, 2).map((d, i) => { const [x, y, w, g] = [[151, 106, 26, -16], [178, 60, 42, 14], [171, 8, 24, 18]][i]; return `<img class="solta" src="${img('tampa' + d)}" style="left:${x}mm;top:${y}mm;width:${w}mm;transform:rotate(${g}deg)">`; }).join('')}
  ${LOGO}<h1>${m.pre || 'Mundo'}<br>${m.nome}</h1><p>${m.sub}</p><img class="her" src="data:image/webp;base64,${fs.readFileSync(path.join(__dirname, '../app/img', m.hero + '.webp')).toString('base64')}"><div class="nome"><span>Nome</span><u></u><span>Turma</span><u class="cu"></u></div><small>Para economizar tinta, imprima a partir da página 2.</small></section>`; };
// fases 7 a 50: listas, gabarito e o cabeçalho da folha livre
const cod = p => `<span class="cod">${p.map(([l, c]) => `<b><u style="color:${LIN}">${l}</u><u style="color:${COL}">${c}</u></b>`).join('')}</span>`;
const grupo = (nome, frase, itens, col = 3) => `<div class="gru"><h2>${nome}<span>${frase}</span></h2><ul style="grid-template-columns:repeat(${col},1fr)">${itens.join('')}</ul></div>`;
const item = (f, corpo, nota = '') => `<li><i>${f.k}</i><div>${corpo}</div>${nota ? `<small>${nota}</small>` : ''}</li>`;
const lista = (tit, c) => `<section class="page lis"><h1 class="tit">${tit}</h1>${c}</section>`;
const topoLivre = (nome, campos, meio) => `<div class="ftop"><div><div class="mundo"><b>${nome}</b><span>Fases 7 a 50</span></div><h1>Folha livre</h1></div><div class="cam">${campos.map(x => `<span>${x}</span><u></u>`).join('')}</div></div><p class="dica">Abra a fase no jogo, monte aqui e toque em Ler a folha.</p><div class="meio">${meio}</div>`;
const vis = j => { const m = MUNDOS[j]; return `:root{--mu:${m.mu};--mt:${m.mt};--mx:${m.mx};--mf:${m.mf}}
.page:not(.capa):before{content:'';position:absolute;left:0;right:0;top:0;height:3.200mm;background:var(--mu)}
.tit,.jogar .tit,.fase h1,.alvo strong,.g h2{font-family:Sora,Gabarito;font-weight:700;letter-spacing:-.045em}.tit{font-size:13.500mm}.jogar .tit{font-size:13mm}.fase h1,.alvo strong{font-size:17.500mm;line-height:1.14}.alvo strong{letter-spacing:-.01em}.g h2{font-size:7.600mm;line-height:1.180}
.lis .tit{margin-bottom:6mm}.gru{margin-bottom:6mm}.gru h2{display:flex;align-items:baseline;gap:4mm;color:var(--mx);margin-bottom:2.500mm}.gru h2 span{font:400 4.600mm/1 Gabarito;letter-spacing:0;color:${CINZA}}.gru ul{display:grid;gap:2mm 4mm}.gru li{display:flex;align-items:center;gap:2.500mm;border-radius:3mm;background:var(--mf);padding:1.800mm 2.500mm;min-height:10.500mm}.gru li i{font:700 4.400mm/1 Gabarito;color:var(--mx);width:6.500mm;flex:none}.gru li div{font:700 5.800mm/1.1 Gabarito;letter-spacing:.2mm}.gru small{margin-left:auto;font-size:4.200mm;color:${CINZA};white-space:nowrap}
.cod{display:inline-flex;gap:2mm;font:700 5.400mm/1 Gabarito}.cod b{font-weight:700}.gs{display:grid;grid-template-columns:1fr 1fr;gap:6mm 10mm}.gs>div>svg{margin:0 0 3mm}.gs h2{color:var(--mx);margin-bottom:3mm}.gs ul{display:grid;grid-template-columns:repeat(4,1fr);gap:1.500mm 2mm}.gs li{font:700 4.800mm/1.2 Gabarito}.gs li i{color:var(--mx);font-weight:600;margin-right:1.500mm;font-size:4mm}
.cam{display:grid;grid-template-columns:auto 38mm;gap:5mm 3mm;align-items:end;font:600 5.200mm/1 Gabarito;padding-top:2mm}.cam u{border-bottom:.45mm solid ${TINTA};height:7mm}.liv{width:186mm;display:flex;flex-direction:column;justify-content:center;align-items:center;gap:4mm}.liv span{color:${CINZA};font-size:5mm}.liv .r{display:flex;gap:6mm}.liv .r div{display:grid;justify-items:center;gap:3mm}.liv .r p{display:flex;gap:1mm}.liv i{display:block;border:.7mm solid #8b959b;border-radius:3.500mm;background:#fff}
.page{padding-top:16mm}.fase{padding-top:12mm}.mundo b,.cab span{background:var(--mu);color:var(--mt);font-weight:700;border-radius:4mm;padding:1.700mm 3.600mm 1.900mm}.cab{align-items:center}
.fase h1 b,.recorte b,.prof h2,.gab .g span,.jogar h2,.d2 li b{color:var(--mx)!important}.tp li:before{background:var(--mu)}
.mundos{gap:4mm}.mundos li{background:var(--mf);border-radius:5mm;padding:3mm 3mm 3.500mm 3.500mm}.mundos img{margin:-3mm 0 -1mm -1mm;width:34mm;height:34mm}
.capa{padding:19mm 16mm 0;color:${m.mt}}.capa .cor{position:absolute;left:0;top:0;right:0;height:227mm;background:linear-gradient(165deg,${m.mu2},${m.mu} 70%)}.capa>*{position:relative}.capa .zona,.capa .solta{position:absolute}.capa .logo{width:92mm;height:auto;color:${m.mt}}
.capa h1{font:700 27mm/1.02 Sora;letter-spacing:-.045em;margin:15mm 0 7mm -1mm}.capa p{font-size:7mm;line-height:1.25;max-width:120mm}.capa .her{display:block;width:196mm;margin:-2mm 0 0 -9mm}
.capa .nome{position:absolute;left:16mm;right:16mm;top:251mm;display:flex;align-items:flex-end;gap:4mm;color:${TINTA};font:700 6.500mm/1 Gabarito}.capa .nome u{flex:1;border-bottom:.5mm solid ${TINTA};height:7mm}.capa .nome .cu{flex:.35}.capa small{position:absolute;left:16mm;top:271mm;font-size:4.300mm;color:${CINZA}}`; };

// monta o PDF e as prévias; avisa se algo passar da borda da página
async function imprimir(mundo, pag, OUT, PREV, previas, extra = '') {
  pag = [capa(mundo), ...pag]; extra += vis(mundo);
  const doc = c => `<!doctype html><html lang="pt-BR"><meta charset="utf-8"><title>Criptampa</title><style>${css}${extra}</style><body>${c}</body></html>`;
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 794, height: 1123 }, deviceScaleFactor: 2 });
  const abrir = async h => { await p.setContent(h, { waitUntil: 'load' }); await p.evaluate(() => document.fonts.ready); };
  if (PREV) { fs.mkdirSync(PREV, { recursive: true }); for (const [n, h] of previas) { await abrir(doc(h)); await p.screenshot({ path: path.join(PREV, n + '.png') }); } }
  await abrir(doc(pag.join('')));
  const fora = await p.evaluate(() => [...document.querySelectorAll('.page')].flatMap((s, i) => { const q = s.getBoundingClientRect(); return [...s.querySelectorAll('p,h1,h2,h3,li,b,span,strong,footer,i,svg:not(.zona)')].filter(e => { const r = e.getBoundingClientRect(); return r.width && (r.right > q.right - 30 || r.bottom > q.bottom - 25 || r.left < q.left + 30); }).map(e => `pág ${i + 1}: ${e.tagName} ${e.textContent.trim().slice(0, 30)}`); }));
  console.log(fora.length ? fora : 'margens ok');
  await p.pdf({ path: OUT, printBackground: true, preferCSSPageSize: true }); await b.close(); console.log(OUT, (fs.statSync(OUT).size / 1e6).toFixed(2) + ' MB');
}
module.exports = { C, TINTA, CINZA, LIN, COL, num, img, LOGO, tampa, marca, seta, imprimir, cod, grupo, item, lista, topoLivre };
