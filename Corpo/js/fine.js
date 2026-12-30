/* Il finale: che cosa ha fatto il corpo da quando la pagina è aperta. L'onda parte dal cuore e corre nei vasi */
{
  const cv = $('#tela-fine'), c = cv.getContext('2d'), sez = $('#fine'), T0 = performance.now(), P = [], C0 = PER_Q.get('cuore').p; let W, H, vis = false, raf = 0;
  for (let i = 0; i < NP; i++) if (EVENTI[PD[i]].g === 'C') P.push([PX[i], PZ[i], Math.hypot(PX[i] - C0[0], PZ[i] - C0[2])]); const FIN = 1300, ALTRI = []; for (let i = 0; i < NP; i += 5) if (EVENTI[PD[i]].g !== 'C' && PD[i] !== PELLE) ALTRI.push([PX[i], PZ[i]]);
  // valori tipici di un adulto a riposo
  const CONTI = [['battiti del cuore', 70 / 60, 0], ['respiri', 15 / 60, 0], ['litri di sangue pompati', 5 / 60, 1], ['globuli rossi nuovi', 2.4e6, 0], ['cellule rinnovate', 3.8e6, 0], ['volte che hai chiuso gli occhi', 15 / 60, 0]];
  $('#conti').innerHTML = CONTI.map(([n]) => `<li><b>0</b><span>${n}</span></li>`).join(''); const B = $$('#conti b');
  const prepara = () => { const r = sez.getBoundingClientRect(), q = Math.min(devicePixelRatio || 1, 2); W = r.width; H = r.height; cv.width = W * q; cv.height = H * q; c.setTransform(q, 0, 0, q, 0, 0) };
  function fr(t) {
    raf = 0; c.clearRect(0, 0, W, H); const st = W < 760, s = H * (st ? .46 : .9) / 1730, ox = st ? W / 2 : W * .75, oy = st ? H * .74 + 790 * s : H / 2 + 790 * s, sec = (t - T0) / 1000, k = FERMO.matches ? .4 : sec * 70 / 60 % 1;
    c.fillStyle = 'rgba(236,230,217,.13)'; for (const [x, z] of ALTRI) c.fillRect(ox + x * s, oy - z * s, 1.1, 1.1);
    for (const giro of [0, 1]) { c.fillStyle = giro ? '#ff6a4d' : '#7e3527'; for (const [x, z, d] of P) { const f = k * FIN * 1.15 - d, on = f > 0 && f < 210; if (on !== !!giro) continue; const r = on ? 1.3 + 1.2 * (1 - f / 210) : 1; c.fillRect(ox + x * s - r / 2, oy - z * s - r / 2, r, r) } }
    CONTI.forEach(([, v, d], i) => { const x = v * sec; B[i].textContent = nf(d ? x : Math.floor(x), d) }); if (vis && !document.hidden) FERMO.matches ? setTimeout(() => raf ||= requestAnimationFrame(fr), 1000) : raf = requestAnimationFrame(fr);
  }
  const via2 = () => { if (vis && !raf) raf = requestAnimationFrame(fr) };
  new IntersectionObserver(e => { vis = e[0].isIntersecting; if (vis) { prepara(); via2() } }).observe(sez); document.addEventListener('visibilitychange', via2); addEventListener('resize', () => { if (vis) prepara() });
}
