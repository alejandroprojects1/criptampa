// Confere a cifra de César, as fases das letras e as dicas: node letras.js
const C = require('../gerador/cifra.js'), ok = require('assert'), { CESAR: F, ABC, cesar, avaliar, dica } = C;
ok.equal(cesar('BOLA', 3), 'EROD'); ok.equal(cesar('XYZ', 3), 'ABC'); for (let k = 0; k < 26; k++) ok.equal(cesar(cesar(ABC, k), -k), ABC);
ok.equal(new Set([...C.FASES, ...F].map(f => f.n)).size, C.FASES.length + F.length); ok(F.every(f => 4 * f.n + 3 < C.BITS.length)); const usadas = new Set();
for (const f of F) { ok(f.r.length <= 6 && new Set(f.r).size === f.r.length, 'uma tampinha de cada letra basta'); [...f.r].forEach(x => usadas.add(x)); ok(avaliar(f, [...f.r]).certo);
  for (let i = 0; i < f.r.length; i++) for (const d of ['', '?', ...ABC]) { if (d === f.r[i]) continue; const t = [...f.r]; t[i] = d; const a = avaliar(f, t), s = dica(f, a); ok(!a.certo && a.ruim === i, [f.n, i, d]); ok(s && !/undefined/.test(s) && !s.includes(f.r)); if (f.m === 4) ok(!s.includes('6')); }
  const v = k => dica(f, avaliar(f, [...cesar(f.r, k)])); if (f.m !== 4) { ok(/ainda é a secreta/.test(v(f.ch))); ok(/para a frente/.test(v(2 * f.ch))); ok(/volte mais uma/.test(v(1))); ok(/voltou uma a mais/.test(v(25))); }
  const s = [...f.r, ...Array(12 - f.r.length).fill('')]; s[11] = 'A'; ok(!avaliar(f, s).certo); console.log(f.k, f.r.padEnd(7), 'chave', f.ch, f.s); }
console.log('tudo certo');
