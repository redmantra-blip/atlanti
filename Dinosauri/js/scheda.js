/* Scheda del singolo dinosauro */
const Scheda = $('#scheda'), corpoS = $('#s-corpo'); let attuale = null, provenienza = null;

function prosa(d) {
  const t = window.TESTI?.[d.n]; if (t) return t.split('\n').map(p => `<p>${esc(p)}</p>`).join('');
  const eta = d.a[0] === d.a[1] ? `circa ${nf(d.a[0])} milioni di anni fa` : `tra ${nf(d.a[0])} e ${nf(d.a[1])} milioni di anni fa`;
  const dove = d.cc.length ? ` I suoi fossili vengono da: ${d.cc.map(paese).join(', ')}.` : '', chi = d.au.replace(/,?\s*\d{4}.*/, '').trim();
  const form = d.f.length ? ` Gli strati che li contenevano appartengono a: ${d.f.join(', ')}.` : '';
  return `<p><i>${esc(d.n)}</i> è un ${SOTTO[d.k][1]} vissuto nel ${d.piano.p[1]}, ${eta}.${esc(dove)}${esc(form)}</p><p>${d.y ? `È stato descritto nel ${d.y}${chi ? ' da ' + esc(chi) : ''}.` : ''}${d.o ? ` Il Paleobiology Database ne registra ${d.o === 1 ? 'un solo ritrovamento' : nf(d.o) + ' ritrovamenti'}.` : ''}</p>`;
}

function confronto(d) {
  if (!d.l) return `<p class="ignoto">I resti noti non bastano per una stima affidabile, oppure le fonti non la riportano.</p>`;
  const L = d.l[1], [w, h, fl, p] = SAGOME[SOTTO[d.k][2]], alt = L * h / w, [uw, uh, , up] = SAGOME.uomo, U = 1.75, uL = U * uw / uh, gap = Math.max(.25, L * .05);
  const tot = L + gap + uL, VW = 1000, m = Math.min(VW * .94 / tot, 330 / Math.max(alt, U)), VH = Math.max(alt, U) * m + 46, base = VH - 30, x0 = (VW - tot * m) / 2, passo = [.1, .5, 1, 2, 5].find(s => s * m > 44) || 5;
  let tac = ''; for (let k = 0; k * passo <= L + .001; k++) tac += `<line x1="${x0 + k * passo * m}" x2="${x0 + k * passo * m}" y1="${base}" y2="${base + 6}"/>`;
  return `<svg class="confronto" viewBox="0 0 ${VW} ${VH.toFixed(0)}" role="img" aria-label="${esc(d.n)}, ${metri(d.l)}, accanto a una persona alta 1,75 metri">
    <g class="tacche"><line x1="0" x2="${VW}" y1="${base}" y2="${base}"/>${tac}</g>
    <g class="bestia"><svg x="${x0}" y="${base - alt * m}" width="${L * m}" height="${alt * m}" viewBox="0 0 ${w} ${h}"><path transform="${fl ? `translate(${w} 0) scale(-1 1) ` : ''}translate(0 ${h}) scale(.1 -.1)" d="${p}"/></svg></g>
    <svg class="uomo" x="${x0 + (L + gap) * m}" y="${base - U * m}" width="${uL * m}" height="${U * m}" viewBox="0 0 ${uw} ${uh}"><path transform="translate(0 ${uh}) scale(.1 -.1)" d="${up}"/></svg>
    <text x="${x0}" y="${base + 24}">una tacca = ${passo < 1 ? passo * 100 + ' cm' : passo + ' m'}</text></svg>`;
}

function striscia(d) {
  const X = m => (251.9 - m) / 185.9 * 100, w = Math.max(.8, X(d.a[1]) - X(d.a[0]));
  return `<div class="striscia" style="--x:${X(d.a[0])}%;--w:${w}%">${PERIODI.map(p => `<span style="left:${X(p[2])}%;width:${X(p[3]) - X(p[2])}%">${p[1]}</span>`).join('')}<i></i></div>`;
}

