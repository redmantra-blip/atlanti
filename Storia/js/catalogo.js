/* Catalogo per epoche */
{
  const piani = $('#piani'), colonna = $('#colonna'), PRIMI = 15, aperti = new Set(); let eraPrima = '';
  $('#f-continente').insertAdjacentHTML('beforeend', CONTINENTI.map(c => `<option>${c}</option>`).join(''));
  $('#f-periodo').insertAdjacentHTML('beforeend', EPOCHE.map(e => `<optgroup label="${e[1]}"><option value="${e[0]}">${e[1]}, tutta</option>${PIANI.filter(p => p.p === e).map(p => `<option value="${p.k}">${p.n}</option>`).join('')}</optgroup>`).join(''));
  const quanti = {}; EVENTI.forEach(d => quanti[d.t] = (quanti[d.t] || 0) + 1);
  $('#f-tipo').insertAdjacentHTML('beforeend', Object.entries(TIPI).filter(([k]) => quanti[k] > 9).sort((a, b) => (a[0] === 'c') - (b[0] === 'c') || a[1][1].localeCompare(b[1][1], 'it')).map(([k, t]) => `<option value="${k}">${t[1]} (${quanti[k]})</option>`).join(''));

  const carta = d => `<li><a class="carta" href="#${d.q}" data-q="${d.q}" style="--c:${GRUPPI[d.g].c}">
    <span class="lastra">${d.i ? `<img loading="lazy" decoding="async" src="${foto(d)}" alt="">` : sagoma(icona(d))}</span>
    <strong style="${corpoNome(d)}">${esc(d.n)}</strong>
    <span class="senso">${quandoBreve(d)}</span>
    <span class="dati">${[tipo(d), d.L > 1 && giorni(d.L), d.cc && paese(d.cc)].filter(Boolean).join(' · ')}</span></a></li>`;

  const osserva = new IntersectionObserver(v => v.forEach(e => { if (e.isIntersecting) { e.target.classList.add('visto'); osserva.unobserve(e.target) } }), { rootMargin: '0px 0px -8% 0px' });
  // i più noti prima, ma poi in ordine di data: si legge come un racconto
  const scegliPrimi = (l, tutti) => tutti ? l : [...l].sort((a, b) => b.r - a.r).slice(0, PRIMI * (Stato.periodo ? Stato.periodo[0] === 'p' ? 5 : 2 : 1)).sort((a, b) => a.id - b.id);

  function disegna() {
    if (Stato.periodo !== eraPrima) { eraPrima = Stato.periodo; aperti.clear() }
    const per = new Map(PIANI.map(p => [p, []])), tutte = new Map(PIANI.map(p => [p, 0])); let tot = 0; { const k = Stato.periodo; Stato.periodo = ''; for (const d of EVENTI) if (Stato.passa(d)) tutte.set(d.piano, tutte.get(d.piano) + 1); Stato.periodo = k }
    for (const d of EVENTI) if (d.on) { per.get(d.piano).push(d); tot++ }
    const pieni = PIANI.filter(p => per.get(p).length);
    piani.innerHTML = pieni.map(p => {
      const l = per.get(p), id = PIANI.indexOf(p), v = scegliPrimi(l, aperti.has(id));
      return `<section class="piano" id="p${id}" data-i="${id}" data-p="${p.p[0]}"><header><h3>${p.n}</h3>${Stato.periodo === p.k ? '' : `<button class="solo" data-solo="${p.k}">Vedi solo questa epoca</button>`}<p>${p.p[1]}, ${p.a > OGGI ? `dal ${anno(p.da)} a oggi` : `dal ${anno(p.da)} al ${anno(p.a)}`.replace(/\.$/, '')}. <b>${nf(l.length)}</b> ${l.length === 1 ? 'evento' : 'eventi'}</p></header>
        <ul class="griglia">${v.map(carta).join('')}</ul>${l.length > v.length ? `<button class="altri" data-tutti="${id}">Mostra tutti i ${nf(l.length)} eventi</button>` : ''}</section>`;
    }).join('') || `<p class="nessuno">Nessun evento corrisponde a questi filtri. Togline uno per allargare la ricerca.</p>`;
    colonna.innerHTML = (Stato.periodo ? '<button data-solo="">← Tutte le epoche</button>' : '') + PIANI.filter(p => tutte.get(p)).map(p => `<a href="#p${PIANI.indexOf(p)}" data-i="${PIANI.indexOf(p)}" data-solo="${p.k}" data-p="${p.p[0]}" style="--h:${Math.sqrt(tutte.get(p)).toFixed(1)}"><span>${p.n}</span></a>`).join('');
    $('#conto').innerHTML = `<b>${nf(tot)}</b> ${tot === 1 ? 'evento' : 'eventi'}`; $('#azzera').hidden = !Stato.attivi();
    for (const k of ['periodo', 'tipo', 'continente']) $('#f-' + k).value = Stato[k];
    const c = $('#f-parte'); c.hidden = !Stato.parte; c.textContent = `Solo ${Stato.parte} ×`; c.setAttribute('aria-label', `Togli il filtro ${Stato.parte}`);
    anima($$('.carta', piani)); sonda();
  }
  // un clic su un'epoca la isola, anche nell'atlante
  $('#strati').addEventListener('click', e => { const b = e.target.closest('[data-solo]'); if (!b || e.ctrlKey || e.metaKey) return; e.preventDefault(); Stato.cambia({ periodo: b.dataset.solo }); $('#filtri').scrollIntoView({ behavior: 'instant' }) });
  const anima = l => l.forEach((e, i) => { e.style.setProperty('--r', i % 5 * 60 + 'ms'); osserva.observe(e) });
  piani.addEventListener('error', e => { const a = e.target.closest?.('.carta'); if (a && e.target.tagName === 'IMG') e.target.parentElement.innerHTML = sagoma(icona(PER_Q.get(a.dataset.q))) }, true);
  piani.addEventListener('click', e => {
    const b = e.target.closest('[data-tutti]'); if (b) {
      const id = +b.dataset.tutti, ul = $('.griglia', b.closest('.piano')), gia = new Set($$('.carta', ul).map(c => c.dataset.q)), y = scrollY;
      aperti.add(id); ul.innerHTML = EVENTI.filter(d => d.on && d.piano === PIANI[id]).map(carta).join('');
      const l = $$('.carta', ul); l.forEach(c => { if (gia.has(c.dataset.q)) c.classList.add('visto') }); anima(l.filter(c => !gia.has(c.dataset.q))); b.remove(); scrollTo({ top: y, behavior: 'instant' }); l[0]?.focus({ preventScroll: true }); return;
    }
    const a = e.target.closest('.carta'); if (a && !e.ctrlKey && !e.metaKey) { e.preventDefault(); apriScheda(PER_Q.get(a.dataset.q), $('.lastra', a)) }
  });
  for (const k of ['periodo', 'tipo', 'continente']) $('#f-' + k).addEventListener('change', e => Stato.cambia({ [k]: e.target.value }));
  $('#f-parte').addEventListener('click', () => Stato.cambia({ parte: '' }));
  $('#azzera').addEventListener('click', () => { Stato.gruppi.clear(); Stato.cambia({ periodo: '', tipo: '', continente: '', parte: '' }) });

  // sonda: il contatore attraversa gli anni insieme allo scorrimento
  const ma = $('#ma'), era = $('#era'); let mostra = -2000, bers = -2000, corre = 0, corrente = null;
  const scrivi = () => { const y = Math.round(mostra) || 1; ma.textContent = Math.abs(y); era.textContent = y < 0 ? 'avanti Cristo' : 'dopo Cristo' };
  const gira = () => { const d = bers - mostra; mostra = Math.abs(d) < .6 || FERMO.matches ? bers : mostra + d * .16; scrivi(); corre = mostra === bers ? 0 : requestAnimationFrame(gira) };
  function sonda() {
    const y = innerHeight * .4, sez = $$('.piano', piani); let s = sez[0]; for (const e of sez) { if (e.getBoundingClientRect().top <= y) s = e; else break } if (!s) return;
    const p = PIANI[s.dataset.i], carte = $$('.carta', s); let q = null; for (const c of carte) { if (c.getBoundingClientRect().top <= y) q = c; else break }
    bers = q ? PER_Q.get(q.dataset.q).y : p.da; if (!corre) corre = requestAnimationFrame(gira);
    if (corrente !== s.dataset.i || !$('[aria-current]', colonna)) { corrente = s.dataset.i; $$('a', colonna).forEach(a => a.dataset.i === corrente ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')); $('#strati').dataset.p = p.p[0] }
  }
  let att = 0; addEventListener('scroll', () => { if (!att) att = requestAnimationFrame(() => { att = 0; sonda() }) }, { passive: true });
  Stato.ascolta.push(disegna); disegna();
}

/* La storia che non è successa */
{
  const MOT = { '': 'Tutte', l: 'Leggende antiche', i: 'Inventate dopo', f: 'Falsi e imbrogli', d: 'Frasi mai dette' }; let m = '';
  $('#n-perduti').textContent = LEGGENDE.length;
  const box = $('#motivi'), ul = $('#lista-perduti');
  const dis = () => {
    ul.innerHTML = LEGGENDE.filter(p => !m || p[2] === m).map(p => `<li><b>${esc(p[0])}</b><span>${esc(p[1])}</span></li>`).join('');
    box.innerHTML = Object.entries(MOT).map(([k, n]) => `<button data-m="${k}" aria-pressed="${k === m}">${n} <span>${k ? LEGGENDE.filter(p => p[2] === k).length : LEGGENDE.length}</span></button>`).join('');
  };
  box.addEventListener('click', e => { const x = e.target.closest('[data-m]'); if (x) { m = x.dataset.m; dis(); $(`[data-m="${m}"]`, box).focus() } }); dis();
}

/* Dove cercare ancora */
$('#lista-fonti').innerHTML = Object.entries(LUOGHI).map(([t, l]) => `<section><h3>${t}</h3><ul>${l.map(([n, u, d]) => `<li><a href="${u}" target="_blank" rel="noopener">${esc(n)}</a><span>${esc(d)}</span></li>`).join('')}</ul></section>`).join('');
$('#n-archivi').textContent = nf(EVENTI.filter(d => d.fo).length);
