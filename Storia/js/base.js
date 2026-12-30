/* Dati, vocabolari e stato condiviso */
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const FERMO = matchMedia('(prefers-reduced-motion: reduce)');
const OSSO = [236, 230, 217];
const TITOLO = 'Quaranta secoli, un fatto alla volta', OGGI = new Date().getFullYear();

const GRUPPI = {
  G: { n: 'Guerre', c: '#dd4b32', i: 'crossed-swords' },
  P: { n: 'Politica e stati', c: '#4a7fe0', i: 'imperial-crown' },
  C: { n: 'Arte, pensiero e fede', c: '#bf9320', i: 'open-book' },
  S: { n: 'Scienza ed esplorazioni', c: '#1f9e8a', i: 'gears' },
  V: { n: 'Società e vita', c: '#cf78b2', i: 'village' },
  D: { n: 'Catastrofi', c: '#a19d90', i: 'earth-crack' },
};
for (const g of Object.values(GRUPPI)) g.rgb = [1, 3, 5].map(i => parseInt(g.c.slice(i, i + 2), 16));

// tipo: [singolare, plurale, icona]
const TIPI = {
  battaglia: ['Battaglia', 'Battaglie', 'crossed-swords'], assedio: ['Assedio', 'Assedi', 'castle-ruins'], guerra: ['Guerra', 'Guerre', 'spartan-helmet'], campagna: ['Campagna militare', 'Campagne militari', 'horse-head'], operazione: ['Operazione militare', 'Operazioni militari', 'battle-tank'],
  massacro: ['Massacro', 'Massacri', 'candle-flame'], genocidio: ['Genocidio', 'Genocidi', 'candle-flame'], attentato: ['Attentato o strage', 'Attentati e stragi', 'candle-flame'], assassinio: ['Assassinio', 'Assassinii', 'candle-flame'],
  trattato: ['Trattato', 'Trattati', 'scroll-quill'], stato: ['Nascita di uno stato', 'Nascite di stati', 'imperial-crown'], rivolta: ['Rivolta', 'Rivolte', 'fist'], rivoluzione: ['Rivoluzione', 'Rivoluzioni', 'fist'], colpo: ['Colpo di Stato', 'Colpi di Stato', 'imperial-crown'], protesta: ['Protesta', 'Proteste', 'public-speaker'],
  conferenza: ['Conferenza', 'Conferenze', 'shaking-hands'], elezione: ['Elezione', 'Elezioni', 'vote'], conclave: ['Conclave', 'Conclavi', 'church'], concilio: ['Concilio', 'Concili', 'church'], discorso: ['Discorso', 'Discorsi', 'public-speaker'], processo: ['Processo', 'Processi', 'scales'], codice: ['Raccolta di leggi', 'Raccolte di leggi', 'scales'], storico: ['Fatto storico', 'Altri fatti storici', 'flying-flag'],
  terremoto: ['Terremoto', 'Terremoti', 'earth-crack'], eruzione: ['Eruzione', 'Eruzioni', 'volcano'], epidemia: ['Epidemia', 'Epidemie', 'plague-doctor-profile'], carestia: ['Carestia', 'Carestie', 'wheat'], disastro: ['Disastro', 'Altri disastri', 'big-wave'], aereo: ['Incidente aereo', 'Incidenti aerei', 'broken-heart'], naufragio: ['Naufragio', 'Naufragi', 'sinking-ship'],
  scoperta: ['Scoperta o invenzione', 'Scoperte e invenzioni', 'microscope'], missione: ['Missione spaziale', 'Missioni spaziali', 'rocket'], volospaziale: ['Missione spaziale', 'Missioni spaziali', 'rocket'], spedizione: ['Spedizione', 'Spedizioni', 'compass'],
  libro: ['Libro o testo', 'Libri e testi', 'open-book'], pittura: ['Dipinto', 'Dipinti', 'palette'], scultura: ['Scultura', 'Sculture', 'stone-bust'], canzone: ['Musica', 'Musica', 'musical-notes'], film: ['Film', 'Film', 'film-projector'], serie: ['Serie televisiva', 'Serie televisive', 'film-projector'], gioco: ['Videogioco', 'Videogiochi', 'smartphone'],
  monumento: ['Costruzione', 'Costruzioni', 'ancient-columns'], museo: ['Università o museo', 'Università e musei', 'ancient-columns'], org: ['Nascita di un’istituzione', 'Nascite di istituzioni', 'flying-flag'], olimpiade: ['Giochi olimpici', 'Giochi olimpici', 'laurels'], mondiale: ['Torneo di calcio', 'Tornei di calcio', 'trophy'], expo: ['Esposizione universale', 'Esposizioni universali', 'globe'],
  nobel: ['Premio Nobel', 'Premi Nobel', 'laurels'],
  epoca: ['Periodo o movimento', 'Periodi e movimenti', 'ancient-columns'],
  c: ['', 'Scelti a mano', ''],
};
const tipo = d => TIPI[d.t][0] || GRUPPI[d.g].n, icona = d => TIPI[d.t][2] || GRUPPI[d.g].i;

