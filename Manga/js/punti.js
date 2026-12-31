/* Un punto per ogni voce, sempre gli stessi punti in disposizioni diverse. Le viste stanno in VISTE, dentro viste.js */
const Atlante = (() => {
  const tela = $('#tela'), cx = tela.getContext('2d'), palco = $('#palco'), lume = $('#lume'), didascalia = $('.forma');
  const N = EVENTI.length, F = () => new Float32Array(N), X = F(), Y = F(), VX = F(), VY = F(), TX = F(), TY = F(), TR = F().fill(3), RR = F().fill(3), LUCE = F().fill(1), TINTA = F(), ACC = F(), VIVO = new Uint8Array(N).fill(1);
  const RIT = Float32Array.from(EVENTI, d => caso(d.q + '~')), NOMI = EVENTI.map(d => d.n.length > 34 ? d.n.slice(0, 32).trimEnd() + '…' : d.n), NOTI = EVENTI.map(d => d.id).sort((a, b) => EVENTI[b].r - EVENTI[a].r);
  const RGB = EVENTI.map(d => GRUPPI[d.g].rgb), cache = {}, K = SITO.piano, tenue = a => `rgba(236,230,217,${a})`, FON = (p, s) => `${p} ${s}px Archivo, sans-serif`;
  const A = { W: 0, H: 0, N, X, Y, TX, TY, TR, VIVO, RIT, NOTI, cx, z: 1, px: 0, py: 0, area: null, passo: 3, tenue, FON, stretto: () => A.W < 760 };
  let dpr = 1, vista = 'forma', scelta = Object.keys(VISTE)[0], inizio = 0, vis = true, raf = 0, sopra = -1, mx = -999, my = -999, etich = [], tEtich = 0, forma = 0, fuoco = -1, ultimo = 0, eraMoto = false;
  A.scelto = A.mira = '';
  const V = () => VISTE[vista], due = () => V()?.due;

  function misura() {
    const r = tela.parentElement.getBoundingClientRect(), b = $('.comandi').offsetTop; A.W = r.width; A.H = r.height; dpr = Math.min(devicePixelRatio || 1, 2); tela.width = A.W * dpr; tela.height = A.H * dpr;
    A.area = A.stretto() ? { l: 14, r: A.W - 14, t: 170, b: b - 40 } : { l: 24, r: A.W - 36, t: 172, b: b - 46 }; A.area.b = Math.min(A.area.b, $('.comandi').offsetTop - 46); A.z = 1; A.px = A.py = 0; disponi(true);
  }
  /* mette i punti vicino a dove devono stare senza sovrapporli. modo: 'y' sposta solo in verticale, 'su' impila da una base, altrimenti a spirale */
  A.griglia = () => new Set();
  A.metti = (g, i, x0, y0, passo, modo, max = 1e9) => {
    const q = v => Math.round(v / passo), h = (a, b) => (a + 4000) * 16384 + b + 8000;
    if (modo === 'spirale') { for (let k = 0; k < max; k++) { const a = k * 2.39996, r = Math.sqrt(k) * passo * .55, c = q(x0 + Math.cos(a) * r), e = q(y0 + Math.sin(a) * r), w = h(c, e); if (!g.has(w)) { g.add(w); TX[i] = c * passo; TY[i] = e * passo; return true } } }
    else for (let dx = 0; dx < 5; dx++) for (const s of dx ? [dx, -dx] : [0]) { const c = q(x0) + s; for (let k = 0; k * passo <= max; k++) for (const v of k ? [k, -k] : [0]) { const w = h(c, q(y0) + v); if (!g.has(w)) { g.add(w); TX[i] = c * passo; TY[i] = (q(y0) + v) * passo; return true } } }
    TX[i] = x0; TY[i] = y0 + (RIT[i] - .5) * Math.min(max, 60); return false;
  };
  function disponi(subito) {
    VIVO.fill(1); titoli(); const st = A.stretto(), { W, H } = A;
    if (vista === 'forma') {
      const [k] = SITO.forme[forma], s = cache[k] ||= puntiSagoma(k, N), bw = st ? W * .86 : Math.min(W * (W < 1300 ? .5 : .54), 860), bh = st ? H * .42 : H * .7; let w = bw, h = w / s.r; if (h > bh) { h = bh; w = h * s.r }
      const ox = st ? (W - w) / 2 : W * .96 - w - Math.max(0, (W * .62 - w) / 2), oy = st ? 86 + (bh - h) / 2 : H * .1 + (H * .7 - h) / 2 + 20; s.o ||= s.p.map((p, i) => i).sort((a, b) => s.p[a][0] - s.p[b][0]);
      for (let i = 0; i < N; i++) { const p = s.p[s.o[i]]; TX[i] = ox + p[0] * w; TY[i] = oy + p[1] * h } TR.fill(clamp(s.passo * w * .4, .9, 7)); didascalia.innerHTML = SITO.didascalia(SITO.forme[forma][1]);
    } else {
      const p = Stato[K]; A.vero = 0; if (p) for (let i = 0; i < N; i++) if (EVENTI[i][K] !== p) VIVO[i] = 0; V().disponi(A, NOTI.filter(i => VIVO[i]), p); if (A.scelto) titoli(); { let m = 99; for (let i = 0; i < N; i++) if (VIVO[i] && TR[i] < m) m = TR[i]; A.passo = A.vero || clamp(m / .44, 1.5, 20) }
      for (let i = 0; i < N; i++) if (!VIVO[i]) { TX[i] = X[i]; TY[i] = Y[i]; VX[i] = VY[i] = 0 }
    }
    inizio = performance.now(); if (subito || FERMO.matches) { X.set(TX); Y.set(TY); RR.set(TR); VX.fill(0); VY.fill(0) } tEtich = 0; sveglia();
  }
  const sx = A.sx = x => due() ? A.W / 2 + (x - A.W / 2) * A.z + A.px : A.area.l + (x - A.area.l) * A.z + A.px, sy = A.sy = y => due() ? A.H / 2 + (y - A.H / 2) * A.z + A.py : A.area.t + (y - A.area.t) * A.z + A.py, spazio = () => A.passo * A.z;
  function limita() { if (due()) { const a = A.W / 2 * (A.z - 1) + 40, b = A.H / 2 * (A.z - 1) + 20; A.px = clamp(A.px, -a, a); A.py = clamp(A.py, -b, b) } else { A.px = clamp(A.px, -(A.area.r - A.area.l) * (A.z - 1), 0); A.py = clamp(A.py, -(A.area.b - A.area.t) * (A.z - 1), 0) } }
  function ingrandisci(f, x = A.W / 2, y = A.H / 2) { if (vista === 'forma') { if (f > 1.03) Lente.entra(); return } const z0 = A.z; A.z = clamp(A.z * f, 1, Math.max(4, Lente.massimo() / A.passo)); const k = A.z / z0; if (due()) { A.px = x - A.W / 2 - (x - A.W / 2 - A.px) * k; A.py = y - A.H / 2 - (y - A.H / 2 - A.py) * k } else { A.px = x - A.area.l - (x - A.area.l - A.px) * k; A.py = y - A.area.t - (y - A.area.t - A.py) * k } limita(); tEtich = 0; sveglia() }
  const crescita = () => A.z;

  function etichette() {
    etich = []; if (spazio() >= Lente.SOGLIA) return; const { W, area } = A, st = A.stretto(), occ = (V().occupati?.(A) || []).slice(), max = Math.round((st ? 8 + A.z * 3 : 24 + A.z * 7) * (Stato[K] || Stato.attivi() ? 2 : 1)); cx.font = FON(560, 13); let prove = 0;
    for (const i of NOTI) {
      if (etich.length >= max || prove > 900) break; if (!VIVO[i] || !EVENTI[i].on) continue; const x = sx(X[i]), y = sy(Y[i]); if (x < area.l || x > W - 16 || y < area.t - 24 || y > area.b + 8) continue; prove++;
      const off = RR[i] * crescita() + 6, t = NOMI[i], w = cx.measureText(t).width, dx = x + w + off + 9 > W ? -w - off : off, b = [x + dx - 5, y - 11, x + dx + w + 5, y + 9]; if (b[0] < 4 || occ.some(o => b[0] < o[2] && b[2] > o[0] && b[1] < o[3] && b[3] > o[1])) continue; occ.push(b); etich.push([i, dx, t]);
    }
  }
  function quadro(t) {
    raf = 0; const { W, H } = A, mosso = eraMoto, dt = clamp((t - ultimo) / 16.7, .1, 5), passi = Math.ceil(dt / 1.6), dp = dt / passi; ultimo = t; let moto = false; const el = t - inizio, inF = vista === 'forma', g0 = SITO.forme[forma][1], cr = inF ? 1 : crescita(), RT = 95, att = Math.pow(.8, dp), fermo = FERMO.matches, resp = Math.sin(t / 1300);
    cx.setTransform(dpr, 0, 0, dpr, 0, 0); cx.clearRect(0, 0, W, H); if (!inF) { const s = fermo ? 1 : Math.min(1, el / 900); if (s < 1) moto = true; cx.save(); V().fondale(A, Math.max(0, s * 1.6 - .6)); cx.restore() }
    let ult = ''; const det = !inF && spazio() >= Lente.SOGLIA, grandi = []; cx.save(); if (!inF && A.z > 1) { const m = due() && !A.stretto() ? 34 : 6, l = due() ? 0 : V().occupati?.(A)?.[0]?.[2] || 0; cx.beginPath(); cx.rect(l, A.area.t - m, W, A.area.b - A.area.t + 2 * m); cx.clip() }
    for (let i = 0; i < N; i++) {
      if (!VIVO[i] && LUCE[i] < .02) continue; const d = EVENTI[i];
      if (el > RIT[i] * (inF ? 420 : 620)) { const k = .024 + RIT[i] * .012; let dx = TX[i] - X[i], dy = TY[i] - Y[i]; if (Math.abs(dx) + Math.abs(dy) + Math.abs(VX[i]) + Math.abs(VY[i]) > .08) { for (let p = 0; p < passi; p++) { VX[i] = (VX[i] + dx * k * dp) * att; VY[i] = (VY[i] + dy * k * dp) * att; X[i] += VX[i] * dp; Y[i] += VY[i] * dp; dx = TX[i] - X[i]; dy = TY[i] - Y[i] } moto = true } else { X[i] = TX[i]; Y[i] = TY[i] } RR[i] += (TR[i] - RR[i]) * Math.min(1, .1 * dt) } else moto = true;
      const lT = !VIVO[i] ? 0 : inF || d.on ? A.mira && !inF && V().gruppo(d) !== A.mira ? .22 : 1 : .08, tT = inF ? SITO.acceso(d, g0) ? 1 : 0 : 1;
      if (Math.abs(lT - LUCE[i]) > .01) { LUCE[i] += (lT - LUCE[i]) * Math.min(1, (VIVO[i] ? .12 : .3) * dt); moto = true } else LUCE[i] = lT; if (Math.abs(tT - TINTA[i]) > .01) { TINTA[i] += (tT - TINTA[i]) * Math.min(1, .06 * dt); moto = true } else TINTA[i] = tT;
      if (LUCE[i] < .02) continue; let x = sx(X[i]), y = sy(Y[i]); { const m = Math.max(20, det ? spazio() : RR[i] * cr); if (x < -m || x > W + m || y < -m || y > H + m) continue } if (det && VIVO[i]) { grandi.push([i, x, y, LUCE[i]]); continue } if (inF && !fermo) y += Math.sin(t / 900 + X[i] * .012) * 2.2 + resp;
      const ddx = x - mx, ddy = y - my, q = ddx * ddx + ddy * ddy, aT = q < RT * RT ? 1 - Math.sqrt(q) / RT : 0; if (Math.abs(aT - ACC[i]) > .01) { ACC[i] += (aT - ACC[i]) * Math.min(1, .2 * dt); moto = true } else ACC[i] = aT;
      if (inF && ACC[i] > .01 && q > 1) { const f = ACC[i] * 16 / Math.sqrt(q); x += ddx * f; y += ddy * f }
      const c = RGB[i], m = TINTA[i], b = ACC[i] * .3, f = j => { const v = OSSO[j] * .86 + (c[j] - OSSO[j] * .86) * m; return v + (255 - v) * b | 0 }, col = m > .99 && b < .004 ? GRUPPI[d.g].c : `rgb(${f(0)},${f(1)},${f(2)})`;
      cx.globalAlpha = LUCE[i] * (inF ? m > .5 ? 1 : .5 + ACC[i] * .4 : 1); if (col !== ult) cx.fillStyle = ult = col; const r = RR[i] * cr * (1 + ACC[i] * (inF ? 1.3 : .4)); if (r < 1.5) cx.fillRect(x - r * .9, y - r * .9, r * 1.8, r * 1.8); else { cx.beginPath(); cx.arc(x, y, r, 0, 6.2832); cx.fill() }
    }
    if (det && Lente.disegna(cx, grandi, spazio(), i => { const d = EVENTI[i]; return { k: i, n: d.n, c: GRUPPI[d.g].c, fig: () => figura(d), sotto: [SITO.riga1(d), SITO.riga2(d)] } })) moto = true;
    cx.globalAlpha = 1; Lente.stato(inF ? 1 : A.z);
    if (!inF && el > 700) { if (!tEtich || t - tEtich > 180 && moto || !moto && mosso) { etichette(); tEtich = t } const a = clamp((el - 700) / 500, 0, 1); if (a < 1) moto = true; cx.font = FON(560, 13); cx.textBaseline = 'middle'; cx.lineJoin = 'round'; cx.globalAlpha = a; for (const [i, dx, s] of etich) { if (i === sopra) continue; const x = sx(X[i]), y = sy(Y[i]); cx.strokeStyle = 'rgba(15,18,17,.88)'; cx.lineWidth = 4; cx.strokeText(s, x + dx, y); cx.fillStyle = tenue(1); cx.fillText(s, x + dx, y); cx.strokeStyle = tenue(.95); cx.lineWidth = 1.3; cx.beginPath(); cx.arc(x, y, RR[i] * cr + 1.6, 0, 6.2832); cx.stroke() } cx.globalAlpha = 1; V().sopra?.(A, a) }
    cx.restore(); const s = sopra >= 0 ? sopra : fuoco; if (s >= 0 && !inF && !det) { const d = EVENTI[s]; cx.fillStyle = GRUPPI[d.g].c; cx.strokeStyle = tenue(1); cx.lineWidth = 2; cx.beginPath(); cx.arc(sx(X[s]), sy(Y[s]), RR[s] * cr + 4, 0, 6.2832); cx.fill(); cx.stroke() }
    eraMoto = moto; if (vis && !document.hidden && (moto || inF && !fermo)) raf = requestAnimationFrame(quadro);
  }
  function sveglia() { if (!raf && vis && !document.hidden) { ultimo = performance.now(); raf = requestAnimationFrame(quadro) } }
  function vicino(x, y, max) { let m = max * max, s = -1; for (let i = 0; i < N; i++) { if (!VIVO[i] || vista !== 'forma' && !EVENTI[i].on) continue; const a = sx(X[i]) - x, b = sy(Y[i]) - y, q = a * a + b * b; if (q < m) { m = q; s = i } } return s }
  function mostraLume(i, x, y) {
    if (i < 0) { lume.classList.remove('su'); lume._i = -1; Lente.via(); return } const d = EVENTI[i], { W, H } = A; if (lume._i !== i) { lume._i = i; lume.style.setProperty('--c', GRUPPI[d.g].c); lume.innerHTML = `<span class="l-img">${figura(d)}</span><strong style="${corpoNome(d)}">${esc(d.n)}</strong><span>${esc(SITO.riga1(d))}</span><span>${esc(SITO.riga2(d))}</span>`; nubi(lume) }
    const w = 232, h = lume.offsetHeight || 230; lume.style.transform = `translate(${clamp(x + 22 + w > W ? x - w - 22 : x + 22, 8, W - w - 8)}px,${clamp(y - h / 2, 74, H - h - 12)}px)`; lume.classList.add('su');
  }
  const dita = new Map(); let tr = null, pizz = 0;
  tela.addEventListener('pointermove', e => {
    const x = e.offsetX, y = e.offsetY; if (dita.has(e.pointerId)) { dita.set(e.pointerId, [x, y]); if (dita.size === 2) { const [a, b] = [...dita.values()], q = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pizz) ingrandisci(q / pizz, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2); pizz = q; tr.m = 99; return } const dx = x - tr.x, dy = y - tr.y; tr.m += Math.abs(dx) + Math.abs(dy); tr.x = x; tr.y = y; if (tr.m > 6 && A.z > 1 && vista !== 'forma') { A.px += dx; A.py += dy; const y0 = A.py; limita(); if (e.pointerType === 'touch') Lente.resto(y0 - A.py); tEtich = 0; tela.classList.add('presa'); mostraLume(-1); sopra = -1; sveglia(); return } }
    if (e.pointerType === 'touch') return; mx = x; my = y; fuoco = -1; const mira = !A.scelto && V()?.tocca?.(A, x, y) || ''; if (mira !== A.mira) { A.mira = mira; tEtich = 0 } const s = mira ? -1 : vicino(x, y, vista === 'forma' ? 12 : Math.max(16, spazio() * .5)); sopra = s; tela.style.cursor = s >= 0 || mira ? 'pointer' : A.z > 1 ? 'grab' : 'default'; mostraLume(s, x, y); sveglia();
  });
  tela.addEventListener('pointerdown', e => { dita.set(e.pointerId, [e.offsetX, e.offsetY]); pizz = 0; if (dita.size === 1) tr = { x: e.offsetX, y: e.offsetY, m: 0 }; if (e.pointerType === 'mouse') tela.setPointerCapture(e.pointerId) });
  const su = e => { if (!dita.delete(e.pointerId)) return; tela.classList.remove('presa'); if (e.type === 'pointerup' && !dita.size && tr.m < 8) { const g = !A.scelto && V()?.tocca?.(A, e.offsetX, e.offsetY); if (g) return apriGruppo(g); if (e.pointerType === 'touch') return Lente.tocco(e, { s: vista === 'forma' ? 0 : spazio(), dentro: vista !== 'forma', vicino, ingrandisci, mostra: (i, x, y) => { fuoco = i; mostraLume(i, x, y); sveglia() }, apri: i => apriScheda(EVENTI[i]) }); const s = vicino(e.offsetX, e.offsetY, Math.max(22, spazio() * .5)); if (s >= 0) { mostraLume(-1); apriScheda(EVENTI[s]) } } };
  tela.addEventListener('pointerup', su); tela.addEventListener('pointercancel', su); tela.addEventListener('pointerleave', e => { if (e.pointerType === 'touch') return; mx = my = -999; sopra = -1; A.mira = ''; mostraLume(-1); sveglia() });
  tela.addEventListener('wheel', e => { if (!(e.ctrlKey || e.metaKey || e.shiftKey) || vista === 'forma') return; e.preventDefault(); ingrandisci(Math.exp(-(e.deltaY || e.deltaX) * .0022), e.offsetX, e.offsetY) }, { passive: false });
  tela.addEventListener('dblclick', e => { if (sopra < 0) ingrandisci(2, e.offsetX, e.offsetY) });
  tela.addEventListener('keydown', e => { if (vista === 'forma') return; if (e.key === 'Escape' && A.scelto) return apriGruppo(''); const p = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (p) { e.preventDefault(); const l = EVENTI.filter(d => d.on && VIVO[d.id]).sort((a, b) => TX[a.id] - TX[b.id] || TY[a.id] - TY[b.id]); if (!l.length) return; const k = l.findIndex(d => d.id === fuoco); fuoco = l[clamp(k + p, 0, l.length - 1)].id; const x = sx(TX[fuoco]); if (x < A.area.l || x > A.W - 30) { A.px -= x - A.W / 2; limita() } mostraLume(fuoco, sx(TX[fuoco]), sy(TY[fuoco])); tela.setAttribute('aria-label', `${EVENTI[fuoco].n}, ${SITO.riga1(EVENTI[fuoco])}. Invio per aprire la scheda.`); sveglia() } else if (e.key === 'Enter' && fuoco >= 0) apriScheda(EVENTI[fuoco]); else if (e.key === '+') ingrandisci(1.5); else if (e.key === '-') ingrandisci(1 / 1.5) });
  tela.addEventListener('blur', () => { if (lume.classList.contains('tocco')) return; fuoco = -1; mostraLume(-1); sveglia() });

  /* apre un gruppo solo (un genere) a tutto spazio; vuoto: li rimette tutti */
  function apriGruppo(g) { A.scelto = g; A.mira = ''; A.z = 1; A.px = A.py = 0; sopra = fuoco = -1; mostraLume(-1); disponi() }
  function passa(v) { if (v === vista) return; vista = v; A.scelto = A.mira = ''; A.z = 1; A.px = A.py = 0; sopra = fuoco = -1; mostraLume(-1); palco.classList.toggle('aperto', v !== 'forma'); disponi() }
  $$('[data-vista]').forEach(b => b.addEventListener('click', () => { scelta = b.dataset.vista; $$('[data-vista]').forEach(x => x.setAttribute('aria-pressed', x === b)); if (vista === 'forma') $('#atlante').scrollIntoView(); passa(scelta) }));
  $$('[data-zoom]').forEach(b => b.addEventListener('click', () => { const v = +b.dataset.zoom, m = [A.W / 2, (A.area.t + A.area.b) / 2], i = v > 0 ? (spazio() < Lente.SOGLIA ? NOTI.find(i => VIVO[i] && EVENTI[i].on && Math.hypot(sx(X[i]) - m[0], sy(Y[i]) - m[1]) < Math.min(A.W, A.H) * .36) : null) ?? vicino(...m, 1e4) : -1, c = i < 0 ? m : [sx(X[i]), sy(Y[i])]; mostraLume(-1); fuoco = -1; Lente.dolce(v ? v > 0 ? 2.2 : 1 / 2.2 : 1 / A.z, k => { const p = i < 0 ? c : [sx(X[i]), sy(Y[i])]; ingrandisci(k, ...p); if (i >= 0) { A.px += (A.W / 2 - sx(X[i])) * .2; A.py += ((A.area.t + A.area.b) / 2 - sy(Y[i])) * .2; limita() } }) }));
  const scorri = () => passa(-palco.getBoundingClientRect().top / innerHeight > .3 ? scelta : 'forma'); addEventListener('scroll', scorri, { passive: true });
  new IntersectionObserver(e => { vis = e[0].isIntersecting; if (vis) sveglia() }).observe(palco); document.addEventListener('visibilitychange', sveglia);
  setInterval(() => { if (vista === 'forma' && vis && !document.hidden && !FERMO.matches && mx < 0) { forma = (forma + 1) % SITO.forme.length; didascalia.classList.add('via'); setTimeout(() => { didascalia.classList.remove('via'); if (vista === 'forma') disponi() }, 260) } }, 5600);

  const capo = $('#ere-capo'), barra = $('#ere');
  function titoli() {
    const p = PIANI.find(p => p.k === Stato[K]), i = PIANI.indexOf(p), fr = (q, t) => q ? `<button data-era="${q.k}" aria-label="${t}: ${q.n}">${t === 'Prima' ? '← ' : ''}<span>${q.n}</span>${t === 'Dopo' ? ' →' : ''}</button>` : '';
    const g = A.scelto; if (g) {
      const v = VISTE[scelta], o = A.ordine?.length ? A.ordine : Object.keys(GEN), j = o.indexOf(g), n = EVENTI.filter(d => v.gruppo(d) === g && (!p || d[K] === p.k)).length, b = (k, t) => k ? `<button data-gruppo="${k}" aria-label="${t}: ${v.nome(k)}">${t === 'Prima' ? '← ' : ''}<span>${v.nome(k)}</span>${t === 'Dopo' ? ' →' : ''}</button>` : '';
      capo.innerHTML = `<button class="torna" data-gruppo="">← ${v.tutti}</button><h2>${v.nome(g)}</h2><p>${p ? p.n + ', ' : ''}<b>${nf(n)}</b> ${SITO.tanti}, i più famosi al centro</p><div>${b(o[j - 1], 'Prima')}${b(o[j + 1], 'Dopo')}</div>`;
    } else capo.innerHTML = p ? `<button class="torna" data-era="">← ${SITO.tuttiPiani}</button><h2>${p.n}</h2><p>${p.d}, <b>${nf(EVENTI.filter(d => d[K] === p.k).length)}</b> ${SITO.tanti}</p><div>${fr(PIANI[i - 1], 'Prima')}${fr(PIANI[i + 1], 'Dopo')}</div>` : `<p>${VISTE[scelta].dice}</p>`;
    barra.innerHTML = PIANI.map(q => `<button data-era="${q.k}" aria-pressed="${q === p}">${q.n}</button>`).join('');
  }
  palco.addEventListener('click', e => { const u = e.target.closest('[data-gruppo]'); if (u) { apriGruppo(u.dataset.gruppo); capo.querySelector('.torna')?.focus({ preventScroll: true }); return } const b = e.target.closest('[data-era]'); if (b) { Stato.cambia({ [K]: b.dataset.era === Stato[K] ? '' : b.dataset.era }); (capo.querySelector('.torna') || barra.firstElementChild)?.focus({ preventScroll: true }) } });
  let chiave = ''; Stato.ascolta.push(() => { if (Stato[K] !== chiave) { chiave = Stato[K]; A.z = 1; A.px = A.py = 0; sopra = fuoco = -1; mostraLume(-1); disponi() } tEtich = 0; sveglia() });
  let lw = 0, lh = 0, lc = 0; new ResizeObserver(() => { const r = tela.parentElement.getBoundingClientRect(); if (Math.abs(r.width - lw) > 1 || Math.abs(r.height - lh) > 90) { lw = r.width; lh = r.height; misura() } }).observe(tela.parentElement); new ResizeObserver(() => { const h = document.querySelector('.comandi').offsetHeight; if (lc && Math.abs(h - lc) > 3) misura(); lc = h }).observe(document.querySelector('.comandi'));
  Lente.collega(() => sveglia()); misura(); if (!FERMO.matches) for (let i = 0; i < N; i++) { const a = RIT[i] * 6.283, r = Math.max(A.W, A.H) * (.35 + .5 * caso(i + 'r')); X[i] = A.W / 2 + Math.cos(a) * r; Y[i] = A.H / 2 + Math.sin(a) * r }
  document.fonts.ready.then(() => { tEtich = 0; sveglia() }); scorri(); sveglia(); return A;
})();
