/* Dati, vocabolari e stato condiviso */
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const FERMO = matchMedia('(prefers-reduced-motion: reduce)');
const OSSO = [236, 230, 217];

const GRUPPI = {
  T: { n: 'Teropodi', c: '#dd4b32' },
  S: { n: 'Sauropodomorfi', c: '#bf9320' },
  O: { n: 'Ornitopodi', c: '#1f9e8a' },
  H: { n: 'Tireofori', c: '#4a7fe0' },
  M: { n: 'Marginocefali', c: '#cf78b2' },
  B: { n: 'Forme primitive', c: '#a19d90' },
};
for (const g of Object.values(GRUPPI)) g.rgb = [1, 3, 5].map(i => parseInt(g.c.slice(i, i + 2), 16));

// sottogruppo: [plurale, "un ...", sagoma]
const SOTTO = {
  avi: ['Avialani', 'dinosauro vicinissimo agli uccelli', 'avi'], ann: ['Anchiornitidi', 'piccolo dinosauro piumato', 'ann'], sca: ['Scansoriopterigidi', 'piccolo dinosauro arrampicatore', 'mic'],
  spi: ['Spinosauridi', 'teropode spinosauride', 'spi'], tyr: ['Tirannosauroidi', 'teropode tirannosauroide', 'tyr'], meg: ['Megaraptori', 'teropode megaraptoro', 'meg'],
  orm: ['Ornitomimosauri', 'teropode ornitomimosauro, simile a uno struzzo,', 'orm'], the: ['Terizinosauri', 'teropode terizinosauro', 'the'], ovi: ['Oviraptorosauri', 'teropode oviraptorosauro', 'ovi'],
  alv: ['Alvarezsauri', 'teropode alvarezsauro', 'alv'], dro: ['Dromeosauridi', 'teropode dromeosauride, i cosiddetti raptor,', 'dro'], tro: ['Troodontidi', 'teropode troodontide', 'tro'],
  com: ['Compsognatidi', 'piccolo teropode compsognatide', 'com'], abe: ['Ceratosauri', 'teropode ceratosauro', 'abe'], mgl: ['Megalosauroidi', 'teropode megalosauroide', 'meg'],
  all: ['Allosauroidi', 'teropode allosauroide', 'all'], coe: ['Celofisoidi', 'teropode celofisoide', 'coe'], par: ['Celurosauri', 'teropode celurosauro', 'dro'], thx: ['Altri teropodi', 'dinosauro teropode', 'coe'],
  tit: ['Titanosauri', 'sauropode titanosauro', 'tit'], dip: ['Diplodocoidi', 'sauropode diplodocoide', 'dip'], bra: ['Brachiosauridi', 'sauropode brachiosauride', 'bra'], mam: ['Mamenchisauridi', 'sauropode dal collo lunghissimo', 'bra'],
  mac: ['Macronari', 'sauropode macronario', 'bra'], sau: ['Altri sauropodi', 'dinosauro sauropode', 'tit'], pro: ['Sauropodomorfi primitivi', 'sauropodomorfo primitivo', 'pro'],
  had: ['Adrosauroidi', 'ornitopode adrosauroide, a becco d’anatra,', 'had'], igu: ['Iguanodonti', 'ornitopode iguanodonte', 'igu'], orn: ['Altri ornitopodi', 'piccolo erbivoro bipede', 'orn'],
  cer: ['Ceratopsidi', 'dinosauro cornuto ceratopside', 'cer'], cep: ['Ceratopsi primitivi', 'ceratopso primitivo', 'cep'], pac: ['Pachicefalosauri', 'pachicefalosauro, dal cranio a cupola,', 'pac'],
  ste: ['Stegosauri', 'dinosauro stegosauro', 'ste'], ank: ['Anchilosauri', 'dinosauro corazzato anchilosauro', 'ank'], thy: ['Tireofori primitivi', 'tireoforo primitivo', 'thy'],
  her: ['Herrerasauri', 'predatore primitivo herrerasauro', 'her'], het: ['Eterodontosauridi', 'piccolo eterodontosauride', 'het'], oth: ['Ornitischi primitivi', 'ornitischio', 'orn'], sax: ['Saurischi primitivi', 'saurischio primitivo', 'her'], din: ['Origini dei dinosauri', 'parente dei primi dinosauri', 'her'],
};
const DIETE = { e: 'Erbivoro', c: 'Carnivoro', o: 'Onnivoro', p: 'Mangiatore di pesce', i: 'Insettivoro' };
const PERIODI = [['T', 'Triassico', 251.9, 201.4], ['G', 'Giurassico', 201.4, 143.1], ['C', 'Cretaceo', 143.1, 66]];
const PIANI = [['Anisico', 246.7, 241.5], ['Ladinico', 241.5, 237], ['Carnico', 237, 227.3], ['Norico', 227.3, 205.7], ['Retico', 205.7, 201.4], ['Hettangiano', 201.4, 199.5], ['Sinemuriano', 199.5, 192.9], ['Pliensbachiano', 192.9, 184.2], ['Toarciano', 184.2, 174.7], ['Aaleniano', 174.7, 170.9], ['Bajociano', 170.9, 168.2], ['Bathoniano', 168.2, 165.3], ['Calloviano', 165.3, 161.5], ['Oxfordiano', 161.5, 154.8], ['Kimmeridgiano', 154.8, 149.2], ['Titoniano', 149.2, 143.1], ['Berriasiano', 143.1, 137.05], ['Valanginiano', 137.05, 132.6], ['Hauteriviano', 132.6, 125.77], ['Barremiano', 125.77, 121.4], ['Aptiano', 121.4, 113.2], ['Albiano', 113.2, 100.5], ['Cenomaniano', 100.5, 93.9], ['Turoniano', 93.9, 89.8], ['Coniaciano', 89.8, 85.7], ['Santoniano', 85.7, 83.6], ['Campaniano', 83.6, 72.2], ['Maastrichtiano', 72.2, 66]]
  .map(([n, da, a]) => ({ n, da, a, p: PERIODI.find(p => da <= p[2] && a >= p[3]) }));
