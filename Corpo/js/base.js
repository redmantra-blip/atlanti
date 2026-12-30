/* Corpo umano: vocabolari, misure e disegno dei punti */
const GRUPPI = {
  O: { n: 'Ossa e articolazioni', c: '#e0d6bd', i: 'ribcage' }, M: { n: 'Muscoli', c: '#dd4b32', i: 'biceps' },
  C: { n: 'Cuore, vasi e sangue', c: '#4a7fe0', i: 'heart-organ' }, N: { n: 'Cervello e nervi', c: '#dcae2e', i: 'brain' },
  S: { n: 'Sensi e pelle', c: '#cf78b2', i: 'eyeball' }, P: { n: 'Respiro e digestione', c: '#e0803c', i: 'stomach' },
  U: { n: 'Reni e riproduzione', c: '#9a86e6', i: 'kidneys' }, L: { n: 'Difese, ormoni, cellule', c: '#1f9e8a', i: 'microscope' },
};
for (const g of Object.values(GRUPPI)) g.rgb = rgbDi(g.c);

/* Il corpo dall'alto in basso. z è l'altezza nel modello, in millimetri: la pianta del piede è a -78 */
const PIANI = [
  { k: 'A', n: 'Testa', d: 'Cranio, cervello, occhi, orecchie e bocca', z: 1535, x: 0, zoom: 5, cc: '#cf78b2', t: '#161216', in: 'nella testa' },
  { k: 'B', n: 'Collo', d: 'Gola, voce e prime vertebre', z: 1405, x: 0, zoom: 7, cc: '#9d6b94', t: '#161214', in: 'nel collo' },
  { k: 'D', n: 'Braccia', d: 'Dalla spalla al polso', z: 1090, x: 0, zoom: 2.7, cc: '#a4573f', t: '#17110e', in: 'nelle braccia' },
  { k: 'C', n: 'Torace', d: 'Cuore, polmoni e coste', z: 1205, x: 0, zoom: 4, cc: '#b0603a', t: '#17120e', in: 'nel torace' },
  { k: 'E', n: 'Mani', d: 'Ventisette ossa per parte', z: 745, x: 250, zoom: 7, cc: '#97753a', t: '#17140d', in: 'nelle mani' },
  { k: 'F', n: 'Addome', d: 'Fegato, stomaco, intestino e reni', z: 985, x: 0, zoom: 5.4, cc: '#8d8540', t: '#15150e', in: 'nell’addome' },
  { k: 'G', n: 'Bacino', d: 'Anche, vescica e organi genitali', z: 835, x: 0, zoom: 5, cc: '#66804a', t: '#111510', in: 'nel bacino' },
  { k: 'H', n: 'Gambe', d: 'Dall’anca alla caviglia', z: 380, x: 0, zoom: 2, cc: '#3f8672', t: '#0e1513', in: 'nelle gambe' },
  { k: 'I', n: 'Piedi', d: 'Archi, dita e tallone', z: -30, x: 0, zoom: 5, cc: '#3f7f92', t: '#0d1517', in: 'nei piedi' },
  { k: 'X', n: 'Tutto il corpo', d: 'Pelle, sangue e cellule, che stanno dappertutto', z: 790, x: 0, zoom: 1, cc: '#5b6fa8', t: '#0f1118', in: 'in tutto il corpo' },
];
const PER_K = Object.fromEntries(PIANI.map(p => [p.k, p]));

/* Misure: in centimetri nei dati, qui nell'unità che si legge meglio */
const tre = x => nf(+x.toPrecision(2), 2);
const misura = c => c >= 100 ? `${tre(c / 100)} m` : c >= 1 ? `${nf(c, c < 10 ? 1 : 0)} cm` : c >= .01 ? `${tre(c * 10)} mm` : c >= 1e-4 ? `${tre(c * 1e4)} micron` : `${tre(c * 1e7)} nm`;
const daTerra = d => Math.round((d.p[2] + 78) / 10);

