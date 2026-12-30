/* Il finale: 3,3 milioni di anni in un giorno solo. Prima 24 ore a velocità costante, poi dentro l'ultimo minuto */
{
  const cv = $('#tela-fine'), c = cv.getContext('2d'), sez = $('#fine'), ora = $('#fine-ora'), num = $('#fine-num'), quando2 = $('#fine-anno');
  let W, H, P = [], T0 = 0, raf = 0, vis = false; const A = -3300000, FINO = OGGI + 1, TOT = FINO - A, MIN = TOT / 1440, SOGLIA = FINO - MIN, D1 = 6, PAUSA = 1.4, D2 = 9;
  const ord = EVENTI.map(d => d.T).sort((a, b) => a - b), meta = ord[ord.length >> 1], prima = ord.filter(t => t < SOGLIA).length;
  $('#meta').textContent = Math.floor(meta); $('#fine-ist').textContent = nf((FINO - meta) / TOT * 86400, 1); $('#prima').textContent = nf(prima); $('#dopo').textContent = nf(ord.length - prima);
  const X1 = y => (y - A) / TOT, X2 = y => (y - SOGLIA) / MIN;
  function prepara() {
    const r = sez.getBoundingClientRect(), q = Math.min(devicePixelRatio || 1, 2); W = r.width; H = r.height; cv.width = W * q; cv.height = H * q; c.setTransform(q, 0, 0, q, 0, 0);
    const passo = W < 760 ? 4.4 : 7, l = 16, w = W - 32, basso = H - 74, alto = H * (W < 760 ? .4 : .62), colloca = (lista, X, kx, ky) => {
      const col = {}, v = lista.map(p => { const k = Math.min(Math.floor(w / passo) - 1, Math.floor(X(p.y) * w / passo)); return [p, k, col[k] = (col[k] ?? -1) + 1] }), max = Math.max(1, ...Object.values(col).map(n => n + 1));
      v.forEach(([p, k, n]) => { const t = col[k] + 1, h = alto * Math.sqrt(t / max); p[kx] = l + (k + .5) * passo; p[ky] = basso - Math.min((n + .5) * passo, (n + .5) / t * h) });
    };
    P = EVENTI.map(d => ({ y: d.T, c: GRUPPI[d.g].c, r: passo * .43 })); colloca(P.filter(p => p.y < SOGLIA), X1, 'x1', 'y1'); colloca(P.filter(p => p.y >= SOGLIA), X2, 'x2', 'y2');
  }
  const due = n => String(n).padStart(2, '0');
  function asse(a, segni, sin, des) {
    c.globalAlpha = a; c.strokeStyle = 'rgba(236,230,217,.25)'; c.lineWidth = 1; c.beginPath(); c.moveTo(16, H - 72); c.lineTo(W - 16, H - 72); c.stroke(); c.font = '450 12px Archivo, sans-serif'; c.fillStyle = 'rgba(236,230,217,.7)';
    c.textAlign = 'center'; for (const [x, t] of segni) c.fillText(t, 16 + x * (W - 32), H - 50); c.textAlign = 'left'; c.fillText(sin, 16, H - 50); c.textAlign = 'right'; c.fillText(des, W - 16, H - 50); c.globalAlpha = 1;
  }
  function fr(t) {
    raf = 0; const s = FERMO.matches ? 99 : (t - T0) / 1000 - .6, k1 = clamp(s / D1, 0, 1), z = clamp((s - D1 - .3) / (PAUSA - .3), 0, 1), e = z * z * (3 - 2 * z), k2 = clamp((s - D1 - PAUSA) / D2, 0, 1), st = W < 760; c.clearRect(0, 0, W, H); let n = 0;
    if (e < 1) asse(1 - e, st ? [[.25, '6:00'], [.5, '12:00'], [.75, '18:00']] : [3, 6, 9, 12, 15, 18, 21].map(h => [h / 24, h + ':00']), '0:00', '24:00');
    if (e > 0) asse(e, (st ? [500, 1500] : [1, 500, 1000, 1500, 1800]).map(y => [X2(y), y === 1 ? '1 d.C.' : y]), '23:59:00', 'oggi');
    const w = W - 32, limite = A + k1 * TOT, l2 = SOGLIA + k2 * MIN;
    for (const p of P) {
      let x, y, a, f; if (p.y < SOGLIA) { if (p.y > limite) continue; f = clamp((s - X1(p.y) * D1) / .5, 0, 1); x = 16 + (p.x1 - 16) * (1 - e); y = p.y1; a = .9 * (1 - e) } else { if (p.y > l2 || !k2) continue; f = clamp((s - D1 - PAUSA - X2(p.y) * D2) / .5, 0, 1); x = p.x2; y = p.y2; a = .9 }
      n++; if (a < .02) continue; const g = 1 - Math.pow(1 - f, 3); c.globalAlpha = a * (.4 + .6 * g); c.fillStyle = f < .35 ? '#ffffff' : p.c; c.beginPath(); c.arc(x, y - (1 - g) * 40, p.r * (1 + (1 - g) * 1.6), 0, 6.283); c.fill();
    }
    c.globalAlpha = 1; const x = k1 < 1 ? 16 + k1 * w : e < 1 ? 16 + w * (1 - e) : k2 < 1 ? 16 + k2 * w : -1;
    if (x >= 0) { c.fillStyle = 'rgba(236,230,217,.8)'; c.fillRect(x, H * .1, 1, H * .9 - 72) }
    const sec = k2 > 0 ? 86340 + k2 * 60 : Math.min(86340, k1 * 86400), q = Math.floor(sec); ora.textContent = `${Math.floor(q / 3600)}:${due(Math.floor(q / 60) % 60)}:${due(q % 60)}`; num.textContent = nf(n);
    const y = Math.round(A + sec / 86400 * TOT); quando2.textContent = y <= -20000 ? anno(y <= -1e6 ? y : Math.round(y / 1000) * 1000) : anno(Math.min(y, OGGI) || 1); sez.classList.toggle('dopo', k2 >= 1);
    if (vis && !document.hidden && !FERMO.matches && s < D1 + PAUSA + D2 + 1) raf = requestAnimationFrame(fr);
  }
  const parti = () => { prepara(); T0 = performance.now(); sez.classList.remove('dopo'); if (!raf) raf = requestAnimationFrame(fr) };
  new IntersectionObserver(e => { const v = e[0].intersectionRatio > .35; if (v && !vis) { vis = true; parti() } else if (!e[0].isIntersecting) { vis = false; sez.classList.remove('dopo') } }, { threshold: [0, .36] }).observe(sez);
  $('#rifai').addEventListener('click', parti);
  document.addEventListener('visibilitychange', () => { if (vis && !raf) raf = requestAnimationFrame(fr) });
  addEventListener('resize', () => { if (vis) { prepara(); if (!raf) raf = requestAnimationFrame(fr) } });
}