const CONTINENTI = {
  'Asia': 'CN MN IN JP KR KP TH LA RU UZ KZ KG TJ MY TR SY IR LB JO OM YE SA AE PK GE AM AZ IL', 'Nord America': 'US CA MX GL GT HN', 'Sud America': 'AR BR CL UY VE CO EC BO PE PY',
  'Europa': 'GB ES FR DE PT RO HU IT CH BE AT PL DK HR CZ UA NL LU SE NO SI BG SK LV EE LT IE BY RS SJ', 'Africa': 'ZA TZ NE MA MG LS EG ZW DZ MW ZM TN AO LY SD ML KE CM ET NA MZ CD CG SN GA TD MR NG SO BW SZ EH UG', 'Oceania': 'AU NZ', 'Antartide': 'AQ',
};
const CONT = {}; for (const [k, v] of Object.entries(CONTINENTI)) for (const c of v.split(' ')) CONT[c] = k;
const nomiPaesi = new Intl.DisplayNames('it', { type: 'region' });
const paese = c => { try { return nomiPaesi.of(c) } catch { return c } };

const nf = (x, d = 1) => x.toLocaleString('it-IT', { maximumFractionDigits: d, useGrouping: 'always' });
const fascia = (a, u = '', d = 1) => a[0] === a[1] ? nf(a[0], d) + u : `${nf(a[0], d)}–${nf(a[1], d)}${u}`;
const metri = l => l[1] < 1 ? fascia(l.map(x => x * 100), ' cm', 0) : fascia(l, ' m');
const peso = m => m[1] >= 1000 ? fascia(m.map(x => x / 1000), ' t') : fascia(m, ' kg', m[1] < 10 ? 1 : 0);
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const piatto = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const caso = s => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); h ^= h >>> 15; return ((Math.imul(h, 2246822507) >>> 0) % 1e5) / 1e5 };

// contorni che attraversano l'antimeridiano: continuano oltre il bordo invece di tornare indietro
for (const r of TERRE) { let polo = false; for (let i = 1; i < r.length; i += 2) if (r[i] < -80) polo = true; if (polo) continue; let o = 0; for (let i = 2, p = r[0]; i < r.length; i += 2) { const v = r[i]; if (v - p > 180) o -= 360; else if (v - p < -180) o += 360; p = v; r[i] = v + o }
  let m = 0; for (let i = 0; i < r.length; i += 2) m += r[i] / (r.length / 2); const g = m < -180 ? 360 : m > 180 ? -360 : 0; if (g) for (let i = 0; i < r.length; i += 2) r[i] += g }

GENERI.forEach((d, i) => {
  d.id = i;
  d.cc = d.cc.map(c => c === 'UK' ? 'GB' : c === 'AA' ? 'AQ' : c);
  d.mid = (d.a[0] + d.a[1]) / 2;
  d.t = d.a[1] + (d.a[0] - d.a[1]) * (.06 + .88 * caso(d.n)); // posizione nell'atlante, dentro l'intervallo
  d.piano = PIANI.find(p => d.mid <= p.da && d.mid > p.a) || (d.mid > 240 ? PIANI[0] : PIANI.at(-1));
  d.per = d.piano.p[0];
  d.cont = [...new Set(d.cc.map(c => CONT[c]).filter(Boolean))];
  d.cerca = piatto(d.n + ' ' + d.e);
});
const PER_NOME = new Map(GENERI.map(d => [d.n, d]));
$$('.n-tot').forEach(e => e.textContent = nf(GENERI.length));

