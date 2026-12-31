/* Manga: vocabolari, date e copertine inventate */
const GRUPPI = {
  S: { n: 'Shōnen', c: '#e2603a', d: 'per ragazzi' }, N: { n: 'Seinen', c: '#4a86c8', d: 'per giovani adulti' }, J: { n: 'Shōjo', c: '#e58bb0', d: 'per ragazze' },
  D: { n: 'Josei', c: '#a57cc6', d: 'per donne adulte' }, K: { n: 'Kodomo', c: '#e3b545', d: 'per bambini' }, X: { n: 'Pubblico non indicato', c: '#918f84', d: 'le fonti non lo dicono' },
};
for (const g of Object.values(GRUPPI)) g.rgb = rgbDi(g.c);
const PIANI = [
  { k: 'A', n: 'Le origini', d: 'Fino al 1959: strisce sui giornali, libretti a poco prezzo e Osamu Tezuka', da: 1945, a: 1960, cc: '#8d7a4f', t: '#16140d' },
  { k: 'B', n: 'Anni ’60', d: 'Nascono le grandi riviste settimanali e i racconti per adulti', da: 1960, a: 1970, cc: '#7d7a6c', t: '#141412' },
  { k: 'C', n: 'Anni ’70', d: 'Robot giganti, e un gruppo di autrici cambia i manga per ragazze', da: 1970, a: 1980, cc: '#a4573f', t: '#17110e' },
  { k: 'D', n: 'Anni ’80', d: 'Le riviste vendono milioni di copie, arrivano Dragon Ball e Akira', da: 1980, a: 1990, cc: '#b08a3c', t: '#17140c' },
  { k: 'E', n: 'Anni ’90', d: 'I manga conquistano il resto del mondo', da: 1990, a: 2000, cc: '#85517f', t: '#161216' },
  { k: 'F', n: 'Anni 2000', d: 'Naruto, Death Note e i romanzi che diventano fumetti', da: 2000, a: 2010, cc: '#4c8f74', t: '#0d1512' },
  { k: 'G', n: 'Anni ’10', d: 'Si legge sul telefono e le serie si moltiplicano', da: 2010, a: 2020, cc: '#3f7f92', t: '#0d1517' },
  { k: 'H', n: 'Dal 2020 in poi', d: 'Le serie nate da poco, molte ancora in corso', da: 2020, a: 2027, cc: '#5a69a8', t: '#0f111a' },
];
const PER_K = Object.fromEntries(PIANI.map(p => [p.k, p]));
const MESI = ['', 'gennaio', 'febbraio', 'marzo', 'aprile', 'maggio', 'giugno', 'luglio', 'agosto', 'settembre', 'ottobre', 'novembre', 'dicembre'];
/* generi: nome, simbolo e disposizione della copertina. Il primo della lista che un manga possiede è quello che lo rappresenta */
const GEN = {
  mecha: ['Robot giganti', 'mecha-head', 0], magia: ['Maghette', 'fairy-wand', 3], sport: ['Sport', 'trophy', 0], cucina: ['Cucina', 'noodles', 1], musica: ['Musica', 'musical-notes', 3], isekai: ['Altri mondi', 'portal', 0], horror: ['Horror', 'ghost', 2],
  giallo: ['Gialli', 'magnifying-glass', 2], storico: ['Storici', 'katana', 1], fantascienza: ['Fantascienza', 'rocket', 0], bl: ['Amori fra ragazzi', 'rose', 3], gl: ['Amori fra ragazze', 'rose', 3], thriller: ['Suspense', 'crossed-swords', 2], fantasy: ['Fantasy', 'dragon-head', 0],
  soprannaturale: ['Soprannaturale', 'fox-head', 2], avventura: ['Avventura', 'compass', 0], azione: ['Azione', 'crossed-swords', 0], romantico: ['Romantici', 'hearts', 3], scolastico: ['Scolastici', 'school-bag', 1], quotidiano: ['Vita quotidiana', 'coffee-mug', 1], commedia: ['Comici', 'open-book', 1], dramma: ['Drammatici', 'fuji', 2],
};
const ORD_GEN = Object.keys(GEN);
EVENTI.forEach((d, i) => {
  d.id = i; d.s ??= 0; d.v ??= 0; d.g ??= 'X'; d.ge = (d.ge || []).sort((a, b) => ORD_GEN.indexOf(a) - ORD_GEN.indexOf(b)); d.gp = d.ge[0] || ''; d.au = (d.au || []).map(x => AUTORI[x]); d.ri = (d.ri || []).map(x => RIVISTE[x]); d.r = d.s * 3 + Math.min(120, d.v) / 4;
  d.ep = (PIANI.find(p => d.y < p.a) || PIANI.at(-1)).k; d.T = Math.max(1945, d.y) + ((d.mm || 6) - .5) / 12; d.cerca = piatto(`${d.n} ${d.en || ''} ${d.j || ''} ${d.au.join(' ')} ${d.ri.join(' ')}`);
});
const corpoNome = d => largoNome(Math.log(d.s + 1) / 4.8), icona = d => GEN[d.gp]?.[1] || 'open-book', nubi = () => {};
const quando = d => `${d.mm ? MESI[d.mm] + ' ' : ''}${d.y}`, durata = d => d.yf ? d.yf === d.y ? `${d.y}` : `${d.y}–${d.yf}` : `${d.y}`;
const volumi = n => `${nf(n)} ${n === 1 ? 'volume' : 'volumi'}`;