EVENTI.forEach((d, i) => { d.id = i; d.s ??= 0; d.r = d.s + (d.w ? 6 : 0) + (d.i ? 3 : 0) + (d.mac ? 12 : 0); d.pt = []; d.cerca = piatto(`${d.n} ${d.w || ''} ${d.la || ''} ${d.en || ''}`) });

/* La nuvola: punti presi dalla superficie di ogni pezzo del modello, con il numero della struttura */
const NUBE = (() => { const b = atob(NUVOLA), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return new Int16Array(u.buffer) })();
const NP = NUBE.length / 4, PX = new Float32Array(NP), PY = new Float32Array(NP), PZ = new Float32Array(NP), PD = new Uint16Array(NP);
for (let i = 0; i < NP; i++) { PX[i] = NUBE[i * 4] / 10; PY[i] = NUBE[i * 4 + 1] / 10 + 75; PZ[i] = NUBE[i * 4 + 2] / 10 + 800; PD[i] = NUBE[i * 4 + 3]; EVENTI[PD[i]].pt.push(i) }
const PELLE = EVENTI.findIndex(d => d.q === 'pelle');
/* I punti di una struttura: suoi, oppure quelli dei pezzi che la compongono */
const puntiDi = d => d.tutti ||= d.mac ? [...d.pt, ...d.mac.flatMap(i => EVENTI[i].pt)] : d.pt;
/* Le parti doppie si guardano da un lato solo */
const latoDi = d => d.lato ||= (l => { const s = l.filter(i => PX[i] > 4), n = l.length; d.doppia = s.length > n * .4 && s.length < n * .6 && l.filter(i => Math.abs(PX[i]) < 5).length < n * .04; return d.doppia ? s : l })(puntiDi(d));

const corpoNome = d => largoNome((Math.log((d.s || 3) + 1) - 1.6) / 3.3);
const icona = d => GRUPPI[d.g].i;
const figura = d => d.i ? `<img loading="lazy" decoding="async" src="img/${d.i[3]}.webp" alt="">` : d.m3 || d.mac ? `<canvas class="nube" data-nube="${d.q}"></canvas>` : sagoma(icona(d));
/* Senza fotografia si disegna la struttura con i suoi punti, in mezzo a ciò che ha attorno */
function disegnaNube(cv, ang = .35) {
  const d = PER_Q.get(cv.dataset.nube), W = cv.clientWidth, H = cv.clientHeight; if (!d || !W) return; const q = Math.min(devicePixelRatio || 1, 2), c = cv.getContext('2d'); if (cv.width !== W * q) { cv.width = W * q; cv.height = H * q } c.setTransform(q, 0, 0, q, 0, 0); c.clearRect(0, 0, W, H);
  const l = latoDi(d), b = cv._b ||= (() => { const m = k => { let a = 1e9, z = -1e9; for (const i of l) { a = Math.min(a, k[i]); z = Math.max(z, k[i]) } return [(a + z) / 2, z - a] }; const x = m(PX), y = m(PY), z = m(PZ); return { x: x[0], y: y[0], z: z[0], l: Math.max(26, Math.hypot(x[1], y[1])), h: Math.max(26, z[1]) } })();
  const s = Math.min(W * .8 / b.l, H * .8 / b.h), ca = Math.cos(ang), sa = Math.sin(ang), r = clamp(s * 1.1, 1.1, H > 300 ? 4 : 2.8), P = i => [W / 2 + ((PX[i] - b.x) * ca - (PY[i] - b.y) * sa) * s, H / 2 - (PZ[i] - b.z) * s];
  c.fillStyle = 'rgba(18,16,13,.26)'; const rag = Math.max(W, H) / s; for (let i = 0; i < NP; i++) { if (PD[i] === PELLE || Math.abs(PZ[i] - b.z) > rag || Math.abs(PX[i] - b.x) > rag) continue; const [x, y] = P(i); if (x > 0 && x < W && y > 0 && y < H) c.fillRect(x - r * .5, y - r * .5, r, r) }
  c.fillStyle = '#fffaf0'; c.beginPath(); for (const i of l) { const [x, y] = P(i); c.moveTo(x + r, y); c.arc(x, y, r, 0, 6.2832) } c.fill();
}
const vedeNubi = new IntersectionObserver(v => v.forEach(e => { if (e.isIntersecting) { vedeNubi.unobserve(e.target); disegnaNube(e.target) } }), { rootMargin: '200px' });
const nubi = r => $$('[data-nube]', r).forEach(c => vedeNubi.observe(c));

