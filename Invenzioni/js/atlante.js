/* L'atlante: 1 punto = 1 invenzione, sempre gli stessi punti in disposizioni diverse */
const Atlante = (() => {
  const tela = $('#tela'), cx = tela.getContext('2d'), palco = $('#palco'), lume = $('#lume'), didascalia = $('.forma');
  const N = EVENTI.length, X = new Float32Array(N), Y = new Float32Array(N), VX = new Float32Array(N), VY = new Float32Array(N), TX = new Float32Array(N), TY = new Float32Array(N);
  const RIT = Float32Array.from(EVENTI, d => caso(d.q + '~')), LUCE = new Float32Array(N).fill(1), TINTA = new Float32Array(N), ACC = new Float32Array(N), VIVO = new Uint8Array(N).fill(1);
  const NOMI = EVENTI.map(d => d.n.length > 36 ? d.n.slice(0, 34).trimEnd() + '…' : d.n);
  const NOTI = EVENTI.map(d => d.id).sort((a, b) => EVENTI[b].r - EVENTI[a].r);
  let W = 0, H = 0, dpr = 1, vista = 'forma', scelta = 'tempo', z = 1, px = 0, py = 0, area, corsie = [], R = 3, inizio = 0, sfondo = 0, vis = true, raf = 0, sopra = -1, mx = -999, my = -999, etich = [], tEtich = 0, forma = 0, fuoco = -1, ultimo = 0, eraMoto = false;
  const FORME = [['light-bulb', 'I'], ['stone-axe', 'P'], ['stone-wheel', 'A'], ['windmill', 'M'], ['steam-locomotive', 'I'], ['processor', 'D']], cache = {};
  const stretto = () => W < 760;

  function misura() {
    const r = tela.parentElement.getBoundingClientRect(); W = r.width; H = r.height; dpr = Math.min(devicePixelRatio || 1, 2);
    tela.width = W * dpr; tela.height = H * dpr;
    area = stretto() ? { l: 14, r: W - 14, t: 158, b: $('.comandi').offsetTop - 46 } : { l: 190, r: W - 36, t: 160, b: Math.min(H - 132, $('.comandi').offsetTop - 52) }; area.b = Math.min(area.b, $('.comandi').offsetTop - 46);
    z = 1; px = py = 0; disponi(true);
  }

  // aperta una sola era, la scala si ridistende: ogni tratto prende spazio in base a quanti eventi contiene
  let nodi = NODI, era = null;
  function scala() {
    era = Stato.periodo ? tratto(Stato.periodo) : null; if (!era) { nodi = NODI; return }
    if (!era.figli.length) { nodi = [[era.da, 0], [era.a, 1]]; return }
    const n = era.figli.map(p => Math.sqrt(EVENTI.filter(d => d.piano.k === p.k).length)), tot = n.reduce((a, b) => a + b) || 1; let q = 0;
    nodi = [[era.da, 0], ...era.figli.map((p, i) => [p.a, q += .6 / n.length + .4 * n[i] / tot])]; nodi.at(-1)[1] = 1;
  }
  const quota = y => quotaSu(nodi, y);
  const tx = y => area.l + quota(y) * (area.r - area.l);
  const ETA = [12, 86], lx = g => area.l + (g - ETA[0]) / (ETA[1] - ETA[0]) * (area.r - area.l);
  const quanti = f => EVENTI.filter(d => Stato.inEra(d) && f(d)).length;
  let mappa = {};

  // impacchetta senza sovrapporre: cerca il posto libero più vicino in verticale (o a spirale)
  function impacca(idx, fx, fy, passo, meta, spirale) {
    const g = new Map(), q = v => Math.round(v / passo), chiave = (a, b) => a * 4096 + b;
    for (const i of idx) {
      const x0 = fx(i), y0 = fy(i); let ok = false;
      if (spirale) {
        for (let k = 0; k < 2600 && !ok; k++) { const a = k * 2.39996, r = Math.sqrt(k) * passo * .55, cxx = q(x0 + Math.cos(a) * r), cy = q(y0 + Math.sin(a) * r), h = chiave(cxx, cy + 1000); if (!g.has(h)) { g.set(h, 1); TX[i] = cxx * passo; TY[i] = cy * passo; ok = true } }
      } else {
        for (let dx = 0; dx < 5 && !ok; dx++) for (const s of dx ? [dx, -dx] : [0]) {
          const c = q(x0) + s; if (c * passo > area.r + 2) continue;
          for (let k = 0; k * passo <= meta && !ok; k++) for (const v of k ? [k, -k] : [0]) { const h = chiave(c, v + 1000); if (!g.has(h)) { g.set(h, 1); TX[i] = c * passo + (x0 - q(x0) * passo) * .6; TY[i] = y0 + v * passo; ok = true; break } }
          if (ok) break;
        }
      }
      if (!ok) { TX[i] = x0; TY[i] = y0 + (RIT[i] - .5) * 2 * (meta || 0) }
    }
  }

  function disponi(subito) {
    VIVO.fill(1); scala(); titoli();
    if (vista !== 'forma' && era) EVENTI.forEach((d, i) => { if (!Stato.inEra(d)) { VIVO[i] = 0; TX[i] = X[i]; TY[i] = Y[i]; VX[i] = VY[i] = 0 } });
    if (vista === 'forma') {
      const [k, ep] = FORME[forma], s = cache[k] ||= puntiSagoma(k, N), st = stretto();
      const bw = st ? W * .86 : Math.min(W * (W < 1300 ? .5 : .56), 900), bh = st ? H * .42 : H * .7; let w = bw, h = w / s.r; if (h > bh) { h = bh; w = h * s.r }
      const ox = st ? (W - w) / 2 : W * .96 - w - Math.max(0, (W * .62 - w) / 2), oy = st ? 86 + (bh - h) / 2 : H * .1 + (H * .7 - h) / 2 + 20;
      // a sinistra il 2000 a.C., a destra oggi
      if (!s.o) { s.o = s.p.map((p, i) => i).sort((a, b) => s.p[a][0] - s.p[b][0]); }
      EVENTI.forEach((d, i) => { const p = s.p[s.o[i]]; TX[i] = ox + p[0] * w; TY[i] = oy + p[1] * h });
      R = clamp(s.passo * w * .38, 1, 7);
      didascalia.innerHTML = `A colori: ${EPOCHE.find(e => e[0] === ep)[1]}, <b>${nf(EVENTI.filter(d => d.epo === ep).length)}</b> invenzioni`;
    } else if (vista === 'tempo') {
      const ks = Object.keys(GRUPPI), n = ks.map(k => quanti(d => d.g === k)), pesi = n.map(v => Math.pow(v + 4, .62)), tot = pesi.reduce((a, b) => a + b), HH = area.b - area.t, basso = Math.min(54, HH / ks.length * .7);
      const passo = clamp(Math.sqrt((area.r - area.l) * HH / Math.max(1, quanti(d => 1))) * (era ? .5 : .42), stretto() ? 3 : 4, 14); R = passo * .44;
      let y = area.t; corsie = [];
      ks.forEach((k, j) => { const h = basso + (HH - ks.length * basso) * pesi[j] / tot, c = y + h / 2; corsie.push({ k, n: n[j], y, h, c }); impacca(NOTI.filter(i => VIVO[i] && EVENTI[i].g === k), i => tx(EVENTI[i].T), () => c, passo, h / 2 - passo * .8); y += h });
    } else if (vista === 'mappa') {
      const aw = W - (stretto() ? 12 : 60), ah = area.b - area.t + 40, s = Math.min(aw / 350, ah / 140); mappa = { s, ox: W / 2 + 5 * s, oy: area.t - 20 + ah / 2 + 12 * s };
      const passo = clamp(s * 1.1, 3.4, 7); R = passo * .42;
      impacca(NOTI.filter(i => VIVO[i] && EVENTI[i].p), i => mappa.ox + (EVENTI[i].p?.[0] ?? 0) * s, i => mappa.oy - (EVENTI[i].p?.[1] ?? 0) * s, passo, 0, true);
      EVENTI.forEach((d, i) => { if (!d.p) VIVO[i] = 0 });
    } else if (vista === 'eta') {
      const passo = stretto() ? 5 : 9; R = passo * .43; const col = {};
      NOTI.forEach(i => { const d = EVENTI[i]; if (!VIVO[i]) return; if (!d.eta) { VIVO[i] = 0; TX[i] = W * RIT[i]; TY[i] = H + 40; return } col[d.eta] = (col[d.eta] || 0) + 1 });
      const largo = lx(13) - lx(12), alto = area.b - area.t - 10, max = Math.max(1, ...Object.values(col)), per = Math.max(1, Math.floor(largo / passo)), p = Math.min(passo, alto / Math.ceil(max / per)), n = {};
      R = p * .43; Object.keys(GRUPPI).forEach(k => NOTI.forEach(i => { const d = EVENTI[i]; if (!VIVO[i] || d.g !== k) return; const m = n[d.eta] = (n[d.eta] ?? -1) + 1; TX[i] = lx(d.eta) + (m % per + .5) * p; TY[i] = area.b - 6 - (Math.floor(m / per) + .5) * p }));
    }
    inizio = performance.now();
    if (subito || FERMO.matches) { X.set(TX); Y.set(TY); VX.fill(0); VY.fill(0) }
    sfondo = FERMO.matches ? 1 : 0; tEtich = 0; sveglia();
  }

  const lento = () => vista === 'mappa';
  const sx = x => lento() ? W / 2 + (x - W / 2) * z + px : area.l + (x - area.l) * z + px, spazio = () => R / .43 * z;
  const sy = y => lento() ? H / 2 + (y - H / 2) * z + py : area.t + (y - area.t) * z + py;
  function limita() {
    if (lento()) { const mxx = W / 2 * (z - 1) + 40, myy = H / 2 * (z - 1) + 20; px = clamp(px, -mxx, mxx); py = clamp(py, -myy, myy) } else { px = clamp(px, -(area.r - area.l) * (z - 1), 0); py = clamp(py, -(area.b - area.t) * (z - 1), 0) }
  }
  function ingrandisci(f, x = W / 2, y = H / 2) {
    if (vista === 'forma') { if (f > 1.03) Lente.entra(); return } const z0 = z; z = clamp(z * f, 1, Math.max(4, Lente.massimo() * .43 / R)); const k = z / z0;
    if (lento()) { px = x - W / 2 - (x - W / 2 - px) * k; py = y - H / 2 - (y - H / 2 - py) * k } else { px = x - area.l - (x - area.l - px) * k; py = y - area.t - (y - area.t - py) * k }
    limita(); tEtich = 0; sveglia();
  }

  const FON = (p, s, w = 90) => `${p} ${s}px Archivo, sans-serif`;
  const tenue = a => `rgba(236,230,217,${a})`;
  function fondale(a) {
    cx.save(); cx.textBaseline = 'alphabetic';
    if (vista === 'tempo') {
      const st = stretto();
      for (const v of voci) {
        const x0 = sx(tx(v.da)); if (x0 < area.l - 2 || x0 > W) continue;
        cx.strokeStyle = tenue(.16 * a); cx.beginPath(); cx.moveTo(x0, area.t - (st ? 4 : 44)); cx.lineTo(x0, area.b + 8); cx.stroke();
      }
      seguiTitoli();
      cx.font = FON(450, 12); let fino = -99;
      if (!era) for (const p of PIANI) { const x0 = sx(tx(p.da)), x1 = sx(tx(p.a)); if (x1 < area.l - 2 || x0 > W) continue; cx.strokeStyle = tenue(.055 * a); cx.beginPath(); cx.moveTo(x0, area.t); cx.lineTo(x0, area.b); cx.stroke(); const w = cx.measureText(p.n).width; if (x1 - x0 > w + 12) { cx.fillStyle = tenue(.55 * a); cx.fillText(p.n, x0 + 6, area.b + 9) } }
      cx.textAlign = 'center'; cx.fillStyle = tenue(.66 * a); fino = -99;
      const segni = [-3400000, -50000, -10000, -3000, 1, 500, 1000, 1500, 1760, 1800, 1830, 1850, 1870, 1900, 1920, 1945, 1960, 1975, 1990, 2007, 2020], tutti = z > 2.5 || era;
      const anni = []; if (!tutti) anni.push(...segni); else for (let i = 1; i < nodi.length; i++) { const [y0] = nodi[i - 1], [y1] = nodi[i], pxa = (sx(tx(y1)) - sx(tx(y0))) / (y1 - y0), p = [1e6, 5e5, 2e5, 1e5, 2e4, 1e4, 5000, 2000, 1000, 500, 250, 100, 50, 25, 10, 5, 2, 1].filter(v => v * pxa > (y0 < -10000 ? 84 : 58)).at(-1) || 1e6; for (let y = Math.ceil(y0 / p) * p; y < y1; y += p) anni.push(y || 1) }
      for (const y of anni) { const x = sx(tx(y)), t = annoBreve(y); if (x < area.l - 4 || x > W - 14 || x - fino < (y < 200 ? 62 : 44)) continue; fino = x; cx.fillText(t, x, area.b + 28) }
      cx.textAlign = 'left';
      for (const c of corsie) {
        const cy = sy(c.y), y0 = Math.max(area.t, cy), y1 = Math.min(area.b, sy(c.y + c.h)); if (c.y > area.t && cy > area.t && cy < area.b) { cx.strokeStyle = tenue(.07 * a); cx.beginPath(); cx.moveTo(st ? 0 : 24, cy); cx.lineTo(W, cy); cx.stroke() } if (y1 - y0 < 44) continue; const cc = (y0 + y1) / 2;
        if (st) continue; cx.fillStyle = '#0f1211'; cx.globalAlpha = a; cx.fillRect(0, y0 + 1, area.l - 14, y1 - y0 - 2); cx.globalAlpha = 1;
        cx.fillStyle = tenue(.9 * a); cx.font = FON(560, 14); { const p = GRUPPI[c.k].n.split(/(?<=,) | (?=ed? )/); const y0c = Math.max(area.t, cy), y0 = cc - (p.length - 1) * 8 - 2; p.forEach((t, i) => cx.fillText(t, 24, y0 + i * 17)); cx.fillStyle = tenue(.55 * a); cx.font = FON(420, 12); if (y1 - y0c > p.length * 17 + 18) cx.fillText(conta(c.n), 24, y0 + p.length * 17) } cx.font = FON(450, 12);
      }
    } else if (vista === 'mappa') {
      cx.beginPath(); for (const r of TERRE) { for (let i = 0; i < r.length; i += 2) { const x = sx(mappa.ox + r[i] * mappa.s), y = sy(mappa.oy - r[i + 1] * mappa.s); i ? cx.lineTo(x, y) : cx.moveTo(x, y) } cx.closePath() }
      cx.fillStyle = `rgba(38,44,41,${a})`; cx.fill(); cx.strokeStyle = tenue(.14 * a); cx.lineWidth = .8; cx.stroke();
      if (!stretto()) { cx.font = FON(420, 13); cx.fillStyle = tenue(.6 * a); cx.fillText(`Dove è nata: ${conta(quanti(d => d.p))} con un luogo noto`, 24, area.b + 40) }
    } else if (vista === 'eta') {
      cx.font = FON(450, 12); cx.textAlign = 'center'; const st = stretto();
      for (let g = 20; g < 86; g += st ? 20 : 10) { const x = sx(lx(g)); if (x < 0 || x > W) continue; cx.strokeStyle = tenue(.09 * a); cx.beginPath(); cx.moveTo(x, area.t - 10); cx.lineTo(x, area.b); cx.stroke(); cx.fillStyle = tenue(.7 * a); cx.fillText(g + ' anni', x, area.b + 20) }
      const l = EVENTI.filter(d => Stato.inEra(d) && d.eta).map(d => d.eta).sort((a, b) => a - b);
      if (l.length > 4) { const m = l[l.length >> 1], x = sx(lx(m + .5)); cx.strokeStyle = tenue(.5 * a); cx.setLineDash([3, 4]); cx.beginPath(); cx.moveTo(x, area.t + (st ? 20 : -10)); cx.lineTo(x, area.b); cx.stroke(); cx.setLineDash([]); cx.fillStyle = tenue(.9 * a); cx.fillText(`metà aveva meno di ${m} anni`, x, area.t + (st ? 12 : -18)) }
      cx.strokeStyle = tenue(.2 * a); cx.beginPath(); cx.moveTo(area.l, area.b); cx.lineTo(W, area.b); cx.stroke();
      if (!st) { cx.textAlign = 'left'; cx.fillStyle = tenue(.6 * a); cx.font = FON(420, 13); cx.fillText(`Quanti anni aveva chi l’ha inventata: ${conta(l.length)} con l’età nota`, 24, area.b + 40) }
    }
    cx.restore();
  }

  function etichette() {
    etich = []; if (vista === 'forma' || spazio() >= Lente.SOGLIA) return; const occ = [], off = R * z + 6, max = Math.round((stretto() ? 6 + z * 3 : 16 + z * 6) * (era ? era.figli.length ? 2.2 : 3.6 : 1)); cx.font = FON(560, 13);
    for (const i of NOTI) {
      if (etich.length >= max) break; if (!VIVO[i] || !EVENTI[i].on) continue; const x = sx(X[i]), y = sy(Y[i]); if (x < area.l || x > W - 20 || y < area.t - 30 || y > area.b + 10) continue;
      const testo = era && EVENTI[i].y > -20000 ? `${NOMI[i]}, ${quandoBreve(EVENTI[i])}` : NOMI[i], w = cx.measureText(testo).width, dx = x + w + off + 9 > W ? -w - off : off, b = [x + dx - 5, y - 11, x + dx + w + 5, y + 9]; if (b[0] < (lento() ? 4 : area.l - 6)) continue;
      if (occ.some(o => b[0] < o[2] && b[2] > o[0] && b[1] < o[3] && b[3] > o[1])) continue; occ.push(b); etich.push([i, dx, testo]);
    }
  }

  /* Da che cosa nasce e che cosa ha reso possibile: tutta la catena all'indietro, un passo in avanti */
  function legami(d, x, y) {
    const visti = new Set(), arcoFra = (p, q, col, a) => { if (!VIVO[p.id] || !VIVO[q.id]) return; const x0 = sx(X[p.id]), y0 = sy(Y[p.id]), x1 = sx(X[q.id]), y1 = sy(Y[q.id]), m = (x0 + x1) / 2; cx.globalAlpha = a; cx.strokeStyle = col; cx.lineWidth = 1.6; cx.beginPath(); cx.moveTo(x0, y0); cx.bezierCurveTo(m, y0, m, y1, x1, y1); cx.stroke() };
    const punto = p => { if (!VIVO[p.id]) return; const a = sx(X[p.id]), b = sy(Y[p.id]); cx.globalAlpha = 1; cx.fillStyle = GRUPPI[p.g].c; cx.strokeStyle = tenue(.95); cx.lineWidth = 1.3; cx.beginPath(); cx.arc(a, b, R + 2.5, 0, 6.2832); cx.fill(); cx.stroke() };
    const su = (q, k) => q.da.forEach(p => { arcoFra(p, q, '#ece6d9', Math.max(.25, .95 - k * .16)); if (!visti.has(p)) { visti.add(p); su(p, k + 1) } }); su(d, 0);
    d.figli.forEach(f => { arcoFra(d, f, GRUPPI[f.g].c, .95); visti.add(f) }); visti.forEach(punto);
    const occ = [[x - 8, y - 12, x + 150, y + 12]]; cx.globalAlpha = 1; cx.font = FON(560, 13); cx.textBaseline = 'middle'; cx.lineJoin = 'round';
    for (const p of visti) { if (!VIVO[p.id]) continue; const w = cx.measureText(NOMI[p.id]).width, a = sx(X[p.id]), b = sy(Y[p.id]), l = a + w + 14 > W ? a - w - 10 : a + 10, o = [l - 3, b - 10, l + w + 3, b + 10]; if (occ.some(q => o[0] < q[2] && o[2] > q[0] && o[1] < q[3] && o[3] > q[1])) continue; occ.push(o); cx.strokeStyle = 'rgba(15,18,17,.92)'; cx.lineWidth = 5; cx.strokeText(NOMI[p.id], l, b); cx.fillStyle = tenue(1); cx.fillText(NOMI[p.id], l, b) }
  }

  function quadro(t) {
    raf = 0; const mosso = eraMoto, dt = clamp((t - ultimo) / 16.7, .1, 6), passi = Math.ceil(dt / 1.5), dp = dt / passi; ultimo = t; let moto = false; const el = t - inizio, inForma = vista === 'forma';
    cx.setTransform(dpr, 0, 0, dpr, 0, 0); cx.clearRect(0, 0, W, H);
    if (!inForma) { sfondo = FERMO.matches ? 1 : Math.min(1, el / 900); if (sfondo < 1) moto = true; fondale(Math.max(0, sfondo * 1.6 - .6)) }
    const gf = FORME[forma][1], rz = R * z, det = !inForma && spazio() >= Lente.SOGLIA, grandi = [], RT = 95, resp = Math.sin(t / 1300), att = Math.pow(.8, dp);
    cx.save(); if (vista !== 'forma' && !lento() && !stretto() && vista === 'tempo') { cx.beginPath(); cx.rect(area.l - 12, z > 1 ? area.t - 8 : 0, W, z > 1 ? area.b - area.t + 16 : H); cx.clip() } else if (!inForma && z > 1) { const m = lento() && !stretto() ? 34 : 6; cx.beginPath(); cx.rect(0, area.t - m, W, area.b - area.t + 2 * m); cx.clip() }
    const mira = EVENTI[sopra >= 0 ? sopra : fuoco], smorza = vista === 'tempo' && mira && (mira.da.length || mira.figli.length) ? .28 : 1, tinta0 = {}; for (const k in GRUPPI) tinta0[k] = `rgb(${GRUPPI[k].rgb})`;
    for (let i = 0; i < N; i++) {
      if (!VIVO[i] && LUCE[i] < .02) continue;
      const rit = RIT[i] * (inForma ? 420 : 620);
      if (el > rit) {
        const k = .022 + RIT[i] * .012; let dx = TX[i] - X[i], dy = TY[i] - Y[i];
        if (Math.abs(dx) + Math.abs(dy) + Math.abs(VX[i]) + Math.abs(VY[i]) > .06) { for (let p = 0; p < passi; p++) { VX[i] = (VX[i] + dx * k * dp) * att; VY[i] = (VY[i] + dy * k * dp) * att; X[i] += VX[i] * dp; Y[i] += VY[i] * dp; dx = TX[i] - X[i]; dy = TY[i] - Y[i] } moto = true } else { X[i] = TX[i]; Y[i] = TY[i] }
      } else moto = true;
      const d = EVENTI[i], lT = !VIVO[i] ? 0 : inForma ? 1 : d.on ? 1 : .09, tT = inForma ? (d.epo === gf ? 1 : 0) : 1;
      if (Math.abs(lT - LUCE[i]) > .01) { LUCE[i] += (lT - LUCE[i]) * Math.min(1, (VIVO[i] ? .12 : .3) * dt); moto = true } else LUCE[i] = lT;
      if (Math.abs(tT - TINTA[i]) > .01) { TINTA[i] += (tT - TINTA[i]) * Math.min(1, .06 * dt); moto = true } else TINTA[i] = tT;
      if (LUCE[i] < .02) continue;
      let x = sx(X[i]), y = sy(Y[i]); { const m = Math.max(20, rz * 2.4); if (x < -m || x > W + m || y < -m || y > H + m) continue } if (det) { grandi.push([i, x, y, LUCE[i]]); continue }
      if (inForma && !FERMO.matches) y += Math.sin(t / 900 + X[i] * .012) * 2.2 + resp;
      // la torcia: vicino al cursore i punti si accendono e si scansano
      const ddx = x - mx, ddy = y - my, q = ddx * ddx + ddy * ddy; let aT = q < RT * RT ? 1 - Math.sqrt(q) / RT : 0;
      if (Math.abs(aT - ACC[i]) > .01) { ACC[i] += (aT - ACC[i]) * Math.min(1, .2 * dt); moto = true } else ACC[i] = aT;
      if (inForma && ACC[i] > .01 && q > 1) { const f = ACC[i] * 16 / Math.sqrt(q); x += ddx * f; y += ddy * f }
      const c = GRUPPI[d.g].rgb, m = TINTA[i], b = ACC[i] * .3; const f = j => { const v = OSSO[j] * .86 + (c[j] - OSSO[j] * .86) * m; return v + (255 - v) * b | 0 };
      cx.globalAlpha = LUCE[i] * (inForma && d.epo !== gf ? .62 + ACC[i] * .38 : smorza); cx.fillStyle = m > .99 && b < .004 ? tinta0[d.g] : `rgb(${f(0)},${f(1)},${f(2)})`;
      const rr = rz * (1 + ACC[i] * (inForma ? 1.3 : .55)); if (rr < 1.25) cx.fillRect(x - rr * .9, y - rr * .9, rr * 1.8, rr * 1.8); else { cx.beginPath(); cx.arc(x, y, rr, 0, 6.2832); cx.fill() }
    }
    if (det && Lente.disegna(cx, grandi, spazio(), i => { const d = EVENTI[i]; return { k: i, n: d.n, c: GRUPPI[d.g].c, fig: () => foto(d) || sagoma(icona(d)), sotto: [quando(d), d.inv] } })) moto = true;
    cx.globalAlpha = 1;
    if (!inForma && el > 900) {
      if (!tEtich || t - tEtich > 160 && moto || !moto && mosso) { etichette(); tEtich = t }
      const a = clamp((el - 900) / 500, 0, 1); if (a < 1) moto = true; cx.font = FON(560, 13); cx.textBaseline = 'middle'; cx.lineJoin = 'round';
      if ((sopra >= 0 || fuoco >= 0) && vista === 'tempo') { const d = EVENTI[sopra >= 0 ? sopra : fuoco]; if (d.da.length || d.figli.length) cx.globalAlpha = 0 }
      const spente = cx.globalAlpha === 0; for (const [i, dx, testo] of etich) { if (i === sopra || spente) continue; const x = sx(X[i]) + dx, y = sy(Y[i]); cx.globalAlpha = a; cx.strokeStyle = 'rgba(15,18,17,.88)'; cx.lineWidth = 4; cx.strokeText(testo, x, y); cx.fillStyle = tenue(1); cx.fillText(testo, x, y); cx.strokeStyle = tenue(.95); cx.lineWidth = 1.3; cx.beginPath(); cx.arc(sx(X[i]), y, rz + 1.6, 0, 6.2832); cx.stroke() }
      cx.globalAlpha = 1;
    }
    cx.restore();
    const s = sopra >= 0 ? sopra : fuoco; Lente.stato(inForma ? 1 : z);
    if (s >= 0 && !inForma && !det) {
      const d = EVENTI[s], x = sx(X[s]), y = sy(Y[s]);
      if (vista === 'tempo') legami(d, x, y);
      cx.fillStyle = GRUPPI[d.g].c; cx.strokeStyle = tenue(1); cx.lineWidth = 2; cx.beginPath(); cx.arc(x, y, rz + 4, 0, 6.2832); cx.fill(); cx.stroke();
    }
    eraMoto = moto;
    if (vis && !document.hidden && (moto || inForma && !FERMO.matches)) raf = requestAnimationFrame(quadro);
  }
  function sveglia() { if (!raf && vis && !document.hidden) { ultimo = performance.now(); raf = requestAnimationFrame(quadro) } }

  function vicino(x, y, max) { let m = max * max, s = -1; for (let i = 0; i < N; i++) { if (!VIVO[i] || vista !== 'forma' && !EVENTI[i].on) continue; const a = sx(X[i]) - x, b = sy(Y[i]) - y, q = a * a + b * b; if (q < m) { m = q; s = i } } return s }
  function mostraLume(i, x, y) {
    if (i < 0) { lume.classList.remove('su'); lume._i = -1; Lente.via(); return }
    const d = EVENTI[i];
    if (lume._i !== i) { lume._i = i; const f = foto(d); lume.style.setProperty('--c', GRUPPI[d.g].c); lume.innerHTML = `<span class="l-img">${f ? `<img src="${f}" alt="">` : sagoma(icona(d))}</span><strong style="${corpoNome(d)}">${esc(d.n)}</strong><span>${quando(d)}</span>${d.inv ? `<span>${esc(d.inv)}</span>` : ''}` }
    const w = 232, h = lume.offsetHeight || 230, reti = vista === 'tempo' && (d.da.length || d.figli.length); if (reti) { lume.style.transform = `translate(${clamp(x - w / 2, 8, W - w - 8)}px,${y < H * .5 ? Math.min(y + 40, H - h - 8) : Math.max(y - h - 40, 66)}px)`; lume.classList.add('su'); return }
    lume.style.transform = `translate(${clamp(x + 22 + w > W ? x - w - 22 : x + 22, 8, W - w - 8)}px,${clamp(y - h / 2, 74, H - h - 12)}px)`; lume.classList.add('su');
  }

  // puntatore: torcia, trascinamento, pizzico
  const dita = new Map(); let trasc = null, pizz = 0;
  tela.addEventListener('pointermove', e => {
    const x = e.offsetX, y = e.offsetY;
    if (dita.has(e.pointerId)) {
      dita.set(e.pointerId, [x, y]);
      if (dita.size === 2) { const [a, b] = [...dita.values()], q = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pizz) ingrandisci(q / pizz, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2); pizz = q; trasc.mosso = 99; return }
      const dx = x - trasc.x, dy = y - trasc.y; trasc.mosso += Math.abs(dx) + Math.abs(dy); trasc.x = x; trasc.y = y;
      if (trasc.mosso > 6 && z > 1 && vista !== 'forma') { px += dx; py += dy; const y0 = py; limita(); if (e.pointerType === 'touch') Lente.resto(y0 - py); tEtich = 0; tela.classList.add('presa'); mostraLume(-1); sopra = -1; sveglia(); return }
    }
    if (e.pointerType === 'touch') return;
    mx = x; my = y; fuoco = -1; const s = vicino(x, y, vista === 'forma' ? 14 : Math.max(18, spazio() * .5)); sopra = s; tela.style.cursor = s >= 0 ? 'pointer' : z > 1 ? 'grab' : 'default'; mostraLume(s, x, y); sveglia();
  });
  tela.addEventListener('pointerdown', e => { dita.set(e.pointerId, [e.offsetX, e.offsetY]); pizz = 0; if (dita.size === 1) trasc = { x: e.offsetX, y: e.offsetY, mosso: 0 }; if (e.pointerType === 'mouse') tela.setPointerCapture(e.pointerId) });
  const su = e => { if (!dita.delete(e.pointerId)) return; tela.classList.remove('presa'); if (e.type === 'pointerup' && !dita.size && trasc.mosso < 8) { if (e.pointerType === 'touch') return Lente.tocco(e, { s: vista === 'forma' ? 0 : spazio(), dentro: vista !== 'forma', vicino, ingrandisci, mostra: (i, x, y) => { fuoco = i; mostraLume(i, x, y); sveglia() }, apri: i => apriScheda(EVENTI[i]) }); const s = vicino(e.offsetX, e.offsetY, Math.max(22, spazio() * .5)); if (s >= 0) { mostraLume(-1); apriScheda(EVENTI[s]) } } };
  tela.addEventListener('pointerup', su); tela.addEventListener('pointercancel', su);
  tela.addEventListener('pointerleave', e => { if (e.pointerType === 'touch') return; mx = my = -999; sopra = -1; mostraLume(-1); sveglia() });
  tela.addEventListener('wheel', e => { if (!(e.ctrlKey || e.metaKey || e.shiftKey) || vista === 'forma') return; e.preventDefault(); ingrandisci(Math.exp(-(e.deltaY || e.deltaX) * .0022), e.offsetX, e.offsetY) }, { passive: false });
  tela.addEventListener('dblclick', e => { if (sopra < 0) ingrandisci(2, e.offsetX, e.offsetY) });
  tela.addEventListener('keydown', e => {
    if (vista === 'forma') return; const pass = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (pass) { e.preventDefault(); const l = EVENTI.filter(d => d.on && VIVO[d.id]).sort((a, b) => TX[a.id] - TX[b.id]); if (!l.length) return; const k = l.findIndex(d => d.id === fuoco); fuoco = l[clamp(k + pass, 0, l.length - 1)].id; const x = sx(TX[fuoco]); if (x < area.l || x > W - 30) { px -= x - W / 2; limita() } mostraLume(fuoco, sx(TX[fuoco]), sy(TY[fuoco])); tela.setAttribute('aria-label', `${EVENTI[fuoco].n}, ${quando(EVENTI[fuoco])}. Invio per aprire la scheda.`); sveglia() }
    else if (e.key === 'Enter' && fuoco >= 0) apriScheda(EVENTI[fuoco]); else if (e.key === '+') ingrandisci(1.5); else if (e.key === '-') ingrandisci(1 / 1.5);
  });
  tela.addEventListener('blur', () => { if (lume.classList.contains('tocco')) return; fuoco = -1; mostraLume(-1); sveglia() });

  function passa(v) { if (v === vista) return; vista = v; z = 1; px = py = 0; sopra = fuoco = -1; mostraLume(-1); palco.classList.toggle('aperto', v !== 'forma'); palco.classList.toggle('sul-tempo', v === 'tempo'); disponi() }
  $$('[data-vista]').forEach(b => b.addEventListener('click', () => { scelta = b.dataset.vista; $$('[data-vista]').forEach(x => x.setAttribute('aria-pressed', x === b)); if (vista === 'forma') $('#atlante').scrollIntoView(); passa(scelta) }));
  $$('[data-zoom]').forEach(b => b.addEventListener('click', () => { const v = +b.dataset.zoom, i = v > 0 ? (spazio() < Lente.SOGLIA ? NOTI.find(i => VIVO[i] && EVENTI[i].on && Math.hypot(sx(X[i]) - W / 2, sy(Y[i]) - (area.t + area.b) / 2) < Math.min(W, H) * .36) : null) ?? vicino(W / 2, (area.t + area.b) / 2, 1e4) : -1, c = i < 0 ? [W / 2, (area.t + area.b) / 2] : [sx(X[i]), sy(Y[i])]; mostraLume(-1); fuoco = -1; Lente.dolce(v ? v > 0 ? 2.2 : 1 / 2.2 : 1 / z, k => { const p = i < 0 ? c : [sx(X[i]), sy(Y[i])]; ingrandisci(k, ...p); if (i >= 0) { px += (W / 2 - sx(X[i])) * .2; py += ((area.t + area.b) / 2 - sy(Y[i])) * .2; limita() } }) }));

  const scorri = () => { const p = -palco.getBoundingClientRect().top / innerHeight; passa(p > .3 ? scelta : 'forma') };
  addEventListener('scroll', scorri, { passive: true });
  new IntersectionObserver(e => { vis = e[0].isIntersecting; if (vis) sveglia() }).observe(palco);
  document.addEventListener('visibilitychange', sveglia);
  setInterval(() => { if (vista === 'forma' && vis && !document.hidden && !FERMO.matches && mx < 0) { forma = (forma + 1) % FORME.length; didascalia.classList.add('via'); setTimeout(() => { didascalia.classList.remove('via'); disponi() }, 260) } }, 5600);
  /* I titoli delle ere: un clic ne apre una sola. Nella vista Tempo stanno sopra il loro tratto di asse */
  const capo = $('#ere-capo'), barra = $('#ere'); let voci = [], chiave = null;
  function titoli() {
    voci = era ? era.figli : EPOCHE.map(e => tratto(e[0])); if (chiave === Stato.periodo) return; chiave = Stato.periodo;
    const fr = era?.padre && tratto(era.padre[0]).figli, i = fr ? fr.findIndex(p => p.k === era.k) : -1, passo = (p, t) => p ? `<button data-era="${p.k}" aria-label="${t}: ${p.n}">${t === 'Prima' ? '← ' : ''}<span>${p.n}</span>${t === 'Dopo' ? ' →' : ''}</button>` : '';
    capo.innerHTML = era ? `<button class="torna" data-era="${era.padre ? era.padre[0] : ''}">← ${era.padre ? era.padre[1] : 'Tutte le ere'}</button><h2>${era.n}</h2><p>${arco(era)}, <b>${nf(quanti(() => 1))}</b> invenzioni</p>${fr ? `<div>${passo(fr[i - 1], 'Prima')}${passo(fr[i + 1], 'Dopo')}</div>` : ''}` : `<p>Scegli un’era per vedere solo quella. ${matchMedia('(hover: hover)').matches ? 'Passa su un punto' : 'Tocca un punto'} per vedere da che cosa nasce.</p>`;
    barra.innerHTML = voci.map(p => `<button data-era="${p.k}">${p.n}</button>`).join(''); barra.scrollLeft = 0;
  }
  function seguiTitoli() {
    const b = barra.children; voci.forEach((v, i) => { const s = b[i]?.style; if (!s) return; if (stretto()) { s.cssText = ''; return } const x0 = Math.max(area.l, sx(tx(v.da))), x1 = Math.min(W - 8, sx(tx(v.a))); s.left = x0 + 'px'; s.width = Math.max(0, x1 - x0 - 4) + 'px'; s.visibility = x1 - x0 < 46 ? 'hidden' : '' });
  }
  palco.addEventListener('click', e => { const b = e.target.closest('[data-era]'); if (b) { Stato.cambia({ periodo: b.dataset.era }); (capo.querySelector('.torna') || barra.firstElementChild)?.focus({ preventScroll: true }) } });
  Stato.ascolta.push(() => { if (Stato.periodo !== chiave) { z = 1; px = py = 0; sopra = fuoco = -1; mostraLume(-1); disponi() } tEtich = 0; sveglia() });
  let lw = 0, lh = 0, lc = 0; new ResizeObserver(() => { const r = tela.parentElement.getBoundingClientRect(); if (Math.abs(r.width - lw) > 1 || Math.abs(r.height - lh) > 90) { lw = r.width; lh = r.height; misura() } }).observe(tela.parentElement); new ResizeObserver(() => { const h = document.querySelector('.comandi').offsetHeight; if (lc && Math.abs(h - lc) > 3) misura(); lc = h }).observe(document.querySelector('.comandi'));
  // ingresso: polvere che si raccoglie nella prima sagoma
  Lente.collega(() => sveglia()); misura(); if (!FERMO.matches) for (let i = 0; i < N; i++) { const a = RIT[i] * 6.283, r = Math.max(W, H) * (.35 + .5 * caso(i + 'r')); X[i] = W / 2 + Math.cos(a) * r; Y[i] = H / 2 + Math.sin(a) * r }
  document.fonts.ready.then(() => { tEtich = 0; sveglia() }); scorri(); sveglia();
  return { passa };
})();
