// Monta o site: node montar.js -> ../index.html (figuras em img/, dados pesados em dados/)
// node montar.js --unico ARQUIVO -> tudo em um arquivo só, que abre sem internet e sem pasta (menos a câmera das mãos)
const fs = require('fs'), p = require('path'), J = f => p.join(__dirname, f), R = f => fs.readFileSync(J(f), 'utf8'), b = f => fs.readFileSync(J(f)).toString('base64');
const UNICO = process.argv[2] === '--unico' ? p.resolve(process.argv[3]) : null, C = require('../gerador/cifra.js'), v = x => require('crypto').createHash('md5').update(x).digest('hex').slice(0, 8);
let h = R('modelo.html'); const por = (a, x) => { if (!h.includes(a)) throw Error(a); h = h.replace(a, () => x); };
por('/*FONTES*/', [['Gabarito', 400], ['Gabarito', 600], ['Gabarito', 700], ['Gabarito', 800], ['Fredoka', 700], ['Sora', 700]].map(([n, w]) => `@font-face{font-family:${n};font-weight:${w};src:url(data:font/woff2;base64,${b(n === 'Sora' ? '../imagens/sora-700.woff2' : `../gerador/fontes/${n.toLowerCase()}-${w}.woff2`)}) format('woff2')}`).join('\n'));
// o ?v= muda quando a figura muda: o navegador guarda a antiga sem risco de misturar
const IM = n => UNICO ? 'data:image/webp;base64,' + b(`img/${n}.webp`) : `app/img/${n}.webp?v=${v(fs.readFileSync(J(`img/${n}.webp`)))}`;
por('/*IMAGENS*/', [...'0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ'].map(n => `.t${n}{background-image:url(${IM('tampa' + n)})}`).join('\n'));
por('/*LOGO*/', R('../imagens/logo.svg')); por('{{fechado}}', IM('fechado'));
por('/*IMG*/{}', JSON.stringify(Object.fromEntries(['fechado', 'aberto', 'hero', 'heroc', 'herom', 'hero_p', 'heroc_p', 'herom_p', 'tocha', 'louros', 'm1', 'm2', 'm3', 'm4', 'c1', 'c2', 'c3', 'c4', 'g1', 'g2', 'g3', 'g4', ...[1, 2, 3, 4, 5].flatMap(n => ['e' + n, 'd' + n]), ...[...C.PARADAS].map(x => 's' + x)].map(n => [n, IM(n)]))));
por('/*CIFRA*/', R('../gerador/cifra.js')); por('/*LEITOR*/', R('../leitor/leitor.js')); por('/*MAOS*/', R('../leitor/maos.js')); por('/*PESOS_MAOS*/null', R('../leitor/pesos-maos.json'));
const EX = q => [`exemplo-${q}certa`, `exemplo-${q}erro`], foto = n => 'data:image/jpeg;base64,' + b(n + '.jpg'); por('/*MINIS*/{}', JSON.stringify({ p: EX('').map(n => IM(n + '_p')), c: EX('letras-').map(n => IM(n + '_p')) }));
// o que pesa e só serve em alguns momentos vem depois, como programa (assim funciona até abrindo o arquivo direto)
const DADOS = { pesos: `[${R('../leitor/pesos.json')},${R('../leitor/pesos-letras.json')}]`, exp: JSON.stringify(EX('').map(foto)), exc: JSON.stringify(EX('letras-').map(foto)) }, linha = n => `DADOS.${n}=${DADOS[n]};`;
if (!UNICO) { fs.mkdirSync(J('dados'), { recursive: true }); for (const n in DADOS) fs.writeFileSync(J(`dados/${n}.js`), linha(n)); }
por('/*DADOS*/', UNICO ? Object.keys(DADOS).map(linha).join('\n') : ''); por('/*ONDE*/{}', JSON.stringify(UNICO ? {} : Object.fromEntries(Object.keys(DADOS).map(n => [n, `app/dados/${n}.js?v=${v(linha(n))}`]))));
const FO = (pdf, nome, capa) => { const d = fs.readFileSync(J('../' + pdf)); return { pdf, nome, capa: IM(capa), pag: Math.max(...[...d.toString('latin1').matchAll(/\/Count (\d+)/g)].map(x => +x[1])), mb: Math.round(d.length / 1e6) }; };
por('/*FOLHAS*/{}', JSON.stringify({ p: FO('apostila-numeros.pdf', 'Números', 'capa-p'), m: FO('apostila-maos.pdf', 'Mãos', 'capa-m'), c: FO('apostila-cesar.pdf', 'de César', 'capa-c') }));
fs.writeFileSync(UNICO || J('../index.html'), h); console.log((h.length / 1e3).toFixed(0) + ' kB');
