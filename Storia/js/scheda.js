/* Scheda del singolo evento */
const Scheda = $('#scheda'), corpoS = $('#s-corpo'); let attuale = null, provenienza = null;

const FONTI = {
  hced: ['Historical Conflict Event Dataset, Harvard Dataverse', () => 'https://doi.org/10.7910/DVN/6ZFC0V'],
  'noaa-t': ['Catalogo dei terremoti del NOAA', u => 'https://www.ngdc.noaa.gov/hazel/view/hazards/earthquake/event-more-info/' + u],
  'noaa-e': ['Catalogo delle eruzioni del NOAA', u => 'https://www.ngdc.noaa.gov/hazel/view/hazards/volcano/event-more-info/' + u],
  'noaa-m': ['Catalogo degli tsunami del NOAA', u => 'https://www.ngdc.noaa.gov/hazel/view/hazards/tsunami/event-more-info/' + u],
  gvp: ['Global Volcanism Program, Smithsonian', u => 'https://volcano.si.edu/volcano.cfm?vn=' + u],
  nobel: ['Sito ufficiale dei premi Nobel', u => `https://www.nobelprize.org/prizes/${u}/summary/`],
  lanci: ['Space Launch Now', u => 'https://spacelaunchnow.me/launch/' + u],
};
function prosa(d) {
  if (d.fo) { const [n, f] = FONTI[d.fo]; return `<p>${esc(window.TESTI?.[d.q] || `${tipo(d)}, ${quando(d)}.`)}</p><p class="s-fonte">Fonte: <a href="${f(d.u)}" target="_blank" rel="noopener">${n}</a></p>` }
  const t = window.TESTI?.[d.w], u = `https://it.wikipedia.org/wiki/${encodeURIComponent(d.w.replace(/ /g, '_'))}`;
  const corpo = t ? t.split('\n').map(p => `<p>${esc(p)}</p>`).join('') : `<p>${esc(tipo(d))}, ${quando(d)}${d.cc && !d.ap ? `, ${esc(paese(d.cc))}` : ''}.</p>`;
  return `${d.cur && piatto(d.w) !== piatto(d.n) ? `<h3>${esc(d.w)}</h3>` : ''}${corpo}<p class="s-fonte"><a href="${u}" target="_blank" rel="noopener">Leggi la voce completa su Wikipedia</a></p>`;
}

