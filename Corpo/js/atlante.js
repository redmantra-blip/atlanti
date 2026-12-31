/* L'atlante: il corpo a punti, da girare, da smontare per sistemi, da mettere in scala */
const Atlante = (() => {
  const tela = $('#tela'), cx = tela.getContext('2d'), palco = $('#palco'), lume = $('#lume'), didascalia = $('.forma'), KS = Object.keys(GRUPPI), N = EVENTI.length;
  const fondoTela = document.createElement('canvas'), fx = fondoTela.getContext('2d');
  const GI = Uint8Array.from({ length: NP }, (_, i) => KS.indexOf(EVENTI[PD[i]].g)), SX = new Float32Array(NP), SY = new Float32Array(NP), SD = new Float32Array(NP), RIT = Float32Array.from({ length: NP }, () => Math.random());
  const FONDO = [15, 18, 17], RGB = KS.map(k => GRUPPI[k].rgb), DITUTTI = EVENTI.map(d => d.id).sort((a, b) => EVENTI[b].r - EVENTI[a].r);
  let W = 0, H = 0, dpr = 1, img, buf, vista = 'forma', scelta = 'corpo', ang = .5, inc = 0, vel = 0, sopra = -1, fuoco = -1, vis = true, raf = 0, ultimo = 0, forma = 1, nato = performance.now(), sporco = true, etich = [], punte = [];
  const ora = { x: 0, z: 790, s: .4, ox: 0, oy: 0, e: 0, m: 0, sf: 0 }, meta = { ...ora }, base = { ...ora }, dentro = () => vista === 'corpo' && meta.s > base.s * 1.03, stretto = () => W < 760, area = () => stretto() ? { l: 14, r: W - 14, t: 166, b: Math.min(H - 190, $('.comandi').offsetTop - 26) } : { l: 24, r: W - 24, t: 166, b: Math.min(H - 104, $('.comandi').offsetTop - 34) };
  const LUCE = new Float32Array(N).fill(1), scala = document.createElement('div');

  function misuraTela() {
    const r = tela.parentElement.getBoundingClientRect(); W = r.width; H = r.height; dpr = Math.min(devicePixelRatio || 1, W > 1500 ? 1.25 : 2); tela.width = fondoTela.width = Math.round(W * dpr); tela.height = fondoTela.height = Math.round(H * dpr);
    img = fx.createImageData(tela.width, tela.height); buf = new Uint32Array(img.data.buffer); inquadra(true);
  }
  function inquadra(subito) {
    const st = stretto(), p = PER_K[Stato.rg], a = area();
    if (vista === 'forma') Object.assign(meta, st ? { x: 0, z: 790, s: H * .5 / 1730, ox: W / 2, oy: H * .37, e: 0, m: 0, sf: 0 } : { x: 0, z: 790, s: H * .84 / 1730, ox: W * .74, oy: H * .5, e: 0, m: 0, sf: 0 });
    else {
      const h = a.b - a.t, s0 = h / 1760, zoom = p ? Math.min(p.zoom, (a.r - a.l) / (st ? 380 : 760) / s0 * (p.k === 'X' ? .7 : 1.6)) : 1;
      Object.assign(meta, { x: vista === 'sistemi' ? 0 : p?.x || 0, z: vista === 'sistemi' ? 790 : p?.z ?? 790, s: vista === 'sistemi' ? st ? h / 2 / 2180 : Math.min(h / 1840, (a.r - a.l) / 8 / 640) : s0 * Math.max(1, zoom), ox: W / 2, oy: (a.t + a.b) / 2 + 10, e: vista === 'sistemi' ? 1 : 0, m: vista === 'misure' ? 1 : 0, sf: 1 });
    }
    Object.assign(base, meta); if (subito || FERMO.matches) Object.assign(ora, meta); if (vista === 'misure') disponiMisure(); sporco = true; sveglia();
  }

  /* Vista Misure: ogni struttura con una misura nota è un punto su una scala che moltiplica per dieci a ogni passo */
  const MX = new Float32Array(N), MY = new Float32Array(N), MR = new Float32Array(N); let haMis = [];
  const lx = c => { const a = area(); return a.l + 14 + quotaM(c) * (a.r - a.l - 28) };
  function disponiMisure() {
    const a = area(), passo = stretto() ? 7 : 11, g = new Map(); haMis = DITUTTI.filter(i => EVENTI[i].mi && (!Stato.rg || EVENTI[i].rg === Stato.rg));
    const cy = (a.t + a.b) / 2, max = (a.b - a.t) / 2 - 8; for (const i of haMis) { const x = Math.round(lx(EVENTI[i].mi) / passo); let ok = 0; for (let dx = 0; dx < 4 && !ok; dx++) for (const s of dx ? [dx, -dx] : [0]) { for (let k = 0; k * passo < max; k++) { for (const v of k ? [k, -k] : [0]) { const h = (x + s) * 4096 + v + 900; if (!g.has(h)) { g.set(h, 1); MX[i] = (x + s) * passo; MY[i] = cy + v * passo; ok = 1; break } } if (ok) break } if (ok) break } if (!ok) { MX[i] = x * passo; MY[i] = cy } MR[i] = passo * .44 }
  }

  function proietta() {
    const ca = Math.cos(ang), sa = Math.sin(ang), ci = Math.cos(inc), si = Math.sin(inc), s = ora.s, e = ora.e, st = stretto(), a = area(), pasX = (a.r - a.l) / (st ? 4 : 8), pasY = (a.b - a.t) / 2, n = performance.now() - nato, nasce = !FERMO.matches && n < 2600;
    for (let i = 0; i < NP; i++) {
      const X = PX[i], Y = PY[i], Z = PZ[i] - ora.z, x1 = X * ca - Y * sa - ora.x, y1 = X * sa + Y * ca, z1 = Z * ci - y1 * si; let x = ora.ox + x1 * s, y = ora.oy - z1 * s; SD[i] = -(y1 * ci + Z * si);
      if (e > .001) { const g = GI[i]; x += e * (st ? (g % 4 - 1.5) * pasX : (g - 3.5) * pasX); if (st) y += e * ((g > 3 ? .5 : -.5) * pasY) }
      if (nasce) { const k = clamp((n - RIT[i] * 1100) / 1400, 0, 1), f = Math.pow(1 - k, 3), t = i * 2.399; x += Math.cos(t) * f * W * .6; y += Math.sin(t) * f * H * .7 }
      SX[i] = x; SY[i] = y;
    }
    return nasce;
  }
  const accesa = d => vista === 'forma' ? 1 : d.on ? 1 : 0;
  function pittura() {
    const w = tela.width, h = tela.height, sfoc = 1 - ora.m; buf.fill(0xff000000 | FONDO[2] << 16 | FONDO[1] << 8 | FONDO[0]); if (sfoc < .02) { cx.putImageData(img, 0, 0); return }
    const col = KS[forma], filtro = Stato.gruppi.size || Stato.rg, mira = sopra >= 0 ? sopra : fuoco, isola = mira >= 0 ? new Set([mira, ...(EVENTI[mira].mac || [])]) : null, r0 = clamp(ora.s * 2.6, .9, 3 + clamp(ora.s / base.s - 1, 0, 6) * .7) * dpr;
    // prima ciò che è spento, poi ciò che è acceso; dentro ogni giro dal fondo in avanti
    const B = 28, conta = new Int32Array(B * 3 + 1), chi = new Uint8Array(NP), liv = new Uint8Array(NP);
    for (let i = 0; i < NP; i++) {
      const d = PD[i], v = EVENTI[d], x = SX[i] * dpr, y = SY[i] * dpr; if (x < 2 || y < 2 || x > w - 3 || y > h - 3) { chi[i] = 255; continue }
      let L = vista === 'forma' ? (v.g === col && d !== PELLE ? 1 : 0) : accesa(v); if (d === PELLE && !(isola?.has(d)) && !(vista !== 'forma' && (Stato.gruppi.has('S') || Stato.rg === 'X') || vista === 'sistemi')) { L = 0; if (vista === 'forma' && i % 2) { chi[i] = 255; continue } }
      if (isola) L = isola.has(d) ? 2 : Math.min(L, 1); if (vista === 'forma' && isola) L = isola.has(d) ? 2 : L; liv[i] = L; const b = clamp((SD[i] + 330) / 660 * B | 0, 0, B - 1), c = L * B + b; chi[i] = c; conta[c + 1]++;
    }
    for (let i = 1; i <= B * 3; i++) conta[i] += conta[i - 1]; const ord = new Int32Array(conta[B * 3]); for (let i = 0; i < NP; i++) if (chi[i] < 255) ord[conta[chi[i]]++] = i;
    for (let j = 0; j < ord.length; j++) {
      const i = ord[j], L = liv[i], c = L === 2 ? [255, 250, 240] : vista === 'forma' && L === 0 ? OSSO : RGB[GI[i]], pr = clamp((SD[i] + 200) / 400, 0, 1);
      let a = L === 2 ? 1 : vista === 'forma' ? (L ? .55 + pr * .45 : .1 + pr * .34) : L ? (isola ? .3 : .34) + pr * (isola ? .3 : .66) : filtro ? .05 + pr * .07 : .08 + pr * .12; if (PD[i] === PELLE && L < 2) a *= .45; a *= sfoc;
      const R = L === 2 ? r0 * 1.7 : L ? r0 * (filtro ? 1.25 : 1) : r0 * .8, v = 0xff000000 | (FONDO[2] + (c[2] - FONDO[2]) * a) << 16 | (FONDO[1] + (c[1] - FONDO[1]) * a) << 8 | (FONDO[0] + (c[0] - FONDO[0]) * a), x = SX[i] * dpr, y = SY[i] * dpr, xa = Math.max(0, Math.round(x - R)), xb = Math.min(w - 1, Math.round(x + R) - 1), ya = Math.max(0, Math.round(y - R)), yb = Math.min(h - 1, Math.round(y + R) - 1), tondo = R > 1.9;
      for (let yy = ya; yy <= yb; yy++) for (let xx = xa; xx <= xb; xx++) { if (tondo && (xx - x + .5) ** 2 + (yy - y + .5) ** 2 > R * R) continue; buf[yy * w + xx] = v }
    }
    cx.putImageData(img, 0, 0);
  }

  /* I nomi ai lati, come nelle tavole di anatomia */
  const FON = (p, s) => `${p} ${s}px Archivo, sans-serif`, tenue = a => `rgba(236,230,217,${a})`;
  function centro(d, destra) { const l = latoDi(d); if (!l.length) return null; let x = 0, y = 0, n = 0; const tutti = d.doppia ? puntiDi(d).filter(i => destra ? PX[i] > 0 : PX[i] < 0) : l; for (const i of tutti) { x += SX[i]; y += SY[i]; n++ } if (!n) return null; x /= n; y /= n; let m = 1e9, k = tutti[0]; for (const i of tutti) { const q = (SX[i] - x) ** 2 + (SY[i] - y) ** 2; if (q < m) { m = q; k = i } } return [SX[k], SY[k]] }
  function nomi(alfa) {
    etich = []; const st = stretto(), a = area(), font = st ? 11.5 : 14, passo = st ? 25 : 27, mx = st ? W * .27 : 220, per = Math.floor((a.b - a.t + 10) / passo), lati = [[], []]; cx.font = FON(560, font); let visti = 0;
    const posti = [[], []], gia = new Set();
    const vicini = ora.s > base.s * 1.5; for (const id of DITUTTI) {
      const d = EVENTI[id]; if (!d.on || !d.m3 && !d.mac && d.rg !== 'X' && !Stato.rg && !Stato.gruppi.size && !vicini) continue; if (d.rg === 'X' && Stato.rg !== 'X' && !Stato.gruppi.size || d.id === PELLE && Stato.rg !== 'X' && !Stato.gruppi.has('S')) continue;
      if (!puntiDi(d).length || visti++ > (vicini ? 900 : st ? 60 : 130) || lati[0].length + lati[1].length >= per * 2) continue; const c = centro(d, visti % 2 === 0); if (!c || c[1] < a.t - 16 || c[1] > a.b + 6 || c[0] < a.l + (st ? 60 : 180) || c[0] > a.r - (st ? 60 : 180)) continue;
      let k = c[0] < W / 2 ? 0 : 1; if (Math.abs(c[0] - W / 2) < 30 && lati[k].length > lati[1 - k].length) k = 1 - k; if (lati[k].length >= per) continue;
      // non più di qualche nome attorno alla stessa altezza
      if (posti[k].filter(y => Math.abs(y - c[1]) < passo * 2.2).length > 3) continue; posti[k].push(c[1]); lati[k].push({ d, c, y: c[1] });
    }
    cx.save(); cx.textBaseline = 'middle';
    lati.forEach((l, k) => {
      l.sort((p, q) => p.y - q.y); for (let g = 0; g < 60; g++) { for (let i = 1; i < l.length; i++) { const f = passo - (l[i].y - l[i - 1].y); if (f > 0) { l[i - 1].y -= f / 2; l[i].y += f / 2 } } if (l.length) { l[0].y = Math.max(l[0].y, a.t); l.at(-1).y = Math.min(l.at(-1).y, a.b) } }
      const bordo = st ? (k ? W - 10 : 10) : k ? Math.min(W - 24, W / 2 + Math.max(430, W * .33)) : Math.max(24, W / 2 - Math.max(430, W * .33)); cx.textAlign = k ? 'right' : 'left';
      for (const o of l) { let t = o.d.n; while (cx.measureText(t).width > mx && t.length > 6) t = t.slice(0, -2).trimEnd() + '…'; const w = cx.measureText(t).width, on = o.d.id === (sopra >= 0 ? sopra : fuoco), g = k ? bordo - w - 8 : bordo + w + 8, m = k ? Math.min(g, Math.max(o.c[0] + 20, g - 46)) : Math.max(g, Math.min(o.c[0] - 20, g + 46));
        cx.globalAlpha = alfa * (on ? 1 : .42); cx.strokeStyle = GRUPPI[o.d.g].c; cx.lineWidth = on ? 1.8 : 1; cx.beginPath(); cx.moveTo(g, o.y); cx.lineTo(m, o.y); cx.lineTo(o.c[0], o.c[1]); cx.stroke(); cx.globalAlpha = alfa; cx.fillStyle = tenue(1); cx.beginPath(); cx.arc(o.c[0], o.c[1], on ? 4 : 2.4, 0, 6.283); cx.fill();
        if (dentro()) { cx.lineJoin = 'round'; cx.strokeStyle = 'rgba(15,18,17,.92)'; cx.lineWidth = 5; cx.strokeText(t, bordo, o.y) } cx.fillStyle = on ? '#fff' : tenue(.94); cx.fillText(t, bordo, o.y); etich.push({ id: o.d.id, x0: k ? bordo - w - 6 : bordo - 6, x1: k ? bordo + 6 : bordo + w + 6, y: o.y, h: passo / 2 }) }
    }); cx.restore();
  }
  function sistemi(a0) {
    const st = stretto(), a = area(), px = (a.r - a.l) / (st ? 4 : 8), py = (a.b - a.t) / 2; cx.save(); cx.textAlign = 'center'; cx.globalAlpha = a0;
    KS.forEach((k, i) => { const n = EVENTI.filter(d => d.g === k && (!Stato.rg || d.rg === Stato.rg)).length, x = W / 2 + (st ? (i % 4 - 1.5) * px : (i - 3.5) * px), y = st ? a.t + (i > 3 ? 2 : 1) * py - 8 : a.b + 2; cx.font = FON(560, st ? 10.5 : 13); cx.fillStyle = tenue(.92); if (!st) cx.fillText(GRUPPI[k].n, x, y, px - 8); else { cx.strokeStyle = 'rgba(15,18,17,.92)'; cx.lineWidth = 5; cx.lineJoin = 'round'; const t = { O: 'Ossa', M: 'Muscoli' }[k] || GRUPPI[k].n.split(' e ')[0].split(',')[0]; cx.strokeText(t, x, y); cx.strokeText(nf(n), x, y + 12); cx.fillText(t, x, y) } cx.fillStyle = tenue(.6); cx.font = FON(420, st ? 10.5 : 12.5); cx.fillText(nf(n), x, y + (st ? 12 : 18)) }); cx.restore();
  }
  function misure(a0) {
    const a = area(), st = stretto(); cx.save(); cx.globalAlpha = a0; cx.textAlign = 'center';
    const zone = [[1e-7, 2e-5, 'solo al microscopio elettronico'], [2e-5, 1e-2, 'con un microscopio'], [1e-2, 300, 'a occhio nudo']]; for (const [c0, c1, t] of zone) { const x0 = lx(c0), x1 = Math.min(a.r, lx(c1)); cx.fillStyle = tenue(.6); cx.font = FON(450, st ? 11 : 13); cx.fillText(st ? t.split(' ').slice(-1)[0] : t, (x0 + x1) / 2, a.t - 6); if (c0 > 1e-7) { cx.strokeStyle = tenue(.3); cx.setLineDash([3, 4]); cx.beginPath(); cx.moveTo(x0, a.t - 20); cx.lineTo(x0, a.b); cx.stroke(); cx.setLineDash([]) } }
    SCALA.forEach(([c, t], i) => { const x = lx(c); cx.strokeStyle = tenue(.08); cx.beginPath(); cx.moveTo(x, a.t); cx.lineTo(x, a.b); cx.stroke(); if (st && i % 3) return; cx.fillStyle = tenue(.72); cx.font = FON(450, 12); cx.fillText(t, x, a.b + 18) });
    const mira = sopra >= 0 ? sopra : fuoco; for (const i of haMis) { const d = EVENTI[i]; cx.globalAlpha = a0 * (d.on ? .95 : .1); cx.fillStyle = GRUPPI[d.g].c; cx.beginPath(); cx.arc(MX[i], MY[i], MR[i] * (i === mira ? 1.8 : 1), 0, 6.283); cx.fill(); if (i === mira) { cx.strokeStyle = '#fff'; cx.lineWidth = 2; cx.stroke() } }
    const occ = []; cx.globalAlpha = a0; cx.font = FON(560, 13); cx.textAlign = 'left'; cx.textBaseline = 'middle'; cx.lineJoin = 'round'; let n = 0; const rare = [...haMis].sort((p, q) => EVENTI[q].r + (EVENTI[q].mi < .02 ? 60 : 0) - EVENTI[p].r - (EVENTI[p].mi < .02 ? 60 : 0));
    for (const i of rare) { const d = EVENTI[i]; if (n > (st ? 9 : 34) || !d.on) continue; const w = cx.measureText(d.n).width, des = MX[i] + w + 14 > a.r, x = des ? MX[i] - w - 9 : MX[i] + 9, o = [x - 4, MY[i] - 10, x + w + 4, MY[i] + 10]; if (o[0] < 4 || occ.some(q => o[0] < q[2] && o[2] > q[0] && o[1] < q[3] && o[3] > q[1])) continue; occ.push(o); n++; cx.strokeStyle = 'rgba(15,18,17,.9)'; cx.lineWidth = 5; cx.strokeText(d.n, x, MY[i]); cx.fillStyle = tenue(1); cx.fillText(d.n, x, MY[i]) }
    cx.restore();
  }

    function quadro(t) {
    raf = 0; const dt = clamp((t - ultimo) / 16.7, .2, 4); ultimo = t; let moto = false; const f = 1 - Math.pow(.9, dt);
    for (const k in meta) { const v = meta[k] - ora[k]; if (Math.abs(v) > (k === 's' ? .0004 : k.length < 2 && 'em'.includes(k) || k === 'sf' ? .003 : .3)) { ora[k] += v * f; moto = true } else ora[k] = meta[k] }
    if (vista === 'forma' || vista === 'sistemi') { if (!FERMO.matches && !dita.size && sopra < 0) { ang += .0042 * dt; moto = true } }
    if (Math.abs(vel) > .0004 && !dita.size) { ang += vel * dt; vel *= Math.pow(.93, dt); moto = true }
    cx.setTransform(1, 0, 0, 1, 0, 0); if (ora.m < .98 && proietta()) moto = true; pittura(); cx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (vista === 'corpo' && ora.sf > .1) { const a = area(), v = (y0, y1) => { const g = cx.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, `rgba(15,18,17,${.92 * ora.sf})`); g.addColorStop(1, 'rgba(15,18,17,0)'); cx.fillStyle = g; cx.fillRect(0, Math.min(y0, y1), W, Math.abs(y1 - y0)) }; v(110, a.t + 24); cx.fillStyle = `rgba(15,18,17,${.92 * ora.sf})`; cx.fillRect(0, 0, W, 110); cx.fillRect(0, a.b + 26, W, H); v(a.b + 26, a.b - 20) }
    if (ora.m > .02 && vista === 'misure') misure(ora.m); else if (vista === 'corpo' && ora.sf > .55) nomi(clamp((ora.sf - .55) / .4, 0, 1)); else if (vista === 'sistemi') sistemi(ora.e);
    Lente.stato(dentro() ? 2 : 1);
    if (vis && !document.hidden && moto) raf = requestAnimationFrame(quadro);
  }
  function sveglia() { if (!raf && vis && !document.hidden) { ultimo = performance.now(); raf = requestAnimationFrame(quadro) } }

  function vicino(x, y, max) {
    if (vista === 'misure') { let m = max * max, s = -1; for (const i of haMis) { if (!EVENTI[i].on) continue; const q = (MX[i] - x) ** 2 + (MY[i] - y) ** 2; if (q < m) { m = q; s = i } } return s }
    if (vista === 'corpo') { const e = etich.find(e => x > e.x0 && x < e.x1 && Math.abs(y - e.y) < e.h); if (e) return e.id }
    let m = 1e9, s = -1; const pelle = Stato.gruppi.has('S') && Stato.gruppi.size === 1 || Stato.rg === 'X', col = KS[forma]; for (let i = 0; i < NP; i++) { const dx = SX[i] - x, dy = SY[i] - y, q = dx * dx + dy * dy; if (q > max * max) continue; const d = EVENTI[PD[i]]; if (PD[i] === PELLE && !pelle || vista !== 'forma' && !d.on || vista === 'forma' && d.g !== col) continue; const v = q - SD[i] * .35; if (v < m) { m = v; s = PD[i] } } return s;
  }
  function mostraLume(i, x, y) {
    if (i < 0) { lume.classList.remove('su'); lume._i = -1; Lente.via(); return } const d = EVENTI[i];
    if (lume._i !== i) { lume._i = i; lume.style.setProperty('--c', GRUPPI[d.g].c); lume.innerHTML = `<span class="l-img">${figura(d)}</span><strong style="${corpoNome(d)}">${esc(d.n)}</strong><span>${GRUPPI[d.g].n}${d.mi ? ', ' + misura(d.mi) : ''}</span>`; const c = $('.nube', lume); if (c) disegnaNube(c) }
    const w = 232, h = lume.offsetHeight || 220; lume.style.transform = `translate(${clamp(x + 26 + w > W ? x - w - 26 : x + 26, 8, W - w - 8)}px,${clamp(y - h / 2, 74, H - h - 12)}px)`; lume.classList.add('su');
  }
  const dita = new Map(); let mosso = 0, pizz = 0;
  // ciò che sta sotto le dita resta fermo; tornando alla misura di partenza il corpo si rimette al centro
  function ingrandisci(k, x = meta.ox, y = meta.oy) {
    if (vista === 'forma') { if (k > 1.03) Lente.entra(); return } if (vista !== 'corpo') return; const s = clamp(meta.s * k, base.s, Math.max(base.s * 2, H * 9 / 1730)), q = 1 / meta.s - 1 / s;
    if (s <= base.s * 1.02) Object.assign(meta, { s: base.s, x: base.x, z: base.z }); else { meta.x += (x - meta.ox) * q; meta.z += (meta.oy - y) * q; meta.s = s; limita() } sveglia();
  }
  const limita = () => { meta.x = clamp(meta.x, -420, 420); meta.z = clamp(meta.z, 20, 1720) };
  tela.addEventListener('pointermove', e => {
    const x = e.offsetX, y = e.offsetY, p = dita.get(e.pointerId);
    if (p) {
      const dx = x - p[0], dy = y - p[1]; dita.set(e.pointerId, [x, y]); if (dita.size === 2) { const [a, b] = [...dita.values()], q = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pizz) ingrandisci(q / pizz, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2); pizz = q; mosso = 99; return }
      mosso += Math.abs(dx) + Math.abs(dy); if (mosso > 6 && vista !== 'misure') { ang += dx * .008; vel = dx * .008; if (e.pointerType === 'touch' && dentro()) { const v = meta.z + dy / meta.s; meta.z = v; limita(); ora.z += meta.z - v + dy / meta.s; Lente.resto((v - meta.z) * meta.s) } if (e.pointerType === 'mouse') { if (e.shiftKey || vista === 'corpo' && ora.s > H * 1.2 / 1730) { meta.z += dy / ora.s; ora.z += dy / ora.s } else inc = clamp(inc + dy * .004, -.7, .7) } tela.classList.add('presa'); mostraLume(-1); sopra = -1; sveglia() } return;
    }
    if (e.pointerType === 'touch') return; const s = vicino(x, y, vista === 'forma' ? 9 : 12), c = s !== sopra; sopra = s; fuoco = -1; tela.style.cursor = s >= 0 ? 'pointer' : vista === 'misure' ? 'default' : 'grab'; mostraLume(s, x, y); if (c) sveglia();
  });
  tela.addEventListener('pointerdown', e => { dita.set(e.pointerId, [e.offsetX, e.offsetY]); pizz = 0; vel = 0; if (dita.size === 1) mosso = 0; if (e.pointerType === 'mouse') tela.setPointerCapture(e.pointerId); sveglia() });
  const su = e => { if (!dita.delete(e.pointerId)) return; tela.classList.remove('presa'); if (e.type === 'pointerup' && !dita.size && mosso < 8) { if (e.pointerType === 'touch') { Lente.tocco(e, { s: etich.some(q => e.offsetX > q.x0 && e.offsetX < q.x1 && Math.abs(e.offsetY - q.y) < q.h) ? 99 : 0, dentro: vista === 'corpo', vicino, ingrandisci, mostra: (i, x, y) => { fuoco = i; mostraLume(i, x, y); sveglia() }, apri: i => apriScheda(EVENTI[i]) }); return sveglia() } const s = vicino(e.offsetX, e.offsetY, 22); if (s >= 0) { mostraLume(-1); apriScheda(EVENTI[s]) } } sveglia() };
  tela.addEventListener('pointerup', su); tela.addEventListener('pointercancel', su);
  tela.addEventListener('pointerleave', e => { if (e.pointerType === 'touch') return; sopra = -1; mostraLume(-1); sveglia() });
  tela.addEventListener('wheel', e => { if (!(e.ctrlKey || e.metaKey || e.shiftKey) || vista !== 'corpo') return; e.preventDefault(); ingrandisci(Math.exp(-(e.deltaY || e.deltaX) * .0022), e.offsetX, e.offsetY) }, { passive: false });
  tela.addEventListener('dblclick', e => { if (sopra < 0) ingrandisci(2, e.offsetX, e.offsetY) });
  tela.addEventListener('keydown', e => {
    if (vista === 'forma') return; const p = { ArrowDown: 1, ArrowUp: -1 }[e.key], g = { ArrowLeft: -.2, ArrowRight: .2 }[e.key];
    if (g) { e.preventDefault(); ang += g; sveglia() }
    else if (p) { e.preventDefault(); const l = (vista === 'misure' ? [...haMis].sort((a, b) => EVENTI[a].mi - EVENTI[b].mi).map(i => EVENTI[i]) : EVENTI).filter(d => d.on); if (!l.length) return; const k = l.findIndex(d => d.id === fuoco); fuoco = l[clamp(k + p, 0, l.length - 1)].id; const c = vista === 'misure' ? [MX[fuoco], MY[fuoco]] : centro(EVENTI[fuoco], true) || [W / 2, H / 2]; mostraLume(fuoco, ...c); tela.setAttribute('aria-label', `${EVENTI[fuoco].n}, ${SITO.riga1(EVENTI[fuoco])}. Invio per aprire la scheda.`); sveglia() }
    else if (e.key === 'Enter' && fuoco >= 0) apriScheda(EVENTI[fuoco]); else if (e.key === '+') ingrandisci(1.5); else if (e.key === '-') ingrandisci(1 / 1.5);
  });
  tela.addEventListener('blur', () => { if (lume.classList.contains('tocco')) return; fuoco = -1; mostraLume(-1); sveglia() });

  function passa(v) { if (v === vista) return; const da = vista; vista = v; sopra = fuoco = -1; mostraLume(-1); inc = 0; palco.classList.toggle('aperto', v !== 'forma'); if (v === 'corpo') { ang = ((ang + Math.PI) % (2 * Math.PI)) - Math.PI; vel = 0; const giro = () => { if (vista !== 'corpo' || dita.size || Math.abs(ang) < .02) return; ang *= .9; sveglia(); requestAnimationFrame(giro) }; if (da !== 'corpo') giro() } inquadra() }
  $$('[data-vista]').forEach(b => b.addEventListener('click', () => { scelta = b.dataset.vista; $$('[data-vista]').forEach(x => x.setAttribute('aria-pressed', x === b)); if (vista === 'forma') $('.ancora').scrollIntoView(); passa(scelta); titoli() }));
  $$('[data-zoom]').forEach(b => b.addEventListener('click', () => { const v = +b.dataset.zoom; ingrandisci(v ? v > 0 ? 1.8 : 1 / 1.8 : 1e-3, meta.ox, v > 0 && !dentro() && !Stato.rg ? meta.oy - (1330 - meta.z) * meta.s : meta.oy) }));
  const scorri = () => passa(-palco.getBoundingClientRect().top / innerHeight > .3 ? scelta : 'forma');
  addEventListener('scroll', scorri, { passive: true });
  new IntersectionObserver(e => { vis = e[0].isIntersecting; if (vis) sveglia() }).observe(palco); document.addEventListener('visibilitychange', sveglia);

  const dida = () => didascalia.innerHTML = `A colori: ${GRUPPI[KS[forma]].n.toLowerCase()}, <b>${nf(EVENTI.filter(d => d.g === KS[forma]).length)}</b> strutture`; dida();
  setInterval(() => { if (vista === 'forma' && vis && !document.hidden && !FERMO.matches && sopra < 0) { do forma = (forma + 1) % 8; while (KS[forma] === 'L' || KS[forma] === 'U'); didascalia.classList.add('via'); setTimeout(() => { didascalia.classList.remove('via'); dida() }, 260) } }, 4600);

  /* Le parti del corpo in alto: un clic ne apre una sola */
  const capo = $('#ere-capo'), barra = $('#ere');
  function titoli() {
    const p = PER_K[Stato.rg], i = PIANI.indexOf(p), fr = (q, t) => q ? `<button data-era="${q.k}" aria-label="${t}: ${q.n}">${t === 'Prima' ? '← ' : ''}<span>${q.n}</span>${t === 'Dopo' ? ' →' : ''}</button>` : '';
    capo.innerHTML = p ? `<button class="torna" data-era="">← Tutto il corpo</button><h2>${p.n}</h2><p>${p.d}, <b>${nf(EVENTI.filter(d => d.rg === p.k).length)}</b> strutture</p><div>${fr(PIANI[i - 1], 'Prima')}${fr(PIANI[i + 1], 'Dopo')}</div>` : `<p>${scelta === 'misure' ? 'Ogni segno verticale è dieci volte più grande di quello prima.' : 'Trascina per girarlo. Scegli una parte per vedere solo quella.'}</p>`;
    barra.innerHTML = PIANI.map(q => `<button data-era="${q.k}" aria-pressed="${q === p}">${q.n}</button>`).join('');
  }
  palco.addEventListener('click', e => { const b = e.target.closest('[data-era]'); if (b) { Stato.cambia({ rg: b.dataset.era === Stato.rg ? '' : b.dataset.era }); (capo.querySelector('.torna') || barra.firstElementChild)?.focus({ preventScroll: true }) } });
  let chiave = ''; Stato.ascolta.push(() => { if (chiave !== Stato.rg) { chiave = Stato.rg; titoli(); inquadra() } sopra = -1; sveglia() });
  let lw = 0, lh = 0, lc = 0; new ResizeObserver(() => { const r = tela.parentElement.getBoundingClientRect(); if (Math.abs(r.width - lw) > 1 || Math.abs(r.height - lh) > 90) { lw = r.width; lh = r.height; misuraTela() } }).observe(tela.parentElement); new ResizeObserver(() => { const h = document.querySelector('.comandi').offsetHeight; if (lc && Math.abs(h - lc) > 3) misuraTela(); lc = h }).observe(document.querySelector('.comandi'));
  Lente.collega(() => sveglia()); misuraTela(); titoli(); document.fonts.ready.then(sveglia); scorri(); sveglia();
  return { passa };
})();
