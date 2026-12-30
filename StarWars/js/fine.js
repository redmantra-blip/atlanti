/* Il finale: una galassia che si accende, una stella per ogni opera uscita dal 1977 */
{
  const cv = $('#tela-fine'), c = cv.getContext('2d'), sez = $('#fine'), DUR = 18, F = EVENTI.filter(d => d.g === 'F').sort((a, b) => a.y - b.y); let W, H, P = [], T0 = 0, raf = 0, vis = false;
  function prepara() {
    const b = sez.getBoundingClientRect(), q = Math.min(devicePixelRatio || 1, 2); W = b.width; H = b.height; cv.width = W * q; cv.height = H * q; c.setTransform(q, 0, 0, q, 0, 0); const st = W < 760, R = st ? W * .5 : Math.min(W * .3, H * .52), X = st ? W * .5 : W * .7, Y = st ? H * .78 : H * .5;
    P = F.map((d, i) => { const u = i / F.length, r = (.06 + Math.sqrt(u) * .94) * R, a = Math.log(r / R * 9 + 1) * 3.1 + (i % 2) * Math.PI + (caso(d.q) - .5) * .75; return { t: (d.y - 1977) / 50, a, r, X, Y, m: .9 + Math.sqrt(d.r) * .11, c: d.k === 'film' ? '#fff3cf' : d.k === 'episodio' || d.k.startsWith('serie') ? '#8fc3ff' : d.k === 'videogioco' ? '#7fd6b0' : '#e8a06a' } });
  }
  function fr(t) {
    raf = 0; const s = FERMO.matches ? 99 : (t - T0) / 1000, k = clamp(s / DUR, 0, 1), gira = FERMO.matches ? 0 : s * .035; let n = 0; c.clearRect(0, 0, W, H);
    for (const p of P) { if (p.t > k) break; n++; const f = clamp((k - p.t) * DUR / .9, 0, 1), a = p.a + gira, x = p.X + Math.cos(a) * p.r, y = p.Y + Math.sin(a) * p.r * .55; c.globalAlpha = .25 + .75 * f; c.fillStyle = f < .5 ? '#fff' : p.c; c.beginPath(); c.arc(x, y, p.m * (1 + (1 - f) * 3), 0, 6.283); c.fill() } c.globalAlpha = 1;
    const a = Math.min(2026, Math.floor(1977 + k * 50)); $('#fine-anno').textContent = a; $('#fine-n').textContent = nf(k >= 1 ? P.length : n); $('#fine-f').textContent = nf(F.filter(d => d.y <= (k >= 1 ? 2030 : a) && d.k === 'film').length); sez.classList.toggle('dopo', k >= 1); if (vis && !document.hidden && !FERMO.matches) raf = requestAnimationFrame(fr);
  }
  const parti = () => { prepara(); T0 = performance.now(); sez.classList.remove('dopo'); if (!raf) raf = requestAnimationFrame(fr) };
  new IntersectionObserver(e => { const v = e[0].intersectionRatio > .35; if (v && !vis) { vis = true; parti() } else if (!e[0].isIntersecting) vis = false }, { threshold: [0, .36] }).observe(sez); $('#rifai').addEventListener('click', parti); document.addEventListener('visibilitychange', () => { if (vis && !raf) raf = requestAnimationFrame(fr) }); addEventListener('resize', () => { if (vis) { prepara(); if (!raf) raf = requestAnimationFrame(fr) } });
}
