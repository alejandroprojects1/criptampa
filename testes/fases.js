// Confere cifra, fases, tampinhas por grupo e as frases do aplicativo: node fases.js
const C = require('../gerador/cifra.js'), ok = require('assert'); const { FASES: F, cifrar, letra, decifrar, avaliar, dica } = C, K1 = F[3].ch;
ok.equal(cifrar('BOLA', C.SIMPLES).join(' '), '12 33 26 11'); ok.equal(cifrar('BOLA', K1).join(' '), '12 58 79 14');
const kit = {}; for (const f of F) { for (const s of [f.ch.l, f.ch.c]) ok(new Set(s).size === 6 && /^\d{6}$/.test(s)); ok.equal(decifrar(cifrar(C.LETRAS, f.ch), f.ch), C.LETRAS); ok.equal(new Set(cifrar(C.LETRAS, f.ch)).size, 36); ok(f.r.length <= 6);
  const g = cifrar(f.r, f.ch).join(''), n = {}; [...g].forEach(d => n[d] = (n[d] || 0) + 1); for (const d in n) kit[d] = Math.max(kit[d] || 0, n[d]); const cheio = s => [...s, ...Array(12 - s.length).fill('')];
  let a = avaliar(f, cheio(g)); ok(a.certo && a.saiu === f.r, f.n + a.saiu);
  // todo erro de uma tampinha, e toda troca de linha por coluna, precisa ser apontado no par certo
  for (let i = 0; i < g.length; i++) for (const d of ['', '?', ...'0123456789']) { if (d === g[i]) continue; const t = cheio(g); t[i] = d; a = avaliar(f, t); ok(!a.certo && (d === '' && f.m === 3 && 0 || a.ruim === i >> 1), [f.n, i, d]); ok(dica(f, a)); }
  for (let i = 0; i < g.length; i += 2) if (g[i] !== g[i + 1]) { const t = cheio(g); [t[i], t[i + 1]] = [t[i + 1], t[i]]; a = avaliar(f, t); ok(a.lista[i / 2].tipo === 'trocado' && a.ruim === i / 2); }
  const t = cheio(g); t[11] = '3'; ok(!avaliar(f, t).certo); console.log(f.n, f.r.padEnd(6), cifrar(f.r, f.ch).join(' '), f.q ? '| ' + f.q + ' = ' + cifrar(f.q, f.ch).join(' ') : '', f.errado ? '| errado sai ' + decifrar(f.errado, f.ch) : ''); if (f.errado) ok.equal(f.errado.filter((p, i) => p !== cifrar(f.r, f.ch)[i]).length, 1); }
ok.equal(letra('21', C.SIMPLES), 'G'); console.log('tampinhas por grupo', kit, 'total', Object.values(kit).reduce((a, b) => a + b)); const folha = { 1: 3, 3: 3 }; for (const d in kit) ok(kit[d] <= (folha[d] || 2)); console.log('tudo certo');
