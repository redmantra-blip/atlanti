/* Fumetti: vocabolari, date e ritratti */
const GRUPPI = { M: { n: 'Marvel', c: '#dd4b32' }, D: { n: 'DC', c: '#4a7fe0' } };
for (const g of Object.values(GRUPPI)) g.rgb = rgbDi(g.c);
const PIANI = [
  { k: 'O', n: 'Età dell’oro', d: 'Dal 1935 al 1955: nascono i supereroi', da: 1935, a: 1956, cc: '#97753a', t: '#17140d' },
  { k: 'A', n: 'Età dell’argento', d: 'Dal 1956 al 1969: tornano gli eroi, con più problemi', da: 1956, a: 1970, cc: '#7d7a6c', t: '#141412' },
  { k: 'B', n: 'Età del bronzo', d: 'Dal 1970 al 1984: storie più cupe e più vicine alla realtà', da: 1970, a: 1985, cc: '#a4573f', t: '#17110e' },
  { k: 'C', n: 'Età moderna', d: 'Dal 1985 al 1999: grandi crisi, antieroi e copertine speciali', da: 1985, a: 2000, cc: '#85517f', t: '#161216' },
  { k: 'D', n: 'Dal 2000 in poi', d: 'Nuove generazioni, reboot e film', da: 2000, a: 2027, cc: '#3f7f92', t: '#0d1517' },
];
const PER_K = Object.fromEntries(PIANI.map(p => [p.k, p])), SCHIERA = { b: 'Buoni', n: 'Neutrali', c: 'Cattivi' }, UNO = { b: 'dalla parte dei buoni', n: 'neutrale', c: 'dalla parte dei cattivi' };
const MESI = ['', 'gennaio', 'febbraio', 'marzo', 'aprile', 'maggio', 'giugno', 'luglio', 'agosto', 'settembre', 'ottobre', 'novembre', 'dicembre'];
EVENTI.forEach((d, i) => {
  d.id = i; d.a ??= 0; d.s ??= 0; d.al ??= ''; d.sq ??= []; d.cr = (d.cr || []).map(x => AUTORI[x]); d.pw ??= []; d.r = d.a + (d.w ? 20 : 0); d.ep = PIANI.find(p => d.y < p.a).k; d.T = d.y + ((d.mm || 6) - .5) / 12;
  d.cerca = piatto(`${d.n} ${d.rn || ''} ${d.t.replace(/ \(.*/, '')} ${d.w || ''} ${GRUPPI[d.g].n}`);
});
const corpoNome = d => largoNome((Math.log(d.a + 1) - 1.4) / 6);
const icona = () => 'domino-mask', nubi = () => {};
const inchiostro = '#17120f';

