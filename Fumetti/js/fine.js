/* Il finale: novant'anni di personaggi che si accumulano, una casa editrice contro l'altra */
{
  const cv = $('#tela-fine'), c = cv.getContext('2d'), sez = $('#fine'), DUR = 17, ord = [...EVENTI].sort((a, b) => a.T - b.T); let W, H, P = [], T0 = 0, raf = 0, vis = false;
  function prepara() {
    const r = sez.getBoundingClientRect(), q = Math.min(devicePixelRatio || 1, 2); W = r.width; H = r.height; cv.width = W * q; cv.height = H * q; c.setTransform(q, 0, 0, q, 0, 0); const st = W < 760, nM = ord.filter(d => d.g === 'M').length, R = st ? W * .23 : Math.min(W * .15, H * .3), k = R / Math.sqrt(nM), n = { M: 0, D: 0 };
    const o = st ? { M: [W * .27, H * .76], D: [W * .73, H * .76] } : { M: [W * .62, H * .42], D: [W * .86, H * .62] };
    P = ord.map(d => { const m = n[d.g]++, a = m * 2.39996, r = Math.sqrt(m + .5) * k; return { t: (d.T - 1935) / (2027 - 1935), x: o[d.g][0] + Math.cos(a) * r, y: o[d.g][1] + Math.sin(a) * r, c: GRUPPI[d.g].c, g: d.g, r: k * .8, x0: Math.random() * W } });
  }
  function fr(t) {
    raf = 0; const s = FERMO.matches ? 99 : (t - T0) / 1000, k = clamp(s / DUR, 0, 1), n = { M: 0, D: 0 }; c.clearRect(0, 0, W, H);
    for (const p of P) { if (p.t > k) break; n[p.g]++; const f = clamp((k - p.t) * DUR / .8, 0, 1), e = 1 - Math.pow(1 - f, 3), x = p.x0 + (p.x - p.x0) * e, su = W < 760 ? H * .52 : -10, y = su + (p.y - su) * e; c.fillStyle = f < .4 ? '#fff' : p.c; const r = p.r * (1 + (1 - e) * 2); c.beginPath(); c.arc(x, y, r, 0, 6.283); c.fill() }
    $('#fine-anno').textContent = Math.min(2026, Math.floor(1935 + k * 92)); $('#fine-m').textContent = nf(n.M); $('#fine-d').textContent = nf(n.D); sez.classList.toggle('dopo', k >= 1); if (vis && !document.hidden && s < DUR + 1) raf = requestAnimationFrame(fr);
  }
  const parti = () => { prepara(); T0 = performance.now(); sez.classList.remove('dopo'); if (!raf) raf = requestAnimationFrame(fr) };
  new IntersectionObserver(e => { const v = e[0].intersectionRatio > .35; if (v && !vis) { vis = true; parti() } else if (!e[0].isIntersecting) vis = false }, { threshold: [0, .36] }).observe(sez); $('#rifai').addEventListener('click', parti); document.addEventListener('visibilitychange', () => { if (vis && !raf) raf = requestAnimationFrame(fr) }); addEventListener('resize', () => { if (vis) { prepara(); if (!raf) raf = requestAnimationFrame(fr) } });
  const picco = {}; EVENTI.forEach(d => picco[d.y] = (picco[d.y] || 0) + 1); const y = Object.entries(picco).sort((a, b) => b[1] - a[1])[0]; $('#picco').textContent = `L’anno più affollato è il ${y[0]}, con ${nf(y[1])} esordi in questo atlante.`;
}
