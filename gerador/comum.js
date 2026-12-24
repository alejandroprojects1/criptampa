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

// monta o PDF e as prévias; avisa se algo passar da borda da página
async function imprimir(pag, OUT, PREV, previas, extra = '') {
  const doc = c => `<!doctype html><html lang="pt-BR"><meta charset="utf-8"><title>Criptampa</title><style>${css}${extra}</style><body>${c}</body></html>`;
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 794, height: 1123 }, deviceScaleFactor: 2 });
  const abrir = async h => { await p.setContent(h, { waitUntil: 'load' }); await p.evaluate(() => document.fonts.ready); };
  if (PREV) { fs.mkdirSync(PREV, { recursive: true }); for (const [n, h] of previas) { await abrir(doc(h)); await p.screenshot({ path: path.join(PREV, n + '.png') }); } }
  await abrir(doc(pag.join('')));
  const fora = await p.evaluate(() => [...document.querySelectorAll('.page')].flatMap((s, i) => { const q = s.getBoundingClientRect(); return [...s.querySelectorAll('p,h1,h2,h3,li,b,span,strong,footer,i,svg:not(.zona)')].filter(e => { const r = e.getBoundingClientRect(); return r.width && (r.right > q.right - 30 || r.bottom > q.bottom - 25 || r.left < q.left + 30); }).map(e => `pág ${i + 1}: ${e.tagName} ${e.textContent.trim().slice(0, 30)}`); }));
  console.log(fora.length ? fora : 'margens ok');
  await p.pdf({ path: OUT, printBackground: true, preferCSSPageSize: true }); await b.close(); console.log(OUT, (fs.statSync(OUT).size / 1e6).toFixed(2) + ' MB');
}
module.exports = { C, TINTA, CINZA, LIN, COL, num, img, LOGO, tampa, marca, seta, imprimir };
