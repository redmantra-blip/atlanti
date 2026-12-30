/* Catalogo a strati */
{
  const piani = $('#piani'), colonna = $('#colonna'), PRIMI = 15, aperti = new Set();
  $('#f-continente').insertAdjacentHTML('beforeend', Object.keys(CONTINENTI).map(c => `<option>${c}</option>`).join(''));

  const carta = d => `<li><a class="carta" href="#${encodeURIComponent(d.n)}" data-n="${esc(d.n)}" style="--c:${GRUPPI[d.g].c}">
    <span class="lastra">${d.i ? `<img loading="lazy" decoding="async" src="${foto(d, 330)}" alt="">` : sagoma(SOTTO[d.k][2])}</span>
    <strong style="${corpoNome(d)}">${esc(d.n)}</strong>
    <span class="senso">${esc(d.e || SOTTO[d.k][0])}</span>
    <span class="dati">${[fascia(d.a) + ' Ma', d.l && metri(d.l), d.cc[0] && paese(d.cc[0])].filter(Boolean).join(' · ')}</span></a></li>`;

  const osserva = new IntersectionObserver(v => v.forEach(e => { if (e.isIntersecting) { e.target.classList.add('visto'); osserva.unobserve(e.target) } }), { rootMargin: '0px 0px -8% 0px' });

  function disegna() {
    const per = new Map(PIANI.map(p => [p, []])); let tot = 0;
    for (const d of GENERI) if (d.on) { per.get(d.piano).push(d); tot++ }
    const pieni = PIANI.filter(p => per.get(p).length);
    piani.innerHTML = pieni.map(p => {
      const l = per.get(p).sort((a, b) => b.r - a.r), id = PIANI.indexOf(p), tutti = aperti.has(id), v = tutti ? l : l.slice(0, PRIMI);
      return `<section class="piano" id="p${id}" data-i="${id}" data-p="${p.p[0]}"><header><h3>${p.n}</h3><p>${p.p[1]}, da ${nf(p.da)} a ${nf(p.a)} milioni di anni fa. <b>${l.length}</b> ${l.length === 1 ? 'genere' : 'generi'}</p></header>
        <ul class="griglia">${v.map(carta).join('')}</ul>${l.length > v.length ? `<button class="altri" data-tutti="${id}">Mostra tutti i ${l.length} generi</button>` : ''}</section>`;
    }).join('') || `<p class="nessuno">Nessun dinosauro corrisponde a questi filtri. Togline uno per allargare la ricerca.</p>`;
    colonna.innerHTML = pieni.map(p => `<a href="#p${PIANI.indexOf(p)}" data-i="${PIANI.indexOf(p)}" data-p="${p.p[0]}" style="--h:${Math.sqrt(per.get(p).length).toFixed(1)}"><span>${p.n}</span></a>`).join('');
    $('#conto').innerHTML = `<b>${nf(tot)}</b> ${tot === 1 ? 'genere' : 'generi'}`; $('#azzera').hidden = !Stato.attivi();
    $('#f-periodo').value = Stato.periodo; $('#f-dieta').value = Stato.dieta; $('#f-continente').value = Stato.continente;
    const c = $('#f-clade'); c.hidden = !Stato.clade; c.textContent = `Solo ${Stato.clade} ×`; c.setAttribute('aria-label', `Togli il filtro ${Stato.clade}`);
    $$('.carta', piani).forEach((e, i) => { e.style.setProperty('--r', i % 5 * 60 + 'ms'); osserva.observe(e) });
    sonda();
  }
  piani.addEventListener('error', e => { const a = e.target.closest?.('.carta'); if (a && e.target.tagName === 'IMG') e.target.parentElement.innerHTML = sagoma(SOTTO[PER_NOME.get(a.dataset.n).k][2]) }, true);
  piani.addEventListener('click', e => {
    const b = e.target.closest('[data-tutti]'); if (b) {
      const id = +b.dataset.tutti, sez = b.closest('.piano'), ul = $('.griglia', sez), l = GENERI.filter(d => d.on && d.piano === PIANI[id]).sort((x, y) => y.r - x.r).slice(PRIMI);
      aperti.add(id); ul.insertAdjacentHTML('beforeend', l.map(carta).join('')); $$('.carta', ul).slice(PRIMI).forEach((c, i) => { c.style.setProperty('--r', i % 5 * 60 + 'ms'); osserva.observe(c) }); $$('.carta', ul)[PRIMI]?.focus({ preventScroll: true }); b.remove(); return;
    }
    const a = e.target.closest('.carta'); if (a && !e.ctrlKey && !e.metaKey) { e.preventDefault(); apriScheda(PER_NOME.get(a.dataset.n), $('.lastra', a)) }
  });
  for (const [id, k] of [['periodo', 'periodo'], ['dieta', 'dieta'], ['continente', 'continente']]) $('#f-' + id).addEventListener('change', e => Stato.cambia({ [k]: e.target.value }));
  $('#f-clade').addEventListener('click', () => Stato.cambia({ clade: '' }));
  $('#azzera').addEventListener('click', () => { Stato.gruppi.clear(); Stato.cambia({ periodo: '', dieta: '', continente: '', clade: '' }) });

  // sonda: il contatore scende nel tempo insieme allo scorrimento
  const ma = $('#ma'); let mostra = 247, bers = 247, corre = 0, corrente = null;
  const gira = () => { const d = bers - mostra; mostra = Math.abs(d) < .05 || FERMO.matches ? bers : mostra + d * .16; ma.textContent = Math.round(mostra); corre = mostra === bers ? 0 : requestAnimationFrame(gira) };
  function sonda() {
    const y = innerHeight * .4, sez = $$('.piano', piani); let s = sez[0]; for (const e of sez) { if (e.getBoundingClientRect().top <= y) s = e; else break } if (!s) return;
    const r = s.getBoundingClientRect(), p = PIANI[s.dataset.i], k = clamp((y - r.top) / r.height, 0, 1); bers = p.da + (p.a - p.da) * k; if (!corre) corre = requestAnimationFrame(gira);
    if (corrente !== s.dataset.i || !$('[aria-current]', colonna)) { corrente = s.dataset.i; $$('a', colonna).forEach(a => a.dataset.i === corrente ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')); $('#strati').dataset.p = p.p[0] }
  }
  let att = 0; addEventListener('scroll', () => { if (!att) att = requestAnimationFrame(() => { att = 0; sonda() }) }, { passive: true });
  Stato.ascolta.push(disegna); disegna();
}

/* Nomi perduti */
{
  const MOT = { '': 'Tutti', s: 'Doppioni', n: 'Mai pubblicati', x: 'Non erano dinosauri', p: 'Nome già preso' }; let m = '', tutti = false;
  $('#n-perduti').textContent = PERDUTI.length;
  const box = $('#motivi'), ul = $('#lista-perduti'), b = $('#altri-perduti');
  const dis = () => {
    const l = PERDUTI.filter(p => !m || p[2] === m), v = tutti ? l : l.slice(0, 48);
    ul.innerHTML = v.map(p => `<li data-k="${p[2]}"><em>${esc(p[0])}</em><span>${esc(p[1])}</span></li>`).join(''); b.hidden = v.length === l.length; b.textContent = `Mostra tutti i ${l.length} nomi`;
    box.innerHTML = Object.entries(MOT).map(([k, n]) => `<button data-m="${k}" aria-pressed="${k === m}">${n} <span>${k ? PERDUTI.filter(p => p[2] === k).length : PERDUTI.length}</span></button>`).join('');
  };
  box.addEventListener('click', e => { const x = e.target.closest('[data-m]'); if (x) { m = x.dataset.m; dis(); $(`[data-m="${m}"]`, box).focus() } }); b.addEventListener('click', () => { tutti = true; dis() }); dis();
  $('#crediti-sagome').innerHTML = CREDITI_SAGOME.map(([n, a, u]) => `${esc(n)}: ${esc(a)} (<a href="${esc(u)}">${/zero|mark/.test(u) ? 'pubblico dominio' : /by-sa/.test(u) ? 'CC BY-SA' : 'CC BY'}</a>)`).join('; ') + '. Tutte da PhyloPic.';
}
