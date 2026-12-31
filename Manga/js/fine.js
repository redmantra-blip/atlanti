/* Il finale: le serie si accumulano anno dopo anno, un cerchio per ogni pubblico */
{
  const cv = $('#tela-fine'), c = cv.getContext('2d'), sez = $('#fine'), DUR = 17, ord = [...EVENTI].filter(d => d.g !== 'X').sort((a, b) => a.T - b.T), G = ['S', 'N', 'J', 'D', 'K'], tot = Object.fromEntries(G.map(g => [g, ord.filter(d => d.g === g).length])); let W, H, P = [], T0 = 0, raf = 0, vis = false;
  $('.gara').innerHTML = G.map(g => `<p style="--c:${GRUPPI[g].c}"><b data-n="${g}">0</b><span>${GRUPPI[g].n}</span></p>`).join('');
  function prepara() {
    const r = sez.getBoundingClientRect(), q = Math.min(devicePixelRatio || 1, 2), n = {}; W = r.width; H = r.height; cv.width = W * q; cv.height = H * q; c.setTransform(q, 0, 0, q, 0, 0); const st = W < 760, k = (st ? W * .25 : Math.min(W * .13, H * .27)) / Math.sqrt(Math.max(...Object.values(tot)));
    const o = st ? { S: [.28, .72], N: [.74, .7], J: [.3, .89], D: [.62, .87], K: [.84, .84] } : { S: [.6, .32], N: [.84, .36], J: [.62, .76], D: [.8, .8], K: [.93, .72] };
    P = ord.map(d => { const m = n[d.g] = (n[d.g] ?? -1) + 1, a = m * 2.39996, r = Math.sqrt(m + .5) * k; return { t: (d.T - 1945) / 82, x: o[d.g][0] * W + Math.cos(a) * r, y: o[d.g][1] * H + Math.sin(a) * r, c: GRUPPI[d.g].c, g: d.g, r: k * .8, x0: Math.random() * W } });
  }
  function fr(t) {
    raf = 0; const s = FERMO.matches ? 99 : (t - T0) / 1000, k = clamp(s / DUR, 0, 1), n = {}; c.clearRect(0, 0, W, H);
    for (const p of P) { if (p.t > k) break; n[p.g] = (n[p.g] || 0) + 1; const f = clamp((k - p.t) * DUR / .8, 0, 1), e = 1 - Math.pow(1 - f, 3), x = p.x0 + (p.x - p.x0) * e, su = W < 760 ? H * .55 : -10, y = su + (p.y - su) * e; c.fillStyle = f < .4 ? '#fff' : p.c; c.beginPath(); c.arc(x, y, p.r * (1 + (1 - e) * 2), 0, 6.283); c.fill() }
    $('#fine-anno').textContent = Math.min(2026, Math.floor(1945 + k * 82)); $$('[data-n]', sez).forEach(e => e.textContent = nf(n[e.dataset.n] || 0)); sez.classList.toggle('dopo', k >= 1); if (vis && !document.hidden && s < DUR + 1) raf = requestAnimationFrame(fr);
  }
  const parti = () => { prepara(); T0 = performance.now(); sez.classList.remove('dopo'); if (!raf) raf = requestAnimationFrame(fr) };
  new IntersectionObserver(e => { const v = e[0].intersectionRatio > .35; if (v && !vis) { vis = true; parti() } else if (!e[0].isIntersecting) vis = false }, { threshold: [0, .36] }).observe(sez); $('#rifai').addEventListener('click', parti); document.addEventListener('visibilitychange', () => { if (vis && !raf) raf = requestAnimationFrame(fr) }); addEventListener('resize', () => { if (vis) { prepara(); if (!raf) raf = requestAnimationFrame(fr) } });
  const picco = {}; EVENTI.forEach(d => picco[d.y] = (picco[d.y] || 0) + 1); const y = Object.entries(picco).sort((a, b) => b[1] - a[1])[0]; $('#picco').textContent = `L’anno più affollato è il ${y[0]}, con ${nf(y[1])} nuovi manga in questo atlante.`;
}
