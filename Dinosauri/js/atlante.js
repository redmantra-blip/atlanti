/* L'atlante: 1 punto = 1 genere, sempre gli stessi punti in disposizioni diverse */
const Atlante = (() => {
  const tela = $('#tela'), cx = tela.getContext('2d'), palco = $('#palco'), lume = $('#lume'), didascalia = $('.forma');
  const N = GENERI.length, X = new Float32Array(N), Y = new Float32Array(N), VX = new Float32Array(N), VY = new Float32Array(N), TX = new Float32Array(N), TY = new Float32Array(N);
  const RIT = Float32Array.from(GENERI, d => caso(d.n + '~')), LUCE = new Float32Array(N).fill(1), TINTA = new Float32Array(N), ACC = new Float32Array(N), VIVO = new Uint8Array(N).fill(1);
  const NOTI = GENERI.map(d => d.id).sort((a, b) => GENERI[b].r - GENERI[a].r);
  let W = 0, H = 0, dpr = 1, vista = 'forma', scelta = 'tempo', z = 1, px = 0, py = 0, area, corsie = [], R = 3, inizio = 0, sfondo = 0, vis = true, raf = 0, sopra = -1, mx = -999, my = -999, etich = [], tEtich = 0, forma = 0, fuoco = -1, ultimo = 0, eraMoto = false;
  const FORME = [['tyr', 'T', 'tyr'], ['cer', 'M', 'cer'], ['bra', 'S', 'bra'], ['ste', 'H', 'ste'], ['had', 'O', 'had'], ['spi', 'T', 'spi']], cache = {};
  const stretto = () => W < 760;

  function misura() {
    const r = tela.parentElement.getBoundingClientRect(); W = r.width; H = r.height; dpr = Math.min(devicePixelRatio || 1, 2);
    tela.width = W * dpr; tela.height = H * dpr;
    area = stretto() ? { l: 14, r: W - 14, t: 96, b: $('.comandi').offsetTop - 46 } : { l: 168, r: W - 36, t: 118, b: H - 132 }; area.b = Math.min(area.b, $('.comandi').offsetTop - 46);
    z = 1; px = py = 0; disponi(true);
  }

  const tx = ma => area.l + (251.9 - ma) / (251.9 - 66) * (area.r - area.l);
  const lx = m => area.l + (Math.log(m) - Math.log(.25)) / (Math.log(42) - Math.log(.25)) * (area.r - area.l);
  const ANNI = [1822, 2027], ax = y => area.l + (y - ANNI[0]) / (ANNI[1] - ANNI[0]) * (area.r - area.l);
  let mappa = {};

  // impacchetta senza sovrapporre: cerca il posto libero più vicino in verticale (o a spirale)
  function impacca(idx, fx, fy, passo, meta, spirale) {
    const g = new Map(), q = v => Math.round(v / passo), chiave = (a, b) => a * 4096 + b;
    for (const i of idx) {
      const x0 = fx(i), y0 = fy(i); let ok = false;
      if (spirale) {
        for (let k = 0; k < 900 && !ok; k++) { const a = k * 2.39996, r = Math.sqrt(k) * passo * .55, cxx = q(x0 + Math.cos(a) * r), cy = q(y0 + Math.sin(a) * r), h = chiave(cxx, cy + 1000); if (!g.has(h)) { g.set(h, 1); TX[i] = cxx * passo; TY[i] = cy * passo; ok = true } }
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
    VIVO.fill(1);
    if (vista === 'forma') {
      const [k, , nome] = FORME[forma], s = cache[k] ||= puntiSagoma(k, N), st = stretto();
      const bw = st ? W * .92 : Math.min(W * .66, 1050), bh = st ? H * .42 : H * .62; let w = bw, h = w / s.r; if (h > bh) { h = bh; w = h * s.r }
      const ox = st ? (W - w) / 2 : W * .96 - w - Math.max(0, (W * .62 - w) / 2), oy = st ? 86 + (bh - h) / 2 : H * .1 + (H * .7 - h) / 2 + 20;
      // la coda è il passato, il muso il presente
      if (!s.o) { s.o = s.p.map((p, i) => i).sort((a, b) => s.p[a][0] - s.p[b][0]); }
      GENERI.forEach((d, i) => { const p = s.p[s.o[i]]; TX[i] = ox + p[0] * w; TY[i] = oy + p[1] * h });
      R = clamp(Math.sqrt(w * h / N) * .23, 1.3, 3.4);
      didascalia.innerHTML = `${SOTTO[nome][0]}, <b>${GENERI.filter(d => d.k === nome).length}</b> generi`;
    } else if (vista === 'tempo') {
      const ks = Object.keys(GRUPPI), n = ks.map(k => GENERI.filter(d => d.g === k).length), pesi = n.map(v => Math.pow(v, .62)), tot = pesi.reduce((a, b) => a + b), HH = area.b - area.t;
      const passo = stretto() ? 4.2 : clamp(Math.sqrt((area.r - area.l) * HH) / 122, 5, 8); R = passo * .42;
      let y = area.t; corsie = [];
      ks.forEach((k, j) => { const h = HH * pesi[j] / tot, c = y + h / 2; corsie.push({ k, n: n[j], y, h, c }); impacca(NOTI.filter(i => GENERI[i].g === k), i => tx(GENERI[i].t), () => c, passo, h / 2 - passo * .8); y += h });
    } else if (vista === 'mappa') {
      const aw = W - (stretto() ? 12 : 60), ah = area.b - area.t + 40, s = Math.min(aw / 350, ah / 140); mappa = { s, ox: W / 2 + 5 * s, oy: area.t - 20 + ah / 2 + 12 * s };
      const passo = clamp(s * 1.25, 3, 6); R = passo * .42;
      impacca(NOTI, i => mappa.ox + (GENERI[i].p[0] ?? 0) * s, i => mappa.oy - (GENERI[i].p[1] ?? 0) * s, passo, 0, true);
      GENERI.forEach((d, i) => { if (!d.p.length) VIVO[i] = 0 });
    } else if (vista === 'misura') {
      const c = area.t + (area.b - area.t) * .46, passo = stretto() ? 5 : 7; R = passo * .42;
      impacca(NOTI.filter(i => GENERI[i].l), i => lx(clamp(GENERI[i].l[1], .26, 41)), () => c, passo, (area.b - area.t) * .43);
      GENERI.forEach((d, i) => { if (!d.l) { VIVO[i] = 0; TX[i] = W * RIT[i]; TY[i] = H + 40 } });
    } else if (vista === 'scoperta') {
      const col = {}, larg = stretto() ? 4 : 2, max = {}; GENERI.forEach((d, i) => { if (!d.y) { VIVO[i] = 0; TX[i] = W / 2; TY[i] = H + 40; return } const c = Math.floor(clamp(d.y, ANNI[0], 2026) / larg); max[c] = (max[c] || 0) + 1 });
      const alto = Math.max(...Object.values(max)), pw = (area.r - area.l) / (ANNI[1] - ANNI[0]) * larg, HH = area.b - area.t - 10;
      const pp = p => Math.min(pw / p, HH / Math.ceil(alto / p), 9), best = Math.max(...[1, 2, 3, 4, 5, 6].map(pp)), per = [1, 2, 3, 4, 5, 6].find(p => pp(p) > best * .85), passo = pp(per); R = passo * .43;
      Object.keys(GRUPPI).forEach(k => GENERI.forEach((d, i) => { if (d.g !== k || !d.y) return; const c = Math.floor(clamp(d.y, ANNI[0], 2026) / larg), m = col[c] = (col[c] ?? -1) + 1; TX[i] = ax(c * larg) + (m % per + .5) * passo; TY[i] = area.b - 6 - (Math.floor(m / per) + .5) * passo }));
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
      for (const [, nome, da, fine] of PERIODI) {
        const x0 = sx(tx(da)), x1 = sx(tx(fine)); if (x1 < 0 || x0 > W) continue;
        cx.strokeStyle = tenue(.16 * a); cx.beginPath(); cx.moveTo(x0, area.t - 26); cx.lineTo(x0, area.b + 8); cx.stroke();
        cx.save(); cx.beginPath(); cx.rect(x0, 0, x1 - x0, H); cx.clip();
        cx.font = FON(600, st ? 13 : 17); cx.fillStyle = tenue(.92 * a); cx.fillText(nome, Math.max(x0 + 10, st ? 8 : area.l + 10), area.t - 14); cx.restore();
      }
      cx.font = FON(450, 12); let fino = -99;
      for (const p of PIANI) { const x0 = sx(tx(p.da)), x1 = sx(tx(p.a)); if (x1 < area.l - 2 || x0 > W) continue; cx.strokeStyle = tenue(.055 * a); cx.beginPath(); cx.moveTo(x0, area.t); cx.lineTo(x0, area.b); cx.stroke(); const w = cx.measureText(p.n).width; if (x1 - x0 > w + 12) { cx.fillStyle = tenue(.55 * a); cx.fillText(p.n, x0 + 6, area.b + 9) } }
      const passo = [50, 25, 10, 5, 2, 1].find(s => (area.r - area.l) * z / 186 * s < 190) || 1;
      cx.textAlign = 'center'; cx.fillStyle = tenue(.66 * a);
      for (let m = 250; m >= 66; m -= passo) { const x = sx(tx(m)); if (x < area.l - 4 || x > W - 14 || x - fino < 34) continue; fino = x; cx.fillText(m, x, area.b + 28) }
      cx.textAlign = 'left'; if (!st) { cx.fillText('milioni di anni fa', 24, area.b + 28) }
      for (const c of corsie) {
        const cy = sy(c.y), y0 = Math.max(area.t, cy), y1 = Math.min(area.b, sy(c.y + c.h)); if (c.y > area.t && cy > area.t && cy < area.b) { cx.strokeStyle = tenue(.07 * a); cx.beginPath(); cx.moveTo(st ? 0 : 24, cy); cx.lineTo(W, cy); cx.stroke() } if (y1 - y0 < 44) continue; const cc = (y0 + y1) / 2;
        if (st) continue; cx.fillStyle = '#0f1211'; cx.globalAlpha = a; cx.fillRect(0, y0 + 1, area.l - 14, y1 - y0 - 2); cx.globalAlpha = 1;
        cx.fillStyle = tenue(.9 * a); cx.font = FON(560, 14); cx.fillText(GRUPPI[c.k].n, 24, cc + 1); cx.fillStyle = tenue(.55 * a); cx.font = FON(420, 12); cx.fillText(c.n + ' generi', 24, cc + 17); cx.font = FON(450, 12);
      }
    } else if (vista === 'mappa') {
      cx.beginPath(); for (const r of TERRE) { for (let i = 0; i < r.length; i += 2) { const x = sx(mappa.ox + r[i] * mappa.s), y = sy(mappa.oy - r[i + 1] * mappa.s); i ? cx.lineTo(x, y) : cx.moveTo(x, y) } cx.closePath() }
      cx.fillStyle = `rgba(38,44,41,${a})`; cx.fill(); cx.strokeStyle = tenue(.14 * a); cx.lineWidth = .8; cx.stroke();
      if (!stretto()) { cx.font = FON(420, 13); cx.fillStyle = tenue(.6 * a); cx.fillText('Dove sono stati trovati i fossili, sulla geografia di oggi', 24, area.b + 40) }
    } else if (vista === 'misura') {
      cx.font = FON(450, 12); cx.textAlign = 'center';
      for (const m of [.3, .5, 1, 2, 5, 10, 20, 40]) { const x = sx(lx(m)); if (x < 0 || x > W) continue; cx.strokeStyle = tenue(.09 * a); cx.beginPath(); cx.moveTo(x, area.t - 10); cx.lineTo(x, area.b); cx.stroke(); cx.fillStyle = tenue(.7 * a); cx.fillText(m < 1 ? m * 100 + ' cm' : m + ' m', x, area.b + 20) }
      const xu = sx(lx(1.75)); cx.strokeStyle = tenue(.5 * a); cx.setLineDash([3, 4]); cx.beginPath(); cx.moveTo(xu, area.t - 10); cx.lineTo(xu, area.b); cx.stroke(); cx.setLineDash([]); cx.fillStyle = tenue(.85 * a); cx.fillText('altezza di una persona', xu, area.t - 18);
      if (!stretto()) { cx.textAlign = 'left'; cx.fillStyle = tenue(.6 * a); cx.font = FON(420, 13); cx.fillText(`Lunghezza stimata nota per ${nf(GENERI.filter(d => d.l).length)} generi`, 24, area.b + 40) }
    } else if (vista === 'scoperta') {
      cx.font = FON(450, 12); cx.textAlign = 'center'; const passo = stretto() ? 50 : z > 3 ? 5 : 20;
      for (let y = stretto() ? 1850 : 1820; y <= 2020; y += passo) { const x = sx(ax(y)); if (x < 10 || x > W - 10) continue; cx.fillStyle = tenue(.7 * a); cx.fillText(y, x, area.b + 20) }
      cx.strokeStyle = tenue(.2 * a); cx.beginPath(); cx.moveTo(area.l, area.b); cx.lineTo(W, area.b); cx.stroke();
      if (!stretto()) { cx.textAlign = 'left'; cx.fillStyle = tenue(.6 * a); cx.font = FON(420, 13); cx.fillText('Anno in cui ogni genere è stato descritto', 24, area.b + 40) }
    }
    cx.restore();
  }

  function etichette() {
    etich = []; if (vista === 'forma' || spazio() >= Lente.SOGLIA) return; const occ = [], off = R * z + 6, max = Math.round(stretto() ? 6 + z * 3 : 16 + z * 6); cx.font = `italic ${FON(520, 13)}`;
    for (const i of NOTI) {
      if (etich.length >= max) break; if (!VIVO[i] || !GENERI[i].on) continue; const x = sx(X[i]), y = sy(Y[i]); if (x < area.l || x > W - 20 || y < area.t - 30 || y > area.b + 10) continue;
      const w = cx.measureText(GENERI[i].n).width, dx = x + w + off + 9 > W ? -w - off : off, b = [x + dx - 5, y - 11, x + dx + w + 5, y + 9]; if (b[0] < (lento() ? 4 : area.l - 6)) continue;
      if (occ.some(o => b[0] < o[2] && b[2] > o[0] && b[1] < o[3] && b[3] > o[1])) continue; occ.push(b); etich.push([i, dx, w]);
    }
  }

  function quadro(t) {
    raf = 0; const mosso = eraMoto, dt = Math.min(2, (t - ultimo) / 16.7 || 1); ultimo = t; let moto = false; const el = t - inizio, inForma = vista === 'forma';
    cx.setTransform(dpr, 0, 0, dpr, 0, 0); cx.clearRect(0, 0, W, H);
    if (!inForma) { sfondo = FERMO.matches ? 1 : Math.min(1, el / 900); if (sfondo < 1) moto = true; fondale(Math.max(0, sfondo * 1.6 - .6)) }
    const gf = FORME[forma][1], rz = R * z, det = !inForma && spazio() >= Lente.SOGLIA, grandi = [], RT = 95, resp = Math.sin(t / 1300);
    cx.save(); if (vista !== 'forma' && !lento() && !stretto() && vista === 'tempo') { cx.beginPath(); cx.rect(area.l - 12, z > 1 ? area.t - 8 : 0, W, z > 1 ? area.b - area.t + 16 : H); cx.clip() } else if (!inForma && z > 1) { const m = lento() && !stretto() ? 34 : 6; cx.beginPath(); cx.rect(0, area.t - m, W, area.b - area.t + 2 * m); cx.clip() }
    for (let i = 0; i < N; i++) {
      const rit = RIT[i] * (inForma ? 420 : 620);
      if (el > rit) {
        const k = .022 + RIT[i] * .012, dx = TX[i] - X[i], dy = TY[i] - Y[i];
        if (Math.abs(dx) + Math.abs(dy) + Math.abs(VX[i]) + Math.abs(VY[i]) > .06) { VX[i] = (VX[i] + dx * k * dt) * Math.pow(.8, dt); VY[i] = (VY[i] + dy * k * dt) * Math.pow(.8, dt); X[i] += VX[i] * dt; Y[i] += VY[i] * dt; moto = true } else { X[i] = TX[i]; Y[i] = TY[i] }
      } else moto = true;
      const d = GENERI[i], lT = !VIVO[i] ? 0 : inForma ? 1 : d.on ? 1 : .09, tT = inForma ? (d.g === gf ? 1 : 0) : 1;
      if (Math.abs(lT - LUCE[i]) > .01) { LUCE[i] += (lT - LUCE[i]) * .12 * dt; moto = true } else LUCE[i] = lT;
      if (Math.abs(tT - TINTA[i]) > .01) { TINTA[i] += (tT - TINTA[i]) * .06 * dt; moto = true } else TINTA[i] = tT;
      if (LUCE[i] < .02) continue;
      let x = sx(X[i]), y = sy(Y[i]); { const m = Math.max(20, rz * 2.4); if (x < -m || x > W + m || y < -m || y > H + m) continue } if (det) { grandi.push([i, x, y, LUCE[i]]); continue }
      if (inForma && !FERMO.matches) y += Math.sin(t / 900 + X[i] * .012) * 2.2 + resp;
      // la torcia: vicino al cursore i punti si accendono e si scansano
      const ddx = x - mx, ddy = y - my, q = ddx * ddx + ddy * ddy; let aT = q < RT * RT ? 1 - Math.sqrt(q) / RT : 0;
      if (Math.abs(aT - ACC[i]) > .01) { ACC[i] += (aT - ACC[i]) * .2 * dt; moto = true } else ACC[i] = aT;
      if (inForma && ACC[i] > .01 && q > 1) { const f = ACC[i] * 16 / Math.sqrt(q); x += ddx * f; y += ddy * f }
      const c = GRUPPI[d.g].rgb, m = TINTA[i], b = ACC[i] * .3; const f = j => { const v = OSSO[j] * .86 + (c[j] - OSSO[j] * .86) * m; return v + (255 - v) * b | 0 };
      cx.globalAlpha = LUCE[i] * (inForma && d.g !== gf ? .62 + ACC[i] * .38 : 1); cx.fillStyle = `rgb(${f(0)},${f(1)},${f(2)})`;
      cx.beginPath(); cx.arc(x, y, rz * (1 + ACC[i] * (inForma ? 1.1 : .55)), 0, 6.2832); cx.fill();
    }
    if (det && Lente.disegna(cx, grandi, spazio(), i => { const d = GENERI[i]; return { k: i, n: d.n, c: GRUPPI[d.g].c, fig: () => foto(d, 330) || sagoma(SOTTO[d.k][2]), sotto: [`${fascia(d.a)} mln di anni fa`, d.l && `${nf(d.l[1])} m di lunghezza`, d.e] } })) moto = true;
    cx.globalAlpha = 1;
    if (!inForma && el > 900) {
      if (!tEtich || t - tEtich > 160 && moto || !moto && mosso) { etichette(); tEtich = t }
      const a = clamp((el - 900) / 500, 0, 1); if (a < 1) moto = true; cx.font = `italic ${FON(520, 13)}`; cx.textBaseline = 'middle'; cx.lineJoin = 'round';
      for (const [i, dx] of etich) { if (i === sopra) continue; const x = sx(X[i]) + dx, y = sy(Y[i]); cx.globalAlpha = a; cx.strokeStyle = 'rgba(15,18,17,.88)'; cx.lineWidth = 4; cx.strokeText(GENERI[i].n, x, y); cx.fillStyle = tenue(1); cx.fillText(GENERI[i].n, x, y); cx.strokeStyle = tenue(.95); cx.lineWidth = 1.3; cx.beginPath(); cx.arc(sx(X[i]), y, rz + 1.6, 0, 6.2832); cx.stroke() }
      cx.globalAlpha = 1;
    }
    cx.restore();
    const s = sopra >= 0 ? sopra : fuoco; Lente.stato(inForma ? 1 : z);
    if (s >= 0 && !inForma && !det) {
      const d = GENERI[s], x = sx(X[s]), y = sy(Y[s]);
      if (vista === 'tempo') { cx.strokeStyle = GRUPPI[d.g].c; cx.lineWidth = 3; cx.lineCap = 'round'; cx.beginPath(); cx.moveTo(Math.max(area.l, sx(tx(d.a[0]))), y); cx.lineTo(sx(tx(d.a[1])), y); cx.stroke() }
      cx.fillStyle = GRUPPI[d.g].c; cx.strokeStyle = tenue(1); cx.lineWidth = 2; cx.beginPath(); cx.arc(x, y, rz + 4, 0, 6.2832); cx.fill(); cx.stroke();
    }
    eraMoto = moto;
    if (vis && !document.hidden && (moto || inForma && !FERMO.matches)) raf = requestAnimationFrame(quadro);
  }
  function sveglia() { if (!raf && vis && !document.hidden) { ultimo = performance.now(); raf = requestAnimationFrame(quadro) } }

  function vicino(x, y, max) { let m = max * max, s = -1; for (let i = 0; i < N; i++) { if (!VIVO[i] || vista !== 'forma' && !GENERI[i].on) continue; const a = sx(X[i]) - x, b = sy(Y[i]) - y, q = a * a + b * b; if (q < m) { m = q; s = i } } return s }
  function mostraLume(i, x, y) {
    if (i < 0) { lume.classList.remove('su'); lume._i = -1; Lente.via(); return }
    const d = GENERI[i];
    if (lume._i !== i) { lume._i = i; const f = foto(d, 330); lume.style.setProperty('--c', GRUPPI[d.g].c); lume.innerHTML = `<span class="l-img">${f ? `<img src="${f}" alt="">` : sagoma(SOTTO[d.k][2])}</span><strong style="${corpoNome(d)}">${esc(d.n)}</strong><span>${esc(d.e)}</span><span>${fascia(d.a)} milioni di anni fa</span>` }
    const w = 232, h = lume.offsetHeight || 230; lume.style.transform = `translate(${clamp(x + 22 + w > W ? x - w - 22 : x + 22, 8, W - w - 8)}px,${clamp(y - h / 2, 74, H - h - 12)}px)`; lume.classList.add('su');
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
  const su = e => { if (!dita.delete(e.pointerId)) return; tela.classList.remove('presa'); if (e.type === 'pointerup' && !dita.size && trasc.mosso < 8) { if (e.pointerType === 'touch') return Lente.tocco(e, { s: vista === 'forma' ? 0 : spazio(), dentro: vista !== 'forma', vicino, ingrandisci, mostra: (i, x, y) => { fuoco = i; mostraLume(i, x, y); sveglia() }, apri: i => apriScheda(GENERI[i]) }); const s = vicino(e.offsetX, e.offsetY, Math.max(22, spazio() * .5)); if (s >= 0) { mostraLume(-1); apriScheda(GENERI[s]) } } };
  tela.addEventListener('pointerup', su); tela.addEventListener('pointercancel', su);
  tela.addEventListener('pointerleave', e => { if (e.pointerType === 'touch') return; mx = my = -999; sopra = -1; mostraLume(-1); sveglia() });
  tela.addEventListener('wheel', e => { if (!(e.ctrlKey || e.metaKey || e.shiftKey) || vista === 'forma') return; e.preventDefault(); ingrandisci(Math.exp(-(e.deltaY || e.deltaX) * .0022), e.offsetX, e.offsetY) }, { passive: false });
  tela.addEventListener('dblclick', e => { if (sopra < 0) ingrandisci(2, e.offsetX, e.offsetY) });
  tela.addEventListener('keydown', e => {
    if (vista === 'forma') return; const pass = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (pass) { e.preventDefault(); const l = GENERI.filter(d => d.on && VIVO[d.id]).sort((a, b) => TX[a.id] - TX[b.id]); if (!l.length) return; const k = l.findIndex(d => d.id === fuoco); fuoco = l[clamp(k + pass, 0, l.length - 1)].id; const x = sx(TX[fuoco]); if (x < area.l || x > W - 30) { px -= x - W / 2; limita() } mostraLume(fuoco, sx(TX[fuoco]), sy(TY[fuoco])); tela.setAttribute('aria-label', `${GENERI[fuoco].n}, ${fascia(GENERI[fuoco].a)} milioni di anni fa. Invio per aprire la scheda.`); sveglia() }
    else if (e.key === 'Enter' && fuoco >= 0) apriScheda(GENERI[fuoco]); else if (e.key === '+') ingrandisci(1.5); else if (e.key === '-') ingrandisci(1 / 1.5);
  });
  tela.addEventListener('blur', () => { if (lume.classList.contains('tocco')) return; fuoco = -1; mostraLume(-1); sveglia() });

  function passa(v) { if (v === vista) return; vista = v; z = 1; px = py = 0; sopra = fuoco = -1; mostraLume(-1); palco.classList.toggle('aperto', v !== 'forma'); disponi() }
  $$('[data-vista]').forEach(b => b.addEventListener('click', () => { scelta = b.dataset.vista; $$('[data-vista]').forEach(x => x.setAttribute('aria-pressed', x === b)); if (vista === 'forma') $('#atlante').scrollIntoView(); passa(scelta) }));
  $$('[data-zoom]').forEach(b => b.addEventListener('click', () => { const v = +b.dataset.zoom, i = v > 0 ? (spazio() < Lente.SOGLIA ? NOTI.find(i => VIVO[i] && GENERI[i].on && Math.hypot(sx(X[i]) - W / 2, sy(Y[i]) - (area.t + area.b) / 2) < Math.min(W, H) * .36) : null) ?? vicino(W / 2, (area.t + area.b) / 2, 1e4) : -1, c = i < 0 ? [W / 2, (area.t + area.b) / 2] : [sx(X[i]), sy(Y[i])]; mostraLume(-1); fuoco = -1; Lente.dolce(v ? v > 0 ? 2.2 : 1 / 2.2 : 1 / z, k => { const p = i < 0 ? c : [sx(X[i]), sy(Y[i])]; ingrandisci(k, ...p); if (i >= 0) { px += (W / 2 - sx(X[i])) * .2; py += ((area.t + area.b) / 2 - sy(Y[i])) * .2; limita() } }) }));

  const scorri = () => { const p = -palco.getBoundingClientRect().top / innerHeight; passa(p > .3 ? scelta : 'forma') };
  addEventListener('scroll', scorri, { passive: true });
  new IntersectionObserver(e => { vis = e[0].isIntersecting; if (vis) sveglia() }).observe(palco);
  document.addEventListener('visibilitychange', sveglia);
  setInterval(() => { if (vista === 'forma' && vis && !document.hidden && !FERMO.matches && mx < 0) { forma = (forma + 1) % FORME.length; didascalia.classList.add('via'); setTimeout(() => { didascalia.classList.remove('via'); disponi() }, 260) } }, 5600);
  Stato.ascolta.push(() => { tEtich = 0; sveglia() });
  let lw = 0, lh = 0, lc = 0; new ResizeObserver(() => { const r = tela.parentElement.getBoundingClientRect(); if (Math.abs(r.width - lw) > 1 || Math.abs(r.height - lh) > 90) { lw = r.width; lh = r.height; misura() } }).observe(tela.parentElement); new ResizeObserver(() => { const h = document.querySelector('.comandi').offsetHeight; if (lc && Math.abs(h - lc) > 3) misura(); lc = h }).observe(document.querySelector('.comandi'));
  // ingresso: polvere che si raccoglie nella prima sagoma
  Lente.collega(() => sveglia()); misura(); if (!FERMO.matches) for (let i = 0; i < N; i++) { const a = RIT[i] * 6.283, r = Math.max(W, H) * (.35 + .5 * caso(i + 'r')); X[i] = W / 2 + Math.cos(a) * r; Y[i] = H / 2 + Math.sin(a) * r }
  document.fonts.ready.then(() => { tEtich = 0; sveglia() }); scorri(); sveglia();
  return { passa };
})();
