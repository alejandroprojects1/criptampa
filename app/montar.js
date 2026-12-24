// Junta tudo em um arquivo só: node montar.js -> ../index.html
const fs = require('fs'), p = require('path'), R = f => fs.readFileSync(p.join(__dirname, f), 'utf8'), b = f => fs.readFileSync(p.join(__dirname, f)).toString('base64');
let h = R('modelo.html'); const por = (a, v) => { if (!h.includes(a)) throw Error(a); h = h.replace(a, () => v); };
por('/*FONTES*/', [400, 600, 700, 800].map(w => `@font-face{font-family:Gabarito;font-weight:${w};src:url(data:font/woff2;base64,${b(`../gerador/fontes/gabarito-${w}.woff2`)}) format('woff2')}`).join('\n') + `\n@font-face{font-family:Fredoka;font-weight:700;src:url(data:font/woff2;base64,${b('../gerador/fontes/fredoka-700.woff2')}) format('woff2')}` + `\n@font-face{font-family:Sora;font-weight:700;src:url(data:font/woff2;base64,${b('../imagens/sora-700.woff2')}) format('woff2')}`);
const IM = n => 'data:image/webp;base64,' + b(`img/${n}.webp`);
por('/*IMAGENS*/', [...'0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ'].map(n => `.t${n}{background-image:url(${IM('tampa' + n)})}`).join('\n') + `\n:root{--aberto:url(${IM('aberto')})}`);
por('/*LOGO*/', R('../imagens/logo.svg')); por('{{fechado}}', IM('fechado'));
por('/*IMG*/{}', JSON.stringify(Object.fromEntries(['fechado', 'aberto', 'hero', 'heroc', 'tocha', 'louros', 'm1', 'm2', 'm3', 'm4', 'c1', 'c2', 'c3', 'c4', 'herom', 'g1', 'g2', 'g3', 'g4', ...[1, 2, 3, 4, 5].flatMap(n => ['e' + n, 'd' + n]), ...[...require('../gerador/cifra.js').PARADAS].map(x => 's' + x)].map(n => [n, IM(n)]))));
por('/*CIFRA*/', R('../gerador/cifra.js')); por('/*LEITOR*/', R('../leitor/leitor.js')); por('/*MAOS*/', R('../leitor/maos.js')); por('/*PESOS_MAOS*/null', R('../leitor/pesos-maos.json')); por('/*PESOS*/null', R('../leitor/pesos.json')); por('/*PESOS_LETRAS*/null', R('../leitor/pesos-letras.json'));
const EX = p => [`exemplo-${p}certa`, `exemplo-${p}erro`].map(n => 'data:image/jpeg;base64,' + b(n + '.jpg')); por('/*EXEMPLOS*/{}', JSON.stringify({ p: EX(''), c: EX('letras-') }));
const FO = (pdf, nome, capa) => { const d = fs.readFileSync(p.join(__dirname, '..', pdf)); return { pdf, nome, capa: IM(capa), pag: Math.max(...[...d.toString('latin1').matchAll(/\/Count (\d+)/g)].map(x => +x[1])), mb: Math.round(d.length / 1e6) }; };
por('/*FOLHAS*/{}', JSON.stringify({ p: FO('apostila-numeros.pdf', 'Números', 'capa-p'), m: FO('apostila-maos.pdf', 'Mãos', 'capa-m'), c: FO('apostila-cesar.pdf', 'de César', 'capa-c') }));
fs.writeFileSync(p.join(__dirname, '../index.html'), h); console.log((h.length / 1e3).toFixed(0) + ' kB');
