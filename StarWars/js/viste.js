/* Galassia, tempo e opere */
const QUOTE = { A: .13, H: .09, C: .24, I: .14, R: .15, N: .14, P: .11 }, SEGNI = { A: [-25000, -5000, -4000, -2000], H: [-1000, -500, -200], C: [-100, -60, -32, -22], I: [-18, -10, -5], R: [0, 2, 4], N: [5, 10, 20, 30], P: [34, 60, 130] };
const dentroEra = (k, y) => { const p = PER_K[k]; if (k === 'A') return clamp(1 - Math.log((-y) / 1000) / Math.log(37), 0, 1); if (k === 'P') return clamp(Math.log((y - 33)) / Math.log(118), 0, 1); if (k === 'H') return clamp(1 - Math.log(-y / 100) / Math.log(10), 0, 1); return clamp((y - p.da + .0) / (p.a - p.da), 0, 1) };
function scalaTempo(A, p) { const { l, r } = A.area, L = l + (A.stretto() ? 0 : 128), W = r - L; if (p) return (k, y) => L + dentroEra(k, y) * W; let s = 0; const o = {}; for (const k in QUOTE) { o[k] = s; s += QUOTE[k] } return (k, y) => L + (o[k] + dentroEra(k, y) * QUOTE[k]) * W }
/* corsie: ogni gruppo ha una fascia alta quanto serve */
function corsie(A, chiavi, conta) { const { t, b } = A.area, v = chiavi.map(k => Math.pow(conta[k] || 0, .62)), tot = v.reduce((a, x) => a + x, 0) || 1, sp = 14, H = b - t - sp * (chiavi.length - 1), o = {}; let y = t; chiavi.forEach((k, i) => { const h = Math.max(22, v[i] / tot * H); o[k] = [y, y + h]; y += h + sp }); return o }
function posaCorsie(A, l, chiave, x, C) {
  const { l: a, r: b } = A.area; let passo = clamp(Math.sqrt((b - a) * (A.area.b - A.area.t) / Math.max(1, l.length)) * .56, 2, 12);
  // se qualche punto resta fuori, tutti un po' più piccoli e si riprova
  for (let giro = 0; giro < 9; giro++, passo *= .88) { const g = A.griglia(); let fuori = 0; for (const i of l) { const [t, u] = C[chiave(EVENTI[i])]; A.TR[i] = passo * .44; if (!A.metti(g, i, x(EVENTI[i], i), (t + u) / 2, passo, 'y', (u - t) / 2 - 2)) fuori++ } if (fuori <= l.length * .004 || passo < 1.8) break }
}
const VISTE_BASE = {
  galassia: {
    due: true, dice: 'La galassia vista di sbieco. Ogni punto sta nella casella del suo mondo: chi ci è nato, chi ci ha combattuto.',
    disponi(A, l) {
      const { l: x0, r: x1, t, b } = A.area, H = b - t, W = Math.min(x1 - x0, H * 2), cx = (x0 + x1) / 2, w = W / 21, h = H / 21, g = A.griglia(); A.mappa = { x: v => cx + (v - 11) * w, y: v => t + (v - .5) * h, w, h }; const vivi = l.filter(i => EVENTI[i].casella), passo = clamp(Math.sqrt(W * H / Math.max(400, vivi.length)) * .42, 1.8, 7); l.forEach(i => { if (!EVENTI[i].casella) A.VIVO[i] = 0 });
      for (const i of vivi) { const d = EVENTI[i], [a, c] = d.casella, m = d.gr ? 1 : .55; A.TR[i] = passo * (d.gr ? .5 : .36); A.metti(g, i, A.mappa.x(a) + (A.RIT[i] - .5) * w * m, A.mappa.y(c) + (caso(d.q + 'g') - .5) * h * m, passo, 'spirale', 500) }
    },
    fondale(A, a) {
      const { cx, tenue, FON, sx, sy } = A, m = A.mappa; if (!m) return; const X = sx(m.x(11)), Y = sy(m.y(10)); cx.save(); for (const [k, o] of [[11.4, .05], [8.2, .05], [5, .06], [2.4, .09]]) { cx.fillStyle = `rgba(110,150,210,${o * a})`; cx.beginPath(); cx.ellipse(X, Y, m.w * k * A.z, m.h * k * A.z, 0, 0, 6.283); cx.fill() } cx.restore();
      cx.font = FON(450, 11.5); cx.fillStyle = tenue(.55 * a); cx.textAlign = 'center'; for (let i = 1; i <= 21; i += A.stretto() ? 4 : 2) { const k = sx(m.x(i)); cx.fillText(String.fromCharCode(64 + i), k, A.area.b + 26) } cx.textAlign = 'right'; if (!A.stretto()) for (let i = 1; i <= 21; i += 4) { const y = sy(m.y(i)); if (y > A.area.t - 10 && y < A.area.b + 8) cx.fillText(i, sx(m.x(.2)), y + 4) }
    },
  },
  tempo: {
    disponi(A, l, p) {
      const ok = i => EVENTI[i].y != null && EVENTI[i].g !== 'F', vivi = l.filter(ok), c = {}; l.forEach(i => { if (!ok(i)) A.VIVO[i] = 0 }); vivi.forEach(i => c[EVENTI[i].g] = (c[EVENTI[i].g] || 0) + 1); const ks = [...'PBOVT'].filter(k => c[k]); A.C = corsie(A, ks, c); A.c = c; const x = scalaTempo(A, p); A.x = x;
      posaCorsie(A, vivi, d => d.g, (d, i) => { const f = PER_K[d.ep]; return x(d.ep, d.ep === 'A' || d.ep === 'H' ? d.y : clamp(d.y + A.RIT[i] * .92, f.da, f.a)) }, A.C);
    },
    fondale(A, a, p) {
      const { cx, tenue, FON, sx } = A; cx.textAlign = 'center'; cx.font = FON(450, 12); let u = -99; const minL = A.stretto() ? 14 : 150;
      for (const k in QUOTE) { if (p && p !== k) continue; const x0 = sx(A.x(k, PER_K[k].da)); if (!p && x0 > minL - 4) { cx.strokeStyle = tenue(.12 * a); cx.beginPath(); cx.moveTo(x0, A.area.t - 8); cx.lineTo(x0, A.area.b + 6); cx.stroke() } const f = PER_K[k], S = p && !'AHP'.includes(k) ? [...Array(Math.ceil(f.a - f.da))].map((_, i) => f.da + i).filter(v => f.a - f.da < 30 || v % 5 === 0) : SEGNI[k]; for (const v of S) { const t = v < 0 ? `${nf(-v)} BBY` : v ? `${v} ABY` : 'Yavin', w = cx.measureText(t).width, X = sx(A.x(k, v)); if (X - w / 2 < u + 8 || X < minL - 10 || X > A.W - 24) continue; cx.fillStyle = tenue(.7 * a); cx.fillText(t, X, A.area.b + 26); u = X + w / 2 } }
      nomiCorsie(A, a, Object.keys(A.C).map(k => [GRUPPI[k].n, A.c[k], A.C[k], GRUPPI[k].c]));
    },
  },
  opere: {
    disponi(A, l) {
      const T = {}; TIPI_OP.forEach(([n, ks]) => ks.forEach(k => T[k] = n)); const vivi = l.filter(i => EVENTI[i].g === 'F'), c = {}; l.forEach(i => { if (EVENTI[i].g !== 'F') A.VIVO[i] = 0 }); vivi.forEach(i => { const k = T[EVENTI[i].k]; c[k] = (c[k] || 0) + 1 }); A.C = corsie(A, TIPI_OP.map(t => t[0]).filter(k => c[k]), c); A.c = c; const L = A.area.l + (A.stretto() ? 0 : 128); A.x = y => L + (y - 1977) / 50 * (A.area.r - L); posaCorsie(A, vivi, d => T[d.k], (d, i) => A.x(d.y + .1 + A.RIT[i] * .8), A.C);
    },
    fondale(A, a) { const { cx, tenue, FON, sx } = A; cx.textAlign = 'center'; cx.font = FON(450, 12); const per = sx(A.x(1987)) - sx(A.x(1977)), passo = [1, 2, 5, 10].find(v => v * per / 10 > 44) || 10; for (let v = 1977; v <= 2027; v++) { if (v !== 1977 && v % passo) continue; if (v < 1977 + passo * .6 && v !== 1977) continue; const X = sx(A.x(v)); if (X < 14 || X > A.W - 14) continue; cx.fillStyle = tenue(.7 * a); cx.fillText(v, X, A.area.b + 26) } nomiCorsie(A, a, Object.keys(A.C).map(k => [k, A.c[k], A.C[k], GRUPPI.F.c])) },
  },
  mucchi: { // le voci senza data: un cerchio per gruppo
    disponi(A, l) { const c = {}; l.forEach(i => (c[EVENTI[i].g] ||= []).push(i)); const ks = Object.keys(c).sort((a, b) => c[b].length - c[a].length), st = A.stretto(), n = st ? 2 : ks.length, R = Math.ceil(ks.length / n), W = (A.area.r - A.area.l) / n, H = (A.area.b - A.area.t) / R, passo = clamp(Math.min(W * .47, H * .4) / Math.sqrt(c[ks[0]]?.length || 1) / .56, 1.6, 12); A.m = ks.map((k, j) => { const x = A.area.l + W * (j % n + .5), y = A.area.t + H * (Math.floor(j / n) + .5) - 14; c[k].forEach((i, m) => { const r = Math.sqrt(m + .5) * passo * .56, a = m * 2.39996; A.TX[i] = x + Math.cos(a) * r; A.TY[i] = y + Math.sin(a) * r; A.TR[i] = passo * .44 }); return [k, x, y + Math.sqrt(c[k].length) * passo * .56, c[k].length] }) },
    fondale(A, a) { const { cx, tenue, FON } = A; cx.textAlign = 'center'; for (const [k, x, y, n] of A.m) { cx.fillStyle = tenue(.95 * a); cx.font = FON(600, A.stretto() ? 12 : 13.5); cx.fillText(GRUPPI[k].n, A.sx(x), A.sy(y) + 22); cx.fillStyle = tenue(.6 * a); cx.font = FON(420, 12.5); cx.fillText(nf(n), A.sx(x), A.sy(y) + 38) } },
  },
};
function nomiCorsie(A, a, l) { const { cx, tenue, FON } = A; if (A.stretto()) return; cx.clearRect(0, A.area.t - 20, 142, A.area.b - A.area.t + 26); cx.textAlign = 'left'; for (const [n, q, [t0, b0], c] of l) { const t = Math.max(A.area.t, A.sy(t0)), b = Math.min(A.area.b, A.sy(b0)); if (b - t < 20) continue; const y = (t + b) / 2, w = n.split(' '), righe = n.length > 15 ? [w.slice(0, 2).join(' '), w.slice(2).join(' ')].filter(Boolean) : [n]; cx.globalAlpha = a; cx.fillStyle = c; cx.font = FON(640, 13); righe.forEach((s, i) => cx.fillText(s, A.area.l, y - 2 + (i - (righe.length - 1)) * 15)); cx.fillStyle = tenue(.62); cx.font = FON(420, 12.5); cx.fillText(nf(q), A.area.l, y + 14) } cx.globalAlpha = 1 }
/* con un'epoca aperta si usa la disposizione che ha senso per quella */
const sceglie = (v, p) => VISTE_BASE[p === 'F' ? 'opere' : v !== 'galassia' && p === 'X' ? 'mucchi' : v === 'opere' && p ? 'tempo' : v];
const VISTE = Object.fromEntries([['galassia', VISTE_BASE.galassia.dice], ['tempo', 'Il tempo si conta dalla battaglia di Yavin: BBY sono gli anni prima, ABY quelli dopo. Mondi e specie non hanno data.'], ['opere', 'Tutto ciò che è uscito nel nostro mondo, anno per anno.']].map(([k, dice]) => [k, {
  dice, get due() { return !!sceglie(k, Stato.ep).due }, disponi(A, l, p) { sceglie(k, p).disponi(A, l, p) }, fondale(A, a) { sceglie(k, Stato.ep).fondale(A, a, Stato.ep) }, occupati: A => A.stretto() || sceglie(k, Stato.ep).due || !A.C ? [] : [[0, 0, 146, A.H]],
}]));
