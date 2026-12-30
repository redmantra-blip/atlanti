/* Dati, vocabolari e stato condiviso */
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const FERMO = matchMedia('(prefers-reduced-motion: reduce)');
const OSSO = [236, 230, 217];
const TITOLO = 'Da dove vengono le cose', OGGI = new Date().getFullYear();

const GRUPPI = {
  T: { n: 'Utensili, macchine e armi', c: '#dd4b32', i: 'gears' },
  E: { n: 'Energia e materiali', c: '#bf9320', i: 'lightning-frequency' },
  V: { n: 'Trasporti', c: '#4a7fe0', i: 'stone-wheel' },
  I: { n: 'Scrittura, comunicazione e computer', c: '#1f9e8a', i: 'quill-ink' },
  S: { n: 'Salute e scienza', c: '#cf78b2', i: 'medical-pack' },
  C: { n: 'Casa e vita quotidiana', c: '#a19d90', i: 'cooking-pot' },
};
for (const g of Object.values(GRUPPI)) g.rgb = [1, 3, 5].map(i => parseInt(g.c.slice(i, i + 2), 16));

const icona = d => d.ic || GRUPPI[d.g].i;

const EPOCHE = [['P', 'Preistoria', -3400000, -3000], ['A', 'Antichità', -3000, 476], ['M', 'Medioevo ed età moderna', 476, 1760], ['I', 'Età industriale', 1760, 1945], ['D', 'Età digitale', 1945, OGGI + 1]];
const PIANI = [['La pietra e il fuoco', -3400000, -50000], ['Arte e ghiaccio', -50000, -10000], ['I primi villaggi', -10000, -3000],
  ['Età del bronzo', -3000, -1200], ['Età del ferro', -1200, -323], ['Greci, Romani e Han', -323, 476],
  ['Fra Tang e Baghdad', 476, 1000], ['Mulini, bussole e occhiali', 1000, 1400], ['Stampa e Rinascimento', 1400, 1600], ['La rivoluzione scientifica', 1600, 1760],
  ['Il vapore', 1760, 1830], ['Ferrovie e telegrafo', 1830, 1870], ['L’elettricità', 1870, 1900], ['Motori e radio', 1900, 1918], ['Fra le due guerre', 1918, 1939], ['La guerra', 1939, 1945],
  ['Il transistor', 1945, 1960], ['Spazio e chip', 1960, 1975], ['Computer in casa', 1975, 1990], ['Il Web', 1990, 2007], ['Tasca e nuvola', 2007, OGGI + 1]]
  .map(([n, da, a], i) => ({ n, da, a, k: 'p' + i, p: EPOCHE.find(p => da >= p[2] && a <= p[3]) }));
// un periodo può essere un'era ('A') o un suo tratto ('p3')
const tratto = k => { const e = EPOCHE.find(e => e[0] === k); if (e) return { k, n: e[1], da: e[2], a: e[3], figli: PIANI.filter(p => p.p === e) }; const p = PIANI.find(p => p.k === k); return p && { ...p, padre: p.p, figli: [] } };
const arco = t => { const f = y => nf(fa(y)), i = t.da < -1e6 ? `da ${nf(-t.da / 1e6)} milioni` : t.da <= -20000 ? `da ${f(t.da)} anni fa` : `dal ${anno(t.da)}`; return t.a <= -20000 ? `${i.replace(' anni fa', '')} a ${f(t.a)} anni fa` : t.a > OGGI ? `${i} a oggi` : `${i}${t.da < -1e6 ? ' di anni fa' : ''} al ${anno(t.a)}` };
const CONTINENTI = ['Europa', 'Asia', 'Africa', 'Nord America', 'Sud America', 'Oceania'];
const nomiPaesi = new Intl.DisplayNames('it', { type: 'region' });
const paese = c => { try { return nomiPaesi.of(c) } catch { return c } };

const nf = (x, d = 1) => x.toLocaleString('it-IT', { maximumFractionDigits: d, useGrouping: 'always' });
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const piatto = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/’/g, "'").toLowerCase();
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const caso = s => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); h ^= h >>> 15; return ((Math.imul(h, 2246822507) >>> 0) % 1e5) / 1e5 };

/* Date: gli anni avanti Cristo sono negativi. Oltre i 20.000 anni si contano all'indietro da oggi */
const fa = y => -y;
const anno = y => y <= -1e6 ? `${nf(-y / 1e6)} milioni di anni fa` : y <= -20000 ? `${nf(fa(y))} anni fa` : y < 0 ? `${y <= -10000 ? nf(-y) : -y} a.C.` : y < 200 ? `${y} d.C.` : `${y}`;
const annoBreve = y => y <= -1e6 ? `${nf(-y / 1e6)} mln` : y <= -20000 ? `${nf(-y / 1000)}mila` : anno(y);
const quando = d => (d.c ? 'circa ' : '') + anno(d.y), quandoBreve = quando;
const conta = (n, u = 'invenzione', p = 'invenzioni') => `${nf(n)} ${n === 1 ? u : p}`;

/* La scala del tempo: ogni tratto è lineare e i nodi stringono la preistoria e allargano gli ultimi secoli */
const NODI = [[-3400000, 0], [-50000, .035], [-10000, .085], [-3000, .15], [1, .24], [1000, .295], [1500, .36], [1760, .45], [1830, .535], [1900, .69], [1945, .81], [1990, .93], [OGGI + 1, 1]];
const quotaSu = (nodi, y) => { y = clamp(y, nodi[0][0], nodi.at(-1)[0]); let i = 1; while (y > nodi[i][0]) i++; const [a, p] = nodi[i - 1], [b, q] = nodi[i]; return p + (y - a) / (b - a) * (q - p) };