/* Copertina inventata: il titolo originale, il simbolo del genere e il colore del pubblico. Nessun disegno dell'opera vera */
const NERO = '#15120f', CARTA = '#f3eee2';
function copertina(d) {
  const r = n => caso(d.q + n), c = GRUPPI[d.g].c, u = 'm' + d.id + '_' + (copertina.n = (copertina.n || 0) + 1), modo = d.gp ? GEN[d.gp][2] : [1, 2][Math.floor(r(1) * 2)], des = r(2) > .5, lat = !d.j, tit = lat ? [...(d.n.length > 24 ? d.n.slice(0, 23).trimEnd() + '…' : d.n)] : [...d.j].slice(0, 16), fs = Math.min(lat ? 9 : 11.5, 63 / tit.length / (lat ? .62 : 1)), tw = fs ? Math.max(8, fs + 5) : 0, tx = des ? 97 - tw : 3, X = (des ? 0 : tw) + (100 - tw) / 2, inv = r(3) > .62, fondo = inv ? NERO : modo === 2 ? CARTA : c, tratto = fondo === CARTA ? c : inv ? c : CARTA;
  let s = '';
  if (modo === 0) { for (let i = 0; i < 30; i++) { const a = (i + r('a' + i) * .7) / 30 * 6.283, b = .035 + r('b' + i) * .07, q = 27 + r('c' + i) * 9; s += `<path d="M${X + Math.cos(a) * q} ${38 + Math.sin(a) * q}L${X + Math.cos(a - b) * 110} ${38 + Math.sin(a - b) * 110}L${X + Math.cos(a + b) * 110} ${38 + Math.sin(a + b) * 110}Z" fill="${inv ? CARTA : NERO}"/>` } }
  else if (modo === 1) { const k = 18 + r(4) * 34; s = `<path d="M0 ${k}L100 ${k - 12 + r(5) * 24}V75H0Z" fill="${CARTA}"/><path d="M0 ${k}L100 ${k - 12 + r(5) * 24}" stroke="${NERO}" stroke-width="2"/><circle cx="${X}" cy="38" r="${27 + r(6) * 5}" fill="${c}" stroke="${NERO}" stroke-width="1.6"/>` }
  else if (modo === 2) { const a = 24 + r(4) * 14; s = `<path d="M0 0H100V${a}L0 ${a + 16}Z" fill="${c}"/><path d="M0 0H100V${a}L0 ${a + 16}Z" fill="url(#${u}p)"/><path d="M0 ${a + 16}L100 ${a}" stroke="${NERO}" stroke-width="2.4"/>` }
  else { for (let i = 0; i < 13; i++) { const x = r('x' + i) * 100, y = r('y' + i) * 75, q = 2 + r('q' + i) * 6; s += i % 3 ? `<path d="M${x} ${y - q}Q${x} ${y} ${x + q} ${y}Q${x} ${y} ${x} ${y + q}Q${x} ${y} ${x - q} ${y}Q${x} ${y} ${x} ${y - q}Z" fill="${CARTA}"/>` : `<circle cx="${x}" cy="${y}" r="${q}" fill="none" stroke="${CARTA}" stroke-width="1"/>` } }
  const k = (modo === 1 ? 34 : 45) / 512, ico = `<path transform="translate(${X - 256 * k} ${38 - 256 * k}) scale(${k})" d="${ICONE[icona(d)]}"`;
  s += modo === 1 ? ico + ` fill="${NERO}"/>` : ico + ` fill="${CARTA}" stroke="${CARTA}" stroke-width="74" stroke-linejoin="round"/>` + ico + ` fill="${NERO}"/>`;
  const testo = fs ? `<rect x="${tx}" y="3" width="${tw}" height="69" fill="${CARTA}" stroke="${NERO}" stroke-width="1.2"/><text x="${tx + tw / 2}" y="37.5" writing-mode="vertical-rl" text-anchor="middle" dominant-baseline="central" font-size="${fs.toFixed(1)}" font-weight="700" font-family="'Yu Gothic','Hiragino Sans','Noto Sans JP','Noto Sans CJK JP',Meiryo,sans-serif" fill="${NERO}">${esc(tit.join(''))}</text>` : '';
  return `<svg class="tavola" viewBox="0 0 100 75" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><pattern id="${u}p" width="3.4" height="3.4" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><circle cx="1.7" cy="1.7" r=".95" fill="${NERO}" opacity=".45"/></pattern></defs><rect width="100" height="75" fill="${fondo}"/>${inv ? '' : `<rect width="100" height="75" fill="url(#${u}p)" opacity=".7"/>`}${s}${testo}</svg>`;
}
const figura = d => copertina(d);

