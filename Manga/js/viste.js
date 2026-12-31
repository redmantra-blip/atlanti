/* Le tre disposizioni: nel tempo, per lunghezza, per genere */
const estremi = p => p ? [PER_K[p].da, PER_K[p].a] : [1945, 2027];
const anniSu = (A, p) => { const [a, b] = estremi(p), l = A.stretto() ? 0 : 62; return y => A.area.l + l + (Math.max(a, y) - a) / (b - a) * (A.area.r - A.area.l - l) };
function asseAnni(A, a, p, y) {
  const { cx, sx, tenue, FON } = A, [da, al] = estremi(p), x = anniSu(A, p), per = (sx(x(da + 10)) - sx(x(da))) / 10, passo = [1, 2, 5, 10, 20].find(v => v * per > 46) || 20; cx.font = FON(450, 12); cx.textAlign = 'center';
  for (let v = Math.ceil(da / passo) * passo; v <= al; v += passo) { const k = sx(x(v)); if (k < A.area.l - 4 || k > A.W - 14) continue; cx.fillStyle = tenue(.7 * a); cx.fillText(v, k, y) }
  if (!p) for (const e of PIANI) { const k = sx(x(e.da)); if (k < A.area.l) continue; cx.strokeStyle = tenue(.12 * a); cx.beginPath(); cx.moveTo(k, A.area.t - 8); cx.lineTo(k, A.area.b + 6); cx.stroke() }
}
const PILA = ['S', 'N', 'J', 'D', 'K', 'X'];
const VISTE = {
  tempo: {
    dice: 'Una colonna per anno: ogni punto è un manga, nell’anno in cui è cominciato. Il colore dice a chi è rivolto. I pochissimi nati prima del 1945 stanno nella prima colonna.',
    disponi(A, l, p) {
      const x = anniSu(A, p), { t, b } = A.area, H = b - t - 8, [y0, y1] = estremi(p), larga = x(y0 + 1) - x(y0), col = {}, y = d => clamp(d.y, y0, y1 - 1); l.forEach(i => { const d = EVENTI[i], k = y(d); (col[k] ??= []).push(i) });
      const max = Math.max(1, ...Object.values(col).map(c => c.length)); let passo = clamp(Math.sqrt(larga * .92 * H / max), 1.5, 12); const per = Math.max(1, Math.floor(larga * .94 / passo)); passo = Math.min(passo, H / Math.ceil(max / per)); A.vero = passo;
      for (const [k, c] of Object.entries(col)) { c.sort((a, e) => PILA.indexOf(EVENTI[a].g) - PILA.indexOf(EVENTI[e].g) || EVENTI[a].r - EVENTI[e].r); c.forEach((i, m) => { A.TX[i] = x(+k) + (m % per + .5) * passo + (larga - per * passo) / 2; A.TY[i] = b - (Math.floor(m / per) + .5) * passo; A.TR[i] = Math.max(.95, passo * .44) }) }
    },
    fondale(A, a) { asseAnni(A, a, Stato.ep, A.area.b + 24) },
  },
  volumi: {
    dice: 'Più in alto sta un manga, più è lungo. Mancano quelli di cui non si sa il numero di volumi.',
    disponi(A, l, p) { const x = anniSu(A, p), { t, b } = A.area, y = v => b - 6 - Math.log10(v) / Math.log10(MASSIMO) * (b - t - 14), g = A.griglia(), st = A.stretto(), passo = clamp(Math.sqrt((A.area.r - A.area.l) * (b - t) / l.length) * (p ? .62 : .72), 2, 10); A.yp = y; A.vero = passo; for (const i of l) { const d = EVENTI[i]; if (!d.v) { A.VIVO[i] = 0; continue } A.TR[i] = passo * .44 * (1 + Math.min(1.4, d.s / 60)); A.metti(g, i, x(d.T), y(d.v), passo, 'x', st ? 10 : 16) } },
    fondale(A, a) { const { cx, tenue, FON } = A; asseAnni(A, a, Stato.ep, A.area.b + 26); cx.textAlign = 'left'; cx.font = FON(450, 12); for (const v of [1, 3, 10, 30, 100, 200]) { if (v > MASSIMO) continue; const y = A.sy(A.yp(v)); if (y < A.area.t - 6 || y > A.area.b + 6) continue; cx.strokeStyle = tenue(.08 * a); cx.beginPath(); cx.moveTo(A.area.l, y); cx.lineTo(A.W, y); cx.stroke(); cx.fillStyle = tenue(.62 * a); cx.fillText(volumi(v), A.area.l, y - 5) } },
  },
  generi: {
    due: true, dice: 'Un cerchio per genere, con i più famosi al centro. Tocca il nome di un genere per aprirlo.',
    gruppo: d => d.gp, tutti: 'Tutti i generi', nome: k => GEN[k][0],
    // la zona sensibile di ogni etichetta, sotto il suo cerchio
    tocca(A, x, y) { const st = A.stretto(); return A.bolle.find(b => { const w = Math.max(st ? 30 : 52, b.w / 2 + 8), u = A.sy(b.y + b.r); return Math.abs(x - A.sx(b.x)) < w && y > u + 2 && y < u + (st ? 27 : 40) })?.k || '' },
    disponi(A, l) {
      if (A.scelto) {
        // un genere solo: la spirale si allarga fino a riempire tutto lo spazio
        const g = l.filter(i => EVENTI[i].gp === A.scelto), { l: x0, r: x1, t, b } = A.area, mx = (x0 + x1) / 2, my = (t + b) / 2, w = (x1 - x0) / 2 - 8, h = (b - t) / 2 - 4; l.forEach(i => { if (EVENTI[i].gp !== A.scelto) A.VIVO[i] = 0 }); A.bolle = []; A.ordine = Object.keys(GEN).filter(k => l.some(i => EVENTI[i].gp === k)).sort((a, c) => GEN[a][0].localeCompare(GEN[c][0], 'it')); if (!g.length) return;
        // pochi manga: griglia larga con copertina, titolo e autore; dal centro verso i bordi
        let mg = null; for (let c = 1; c <= g.length; c++) { const r = Math.ceil(g.length / c), q = Math.min(2 * w / c, 2 * h / r, A.stretto() ? 118 : 168); if (!mg || q > mg.q + .5) mg = { c, r, q } }
        if (mg.q >= 70) { const { c, r, q } = mg, px = Math.min(2 * w / c, q * 1.5), py = Math.min(2 * h / r, q * 1.15), o = []; for (let j = 0; j < g.length; j++) { const y = j / c | 0, n = y === r - 1 ? g.length - y * c : c; o.push([(j % c - (n - 1) / 2) * px, (y - (r - 1) / 2) * py]) } o.sort((a, e) => Math.hypot(...a) - Math.hypot(...e)); A.vero = q; o.forEach(([x, y], j) => { A.TX[g[j]] = mx + x; A.TY[g[j]] = my + y; A.TR[g[j]] = q * .3 }); return }
        const prova = q => { const o = [], M = (w * w + h * h) / (q * q * .3136), m9 = q * .44; for (let m = 0; m < M && o.length < g.length; m++) { const r = Math.sqrt(m + .5) * q * .56, a = m * 2.39996, x = Math.cos(a) * r, y = Math.sin(a) * r; if (Math.abs(x) + m9 <= w && Math.abs(y) + m9 <= h) o.push([mx + x, my + y]) } return o };
        let lo = 1, hi = 69; for (let i = 0; i < 16; i++) { const m = (lo + hi) / 2; prova(m).length === g.length ? lo = m : hi = m } A.vero = lo; prova(lo).forEach(([x, y], j) => { A.TX[g[j]] = x; A.TY[g[j]] = y; A.TR[g[j]] = Math.max(.95, lo * .44) }); return;
      }
      const st = A.stretto(), { l: x0, r: x1, t, b } = A.area, n = {}, W = x1 - x0, H = b - t; for (const i of l) { const k = EVENTI[i].gp; if (k) n[k] = (n[k] || 0) + 1 } const ks = Object.keys(n).sort((a, c) => n[c] - n[a]); if (!ks.length) { l.forEach(i => A.VIVO[i] = 0); A.bolle = []; return }
      // cerchi in righe: la misura più grande con cui ci stanno tutti
      const prova = q => { const R = k => Math.max(st ? 15 : 24, Math.sqrt(n[k]) * q), o = {}; let x = 0, y = 0, h = 0, riga = []; const chiudi = () => { const sp = (W - x) / (riga.length + 1); riga.forEach((k, j) => o[k] = [x0 + o[k] + sp * (j + 1), t + y + h / 2]); y += h + (st ? 24 : 36); x = h = 0; riga = [] }; for (const k of ks) { const g = Math.max(R(k) * 2, st ? GEN[k][0].length * 6.1 + 6 : 104); if (x + g > W && riga.length) chiudi(); o[k] = x + g / 2; x += g; h = Math.max(h, R(k) * 2); riga.push(k) } chiudi(); return [y <= H + 6, o, R] };
      let lo = .3, hi = 14; for (let i = 0; i < 18; i++) { const m = (lo + hi) / 2; prova(m)[0] ? lo = m : hi = m } const [, o] = prova(lo), passo = Math.min(12, lo / .56); A.vero = passo; const c = {};
      A.bolle = ks.map(k => ({ k, x: o[k][0], y: o[k][1], n: n[k], w: 60, r: Math.sqrt(n[k]) * passo * .56 }));
      l.forEach(i => { const k = EVENTI[i].gp; if (!k) { A.VIVO[i] = 0; return } const m = c[k] = (c[k] ?? -1) + 1, r = Math.sqrt(m + .5) * passo * .56, a = m * 2.39996; A.TX[i] = o[k][0] + Math.cos(a) * r; A.TY[i] = o[k][1] + Math.sin(a) * r; A.TR[i] = Math.max(.95, passo * .44) });
    },
    fondale(A, a) { const { cx, tenue, FON } = A, st = A.stretto(); cx.textAlign = 'center'; for (const b of A.bolle) { const x = A.sx(b.x), y = A.sy(b.y + b.r) + (st ? 13 : 17); const su = b.k === A.mira; cx.fillStyle = tenue((A.mira && !su ? .45 : .95) * a); cx.font = FON(su ? 700 : 600, st ? 11.5 : 13.5); cx.fillText(GEN[b.k][0], x, y); b.w = cx.measureText(GEN[b.k][0]).width; cx.fillRect(x - b.w / 2, y + 3.5, b.w, su ? 2 : .7); if (st) continue; cx.fillStyle = tenue(.6 * a); cx.font = FON(420, 12); cx.fillText(nf(b.n), x, y + 18) } },
  },
};