/* Per approfondire: prima le pagine dedicate proprio a questo evento, poi le ricerche già pronte */
const ENCI = [['t', 'Treccani', 'https://www.treccani.it/enciclopedia/$1'], ['ds', 'Treccani, Dizionario di Storia', 'https://www.treccani.it/enciclopedia/$1_(Dizionario-di-Storia)'], ['ei', 'Enciclopedia Italiana', 'https://www.treccani.it/enciclopedia/$1_(Enciclopedia-Italiana)'], ['dg', 'Sapere.it, De Agostini', 'https://www.sapere.it/enciclopedia/$1.html'], ['b', 'Britannica (inglese)', 'https://www.britannica.com/$1'], ['w', 'World History Encyclopedia (inglese)', 'https://www.worldhistory.org/$1/'], ['eun', 'Universalis (francese)', 'https://www.universalis.fr/encyclopedie/$1/'], ['la', 'Larousse (francese)', 'https://www.larousse.fr/encyclopedie/$1'], ['br', 'Brockhaus (tedesco)', 'https://brockhaus.de/ecs/enzy/article/$1'], ['un', 'UNESCO, Patrimonio mondiale', 'https://whc.unesco.org/en/list/$1'], ['na', 'Archivi nazionali degli Stati Uniti', 'https://catalog.archives.gov/id/$1'], ['eu', 'Europeana', 'https://data.europeana.eu/$1'], ['bbc', 'BBC News', 'https://www.bbc.com/news/topics/$1'], ['gu', 'The Guardian', 'https://www.theguardian.com/$1']];
const CERCHE = [['YouTube', q => 'https://www.youtube.com/results?search_query=' + q('documentario ')], ['RaiPlay', q => 'https://www.raiplay.it/ricerca.html?q=' + q()], ['Rai Cultura', q => 'https://www.raicultura.it/ricerca.html?q=' + q()], ['Arte', q => 'https://www.arte.tv/it/search/?q=' + q()], ['Archivio Luce', q => 'https://patrimonio.archivioluce.com/luce-web/search/result.html?query=' + q(), 1895], ['Internet Archive', q => 'https://archive.org/search?query=' + q()], ['Treccani', q => `https://www.treccani.it/enciclopedia/ricerca/${q()}/`], ['Europeana', q => 'https://www.europeana.eu/it/search?query=' + q()], ['Google Libri', q => 'https://www.google.com/search?tbm=bks&q=' + q()]];
function approfondisci(d) {
  const l = window.LINK?.[base(d)] || {}, nome = (d.fo === 'nobel' ? d.n.replace(/^Nobel per (.*?) \d+: /, 'Nobel ') : d.fo ? d.n.replace(/[:,]/g, '') : d.w.replace(/\s*\(.*?\)/g, '')), q = (p = '') => encodeURIComponent(p + nome);
  const via = (u, t, s = '') => `<li><a href="${esc(u)}" target="_blank" rel="noopener"><b>${esc(t)}</b>${s ? `<span>${esc(s)}</span>` : ''}</a></li>`;
  const v = l.v || [], e = ENCI.filter(x => l[x[0]]).map(([k, n, u]) => via(u.replace('$1', () => encodeURI(l[k]).replace(/\?/g, '%3F')), n)).join('');
  return `<section class="s-largo s-oltre"><h3>Per approfondire</h3>
  ${v.length ? `<div><h4>Da guardare e ascoltare</h4><ul class="media">${v.map(x => via(x[2], x[1], (x[0] === 'a' ? 'Podcast, ' : 'Video, ') + x[3])).join('')}</ul></div>` : ''}
  ${e ? `<div><h4>Enciclopedie e archivi</h4><ul>${e}</ul></div>` : ''}
  <div><h4>Cerca «${esc(nome)}» su</h4><ul class="cerche">${CERCHE.filter(c => !c[2] || d.y >= c[2]).map(c => via(c[1](q), c[0])).join('')}</ul></div></section>`;
}

/* Vite umane di 80 anni messe in fila, da allora a oggi */
function vite(d) {
  const da = Math.max(0, OGGI - (d.y < 0 ? d.y + 1 : d.y)), n = da / 80, k = Math.floor(n), r = n - k;
  const uomo = (f, i) => `<svg viewBox="150 10 212 492" style="--j:${i}" aria-hidden="true"><path class="ombra" d="${ICONE.person}"/><path d="${ICONE.person}" style="clip-path:inset(${(1 - f) * 100}% 0 0 0)"/></svg>`;
  const testo = da < 1 ? 'È successo quest’anno.' : da < 80 ? `Sono passati ${da === 1 ? 'un anno' : da + ' anni'}: molti di quelli che c’erano possono ancora raccontarlo.` : `Sono passati circa ${nf(da)} anni: ${nf(n, 1)} vite di ottant’anni messe in fila.`;
  return `<p>${testo}</p><div class="vite" role="img" aria-label="${esc(testo)}">${Array.from({ length: k }, (_, i) => uomo(1, i)).join('')}${r > .04 ? uomo(r, k) : ''}</div>`;
}

