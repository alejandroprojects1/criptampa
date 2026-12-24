// Entende as mãos a partir dos 21 pontos de cada uma: quantos dedos, qual é a esquerda e qual letra da Libras.
// Só recebe pontos, nunca imagem. Pontos em metros, como a câmera vê (x para a direita, y para baixo, z para o fundo).
(function (raiz) {
  const sub = (a, b) => [a.x - b.x, a.y - b.y, a.z - b.z], tam = v => Math.hypot(...v), d = (a, b) => tam(sub(a, b)), cos = (u, v) => (u[0] * v[0] + u[1] * v[1] + u[2] * v[2]) / (tam(u) * tam(v) + 1e-9);
  // [polegar, indicador, médio, anelar, mínimo]: true = esticado
  function dedos(p) { const palma = d(p[0], p[9]), o = [5, 9, 13, 17].map(b => cos(sub(p[b + 1], p[b]), sub(p[b + 3], p[b + 1])) > .55 && d(p[b + 3], p[0]) > d(p[b + 1], p[0]) * 1.12);
    const reto = cos(sub(p[3], p[2]), sub(p[4], p[3])) > .7, longe = Math.min(d(p[4], p[5]), d(p[4], p[6])) > palma * .52, fora = d(p[4], p[17]) > d(p[3], p[17]); return [reto && longe && fora, ...o]; }
  const conta = p => dedos(p).filter(Boolean).length;
  // mãos: [{ p, lado: 'e'|'d' pelo modelo, x: 0..1 na imagem sem espelhar, pulso: 0..1 de verde-azul na pulseira }]. Devolve { e, d }
  function lados(M) { if (M.length < 2) return M.length ? { [M[0].pulso > .35 ? 'e' : M[0].lado]: M[0] } : {}; const [a, b] = M;
    if (Math.abs(a.pulso - b.pulso) > .25) return a.pulso > b.pulso ? { e: a, d: b } : { e: b, d: a }; // a pulseira manda
    if (a.lado !== b.lado) return a.lado === 'e' ? { e: a, d: b } : { e: b, d: a };
    return a.x > b.x ? { e: a, d: b } : { e: b, d: a }; } // de frente para a câmera, a esquerda aparece à direita
  // 63 números: pontos a partir do pulso, no tamanho da palma, com a mão esquerda espelhada
  function medidas(p, lado) { const k = 1 / (d(p[0], p[9]) + 1e-9), s = lado === 'e' ? -1 : 1, o = new Float32Array(63); for (let i = 0; i < 21; i++) { o[3 * i] = (p[i].x - p[0].x) * k * s; o[3 * i + 1] = (p[i].y - p[0].y) * k; o[3 * i + 2] = (p[i].z - p[0].z) * k; } return o; }
  let R = null; const carregar = j => { const b = typeof atob !== 'undefined' ? Uint8Array.from(atob(j.b), c => c.charCodeAt(0)) : Buffer.from(j.b, 'base64'), q = new Int8Array(b.buffer, b.byteOffset, b.length); let o = 0; R = { nomes: j.nomes, l: j.l.map(([f, e]) => { const n = f.reduce((a, b) => a * b, 1), v = new Float32Array(n); for (let i = 0; i < n; i++) v[i] = q[o++] * e; return { f, v }; }) }; };
  // probabilidade de cada letra
  function letras(p, lado) { let x = medidas(p, lado); for (let k = 0; k < R.l.length; k += 2) { const W = R.l[k], b = R.l[k + 1], [e, s] = W.f, y = new Float32Array(s); for (let j = 0; j < s; j++) { let a = b.v[j]; for (let i = 0; i < e; i++) a += x[i] * W.v[i * s + j]; y[j] = k + 2 < R.l.length ? Math.max(0, a) : a; } x = y; } const m = Math.max(...x), z = x.map(v => Math.exp(v - m)), t = z.reduce((a, b) => a + b, 0), o = {}; R.nomes.forEach((n, i) => o[n] = z[i] / t); return o; }
  // distância entre duas medidas, para comparar com um sinal que a pessoa já ensinou
  const distancia = (a, b) => { let s = 0; for (let i = 0; i < 63; i++) s += (a[i] - b[i]) ** 2; return Math.sqrt(s / 21); };
  const api = { dedos, conta, lados, medidas, carregar, letras, distancia };
  if (typeof module !== 'undefined') module.exports = api; else raiz.MAOS = api;
})(this);
