/* Mini jogos do Bah, tu sabia? — pênaltis, embaixadinha e quiz.
   Clubes do Sul só por nome e cores (sem escudo). Quiz só com fatos conferidos: roteiros #004, #005 e #014
   (sites dos clubes, CBF, Museu do Futebol, RSSSF) e, pros outros times, RSSSF/Wikipédia (Copa do Brasil 1991,
   Brasileiro 1985 e 2001, Gauchão 2000), Lance e NSC Total (clássico de Florianópolis), UFPel (Xavante). */
(() => {
  const W = 360, H = 480;
  const cv = document.getElementById('jcanvas');
  const ctx = cv.getContext('2d');
  const over = document.getElementById('jover');
  const quizBox = document.getElementById('quiz');
  const placar = document.getElementById('jplacar');
  const SITE = location.origin + location.pathname;

  // ---------- times (só cores) ----------
  // times do Sul (RS, SC, PR): só nome e cores, sem escudo
  const TIMES = {
    gremio: { nome: 'Grêmio', uf: 'RS', c: ['#1B6EC2', '#111111', '#FFFFFF'] },
    inter: { nome: 'Inter', uf: 'RS', c: ['#C8102E', '#FFFFFF', '#C8102E'] },
    juventude: { nome: 'Juventude', uf: 'RS', c: ['#0B8A3E', '#FFFFFF', '#0B8A3E'] },
    caxias: { nome: 'Caxias', uf: 'RS', c: ['#7B1E2B', '#FFFFFF', '#7B1E2B'] },
    brasil: { nome: 'Brasil de Pelotas', uf: 'RS', c: ['#C8102E', '#111111', '#C8102E'] },
    pelotas: { nome: 'Pelotas', uf: 'RS', c: ['#1F4FA8', '#F2C200', '#1F4FA8'] },
    avai: { nome: 'Avaí', uf: 'SC', c: ['#1F5FB8', '#FFFFFF', '#1F5FB8'] },
    figueirense: { nome: 'Figueirense', uf: 'SC', c: ['#111111', '#FFFFFF', '#111111'] },
    criciuma: { nome: 'Criciúma', uf: 'SC', c: ['#F2C200', '#111111', '#FFFFFF'] },
    chapecoense: { nome: 'Chapecoense', uf: 'SC', c: ['#0B8A3E', '#FFFFFF', '#0B8A3E'] },
    joinville: { nome: 'Joinville', uf: 'SC', c: ['#C8102E', '#111111', '#FFFFFF'] },
    athletico: { nome: 'Athletico', uf: 'PR', c: ['#C8102E', '#111111', '#C8102E'] },
    coritiba: { nome: 'Coritiba', uf: 'PR', c: ['#0B6B3A', '#FFFFFF', '#0B6B3A'] },
    parana: { nome: 'Paraná Clube', uf: 'PR', c: ['#1F4FA8', '#C8102E', '#FFFFFF'] },
  };
  const ls = { get(k, d) { try { const v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch { return d; } },
               set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} } };
  let time = ls.get('bts_time', 'gremio');
  if (!TIMES[time]) time = 'gremio';

  // ---------- imagens ----------
  const img = (s) => { const i = new Image(); i.src = s; return i; };
  const PIA = img('img/pia.webp'), CUSCO = img('img/cusco.webp');

  // ---------- canvas nítido ----------
  function ajusta() {
    const dpr = Math.min(3, window.devicePixelRatio || 1);
    cv.width = W * dpr; cv.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  ajusta();
  const pos = (e) => { const r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) * W / r.width, y: (e.clientY - r.top) * H / r.height }; };

  // ---------- som (sintetizado, nada baixado) ----------
  let ac = null;
  const audio = () => { try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); } catch { ac = null; } return ac; };
  function tom(f, d, tipo = 'sine', v = 0.15, ate) {
    const a = audio(); if (!a) return;
    const o = a.createOscillator(), g = a.createGain();
    o.type = tipo; o.frequency.setValueAtTime(f, a.currentTime);
    if (ate) o.frequency.exponentialRampToValueAtTime(ate, a.currentTime + d);
    g.gain.setValueAtTime(v, a.currentTime); g.gain.exponentialRampToValueAtTime(0.001, a.currentTime + d);
    o.connect(g).connect(a.destination); o.start(); o.stop(a.currentTime + d);
  }
  function ruido(d, v = 0.2) {
    const a = audio(); if (!a) return;
    const b = a.createBuffer(1, a.sampleRate * d, a.sampleRate), x = b.getChannelData(0);
    for (let i = 0; i < x.length; i++) x[i] = (Math.random() * 2 - 1) * (1 - i / x.length);
    const s = a.createBufferSource(), g = a.createGain(), f = a.createBiquadFilter();
    f.type = 'bandpass'; f.frequency.value = 900; g.gain.value = v;
    s.buffer = b; s.connect(f).connect(g).connect(a.destination); s.start();
  }
  const SOM = {
    chute: () => tom(160, 0.12, 'triangle', 0.3, 60),
    toque: () => tom(420, 0.08, 'triangle', 0.25, 200),
    gol: () => { ruido(1.2, 0.35); tom(523, 0.15); setTimeout(() => tom(659, 0.15), 120); setTimeout(() => tom(784, 0.3), 240); },
    defesa: () => { tom(300, 0.25, 'sawtooth', 0.08, 120); },
    fora: () => tom(220, 0.4, 'sine', 0.12, 110),
    apito: () => { tom(2600, 0.35, 'square', 0.04); },
    certo: () => { tom(660, 0.1); setTimeout(() => tom(880, 0.18), 90); },
    errado: () => tom(200, 0.3, 'sawtooth', 0.07, 140),
  };

  // ---------- desenho comum ----------
  function bola(x, y, r, rot = 0) {
    const c = TIMES[time].c;
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
    ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fillStyle = '#fff'; ctx.fill();
    ctx.save(); ctx.clip();
    ctx.fillStyle = c[0]; ctx.fillRect(-r, -r * 0.62, r * 2, r * 0.42);
    ctx.fillStyle = c[1] === '#FFFFFF' ? c[0] : c[1]; ctx.fillRect(-r, r * 0.2, r * 2, r * 0.42);
    ctx.restore();
    ctx.lineWidth = Math.max(1.5, r * 0.08); ctx.strokeStyle = '#1A1208'; ctx.stroke();
    ctx.restore();
  }
  function torcida(y0, y1) {
    const c = TIMES[time].c;
    for (let i = 0; i < 9; i++) { ctx.fillStyle = c[i % 3] === '#FFFFFF' && i % 2 ? '#E9E2D2' : c[i % 3]; ctx.fillRect(i * 40, y0, 40, y1 - y0); }
    ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.fillRect(0, y0, W, y1 - y0);
    // cabecinhas
    for (let i = 0; i < 46; i++) {
      const x = (i * 37.3) % W, y = y0 + 10 + ((i * 13) % (y1 - y0 - 14));
      ctx.beginPath(); ctx.arc(x, y + Math.sin(Date.now() / 180 + i) * 1.5, 5, 0, Math.PI * 2);
      ctx.fillStyle = i % 3 ? '#E8C9A0' : '#7A4E2D'; ctx.fill();
    }
  }
  function gramado(y0) {
    for (let i = 0; i < 8; i++) { ctx.fillStyle = i % 2 ? '#2E8B47' : '#34995014'; ctx.fillStyle = i % 2 ? '#2E8B47' : '#349C50'; ctx.fillRect(0, y0 + i * ((H - y0) / 8), W, (H - y0) / 8 + 1); }
  }
  function texto(t, y, tam = 38, cor = '#fff') {
    ctx.font = `900 ${tam}px Montserrat, system-ui, sans-serif`; ctx.textAlign = 'center';
    ctx.lineWidth = tam / 5; ctx.strokeStyle = '#1A1208'; ctx.lineJoin = 'round';
    ctx.strokeText(t, W / 2, y); ctx.fillStyle = cor; ctx.fillText(t, W / 2, y);
  }

  // ======================================================================
  // PÊNALTIS: arrasta (ou toca) pra onde quer chutar; o Piá tenta pegar.
  // ======================================================================
  const GOL = { x0: 52, x1: 308, y0: 112, y1: 222 }; // trave
  const P = { kicks: [], estado: 'mira', t: 0, alvo: null, goleiro: null, msg: '', drag: null };
  function penaltisReset() { P.kicks = []; P.estado = 'mira'; P.msg = ''; P.alvo = null; P.goleiro = null; esconde(); }
  function penaltisDesenha(now) {
    torcida(0, 96); gramado(96);
    // grande área
    ctx.strokeStyle = 'rgba(255,255,255,.8)'; ctx.lineWidth = 3;
    ctx.strokeRect(20, GOL.y1, 320, 150); ctx.strokeRect(95, GOL.y1, 170, 55);
    ctx.beginPath(); ctx.arc(180, 425, 4, 0, Math.PI * 2); ctx.fillStyle = '#fff'; ctx.fill();
    // rede
    ctx.fillStyle = 'rgba(255,255,255,.12)'; ctx.fillRect(GOL.x0, GOL.y0, GOL.x1 - GOL.x0, GOL.y1 - GOL.y0);
    ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = 1;
    for (let x = GOL.x0; x <= GOL.x1; x += 12) { ctx.beginPath(); ctx.moveTo(x, GOL.y0); ctx.lineTo(x, GOL.y1); ctx.stroke(); }
    for (let y = GOL.y0; y <= GOL.y1; y += 12) { ctx.beginPath(); ctx.moveTo(GOL.x0, y); ctx.lineTo(GOL.x1, y); ctx.stroke(); }
    // goleiro (Piá)
    const t = P.estado === 'voo' || P.estado === 'fim' ? Math.min(1, (now - P.t) / 420) : 0;
    let gx = 180, gy = GOL.y1, rot = 0;
    if (P.goleiro) { const e = 1 - Math.pow(1 - t, 3); gx = 180 + (P.goleiro.x - 180) * e; gy = GOL.y1 + (P.goleiro.alto ? -26 : 0) * e; rot = P.goleiro.lado * 1.15 * e; }
    else { gx = 180 + Math.sin(now / 260) * 14; }
    if (PIA.complete && PIA.naturalWidth) {
      const h = 112, w = h * PIA.naturalWidth / PIA.naturalHeight;
      ctx.save(); ctx.translate(gx, gy); ctx.rotate(rot); ctx.drawImage(PIA, -w / 2, -h, w, h); ctx.restore();
    }
    // traves por cima
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 6; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(GOL.x0, GOL.y1); ctx.lineTo(GOL.x0, GOL.y0); ctx.lineTo(GOL.x1, GOL.y0); ctx.lineTo(GOL.x1, GOL.y1); ctx.stroke();
    // mira
    if (P.estado === 'mira' && P.drag) {
      ctx.setLineDash([6, 6]); ctx.strokeStyle = '#F2C14A'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(180, 425); ctx.lineTo(P.drag.x, P.drag.y); ctx.stroke(); ctx.setLineDash([]);
    }
    // bola
    let bx = 180, by = 425, br = 15;
    if (P.alvo) {
      const k = Math.min(1, (now - P.t) / 480), e = 1 - Math.pow(1 - k, 2);
      bx = 180 + (P.alvo.x - 180) * e; by = 425 + (P.alvo.y - 425) * e - Math.sin(e * Math.PI) * 30; br = 15 - 6 * e;
      if (P.estado === 'fim' && P.res === 'defesa') { bx = gx + P.goleiro.lado * 30; by = gy - 60; }
      bola(bx, by, br, k * 12);
    } else bola(bx, by, br);
    // placar de bolinhas
    for (let i = 0; i < 5; i++) {
      const r = P.kicks[i];
      ctx.beginPath(); ctx.arc(120 + i * 30, 462, 10, 0, Math.PI * 2);
      ctx.fillStyle = r === undefined ? 'rgba(0,0,0,.35)' : r ? '#2ECC71' : '#E74C3C'; ctx.fill();
      ctx.lineWidth = 2; ctx.strokeStyle = '#fff'; ctx.stroke();
    }
    if (P.estado === 'mira' && !P.kicks.length && !P.drag) texto('ARRASTA PRA CHUTAR 👆', 330, 20);
    if (P.msg) texto(P.msg, 300, 44, P.res === 'gol' ? '#F2C14A' : '#fff');
  }
  function chuta(x, y) {
    if (P.estado !== 'mira') return;
    P.alvo = { x, y }; P.t = performance.now(); P.estado = 'voo'; SOM.chute();
    // o Piá escolhe um canto (às vezes adivinha a intenção do chute)
    const lados = [-1, 0, 1];
    let lado = lados[Math.floor(Math.random() * 3)];
    if (Math.random() < 0.2) lado = x < 140 ? -1 : x > 220 ? 1 : 0;
    const alto = Math.random() < 0.4;
    P.goleiro = { lado, alto, x: 180 + lado * 82 };
    const dentro = x > GOL.x0 + 4 && x < GOL.x1 - 4 && y > GOL.y0 + 4 && y < GOL.y1;
    const gyAlvo = alto ? GOL.y1 - 70 : GOL.y1 - 40;
    const angulo = y < GOL.y0 + 30 && Math.abs(x - 180) > 85; // no ângulo ninguém pega
    const pega = dentro && !angulo && Math.abs(x - P.goleiro.x) < 40 && Math.abs(y - gyAlvo) < 44;
    P.res = !dentro ? 'fora' : pega ? 'defesa' : 'gol';
    setTimeout(() => {
      P.estado = 'fim';
      P.kicks.push(P.res === 'gol');
      P.msg = P.res === 'gol' ? 'GOOOL!' : P.res === 'defesa' ? 'O PIÁ PEGOU!' : 'PRA FORA!';
      SOM[P.res === 'gol' ? 'gol' : P.res === 'defesa' ? 'defesa' : 'fora']();
      setTimeout(() => {
        if (P.kicks.length >= 5) return penaltisFim();
        P.estado = 'mira'; P.alvo = null; P.goleiro = null; P.msg = '';
      }, 1100);
    }, 480);
  }
  function penaltisFim() {
    const g = P.kicks.filter(Boolean).length;
    const rec = Math.max(ls.get('bts_pen', 0), g); ls.set('bts_pen', rec);
    const frase = g === 5 ? 'Bah! Cinco de cinco, tu é craque! 🏆' : g >= 3 ? 'Mandou bem, tchê! O Piá suou.' : g >= 1 ? 'O Piá tá de parabéns hoje 😅' : 'Capaz! O Piá fechou o gol!';
    mostra(`<div class="jgrande">${g} de 5</div><p>${frase}</p><p class="jrec">Teu recorde: ${rec} de 5</p>`,
      `Fiz ${g} de 5 nos pênaltis contra o Piá do Bah, tu sabia? ⚽ Duvido tu fazer mais: ${SITE}#jogos`, penaltisReset);
  }

  // ======================================================================
  // EMBAIXADINHA: toca na bola pra ela não cair.
  // ======================================================================
  const E = { x: 180, y: 360, vx: 0, vy: 0, rot: 0, n: 0, estado: 'parado', au: 0 };
  const CHAO = 410, R = 26;
  function embReset() { Object.assign(E, { x: 180, y: CHAO - R, vx: 0, vy: 0, n: 0, estado: 'parado', au: 0 }); esconde(); }
  function embToque(p) {
    if (E.estado === 'caiu') return;
    const d = Math.hypot(p.x - E.x, p.y - E.y);
    if (d > R * 1.9) return;
    E.estado = 'jogo'; E.n++;
    E.vy = -(9.2 + Math.random() * 1.6);
    E.vx = Math.max(-6, Math.min(6, (E.x - p.x) * 0.18 + (Math.random() - 0.5) * 2.4 * (1 + E.n / 25)));
    SOM.toque();
    const rec = ls.get('bts_emb', 0);
    if (E.n === rec + 1 && rec > 0) { E.au = performance.now(); }
  }
  function embPasso() {
    if (E.estado !== 'jogo') return;
    E.vy += 0.36 + Math.min(0.18, E.n * 0.004);
    E.x += E.vx; E.y += E.vy; E.rot += E.vx * 0.05;
    if (E.x < R) { E.x = R; E.vx = Math.abs(E.vx) * 0.8; }
    if (E.x > W - R) { E.x = W - R; E.vx = -Math.abs(E.vx) * 0.8; }
    if (E.y < R) { E.y = R; E.vy = Math.abs(E.vy) * 0.5; }
    if (E.y > CHAO - R) { E.y = CHAO - R; E.estado = 'caiu'; SOM.apito(); setTimeout(embFim, 500); }
  }
  function embDesenha(now) {
    torcida(0, 120); gramado(120);
    ctx.fillStyle = 'rgba(0,0,0,.18)'; ctx.fillRect(0, CHAO, W, H - CHAO);
    // Cusco assistindo
    if (CUSCO.complete && CUSCO.naturalWidth) {
      const h = 92, w = h * CUSCO.naturalWidth / CUSCO.naturalHeight, pulo = now - E.au < 900 ? -Math.abs(Math.sin((now - E.au) / 90)) * 14 : 0;
      ctx.drawImage(CUSCO, W - w - 10, CHAO + 4 - h + 52 + pulo, w, h);
      if (now - E.au < 900) { ctx.font = '900 16px Montserrat, sans-serif'; ctx.fillStyle = '#fff'; ctx.textAlign = 'right'; ctx.fillText('AU AU! RECORDE!', W - 12, CHAO - 50); }
    }
    // sombra
    const s = Math.max(0.3, 1 - (CHAO - R - E.y) / 400);
    ctx.beginPath(); ctx.ellipse(E.x, CHAO + 4, R * s, 6 * s, 0, 0, Math.PI * 2); ctx.fillStyle = 'rgba(0,0,0,.3)'; ctx.fill();
    bola(E.x, E.y, R, E.rot);
    texto(String(E.n), 200, 96, '#F2C14A');
    texto(`recorde: ${ls.get('bts_emb', 0)}`, 236, 18);
    if (E.estado === 'parado') texto('TOCA NA BOLA 👆', 300, 26);
  }
  function embFim() {
    const n = E.n, rec = Math.max(ls.get('bts_emb', 0), n); const novo = n > ls.get('bts_emb', 0); ls.set('bts_emb', rec);
    const frase = n >= 30 ? 'Isso é coisa de profissional, tchê! 🤯' : n >= 15 ? 'Bah, que perna boa!' : n >= 5 ? 'Tá pegando o jeito!' : 'Calma, todo craque começou assim 😅';
    mostra(`<div class="jgrande">${n} ${n === 1 ? 'toque' : 'toques'}</div><p>${frase}</p><p class="jrec">${novo && n ? '🏅 Recorde novo!' : 'Teu recorde: ' + rec}</p>`,
      `Fiz ${n} embaixadinhas no site do Bah, tu sabia? ⚽ Duvido tu passar: ${SITE}#jogos`, embReset);
  }

  // ======================================================================
  // QUIZ do futebol gaúcho (5 perguntas sorteadas)
  // ======================================================================
  const PERG = [
    { p: 'Em que ano foi fundado o Grêmio?', o: ['1903', '1909', '1913'], c: 0, e: 'Em 15 de setembro de 1903, em Porto Alegre.' },
    { p: 'Quando foi fundado o Inter?', o: ['15 de setembro de 1903', '4 de abril de 1909', '29 de junho de 1913'], c: 1, e: 'O Sport Club Internacional nasceu em 4 de abril de 1909.' },
    { p: 'Por que o Inter foi criado?', o: ['Por uma bola que furou', 'Três irmãos não tinham onde jogar bola', 'Uma briga de solteiros e casados'], c: 1, e: 'Os irmãos Poppe, filhos de imigrantes italianos, criaram o próprio clube.' },
    { p: 'Qual foi o placar do primeiro Gre-Nal, em 1909?', o: ['1 × 1', '3 × 2 pro Inter', '10 × 0 pro Grêmio'], c: 2, e: 'Até hoje é a maior goleada da história do clássico.' },
    { p: 'Contra quem o Grêmio venceu o Mundial de 1983?', o: ['Hamburgo', 'Barcelona', 'Milan'], c: 0, e: 'Dois a um, com dois gols do Renato.' },
    { p: 'Quem fez o gol do Inter na final do Mundial de 2006, contra o Barcelona?', o: ['Fernandão', 'Adriano Gabiru', 'Falcão'], c: 1, e: 'Um a zero, gol de Adriano Gabiru, no Japão.' },
    { p: 'Em que ano foi inaugurado o Beira-Rio?', o: ['1954', '1969', '2012'], c: 1, e: 'Em 1969, num aterro do Guaíba, com torcedor levando tijolo pra obra.' },
    { p: 'Na Batalha dos Aflitos (2005), com quantos jogadores o Grêmio fez o gol da vitória?', o: ['7', '9', '10'], c: 0, e: 'Com só sete em campo, fez 1 × 0 e voltou pra Série A.' },
    { p: 'Por que o Juventude é chamado de Papo?', o: ['Porque o time falava muito em campo', 'O rival disse que tinham "muito papo e pouco futebol"', 'Por causa de um jogador chamado Papo'], c: 1, e: 'Em 1920. Um dirigente respondeu: "quem tem papo é papagaio!"' },
    { p: 'Em que ano o Juventude foi campeão da Copa do Brasil?', o: ['1983', '1999', '2010'], c: 1, e: 'Empatou 0 × 0 com o Botafogo no Maracanã e levou a taça.' },
    { p: 'Qual é o nome do estádio do Juventude?', o: ['Alfredo Jaconi', 'Olímpico', 'Eucaliptos'], c: 0, e: 'Leva o nome de um jogador, treinador e presidente do clube.' },
    { p: 'Qual é o único clube do interior gaúcho que já jogou a Libertadores?', o: ['Caxias', 'Juventude', 'Brasil de Pelotas'], c: 1, e: 'O Juventude jogou a Libertadores de 2000.' },
    { p: 'Em 2017, o Grêmio ganhou a Libertadores pela…', o: ['primeira vez', 'segunda vez', 'terceira vez'], c: 2, e: 'Antes vieram 1983 e 1995.' },
    { p: 'Qual time catarinense ganhou a Copa do Brasil de 1991, com Felipão de técnico?', o: ['Avaí', 'Criciúma', 'Figueirense'], c: 1, e: 'O Criciúma decidiu com o Grêmio e levou no gol fora de casa (1 × 1 e 0 × 0).' },
    { p: 'Qual foi o primeiro clube do Paraná campeão brasileiro?', o: ['Coritiba', 'Athletico', 'Paraná Clube'], c: 0, e: 'Em 1985, nos pênaltis, contra o Bangu, no Maracanã.' },
    { p: 'Contra quem o Athletico decidiu o Brasileirão de 2001, o seu primeiro?', o: ['Bangu', 'São Caetano', 'Grêmio'], c: 1, e: 'Venceu as duas finais contra o São Caetano.' },
    { p: 'Qual é o apelido do Brasil de Pelotas?', o: ['Lobão', 'Xavante', 'Papo'], c: 1, e: 'Uma das versões diz que o apelido veio de um dirigente do rival, e a torcida abraçou.' },
    { p: 'Em 2000, o Caxias foi campeão gaúcho em cima de quem?', o: ['Grêmio', 'Inter', 'Juventude'], c: 0, e: '3 × 0 no Centenário e 0 × 0 no Olímpico, com Tite de técnico.' },
    { p: 'Avaí × Figueirense é o clássico de qual cidade?', o: ['Joinville', 'Criciúma', 'Florianópolis'], c: 2, e: 'É o maior clássico do futebol catarinense.' },
    { p: 'O Atletiba é o clássico entre quais times?', o: ['Athletico e Coritiba', 'Avaí e Figueirense', 'Brasil e Pelotas'], c: 0, e: 'O grande clássico de Curitiba.' },
    { p: 'Em que ano o Inter ganhou a sua segunda Libertadores?', o: ['2006', '2010', '2017'], c: 1, e: 'Em 2010, vencendo o Chivas, do México, na final.' },
  ];
  const Q = { lista: [], i: 0, pts: 0 };
  function quizReset() {
    Q.lista = PERG.slice().sort(() => Math.random() - 0.5).slice(0, 5).map((q) => {
      const ord = [0, 1, 2].sort(() => Math.random() - 0.5);
      return { ...q, o: ord.map((k) => q.o[k]), c: ord.indexOf(q.c) };
    });
    Q.i = 0; Q.pts = 0; esconde(); quizMostra();
  }
  function quizMostra() {
    const q = Q.lista[Q.i];
    quizBox.innerHTML = `<div class="qtopo">Pergunta ${Q.i + 1} de 5 <span>⭐ ${Q.pts}</span></div>
      <div class="qperg">${q.p}</div>
      <div class="qops">${q.o.map((o, k) => `<button type="button" data-k="${k}">${o}</button>`).join('')}</div>
      <div class="qexp"></div>`;
    quizBox.querySelectorAll('.qops button').forEach((b) => b.addEventListener('click', () => quizResponde(+b.dataset.k)));
  }
  function quizResponde(k) {
    const q = Q.lista[Q.i], bs = quizBox.querySelectorAll('.qops button');
    if (bs[0].disabled) return;
    bs.forEach((b, j) => { b.disabled = true; if (j === q.c) b.classList.add('ok'); else if (j === k) b.classList.add('no'); });
    const acertou = k === q.c; if (acertou) Q.pts++;
    (acertou ? SOM.certo : SOM.errado)();
    const ex = quizBox.querySelector('.qexp');
    ex.innerHTML = `<b>${acertou ? 'Bah, acertou! ✅' : 'Errou, tchê ❌'}</b> ${q.e}<br><button type="button" class="btn btn-mos qprox">${Q.i < 4 ? 'Próxima ›' : 'Ver resultado'}</button>`;
    ex.querySelector('.qprox').addEventListener('click', () => { Q.i++; if (Q.i < 5) quizMostra(); else quizFim(); });
  }
  function quizFim() {
    const n = Q.pts, rec = Math.max(ls.get('bts_quiz', 0), n); ls.set('bts_quiz', rec);
    const frase = n === 5 ? 'Tu é enciclopédia do futebol do Sul! 📚' : n >= 3 ? 'Bah, tu manja!' : 'Assiste os vídeos do canal e tenta de novo 😉';
    quizBox.innerHTML = '';
    mostra(`<div class="jgrande">${n} de 5</div><p>${frase}</p><p class="jrec">Teu recorde: ${rec} de 5</p>`,
      `Acertei ${n} de 5 no quiz do futebol do Sul do Bah, tu sabia? 🧠⚽ Duvido tu acertar mais: ${SITE}#jogos`, quizReset);
  }

  // ---------- tela de resultado ----------
  function mostra(html, txtShare, denovo) {
    over.innerHTML = `${html}<div class="jbtns"><button type="button" class="btn btn-mos" id="jdenovo">🔁 Jogar de novo</button>
      <a class="btn btn-wpp" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(txtShare)}">📲 Desafiar no WhatsApp</a></div>`;
    over.hidden = false;
    over.querySelector('#jdenovo').addEventListener('click', denovo);
  }
  function esconde() { over.hidden = true; over.innerHTML = ''; }

  // ---------- troca de jogo ----------
  let jogo = 'pen';
  function abre(j) {
    jogo = j;
    document.querySelectorAll('.jtabs button').forEach((b) => b.classList.toggle('on', b.dataset.j === j));
    cv.hidden = j === 'quiz'; quizBox.hidden = j !== 'quiz';
    placar.textContent = j === 'pen' ? 'Arrasta o dedo da bola pro canto (ou toca no gol). O Piá vai tentar pegar!' :
      j === 'emb' ? 'Toca na bola pra ela não cair. Quanto mais toques, mais difícil fica!' :
      'Cinco perguntas sorteadas sobre o futebol do Sul. Só fatos com fonte! 😉';
    if (j === 'pen') penaltisReset(); else if (j === 'emb') embReset(); else quizReset();
  }
  document.querySelectorAll('.jtabs button').forEach((b) => b.addEventListener('click', () => abre(b.dataset.j)));
  const sel = document.getElementById('jtime');
  ['RS', 'SC', 'PR'].forEach((uf) => {
    const g = document.createElement('optgroup'); g.label = uf === 'RS' ? 'Rio Grande do Sul' : uf === 'SC' ? 'Santa Catarina' : 'Paraná';
    Object.entries(TIMES).filter(([, t]) => t.uf === uf).forEach(([k, t]) => { const o = document.createElement('option'); o.value = k; o.textContent = t.nome; g.appendChild(o); });
    sel.appendChild(g);
  });
  sel.value = time;
  sel.addEventListener('change', () => { time = sel.value; ls.set('bts_time', time); });

  // ---------- toque ----------
  cv.addEventListener('pointerdown', (e) => {
    audio(); const p = pos(e);
    if (jogo === 'emb') return embToque(p);
    if (jogo === 'pen' && P.estado === 'mira') { P.down = p; P.drag = null; cv.setPointerCapture(e.pointerId); }
  });
  cv.addEventListener('pointermove', (e) => {
    if (jogo !== 'pen' || !P.down) return;
    const p = pos(e), dx = p.x - P.down.x, dy = p.y - P.down.y;
    if (Math.hypot(dx, dy) > 12 && dy < 0) P.drag = alvoSwipe(dx, dy);
  });
  cv.addEventListener('pointerup', (e) => {
    if (jogo !== 'pen' || !P.down) return;
    const p = pos(e), dx = p.x - P.down.x, dy = p.y - P.down.y;
    P.down = null; P.drag = null;
    if (Math.hypot(dx, dy) < 12) { if (p.y < GOL.y1 + 30) chuta(p.x, Math.min(p.y, GOL.y1 - 8)); return; }
    if (dy > -10) return;
    const a = alvoSwipe(dx, dy); chuta(a.x, a.y);
  });
  // arrasto pra cima: direção dá o lado; comprimento dá a altura (forte demais passa por cima)
  function alvoSwipe(dx, dy) {
    const x = 180 + dx * (300 / Math.max(40, -dy)) * 0.55;
    const forca = Math.min(1.25, -dy / 200);
    const y = GOL.y1 - 14 - forca * 100;
    return { x, y };
  }
  cv.style.touchAction = 'none';

  // ---------- laço ----------
  let visivel = true;
  new IntersectionObserver((es) => { visivel = es[0].isIntersecting; }).observe(cv);
  function loop(now) {
    if (visivel && !cv.hidden) {
      ctx.clearRect(0, 0, W, H);
      if (jogo === 'pen') penaltisDesenha(now); else if (jogo === 'emb') { embPasso(); embDesenha(now); }
    }
    requestAnimationFrame(loop);
  }
  abre('pen');
  requestAnimationFrame(loop);
})();