function durata(d) {
  if (d.L < 2) return '';
  const RIF = [[30.4, 'un mese'], [365.25, 'un anno'], [365.25 * 10, 'dieci anni'], [365.25 * 80, 'una vita di 80 anni'], [365.25 * 500, 'cinque secoli'], [365.25 * 2000, 'duemila anni']];
  const [g, nome] = RIF.find(r => r[0] >= d.L * .9) || RIF.at(-1), M = Math.max(g, d.L), prima = RIF[RIF.findIndex(r => r[1] === nome) - 1];
  const barra = (v, t, c) => `<div class="barra ${c}"><i style="width:${Math.max(.6, v / M * 100)}%"></i><span>${t}</span></div>`;
  return `<section class="s-largo"><h3>Quanto è durato</h3>${barra(d.L, `<b>${giorni(d.L)}</b>`, 'sua')}${prima ? barra(prima[0], prima[1], '') : ''}${barra(g, nome, '')}</section>`;
}

function striscia(d) {
  const X = y => (y + 2000) / (OGGI + 2000) * 100, a = X(d.T), b = d.f ? X(continuo(...d.f)) : a;
  return `<div class="striscia" style="--x:${a}%;--w:${Math.max(0, b - a)}%">${EPOCHE.map(p => `<span style="left:${X(p[2])}%;width:${X(p[3]) - X(p[2])}%">${{ E: 'Moderna', C: 'Oggi' }[p[0]] || p[1]}</span>`).join('')}<i></i></div>`;
}

function mappaScheda(cv, d) {
  const r = cv.getBoundingClientRect(), q = Math.min(devicePixelRatio || 1, 2), W = r.width, H = r.height, c = cv.getContext('2d'); cv.width = W * q; cv.height = H * q; if (!W) return;
  const s = Math.min(W / 350, H / 150), ox = W / 2 + 5 * s, oy = H / 2 + 12 * s, col = GRUPPI[d.g].c, T0 = performance.now(), x = ox + d.p[0] * s, y = oy - d.p[1] * s;
  const fr = t => {
    if (attuale !== d) return; c.setTransform(q, 0, 0, q, 0, 0); c.clearRect(0, 0, W, H); c.beginPath(); for (const g of TERRE) { for (let i = 0; i < g.length; i += 2) c[i ? 'lineTo' : 'moveTo'](ox + g[i] * s, oy - g[i + 1] * s); c.closePath() } c.fillStyle = '#2b312e'; c.fill();
    const k = FERMO.matches ? 1 : clamp((t - T0 - 500) / 900, 0, 1), e = 1 - Math.pow(1 - k, 3);
    if (k < 1) { c.strokeStyle = col; c.globalAlpha = 1 - k; c.lineWidth = 1.5; c.beginPath(); c.arc(x, y, 4 + e * 26, 0, 6.283); c.stroke(); c.globalAlpha = 1 }
    c.fillStyle = col; c.strokeStyle = '#ece6d9'; c.lineWidth = 1.2; c.beginPath(); c.arc(x, y, 5 * e, 0, 6.283); if (!d.ap) c.fill(); if (k > .3) c.stroke();
    if (k < 1) requestAnimationFrame(fr);
  }; requestAnimationFrame(fr);
}

/* Cosa succedeva altrove: vicini nel tempo, preferendo altri continenti e i fatti più noti */
function intanto(d) {
  const passo = d.y < 500 ? 25 : d.y < 1500 ? 10 : d.y < 1900 ? 4 : 1.5, visti = {}, o = [];
  const l = EVENTI.filter(x => x !== d && x.q.split('-')[0] !== base(d) && Math.abs(x.T - d.T) < passo * 6 && !x.pa.some(p => d.pa.includes(p) || p === d.w))
    .map(x => [x, Math.abs(x.T - d.T) / passo - Math.log(x.r) * .9 - (x.cont && x.cont !== d.cont ? 1 : 0) - (x.i ? .4 : 0)]).sort((a, b) => a[1] - b[1]);
  for (const [x] of l) { const k = x.g + x.cont; if (visti[k]) continue; visti[k] = 1; o.push(x); if (o.length === 8) break }
  return o.sort((a, b) => a.id - b.id);
}
const stessoGiorno = d => d.m && d.d ? EVENTI.filter(x => x !== d && x.m === d.m && x.d === d.d && x.y !== d.y).sort((a, b) => b.r - a.r).slice(0, 6).sort((a, b) => a.id - b.id) : [];
const lista = (l, f) => `<ul class="vicini">${l.map(x => `<li><button data-vai="${x.q}" style="--c:${GRUPPI[x.g].c}"><span class="v-img">${x.i ? `<img loading="lazy" src="${foto(x)}" alt="">` : sagoma(icona(x))}</span><b>${esc(x.n)}</b><span>${f(x)}</span></button></li>`).join('')}</ul>`;