const EPOCHE = [['A', 'Antichità', -2000, 476], ['M', 'Medioevo', 476, 1492], ['E', 'Età moderna', 1492, 1789], ['C', 'Età contemporanea', 1789, OGGI + 1]];
const PIANI = [['Gli imperi del Bronzo', -2000, -1600], ['Tardo Bronzo', -1600, -1200], ['L’età del ferro', -1200, -800], ['Età arcaica', -800, -500], ['Età classica', -500, -323], ['Età ellenistica', -323, -27], ['L’Impero romano', -27, 235], ['Tarda antichità', 235, 476],
  ['Alto Medioevo', 476, 750], ['Da Carlo Magno al Mille', 750, 1000], ['Il tempo delle crociate', 1000, 1206], ['L’età dei Mongoli', 1206, 1347], ['Autunno del Medioevo', 1347, 1492],
  ['Scoperte e Riforma', 1492, 1600], ['Il Seicento', 1600, 1700], ['Il secolo dei Lumi', 1700, 1789],
  ['Rivoluzione e Napoleone', 1789, 1815], ['Le nazioni', 1815, 1871], ['Gli imperi', 1871, 1914], ['La Grande guerra', 1914, 1919], ['Fra le due guerre', 1919, 1939], ['La Seconda guerra mondiale', 1939, 1946], ['Guerra fredda', 1946, 1968], ['Verso l’Ottantanove', 1968, 1992], ['Il mondo globale', 1992, 2010], ['Adesso', 2010, OGGI + 1]]
  .map(([n, da, a], i) => ({ n, da, a, k: 'p' + i, p: EPOCHE.find(p => da >= p[2] && a <= p[3]) }));
// un periodo può essere un'era ('A') o un suo tratto ('p3')
const tratto = k => { const e = EPOCHE.find(e => e[0] === k); if (e) return { k, n: e[1], da: e[2], a: e[3], figli: PIANI.filter(p => p.p === e) }; const p = PIANI.find(p => p.k === k); return p && { ...p, padre: p.p, figli: [] } };
const arco = t => t.a > OGGI ? `dal ${anno(t.da)} a oggi` : `dal ${anno(t.da)} al ${anno(t.a)}`;
const CONTINENTI = ['Europa', 'Asia', 'Africa', 'Nord America', 'Sud America', 'Oceania', 'Antartide'];
const MESI = ['gennaio', 'febbraio', 'marzo', 'aprile', 'maggio', 'giugno', 'luglio', 'agosto', 'settembre', 'ottobre', 'novembre', 'dicembre'], PRIMA = [0, 31, 60, 91, 121, 152, 182, 213, 244, 274, 305, 335];
const nomiPaesi = new Intl.DisplayNames('it', { type: 'region' });
const paese = c => { try { return nomiPaesi.of(c) } catch { return c } };

