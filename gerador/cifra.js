// A cifra, a geometria da folha e as fases. Usado pela apostila, pelo aplicativo e pelos testes.
(function (raiz) {
  const LETRAS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  const SIMPLES = { l: '123456', c: '123456' };
  const cifrar = (txt, ch) => [...txt.replace(/ /g, '')].map(x => { const i = LETRAS.indexOf(x); if (i < 0) throw Error('fora da grade: ' + x); return ch.l[Math.floor(i / 6)] + ch.c[i % 6]; });
  // devolve a letra do par, ou '' se a linha ou a coluna não existe na grade
  const letra = (par, ch) => { const l = ch.l.indexOf(par[0]), c = ch.c.indexOf(par[1]); return par.length === 2 && l >= 0 && c >= 0 ? LETRAS[l * 6 + c] : ''; };
  const decifrar = (pares, ch) => pares.map(p => letra(p, ch) || '?').join('');

  // medidas em mm na folha A4
  const LUGARES = Array.from({ length: 12 }, (_, k) => { const n = k % 6; return { x: 26.9 + n * 29.8 + Math.floor(n / 2) * 3.6, y: k < 6 ? 215 : 252 }; });
  const LUGARES_C = Array.from({ length: 12 }, (_, k) => ({ x: 26.9 + (k % 6) * 31.24, y: k < 6 ? 215 : 252 })); // César: uma tampinha por letra
  const MARCA = 10, MARCAS = [[12, 183], [188, 183], [188, 279], [12, 279]]; // canto de cima à esquerda de cada marca, em sentido horário

  // desenho 4 x 4 de cada marca (dicionário aberto ArUco 4x4_250): número = 4 x n + canto. Cada n é de uma fase só, dos dois jogos
  const BITS = 'b5320f9a332d9946549e79cd9e2ec4f2fedacf56f99111a70eb72a0f24b1263e466566006c5e76af868bb02bccd5dd82fe479471ace4a5542123346f441557b29ecff0cb08ae0929187504ff0df61c5a17182a28328c38b224e82eeb2d3f4b64502e5013519455685d415f9768016867612461e96b126fe567df7e1b80a083448ba2937a846c852a859c9c899fa1bb7cbc04b65bbfc8b7abca1fc962d958d3d5cc98c7a0c537e95df925fbbbee2af74d35758aad76170acf064b2dc149d843f44f364fd369e470c77a6eb4eaed4ffce7fea6002500430a880a86026f001c009708370a3109c60b0109fb0b581082182d10781073127412b11af913060c0e0cf104330c9f0ef20efd074c0fa4072f05b50f9107db1ee414391d8015c81f8b15ba1db1208028e922a228532af022f72940214629b92b9c2bb238ca382e300738e73a493a65325d3b88391d3bd3264727802faa2d1425de25532f7734483ca83c41340d34fb369a3de0356a3d093ded3fc43f6c37ce3d5c3d7637b03f173fff48e542684a2d4160495141dd4bdf584f5a485816505d5afa5ab551235b8a591951354c6946c14e0b445f4e594d834d7d47d847735c855e44562b5cbb55c35f6e5feb5d12555e6270621561c26b2063456b5c6b5b780c7acf787f798071e5717479b6'.match(/.{4}/g).map(h => parseInt(h, 16));

  const K1 = { l: '175093', c: '428609' }, K2 = { l: '806274', c: '395170' };
  const MUNDOS = ['Exemplo', 'Cifrar', 'Chave', 'Decifrar', 'Detetive'];
  const FASES = [
    { n: 0, m: 0, ch: SIMPLES, r: 'BOLA', d: 'Assim fica a folha resolvida.' },
    { n: 1, m: 1, ch: SIMPLES, r: 'SOL', d: 'Primeiro a linha, depois a coluna.' },
    { n: 2, m: 1, ch: SIMPLES, r: 'TREM', d: 'Cifre a palavra com as tampinhas.' },
    { n: 3, m: 2, ch: K1, r: 'TREM', d: 'A palavra é a mesma. Olhe os números da grade!' },
    { n: 4, m: 2, ch: K2, r: 'CHUVA', d: 'Outra chave, outro código.' },
    { n: 5, m: 3, ch: SIMPLES, r: 'AZUL', q: 'COR DO CEU', d: 'Descubra a pergunta. Responda com tampinhas.' },
    // o par errado sai como outra letra: NAXIO
    { n: 6, m: 4, ch: K1, r: 'NAVIO', errado: ['52', '14', '09', '78', '58'], d: 'Um par está errado. Monte o código certo.' },
  ];
  FASES.forEach(f => { f.j = 'p'; f.k = f.n; });

  /* ---------- cifra de César: a palavra vem cifrada e as tampinhas têm letras ---------- */
  const ABC = LETRAS.slice(0, 26), gira = (x, k) => ABC[((ABC.indexOf(x) + k) % 26 + 26) % 26], cesar = (txt, k) => [...txt].map(x => gira(x, k)).join('');
  const MUNDOS_C = ['Exemplo', 'Roda', 'Chave', 'Contar', 'Detetive'];
  // n: número nas marcas da folha; k: número da fase; ch: a chave; d: frase da folha; da: frase do aplicativo, se for outra
  const CESAR = [
    { n: 10, k: 0, m: 0, ch: 3, r: 'BOLA', d: 'Assim fica a folha resolvida.', da: 'Gire a roda até a chave 3. Fora está a secreta; dentro, a original.' },
    { n: 11, k: 1, m: 1, ch: 2, r: 'SOL', d: 'Na roda, ache a secreta fora e leia a original dentro.', da: 'Gire a roda até a chave 2. Fora está a secreta; dentro, a original.' },
    { n: 12, k: 2, m: 1, ch: 3, r: 'GATO', d: 'Decifre a palavra com as tampinhas.', da: 'Gire a roda até a chave 3.', fim: 'Guarde este segredo e compare com o da fase 3.' },
    { n: 13, k: 3, m: 2, ch: 5, r: 'GATO', d: 'A chave mudou. Gire a roda de novo.', da: 'Gire a roda até a chave 5.', fim: 'Mesma palavra, outra chave, outro segredo!' },
    { n: 14, k: 4, m: 2, ch: 7, r: 'ESCOLA', d: 'Outra chave, outro segredo.', da: 'Gire a roda até a chave 7.' },
    { n: 15, k: 5, m: 3, ch: 4, r: 'ZEBRA', d: 'Agora sem roda. Antes do A vem o Z.', da: 'Agora sem roda. Conte no alfabeto.' },
    { n: 16, k: 6, m: 4, ch: 6, r: 'MARTE', d: 'Ninguém contou a chave. Pista: é um planeta.', da: 'Gire a roda e ache a chave. Pista: é um planeta.', pista: 'um planeta', fim: 'A chave era 6. Você quebrou o segredo sem ela!' },
  ];
  CESAR.forEach(f => { f.j = 'c'; f.s = cesar(f.r, f.ch); });

  /* ---------- mãos: grade 5 x 5, I e J na mesma casa. Esquerda = linha, direita = coluna. Para decifrar, a letra é feita em Libras ---------- */
  const G5 = 'ABCDEFGHIKLMNOPQRSTUVWXYZ', D5 = { l: '12345', c: '12345' }, K5 = { l: '31524', c: '25143' };
  // letras paradas, que a câmera reconhece bem. H, J, K, X e Z têm movimento; F e T só mudam no polegar; P e Q confundem
  const PARADAS = 'ABCDEGILMNORSUVWY';
  const cifra5 = (txt, ch) => [...txt].map(x => { const i = G5.indexOf(x === 'J' ? 'I' : x); return ch.l[Math.floor(i / 5)] + ch.c[i % 5]; }), letra5 = (l, c, ch) => { const a = ch.l.indexOf(l), b = ch.c.indexOf(c); return a < 0 || b < 0 ? '' : G5[a * 5 + b]; };
  const MUNDOS_M = ['Exemplo', 'Cifrar', 'Libras', 'Chave', 'Segredo'];
  const MAOS = [
    { n: 21, k: 1, m: 1, modo: 'cifrar', ch: D5, r: 'SOL', d: 'Mostre a linha e a coluna com as mãos.' },
    { n: 22, k: 2, m: 1, modo: 'cifrar', ch: D5, r: 'AMIGO', d: 'Mão esquerda, linha. Mão direita, coluna.' },
    { n: 23, k: 3, m: 2, modo: 'decifrar', ch: D5, r: 'LUA', d: 'Leia as mãos e faça a letra em Libras.' },
    { n: 24, k: 4, m: 2, modo: 'decifrar', ch: D5, r: 'NUVEM', d: 'Ache a letra na grade. Faça em Libras.' },
    { n: 25, k: 5, m: 3, modo: 'cifrar', ch: K5, r: 'RIO', d: 'Os números mudaram de lugar. Olhe a grade!' },
    { n: 26, k: 6, m: 4, modo: 'decifrar', ch: K5, r: 'AMOR', d: 'Grade com chave e resposta em Libras.', fim: 'Mensagem secreta entregue sem nenhum som!' },
  ];
  MAOS.forEach(f => { f.j = 'm'; f.s = cifra5(f.r, f.ch); });

  /* ---------- mais palavras: com as fases da apostila e o exemplo, cada mundo chega a 50. Não têm marca própria: no papel, usam a folha livre ---------- */
  const K3 = { l: '529381', c: '740162' }, CHAVES = [K1, K2, K3], L5 = { l: '24153', c: '43512' }, W = s => s.split(' ');
  // uma coluna trocada em um par: sai outra letra, e só ela está errada
  const erra = (r, ch, i) => cifrar(r, ch).map((p, q) => q === i % r.length ? p[0] + ch.c[(ch.c.indexOf(p[1]) + 1 + i % 4) % 6] : p);
  const MAIS = {
    p: [...W('PATO MALA DADO LIVRO PIPA NUVEM FOGO PEIXE JANELA BARCO PRAIA MILHO').map(r => ({ m: 1, ch: SIMPLES, r, d: 'Primeiro a linha, depois a coluna.' })),
      ...W('CASA FOCA LEITE VENTO TIGRE PONTE FESTA CINEMA GIRAFA QUEIJO SAPATO PIRATA').map((r, i) => ({ m: 2, ch: CHAVES[i % 3], r, d: 'Olhe os números da grade: eles mudaram.' })),
      ...[['VERDE', 'COR DA GRAMA'], ['GATO', 'BICHO QUE MIA'], ['LUA', 'BRILHA DE NOITE'], ['BRANCO', 'COR DA NEVE'], ['SAPO', 'PULA E COAXA'], ['TERRA', 'NOSSO PLANETA'], ['ESCOLA', 'ONDE SE ESTUDA'], ['ABELHA', 'QUEM FAZ MEL']].map(([r, q]) => ({ m: 3, ch: SIMPLES, r, q, d: 'Descubra a pergunta. Responda com tampinhas.' })),
      ...W('CHAVE PISTA MAPA CAIXA COFRE SENHA LUPA PORTA ENIGMA NINJA CARTA TORRE').map((r, i) => ({ m: 4, ch: CHAVES[i % 3], r, errado: erra(r, CHAVES[i % 3], i + 1), d: 'Um par está errado. Monte o código certo.' }))],
    c: [...W('LUA PATO FLOR MESA LIVRO NUVEM TIGRE PONTE MILHO BARCO VENTO FESTA').map((r, i) => ({ m: 1, ch: [2, 3, 4][i % 3], r })),
      ...W('GELO PRATO CHUVA VIOLA PEDRA NAVIO MUNDO FRUTA QUEIJO CORUJA JARDIM CINEMA').map((r, i) => ({ m: 2, ch: [5, 8, 6, 9, 7, 10, 12, 11][i % 8], r })),
      ...W('ZERO AZUL BICHO CALDO BALDE DISCO ABRIL BEIJO CHAVE BRASIL').map((r, i) => ({ m: 3, ch: [2, 3, 4, 5][i % 4], r })),
      ...[['URSO', 'um bicho'], ['PERA', 'uma fruta'], ['CINZA', 'uma cor'], ['JUNHO', 'um mês'], ['PIANO', 'um instrumento'], ['LUVA', 'uma peça de roupa'], ['SURFE', 'um esporte'], ['CHILE', 'um país'], ['SUCO', 'uma bebida'], ['TUCANO', 'uma ave']].map(([r, pista], i) => ({ m: 4, ch: [4, 7, 3, 8, 5, 9, 2, 6][i % 8], r, pista }))],
    m: [...W('PATO BOLA GATO FLOR CASA PIPA MAPA SAPO LIVRO PEIXE TIGRE FESTA').map(r => ({ m: 1, ch: D5, r })),
      ...W('MAR VIDA MESA DADO NAVE BICO URSO LOBO VILA GELO REMO AULA').map(r => ({ m: 2, ch: D5, r })),
      ...W('TREM FOCA CHUVA PONTE MILHO PRAIA VENTO FRUTA PORTA BARCO').map((r, i) => ({ m: 3, ch: [K5, L5][i % 2], r })),
      ...W('NOME ONDA SONO SINAL VERDE ABRIL LIVRE MUNDO CORAL AREIA').map((r, i) => ({ m: 4, ch: [K5, L5][i % 2], r }))] };
  Object.entries(MAIS).forEach(([j, l]) => l.forEach((f, i) => { f.j = j; f.k = i + 7; f.n = { p: 100, c: 200, m: 300 }[j] + f.k;
    if (j === 'c') { f.s = cesar(f.r, f.ch); f.d = [0, `Gire a roda até a chave ${f.ch}.`, `Gire a roda até a chave ${f.ch}.`, 'Sem roda. Conte no alfabeto.', `Ache a chave. Pista: é ${f.pista}.`][f.m]; if (f.m === 4) f.fim = `A chave era ${f.ch}. Você quebrou o segredo sem ela!`; }
    if (j === 'm') { f.modo = f.m % 2 ? 'cifrar' : 'decifrar'; f.s = cifra5(f.r, f.ch); f.d = MAOS.find(x => x.m === f.m).d; } }));
  // a folha livre só diz o mundo: quem escolhe a fase é o jogador, no aplicativo
  const LIVRES = [{ n: 30, j: 'p' }, { n: 31, j: 'c' }].map(f => ({ ...f, m: 0, r: '', d: '', livre: true }));
  const lugares = f => f.j === 'c' ? LUGARES_C : LUGARES, TODAS = [...FASES, ...CESAR, ...MAOS, ...MAIS.p, ...MAIS.c, ...MAIS.m, ...LIVRES], porN = n => TODAS.find(f => f.n === n);
  function avaliarC(f, t) {
    let fim = 0; for (let i = 0; i < 12; i++) if (t[i]) fim = i + 1;
    const lista = Array.from({ length: Math.max(fim, f.r.length) }, (_, i) => { const x = t[i] || '', ok = f.r[i], dif = x && x !== '?' && ok ? (ABC.indexOf(x) - ABC.indexOf(ok) + 26) % 26 : 0;
      return { l: x, x: x === '?' ? '' : x, tipo: !x ? 'vazio' : x === '?' ? 'ilegivel' : !ok ? 'sobra' : x === ok ? 'certo' : dif === f.ch ? 'igual' : dif === 2 * f.ch ? 'frente' : dif === 1 ? 'falta1' : dif === 25 ? 'passou1' : 'outro' }; });
    const ruim = lista.findIndex(p => p.tipo !== 'certo'); return { lista, saiu: lista.map(p => p.x || (p.tipo === 'vazio' ? '_' : '?')).join(''), certo: ruim < 0, ruim, ilegivel: lista.some(p => p.tipo === 'ilegivel') };
  }
  function dicaC(f, a) {
    if (a.certo) return 'Segredo decifrado!'; const i = a.ruim, p = a.lista[i], n = `${i + 1}ª letra`, volta = `volte ${f.ch} ${f.ch > 1 ? 'letras' : 'letra'}`;
    const geral = { vazio: `Falta a ${n}.`, ilegivel: `Não li a ${n}. Toque na tampinha com ? ou leia de novo.`, sobra: 'Tem tampinha a mais. Tire o que sobrou.' }[p.tipo]; if (geral) return geral;
    if (f.m === 4) { // sem entregar a chave
      const ks = a.lista.map((q, j) => q.x && f.s[j] ? (ABC.indexOf(f.s[j]) - ABC.indexOf(q.x) + 26) % 26 : -1).filter(k => k >= 0);
      return ks.length > 1 && ks.every(k => k === ks[0]) ? (ks[0] ? `Com a chave ${ks[0]} não sai ${f.pista}. Tente outra.` : 'Esta ainda é a palavra secreta. Gire a roda.') : 'A chave é a mesma para todas as letras. Confira uma por uma.'; }
    return { igual: `A ${n} ainda é a secreta. No alfabeto, ${volta}.`, frente: `Na ${n}, você andou para a frente. Para decifrar, ${volta}.`, falta1: `Quase! Na ${n}, volte mais uma.`, passou1: `Quase! Na ${n}, você voltou uma a mais.`, outro: `Confira a ${n}: ache o ${f.s[i]} e ${volta}.` }[p.tipo];
  }
  // compara as tampinhas (12 textos: '0'..'9', '' vazio, '?' ilegível) com a resposta da fase
  function avaliar(f, t) {
    if (f.j === 'c') return avaliarC(f, t);
    const certo = cifrar(f.r, f.ch), pares = Array.from({ length: 6 }, (_, i) => [t[2 * i] || '', t[2 * i + 1] || '']);
    let fim = 0; pares.forEach((p, i) => { if (p[0] || p[1]) fim = i + 1; });
    const lista = pares.slice(0, f.m === 3 ? fim : Math.max(fim, certo.length)).map(([l, c], i) => { const ok = certo[i], p = l + c, x = l.length + c.length === 2 && p.indexOf('?') < 0 ? letra(p, f.ch) : '';
      const tipo = !l && !c ? (ok ? 'vazio' : 'sobra') : l === '?' || c === '?' ? 'ilegivel' : !ok ? 'sobra' : !l || !c ? 'metade' : p === ok ? 'certo' : l + c === ok[1] + ok[0] ? 'trocado' : !x ? 'fora' : l === ok[0] ? 'coluna' : c === ok[1] ? 'linha' : 'outro';
      return { l, c, x, tipo }; });
    const saiu = lista.map(p => p.x || (p.tipo === 'vazio' ? '_' : '?')).join(''), ruim = lista.findIndex(p => p.tipo !== 'certo');
    return { lista, saiu, certo: ruim < 0 && lista.length === certo.length, ruim, ilegivel: lista.some(p => p.tipo === 'ilegivel') };
  }
  // cada tampinha sozinha: 'ok' no lugar certo, 'no' errada ou sobrando, '' vazia ou que a câmera não leu
  const marcas = (f, t) => { const certo = f.j === 'c' ? f.r : cifrar(f.r, f.ch).join(''); return Array.from({ length: 12 }, (_, i) => !t[i] || t[i] === '?' ? '' : t[i] === certo[i] ? 'ok' : 'no'); };
  // uma frase que ensina, sobre o primeiro par errado
  function dica(f, a) {
    if (f.j === 'c') return dicaC(f, a);
    const n = ['1º', '2º', '3º', '4º', '5º', '6º']; if (a.certo) return 'Mensagem certa!'; const i = a.ruim; if (i < 0) return f.m === 3 ? 'Ainda falta alguma letra.' : 'Faltam tampinhas.';
    const p = a.lista[i], alvo = f.m === 3 ? 'da resposta' : 'da letra ' + f.r[i], onde = `No ${n[i]} par`;
    return { vazio: `Falta o ${n[i]} par.`, metade: `${onde} falta uma tampinha. Cada letra usa duas.`, ilegivel: `Não li o ${n[i]} par. Toque na tampinha com ? ou leia de novo.`, trocado: `${onde}, a ordem está trocada. Primeiro a linha, depois a coluna.`,
      fora: `${onde}, ${f.ch.l.indexOf(p.l) < 0 ? `não existe a linha ${p.l}` : `não existe a coluna ${p.c}`} nesta grade.`, coluna: `${onde}, a linha está certa. Confira a coluna.`, linha: `${onde}, a coluna está certa. Confira a linha.`, outro: `Confira o ${n[i]} par: procure de novo a linha e a coluna ${alvo}.`, sobra: 'Tem tampinha a mais. Tire o que sobrou.' }[p.tipo];
  }
  const api = { LETRAS, SIMPLES, cifrar, letra, decifrar, avaliar, marcas, dica, LUGARES, LUGARES_C, lugares, MARCA, MARCAS, BITS, MUNDOS, FASES, ABC, cesar, MUNDOS_C, CESAR, porN, G5, D5, K5, PARADAS, cifra5, letra5, MUNDOS_M, MAOS, MAIS, LIVRES, CHAVES, L5 };
  if (typeof module !== 'undefined') module.exports = api; else raiz.CIFRA = api;
})(this);