function componi(d) {
  const g = GRUPPI[d.g], prima = EVENTI[d.id - 1], dopo = EVENTI[d.id + 1], v = intanto(d), sg = stessoGiorno(d), parte = d.pa.filter(p => p !== d.w), dentro = EVENTI.filter(x => x !== d && x.pa.includes(d.w)).sort((a, b) => b.r - a.r).slice(0, 12).sort((a, b) => a.id - b.id);
  const morti = d.mo && /terremoto|eruzione|aereo|naufragio|attentato|massacro|disastro/.test(d.t);
  const righe = [
    ['Quando', `${quando(d)}<small>${d.piano.p[1]}, ${d.piano.n}</small>`], ['Durata', d.L > 0 && giorni(d.L)], ['Dove', d.cc && esc(paese(d.cc)) + (d.ap ? '' : `<small>${d.cont}</small>`)],
    ['Tipo', esc(tipo(d))], ['Vittime', morti && nf(d.mo)], ['Voci su Wikipedia', !d.fo && `in ${d.s} lingue`],
  ].filter(r => r[1]);
  corpoS.style.setProperty('--c', g.c);
  corpoS.innerHTML = `<div class="s-barra"><button data-vai="${prima ? prima.q : ''}" ${prima ? '' : 'disabled'} aria-label="Precedente nel tempo${prima ? ': ' + esc(prima.n) : ''}"><span aria-hidden="true">←</span> <b>${prima ? esc(prima.n) : ''}</b></button><button data-vai="${dopo ? dopo.q : ''}" ${dopo ? '' : 'disabled'} aria-label="Successivo nel tempo${dopo ? ': ' + esc(dopo.n) : ''}"><b>${dopo ? esc(dopo.n) : ''}</b> <span aria-hidden="true">→</span></button><button class="chiudi" data-chiudi aria-label="Chiudi la scheda">Chiudi</button></div>
  <article><header class="s-testa"><p class="s-anno">${quando(d)}</p><h2 id="s-nome" class="${d.n.length > 48 ? 'lungo' : ''}" tabindex="-1" style="${corpoNome(d)}">${esc(d.n)}</h2><p class="s-gruppo"><i></i>${g.n}${tipo(d) !== g.n && TIPI[d.t][1] !== g.n ? ', ' + tipo(d)[0].toLowerCase() + tipo(d).slice(1) : ''}</p></header>
  <figure class="s-foto">${d.i ? `<img src="${foto(d, true)}" alt="${esc(d.i[4] || `Immagine della voce «${d.w || d.n}»`)}">` : sagoma(icona(d))}<figcaption>${d.i ? `${d.i[4] ? `Nella foto: ${esc(d.i[4])}. ` : ''}${esc(d.i[1] || 'Autore non indicato')}, <a href="https://commons.wikimedia.org/wiki/File:${encodeURIComponent(d.i[0].replace(/ /g, '_'))}" target="_blank" rel="noopener">${esc(d.i[2])}</a>` : 'Nessuna immagine libera: simbolo del tipo di evento'}</figcaption></figure>
  <div class="s-testo">${prosa(d)}</div>
  <dl class="s-dati">${righe.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl>
  ${approfondisci(d)}
  <section class="s-largo"><h3>Quante vite fa</h3>${vite(d)}</section>
  ${durata(d)}
  <section class="s-largo"><h3>In quaranta secoli</h3>${striscia(d)}</section>
  ${d.p ? `<section class="${parte.length || dentro.length ? 's-mezzo' : 's-largo'}"><h3>Dove</h3><canvas class="s-mappa" role="img" aria-label="Mappa: ${esc(d.cc ? paese(d.cc) : 'luogo dell’evento')}"></canvas>${d.ap ? '<p class="ignoto">Posizione indicativa: è segnato il paese, non il punto esatto.</p>' : ''}</section>` : ''}
  ${parte.length || dentro.length ? `<section class="${d.p ? 's-mezzo' : 's-largo'}">${parte.length ? `<h3>Fa parte di</h3><ol class="linea">${parte.map((c, j) => `<li style="--j:${j}"><button data-parte="${esc(c)}">${esc(c)} <span>${EVENTI.filter(x => x.pa.includes(c)).length}</span></button></li>`).join('')}</ol>` : ''}${dentro.length ? `<h3>Al suo interno</h3><ul class="dentro">${dentro.map(x => `<li><button data-vai="${x.q}">${esc(x.n)} <span>${quandoBreve(x)}</span></button></li>`).join('')}</ul>` : ''}</section>` : ''}
  ${v.length ? `<section class="s-largo"><h3>Intanto, nel mondo</h3>${lista(v, x => [quandoBreve(x), x.cc && paese(x.cc)].filter(Boolean).join(', '))}</section>` : ''}
  ${sg.length ? `<section class="s-largo"><h3>Anche questo ${d.d === 1 ? '1º' : d.d} ${MESI[d.m - 1]}</h3>${lista(sg, x => anno(x.y))}</section>` : ''}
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
  if (storia) history[gia ? 'replaceState' : 'pushState']({ s: 1 }, '', '#' + d.q); document.title = `${d.n} · Quaranta secoli`;
}
function chiudiScheda(storia = true) {
  if (!Scheda.open) return; Scheda.classList.add('esce');
  setTimeout(() => { Scheda.classList.remove('esce'); Scheda.close(); attuale = null; corpoS.innerHTML = ''; document.documentElement.classList.remove('fermo'); document.title = TITOLO; provenienza?.focus?.({ preventScroll: true }) }, FERMO.matches ? 0 : 180);
  if (storia) history.replaceState(null, '', location.pathname + location.search);
}
Scheda.addEventListener('cancel', e => { e.preventDefault(); chiudiScheda() });
Scheda.addEventListener('click', e => {
  if (e.target === Scheda || e.target.closest('[data-chiudi]')) return chiudiScheda();
  const v = e.target.closest('[data-vai]'); if (v?.dataset.vai) return apriScheda(PER_Q.get(v.dataset.vai));
  const c = e.target.closest('[data-parte]'); if (c) { Stato.gruppi.clear(); Stato.cambia({ parte: c.dataset.parte, periodo: '', tipo: '', continente: '' }); chiudiScheda(); setTimeout(() => $('#filtri').scrollIntoView({ behavior: 'auto' }), 200) }
});
Scheda.addEventListener('keydown', e => { if (!attuale) return; const n = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (n && EVENTI[attuale.id + n]) { e.preventDefault(); apriScheda(EVENTI[attuale.id + n]) } });
Scheda.addEventListener('error', e => { const d = attuale; if (e.target.tagName === 'IMG' && d) { const v = e.target.closest('[data-vai]'); e.target.outerHTML = sagoma(icona(v ? PER_Q.get(v.dataset.vai) : d)) } }, true);
const daIndirizzo = () => { const d = PER_Q.get(location.hash.slice(1)); if (d) apriScheda(d, null, false); else if (Scheda.open) chiudiScheda(false) };
addEventListener('popstate', daIndirizzo);
addEventListener('load', daIndirizzo); // i testi sono già caricati