// contorni che attraversano l'antimeridiano: continuano oltre il bordo invece di tornare indietro
for (const r of TERRE) { let polo = false; for (let i = 1; i < r.length; i += 2) if (r[i] < -80) polo = true; if (polo) continue; let o = 0; for (let i = 2, p = r[0]; i < r.length; i += 2) { const v = r[i]; if (v - p > 180) o -= 360; else if (v - p < -180) o += 360; p = v; r[i] = v + o }
  let m = 0; for (let i = 0; i < r.length; i += 2) m += r[i] / (r.length / 2); const g = m < -180 ? 360 : m > 180 ? -360 : 0; if (g) for (let i = 0; i < r.length; i += 2) r[i] += g }

const nomiInventori = s => (s || '').split(/, | ed? /).map(x => x.trim()).filter(x => /^[A-ZÀ-ÞŁŌ]/.test(x));
EVENTI.forEach((d, i) => {
  d.id = i; d.c ??= 0; d.s ??= 0; d.pa = nomiInventori(d.inv); d.da ??= []; d.figli = [];
  d.T = d.y + (d.y > 1000 ? .1 + caso(d.q) * .8 : 0);
  d.eta = d.bi ? d.y - d.bi : 0; if (d.eta < 10 || d.eta > 95) d.eta = 0;
  d.piano = PIANI.find(p => d.y >= p.da && d.y < p.a) || PIANI.at(-1);
  d.epo = d.piano.p[0]; d.kp = d.piano.k;
  d.cont = CONT[d.cc] || '';
  d.r = d.s + (d.cur ? 40 : 0) + (d.nodo ? 260 : 0) + (d.b ? 1 : 0);
  d.cerca = piatto(`${d.n} ${d.w || ''} ${d.inv || ''} ${d.y < 0 ? -d.y + ' a.c.' : d.y}`);
});
const PER_Q = new Map(EVENTI.map(d => [d.q, d]));
EVENTI.forEach(d => { d.da = d.da.map(q => PER_Q.get(q)).filter(Boolean); d.da.forEach(p => p.figli.push(d)) });
$$('.n-tot').forEach(e => e.textContent = nf(EVENTI.length));

/* Larghezza del nome: in quante lingue ne parla Wikipedia */
function corpoNome(d) {
  const k = clamp((Math.log((d.s || 4) + 1) - 1.6) / 3.7, 0, 1);
  return `font-stretch:${Math.round(66 + 59 * k)}%;font-weight:${Math.round(460 + 340 * k)}`;
}
/* Copie locali delle immagini di Wikimedia Commons */
const base = d => d.q[0] === 'Q' ? d.q.split('-')[0] : d.q;
const foto = (d, grande) => d.i ? `img/${grande && d.i[3] ? 'grandi/' : ''}${base(d)}.webp` : '';
const sagoma = (k, cls = '') => `<svg class="${cls}" viewBox="0 0 512 512" aria-hidden="true"><path d="${ICONE[k]}"/></svg>`;

/* Filtri condivisi fra atlante e catalogo */
const Stato = {
  gruppi: new Set(), periodo: '', paese: '', continente: '', parte: '', ascolta: [],
  passa(d) {
    return (!this.gruppi.size || this.gruppi.has(d.g)) && this.inEra(d) && (!this.paese || d.cc === this.paese)
      && (!this.continente || d.cont === this.continente) && (!this.parte || d.pa.includes(this.parte));
  },
  inEra(d) { return !this.periodo || d.epo === this.periodo || d.kp === this.periodo },
  attivi() { return this.gruppi.size || this.periodo || this.paese || this.continente || this.parte },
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

/* Ricerca: per nome o per anno ("1903", "3500 a.C.") */
{
  const inp = $('#cerca'), ul = $('#esiti'); let voci = [], sel = 0;
  const chiudi = () => { ul.hidden = true; inp.setAttribute('aria-expanded', 'false'); inp.removeAttribute('aria-activedescendant') };
  const segna = () => { $$('li', ul).forEach((li, i) => li.setAttribute('aria-selected', i === sel)); inp.setAttribute('aria-activedescendant', 'es' + sel); $('#es' + sel)?.scrollIntoView({ block: 'nearest' }) };
  const vai = i => { const d = voci[i]; if (!d) return; chiudi(); inp.value = ''; inp.blur(); apriScheda(d) };
  inp.addEventListener('input', () => {
    const q = piatto(inp.value.trim()); if (!q) return chiudi();
    const a = q.match(/^(\d{1,5})\s*(a\.?\s*c\.?)?$/), y = a && (a[2] ? -a[1] : +a[1]), parole = q.split(/\s+/);
    const punti = d => (a && d.y === y ? 1e4 : 0) + (piatto(d.n).startsWith(q) ? 400 : 0) + (piatto(d.n).includes(q) ? 200 : 0) + d.r;
    voci = EVENTI.filter(d => a ? d.y === y || d.cerca.includes(q) : parole.every(p => d.cerca.includes(p))).sort((x, z) => punti(z) - punti(x)).slice(0, 9); sel = 0;
    ul.innerHTML = voci.length ? voci.map((d, i) => `<li role="option" id="es${i}" data-i="${i}"><i style="background:${GRUPPI[d.g].c}"></i><b>${esc(d.n)}</b><span>${quandoBreve(d)}</span></li>`).join('') : `<li class="vuoto">Niente trovato. Prova con un oggetto, un inventore o un anno.</li>`;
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
