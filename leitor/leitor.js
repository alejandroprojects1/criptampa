// Leitor da folha: acha as quatro marcas, calcula onde fica cada lugar e diz o que há em cada tampinha.
// A cor da tampinha não entra em nenhuma regra. Tudo roda no aparelho.
(function (raiz) {
  const C = typeof require !== 'undefined' ? require('../gerador/cifra.js') : raiz.CIFRA;
  const IDS = new Map();
  C.FASES.concat(C.CESAR, C.LIVRES).forEach(f => { for (let c = 0; c < 4; c++) for (let g = 0, b = C.BITS[4 * f.n + c]; g < 4; g++) { IDS.set(b, { fase: f.n, canto: c, giro: g }); b = girar(b); } });
  // gira o desenho 4 x 4 um quarto de volta (sentido horário)
  function girar(b) { let o = 0; for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) o = o << 1 | (b >> (15 - ((3 - x) * 4 + y)) & 1); return o; }

  // resolve sistema linear n x n (eliminação com pivô)
  function resolver(A, n) { for (let i = 0; i < n; i++) { let p = i; for (let r = i + 1; r < n; r++) if (Math.abs(A[r][i]) > Math.abs(A[p][i])) p = r; [A[i], A[p]] = [A[p], A[i]]; if (Math.abs(A[i][i]) < 1e-12) return null; for (let r = 0; r < n; r++) if (r !== i) { const k = A[r][i] / A[i][i]; for (let c = i; c <= n; c++) A[r][c] -= k * A[i][c]; } } return A.map((l, i) => l[n] / l[i]); }
  // homografia que leva os pontos a aos pontos b (mínimos quadrados, com os pontos centrados)
  function homografia(a, b) {
    const norma = p => { const n = p.length, mx = p.reduce((s, q) => s + q[0], 0) / n, my = p.reduce((s, q) => s + q[1], 0) / n, e = n / p.reduce((s, q) => s + Math.hypot(q[0] - mx, q[1] - my), 0); return { mx, my, e, p: p.map(q => [(q[0] - mx) * e, (q[1] - my) * e]) }; };
    const A = norma(a), B = norma(b), M = Array.from({ length: 8 }, () => new Array(9).fill(0));
    A.p.forEach(([x, y], i) => { const [u, v] = B.p[i]; for (const l of [[x, y, 1, 0, 0, 0, -u * x, -u * y, u], [0, 0, 0, x, y, 1, -v * x, -v * y, v]]) for (let r = 0; r < 8; r++) for (let c = 0; c < 9; c++) M[r][c] += l[r] * l[c]; });
    const h = resolver(M, 8); if (!h) return null; h.push(1);
    const T = [A.e, 0, -A.mx * A.e, 0, A.e, -A.my * A.e, 0, 0, 1], I = [1 / B.e, 0, B.mx, 0, 1 / B.e, B.my, 0, 0, 1]; return vezes(I, vezes(h, T)); }
  function vezes(a, b) { const o = []; for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(a[r * 3] * b[c] + a[r * 3 + 1] * b[c + 3] + a[r * 3 + 2] * b[c + 6]); return o; }
  const levar = (h, x, y) => { const w = h[6] * x + h[7] * y + h[8]; return [(h[0] * x + h[1] * y + h[2]) / w, (h[3] * x + h[4] * y + h[5]) / w]; };

  function cinza(im) { const d = im.data, g = new Uint8Array(im.width * im.height); for (let i = 0, j = 0; i < g.length; i++, j += 4) g[i] = (d[j] * 77 + d[j + 1] * 151 + d[j + 2] * 28) >> 8; return g; }
  const pega = (g, W, H, x, y) => { x = Math.min(W - 1.001, Math.max(0, x)); y = Math.min(H - 1.001, Math.max(0, y)); const a = x | 0, b = y | 0, i = b * W + a; x -= a; y -= b; return (g[i] * (1 - x) + g[i + 1] * x) * (1 - y) + (g[i + W] * (1 - x) + g[i + W + 1] * x) * y; };

  // as tabelas grandes são reaproveitadas de um quadro para o outro (somas cabem em 32 bits até 8 milhões de pontos)
  let guardado = null; const espaco = (W, H) => guardado && guardado.W === W && guardado.H === H ? guardado : guardado = { W, H, S: W * H < 8e6 ? new Int32Array((W + 1) * (H + 1)) : new Float64Array((W + 1) * (H + 1)), B: new Uint8Array(W * H), fila: new Int32Array(W * H) };
  // manchas escuras com quatro cantos que tenham um dos nossos desenhos
  function acharMarcas(g, W, H, raio, corte) {
    const { S, B, fila } = espaco(W, H), L1 = W + 1; for (let y = 0, k = 0; y < H; y++) { let s = 0; for (let x = 0, i = (y + 1) * L1 + 1; x < W; x++, k++, i++) { s += g[k]; S[i] = S[i - L1] + s; } }
    for (let y = 0, k = 0; y < H; y++) { const a = Math.max(0, y - raio), b = Math.min(H, y + raio + 1), A = a * L1, Z = b * L1, h = b - a, x1 = Math.min(raio, W), x2 = Math.max(x1, W - raio - 1), cheio = corte / (h * (2 * raio + 1)); // média em volta de cada ponto
      const borda = x => { const c = Math.max(0, x - raio), d = Math.min(W, x + raio + 1); B[k] = g[k] < (S[Z + d] - S[A + d] - S[Z + c] + S[A + c]) * corte / (h * (d - c)) - 2 ? 1 : 0; k++; };
      let x = 0; for (; x < x1; x++) borda(x); for (let i = Z + x + raio + 1, j = A + x + raio + 1, m = Z + x - raio, n = A + x - raio; x < x2; x++, k++, i++, j++, m++, n++) B[k] = g[k] < (S[i] - S[j] - S[m] + S[n]) * cheio - 2 ? 1 : 0; for (; x < W; x++) borda(x); }
    const achadas = [], min = Math.max(12, W * .015), max = Math.max(W, H) * .17;
    for (let i0 = 0; i0 < B.length; i0++) { if (B[i0] !== 1) continue; let n = 0, k = 0, x0 = W, x1 = 0, y0 = H, y1 = 0; fila[n++] = i0; B[i0] = 2;
      while (k < n) { const i = fila[k++], x = i % W, y = (i / W) | 0; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
        if (x > 0 && B[i - 1] === 1) { B[i - 1] = 2; fila[n++] = i - 1; } if (x < W - 1 && B[i + 1] === 1) { B[i + 1] = 2; fila[n++] = i + 1; } if (y > 0 && B[i - W] === 1) { B[i - W] = 2; fila[n++] = i - W; } if (y < H - 1 && B[i + W] === 1) { B[i + W] = 2; fila[n++] = i + W; } }
      const w = x1 - x0 + 1, h = y1 - y0 + 1; if (w < min || h < min || w > max || h > max || w > h * 2.6 || h > w * 2.6 || n < w * h * .2) continue;
      const q = quatro(fila, n, W, (x0 + x1) / 2, (y0 + y1) / 2); if (!q) continue;
      const r = decodificar(g, W, H, refinar(g, W, H, q)) || decodificar(g, W, H, q); if (r) achadas.push(r); }
    return achadas; }
  function quatro(fila, n, W, cx, cy) {
    const longe = f => { let m = -1, q = 0; for (let k = 0; k < n; k++) { const v = f(fila[k] % W, (fila[k] / W) | 0); if (v > m) { m = v; q = fila[k]; } } return [q % W, (q / W) | 0, m]; };
    const A = longe((x, y) => (x - cx) ** 2 + (y - cy) ** 2), D = longe((x, y) => (x - A[0]) ** 2 + (y - A[1]) ** 2), dx = D[0] - A[0], dy = D[1] - A[1], L = Math.hypot(dx, dy);
    const P = longe((x, y) => (dx * (y - A[1]) - dy * (x - A[0])) / L), Q = longe((x, y) => -(dx * (y - A[1]) - dy * (x - A[0])) / L); if (P[2] < L * .22 || Q[2] < L * .22) return null;
    return [A, Q, D, P].map(p => [p[0], p[1]]); } // sentido horário na tela
  // ajusta uma reta em cada lado, no ponto onde o claro vira escuro
  function refinar(g, W, H, q) { const R = []; for (let i = 0; i < 4; i++) { const a = q[i], b = q[(i + 1) % 4], L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L < 8) return q; const ux = (b[0] - a[0]) / L, uy = (b[1] - a[1]) / L, nx = uy, ny = -ux, al = Math.max(2.5, L * .1); let n = 0, sx = 0, sy = 0; const P = [];
      for (let t = .14; t <= .861; t += .06) { const x = a[0] + ux * L * t, y = a[1] + uy * L * t; let m = 0, som = 0, den = 0; for (let e = -al; e <= al; e += .5) { const v = Math.max(0, pega(g, W, H, x + nx * (e + .7), y + ny * (e + .7)) - pega(g, W, H, x + nx * (e - .7), y + ny * (e - .7))); m = Math.max(m, v); som += v * v * e; den += v * v; } if (m > 8) { const e = som / den; P.push([x + nx * e, y + ny * e]); sx += x + nx * e; sy += y + ny * e; n++; } }
      if (n < 6) return q; sx /= n; sy /= n; let xx = 0, xy = 0, yy = 0; for (const [x, y] of P) { xx += (x - sx) ** 2; xy += (x - sx) * (y - sy); yy += (y - sy) ** 2; } const an = .5 * Math.atan2(2 * xy, xx - yy); R.push([sx, sy, Math.cos(an), Math.sin(an)]); }
    return q.map((p, i) => { const [x1, y1, a, b] = R[(i + 3) % 4], [x2, y2, c, d] = R[i], k = a * d - b * c; if (Math.abs(k) < .2) return p; const t = ((x2 - x1) * d - (y2 - y1) * c) / k, z = [x1 + a * t, y1 + b * t]; return Math.hypot(z[0] - p[0], z[1] - p[1]) < 12 ? z : p; }); }
  function decodificar(g, W, H, q) { const h = homografia([[0, 0], [6, 0], [6, 6], [0, 6]], q); if (!h) return null; const v = []; let lo = 255, hi = 0;
    for (let y = 0; y < 6; y++) for (let x = 0; x < 6; x++) { let s = 0; for (const [a, b] of [[.5, .5], [.32, .32], [.68, .32], [.32, .68], [.68, .68]]) { const p = levar(h, x + a, y + b); s += pega(g, W, H, p[0], p[1]); } s /= 5; v.push(s); lo = Math.min(lo, s); hi = Math.max(hi, s); }
    if (hi - lo < 28) return null; const m = (lo + hi) / 2; let b = 0; for (let y = 0; y < 6; y++) for (let x = 0; x < 6; x++) { const c = v[y * 6 + x] > m; if (x % 5 && y % 5) b = b << 1 | c; else if (c) return null; }
    const id = IDS.get(b); if (!id) return null; return { fase: id.fase, canto: id.canto, q: q.map((_, i) => q[(i + id.giro) % 4]) }; }

  // folha: {fase, H, marcas}. Três marcas da mesma fase já bastam.
  function acharFolha(im) { const W = im.width, H = im.height, g = cinza(im), M = new Map(); let melhor = null;
    for (const [r, c] of [[.04, .82], [.02, .9], [.09, .72]]) { for (const m of acharMarcas(g, W, H, Math.round(Math.max(W, H) * r), c)) if (!M.has(m.fase * 4 + m.canto)) M.set(m.fase * 4 + m.canto, m);
      const porFase = {}; for (const m of M.values()) (porFase[m.fase] = porFase[m.fase] || []).push(m); melhor = Object.values(porFase).sort((a, b) => b.length - a.length)[0]; if (melhor && melhor.length === 4) break; }
    if (!melhor) return { marcas: 0 }; const tenta = L => { const a = [], b = []; for (const m of L) { const [x, y] = C.MARCAS[m.canto], k = C.MARCA; [[x, y], [x + k, y], [x + k, y + k], [x, y + k]].forEach((p, i) => { a.push(p); b.push(m.q[i]); }); } const h = homografia(a, b); return h && { h, erro: Math.max(...a.map((p, i) => { const z = levar(h, p[0], p[1]); return Math.hypot(z[0] - b[i][0], z[1] - b[i][1]); })) }; };
    if (melhor.length < 3) return { marcas: melhor.length, fase: melhor[0].fase };
    const t = tenta(melhor), lim = Math.max(3.5, Math.max(W, H) * .005); return t && t.erro < lim ? { marcas: melhor.length, fase: melhor[0].fase, H: t.h } : { marcas: melhor.length, fase: melhor[0].fase, torta: true }; }

  // leva o plano do papel para o plano do topo das tampinhas (12 mm acima)
  const M = 40, LADO = 38, ALT = 12, FOCO = .85;
  function topo(h, W, H) { const f = FOCO * Math.max(W, H); let B = vezes([1 / f, 0, -W / 2 / f, 0, 1 / f, -H / 2 / f, 0, 0, 1], h); if (B[6] * 105 + B[7] * 236 + B[8] < 0) B = B.map(v => -v);
    const s = (Math.hypot(B[0], B[3], B[6]) + Math.hypot(B[1], B[4], B[7])) / 2; B[2] -= (B[3] * B[7] - B[6] * B[4]) / s * ALT; B[5] -= (B[6] * B[1] - B[0] * B[7]) / s * ALT; B[8] -= (B[0] * B[4] - B[3] * B[1]) / s * ALT; return vezes([f, 0, W / 2, 0, f, H / 2, 0, 0, 1], B); }
  function recorte(im, T, cx, cy) { const W = im.width, H = im.height, d = im.data, o = new Float32Array(3 * M * M), Q = LADO / M / 4;
    for (let y = 0; y < M; y++) for (let x = 0; x < M; x++) for (let k = 0; k < 4; k++) { const X = cx + (x + .5 - M / 2) * LADO / M + (k & 1 ? Q : -Q), Y = cy + (y + .5 - M / 2) * LADO / M + (k & 2 ? Q : -Q), w = T[6] * X + T[7] * Y + T[8]; const u = Math.min(W - 1.001, Math.max(0, (T[0] * X + T[1] * Y + T[2]) / w)), v = Math.min(H - 1.001, Math.max(0, (T[3] * X + T[4] * Y + T[5]) / w)); const a = u | 0, b = v | 0, fx = u - a, fy = v - b, i = (b * W + a) * 4, j = i + W * 4;
      for (let c = 0; c < 3; c++) o[c * M * M + y * M + x] += ((d[i + c] * (1 - fx) + d[i + 4 + c] * fx) * (1 - fy) + (d[j + c] * (1 - fx) + d[j + 4 + c] * fx) * fy) / 1020; }
    const n = M * M; let vr = 0; for (let c = 0; c < 3; c++) { let m = 0; for (let i = 0; i < n; i++) m += o[c * n + i]; m /= n; for (let i = 0; i < n; i++) { o[c * n + i] -= m; vr += o[c * n + i] ** 2; } } const k = 32 / (Math.sqrt(vr / (3 * n)) + .02);
    for (let i = 0; i < 3 * n; i++) o[i] = (Math.min(255, Math.max(0, Math.floor(o[i] * k + 128))) - 128) / 32; return o; }

  /* ---------- rede ---------- */
  const REDES = {}; // uma rede por jogo: p (números) e c (letras)
  function carregar(j, jogo = 'p') { const bin = typeof atob !== 'undefined' ? Uint8Array.from(atob(j.b), c => c.charCodeAt(0)) : Buffer.from(j.b, 'base64'), q = new Int8Array(bin.buffer, bin.byteOffset, bin.length); let o = 0; REDES[jogo] = j.l.map(([f, e]) => { const n = f.reduce((a, b) => a * b, 1), v = new Float32Array(n); for (let i = 0; i < n; i++) v[i] = q[o++] * e; return { f, v }; }); }
  const rasc = {}; // rascunhos por tamanho de entrada
  function conv(x, ci, n, W, b) { const co = W.f[0], h = n >> 1, o = new Float32Array(co * h * h), p = n + 2, R = rasc[ci + '_' + n] || (rasc[ci + '_' + n] = { E: new Float32Array(ci * p * p), t: new Float32Array(n * n) }), E = R.E, t = R.t, a = W.v; for (let c = 0; c < ci; c++) for (let y = 0; y < n; y++) E.set(x.subarray((c * n + y) * n, (c * n + y + 1) * n), c * p * p + (y + 1) * p + 1);
    for (let k = 0, w = 0; k < co; k++) { t.fill(b.v[k]); for (let c = 0; c < ci; c++, w += 9) { const a0 = a[w], a1 = a[w + 1], a2 = a[w + 2], a3 = a[w + 3], a4 = a[w + 4], a5 = a[w + 5], a6 = a[w + 6], a7 = a[w + 7], a8 = a[w + 8];
        for (let y = 0; y < n; y++) { let i = c * p * p + y * p, j = y * n, q0 = E[i], q1 = E[i + 1], q3 = E[i + p], q4 = E[i + p + 1], q6 = E[i + 2 * p], q7 = E[i + 2 * p + 1]; for (const f = j + n; j < f; j++, i++) { const q2 = E[i + 2], q5 = E[i + p + 2], q8 = E[i + 2 * p + 2]; t[j] += a0 * q0 + a1 * q1 + a2 * q2 + a3 * q3 + a4 * q4 + a5 * q5 + a6 * q6 + a7 * q7 + a8 * q8; q0 = q1; q1 = q2; q3 = q4; q4 = q5; q6 = q7; q7 = q8; } } }
      for (let y = 0, m = k * h * h; y < h; y++) for (let z = 0, i = 2 * y * n; z < h; z++, i += 2, m++) { let v = t[i]; if (t[i + 1] > v) v = t[i + 1]; if (t[i + n] > v) v = t[i + n]; if (t[i + n + 1] > v) v = t[i + n + 1]; o[m] = v > 0 ? v : 0; } } return o; }
  const densa = (x, W, b) => { const [s, e] = W.f, o = new Float32Array(s); for (let i = 0; i < s; i++) { let a = b.v[i]; for (let j = 0; j < e; j++) a += W.v[i * e + j] * x[j]; o[i] = a; } return o; };
  function rede(x, P = REDES.p) { x = conv(x, 3, 40, P[0], P[1]); x = conv(x, P[0].f[0], 20, P[2], P[3]); x = conv(x, P[2].f[0], 10, P[4], P[5]); x = densa(x, P[6], P[7]).map(v => Math.max(0, v)); x = densa(x, P[8], P[9]); const m = Math.max(...x), e = x.map(v => Math.exp(v - m)), s = e.reduce((a, b) => a + b, 0); return e.map(v => v / s); }

  const OLHAR = [[0, 0], [1.6, 0], [-1.6, 0], [0, 1.6], [0, -1.6]];
  // lê a imagem. olhares: quantas vezes olha cada lugar (1 ao vivo, 5 na foto)
  function ler(im, olhares = 1) { const f = acharFolha(im); if (!f.H) return f; const F = C.porN(f.fase), P = REDES[F.j], n = P[9].f[0]; const T = topo(f.H, im.width, im.height);
    f.T = T; f.p = C.lugares(F).map(l => { const s = new Float32Array(n); for (let k = 0; k < olhares; k++) rede(recorte(im, T, l.x + OLHAR[k][0], l.y + OLHAR[k][1]), P).forEach((v, i) => s[i] += v / olhares); return s; }); f.lugares = f.p.map(resumo); return f; }
  // d: o que está na tampinha, '' (vazio) ou '?' (não deu para ler). As duas últimas saídas da rede são vazio e outro
  function resumo(s) { const n = s.length; let k = 0; for (let i = 1; i < n; i++) if (s[i] > s[k]) k = i; return { d: k === n - 1 || s[k] < .75 ? '?' : k === n - 2 ? '' : n > 12 ? C.ABC[k] : String(k), c: s[k] }; }
  const api = { ler, resumo, carregar, acharFolha, levar, recorte, topo, rede };
  if (typeof module !== 'undefined') module.exports = api; else raiz.LEITOR = api;
})(this);