/* Larghezza del nome proporzionale alla lunghezza dell'animale */
function corpoNome(d) {
  const L = d.l ? d.l[1] : 0;
  if (!L) return 'font-stretch:92%;font-weight:480';
  const k = clamp((Math.log(L) - Math.log(.6)) / (Math.log(28) - Math.log(.6)), 0, 1);
  return `font-stretch:${Math.round(62 + 63 * k)}%;font-weight:${Math.round(360 + 460 * k)}`;
}
/* Miniature Wikimedia: solo larghezze standard */
/* Copie locali delle immagini di Wikimedia Commons: img/piccole (330 px) e img/grandi (960 px) */
const foto = (d, w) => d.i ? `img/${w > 330 ? 'grandi' : 'piccole'}/${d.n}.webp` : '';
function sagoma(k, cls = '') {
  const [w, h, fl, d] = SAGOME[k];
  return `<svg class="${cls}" viewBox="0 0 ${w} ${h}" aria-hidden="true"><path transform="${fl ? `translate(${w} 0) scale(-1 1) ` : ''}translate(0 ${h}) scale(.1 -.1)" d="${d}"/></svg>`;
}

/* Filtri condivisi fra atlante e catalogo */
const Stato = {
  gruppi: new Set(), periodo: '', dieta: '', continente: '', clade: '', ascolta: [],
  passa(d) {
    return (!this.gruppi.size || this.gruppi.has(d.g)) && (!this.periodo || d.per === this.periodo) && (!this.dieta || d.d.includes(this.dieta))
      && (!this.continente || d.cont.includes(this.continente)) && (!this.clade || d.c.includes(this.clade));
  },
  attivi() { return this.gruppi.size || this.periodo || this.dieta || this.continente || this.clade },
  cambia(o) { Object.assign(this, o); this.avvisa() },
  avvisa() { GENERI.forEach(d => d.on = this.passa(d)); this.ascolta.forEach(f => f()) },
};
GENERI.forEach(d => d.on = true);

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

/* Ricerca */
{
  const inp = $('#cerca'), ul = $('#esiti'); let voci = [], sel = 0;
  const chiudi = () => { ul.hidden = true; inp.setAttribute('aria-expanded', 'false'); inp.removeAttribute('aria-activedescendant') };
  const segna = () => { $$('li', ul).forEach((li, i) => li.setAttribute('aria-selected', i === sel)); inp.setAttribute('aria-activedescendant', 'es' + sel); $('#es' + sel)?.scrollIntoView({ block: 'nearest' }) };
  const vai = i => { const d = voci[i]; if (!d) return; chiudi(); inp.value = ''; inp.blur(); apriScheda(d) };
  inp.addEventListener('input', () => {
    const q = piatto(inp.value.trim()); if (!q) return chiudi();
    voci = GENERI.filter(d => d.cerca.includes(q)).sort((a, b) => (piatto(b.n).startsWith(q) - piatto(a.n).startsWith(q)) || b.r - a.r).slice(0, 8); sel = 0;
    const perso = voci.length ? null : PERDUTI.find(p => piatto(p[0]).startsWith(q));
    ul.innerHTML = voci.length ? voci.map((d, i) => `<li role="option" id="es${i}" data-i="${i}"><i style="background:${GRUPPI[d.g].c}"></i><em>${esc(d.n)}</em><span>${esc(d.e)}</span></li>`).join('')
      : `<li class="vuoto">${perso ? `<em>${esc(perso[0])}</em><span>${esc(perso[1])}</span>` : 'Nessun dinosauro con questo nome'}</li>`;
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

/* Punti che riempiono una sagoma: griglia esagonale tarata su N */
function puntiSagoma(k, N) {
  const [w, h, fl, d] = SAGOME[k], S = 420 / Math.max(w, h), W = Math.ceil(w * S), H = Math.ceil(h * S);
  const c = new OffscreenCanvas(W, H), x = c.getContext('2d', { willReadFrequently: true });
  if (fl) { x.translate(W, 0); x.scale(-1, 1) }
  x.scale(S, S); x.translate(0, h); x.scale(.1, -.1); x.fill(new Path2D(d));
  const px = x.getImageData(0, 0, W, H).data, dentro = (a, b) => px[((b | 0) * W + (a | 0)) * 4 + 3] > 110;
  const prova = p => { const o = []; let r = 0; for (let b = p / 2; b < H; b += p * .866, r++) for (let a = (r % 2) * p / 2; a < W; a += p) if (dentro(a, b)) o.push([a / W, b / H]); return o };
  let lo = 1, hi = 40; for (let i = 0; i < 16; i++) { const m = (lo + hi) / 2; prova(m).length >= N ? lo = m : hi = m }
  const o = prova(lo); while (o.length > N) o.splice(Math.random() * o.length | 0, 1);
  while (o.length < N) o.push(o[Math.random() * o.length | 0]);
  return { p: o, r: w / h };
}