const ACC = { t: 'serie animata', f: 'film', o: 'video animato', v: 'serie con attori', g: 'videogioco' }, BAS = { r: 'romanzo', g: 'videogioco', a: 'cartone animato', m: 'manga', '': 'opera' };
function prosa(d) {
  const t = d.w && window.TESTI?.[d.w], g = GRUPPI[d.g], ge = d.ge.map(k => GEN[k][0].toLowerCase());
  const nostro = `<p>${esc(d.n)}${d.au.length ? ` è un manga di ${esc(elenca(d.au))}` : ' è un manga'}, ${d.yf === d.y ? 'uscito nel ' + d.y : `cominciato ${d.mm ? 'a' + (/^[ao]/.test(MESI[d.mm]) ? 'd ' : ' ') : 'nel '}${quando(d)}${d.yf ? ` e finito nel ${d.yf}` : ''}`}${d.ri.length ? `, sulla rivista ${esc(elenca(d.ri))}` : ''}.${d.g !== 'X' ? ` È uno ${g.n.toLowerCase()}, cioè pensato ${g.d}.` : ''}${d.v ? ` È raccolto in ${volumi(d.v)}.` : ''}</p>${ge.length ? `<p>Generi: ${elenca(ge)}.</p>` : ''}`;
  return t ? `${t.split('\n').map(x => `<p>${esc(x)}</p>`).join('')}<p class="s-fonte"><a href="https://it.wikipedia.org/wiki/${encodeURIComponent(d.w.replace(/ /g, '_'))}" target="_blank" rel="noopener">Leggi la voce completa su Wikipedia</a></p>` : nostro;
}
const MASSIMO = Math.max(...EVENTI.map(d => d.v)), LUNGHI = [...EVENTI].filter(d => d.v).sort((a, b) => b.v - a.v);
const stessi = (d, campo) => d[campo].map(c => [c, EVENTI.filter(x => x !== d && x[campo].includes(c)).sort((a, b) => b.r - a.r)]).filter(x => x[1].length);
const simili = d => d.ge.length < 2 ? [] : EVENTI.filter(x => x !== d && x.ge.length && !x.au.some(a => d.au.includes(a))).map(x => { const c = x.ge.filter(k => d.ge.includes(k)).length; return [x, c * 3 / Math.sqrt(x.ge.length * d.ge.length) + (x.g === d.g ? .6 : 0) - Math.abs(x.y - d.y) / 25 + Math.log(x.s + 1) / 5, c] }).filter(x => x[2] > 1).sort((a, b) => b[1] - a[1]).slice(0, 8).map(x => x[0]);
const conteggi = t => { const n = {}; EVENTI.forEach(d => new Set(d[t]).forEach(i => n[i] = (n[i] || 0) + 1)); return n };

