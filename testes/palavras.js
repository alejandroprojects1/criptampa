// As 50 palavras de cada mundo: tamanho, letras, tampinhas que o grupo precisa, dicas e erros. node palavras.js
const C = require('../gerador/cifra.js'), ok = require('assert'), base = { p: C.FASES, c: C.CESAR, m: C.MAOS }, ns = new Set();
const KIT = {}; [0, 0, 1, 1, 1, 2, 2, 2, 3, 3, 3, 4, 4, 5, 5, 5, 6, 6, 7, 7, 8, 8, 9, 9].forEach(d => KIT[d] = (KIT[d] || 0) + 2); // duas folhas de adesivos
for (const j of 'pcm') { const T = base[j].concat(C.MAIS[j]), F = T.filter(f => f.m); ok.equal(F.length, 50); ok.equal(new Set(T.map(f => f.r)).size, 50, j); ok.deepEqual(F.map(f => f.k), Array.from({ length: 50 }, (_, i) => i + 1));
  for (const f of T) { ok(!ns.has(f.n)); ns.add(f.n); ok.equal(C.porN(f.n), f); ok(/^[A-Z]{3,6}$/.test(f.r), f.r); }
  for (const f of C.MAIS[j]) {
    if (j === 'p') { const g = C.cifrar(f.r, f.ch), n = {}; [...g.join('')].forEach(d => n[d] = (n[d] || 0) + 1); for (const d in n) ok(n[d] <= KIT[d], `${f.r}: faltam tampinhas ${d}`); ok.equal(C.decifrar(g, f.ch), f.r); ok(C.avaliar(f, [...g.join('')]).certo);
      if (f.m === 4) { ok.equal(f.errado.filter((p, i) => p !== g[i]).length, 1); ok(!C.decifrar(f.errado, f.ch).includes('?')); const a = C.avaliar(f, [...f.errado.join('')]); ok(!a.certo && /linha está certa/.test(C.dica(f, a)), f.r); } }
    if (j === 'c') { ok.equal(new Set(f.r).size, f.r.length, 'repete letra ' + f.r); ok.equal(C.cesar(f.s, -f.ch), f.r); for (let k = 0; k < 26; k++) if (k) { const s = C.dica(f, C.avaliar(f, [...C.cesar(f.r, k)])); ok(s && !/undefined/.test(s) && !s.includes(f.r)); } }
    if (j === 'm') { ok(!/J|(.)\1/.test(f.r), f.r); ok(f.r.length <= 5); if (f.modo === 'decifrar') ok([...f.r].every(x => C.PARADAS.includes(x)), f.r); ok.equal(f.s.map(([l, c]) => C.letra5(l, c, f.ch)).join(''), f.r); } } }
ok(C.LIVRES.every(f => 4 * f.n + 3 < C.BITS.length)); console.log('palavras ok: 50 em cada mundo');
