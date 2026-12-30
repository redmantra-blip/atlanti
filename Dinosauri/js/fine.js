/* L'estinzione: un'onda spegne i punti, i superstiti diventano un uccello */
{
  const cv = $('#tela-fine'), c = cv.getContext('2d'), sez = $('#fine'); let W, H, P = [], T0 = 0, raf = 0, vis = false; const N = GENERI.length, VIVI = 330;
  function prepara() {
    const r = sez.getBoundingClientRect(), q = Math.min(devicePixelRatio || 1, 2); W = r.width; H = r.height; cv.width = W * q; cv.height = H * q; c.setTransform(q, 0, 0, q, 0, 0);
    const p = Math.sqrt(W * H / N), col = Math.ceil(W / p), s = puntiSagoma('avi', VIVI), st = W < 760, bw = st ? W * .62 : Math.min(W * .36, 480), bh = bw / s.r, ox = st ? W * .19 : W * .56, oy = st ? H * .1 : H * .5 - bh / 2;
    P = GENERI.map((d, i) => ({ x: (i % col + .5) * p + (caso(d.n) - .5) * p * .5, y: (Math.floor(i / col) + .5) * p + (caso(d.n + 'y') - .5) * p * .5, c: GRUPPI[d.g].c }));
    P.map((_, i) => i).sort((a, b) => caso(a + 'v') - caso(b + 'v')).slice(0, VIVI).forEach((i, k) => { P[i].v = [ox + s.p[k][0] * bw, oy + s.p[k][1] * bh] });
  }
  const ease = k => k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
  function fr(t) {
    raf = 0; const s = FERMO.matches ? 99 : (t - T0) / 1000, ix = W * .5, iy = H * .42, D = Math.hypot(W, H) * .62; c.clearRect(0, 0, W, H);
    if (s < 1.6 && s > .5) { const k = (s - .5) / 1.1; const g = c.createRadialGradient(ix, iy, 0, ix, iy, 40 + D * k); g.addColorStop(0, `rgba(255,236,200,${.55 * (1 - k)})`); g.addColorStop(1, 'rgba(221,75,50,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H) }
    for (const p of P) {
      const dx = p.x - ix, dy = p.y - iy, q = Math.hypot(dx, dy), k = clamp(s - .6 - q / D * 1.5, 0, 9), on = k <= 0; let x = p.x, y = p.y, a = .85, r = 2.4;
      if (!on) { const f = clamp(k / .5, 0, 1); a = .85 * (1 - f) + .06; r = 2.4 + 3 * Math.sin(f * 3.14); if (!p.v) { x += dx / q * 14 * f; y += dy / q * 14 * f + k * 2 } }
      if (p.v) { const m = ease(clamp((s - 2.6 - q / D * .5) / 1.8, 0, 1)); x = p.x + (p.v[0] - p.x) * m; y = p.y + (p.v[1] - p.y) * m + (m === 1 && !FERMO.matches ? Math.sin(t / 800 + x * .02) * 2.5 : 0); if (!on) a = Math.max(a, m * .95); c.fillStyle = m > .02 ? '#ece6d9' : p.c } else c.fillStyle = p.c;
      c.globalAlpha = a; c.beginPath(); c.arc(x, y, r, 0, 6.283); c.fill();
    }
    c.globalAlpha = 1; sez.classList.toggle('dopo', s > 3); if (vis && !document.hidden && !FERMO.matches) raf = requestAnimationFrame(fr);
  }
  new IntersectionObserver(e => { const v = e[0].intersectionRatio > .35; if (v && !vis) { vis = true; prepara(); T0 = performance.now(); if (!raf) raf = requestAnimationFrame(fr) } else if (!e[0].isIntersecting) { vis = false; sez.classList.remove('dopo') } }, { threshold: [0, .36] }).observe(sez);
  document.addEventListener('visibilitychange', () => { if (vis && !raf) raf = requestAnimationFrame(fr) });
  addEventListener('resize', () => { if (vis) { prepara(); if (!raf) raf = requestAnimationFrame(fr) } });
}
