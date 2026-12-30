/* Il finale: quaranta secoli in otto secondi, a velocità costante */
{
  const cv = $('#tela-fine'), c = cv.getContext('2d'), sez = $('#fine'), cont = $('#fine-anno'), num = $('#fine-num'); let W, H, P = [], T0 = 0, raf = 0, vis = false; const DUR = 8, FINO = OGGI + 1;
  const ord = EVENTI.map(d => d.T).sort((a, b) => a - b), meta = ord[ord.length >> 1];
  $('#meta').textContent = Math.floor(meta); $('#fine-ist').textContent = nf(DUR * (OGGI - meta) / (FINO + 2000), 1);
  const X = y => (y + 2000) / (FINO + 2000);
  function prepara() {
    const r = sez.getBoundingClientRect(), q = Math.min(devicePixelRatio || 1, 2); W = r.width; H = r.height; cv.width = W * q; cv.height = H * q; c.setTransform(q, 0, 0, q, 0, 0);
    const passo = W < 760 ? 3.2 : 4.4, l = 16, w = W - 32, basso = H - 74, alto = H * .8, col = {};
    P = EVENTI.map(d => { const x = X(d.T), k = Math.floor(x * w / passo), n = col[k] = (col[k] ?? -1) + 1; return { x, px: l + (k + .5) * passo, n, k, c: GRUPPI[d.g].c, r: passo * .43 } });
    // le colonne troppo alte si comprimono: la forma resta, l'altezza è in scala di radice
    const mass = Math.max(...Object.values(col)) + 1; P.forEach(p => { const tot = col[p.k] + 1, h = alto * Math.sqrt(tot / mass); p.y = basso - Math.min((p.n + .5) * passo, (p.n + .5) / tot * h) });
  }
  function fr(t) {
    raf = 0; const s = FERMO.matches ? 99 : (t - T0) / 1000 - .6, k = clamp(s / DUR, 0, 1), y = -2000 + k * (FINO + 2000); c.clearRect(0, 0, W, H); let n = 0;
    c.strokeStyle = 'rgba(236,230,217,.25)'; c.lineWidth = 1; c.beginPath(); c.moveTo(16, H - 72); c.lineTo(W - 16, H - 72); c.stroke();
    c.font = '450 12px Archivo, sans-serif'; c.fillStyle = 'rgba(236,230,217,.66)'; c.textAlign = 'center';
    for (const a of W < 760 ? [-1500, -500, 500, 1500] : [-1500, -1000, -500, 1, 500, 1000, 1500]) c.fillText(a < 0 ? -a + ' a.C.' : a === 1 ? '1 d.C.' : a, 16 + X(a) * (W - 32), H - 50);
    c.textAlign = 'left'; c.fillText('2000 a.C.', 16, H - 50); c.textAlign = 'right'; c.fillText('oggi', W - 16, H - 50);
    for (const p of P) { if (p.x > k) continue; n++; const e = clamp((s - p.x * DUR) / .5, 0, 1), f = 1 - Math.pow(1 - e, 3); c.globalAlpha = .35 + .55 * f; c.fillStyle = e < .35 ? '#ffffff' : p.c; c.beginPath(); c.arc(p.px, p.y - (1 - f) * 40, p.r * (1 + (1 - f) * 1.6), 0, 6.283); c.fill() }
    c.globalAlpha = 1; if (k < 1) { const x = 16 + k * (W - 32), g = c.createLinearGradient(x - 90, 0, x, 0); g.addColorStop(0, 'rgba(236,230,217,0)'); g.addColorStop(1, 'rgba(236,230,217,.13)'); c.fillStyle = g; c.fillRect(x - 90, 0, 90, H - 72); c.fillStyle = 'rgba(236,230,217,.8)'; c.fillRect(x, H * .1, 1, H * .9 - 72) }
    const a = Math.floor(Math.min(y, OGGI)) || 1; cont.textContent = a < 0 ? `${-a} a.C.` : a; num.textContent = nf(n); sez.classList.toggle('dopo', k >= 1);
    if (vis && !document.hidden && !FERMO.matches && s < DUR + 1) raf = requestAnimationFrame(fr);
  }
  const parti = () => { prepara(); T0 = performance.now(); sez.classList.remove('dopo'); if (!raf) raf = requestAnimationFrame(fr) };
  new IntersectionObserver(e => { const v = e[0].intersectionRatio > .35; if (v && !vis) { vis = true; parti() } else if (!e[0].isIntersecting) { vis = false; sez.classList.remove('dopo') } }, { threshold: [0, .36] }).observe(sez);
  $('#rifai').addEventListener('click', parti);
  document.addEventListener('visibilitychange', () => { if (vis && !raf) raf = requestAnimationFrame(fr) });
  addEventListener('resize', () => { if (vis) { prepara(); if (!raf) raf = requestAnimationFrame(fr) } });
}