/* Ritratto inventato: dice solo ciò che dicono i dati. Capelli e occhi hanno il loro colore, la mascherina è un'identità segreta, le sopracciglia oblique un cattivo */
function ritratto(d) {
  const r = n => caso(d.q + n), h = d.h, donna = d.x === 'f', calvo = h === 0, cap = h || '#5b5650', pelle = d.sk || '#efe6d2', w = 13.5 + r(1) * 2.5, alt = 17 + r(2) * 2.5, cx = 50, cy = 36, k = Math.floor(r(3) * 3), occ = d.e || inchiostro, sp = 24 + r(4) * 8 + (donna ? -4 : 2);
  const dietro = calvo ? '' : donna ? [`M${cx - w - 5} ${cy}C${cx - w - 8} ${cy - 30} ${cx + w + 8} ${cy - 30} ${cx + w + 5} ${cy}L${cx + w + 8} 66H${cx - w - 8}Z`, `M${cx - w - 4} ${cy}C${cx - w - 6} ${cy - 28} ${cx + w + 6} ${cy - 28} ${cx + w + 4} ${cy}V${cy + 17}H${cx - w - 4}Z`, `M${cx - w - 3} ${cy + 2}C${cx - w - 9} ${cy - 30} ${cx + w + 9} ${cy - 30} ${cx + w + 3} ${cy + 2}C${cx + w + 16} ${cy + 10} ${cx + w + 6} ${cy + 24} ${cx + w + 12} 62H${cx - w - 12}C${cx - w - 6} ${cy + 24} ${cx - w - 16} ${cy + 10} ${cx - w - 3} ${cy + 2}Z`][k] : '';
  const davanti = calvo ? '' : [`M${cx - w - 1.5} ${cy - 3}C${cx - w - 2} ${cy - 27} ${cx + w + 2} ${cy - 27} ${cx + w + 1.5} ${cy - 3}C${cx + w - 3} ${cy - 12} ${cx + 4} ${cy - 13} ${cx - 5} ${cy - 11}C${cx - w + 2} ${cy - 9} ${cx - w} ${cy - 6} ${cx - w - 1.5} ${cy - 3}Z`, `M${cx - w - 1.5} ${cy - 2}L${cx - w - 3} ${cy - 16}L${cx - 6} ${cy - 22}L${cx + 2} ${cy - 26}L${cx + 9} ${cy - 21}L${cx + w + 3} ${cy - 16}L${cx + w + 1.5} ${cy - 2}L${cx + w - 4} ${cy - 10}L${cx + 3} ${cy - 8}L${cx - 3} ${cy - 12}L${cx - w + 4} ${cy - 9}Z`, `M${cx - w - 1.5} ${cy - 3}C${cx - w} ${cy - 25} ${cx + w - 2} ${cy - 27} ${cx + w + 1.5} ${cy - 4}C${cx + w - 6} ${cy - 9} ${cx + 1} ${cy - 8} ${cx - w + 6} ${cy - 13}C${cx - w + 2} ${cy - 10} ${cx - w} ${cy - 6} ${cx - w - 1.5} ${cy - 3}Z`][k];
  const ox = w * .43, oy = cy + 1, incl = d.al === 'c' ? 2.6 : d.al === 'b' ? -.6 : .6, bocca = d.al === 'c' ? `M${cx - 5} ${cy + 10.5}Q${cx + 1} ${cy + 9} ${cx + 5.5} ${cy + 11.6}` : d.al === 'b' ? `M${cx - 5} ${cy + 10}Q${cx} ${cy + 12.6} ${cx + 5} ${cy + 10}` : `M${cx - 4.5} ${cy + 10.8}H${cx + 4.5}`;
  const o = s => `<ellipse cx="${cx + s * ox}" cy="${oy}" rx="3.5" ry="${d.al === 'c' ? 1.9 : 2.5}" fill="#fffdf6"/><circle cx="${cx + s * ox}" cy="${oy}" r="${d.e ? 1.85 : 1.5}" fill="${occ}"/>`;
  return `<svg class="ritratto" viewBox="0 0 100 75" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="100" height="75" fill="url(#rete${Math.floor(r(5) * 3)})"/>${dietro ? `<path d="${dietro}" fill="${cap}" stroke="${inchiostro}" stroke-width="1.4"/>` : ''}<path d="M${cx - sp} 76C${cx - sp} 62 ${cx - 14} 60 ${cx - 6} 57H${cx + 6}C${cx + 14} 60 ${cx + sp} 62 ${cx + sp} 76Z" fill="${inchiostro}"/><path d="M${cx - 5.5} ${cy + 10}H${cx + 5.5}V60Q${cx} 64 ${cx - 5.5} 60Z" fill="${pelle}" stroke="${inchiostro}" stroke-width="1.2"/><path d="M${cx - w} ${cy - 5}C${cx - w} ${cy - 24} ${cx + w} ${cy - 24} ${cx + w} ${cy - 5}C${cx + w} ${cy + alt - 6} ${cx + 6} ${cy + alt} ${cx} ${cy + alt}C${cx - 6} ${cy + alt} ${cx - w} ${cy + alt - 6} ${cx - w} ${cy - 5}Z" fill="${pelle}" stroke="${inchiostro}" stroke-width="1.4"/>${davanti ? `<path d="${davanti}" fill="${cap}" stroke="${inchiostro}" stroke-width="1.2" stroke-linejoin="round"/>` : ''}${d.id_ ? `<path d="M${cx - w - .5} ${cy - 3}Q${cx - ox} ${cy - 6} ${cx} ${cy - 2.5}Q${cx + ox} ${cy - 6} ${cx + w + .5} ${cy - 3}Q${cx + w - 1} ${cy + 6.5} ${cx + ox} ${cy + 6}Q${cx + 2} ${cy + 5} ${cx} ${cy + 2.5}Q${cx - 2} ${cy + 5} ${cx - ox} ${cy + 6}Q${cx - w + 1} ${cy + 6.5} ${cx - w - .5} ${cy - 3}Z" fill="${inchiostro}"/>` : `<path d="M${cx - ox - 4} ${oy - 5.2 - incl * .5}L${cx - ox + 4} ${oy - 5.2 + incl * .7}M${cx + ox + 4} ${oy - 5.2 - incl * .5}L${cx + ox - 4} ${oy - 5.2 + incl * .7}" stroke="${inchiostro}" stroke-width="1.7" stroke-linecap="round"/>`}${o(-1)}${o(1)}<path d="${bocca}" fill="none" stroke="${inchiostro}" stroke-width="1.5" stroke-linecap="round"/></svg>`;
}

