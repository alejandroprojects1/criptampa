// Lê, pelo botão de foto do aplicativo, as duas fotos simuladas e as imagens passadas: node exemplos.js pasta [imagem...]
const { chromium, devices } = require('playwright');
(async () => { const b = await chromium.launch(), p = await (await b.newContext({ ...devices['Pixel 7'], deviceScaleFactor: 1 })).newPage(); p.on('pageerror', e => console.log('ERRO', e.message)); await p.goto('file://' + __dirname + '/../index.html');
  const ver = async n => { await p.waitForFunction(() => !document.getElementById('jogo').hidden || !document.getElementById('avi').hidden, null, { timeout: 20000 }); await p.waitForTimeout(400); console.log(n, await p.evaluate(() => [window.__criptampa.estado.t.join(''), document.getElementById('msg').textContent].join(' | '))); if (await p.isVisible('#fest')) await p.click('#fest .bt'); await p.screenshot({ path: `${process.argv[2]}/x-${n}.png`, fullPage: true }); await p.click('#volta'); };
  for (const n of [0, 1]) { await p.click(`[data-ex="${n}"]`); await ver('exemplo' + n); }
  for (const f of process.argv.slice(3)) { await p.setInputFiles('#f1', f); await ver('arquivo'); } await b.close(); })();
