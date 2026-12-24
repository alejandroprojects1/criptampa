// Jogo das mãos: node maos.js pasta [fase]. Joga sem câmera e com uma câmera simulada (figuras das mãos), e confere que nada sai para a rede
const { chromium } = require('playwright'), C = require('../gerador/cifra.js'), [, , P, SO] = process.argv;
(async () => { const s = await require('./servir.js')(), b = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] }), cx = await b.newContext({ viewport: { width: 390, height: 844 } }), p = await cx.newPage(), fora = [], erros = [];
  cx.on('request', r => { if (!/^(data|blob):/.test(r.url()) && !r.url().startsWith(s.url)) fora.push(r.url()); }); p.on('pageerror', e => erros.push(e.message));
  await p.addInitScript(() => { const c = document.createElement('canvas'); c.width = 640; c.height = 480; const g = c.getContext('2d'); window.cena = null; const pinta = () => { g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#b9c4c0'; g.fillRect(0, 0, 640, 480); g.setTransform(-1, 0, 0, 1, 640, 0); (window.cena || []).forEach(([m, x, l]) => g.drawImage(m, x, 60 + Math.sin(performance.now() / 300) * 2, l, l)); };
    window.poe = async a => { const o = []; for (const [n, x, l] of a) { const m = new Image(); m.src = '/gerador/img/' + n + '.webp'; await m.decode(); o.push([m, x, l]); } window.cena = o; pinta(); };
    setInterval(pinta, 50); Object.defineProperty(navigator, 'mediaDevices', { value: { getUserMedia: async () => c.captureStream(20) } }); });
  const ok = (c, m) => { console.log((c ? 'ok   ' : 'ERRO ') + m); if (!c) process.exitCode = 1; }, abre = async n => { await p.goto(s.url + '?' + Math.random() + '#maos'); await p.click(`.fases [data-n="${n}"]`); };
  for (const f of C.MAOS.filter(f => !SO || f.k === +SO)) {
    await abre(f.n); if (P) await p.screenshot({ path: `${P}/maos-${f.k}.png`, fullPage: true }); await p.click('[data-m=sem]');
    for (let i = 0; i < f.r.length; i++) { if (f.modo === 'cifrar') { await p.click(`[data-e="${f.s[i][0]}"]`); await p.click(`[data-r="${f.s[i][1]}"]`); await p.waitForTimeout(1050); } else { await p.click(`[data-s="${f.r[i]}"]`); await p.waitForTimeout(650); } if (P && i === 1) await p.screenshot({ path: `${P}/maos-${f.k}-sem.png`, fullPage: true }); }
    ok(await p.waitForSelector('#fest:not([hidden])', { timeout: 3000 }).then(() => 1, () => 0), `fase ${f.k} sem câmera`);
    await abre(f.n); await p.click('[data-m=cam]'); await p.waitForSelector('#mvid video', { timeout: 40000 }); const t = [];
    for (let i = 0; i < f.r.length; i++) { const t0 = Date.now(); await p.evaluate(a => poe(a), f.modo === 'cifrar' ? [['e' + f.s[i][0], 0, 320], ['d' + f.s[i][1], 320, 320]] : [['s' + f.r[i], 140, 360]]);
      const foi = await p.waitForFunction(i => document.querySelectorAll('#mlets .ja').length > i || !document.querySelector('#fest').hidden, i, { timeout: 9000 }).then(() => 1, () => 0); const av = await p.evaluate(() => (document.querySelector('#mvid .av') || {}).textContent); if (P && i === 0) await p.screenshot({ path: `${P}/maos-${f.k}-cam.png`, fullPage: true }); if (!foi) { ok(0, `fase ${f.k} com câmera, letra ${f.r[i]} (${f.s[i]}): ${av}`); break; } t.push(Date.now() - t0); }
    if (t.length === f.r.length) ok(1, `fase ${f.k} com câmera, ms por letra: ${t.join(' ')}`); }
  ok(!fora.length, 'nada saiu para a rede ' + fora.slice(0, 3)); ok(!erros.length, 'sem erros ' + erros.slice(0, 3)); await b.close(); s.fim(); })();
