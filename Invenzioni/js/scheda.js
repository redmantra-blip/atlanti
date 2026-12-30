/* Scheda della singola invenzione */
const Scheda = $('#scheda'), corpoS = $('#s-corpo'); let attuale = null, provenienza = null;

const elenca = l => l.length < 2 ? l.join('') : l.slice(0, -1).join(', ') + (/^[eE]/.test(l.at(-1)) ? ' ed ' : ' e ') + l.at(-1);
function prosa(d) {
  const mio = window.TESTI?.[d.q], t = mio || (d.w && window.TESTI?.[d.w]), corpo = t && t.split('\n').map(p => `<p>${esc(p)}</p>`).join('');
  const fonte = (u, x) => `<p class="s-fonte"><a href="${u}" target="_blank" rel="noopener">${x}</a></p>`;
  if (d.w) return `${!mio && piatto(d.w) !== piatto(d.n) ? `<h3>${esc(d.w)}</h3>` : ''}${corpo || `<p>${esc(d.n)}, ${quando(d)}.</p>`}${fonte('https://it.wikipedia.org/wiki/' + encodeURIComponent(d.w.replace(/ /g, '_')), 'Leggi la voce completa su Wikipedia')}`;
  if (corpo) return corpo + (d.en ? fonte('https://en.wikipedia.org/wiki/' + encodeURIComponent(d.en.replace(/ /g, '_')), 'Leggi la voce in inglese su Wikipedia') : '');
  const chi = d.pa.length > 1 ? 'sono' : 'è';
  return `<p>${esc(elenca(d.pa))} ${chi} nella National Inventors Hall of Fame, il museo americano che premia gli inventori, per questo lavoro.</p>${d.b ? `<p>L’anno indicato è ${!d.st ? 'quello del primo brevetto statunitense elencato nella scheda del museo' : 'quello dell’invenzione; il brevetto può essere arrivato dopo'}.</p>` : ''}`;
}

/* Per approfondire: prima le pagine dedicate proprio a questa invenzione, poi le ricerche già pronte */
const ENCI = [['chm', 'Computer History Museum (inglese)', '$1'], ['t', 'Treccani', 'https://www.treccani.it/enciclopedia/$1'], ['ds', 'Treccani, Dizionario di Storia', 'https://www.treccani.it/enciclopedia/$1_(Dizionario-di-Storia)'], ['ei', 'Enciclopedia Italiana', 'https://www.treccani.it/enciclopedia/$1_(Enciclopedia-Italiana)'], ['dg', 'Sapere.it, De Agostini', 'https://www.sapere.it/enciclopedia/$1.html'], ['b', 'Britannica (inglese)', 'https://www.britannica.com/$1'], ['w', 'World History Encyclopedia (inglese)', 'https://www.worldhistory.org/$1/'], ['eun', 'Universalis (francese)', 'https://www.universalis.fr/encyclopedie/$1/'], ['la', 'Larousse (francese)', 'https://www.larousse.fr/encyclopedie/$1'], ['br', 'Brockhaus (tedesco)', 'https://brockhaus.de/ecs/enzy/article/$1'], ['na', 'Archivi nazionali degli Stati Uniti', 'https://catalog.archives.gov/id/$1'], ['eu', 'Europeana', 'https://data.europeana.eu/$1'], ['bbc', 'BBC News', 'https://www.bbc.com/news/topics/$1'], ['gu', 'The Guardian', 'https://www.theguardian.com/$1']];
const CERCHE = [['YouTube, documentari', q => 'https://www.youtube.com/results?search_query=' + q('documentario invenzione ')], ['YouTube, come funziona', q => 'https://www.youtube.com/results?search_query=' + q('come funziona ')], ['RaiPlay', q => 'https://www.raiplay.it/ricerca.html?q=' + q()], ['Rai Cultura', q => 'https://www.raicultura.it/ricerca.html?q=' + q()], ['Arte', q => 'https://www.arte.tv/it/search/?q=' + q()], ['Archivio Luce', q => 'https://patrimonio.archivioluce.com/luce-web/search/result.html?query=' + q(), 1800], ['Internet Archive', q => 'https://archive.org/search?query=' + q()], ['Google Patents', q => 'https://patents.google.com/?q=' + q(), 1790], ['Treccani', q => `https://www.treccani.it/enciclopedia/ricerca/${q()}/`], ['Europeana', q => 'https://www.europeana.eu/it/search?query=' + q()], ['Google Libri', q => 'https://www.google.com/search?tbm=bks&q=' + q()]];
const maiuscole = n => n.replace(/-\d+$/, '').split('-').map(p => p[0].toUpperCase() + p.slice(1)).join(' ');
function approfondisci(d) {
  const l = window.LINK?.[base(d)] || {}, nome = d.n.replace(/[:,].*$/, '').replace(/\s*\(.*?\)/g, ''), q = (p = '') => encodeURIComponent(p + nome);
  const via = (u, t, s = '') => `<li><a href="${esc(u)}" target="_blank" rel="noopener"><b>${esc(t)}</b>${s ? `<span>${esc(s)}</span>` : ''}</a></li>`;
  const v = l.v || [], e = ENCI.filter(x => l[x[0]]).map(([k, n, u]) => via(u.replace('$1', () => (k === 'chm' ? l[k] : encodeURI(l[k])).replace(/\?/g, '%3F')), n)).join('');
  return `<section class="s-largo s-oltre"><h3>Per approfondire</h3>
  ${v.length ? `<div><h4>Da guardare e ascoltare</h4><ul class="media">${v.map(x => via(x[2], x[1], (x[0] === 'a' ? 'Podcast, ' : 'Video, ') + x[3])).join('')}</ul></div>` : ''}
  ${d.b || d.ni ? `<div><h4>Brevetti e riconoscimenti</h4><ul>${(d.b || []).map(b => via('https://patents.google.com/patent/US' + b, `Brevetto USA ${nf(b)}`)).join('')}${(d.ni || []).slice(0, 4).map(n => via('https://www.invent.org/inductees/' + n, 'National Inventors Hall of Fame', maiuscole(n))).join('')}</ul></div>` : ''}
  ${e ? `<div><h4>Enciclopedie e archivi</h4><ul>${e}</ul></div>` : ''}
  <div><h4>Cerca «${esc(nome)}» su</h4><ul class="cerche">${CERCHE.filter(c => !c[2] || d.y >= c[2]).map(c => via(c[1](q), c[0])).join('')}</ul></div></section>`;
}

