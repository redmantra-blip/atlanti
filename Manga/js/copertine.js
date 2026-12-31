/* Copertina vera, mostrata da Google Libri solo quando qualcuno la chiede. Qui si conservano soltanto i codici ISBN: immagine e collegamento arrivano da Google ogni volta */
window.veraDi = d => window.ISBN?.[d.q]?.length ? `<div class="vera-chiedi"><button data-vera="${d.q}">Mostra la copertina vera</button><p>La copertina arriva da Google Libri. Se tocchi il pulsante il tuo browser si collega a Google, che riceve il tuo indirizzo IP e può usare i suoi cookie. <a href="https://policies.google.com/privacy?hl=it" target="_blank" rel="noopener">Privacy di Google</a></p></div>` : '';

// il servizio di Google risponde con uno script che chiama la funzione indicata
let contaVere = 0;
const chiediGoogle = isbn => new Promise((ok, no) => {
  const nome = 'copertinaVera' + ++contaVere, s = document.createElement('script');
  const fine = (f, x) => { clearTimeout(t); s.remove(); window[nome] = () => {}; f(x) };
  const t = setTimeout(() => fine(no, Error('tempo scaduto')), 12000);
  window[nome] = r => fine(ok, r || {});
  s.onerror = () => fine(no, Error('rete'));
  s.referrerPolicy = 'no-referrer';
  s.src = 'https://books.google.com/books?jscmd=viewapi&bibkeys=' + isbn.map(x => 'ISBN:' + x).join(',') + '&callback=' + nome;
  document.head.append(s);
});
const diGoogle = u => { try { const x = new URL(u); x.protocol = 'https:'; return /(^|\.)google\.[a-z.]{2,6}$/.test(x.hostname) ? x.href : '' } catch { return '' } };
const carica = src => new Promise((ok, no) => {
  const i = new Image(), t = setTimeout(() => no(Error('tempo scaduto')), 12000);
  i.referrerPolicy = 'no-referrer'; i.onload = () => { clearTimeout(t); i.naturalWidth > 20 ? ok(i) : no(Error('vuota')) }; i.onerror = () => { clearTimeout(t); no(Error('immagine')) }; i.src = src;
});

$('#scheda').addEventListener('click', async e => {
  const torna = e.target.closest('[data-inventata]');
  if (torna) { const f = torna.closest('.s-foto'), b = $('#scheda [data-vera]'); f.classList.remove('ha-vera'); $('.vera', f).remove(); if (b) { b.closest('.vera-chiedi').hidden = false; b.focus() } return }
  const b = e.target.closest('[data-vera]'); if (!b || b.disabled) return;
  const d = PER_Q.get(b.dataset.vera), box = b.closest('.vera-chiedi'), foto = $('#scheda .s-foto'), nota = $('p', box); b.dataset.nota ??= nota.innerHTML;
  b.disabled = true; b.textContent = 'La sto cercando…';
  try {
    const r = await chiediGoogle(window.ISBN[d.q]);
    let img, libro;
    for (const i of window.ISBN[d.q]) {
      const x = r['ISBN:' + i], u = x && diGoogle(x.thumbnail_url); if (!u || !diGoogle(x.info_url)) continue;
      try { img = await carica(u); libro = x; break } catch {}
    }
    if (!foto.isConnected) return; // nel frattempo la scheda è cambiata
    if (!img) { box.innerHTML = '<p role="status">Google Libri non ha la copertina di questo manga. Prova con il pulsante qui sotto.</p>'; return }
    img.alt = 'Copertina di un volume di ' + d.n;
    const v = document.createElement('div'); v.className = 'vera'; v.tabIndex = -1;
    v.innerHTML = `<p class="v-link"><a href="${esc(diGoogle(libro.info_url))}" target="_blank" rel="noopener">Vedi questo volume su Google Libri</a><img src="https://books.google.com/googlebooks/images/poweredby.png" width="62" height="30" alt="Powered by Google" referrerpolicy="no-referrer"></p><p class="v-nota">Può essere un’edizione straniera. I diritti sono dell’autore e dell’editore.</p><button data-inventata>Torna a quella inventata</button>`;
    v.prepend(img); foto.append(v); foto.classList.add('ha-vera'); box.hidden = true;
    b.disabled = false; b.textContent = 'Mostra la copertina vera'; nota.innerHTML = b.dataset.nota; nota.removeAttribute('role');
    v.focus({ preventScroll: true }); v.scrollIntoView({ block: 'nearest' });
  } catch {
    if (!b.isConnected) return;
    b.disabled = false; b.textContent = 'Riprova'; nota.setAttribute('role', 'status'); nota.textContent = 'Google Libri non risponde. Controlla la connessione, oppure un blocco della pubblicità che ferma Google.';
  }
});
