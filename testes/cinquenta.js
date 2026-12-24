// Joga as 50 fases de Números e de César até o cadeado, seguindo o botão Próxima fase, e confere a folha livre: node cinquenta.js pasta
const { chromium } = require('playwright'), C = require('../gerador/cifra.js'), ok = require('assert'), P = process.argv[2];
(async () => { const b = await chromium.launch(), U = 'file://' + __dirname + '/../index.html';
  await Promise.all([['p', '#numeros'], ['c', '#cesar']].map(async ([j, h]) => { const p = await b.newPage({ viewport: { width: 320, height: 700 }, reducedMotion: 'reduce' }), er = []; p.on('pageerror', e => er.push(e.message)); await p.goto(U + h); await p.click('#jogar');
    for (let k = 1; k <= 50; k++) { const f = C[j === 'p' ? 'FASES' : 'CESAR'].concat(C.MAIS[j]).find(x => x.k === k); ok.equal((await p.evaluate(() => __criptampa.estado)).fase, f.n); ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'largura ' + f.r);
      if (P && [27, 31, 41, 50].includes(k)) await p.screenshot({ path: `${P}/k-${j}${k}.png`, fullPage: true });
      ok(!(f.m === 3 || j === 'c') || !(await p.innerText('#jogo')).includes(f.r), 'entregou ' + f.r);
      await p.evaluate(s => { for (const d of s) document.querySelector(`.tec [data-d="${d}"]`).click(); document.getElementById('conf').click(); }, j === 'p' ? C.cifrar(f.r, f.ch).join('') : f.r); ok(await p.isVisible('#fest'), f.r); ok.equal(await p.textContent('#fest .bt'), k < 50 ? 'Próxima fase' : 'Continuar'); await p.click('#fest .bt'); }
    await p.waitForSelector('.fases .ok'); ok.equal(await p.locator('.fases .ok').count(), 50); if (P) await p.screenshot({ path: `${P}/k-${j}.png`, fullPage: true });
    // folha livre: sem fase aberta, avisa; com fase aberta, confere a dela
    const L = C.LIVRES.find(x => x.j === j).n, f = C.MAIS[j][3], g = (j === 'p' ? C.cifrar(f.r, f.ch).join('') : f.r), le = () => p.evaluate(([n, g]) => __criptampa.mostrar({ fase: n, lugares: Array.from({ length: 12 }, (_, i) => ({ d: g[i] || '' })) }), [L, g]);
    await le(); ok(/folha livre/.test(await p.textContent('#avt'))); await p.click('#favi'); await p.click(`[data-n="${f.n}"]`); await le(); ok(await p.isVisible('#fest'));
    ok.deepEqual(er, []); }));
  console.log('cinquenta ok'); await b.close(); })();
