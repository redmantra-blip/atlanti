/* Filtri, ricerca, catalogo e scheda: uguali in tutti gli atlanti. Ciò che cambia sta in SITO, dentro base.js */
const PER_Q = new Map(EVENTI.map(d => [d.q, d])), CAMPI = SITO.filtri.map(f => f.k);
EVENTI.forEach(d => d.on = true);
$$('.n-tot').forEach(e => e.textContent = nf(EVENTI.length));
const conta = (n, u = SITO.uno, p = SITO.tanti) => `${nf(n)} ${n === 1 ? u : p}`;

const Stato = {
  gruppi: new Set(), ascolta: [],
  passa(d, senza) { return (!this.gruppi.size || this.gruppi.has(d.g)) && CAMPI.every(k => k === senza || !this[k] || (SITO.vale?.[k] ? SITO.vale[k](d, this[k]) : d[k] === this[k])) },
  attivi() { return this.gruppi.size || CAMPI.some(k => this[k]) },
  cambia(o) { Object.assign(this, o); this.avvisa() },
  avvisa() { EVENTI.forEach(d => d.on = this.passa(d)); this.ascolta.forEach(f => f()) },
};
CAMPI.forEach(k => Stato[k] = '');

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
    const q = piatto(inp.value.trim()); if (!q) return chiudi(); const parole = q.split(/\s+/);
    const punti = d => { const n = piatto(d.n); return (n === q ? 900 : 0) + (n.startsWith(q) ? 300 : 0) + (n.includes(q) ? 200 : 0) + d.r };
    voci = EVENTI.filter(d => parole.every(p => d.cerca.includes(p))).map(d => [d, punti(d)]).sort((x, z) => z[1] - x[1]).slice(0, 9).map(x => x[0]); sel = 0;
    ul.innerHTML = voci.length ? voci.map((d, i) => `<li role="option" id="es${i}" data-i="${i}"><i style="background:${GRUPPI[d.g].c}"></i><b>${esc(d.n)}</b><span>${d.rn && voci.some(v => v !== d && v.n === d.n) ? esc(d.rn) + ", " : ""}${esc(SITO.breve(d))}</span></li>`).join('') : `<li class="vuoto">${SITO.vuoto}</li>`;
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