/* ---- Scheda ---- */
const DICEN = 'https://www.treccani.it/enciclopedia/';
function vicine(d) {
  const o = [], l = new Set([d.id, ...(d.mac || [])]);
  for (const x of EVENTI) if (!l.has(x.id) && x.q !== 'pelle' && x.rg !== 'X' && !(x.mac || []).includes(d.id)) o.push([x, Math.hypot(x.p[0] - d.p[0], x.p[1] - d.p[1], x.p[2] - d.p[2])]);
  return o.sort((a, b) => a[1] - b[1]).slice(0, 8);
}
/* Dove cade sulla scala che va dalle molecole al corpo intero */
const SCALA = [[1e-7, '1 nm', 'molecole'], [1e-6, '10 nm'], [1e-5, '100 nm', 'virus'], [1e-4, '1 micron', 'batteri'], [1e-3, '10 micron', 'cellule'], [1e-2, '0,1 mm', 'un capello'], [.1, '1 mm'], [1, '1 cm'], [10, '10 cm'], [100, '1 m']];
const quotaM = c => clamp((Math.log10(c) + 7.3) / 10.3, 0, 1);
const strisciaM = d => `<div class="regolo">${SCALA.map(([c, t, x]) => `<span style="left:${quotaM(c) * 100}%"><b>${t}</b>${x ? `<small>${x}</small>` : ''}</span>`).join('')}<i style="left:${quotaM(d.mi) * 100}%"></i></div>`;
const comp = d => { const v = EVENTI.filter(x => x.mi && x !== d && x.s > 25).sort((a, b) => Math.abs(Math.log(a.mi / d.mi)) - Math.abs(Math.log(b.mi / d.mi)))[0]; return v && Math.abs(Math.log(v.mi / d.mi)) < .5 ? `Più o meno come <button data-vai="${v.q}">${esc(v.n)}</button> (${misura(v.mi)}).` : '' };

