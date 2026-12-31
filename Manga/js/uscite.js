/* Calendario delle uscite italiane, con le uscite segnate da chi legge. I segni restano nel suo browser */
{
  const box = $('#uscite'), U = window.USCITE || [], ED = window.EDITORI || [], CH = 'puntoperpunto-uscite';
  const isoDi = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`, OGGI = isoDi(new Date()), data = s => new Date(s + 'T12:00');
  const GIORNI = ['domenica', 'lunedì', 'martedì', 'mercoledì', 'giovedì', 'venerdì', 'sabato'], giorno = (s, a) => { const d = data(s); return `${GIORNI[d.getDay()]} ${d.getDate() === 1 ? '1º' : d.getDate()} ${MESI[d.getMonth() + 1]}${a ? ' ' + d.getFullYear() : ''}` };
  const gr = x => x.q && PER_Q.get(x.q)?.g || 'X', futura = x => x.d >= OGGI, PER = new Map(U.map(x => [x.k, x])); U.forEach(x => x.cerca = piatto(x.t + ' ' + ED[x.e] + ' ' + (x.q ? PER_Q.get(x.q)?.cerca || '' : '')));

  /* I segni: singole uscite (u), serie seguite (s) con il loro nome, uscite tolte a mano da una serie seguita (n) */
  let M = { u: {}, s: {}, n: {} }, salvabile = true;
  const leggi = () => { try { const o = JSON.parse(localStorage.getItem(CH) || '{}'); M = { u: o.u || {}, s: o.s || {}, n: o.n || {} } } catch { salvabile = false } };
  const scrivi = () => { try { localStorage.setItem(CH, JSON.stringify(M)); salvabile = true } catch { salvabile = false } };
  const segnata = x => !!M.u[x.k] || !!M.s[x.s] && !x.v && !M.n[x.k], mie = () => U.filter(x => futura(x) && segnata(x));
  const serie = x => x.q && PER_Q.get(x.q)?.n || x.t.replace(/ \d+( - .*)?$/, '');
  leggi();

  const primi = [...new Set(U.filter(futura).map(x => x.d.slice(0, 7)))], tutti = [...new Set(U.map(x => x.d.slice(0, 7)))]; if (!tutti.length) box.hidden = true;
  const V = { mese: primi[0] || tutti.at(-1), giorno: '', mie: false, ed: '', uno: false, base: false, q: '', quante: 40 };
  const passa = x => (!V.mie || segnata(x)) && (V.ed === '' || x.e === +V.ed) && (!V.uno || x.n === 1 && !x.v) && (!V.base || !x.v) && (!V.q || piatto(V.q).split(/\s+/).every(p => x.cerca.includes(p)));
  const bandiera = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3v18M6 4h12l-3 4.5 3 4.5H6"/></svg>';

  function riga(x, data) {
    const m = segnata(x), s = !!M.s[x.s], d = x.q && PER_Q.get(x.q);
    return `<li class="usc ${m ? 'mia' : ''}" style="--c:${GRUPPI[gr(x)].c}"><button class="segna" data-segna="${x.k}" aria-pressed="${m}" aria-label="${m ? 'Togli il segno a' : 'Segna'} ${esc(x.t)}">${bandiera}</button><div>${d ? `<a class="u-t" href="#${x.q}" data-manga="${x.q}">${esc(x.t)}</a>` : `<b class="u-t">${esc(x.t)}</b>`}<p>${data ? giorno(x.d) + ', ' : ''}<a href="${esc(x.u)}" target="_blank" rel="noopener">${esc(ED[x.e])}</a>${x.p ? `, ${x.p} €` : ''}${x.n === 1 && !x.v ? ' <em>Primo numero</em>' : ''}</p>${m || s ? `<button class="segui" data-segui="${esc(x.s)}" data-nome="${esc(serie(x))}" aria-pressed="${s}">${s ? 'Smetti di seguire la serie' : 'Segui tutta la serie'}</button>` : ''}</div></li>`;
  }
  // un giorno del calendario: un punto per uscita, a spirale come nella vista Genere
  function girasole(l) {
    const n = l.length, r = n > 30 ? 2.5 : n > 9 ? 3 : 3.8, p = r * 1.16; let s = '';
    l.forEach((x, i) => { const a = i * 2.39996, q = p * Math.sqrt(i + .3) * 1.12, m = segnata(x); s += `<circle cx="${(30 + Math.cos(a) * q).toFixed(1)}" cy="${(30 + Math.sin(a) * q).toFixed(1)}" r="${m ? r + .9 : r}" fill="${m ? '#fff6dc' : GRUPPI[gr(x)].c}"/>` });
    return `<svg viewBox="0 0 60 60" aria-hidden="true">${s}</svg>`;
  }
  function mese() {
    const [a, m] = V.mese.split('-').map(Number), vuoti = (new Date(a, m - 1, 1).getDay() + 6) % 7, quanti = new Date(a, m, 0).getDate(), i = tutti.indexOf(V.mese), per = {};
    U.forEach(x => { if (x.d.startsWith(V.mese) && passa(x)) (per[x.d] ??= []).push(x) });
    let s = '<span></span>'.repeat(vuoti);
    for (let g = 1; g <= quanti; g++) { const d = `${V.mese}-${String(g).padStart(2, '0')}`, l = (per[d] || []).sort((x, y) => segnata(y) - segnata(x)), n = l.filter(segnata).length; s += l.length ? `<button data-giorno="${d}" aria-pressed="${V.giorno === d}" class="${d === OGGI ? 'oggi' : ''} ${d < OGGI ? 'passato' : ''} ${n ? 'con' : ''}" aria-label="${giorno(d)}: ${l.length} ${l.length === 1 ? 'uscita' : 'uscite'}${n ? `, ${n} ${n === 1 ? 'segnata' : 'segnate'}` : ''}"><b>${g}</b>${girasole(l)}</button>` : `<span class="${d === OGGI ? 'oggi' : ''}"><b>${g}</b></span>` }
    $('.u-mese', box).innerHTML = `<header><button data-mese="${tutti[i - 1] || ''}" ${i > 0 ? '' : 'disabled'} aria-label="Mese precedente">←</button><h3>${MESI[m]} ${a}</h3><button data-mese="${tutti[i + 1] || ''}" ${i < tutti.length - 1 ? '' : 'disabled'} aria-label="Mese successivo">→</button></header><div class="u-sett" aria-hidden="true">${['L', 'M', 'M', 'G', 'V', 'S', 'D'].map(x => `<i>${x}</i>`).join('')}</div><div class="u-giorni">${s}</div><p class="u-nota">Ogni punto è un’uscita. Tocca un giorno per vedere solo quello.</p>`;
  }
  function elencoUscite() {
    const largo = V.mie || V.q || V.uno, corrente = V.mese === OGGI.slice(0, 7);
    const l = U.filter(x => passa(x) && (V.giorno ? x.d === V.giorno : largo ? futura(x) : x.d.startsWith(V.mese) && (!corrente || futura(x)))), v = l.slice(0, V.quante), giorni = [...new Set(v.map(x => x.d))], tot = {}; l.forEach(x => tot[x.d] = (tot[x.d] || 0) + 1);
    const seg = Object.entries(M.s);
    $('.u-lista', box).innerHTML = (V.giorno ? `<p class="u-solo"><button data-giorno="">← ${largo ? 'Tutti i giorni' : 'Tutto ' + MESI[+V.mese.slice(5)]}</button></p>` : '')
      + (V.mie && seg.length ? `<div class="u-serie"><p>Serie che segui: le prossime uscite si segnano da sole.</p>${seg.map(([k, n]) => `<button data-segui="${esc(k)}" aria-label="Smetti di seguire ${esc(n)}">${esc(n)} <span aria-hidden="true">×</span></button>`).join('')}</div>` : '')
      + (l.length ? giorni.map(d => `<section><h3 class="${d === OGGI ? 'oggi' : ''}">${d === OGGI ? 'Oggi, ' : ''}${giorno(d)}<span>${tot[d]}</span></h3><ul>${v.filter(x => x.d === d).map(x => riga(x)).join('')}</ul></section>`).join('') + (l.length > v.length ? `<button class="altri" data-ancora>Mostra altre ${nf(Math.min(80, l.length - v.length))} uscite</button>` : '')
        : `<p class="nessuno">${V.mie && !V.q && !V.ed && !V.uno ? seg.length ? 'Per ora nessuna uscita in calendario per le serie che segui.' : 'Non hai ancora segnato niente. Tocca la bandierina accanto a un’uscita e la ritrovi qui.' : 'Nessuna uscita con queste scelte.'}</p>`);
  }
  function conti() {
    const n = mie().length; $$('[data-mie-n]').forEach(e => { e.textContent = n ? nf(n) : ''; e.hidden = !n }); $('#u-ics').hidden = !n || !V.mie; $('#u-avviso').hidden = salvabile;
    $$('[data-tab]', box).forEach(b => b.setAttribute('aria-pressed', (b.dataset.tab === 'mie') === V.mie)); $('#u-uno').setAttribute('aria-pressed', V.uno); $('#u-base').setAttribute('aria-pressed', V.base);
  }
  const disegna = () => { mese(); elencoUscite(); conti() };

  // nella scheda di un manga: le sue uscite, con la stessa bandierina
  window.usciteDi = d => { const l = U.filter(x => x.q === d.q && futura(x)); return l.length || M.s[d.q] ? `<section class="s-largo" id="s-uscite"><h3>Prossime uscite in Italia</h3>${l.length ? `<ul class="u-scheda">${l.slice(0, 12).map(x => riga(x, true)).join('')}</ul>` : `<p>Segui questa serie, ma per ora non c’è nessuna uscita in calendario. <button class="segui" data-segui="${esc(d.q)}">Smetti</button></p>`}</section>` : '' };
  function rifai(k) {
    const a = document.activeElement, dove = a?.closest?.('#s-uscite') ? '#s-uscite' : '.u-lista', chiave = a?.dataset?.segna ? `[data-segna="${a.dataset.segna}"]` : ''; disegna();
    if (attuale && Scheda.open) { const s = $('#s-uscite'); if (s) s.outerHTML = usciteDi(attuale) }
    if (chiave) $(`${dove} ${chiave}`)?.focus({ preventScroll: true });
  }
  document.addEventListener('click', e => {
    const s = e.target.closest('[data-segna]'), f = e.target.closest('[data-segui]');
    if (s) { const x = PER.get(s.dataset.segna); if (!x) return; if (segnata(x)) { delete M.u[x.k]; if (M.s[x.s] && !x.v) M.n[x.k] = 1 } else { delete M.n[x.k]; if (!M.s[x.s] || x.v) M.u[x.k] = x.d } }
    else if (f) { const k = f.dataset.segui; if (M.s[k]) { delete M.s[k]; U.forEach(x => { if (x.s === k) delete M.n[x.k] }) } else { M.s[k] = f.dataset.nome; U.forEach(x => { if (x.s === k) delete M.n[x.k] }) } }
    else return;
    scrivi(); rifai();
  });
  box.addEventListener('click', e => {
    const t = e.target, g = t.closest('[data-giorno]'), m = t.closest('[data-mese]'), b = t.closest('[data-tab]'), a = t.closest('[data-manga]');
    if (a && !e.ctrlKey && !e.metaKey) { e.preventDefault(); return apriScheda(PER_Q.get(a.dataset.manga)) }
    if (t.closest('[data-ancora]')) { V.quante += 80; return elencoUscite() }
    if (g) { V.giorno = V.giorno === g.dataset.giorno ? '' : g.dataset.giorno; V.quante = V.giorno ? 200 : 40; disegna(); const l = $('.u-lista', box); if (l.getBoundingClientRect().top < 60 || innerWidth < 1001 && V.giorno) l.scrollIntoView({ block: 'start' }); else if (V.giorno) $(`[data-giorno="${V.giorno}"]`, box)?.focus({ preventScroll: true }); return }
    if (m?.dataset.mese) { const verso = m.getAttribute('aria-label'); V.mese = m.dataset.mese; V.giorno = ''; V.quante = 40; disegna(); $(`[aria-label="${verso}"]`, box)?.focus({ preventScroll: true }); return }
    if (b) { V.mie = b.dataset.tab === 'mie'; V.giorno = ''; V.quante = 40; const p = V.mie && mie()[0]; if (p) V.mese = p.d.slice(0, 7); return disegna() }
    if (t.closest('#u-uno')) { V.uno = !V.uno; V.giorno = ''; return disegna() } if (t.closest('#u-base')) { V.base = !V.base; V.giorno = ''; return disegna() }
    if (t.closest('#u-ics')) scarica();
  });
  const sel = $('#u-ed'); const nEd = {}; U.forEach(x => { if (futura(x)) nEd[x.e] = (nEd[x.e] || 0) + 1 }); sel.innerHTML = '<option value="">Tutti</option>' + ED.map((n, i) => [n, i]).filter(x => nEd[x[1]]).map(([n, i]) => `<option value="${i}">${esc(n)} (${nEd[i]})</option>`).join('');
  sel.addEventListener('change', () => { V.ed = sel.value; V.giorno = ''; V.quante = 40; disegna() });
  $('#u-cerca').addEventListener('input', e => { V.q = e.target.value.trim(); V.giorno = ''; V.quante = 40; const p = V.q && U.find(x => futura(x) && passa(x)); if (p) V.mese = p.d.slice(0, 7); disegna() });
  addEventListener('storage', e => { if (e.key === CH || e.key === null) { leggi(); rifai() } });

  // un file che i calendari di telefono e computer sanno aprire: un evento al giorno, con le uscite segnate
  function scarica() {
    const p = s => s.replace(/[\\;,]/g, '\\$&').replace(/\n/g, '\\n'), piega = r => { const o = [], b = new TextEncoder(); let c = ''; for (const x of r) { if (b.encode(c + x).length > 72) { o.push(c); c = ' ' } c += x } o.push(c); return o.join('\r\n') }, per = {}; mie().forEach(x => (per[x.d] ??= []).push(x));
    const ora = new Date().toISOString().replace(/[-:]|\.\d+/g, ''), ev = Object.entries(per).map(([d, l]) => { const dopo = data(d); dopo.setDate(dopo.getDate() + 1); return ['BEGIN:VEVENT', `UID:${d}-manga@puntoperpunto.net`, `DTSTAMP:${ora}`, `DTSTART;VALUE=DATE:${d.replace(/-/g, '')}`, `DTEND;VALUE=DATE:${isoDi(dopo).replace(/-/g, '')}`, 'SUMMARY:' + p(l.length === 1 ? 'Esce ' + l[0].t : `Escono ${l.length} manga: ${l.map(x => x.t).join(', ')}`), 'DESCRIPTION:' + p(l.map(x => `${x.t} (${ED[x.e]}${x.p ? `, ${x.p} €` : ''})`).join('\n')), 'TRANSP:TRANSPARENT', 'END:VEVENT'].map(piega).join('\r\n') });
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Punto per punto//Manga//IT', ...ev, 'END:VCALENDAR', ''].join('\r\n')], { type: 'text/calendar' })); a.download = 'manga-in-uscita.ics'; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4e3);
  }
  $('#u-n').textContent = nf(U.filter(futura).length); if (window.USCITE_DEL) $('#u-del').textContent = giorno(USCITE_DEL, 1).replace(/^\S+ /, ''); disegna();
}