/* Pochi personaggi hanno un'immagine libera: statue, attori, vecchie copertine. FOTO: scheda → [didascalia, autore, licenza, pagina d'origine] */
const conFoto = (d, p = '') => `<img class="vera" src="img/${d.q}${p}.webp" alt="" loading="lazy" decoding="async">`;
const figura = d => FOTO[d.q] ? conFoto(d, '-p') : ritratto(d), perLente = d => FOTO[d.q] ? `img/${d.q}-p.webp` : ritratto(d);
const quando = d => `${d.mm ? MESI[d.mm] + ' ' : ''}${d.y}`;
const minuscola = s => s[0].toLowerCase() + s.slice(1);

function prosa(d) {
  const t = d.w && window.TESTI?.[d.w], ed = GRUPPI[d.g].n, sq = d.sq.slice(0, 4).map(i => SQUADRE[i]), p = d.pw.map(i => POTERI[i]);
  const nostro = `<p>${esc(d.n)}${d.rn ? `, vero nome ${esc(d.rn)},` : ''} appare per la prima volta${d.f ? ` in <i>${esc(d.f)}</i>` : ''}, ${d.mm ? '' : 'nel '}${quando(d)}. È un personaggio ${ed}${d.al ? ' ' + UNO[d.al] : ''}.${d.cr.length ? ` Creato da ${esc(elenca(d.cr))}.` : ''}</p>${sq.length ? `<p>Ha fatto parte di ${esc(elenca(sq))}.</p>` : ''}${p.length ? `<p>Fra i suoi poteri: ${elenca(p)}.</p>` : ''}`;
  return t ? `${piatto(d.w).replace(/ \(.*/, '') !== piatto(d.n) ? `<h3>${esc(d.w)}</h3>` : ''}${t.split('\n').map(x => `<p>${esc(x)}</p>`).join('')}<p class="s-fonte"><a href="https://it.wikipedia.org/wiki/${encodeURIComponent(d.w.replace(/ /g, '_'))}" target="_blank" rel="noopener">Leggi la voce completa su Wikipedia</a></p>` : nostro;
}
/* Quante volte appare rispetto agli altri: posto in classifica */
const POSTO = { tutti: new Map(), M: new Map(), D: new Map() }; { const l = [...EVENTI].sort((a, b) => b.a - a.a); l.forEach((d, i) => POSTO.tutti.set(d.id, i + 1)); for (const g of 'MD') l.filter(d => d.g === g).forEach((d, i) => POSTO[g].set(d.id, i + 1)) }
const MASSIMO = Math.max(...EVENTI.map(d => d.a));
function gemelli(d) { // dall'altra casa editrice: stessi poteri, stessa parte, anni vicini
  if (!d.pw.length) return []; return EVENTI.filter(x => x.g !== d.g && x.pw.length && x.a > 20).map(x => { const c = x.pw.filter(i => POTERI[i] && d.pw.some(j => POTERI[j] === POTERI[i])).length; return [x, c * 3 / Math.sqrt(x.pw.length * d.pw.length) + (x.al === d.al ? .5 : 0) - Math.abs(x.y - d.y) / 60 + Math.log(x.a) / 12, c] }).filter(x => x[2]).sort((a, b) => b[1] - a[1]).slice(0, 6).map(x => x[0]);
}
const compagni = d => EVENTI.filter(x => x !== d && x.g === d.g && x.sq.some(s => d.sq.slice(0, 4).includes(s))).map(x => [x, x.sq.filter(s => d.sq.includes(s)).length * 60 + Math.sqrt(x.a) * 6]).sort((a, b) => b[1] - a[1]).slice(0, 8).map(x => x[0]);
const voci = (t, min) => { const n = {}; EVENTI.forEach(d => new Set(d[t]).forEach(i => n[i] = (n[i] || 0) + 1)); return n };

