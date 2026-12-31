/* La lente, comune a tutti gli atlanti: ingrandendo, ogni punto diventa la sua immagine con nome e dati.
   Sul telefono un tocco mostra l'anteprima, due tocchi ingrandiscono. */
const Lente = (() => {
  const SOGLIA = 44, FERMA = matchMedia('(prefers-reduced-motion: reduce)'), memoria = new Map(), palco = document.querySelector('#palco'), lume = document.querySelector('#lume'), tela = document.querySelector('#tela');
  const fra = (v, a, b) => Math.max(a, Math.min(b, v)), massimo = () => innerWidth < 760 ? 165 : 185;
  let avvisa = () => {}, apri = () => {}, grande = null, ult = 0, ux = 0, uy = 0;

  /* fai() dà l'indirizzo di una foto oppure un disegno svg */
  function immagine(k, fai) {
    let o = memoria.get(k); if (o) { memoria.delete(k); memoria.set(k, o); return o.ok ? o : null }
    const s = fai(); o = { ok: false, im: new Image(), piena: true, nata: 0 }; memoria.set(k, o); if (memoria.size > 320) memoria.delete(memoria.keys().next().value);
    const svg = s.startsWith('<svg'); o.im.onload = () => {
      // i disegni diventano subito un'immagine: ridisegnarli a ogni fotogramma blocca la pagina
      if (svg) { const c = document.createElement('canvas'); c.width = o.piena ? 320 : 180; c.height = o.piena ? 240 : 180; c.getContext('2d').drawImage(o.im, 0, 0, c.width, c.height); o.im = c }
      o.q = (o.im.naturalWidth || o.im.width) / (o.im.naturalHeight || o.im.height) || 1; o.ok = true; o.nata = performance.now(); avvisa() };
    if (svg) { o.piena = /class="(ritratto|tavola)/.test(s); o.im.src = 'data:image/svg+xml,' + encodeURIComponent(s.replace('<svg', `<svg xmlns="http://www.w3.org/2000/svg" ${o.piena ? 'width="480" height="360"' : 'fill="#12100d" width="300" height="300"'}`)) } else o.im.src = s;
    return null;
  }
  function righe(cx, t, w, max) {
    const o = []; let r = ''; const taglia = s => { if (cx.measureText(s).width <= w) return s; while (s.length > 1 && cx.measureText(s + '…').width > w) s = s.slice(0, -1); return s.trimEnd() + '…' };
    const p = t.split(' '); for (let i = 0; i < p.length; i++) { const n = r ? r + ' ' + p[i] : p[i]; if (cx.measureText(n).width <= w || !r) r = n; else if (o.length === max - 1) { r = r + ' ' + p.slice(i).join(' '); break } else { o.push(r); r = p[i] } }
    o.push(r); return o.map(taglia);
  }
  /* l: [indice, x, y, luce] dei punti in vista; s: quanto spazio ha ognuno. Restituisce true se qualche immagine sta ancora comparendo */
  function disegna(cx, l, s, dati) {
    const t = fra((s - SOGLIA) / 40, 0, 1), r = s * (.43 - .13 * t), su = s * .17 * t, f = fra(s / 10.5, 11, 14.5), ora = performance.now(), occ = []; let moto = false; cx.save(); cx.textAlign = 'center'; cx.textBaseline = 'alphabetic';
    for (const [i, x, y0, luce] of l) {
      const y = y0 - su, d = dati(i), o = luce > .5 ? immagine(d.k, d.fig) : null; cx.globalAlpha = luce; cx.fillStyle = d.c; cx.beginPath(); cx.arc(x, y, r, 0, 6.2832); cx.fill();
      if (o) { const a = FERMA.matches ? 1 : fra((ora - o.nata) / 260, 0, 1); if (a < 1) moto = true; cx.save(); cx.globalAlpha = luce * a; cx.beginPath(); cx.arc(x, y, r - Math.max(1.5, r * .06), 0, 6.2832); cx.clip(); const q = o.q, k = o.piena ? 2 * r : 1.25 * r, w = o.piena ? Math.max(k, k * q) : k, h = o.piena ? w / q : k; cx.drawImage(o.im, x - w / 2, o.piena ? y - r - (h - 2 * r) * .3 : y - h / 2, w, h); cx.restore() }
      if (s < 62 || luce < .5) continue; cx.globalAlpha = luce * fra((s - 62) / 16, 0, 1); cx.font = `620 ${f}px Archivo, sans-serif`; const n = righe(cx, d.n, s * .95, 2); let b = y + r + f + 3; const alto = b - f, w = Math.max(...n.map(v => cx.measureText(v).width)) / 2;
      if (occ.some(q => Math.abs(q[0] - x) < q[1] + w + 2 && alto < q[3] && b + (n.length - 1) * f * 1.12 > q[2])) continue; cx.fillStyle = '#ece6d9'; for (const v of n) { cx.fillText(v, x, b); b += f * 1.14 }
      cx.font = `430 ${f * .88}px Archivo, sans-serif`; cx.fillStyle = 'rgba(236,230,217,.72)'; for (const v of d.sotto) { if (!v || b > y0 + s * .52) continue; cx.fillText(righe(cx, v, s * .95, 1)[0], x, b); b += f } occ.push([x, w, alto, b - f]);
    }
    cx.restore(); return moto;
  }
  function dolce(f, fai) { if (FERMA.matches) return fai(f); const t0 = performance.now(); let fatto = 1; const passo = t => { const q = fra((t - t0) / 340, 0, 1), v = Math.pow(f, 1 - Math.pow(1 - q, 3)); fai(v / fatto); fatto = v; if (q < 1) requestAnimationFrame(passo) }; requestAnimationFrame(passo) }
  /* da chiamare a ogni quadro: quando si è dentro, il dito sposta l'atlante invece della pagina */
  function stato(z) { const g = z > 1.01; if (g === grande) return; grande = g; palco.classList.toggle('ingrandito', g); tela.style.touchAction = g ? 'none' : 'pan-y' }
  tela.addEventListener('touchstart', e => { if (e.touches.length > 1) e.preventDefault() }, { passive: false }); tela.addEventListener('touchmove', e => { if (e.cancelable && (e.touches.length > 1 || grande)) e.preventDefault() }, { passive: false });
  // arrivati in fondo all'atlante, il resto del gesto torna alla pagina
  const resto = dy => { if (Math.abs(dy) > .5) scrollBy({ top: -dy, behavior: 'instant' }) };

  const via = () => { lume.classList.remove('tocco'); lume.setAttribute('aria-hidden', 'true') };
  /* un tocco: anteprima; con i punti già grandi: la scheda; due tocchi: ingrandisce lì */
  function tocco(e, a) {
    const x = e.offsetX, y = e.offsetY, t = performance.now(), due = t - ult < 330 && Math.hypot(x - ux, y - uy) < 36; ult = t; ux = x; uy = y;
    if (due && a.dentro) { ult = 0; a.mostra(-1); via(); dolce(3, k => a.ingrandisci(k, x, y)); return }
    const i = a.vicino(x, y, a.s >= SOGLIA ? a.s * .6 : 26); if (i < 0) { a.mostra(-1); via(); return } if (a.s >= SOGLIA) { a.mostra(-1); via(); a.apri(i); return }
    a.mostra(i, x, y); lume.classList.add('tocco'); lume.removeAttribute('aria-hidden'); if (!lume.querySelector('button')) lume.insertAdjacentHTML('beforeend', '<button type="button">Apri la scheda</button>'); apri = () => { a.mostra(-1); via(); a.apri(i) };
  }
  lume.addEventListener('click', () => { if (lume.classList.contains('tocco')) apri() });
  const entra = () => document.querySelector('#palco .ancora').scrollIntoView();
  const c = document.querySelector('#cerca'); if (c && innerWidth < 760) c.placeholder = 'Cerca';
  return { SOGLIA, massimo, disegna, dolce, stato, resto, tocco, entra, via, collega: f => avvisa = f };
})();
