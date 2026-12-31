/* Le tre disposizioni: nel tempo, per presenze, per schieramento */
const estremi = p => p ? [PER_K[p].da, PER_K[p].a] : [1935, 2027];
const anniSu = (A, p) => { const [a, b] = estremi(p), l = A.stretto() ? 0 : 62; return y => A.area.l + l + (y - a) / (b - a) * (A.area.r - A.area.l - l) };
function asseAnni(A, a, p, y) {
  const { cx, sx, tenue, FON } = A, [da, al] = estremi(p), x = anniSu(A, p), per = (sx(x(da + 10)) - sx(x(da))) / 10, passo = [1, 2, 5, 10, 20].find(v => v * per > 46) || 20; cx.font = FON(450, 12); cx.textAlign = 'center';
  for (let v = Math.ceil(da / passo) * passo; v <= al; v += passo) { const k = sx(x(v)); if (k < A.area.l - 4 || k > A.W - 14) continue; cx.fillStyle = tenue(.7 * a); cx.fillText(v, k, y) }
  if (!p) for (const e of PIANI) { const k = sx(x(e.da)); if (k < A.area.l) continue; cx.strokeStyle = tenue(.12 * a); cx.beginPath(); cx.moveTo(k, A.area.t - 8); cx.lineTo(k, A.area.b + 6); cx.stroke() }
}
const VISTE = {
  tempo: {
    dice: 'Marvel sopra, DC sotto: ogni punto è un personaggio, nell’anno della sua prima storia.',
    disponi(A, l, p) {
      const x = anniSu(A, p), n = {}, { t, b } = A.area, meta = (t + b) / 2, H = (b - t) / 2 - 16, [y0, y1] = estremi(p), larga = x(y0 + 1) - x(y0), col = {}; l.forEach(i => { const d = EVENTI[i], k = d.g + d.y; col[k] = (col[k] || 0) + 1 });
      const max = Math.max(1, ...Object.values(col)); let passo = clamp(Math.sqrt(larga * .9 * H / max), 1.5, 11); const per = Math.max(1, Math.floor(larga * .92 / passo)); passo = Math.min(passo, H / Math.ceil(max / per)); A.meta = meta; A.vero = passo;
      // i più famosi in cima alla loro colonna
      l.forEach(i => { const d = EVENTI[i], k = d.g + d.y, m = col[k] - 1 - (n[k] = (n[k] ?? -1) + 1), s = d.g === 'M' ? -1 : 1; A.TX[i] = x(d.y) + (m % per + .5) * passo + (larga - per * passo) / 2; A.TY[i] = meta + s * (13 + (Math.floor(m / per) + .5) * passo); A.TR[i] = Math.max(.95, passo * .44) });
    },
    occupati: A => A.stretto() ? [] : [[A.area.l, A.meta - 60, A.area.l + 58, A.meta + 60]],
    fondale(A, a) {
      const { cx, tenue, FON } = A, p = Stato.ep; const dentro = A.z > 1.02, ym = A.sy(A.meta); asseAnni(A, a, p, dentro ? A.area.b + 26 : A.meta + 4); const n = g => EVENTI.filter(d => d.g === g && (!p || d.ep === p)).length;
      if (!A.stretto()) { cx.textAlign = 'left'; for (const [g, y] of [['M', Math.min(ym - 30, A.area.b - 60)], ['D', Math.max(ym + 34, A.area.t + 20)]]) { if (g === 'M' ? y < A.area.t + 10 : y > A.area.b - 20) continue; cx.fillStyle = GRUPPI[g].c; cx.globalAlpha = a; cx.font = FON(700, 17); cx.fillText(GRUPPI[g].n, A.area.l, y); cx.fillStyle = tenue(.65); cx.font = FON(420, 12.5); cx.fillText(nf(n(g)), A.area.l, y + 16) } cx.globalAlpha = 1 }
    },
  },
  presenze: {
    dice: 'Più in alto sta un personaggio, più storie lo hanno avuto dentro.',
    disponi(A, l, p) { const x = anniSu(A, p), { t, b } = A.area, y = v => b - 6 - Math.log10(Math.max(3, v) / 3) / Math.log10(MASSIMO / 3) * (b - t - 14), g = A.griglia(), st = A.stretto(), passo = clamp(Math.sqrt((A.area.r - A.area.l) * (b - t) / l.length) * (p ? .62 : .72), 2, 9); A.yp = y; A.vero = passo; for (const i of l) { const d = EVENTI[i]; if (!d.a) { A.VIVO[i] = 0; continue } const r = passo * .42 * (1 + Math.min(2.2, d.a / 1600)); A.TR[i] = r; A.metti(g, i, x(d.T), y(d.a), passo, 'y', 16) } },
    fondale(A, a) { const { cx, tenue, FON } = A; asseAnni(A, a, Stato.ep, A.area.b + 26); cx.textAlign = 'left'; cx.font = FON(450, 12); for (const v of [3, 10, 30, 100, 300, 1000, 3000]) { if (v > MASSIMO) continue; const y = A.sy(A.yp(v)); if (y < A.area.t - 6 || y > A.area.b + 6) continue; cx.strokeStyle = tenue(.08 * a); cx.beginPath(); cx.moveTo(A.area.l, y); cx.lineTo(A.W, y); cx.stroke(); cx.fillStyle = tenue(.62 * a); cx.fillText(v === 3 ? '3 presenze' : nf(v), A.area.l, y - 5) } },
  },
  parti: {
    due: true, dice: 'Buoni, neutrali e cattivi. Al centro di ogni cerchio ci sono i più famosi.',
    disponi(A, l) {
      const st = A.stretto(), { l: x0, r: x1, t, b } = A.area, ks = ['b', 'n', 'c'], c = {}; l.forEach(i => { const k = EVENTI[i].g + EVENTI[i].al; c[k] = (c[k] || 0) + 1 }); const max = Math.max(1, ...Object.entries(c).filter(e => e[0].length > 1).map(e => e[1])), W = (x1 - x0) / (st ? 2 : 6), H = st ? (b - t) / 3 : b - t, R = Math.min(W * .49, st ? H * .36 : H * .3), passo = clamp(R / Math.sqrt(max) / .56, 1.6, 12); A.vero = passo; A.bolle = []; const o = {}, n = {};
      for (const g of 'MD') ks.forEach((k, j) => { const x = st ? x0 + W * (g === 'M' ? .5 : 1.5) : x0 + W * ((g === 'M' ? j : 3 + j) + .5), y = st ? t + H * (j + .5) - 12 : t + R + 26; o[g + k] = [x, y]; A.bolle.push({ g, k, x, y, primi: l.filter(i => EVENTI[i].g === g && EVENTI[i].al === k).slice(0, 6), b: y + R, n: c[g + k] || 0, r: passo * .56 * Math.sqrt(c[g + k] || 0) }) });
      l.forEach(i => { const d = EVENTI[i], q = o[d.g + d.al]; if (!q) { A.VIVO[i] = 0; return } const m = n[d.g + d.al] = (n[d.g + d.al] ?? -1) + 1, r = Math.sqrt(m + .5) * passo * .56, a = m * 2.39996; A.TX[i] = q[0] + Math.cos(a) * r; A.TY[i] = q[1] + Math.sin(a) * r; A.TR[i] = Math.max(.95, passo * .44) });
    },
    fondale(A, a) { const { cx, tenue, FON } = A; cx.textAlign = 'center'; for (const b of A.bolle) { const x = A.sx(b.x), y = (A.stretto() || A.z > 1 ? A.sy(b.y + b.r) : A.sy(b.b)) + 24; cx.fillStyle = tenue(.95 * a); cx.font = FON(600, A.stretto() ? 12 : 14); cx.fillText(`${SCHIERA[b.k]} ${GRUPPI[b.g].n}`, x, y); cx.fillStyle = tenue(.6 * a); cx.font = FON(420, 12.5); cx.fillText(nf(b.n), x, y + 16); if (A.stretto() || A.z > 1) continue; cx.font = FON(450, 13.5); b.primi.forEach((i, j) => { const v = A.sy(b.b) + 74 + j * 21; if (v > A.area.b + 16) return; cx.fillStyle = tenue(.85 * a); cx.fillText(EVENTI[i].n, x, v, 190) }) } },
  },
};