const SITO = {
  nome: 'Fumetti', uno: 'personaggio', tanti: 'personaggi', piano: 'ep', solo: 'Vedi solo questa età', tuttiPiani: 'Tutte le età',
  filtri: [{ k: 'ep', n: 'Età', t: 'Tutte', voci: () => PIANI.map(p => [p.k, p.n]) }, { k: 'al', n: 'Parte', t: 'Tutte', voci: () => Object.entries(SCHIERA) },
    { k: 'sq', n: 'Squadra', t: 'Tutte', voci: () => Object.entries(voci('sq')).filter(x => x[1] >= 25).sort((a, b) => SQUADRE[a[0]].localeCompare(SQUADRE[b[0]])).map(([i, n]) => [i, `${SQUADRE[i]} (${n})`]) },
    { k: 'pw', n: 'Potere', voci: () => Object.entries(voci('pw')).filter(x => x[1] >= 12).sort((a, b) => POTERI[a[0]].localeCompare(POTERI[b[0]], 'it')).map(([i, n]) => [i, `${POTERI[i][0].toUpperCase() + POTERI[i].slice(1)} (${n})`]) }, { k: 'cr' }],
  vale: { sq: (d, v) => d.sq.includes(+v), pw: (d, v) => d.pw.includes(+v), cr: (d, v) => d.cr.includes(v) },
  vuoto: 'Niente trovato. Prova con il nome dell’eroe o con quello vero.', breve: d => `${GRUPPI[d.g].n}, ${d.y}`,
  riga1: d => `${GRUPPI[d.g].n}, ${d.y}`, riga2: d => [d.rn, d.a && `${nf(d.a)} presenze`].filter(Boolean).join(' · '),
  sonda: { da: 1935, valore: d => d.y, scrivi: v => [Math.round(v), 'anno della prima storia'] },
  motivi: { c: 'Chi l’ha creato', p: 'Chi c’era prima', s: 'Dentro la storia', d: 'Dietro le quinte' },
  forme: [['domino-mask', 'M'], ['cape', 'D'], ['fist', 'M'], ['spider-web', 'M'], ['bat-mask', 'D'], ['lightning-trio', 'D']], acceso: (d, g) => d.g === g,
  didascalia: g => `A colori: ${GRUPPI[g].n}, <b>${nf(EVENTI.filter(d => d.g === g).length)}</b> personaggi`,
  sopra: d => quando(d),
  scheda(d) {
    const ed = GRUPPI[d.g].n, co = compagni(d), ge = gemelli(d), nome = d.n, q = (a = '', b = '') => encodeURIComponent(a + nome + b), wiki = `https://${d.g === 'M' ? 'marvel' : 'dc'}.fandom.com/wiki/${encodeURIComponent(d.t.replace(/ /g, '_'))}`, aut = d.cr.map(c => [c, EVENTI.filter(x => x !== d && x.cr.includes(c)).sort((a, b) => b.a - a.a)]).filter(x => x[1].length).slice(0, 3);
    const fo = FOTO[d.q]; return `<figure class="s-foto">${fo ? `${conFoto(d)}<figcaption>${esc(fo[0])}. ${esc(fo[1])}, <a href="${esc(fo[3])}" target="_blank" rel="noopener">${esc(fo[2])}</a></figcaption></figure>` : `${ritratto(d)}<figcaption>Ritratto inventato, non ufficiale: ${[d.sk, d.h !== undefined, d.e].filter(Boolean).length ? `${elenca([d.sk && 'pelle', d.h !== undefined && 'capelli', d.e && 'occhi'].filter(Boolean))} hanno i colori giusti` : 'dei colori non si sa nulla'}${d.id_ ? ', la mascherina segnala un’identità segreta' : ''}.</figcaption></figure>`}
    <div class="s-testo">${prosa(d)}<p class="s-uff"><a href="https://www.google.com/search?tbm=isch&q=${q('', ' ' + ed + ' comics')}" target="_blank" rel="noopener">Vedi le immagini ufficiali</a></p></div>
    ${righe([['Prima storia', `${d.f ? esc(d.f) : quando(d)}<small>${quando(d)}, ${PER_K[d.ep].n.toLowerCase()}</small>`], ['Vero nome', esc(d.rn)], ['Da che parte sta', SCHIERA[d.al]], ['Creato da', d.cr.map(esc).join(', ')], d.a && ['Presenze nei fumetti', `${nf(d.a)}<small>${nf(POSTO[d.g].get(d.id))}° fra i personaggi ${ed}</small>`], d.s && ['Voci su Wikipedia', `in ${d.s} lingue`]])}
    ${d.pw.length ? `<section class="s-mezzo"><h3>Poteri</h3><div class="etichette">${d.pw.map(i => `<button data-filtra="pw" data-valore="${i}">${esc(POTERI[i])}</button>`).join('')}</div></section>` : ''}
    ${d.sq.length ? `<section class="s-mezzo"><h3>Squadre e gruppi</h3><div class="etichette">${d.sq.map(i => `<button data-filtra="sq" data-valore="${i}">${esc(SQUADRE[i])}</button>`).join('')}</div></section>` : ''}
    ${d.a ? `<section class="s-largo"><h3>Quanto si vede in giro</h3>${[[d, 'sua'], ...EVENTI.filter(x => x !== d && x.a > d.a).sort((a, b) => a.a - b.a).slice(0, 1).map(x => [x, '']), ...['m-spider-man', 'd-batman'].map(q => PER_Q.get(q)).filter(x => x && x !== d).map(x => [x, ''])].map(([x, c]) => `<div class="barra ${c}"><i style="width:${x.a / MASSIMO * 78}%"></i><span><b>${nf(x.a)}</b> ${esc(x.n)}</span></div>`).join('')}</section>` : ''}
    ${ge.length ? `<section class="s-largo"><h3>Chi gli somiglia in casa ${GRUPPI[d.g === 'M' ? 'D' : 'M'].n}</h3><p>Personaggi dell’altra casa editrice con poteri simili.</p>${lista(ge, x => elenca(x.pw.filter(i => d.pw.includes(i)).slice(0, 2).map(i => POTERI[i])))}</section>` : ''}
    ${co.length ? `<section class="s-largo"><h3>Con chi ha fatto squadra</h3>${lista(co, x => SQUADRE[x.sq.find(s => d.sq.includes(s))])}</section>` : ''}
    ${aut.map(([c, l]) => `<section class="s-mezzo"><h3>Anche di ${esc(c)}</h3><ul class="dentro">${l.slice(0, 6).map(x => `<li><button data-vai="${x.q}">${esc(x.n)} <span>${x.y}</span></button></li>`).join('')}</ul><p class="s-fonte"><button data-filtra="cr" data-valore="${esc(c)}">Vedi tutti i personaggi di ${esc(c)}</button></p></section>`).join('')}
    ${oltre([['Leggere', via(wiki, ed + ' Database', 'enciclopedia dei lettori, in inglese') + (d.en ? via('https://en.wikipedia.org/wiki/' + encodeURIComponent(d.en.replace(/ /g, '_')), 'Wikipedia', 'in inglese') : '') + via(`https://www.comics.org/searchNew/?q=${q()}`, 'Grand Comics Database') + via(`https://comicvine.gamespot.com/search/?q=${q()}`, 'Comic Vine') + (d.g === 'M' ? via(`https://www.marvel.com/search?query=${q()}`, 'Marvel.com') : via(`https://www.dc.com/search?query=${q()}`, 'DC.com'))],
      ['Guardare', via('https://www.youtube.com/results?search_query=' + q('storia di ', ' ' + ed + ' fumetti'), 'YouTube, storia del personaggio') + via('https://www.youtube.com/results?search_query=' + q('', ' documentary comics'), 'YouTube, documentari in inglese') + via('https://www.raiplay.it/ricerca.html?q=' + q(), 'RaiPlay') + via('https://www.justwatch.com/it/cerca?q=' + q(), 'JustWatch', 'film e serie in streaming') + via('https://www.imdb.com/find/?q=' + q(), 'IMDb'), 'cerche'],
      [`Cerca «${esc(nome)}» su`, via('https://fumettologica.it/?s=' + q(), 'Fumettologica') + via('https://www.lospaziobianco.it/?s=' + q(), 'Lo Spazio Bianco') + via('https://www.google.com/search?tbm=bks&q=' + q('', ' fumetto'), 'Google Libri') + via('https://archive.org/search?query=' + q('', ' comics'), 'Internet Archive'), 'cerche']])}`;
  },
};