function mappaScheda(cv, d) {
  const P = []; for (let i = 0; i < d.p.length; i += 2) P.push([d.p[i], d.p[i + 1]]);
  const r = cv.getBoundingClientRect(), q = Math.min(devicePixelRatio || 1, 2), W = r.width, H = r.height, c = cv.getContext('2d'); cv.width = W * q; cv.height = H * q; if (!W) return;
  const s = Math.min(W / 350, H / 150), ox = W / 2 + 5 * s, oy = H / 2 + 12 * s, col = GRUPPI[d.g].c, T0 = performance.now();
  const fr = t => {
    if (attuale !== d) return; c.setTransform(q, 0, 0, q, 0, 0); c.clearRect(0, 0, W, H); c.beginPath(); for (const g of TERRE) { for (let i = 0; i < g.length; i += 2) c[i ? 'lineTo' : 'moveTo'](ox + g[i] * s, oy - g[i + 1] * s); c.closePath() } c.fillStyle = '#2b312e'; c.fill();
    const k = FERMO.matches ? 1 : clamp((t - T0 - 500) / 900, 0, 1), e = 1 - Math.pow(1 - k, 3);
    P.forEach(([a, b]) => { const x = ox + a * s, y = oy - b * s; if (k < 1) { c.strokeStyle = col; c.globalAlpha = 1 - k; c.lineWidth = 1.5; c.beginPath(); c.arc(x, y, 4 + e * 26, 0, 6.283); c.stroke(); c.globalAlpha = 1 } c.fillStyle = col; c.strokeStyle = '#ece6d9'; c.lineWidth = 1.2; c.beginPath(); c.arc(x, y, 4 * e, 0, 6.283); c.fill(); if (k > .3) c.stroke() });
    if (k < 1) requestAnimationFrame(fr);
  }; requestAnimationFrame(fr);
}

function vicini(d) {
  const f = new Set(d.f), coev = x => x !== d && x.a[0] > d.a[1] - .01 && x.a[1] < d.a[0] + .01;
  return GENERI.filter(x => coev(x) && x.f.some(y => f.has(y))).sort((a, b) => b.r - a.r).slice(0, 10);
}

function componi(d) {
  const g = GRUPPI[d.g], ord = GENERI, i = d.id, prima = ord[i - 1], dopo = ord[i + 1], v = vicini(d), altre = d.sp.slice(1);
  const righe = [
    ['Quando', `${fascia(d.a)} milioni di anni fa<small>${d.piano.p[1]}, ${d.piano.n}</small>`], ['Lunghezza', d.l && metri(d.l)], ['Peso stimato', d.m && peso(d.m)],
    ['Dieta', [...d.d].map(k => DIETE[k]).join(', ')], ['Dove', d.cc.map(paese).join(', ')], [d.f.length > 1 ? 'Formazioni' : 'Formazione', d.f.map(esc).join(', ')],
    ['Descritto da', esc(d.au)], ['Specie tipo', d.ts && `<i>${esc(d.ts)}</i>`], ['Altre specie', altre.length && `<i>${altre.map(s => esc(d.n[0] + '. ' + s)).join(', ')}</i>`], ['Ritrovamenti registrati', d.o && nf(d.o)],
  ].filter(r => r[1]);
  const wiki = d.wi ? `https://it.wikipedia.org/wiki/${encodeURIComponent(d.wi)}` : `https://en.wikipedia.org/wiki/${encodeURIComponent(d.w || d.n)}`;
  corpoS.style.setProperty('--c', g.c);
  corpoS.innerHTML = `<div class="s-barra"><button data-vai="${prima ? esc(prima.n) : ''}" ${prima ? '' : 'disabled'} aria-label="Precedente nel tempo${prima ? ': ' + esc(prima.n) : ''}"><span aria-hidden="true">←</span> <em>${prima ? esc(prima.n) : ''}</em></button><button data-vai="${dopo ? esc(dopo.n) : ''}" ${dopo ? '' : 'disabled'} aria-label="Successivo nel tempo${dopo ? ': ' + esc(dopo.n) : ''}"><em>${dopo ? esc(dopo.n) : ''}</em> <span aria-hidden="true">→</span></button><button class="chiudi" data-chiudi aria-label="Chiudi la scheda">Chiudi</button></div>
  <article><header class="s-testa"><h2 id="s-nome" tabindex="-1" style="${corpoNome(d)}">${esc(d.n)}</h2>${d.e ? `<p class="s-senso">${esc(d.e)}</p>` : ''}<p class="s-gruppo"><i></i>${g.n}, ${SOTTO[d.k][0].toLowerCase()}</p>${d.q ? `<p class="s-nota">${esc(d.q)}</p>` : ''}</header>
  <figure class="s-foto">${d.i ? `<img src="${foto(d, 960)}" alt="${esc(d.n)}: ricostruzione o fossile">` : sagoma(SOTTO[d.k][2])}<figcaption>${d.i ? `${esc(d.i[3] || 'Autore non indicato')}, <a href="https://commons.wikimedia.org/wiki/File:${esc(d.i[5])}" target="_blank" rel="noopener">${esc(d.i[4])}</a>` : 'Nessuna immagine libera: sagoma del gruppo'}</figcaption></figure>
  <div class="s-testo">${prosa(d)}<p class="s-fonte"><a href="${wiki}" target="_blank" rel="noopener">${d.wi ? 'Leggi la voce completa su Wikipedia' : 'Voce completa su Wikipedia, in inglese'}</a></p></div>
  <dl class="s-dati">${righe.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl>
  <section class="s-largo"><h3>Accanto a te</h3>${confronto(d)}</section>
  <section class="s-largo"><h3>Nel Mesozoico</h3>${striscia(d)}</section>
  ${d.p.length ? `<section class="s-mezzo"><h3>Dove è stato trovato</h3><canvas class="s-mappa" role="img" aria-label="Mappa dei ritrovamenti: ${esc(d.cc.map(paese).join(', '))}"></canvas></section>` : ''}
  <section class="s-mezzo"><h3>La sua linea evolutiva</h3><ol class="linea">${d.c.map((c, j) => `<li style="--j:${j}"><button data-clade="${esc(c)}">${esc(c)} <span>${GENERI.filter(x => x.c.includes(c)).length}</span></button></li>`).join('')}<li style="--j:${d.c.length}"><i>${esc(d.n)}</i></li></ol></section>
  ${v.length ? `<section class="s-largo"><h3>Vicini di casa</h3><p>Stessi strati, stessa epoca.</p><ul class="vicini">${v.map(x => `<li><button data-vai="${esc(x.n)}" style="--c:${GRUPPI[x.g].c}">${sagoma(SOTTO[x.k][2])}<em>${esc(x.n)}</em></button></li>`).join('')}</ul></section>` : ''}
  </article>`;
}