/* Catalogo: un piano dopo l'altro, con i più noti prima */
{
  const piani = $('#piani'), colonna = $('#colonna'), strati = $('#strati'), PRIMI = 15, aperti = new Map(), K = SITO.piano; let prima = '';
  const scelte = $('.scelte'); SITO.filtri.forEach(f => { if (!f.voci) return; const l = document.createElement('label'); l.innerHTML = `${f.n}<select id="f-${f.k}"><option value="">${f.t || 'Tutti'}</option>${f.voci().map(([v, t]) => `<option value="${esc(v)}">${esc(t)}</option>`).join('')}</select>`; scelte.insertBefore(l, $('#conto')); $('select', l).addEventListener('change', e => Stato.cambia({ [f.k]: e.target.value })) });
  const carta = d => `<li><a class="carta" href="#${d.q}" data-q="${esc(d.q)}" style="--c:${GRUPPI[d.g].c}">
    <span class="lastra">${figura(d)}</span><strong style="${corpoNome(d)}">${esc(d.n)}</strong>
    <span class="senso">${esc(SITO.riga1(d))}</span><span class="dati">${esc(SITO.riga2(d))}</span></a></li>`;
  const osserva = new IntersectionObserver(v => v.forEach(e => { if (e.isIntersecting) { e.target.classList.add('visto'); osserva.unobserve(e.target) } }), { rootMargin: '0px 0px -8% 0px' });
  const anima = l => l.forEach((e, i) => { e.style.setProperty('--r', i % 5 * 60 + 'ms'); osserva.observe(e) });
  // i più noti prima, ma mostrati nel loro ordine
  const primi = (l, n) => l.length <= n ? l : [...l].sort((a, b) => b.r - a.r).slice(0, n).sort((a, b) => a.id - b.id);
  const quante = id => aperti.get(id) || PRIMI * (Stato[K] ? 4 : 1);
  function disegna() {
    if (Stato[K] !== prima) { prima = Stato[K]; aperti.clear() }
    const per = new Map(PIANI.map(p => [p.k, []])), tutte = {}; let tot = 0;
    for (const d of EVENTI) { if (d.on) { per.get(d[K]).push(d); tot++ } if (Stato.passa(d, K)) tutte[d[K]] = (tutte[d[K]] || 0) + 1 }
    piani.innerHTML = PIANI.filter(p => per.get(p.k).length).map(p => {
      const l = per.get(p.k), v = primi(l, quante(p.k));
      return `<section class="piano" id="p-${p.k}" data-k="${p.k}"><header><h3>${p.n}</h3>${Stato[K] === p.k ? '' : `<button class="solo" data-solo="${p.k}">${SITO.solo}</button>`}<p>${p.d}. <b>${nf(l.length)}</b> ${l.length === 1 ? SITO.uno : SITO.tanti}</p></header><ul class="griglia">${v.map(carta).join('')}</ul>${l.length > v.length ? `<button class="altri" data-tutti="${p.k}">${altre(l.length - v.length)}</button>` : ''}</section>`;
    }).join('') || `<p class="nessuno">Niente corrisponde a questi filtri. Togline uno per allargare la ricerca.</p>`;
    colonna.innerHTML = (Stato[K] ? `<button data-solo="">← ${SITO.tuttiPiani}</button>` : '') + PIANI.filter(p => tutte[p.k]).map(p => `<a href="#p-${p.k}" data-i="${p.k}" data-solo="${p.k}" style="--h:${Math.sqrt(tutte[p.k]).toFixed(1)};--cc:${p.cc}"><span>${p.n}</span></a>`).join('');
    $('#conto').innerHTML = `<b>${nf(tot)}</b> ${tot === 1 ? SITO.uno : SITO.tanti}`; $('#azzera').hidden = !Stato.attivi();
    SITO.filtri.forEach(f => { if (f.voci) $('#f-' + f.k).value = Stato[f.k] });
    const c = $('#f-parte'), lib = SITO.filtri.find(f => !f.voci && Stato[f.k]); c.hidden = !lib; if (lib) { c.dataset.k = lib.k; c.textContent = `Solo ${Stato[lib.k]} ×`; c.setAttribute('aria-label', `Togli il filtro ${Stato[lib.k]}`) }
    anima($$('.carta', piani)); nubi(piani); sonda();
  }
  const altre = n => n > 120 ? `Mostrane altre 120, ne restano ${nf(n)}` : `Mostra le ultime ${nf(n)}`;
  strati.addEventListener('click', e => { const b = e.target.closest('[data-solo]'); if (!b || e.ctrlKey || e.metaKey) return; e.preventDefault(); Stato.cambia({ [K]: b.dataset.solo }); $('#filtri').scrollIntoView({ behavior: 'instant' }) });
  piani.addEventListener('error', e => { const a = e.target.closest?.('.carta'); if (a && e.target.tagName === 'IMG') e.target.parentElement.innerHTML = sagoma(icona(PER_Q.get(a.dataset.q))) }, true);
  piani.addEventListener('click', e => {
    const b = e.target.closest('[data-tutti]'); if (b) {
      const id = b.dataset.tutti, sez = b.closest('.piano'), ul = $('.griglia', sez), gia = new Set($$('.carta', ul).map(c => c.dataset.q)), y = scrollY, l = EVENTI.filter(d => d.on && d[K] === id), n = quante(id) + 120; aperti.set(id, n);
      ul.innerHTML = primi(l, n).map(carta).join(''); const c = $$('.carta', ul); c.forEach(x => { if (gia.has(x.dataset.q)) x.classList.add('visto') }); const nuove = c.filter(x => !gia.has(x.dataset.q)); anima(nuove); nubi(ul);
      if (l.length > n) b.textContent = altre(l.length - n); else b.remove(); scrollTo({ top: y, behavior: 'instant' }); nuove[0]?.focus({ preventScroll: true }); return;
    }
    const a = e.target.closest('.carta'); if (a && !e.ctrlKey && !e.metaKey) { e.preventDefault(); apriScheda(PER_Q.get(a.dataset.q), $('.lastra', a)) }
  });
  $('#f-parte').addEventListener('click', e => Stato.cambia({ [e.currentTarget.dataset.k]: '' }));
  $('#azzera').addEventListener('click', () => { Stato.gruppi.clear(); Stato.cambia(Object.fromEntries(CAMPI.map(k => [k, '']))) });
  // sonda: il numero grande segue lo scorrimento
  const ma = $('#ma'), era = $('#era'); let mostra = SITO.sonda.da, bers = mostra, corre = 0, corrente = null;
  const gira = () => { const d = bers - mostra; mostra = Math.abs(d) < .6 || FERMO.matches ? bers : mostra + d * .16; const [a, b] = SITO.sonda.scrivi(mostra); ma.textContent = a; era.textContent = b; corre = mostra === bers ? 0 : requestAnimationFrame(gira) };
  function sonda() {
    const y = innerHeight * .4; let s = null; for (const e of piani.children) { if (!s || e.getBoundingClientRect().top <= y) s = e; else break } if (!s?.dataset.k) return;
    let q = null; for (const c of $$('.carta', s)) { if (c.getBoundingClientRect().top <= y) q = c; else break }
    const v = SITO.sonda.valore(q ? PER_Q.get(q.dataset.q) : EVENTI.find(d => d[K] === s.dataset.k)); if (v != null) bers = v; if (!corre) corre = requestAnimationFrame(gira);
    if (corrente !== s.dataset.k || !$('[aria-current]', colonna)) { corrente = s.dataset.k; $$('a', colonna).forEach(a => a.dataset.i === corrente ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')); strati.style.setProperty('--tinta', PIANI.find(p => p.k === corrente).t) }
  }
  let att = 0; addEventListener('scroll', () => { if (!att) att = requestAnimationFrame(() => { att = 0; sonda() }) }, { passive: true });
  Stato.ascolta.push(disegna); disegna();
}

/* Vero o falso */
{
  const MOT = { '': 'Tutte', ...SITO.motivi }; let m = ''; $('#n-perduti').textContent = LEGGENDE.length;
  const box = $('#motivi'), ul = $('#lista-perduti');
  const dis = () => {
    ul.innerHTML = LEGGENDE.filter(p => !m || p[2] === m).map(p => `<li><b>${esc(p[0])}</b><span>${esc(p[1])}</span></li>`).join('');
    box.innerHTML = Object.entries(MOT).map(([k, n]) => `<button data-m="${k}" aria-pressed="${k === m}">${n} <span>${k ? LEGGENDE.filter(p => p[2] === k).length : LEGGENDE.length}</span></button>`).join('');
  };
  box.addEventListener('click', e => { const x = e.target.closest('[data-m]'); if (x) { m = x.dataset.m; dis(); $(`[data-m="${m}"]`, box).focus() } }); dis();
}
$('#lista-fonti').innerHTML = Object.entries(LUOGHI).map(([t, l]) => `<section><h3>${t}</h3><ul>${l.map(([n, u, d]) => `<li><a href="${u}" target="_blank" rel="noopener">${esc(n)}</a><span>${esc(d)}</span></li>`).join('')}</ul></section>`).join('');

/* Scheda */
const Scheda = $('#scheda'), corpoS = $('#s-corpo'); let attuale = null, provenienza = null;
const lista = (l, f) => `<ul class="vicini">${l.map(x => `<li><button data-vai="${esc(x.q)}" style="--c:${GRUPPI[x.g].c}"><span class="v-img">${figura(x)}</span><b>${esc(x.n)}</b><span>${esc(f(x))}</span></button></li>`).join('')}</ul>`;
const righe = l => `<dl class="s-dati">${l.filter(r => r && r[1]).map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl>`;
const oltre = blocchi => `<section class="s-largo s-oltre"><h3>Per approfondire</h3>${blocchi.filter(b => b[1]).map(([t, l, c = '']) => `<div><h4>${t}</h4><ul class="${c}">${l}</ul></div>`).join('')}</section>`;
function componi(d) {
  const p = EVENTI[d.id - 1], s = EVENTI[d.id + 1], g = GRUPPI[d.g]; corpoS.style.setProperty('--c', g.c);
  corpoS.innerHTML = `<div class="s-barra"><button data-vai="${p ? esc(p.q) : ''}" ${p ? '' : 'disabled'} aria-label="Precedente${p ? ': ' + esc(p.n) : ''}"><span aria-hidden="true">←</span> <b>${p ? esc(p.n) : ''}</b></button><button data-vai="${s ? esc(s.q) : ''}" ${s ? '' : 'disabled'} aria-label="Successiva${s ? ': ' + esc(s.n) : ''}"><b>${s ? esc(s.n) : ''}</b> <span aria-hidden="true">→</span></button><button class="chiudi" data-chiudi aria-label="Chiudi la scheda">Chiudi</button></div>
  <article><header class="s-testa"><p class="s-anno">${esc(SITO.sopra(d))}</p><h2 id="s-nome" class="${d.n.length > 40 ? 'lungo' : ''}" tabindex="-1" style="${corpoNome(d)}">${esc(d.n)}</h2><p class="s-gruppo"><i></i>${g.n}</p></header>${SITO.scheda(d)}</article>`;
}
function apriScheda(d, lastra, storia = true) {
  if (!d) return; const gia = Scheda.open; if (!gia) provenienza = document.activeElement;
  const fai = () => { attuale = d; componi(d); if (!Scheda.open) Scheda.showModal(); Scheda.scrollTop = 0; document.documentElement.classList.add('fermo'); $('#s-nome').focus({ preventScroll: true }) };
  const dopo = () => { if (attuale === d) { nubi(corpoS); SITO.dopo?.(d) } };
  if (lastra && document.startViewTransition && !FERMO.matches) {
    lastra.style.viewTransitionName = 'lastra'; const vt = document.startViewTransition(() => { lastra.style.viewTransitionName = ''; fai(); const f = $('.s-foto'); if (f) f.style.viewTransitionName = 'lastra' });
    vt.ready.catch(() => {}); vt.finished.catch(() => {}).then(() => { const f = $('.s-foto'); if (f) f.style.viewTransitionName = '' }); vt.updateCallbackDone.then(dopo);
  } else { fai(); dopo() }
  if (storia) history[gia ? 'replaceState' : 'pushState']({ s: 1 }, '', '#' + d.q); document.title = `${d.n} · ${SITO.nome}`;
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
  const c = e.target.closest('[data-filtra]'); if (c) { Stato.gruppi.clear(); Stato.cambia({ ...Object.fromEntries(CAMPI.map(k => [k, ''])), [c.dataset.filtra]: c.dataset.valore }); chiudiScheda(); setTimeout(() => $('#filtri').scrollIntoView({ behavior: 'auto' }), 200) }
});
Scheda.addEventListener('keydown', e => { if (!attuale) return; const n = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (n && EVENTI[attuale.id + n]) { e.preventDefault(); apriScheda(EVENTI[attuale.id + n]) } });
Scheda.addEventListener('error', e => { const d = attuale; if (e.target.tagName === 'IMG' && d) { const v = e.target.closest('[data-vai]'); e.target.outerHTML = sagoma(icona(v ? PER_Q.get(v.dataset.vai) : d)) } }, true);
const daIndirizzo = () => { const d = PER_Q.get(decodeURIComponent(location.hash.slice(1))); if (d) apriScheda(d, null, false); else if (Scheda.open) chiudiScheda(false) };
addEventListener('popstate', daIndirizzo); addEventListener('load', daIndirizzo);