/* Vite umane di 80 anni messe in fila, da allora a oggi */
function vite(d) {
  const da = Math.max(0, OGGI - (d.y < 0 ? d.y + 1 : d.y)), tot = da / 80, vale = [1, 10, 100, 1000].find(v => tot / v <= 70), n = tot / vale, k = Math.floor(n), r = n - k;
  const uomo = (f, i) => `<svg viewBox="150 10 212 492" style="--j:${i}" aria-hidden="true"><path class="ombra" d="${ICONE.person}"/><path d="${ICONE.person}" style="clip-path:inset(${(1 - f) * 100}% 0 0 0)"/></svg>`;
  const testo = da < 1 ? 'È di quest’anno.' : da < 80 ? `Ha ${da === 1 ? 'un anno' : da + ' anni'}: molti ricordano com’era il mondo prima.` : `Ha circa ${da > 1e6 ? nf(da / 1e6) + ' milioni di' : nf(d.c && da > 9999 ? Math.round(da / 1000) * 1000 : da)} anni: ${nf(tot, tot < 100 ? 1 : 0)} vite di ottant’anni messe in fila.${vale > 1 ? ` Qui ogni figura ne vale ${nf(vale)}.` : ''}`;
  return `<p>${testo}</p><div class="vite" role="img" aria-label="${esc(testo)}">${Array.from({ length: k }, (_, i) => uomo(1, i)).join('')}${r > .04 ? uomo(r, k) : ''}</div>`;
}

/* Quanti anni aveva: la vita dell'inventore fino a quel giorno, accanto all'età di mezzo di tutti gli altri */
const ETAMEDIA = (l => l[l.length >> 1])(EVENTI.filter(d => d.eta).map(d => d.eta).sort((a, b) => a - b));
function eta(d) {
  if (!d.eta) return '';
  const barra = (v, t, c) => `<div class="barra ${c}"><i style="width:${v}%"></i><span>${t}</span></div>`;
  return `<section class="s-largo"><h3>Quanti anni aveva</h3>${barra(d.eta, `<b>${d.eta} anni</b>, ${esc(d.pa[0])}`, 'sua')}${barra(ETAMEDIA, `${ETAMEDIA} anni, l’età di mezzo in questo atlante`, '')}</section>`;
}