const nf = (x, d = 1) => x.toLocaleString('it-IT', { maximumFractionDigits: d, useGrouping: 'always' });
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const piatto = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/’/g, "'").toLowerCase();
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const caso = s => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); h ^= h >>> 15; return ((Math.imul(h, 2246822507) >>> 0) % 1e5) / 1e5 };
const ROMANI = n => { let s = ''; for (const [v, r] of [[10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']]) while (n >= v) { s += r; n -= v } return s };

/* Date: gli anni avanti Cristo sono negativi e l'anno zero non esiste */
const anno = y => y < 0 ? `${-y} a.C.` : y < 200 ? `${y} d.C.` : `${y}`;
const giorno = ([y, m, g]) => m ? `${g ? (g === 1 ? '1º' : g) + ' ' : ''}${MESI[m - 1]} ${anno(y)}` : anno(y);
const secolo = d => d.sec ? `${ROMANI(d.sec)} secolo` : '';
const quandoBreve = d => secolo(d) || (d.c ? 'circa ' : '') + anno(d.y) + (d.f && d.f[0] !== d.y ? `–${anno(d.f[0])}` : '');
function quando(d) {
  if (d.sec) return secolo(d);
  const a = [d.y, d.m, d.d]; if (!d.f) return (d.c ? 'circa ' : '') + giorno(a);
  const [y, m, g] = d.f; if (y === d.y && m && m === d.m && g && d.d) return `${d.d}–${g} ${MESI[m - 1]} ${anno(y)}`;
  if (y === d.y && m && d.m) return `${giorno(a).replace(' ' + anno(y), '')} – ${giorno(d.f)}`;
  return `${d.c ? 'circa ' : ''}${giorno(a)} – ${giorno(d.f)}`;
}
const continuo = (y, m, g) => (y < 0 ? y + 1 : y) + (m ? (PRIMA[m - 1] + (g || 15)) / 366 : .5); // anno decimale
const giorni = n => n === 1 ? 'un giorno' : n < 60 ? `${n} giorni` : n < 730 ? `${Math.round(n / 30.4)} mesi` : `${nf(Math.round(n / 365.25))} anni`;

// contorni che attraversano l'antimeridiano: continuano oltre il bordo invece di tornare indietro
for (const r of TERRE) { let polo = false; for (let i = 1; i < r.length; i += 2) if (r[i] < -80) polo = true; if (polo) continue; let o = 0; for (let i = 2, p = r[0]; i < r.length; i += 2) { const v = r[i]; if (v - p > 180) o -= 360; else if (v - p < -180) o += 360; p = v; r[i] = v + o }
  let m = 0; for (let i = 0; i < r.length; i += 2) m += r[i] / (r.length / 2); const g = m < -180 ? 360 : m > 180 ? -360 : 0; if (g) for (let i = 0; i < r.length; i += 2) r[i] += g }

EVENTI.forEach((d, i) => {
  d.id = i; d.m ??= 0; d.d ??= 0; d.c ??= 0; d.w ??= d.n; d.pa ??= [];
  d.T = continuo(d.y, d.m, d.d); if (!d.m) d.T += (caso(d.q) - .5) * .9;
  // durata in giorni: 0 = non nota
  d.L = 0;
  if (d.f) { const preciso = d.d && d.f[2]; d.L = preciso ? Math.round((continuo(...d.f) - continuo(d.y, d.m, d.d)) * 365.25) + 1 : Math.max(30, Math.round((continuo(...d.f) - continuo(d.y, d.m, 0)) * 365.25)) }
  else if (d.d && /battaglia|terremoto|attentato|aereo|assassinio|naufragio/.test(d.t)) d.L = 1;
  d.piano = PIANI.find(p => d.y >= p.da && d.y < p.a) || PIANI.at(-1);
  d.epo = d.piano.p[0]; d.kp = d.piano.k;
  d.cont = CONT[d.cc] || '';
  d.r = d.s + (d.cur ? 130 : 0);
  d.cerca = piatto(`${d.n} ${d.w} ${d.y < 0 ? -d.y + ' a.c.' : d.y}`);
});
const PER_Q = new Map(EVENTI.map(d => [d.q, d]));
$$('.n-tot').forEach(e => e.textContent = nf(EVENTI.length));

/* Larghezza del nome proporzionale alla durata dell'evento */
function corpoNome(d) {
  if (!d.L) return 'font-stretch:90%;font-weight:520';
  const k = clamp(Math.log(d.L) / Math.log(365 * 300), 0, 1);
  return `font-stretch:${Math.round(62 + 63 * k)}%;font-weight:${Math.round(440 + 380 * k)}`;
}
/* Copie locali delle immagini di Wikimedia Commons */
const base = d => d.q.split('-')[0];
const foto = (d, grande) => d.i ? `img/${grande && d.i[3] ? 'grandi/' : ''}${base(d)}.webp` : '';
const sagoma = (k, cls = '') => `<svg class="${cls}" viewBox="0 0 512 512" aria-hidden="true"><path d="${ICONE[k]}"/></svg>`;

/* Filtri condivisi fra atlante e catalogo */
const Stato = {
  gruppi: new Set(), periodo: '', tipo: '', continente: '', parte: '', ascolta: [],
  passa(d) {
    return (!this.gruppi.size || this.gruppi.has(d.g)) && this.inEra(d) && (!this.tipo || d.t === this.tipo)
      && (!this.continente || d.cont === this.continente) && (!this.parte || d.pa.includes(this.parte));
  },
  inEra(d) { return !this.periodo || d.epo === this.periodo || d.kp === this.periodo },
  attivi() { return this.gruppi.size || this.periodo || this.tipo || this.continente || this.parte },
  cambia(o) { Object.assign(this, o); this.avvisa() },
  avvisa() { EVENTI.forEach(d => d.on = this.passa(d)); this.ascolta.forEach(f => f()) },
};
EVENTI.forEach(d => d.on = true);

$$('[data-gruppi]').forEach(box => {
  box.innerHTML = Object.entries(GRUPPI).map(([k, g]) => `<button data-g="${k}" aria-pressed="false" style="--c:${g.c}"><i></i>${g.n}</button>`).join('');
  box.addEventListener('click', e => {
    const b = e.target.closest('[data-g]'); if (!b) return;
    const s = Stato.gruppi; s.has(b.dataset.g) ? s.delete(b.dataset.g) : s.add(b.dataset.g);
    if (s.size === Object.keys(GRUPPI).length) s.clear();
    Stato.avvisa();
  });
});
Stato.ascolta.push(() => $$('[data-g]').forEach(b => b.setAttribute('aria-pressed', Stato.gruppi.has(b.dataset.g))));

/* Ricerca: per nome o per anno ("1492", "44 a.C.") */
{
  const inp = $('#cerca'), ul = $('#esiti'); let voci = [], sel = 0;
  const chiudi = () => { ul.hidden = true; inp.setAttribute('aria-expanded', 'false'); inp.removeAttribute('aria-activedescendant') };
  const segna = () => { $$('li', ul).forEach((li, i) => li.setAttribute('aria-selected', i === sel)); inp.setAttribute('aria-activedescendant', 'es' + sel); $('#es' + sel)?.scrollIntoView({ block: 'nearest' }) };
  const vai = i => { const d = voci[i]; if (!d) return; chiudi(); inp.value = ''; inp.blur(); apriScheda(d) };
  inp.addEventListener('input', () => {
    const q = piatto(inp.value.trim()); if (!q) return chiudi();
    const a = q.match(/^(\d{1,4})\s*(a\.?\s*c\.?)?$/), y = a && (a[2] ? -a[1] : +a[1]), parole = q.split(/\s+/);
    const punti = d => (a && d.y === y ? 1e4 : 0) + (piatto(d.n).startsWith(q) ? 400 : 0) + (piatto(d.n).includes(q) ? 200 : 0) + d.r;
    voci = EVENTI.filter(d => a ? d.y === y || d.cerca.includes(q) : parole.every(p => d.cerca.includes(p))).sort((x, z) => punti(z) - punti(x)).slice(0, 9); sel = 0;
    ul.innerHTML = voci.length ? voci.map((d, i) => `<li role="option" id="es${i}" data-i="${i}"><i style="background:${GRUPPI[d.g].c}"></i><b>${esc(d.n)}</b><span>${quandoBreve(d)}</span></li>`).join('') : `<li class="vuoto">Nessun evento trovato. Prova con un luogo, un nome o un anno.</li>`;
    ul.hidden = false; inp.setAttribute('aria-expanded', 'true'); if (voci.length) segna();
  });
  inp.addEventListener('keydown', e => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { if (!voci.length) return; e.preventDefault(); sel = (sel + (e.key === 'ArrowDown' ? 1 : -1) + voci.length) % voci.length; segna() }
    else if (e.key === 'Enter') vai(sel); else if (e.key === 'Escape') { chiudi(); inp.blur() }
  });
  ul.addEventListener('pointerdown', e => { const li = e.target.closest('[data-i]'); if (li) { e.preventDefault(); vai(+li.dataset.i) } });
  inp.addEventListener('blur', () => setTimeout(chiudi, 120));
  addEventListener('keydown', e => { if (e.key === '/' && !/INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName) && !$('#scheda').open) { e.preventDefault(); inp.focus() } });
}

/* Punti che riempiono una sagoma: griglia esagonale tarata su N, ritagliata sul contorno */
function puntiSagoma(k, N) {
  const S = 512, c = new OffscreenCanvas(S, S), x = c.getContext('2d', { willReadFrequently: true }); x.fill(new Path2D(ICONE[k]));
  const px = x.getImageData(0, 0, S, S).data; let x0 = S, x1 = 0, y0 = S, y1 = 0;
  for (let b = 0; b < S; b++) for (let a = 0; a < S; a++) if (px[(b * S + a) * 4 + 3] > 110) { if (a < x0) x0 = a; if (a > x1) x1 = a; if (b < y0) y0 = b; if (b > y1) y1 = b }
  const W = x1 - x0, H = y1 - y0, dentro = (a, b) => px[((b + y0 | 0) * S + (a + x0 | 0)) * 4 + 3] > 110;
  const prova = p => { const o = []; let r = 0; for (let b = p / 2; b < H; b += p * .866, r++) for (let a = (r % 2) * p / 2; a < W; a += p) if (dentro(a, b)) o.push([a / W, b / H]); return o };
  let lo = .8, hi = 30; for (let i = 0; i < 14; i++) { const m = (lo + hi) / 2; prova(m).length >= N ? lo = m : hi = m }
  const o = prova(lo); while (o.length > N) o.splice(Math.random() * o.length | 0, 1);
  while (o.length < N) o.push(o[Math.random() * o.length | 0]);
  return { p: o, r: W / H, passo: lo / W };
}
