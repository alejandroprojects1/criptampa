// Tela dos mundos e caminho de volta: node mundos.js pasta
const { chromium } = require('playwright'), ok = require('assert');
(async () => { const s = await require('./servir.js')(), b = await chromium.launch(), p = await b.newPage({ viewport: { width: 390, height: 844 } }), er = []; p.on('pageerror', e => er.push(e.message)); await p.goto(s.url); const v = x => p.waitForSelector(x, { timeout: 3000 }), h = () => new URL(p.url()).hash;
  ok.deepEqual(await p.$$eval('[data-j] strong', a => a.map(e => e.textContent)), ['Números', 'Mãos', 'César']);
  for (const [j, n, volta, nome] of [['p', 2, '#volta', 'Números'], ['m', 21, '#mvolta', 'Mãos'], ['c', 12, '#volta', 'César']]) {
    await p.click(`[data-j=${j}]`); await v('#nome'); ok.equal(await p.textContent('#nome'), (j === 'c' ? 'Mundo de ' : 'Mundo ') + nome); if (process.argv[2]) { await p.waitForTimeout(800); await p.screenshot({ path: `${process.argv[2]}/mundo-${j}.png`, fullPage: true }); }
    await p.click(`[data-n="${n}"]`); await v(volta); await p.click(volta); await v('#nome'); await p.click(`[data-n="${n}"]`); await v(volta); await p.goBack(); await v('#nome'); await p.goBack(); await v('#plan'); ok.equal(h(), ''); // volta do celular
    await p.click(`[data-j=${j}]`); await v('#nome'); await p.click('#casa'); await v('#plan'); ok.equal(h(), ''); }
  await p.goto(s.url + '?x#maos'); await v('#nome'); ok.equal(await p.textContent('#nome'), 'Mundo Mãos'); await p.reload(); await p.click('#casa'); await v('#plan'); await p.reload(); await v('#plan');
  await p.evaluate(() => localStorage.setItem('criptampa-feitas', '[1,2,21]')); await p.reload(); await v('#plan'); ok.deepEqual(await p.$$eval('.pts b', a => a.map(e => e.textContent)), ['2 de 50', '1 de 50', '0 de 50']); if (process.argv[2]) await p.screenshot({ path: process.argv[2] + '/mundos.png', fullPage: true });
  for (const w of [320, 760, 900, 1280]) { await p.setViewportSize({ width: w, height: 800 }); ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'largura ' + w); if (process.argv[2]) await p.screenshot({ path: `${process.argv[2]}/mundos-${w}.png` }); }
  ok.deepEqual(er, []); console.log('mundos ok'); await b.close(); s.fim(); })();