const SITO = {
  nome: 'Corpo umano', uno: 'struttura', tanti: 'strutture', piano: 'rg', solo: 'Vedi solo questa parte', tuttiPiani: 'Tutto il corpo',
  filtri: [{ k: 'rg', n: 'Parte del corpo', t: 'Tutte', voci: () => PIANI.map(p => [p.k, p.n]) }],
  vuoto: 'Niente trovato. Prova con un organo, un osso o un muscolo.', breve: d => PER_K[d.rg].n,
  riga1: d => [d.mi && misura(d.mi), GRUPPI[d.g].n].filter(Boolean).join(', '), riga2: d => d.la || '',
  sonda: { da: 173, valore: d => d.rg === 'X' ? null : daTerra(d), scrivi: v => [Math.max(0, Math.round(v)), 'centimetri da terra'] },
  motivi: { n: 'Numeri sbagliati', f: 'Non funziona così', s: 'Salute e rimedi', m: 'Mezza verità' },
  sopra: d => PER_K[d.rg].n,
  scheda(d) {
    const v = d.rg === 'X' ? [] : vicine(d), p = PER_K[d.rg], parti = (d.mac || []).map(i => EVENTI[i]).sort((a, b) => b.r - a.r), dentro = EVENTI.filter(x => x.mac?.includes(d.id)), t = d.w && window.TESTI?.[d.w], nome = d.n.replace(/\s*\(.*?\)/g, ''), q = (a = '') => encodeURIComponent(a + nome), en = encodeURIComponent(d.en || d.la || nome);
    const testo = t ? `${piatto(d.w) !== piatto(d.n) ? `<h3>${esc(d.w)}</h3>` : ''}${t.split('\n').map(x => `<p>${esc(x)}</p>`).join('')}<p class="s-fonte"><a href="https://it.wikipedia.org/wiki/${encodeURIComponent(d.w.replace(/ /g, '_'))}" target="_blank" rel="noopener">Leggi la voce completa su Wikipedia</a></p>`
      : `<p>Si trova ${p.in}${v.length ? `, accanto a ${elenca(v.slice(0, 3).map(x => `<button data-vai="${x[0].q}">${esc(x[0].n)}</button>`))}` : ''}. Appartiene a questo sistema: ${GRUPPI[d.g].n.toLowerCase()}.</p>${d.mi ? `<p>Nel modello usato per questo atlante misura ${misura(d.mi)}.</p>` : ''}<p>Wikipedia in italiano non ha una voce dedicata.</p>`;
    const tre3 = puntiDi(d).length > 6 && (d.m3 || d.mac);
    return `<figure class="s-foto">${d.i ? `<img src="img/${d.i[3]}.webp" alt="Immagine: ${esc(d.n)}">` : figura(d)}<figcaption>${d.i ? `${esc(d.i[1] || 'Autore non indicato')}, <a href="https://commons.wikimedia.org/wiki/File:${encodeURIComponent(d.i[0].replace(/ /g, '_'))}" target="_blank" rel="noopener">${esc(d.i[2])}</a>` : tre3 ? 'Punti dal modello BodyParts3D. Trascina per girarlo' : 'Solo un simbolo: non c’è un’immagine libera'}</figcaption></figure>
    <div class="s-testo anche">${testo}</div>
    ${righe([['Sistema', GRUPPI[d.g].n], ['Dove', p.n], d.mi && ['Misura', `${misura(d.mi)}<small>${d.m3 ? 'lunghezza massima nel modello' : 'valore tipico'}</small>`], d.rg !== 'X' && ['Altezza da terra', `${daTerra(d)} cm<small>in una persona di 1,73 m</small>`], d.la && ['In latino', `<i>${esc(d.la)}</i>`], d.en && ['In inglese', esc(d.en[0].toUpperCase() + d.en.slice(1))], d.s && ['Voci su Wikipedia', `in ${d.s} lingue`]])}
    <section class="s-mezzo"><h3>Dove si trova</h3><canvas class="s-corpointero" role="img" aria-label="${esc(d.n)} nel corpo intero, di fronte e di lato"></canvas></section>
    ${d.i && tre3 ? `<section class="s-mezzo"><h3>In tre dimensioni</h3><figure class="s-foto giro"><canvas class="nube" data-nube="${d.q}" aria-label="Modello di ${esc(d.n)}: trascina per girarlo"></canvas></figure></section>` : ''}
    ${parti.length ? `<section class="s-largo"><h3>Da che cosa è composto</h3>${lista(parti.slice(0, 24), x => x.mi ? misura(x.mi) : GRUPPI[x.g].n)}</section>` : ''}
    ${dentro.length ? `<section class="s-largo"><h3>Fa parte di</h3>${lista(dentro, x => PER_K[x.rg].n)}</section>` : ''}
    ${d.mi ? `<section class="s-largo anche"><h3>Quanto è grande</h3><p>${misura(d.mi)}. ${comp(d)}</p>${strisciaM(d)}</section>` : ''}
    ${v.length ? `<section class="s-largo"><h3>Che cosa ha vicino</h3>${lista(v.map(x => x[0]), x => `a ${misura(Math.max(.1, v.find(y => y[0] === x)[1] / 10))}`)}</section>` : ''}
    ${oltre([['Enciclopedie', [d.t && via(DICEN + d.t, 'Treccani'), d.b && via('https://www.britannica.com/' + d.b, 'Britannica', 'in inglese'), d.dg && via(`https://www.sapere.it/enciclopedia/${d.dg}.html`, 'Sapere.it')].filter(Boolean).join('')],
      ['Da guardare', via('https://www.youtube.com/results?search_query=' + q('anatomia '), 'YouTube, lezioni di anatomia') + via('https://www.youtube.com/results?search_query=' + q('documentario corpo umano '), 'YouTube, documentari') + via('https://www.raiplay.it/ricerca.html?q=' + q(), 'RaiPlay') + via('https://www.raicultura.it/ricerca.html?q=' + q(), 'Rai Cultura'), 'cerche'],
      [`Cerca «${esc(nome)}» su`, via('https://www.msdmanuals.com/it/casa/SearchResults?query=' + q(), 'Manuale MSD') + via('https://www.issalute.it/index.php/component/search/?searchword=' + q(), 'ISSalute') + via(DICEN + `ricerca/${q()}/`, 'Treccani') + via('https://www.google.com/search?tbm=bks&q=' + q('anatomia '), 'Google Libri') + via('https://pubmed.ncbi.nlm.nih.gov/?term=' + en, 'PubMed', 'studi') + via('https://commons.wikimedia.org/w/index.php?search=' + en, 'Wikimedia Commons', 'immagini'), 'cerche']])}`;
  },
  dopo(d) {
    const cv = $('.s-corpointero', corpoS); if (cv) corpoIntero(cv, d);
    $$('.s-foto .nube', corpoS).forEach(c => { let a = .35, giu = null, raf = 0; const gira = () => { if (attuale !== d || !c.isConnected) return; if (!giu) a += .006; disegnaNube(c, a); raf = requestAnimationFrame(gira) }; if (!FERMO.matches) raf = requestAnimationFrame(gira);
      c.addEventListener('pointerdown', e => { giu = e.clientX; c.setPointerCapture(e.pointerId) }); c.addEventListener('pointermove', e => { if (giu == null) return; a += (e.clientX - giu) * .01; giu = e.clientX; if (FERMO.matches) disegnaNube(c, a) }); for (const k of ['pointerup', 'pointercancel']) c.addEventListener(k, () => giu = null) });
  },
};
/* Il corpo intero di fronte e di lato, con la struttura accesa */
function corpoIntero(cv, d) {
  const q = Math.min(devicePixelRatio || 1, 2), W = cv.clientWidth, H = cv.clientHeight, c = cv.getContext('2d'); if (!W) return; cv.width = W * q; cv.height = H * q; c.scale(q, q);
  const s = Math.min(H * .94 / 1730, W / 1100), oy = H / 2 + 790 * s, A = [W / 2 - 190 * s - 10, W / 2 + 330 * s], l = new Set(puntiDi(d)), T0 = performance.now(), tutto = d.rg === 'X';
  const fr = t => {
    if (attuale !== d) return; const k = FERMO.matches ? 1 : clamp((t - T0) / 900, 0, 1); c.clearRect(0, 0, W, H); c.fillStyle = 'rgba(236,230,217,.2)'; for (let i = 0; i < NP; i += 2) if (PD[i] !== PELLE) { const y = oy - PZ[i] * s; c.fillRect(A[0] + PX[i] * s, y, 1, 1); c.fillRect(A[1] + PY[i] * s, y, 1, 1) }
    c.fillStyle = GRUPPI[d.g].c; const r = clamp(300 / l.size, 1, 2.4) * (tutto ? .7 : 1); for (const i of l) { const y = oy - PZ[i] * s; c.fillRect(A[0] + PX[i] * s - r / 2, y - r / 2, r, r); c.fillRect(A[1] + PY[i] * s - r / 2, y - r / 2, r, r) }
    if (!tutto) { c.strokeStyle = '#ece6d9'; c.globalAlpha = .8; c.lineWidth = 1.2; const y = oy - d.p[2] * s, R = 10 + (1 - k) * 60; for (const x of [A[0] + d.p[0] * s, A[1] + (d.p[1] + 75) * s]) { c.beginPath(); c.arc(x, y, R, 0, 6.283); c.stroke() } c.globalAlpha = 1 }
    c.font = '450 13px Archivo, sans-serif'; c.fillStyle = 'rgba(236,230,217,.7)'; c.textAlign = 'center'; c.fillText('di fronte', A[0], H - 4); c.fillText('di lato', A[1], H - 4); if (k < 1) requestAnimationFrame(fr);
  }; requestAnimationFrame(fr);
}