function apriScheda(d, lastra, storia = true) {
  if (!d) return; const gia = Scheda.open; if (!gia) provenienza = document.activeElement;
  const fai = () => { attuale = d; componi(d); if (!Scheda.open) Scheda.showModal(); Scheda.scrollTop = 0; document.documentElement.classList.add('fermo'); $('#s-nome').focus({ preventScroll: true }) };
  const dopo = () => { const cv = $('.s-mappa', corpoS); if (cv) mappaScheda(cv, d) };
  if (lastra && document.startViewTransition && !FERMO.matches) {
    lastra.style.viewTransitionName = 'lastra'; const vt = document.startViewTransition(() => { lastra.style.viewTransitionName = ''; fai(); $('.s-foto').style.viewTransitionName = 'lastra' });
    vt.ready.catch(() => {}); vt.finished.catch(() => {}).then(() => { const f = $('.s-foto'); if (f) f.style.viewTransitionName = '' }); vt.updateCallbackDone.then(dopo);
  } else { fai(); dopo() }
  if (storia) history[gia ? 'replaceState' : 'pushState']({ s: 1 }, '', '#' + encodeURIComponent(d.n)); document.title = `${d.n} · Tutti i dinosauri`;
}
function chiudiScheda(storia = true) {
  if (!Scheda.open) return; Scheda.classList.add('esce');
  setTimeout(() => { Scheda.classList.remove('esce'); Scheda.close(); attuale = null; corpoS.innerHTML = ''; document.documentElement.classList.remove('fermo'); document.title = 'Tutti i dinosauri, uno per uno | Punto per punto'; provenienza?.focus?.({ preventScroll: true }) }, FERMO.matches ? 0 : 180);
  if (storia) history.replaceState(null, '', location.pathname + location.search);
}
Scheda.addEventListener('cancel', e => { e.preventDefault(); chiudiScheda() });
Scheda.addEventListener('click', e => {
  if (e.target === Scheda || e.target.closest('[data-chiudi]')) return chiudiScheda();
  const v = e.target.closest('[data-vai]'); if (v?.dataset.vai) return apriScheda(PER_NOME.get(v.dataset.vai));
  const c = e.target.closest('[data-clade]'); if (c) { Stato.gruppi.clear(); Stato.cambia({ clade: c.dataset.clade, periodo: '', dieta: '', continente: '' }); chiudiScheda(); setTimeout(() => $('#filtri').scrollIntoView({ behavior: 'auto' }), 200) }
});
Scheda.addEventListener('keydown', e => { if (!attuale) return; const n = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (n && GENERI[attuale.id + n]) { e.preventDefault(); apriScheda(GENERI[attuale.id + n]) } });
Scheda.addEventListener('error', e => { const d = attuale; if (e.target.tagName === 'IMG' && d) e.target.outerHTML = sagoma(SOTTO[d.k][2]) }, true);
const daIndirizzo = () => { let n = ''; try { n = decodeURIComponent(location.hash.slice(1)) } catch { } const d = PER_NOME.get(n); if (d) apriScheda(d, null, false); else if (Scheda.open) chiudiScheda(false) };
addEventListener('popstate', daIndirizzo);
addEventListener('load', daIndirizzo); // i testi sono già caricati