const SITO = {
  nome: 'Manga', uno: 'manga', tanti: 'manga', piano: 'ep', solo: 'Vedi solo questo periodo', tuttiPiani: 'Tutti i periodi',
  filtri: [{ k: 'ep', n: 'Periodo', voci: () => PIANI.map(p => [p.k, p.n]) },
    { k: 'ge', n: 'Genere', voci: () => Object.entries(conteggi('ge')).sort((a, b) => b[1] - a[1]).map(([k, n]) => [k, `${GEN[k][0]} (${nf(n)})`]) },
    { k: 'ri', n: 'Rivista', t: 'Tutte', voci: () => Object.entries(conteggi('ri')).filter(x => x[1] >= 25).sort((a, b) => a[0].localeCompare(b[0])).map(([k, n]) => [k, `${k} (${n})`]) }, { k: 'au' }],
  vale: { ge: (d, v) => d.ge.includes(v), ri: (d, v) => d.ri.includes(v), au: (d, v) => d.au.includes(v) },
  vuoto: 'Niente trovato. Prova con il titolo inglese, quello giapponese o il nome dell’autore.', breve: d => [d.au[0], d.y].filter(Boolean).join(', '),
  riga1: d => [d.au[0], durata(d)].filter(Boolean).join(', '), riga2: d => [d.gp && GEN[d.gp][0], d.v && volumi(d.v)].filter(Boolean).join(' · '),
  sonda: { da: 1945, valore: d => d.y, scrivi: v => [Math.round(v), 'anno di uscita'] },
  motivi: { p: 'Origini', l: 'Come si leggono', a: 'Chi li fa', o: 'Opere famose' },
  forme: [['ninja-head', 'S'], ['mecha-head', 'N'], ['hearts', 'J'], ['katana', 'S'], ['rose', 'D'], ['noodles', 'K'], ['dragon-head', 'S']], acceso: (d, g) => d.g === g,
  didascalia: g => `A colori: ${GRUPPI[g].n}, ${GRUPPI[g].d}, <b>${nf(EVENTI.filter(d => d.g === g).length)}</b> manga`,
  sopra: d => durata(d),
  scheda(d) {
    const q = (a = '', b = '') => encodeURIComponent(a + (d.en || d.n) + b), qi = (a = '', b = '') => encodeURIComponent(a + d.n + b), sim = simili(d), aut = stessi(d, 'au').slice(0, 3), riv = stessi(d, 'ri').filter(x => x[1].length > 3).slice(0, 1), posto = d.v ? LUNGHI.findIndex(x => x.v === d.v) + 1 : 0;
    return `<figure class="s-foto">${copertina(d)}<figcaption>Copertina inventata, non ufficiale: ${elenca([d.j ? 'porta il titolo originale' : 'porta il titolo', d.gp && 'il simbolo del genere', 'il colore del suo pubblico'].filter(Boolean))}.</figcaption></figure>
    <div class="s-testo">${prosa(d)}${window.veraDi?.(d) || ''}<p class="s-uff${window.ISBN?.[d.q]?.length ? ' secondo' : ''}"><a href="https://www.google.com/search?tbm=isch&q=${q('', ' manga cover')}" target="_blank" rel="noopener">${window.ISBN?.[d.q]?.length ? 'Cerca altre copertine' : 'Vedi le copertine vere'}</a></p></div>
    ${righe([['Titolo originale', d.j && `<span lang="ja">${esc(d.j)}</span>`], ['Titolo inglese', d.en && d.en !== d.n && esc(d.en)], ['Autore', d.au.map(esc).join(', ')], [d.yf ? 'Pubblicato' : 'Cominciato', durata(d)], ['Rivista', d.ri.map(esc).join(', ')], d.g !== 'X' && ['Per chi', `${GRUPPI[d.g].n}<small>${GRUPPI[d.g].d}${d.gi ? ', dedotto dalla rivista' : ''}</small>`], d.v && ['Volumi', `${nf(d.v)}${d.v >= 20 ? `<small>${nf(posto)}° per lunghezza in questo atlante</small>` : ''}`], d.ba && ['Tratto da', `${esc(d.ba[0])}<small>${BAS[d.ba[1]] || 'opera'}</small>`], d.pr && ['Premi', d.pr.map(esc).join(', ')], d.s > 1 && ['Voci su Wikipedia', `in ${d.s} lingue`]])}
    ${window.usciteDi?.(d) || ''}
    ${d.ge.length ? `<section class="s-mezzo"><h3>Generi</h3><div class="etichette">${d.ge.map(k => `<button data-filtra="ge" data-valore="${k}">${GEN[k][0]}</button>`).join('')}</div></section>` : ''}
    ${d.ad ? `<section class="s-mezzo"><h3>Che cosa ne è nato</h3><ul class="nati">${d.ad.map(([n, k]) => `<li>${esc(n)} <span>${ACC[k]}</span></li>`).join('')}</ul></section>` : ''}
    ${d.v ? `<section class="s-largo"><h3>Quanto è lungo</h3>${[[d, 'sua'], ...['One Piece', 'Death Note', 'Naruto'].map(n => EVENTI.find(x => x.n === n)).filter(x => x?.v && x !== d).slice(0, 3).map(x => [x, ''])].map(([x, c]) => `<div class="barra ${c}"><i style="width:${Math.max(.4, x.v / Math.max(d.v, 115) * 74)}%"></i><span><b>${nf(x.v)}</b> ${esc(x.n)}</span></div>`).join('')}</section>` : ''}
    ${sim.length ? `<section class="s-largo"><h3>Gli somigliano</h3><p>Manga di altri autori con più generi in comune.</p>${lista(sim, x => elenca(x.ge.filter(k => d.ge.includes(k)).slice(0, 2).map(k => GEN[k][0].toLowerCase())))}</section>` : ''}
    ${aut.map(([c, l]) => `<section class="s-mezzo"><h3>Anche di ${esc(c)}</h3><ul class="dentro">${l.slice(0, 7).map(x => `<li><button data-vai="${x.q}">${esc(x.n)} <span>${x.y}</span></button></li>`).join('')}</ul><p class="s-fonte"><button data-filtra="au" data-valore="${esc(c)}">Vedi tutti i manga di ${esc(c)}</button></p></section>`).join('')}
    ${riv.map(([c, l]) => `<section class="s-mezzo"><h3>Sulla stessa rivista</h3><ul class="dentro">${l.slice(0, 7).map(x => `<li><button data-vai="${x.q}">${esc(x.n)} <span>${x.y}</span></button></li>`).join('')}</ul><p class="s-fonte"><button data-filtra="ri" data-valore="${esc(c)}">Vedi tutti quelli di ${esc(c)}</button></p></section>`).join('')}
    ${oltre([['Leggere', (d.al ? via('https://anilist.co/manga/' + d.al, 'AniList', 'scheda e copertina, in inglese') : via('https://anilist.co/search/manga?search=' + q(), 'AniList')) + (d.ml ? via('https://myanimelist.net/manga/' + d.ml, 'MyAnimeList', 'voti e recensioni') : '') + via('https://www.animeclick.it/cerca?name=' + qi(), 'AnimeClick', 'in italiano') + (d.ew ? via('https://en.wikipedia.org/wiki/' + encodeURIComponent(d.ew.replace(/ /g, '_')), 'Wikipedia', 'in inglese') : '') + (d.jw ? via('https://ja.wikipedia.org/wiki/' + encodeURIComponent(d.jw.replace(/ /g, '_')), 'Wikipedia', 'in giapponese') : '') + via('https://www.wikidata.org/wiki/' + d.q, 'Wikidata')],
      ['Guardare', via('https://www.youtube.com/results?search_query=' + qi('', ' manga'), 'YouTube') + via('https://www.justwatch.com/it/cerca?q=' + qi(), 'JustWatch', 'cartoni e film in streaming') + via('https://www.raiplay.it/ricerca.html?q=' + qi(), 'RaiPlay'), 'cerche'],
      [`Cerca «${esc(d.n)}» su`, via('https://opac.sbn.it/risultati-ricerca-avanzata?any=' + qi(), 'Biblioteche italiane') + via('https://www.google.com/search?tbm=bks&q=' + qi('', ' manga'), 'Google Libri') + via('https://fumettologica.it/?s=' + qi(), 'Fumettologica'), 'cerche']])}`;
  },
};