function striscia(d) {
  const X = y => quotaSu(NODI, y) * 100;
  return `<div class="striscia" style="--x:${X(d.T)}%;--w:0%">${EPOCHE.map(p => `<span style="left:${X(p[2])}%;width:${X(p[3]) - X(p[2])}%">${{ M: 'Medioevo e moderna', I: 'Industriale', D: 'Digitale' }[p[0]] || p[1]}</span>`).join('')}<i></i></div>`;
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

/* Nate negli stessi anni: i vicini nel tempo più noti, di campi e continenti diversi */
function intanto(d) {
  const passo = d.y < -10000 ? -d.y / 8 : d.y < -500 ? 300 : d.y < 1000 ? 120 : d.y < 1700 ? 25 : d.y < 1850 ? 8 : 3, visti = {}, o = [], fuori = new Set([d, ...d.da, ...d.figli]);
  const l = EVENTI.filter(x => !fuori.has(x) && base(x) !== base(d) && Math.abs(x.y - d.y) < passo * 6)
    .map(x => [x, Math.abs(x.y - d.y) / passo - Math.log(x.r + 2) * .8 - (x.g !== d.g ? .5 : 0) - (x.i ? .6 : 0)]).sort((a, b) => a[1] - b[1]);
  for (const [x] of l) { if ((visti[x.g] || 0) > 1) continue; visti[x.g] = (visti[x.g] || 0) + 1; o.push(x); if (o.length === 8) break }
  return o.sort((a, b) => a.id - b.id);
}
/* La catena più lunga di invenzioni che porta fin qui */
function catena(d, visti = new Set()) { if (visti.has(d)) return []; visti.add(d); let m = []; for (const p of d.da) { const c = catena(p, new Set(visti)); if (c.length > m.length) m = c } return [...m, d] }
const lista = (l, f) => `<ul class="vicini">${l.map(x => `<li><button data-vai="${x.q}" style="--c:${GRUPPI[x.g].c}"><span class="v-img">${x.i ? `<img loading="lazy" src="${foto(x)}" alt="">` : sagoma(icona(x))}</span><b>${esc(x.n)}</b><span>${f(x)}</span></button></li>`).join('')}</ul>`;

function componi(d) {
  const g = GRUPPI[d.g], prima = EVENTI[d.id - 1], dopo = EVENTI[d.id + 1], v = intanto(d), f = catena(d), chi = d.pa.filter(p => EVENTI.some(x => x !== d && x.pa.includes(p)));
  const genitori = d.da.filter(p => !f.includes(p)), righe = [
    ['Quando', `${quando(d)}<small>${d.piano.p[1]}, ${d.piano.n}</small>`], ['Chi', d.inv && `<span>${esc(d.inv)}</span>${d.eta ? `<small>${d.pa.length > 1 ? esc(d.pa[0]) + ' aveva' : 'a'} ${d.eta} anni</small>` : ''}`],
    ['Dove', d.cc && (d.lu ? `${esc(d.lu)}<small>${esc(paese(d.cc))}</small>` : esc(paese(d.cc)))], ['Voci su Wikipedia', d.s && `in ${d.s} lingue`],
  ].filter(r => r[1]);
  corpoS.style.setProperty('--c', g.c);
  corpoS.innerHTML = `<div class="s-barra"><button data-vai="${prima ? prima.q : ''}" ${prima ? '' : 'disabled'} aria-label="Precedente nel tempo${prima ? ': ' + esc(prima.n) : ''}"><span aria-hidden="true">←</span> <b>${prima ? esc(prima.n) : ''}</b></button><button data-vai="${dopo ? dopo.q : ''}" ${dopo ? '' : 'disabled'} aria-label="Successiva nel tempo${dopo ? ': ' + esc(dopo.n) : ''}"><b>${dopo ? esc(dopo.n) : ''}</b> <span aria-hidden="true">→</span></button><button class="chiudi" data-chiudi aria-label="Chiudi la scheda">Chiudi</button></div>
  <article><header class="s-testa"><p class="s-anno">${quando(d)}</p><h2 id="s-nome" class="${d.n.length > 40 ? 'lungo' : ''}" tabindex="-1" style="${corpoNome(d)}">${esc(d.n)}</h2><p class="s-gruppo"><i></i>${g.n}</p></header>
  <figure class="s-foto">${d.i ? `<img src="${foto(d, true)}" alt="Immagine: ${esc(d.n)}">` : sagoma(icona(d))}<figcaption>${d.i ? `${esc(d.i[1] || 'Autore non indicato')}, <a href="https://commons.wikimedia.org/wiki/File:${encodeURIComponent(d.i[0].replace(/ /g, '_'))}" target="_blank" rel="noopener">${esc(d.i[2])}</a>` : 'Nessuna immagine libera: solo un simbolo'}</figcaption></figure>
  <div class="s-testo">${prosa(d)}</div>
  <dl class="s-dati">${righe.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl>
  ${f.length > 1 ? `<section class="s-largo"><h3>Da dove viene</h3><p>${f.length === 2 ? 'Un’invenzione prima di questa.' : `Una catena di ${f.length} invenzioni, dalla più antica a questa.`}</p><ol class="catena">${f.map((x, j) => `<li style="--j:${j};--c:${GRUPPI[x.g].c}">${x === d ? `<b aria-current="true">${esc(x.n)}</b>` : `<button data-vai="${x.q}">${esc(x.n)}</button>`}<span>${quando(x)}</span></li>`).join('')}</ol>${genitori.length ? `<p class="anche">Serviva anche: ${genitori.map(x => `<button data-vai="${x.q}">${esc(x.n)}</button>`).join(', ')}.</p>` : ''}</section>` : ''}
  ${d.figli.length ? `<section class="s-largo"><h3>Che cosa ha reso possibile</h3>${lista(d.figli, x => quando(x))}</section>` : ''}
  ${approfondisci(d)}
  ${eta(d)}
  <section class="s-largo"><h3>Quante vite fa</h3>${vite(d)}</section>
  <section class="s-largo"><h3>Nella linea del tempo</h3>${striscia(d)}</section>
  ${d.p ? `<section class="${chi.length ? 's-mezzo' : 's-largo'}"><h3>Dove</h3><canvas class="s-mappa" role="img" aria-label="Mappa: ${esc(d.lu || (d.cc ? paese(d.cc) : 'luogo dell’invenzione'))}"></canvas>${d.ap ? '<p class="ignoto">Posizione indicativa: è segnato il paese, non il punto esatto.</p>' : ''}</section>` : ''}
  ${chi.length ? `<section class="${d.p ? 's-mezzo' : 's-largo'}"><h3>Della stessa mano</h3>${chi.slice(0, 3).map(p => `<ul class="dentro">${EVENTI.filter(x => x !== d && x.pa.includes(p)).slice(0, 8).map(x => `<li><button data-vai="${x.q}">${esc(x.n)} <span>${quando(x)}</span></button></li>`).join('')}</ul><p class="s-fonte"><button data-parte="${esc(p)}">Vedi tutte le invenzioni di ${esc(p)}</button></p>`).join('')}</section>` : ''}
  ${v.length ? `<section class="s-largo"><h3>Negli stessi anni</h3>${lista(v, x => [quando(x), x.cc && paese(x.cc)].filter(Boolean).join(', '))}</section>` : ''}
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
  if (storia) history[gia ? 'replaceState' : 'pushState']({ s: 1 }, '', '#' + d.q); document.title = `${d.n} · Invenzioni`;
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
  const c = e.target.closest('[data-parte]'); if (c) { Stato.gruppi.clear(); Stato.cambia({ parte: c.dataset.parte, periodo: '', paese: '', continente: '' }); chiudiScheda(); setTimeout(() => $('#filtri').scrollIntoView({ behavior: 'auto' }), 200) }
});
Scheda.addEventListener('keydown', e => { if (!attuale) return; const n = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (n && EVENTI[attuale.id + n]) { e.preventDefault(); apriScheda(EVENTI[attuale.id + n]) } });
Scheda.addEventListener('error', e => { const d = attuale; if (e.target.tagName === 'IMG' && d) { const v = e.target.closest('[data-vai]'); e.target.outerHTML = sagoma(icona(v ? PER_Q.get(v.dataset.vai) : d)) } }, true);
const daIndirizzo = () => { const d = PER_Q.get(location.hash.slice(1)); if (d) apriScheda(d, null, false); else if (Scheda.open) chiudiScheda(false) };
addEventListener('popstate', daIndirizzo);
addEventListener('load', daIndirizzo); // i testi sono già caricati
