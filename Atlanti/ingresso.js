/* Un punto per ogni voce di tutti gli atlanti: quelli dell'atlante scelto formano la figura, gli altri restano polvere.
   Cambiando mondo sono gli stessi punti a volare da una figura all'altra. */
const $ = s => document.querySelector(s), tela = $('#tela'), voce = $('#voce'), righe = [...document.querySelectorAll('nav a')];
const FERMO = matchMedia('(prefers-reduced-motion: reduce)').matches;
const K = righe.map(a => a.dataset.k);
// tinte dei punti, uguali per tutti i mondi: la prima è la più frequente
const TINTE = ['#f6efdf', '#f2c14e', '#a9d18e', '#ff8a5c'];
const rgb = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16) / 255);
let seme = 7; const caso = () => { seme = seme + 0x6D2B79F5 | 0; let t = Math.imul(seme ^ seme >>> 15, 1 | seme); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 };
const scia = x => x * x * (3 - 2 * x);

/* Riempie una sagoma con esattamente N punti; z viene dalla distanza dal bordo, così la figura ha rilievo */
function riempi([w, h, specchio, d], N, icona) {
  const S = 640 / Math.max(w, h), W = Math.ceil(w * S) + 2, H = Math.ceil(h * S) + 2, c = document.createElement('canvas'); c.width = W; c.height = H;
  const x = c.getContext('2d', { willReadFrequently: true }); if (specchio) { x.translate(W, 0); x.scale(-1, 1) }
  x.translate(1, 1); x.scale(S, S); if (!icona) { x.translate(0, h); x.scale(.1, -.1) } x.fill(new Path2D(d));
  const px = x.getImageData(0, 0, W, H).data, D = new Float32Array(W * H); let max = 0;
  for (let i = 0; i < D.length; i++) D[i] = px[i * 4 + 3] > 110 ? 1e4 : 0;
  for (let i = W + 1; i < D.length; i++) if (D[i]) D[i] = Math.min(D[i], D[i - 1] + 1, D[i - W] + 1, D[i - W - 1] + 1.41, D[i - W + 1] + 1.41);
  for (let i = D.length - W - 2; i >= 0; i--) if (D[i]) { D[i] = Math.min(D[i], D[i + 1] + 1, D[i + W] + 1, D[i + W + 1] + 1.41, D[i + W - 1] + 1.41); max = Math.max(max, D[i]) }
  const prova = p => { const o = []; let r = 0; for (let b = p / 2; b < H; b += p * .866, r++) for (let a = (r % 2) * p / 2; a < W; a += p) if (D[(b | 0) * W + (a | 0)]) o.push([a, b]); return o };
  let lo = 1, hi = 40; for (let i = 0; i < 15; i++) { const m = (lo + hi) / 2; prova(m).length >= N ? lo = m : hi = m }
  const o = prova(lo).sort((a, b) => D[(b[1] | 0) * W + (b[0] | 0)] - D[(a[1] | 0) * W + (a[0] | 0)]).slice(0, N); // le eccedenze si tolgono dal bordo
  let x0 = 1e9, x1 = 0, y0 = 1e9, y1 = 0; for (const [a, b] of o) { x0 = Math.min(x0, a); x1 = Math.max(x1, a); y0 = Math.min(y0, b); y1 = Math.max(y1, b) }
  const m = Math.min(max, 90), z = (a, b) => { const q = 1 - Math.min(1, D[(b | 0) * W + (a | 0)] / m); return Math.sqrt(1 - q * q) * m };
  return { p: o.map(([a, b]) => [a - (x0 + x1) / 2, b - (y0 + y1) / 2, z(a, b)]), w: x1 - x0, h: y1 - y0, passo: lo };
}
const figure = K.map(k => riempi(FORME[k], TOTALI[k], k !== 'dinosauri'));

/* Ventiquattro punti per figura portano a una scheda vera: li sceglie ben distanziati */
figure.forEach((f, g) => {
  // nel corpo umano ogni parte sta al suo posto vero: millimetri da terra e dal centro
  if (K[g] === 'corpo') { const mm = 1700 / f.h; f.ancore = VOCI.corpo.map(v => { let m = 1e9, q = 0; f.p.forEach((p, k) => { const d = Math.hypot(p[0] * mm - v[3], (f.h / 2 - p[1]) * mm - v[4]); if (d < m) { m = d; q = k } }); return q }); return }
  const n = VOCI[K[g]].length, dist = f.p.map(() => 1e9); let i = f.p.length / 2 | 0; f.ancore = [];
  for (let j = 0; j < n; j++) { f.ancore.push(i); let m = -1, q = 0; f.p.forEach((p, k) => { dist[k] = Math.min(dist[k], Math.hypot(p[0] - f.p[i][0], p[1] - f.p[i][1])); if (dist[k] > m) { m = dist[k]; q = k } }); i = q }
});

const gl = tela.getContext('webgl', { alpha: true, antialias: false, premultipliedAlpha: true });
let prog, U = {}, buf;
/* Ogni punto ha una partenza e un arrivo: x, y, z nella figura e 1, oppure 0 se è polvere. Poi quattro numeri a caso e il colore */
const NP = figure.reduce((a, f) => a + f.p.length, 0), CAMPI = 15, dati = new Float32Array(NP * CAMPI), chi = new Int32Array(NP).fill(-1);
{ const t = TINTE.map(rgb); seme = 99; for (let i = 0; i < NP; i++) { const q = caso(); dati.set([caso(), caso(), caso(), caso(), ...t[q < .7 ? 0 : q < .82 ? 1 : q < .92 ? 2 : 3]], i * CAMPI + 8) } }
// i punti in ordine di strisce verticali: chi sta vicino in una figura resta vicino anche nella successiva
figure.forEach(f => { const n = Math.round(Math.sqrt(f.p.length) / 2), c = p => Math.min(n - 1, (p[0] / f.w + .5) * n | 0); f.ordine = f.p.map((p, i) => i).sort((a, b) => c(f.p[a]) - c(f.p[b]) || f.p[a][1] - f.p[b][1]) });
let da = 0, fig = -1, E = 1;
function vola(g) {
  const f = figure[g], n = f.p.length, dentro = [], fuori = []; for (let i = 0; i < NP; i++) (chi[i] >= 0 ? dentro : fuori).push(i);
  if (fig >= 0) { const v = new Int32Array(figure[fig].p.length); figure[fig].ordine.forEach((k, j) => v[k] = j); dentro.sort((a, b) => v[chi[a]] - v[chi[b]]) }
  const m = Math.min(n, dentro.length), nuovo = new Int32Array(NP).fill(-1), presi = new Uint8Array(n);
  for (let j = 0; j < m; j++) { const k = Math.floor(j * n / m); presi[k] = 1; nuovo[dentro[Math.floor(j * dentro.length / m)]] = f.ordine[k] }
  // chi manca arriva dalla polvere, presa qua e là
  const passo = fuori.length / Math.max(1, n - m); let u = 0; for (let k = 0; k < n; k++) if (!presi[k]) nuovo[fuori[Math.floor(u++ * passo)]] = f.ordine[k];
  for (let i = 0; i < NP; i++) { const o = i * CAMPI; dati.copyWithin(o, o + 4, o + 8); const q = f.p[nuovo[i]]; if (q) { dati[o + 4] = q[0]; dati[o + 5] = q[1]; dati[o + 6] = q[2]; dati[o + 7] = 1 } else dati[o + 7] = 0 }
  chi.set(nuovo); da = fig < 0 ? g : fig; fig = g; E = FERMO ? 1 : 0; carica();
}
const carica = () => { if (gl && buf) { gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, dati, gl.DYNAMIC_DRAW) } };
function prepara() {
  const V = `precision highp float;attribute vec4 a,b,s;attribute vec3 c;
uniform vec2 uS,uR,uV,uC;uniform vec3 uM,uI,uN;uniform float uE,uT,uG,uD,uP;varying vec4 v;
vec2 posto(vec3 p,float S){float z=p.z-28.;return uC+vec2(p.x*cos(uG)+z*sin(uG),p.y)*S;}
void main(){float e=clamp(uE*1.6-s.z*.6,0.,1.);e=e*e*(3.-2.*e);
vec2 d=vec2(fract(s.x+uT*(.0016+.003*s.z)),fract(s.y-uT*(.001+.002*s.x)))*(uV+40.)-20.;
vec2 q0=mix(d,posto(a.xyz,uS.x),a.w),q1=mix(d,posto(b.xyz,uS.y),b.w),n=q1-q0,q=mix(q0,q1,e);
q+=vec2(-n.y,n.x)*sin(e*3.1416)*(s.w-.5)*(a.w*b.w>.5?1.1:.7);
float w=mix(a.w,b.w,e),z=mix(a.z,b.z,e),ora=b.w*step(distance(uN.xy,b.xy),.01)*uN.z;
vec2 m=q-uM.xy;float r=length(m),k=(1.-ora)*uM.z*w*pow(max(0.,1.-r/80.),2.);q+=m/max(r,1.)*k*11.;
gl_Position=vec4(q/uV*vec2(2.,-2.)+vec2(-1.,1.),0.,1.);
float l=.62+.38*clamp(z/60.,0.,1.),rd=.65+s.z*.6,r0=mix(rd,uR.x*(.8+.3*l),a.w),r1=mix(rd,uR.y*(.8+.3*l)*(1.+ora*1.8),b.w);
gl_PointSize=2.*mix(r0,r1,e)*uD+1.;v=vec4(mix(uI,c,w),mix((.07+.26*s.x)*uP,l,w));}`;
  const F = `precision mediump float;varying vec4 v;void main(){float r=length(gl_PointCoord-.5);float a=v.a*smoothstep(.5,.38,r);gl_FragColor=vec4(v.rgb*a,a);}`;
  prog = gl.createProgram(); for (const [t, x] of [[gl.VERTEX_SHADER, V], [gl.FRAGMENT_SHADER, F]]) { const s = gl.createShader(t); gl.shaderSource(s, x); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(s)); gl.attachShader(prog, s) }
  gl.linkProgram(prog); gl.useProgram(prog); for (const n of ['uE', 'uS', 'uR', 'uV', 'uC', 'uM', 'uI', 'uT', 'uG', 'uD', 'uP', 'uN']) U[n] = gl.getUniformLocation(prog, n);
  buf = gl.createBuffer(); carica();
  [['a', 4, 0], ['b', 4, 16], ['s', 4, 32], ['c', 3, 48]].forEach(([n, q, o]) => { const l = gl.getAttribLocation(prog, n); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, q, gl.FLOAT, false, CAMPI * 4, o) });
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
}
if (gl) { prepara(); tela.addEventListener('webglcontextlost', e => e.preventDefault()); tela.addEventListener('webglcontextrestored', () => { prepara(); misura() }) }

let W, H, dpr, cx, cy, att = 0, scale = [], raggi = [], ang = 0, prima = 0, raf = 0, tempo = 0;
const INK = rgb(TINTE[0]), pronto = () => fig === att && E > .97;
let limiti = [10, 0], mouse = [-999, -999, 0], nv = 0, cambioVoce = 0, cambioMondo = 0, scelto = false, sopra = false;
function misura() {
  W = innerWidth; H = innerHeight; dpr = Math.min(devicePixelRatio || 1, 2); tela.width = W * dpr; tela.height = H * dpr;
  const alto = W <= H, lista = $('nav').getBoundingClientRect(), titolo = $('header').getBoundingClientRect();
  // riquadro della figura: a destra dell'elenco, oppure sopra se la finestra è alta
  const r = alto ? [W * .05, titolo.bottom + 14, W * .95, Math.max(titolo.bottom + 120, lista.top - 14)] : [Math.max(W * .43, lista.right + 24), H * .07, W * .97, H * .93];
  limiti = alto ? [10, r[3] + 6] : [lista.right + 12, H - 10];
  cx = (r[0] + r[2]) / 2; cy = (r[1] + r[3]) / 2; const w = r[2] - r[0], h = r[3] - r[1];
  // stessa importanza per tutte: stessa area, finché ci sta nel riquadro
  const area = Math.min(w * h * .56, Math.min(w, h) ** 2 * .95);
  scale = figure.map(f => Math.min(Math.sqrt(area / (f.w * f.h)), w / f.w, h / f.h)); raggi = figure.map((f, i) => f.passo * scale[i] * .43);
  sveglia();
}
const dove = (g, i) => { const p = figure[g].p[i], z = p[2] - 28; return [cx + (p[0] * Math.cos(ang) + z * Math.sin(ang)) * scale[g], cy + p[1] * scale[g]] };
function mostraVoce(j) { nv = j; const [n, s, q] = VOCI[K[att]][j]; voce.firstElementChild.textContent = n; voce.lastElementChild.textContent = s; voce.href = righe[att].getAttribute('href') + '#' + encodeURIComponent(q) }
function scegli(g, mano) {
  if (mano) scelto = true; if (g === att && tempo) return; att = g; righe.forEach((a, i) => a.classList.toggle('su', i === g));
  voce.classList.remove('su'); cambioVoce = 0; cambioMondo = tempo + 8; mostraVoce(0); sveglia();
}
function quadro(t) {
  raf = 0; const dt = Math.min(.12, (t - prima) / 1000 || .016); prima = t; tempo += dt;
  // se si cambia idea a metà volo, i punti finiscono in fretta quello che stavano facendo
  E = Math.min(1, E + dt / (att === fig ? 1.7 : .5)); if (att !== fig && E === 1) vola(att);
  ang = FERMO ? .12 : Math.sin(tempo * .45) * .42; const pronta = pronto();
  if (pronta && !FERMO && !sopra && tempo > cambioVoce) { if (cambioVoce) mostraVoce((nv + 1) % VOCI[K[att]].length); cambioVoce = tempo + 3 }
  if (!scelto && !FERMO && cambioMondo && tempo > cambioMondo && !sopra) scegli((att + 1) % K.length);
  voce.classList.toggle('su', pronta);
  const [ax, ay] = dove(att, figure[att].ancore[nv]), vw = voce.offsetWidth, vh = voce.offsetHeight, dx = ax < cx ? ax - vw - 16 : ax + 16; // verso l'esterno, per non coprire la figura
  voce.style.transform = `translate(${Math.max(limiti[0], Math.min(W - vw - 10, dx)).toFixed(1)}px,${Math.max(10, Math.min(limiti[1] - vh, ay - vh / 2)).toFixed(1)}px)`;
  if (gl) {
    gl.viewport(0, 0, tela.width, tela.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform1f(U.uE, E); gl.uniform2f(U.uS, scale[da], scale[fig]); gl.uniform2f(U.uR, raggi[da], raggi[fig]); gl.uniform2f(U.uV, W, H); gl.uniform2f(U.uC, cx, cy); gl.uniform3fv(U.uM, mouse); gl.uniform3fv(U.uI, INK);
    gl.uniform1f(U.uT, FERMO ? 0 : tempo); gl.uniform1f(U.uG, ang); gl.uniform1f(U.uD, dpr); gl.uniform1f(U.uP, Math.min(1, Math.max(.45, W * H / 1.1e6))); const an = figure[att].p[figure[att].ancore[nv]]; gl.uniform3f(U.uN, an[0], an[1], pronta ? 1 : 0); gl.drawArrays(gl.POINTS, 0, NP);
  }
  if (!FERMO && !document.hidden) sveglia();
}
function sveglia() { if (!raf) raf = requestAnimationFrame(quadro) }

righe.forEach((a, i) => { a.addEventListener('pointerenter', e => e.pointerType === 'mouse' && scegli(i, true)); a.addEventListener('focus', () => scegli(i, true)) });
/* Passando sulla figura si apre la voce più vicina; un clic porta alla sua scheda */
function vicina(x, y) { let m = 1e9, j = -1; figure[att].ancore.forEach((k, i) => { const [a, b] = dove(att, k), d = Math.hypot(a - x, b - y); if (d < m) { m = d; j = i } }); return m < 90 ? j : -1 }
addEventListener('pointermove', e => {
  if (e.pointerType !== 'mouse') return; mouse = [e.clientX, e.clientY, FERMO ? 0 : 1]; const su = voce.contains(e.target), j = su || e.target.closest('nav') || !pronto() ? -1 : vicina(e.clientX, e.clientY);
  sopra = su || j >= 0; document.body.style.cursor = j >= 0 ? 'pointer' : ''; if (j >= 0) { scelto = true; cambioVoce = tempo + 2; if (j !== nv) mostraVoce(j) } sveglia();
});
document.documentElement.addEventListener('pointerleave', () => { mouse = [-999, -999, 0]; sopra = false });
voce.addEventListener('focus', () => { sopra = scelto = true }); voce.addEventListener('blur', () => { sopra = false });
let giu = null; addEventListener('pointerdown', e => { giu = e.target.closest('a') ? null : [e.clientX, e.clientY] });
addEventListener('click', e => {
  if (!giu || e.target.closest('a') || !pronto()) return; const j = vicina(e.clientX, e.clientY); if (j < 0) return;
  scelto = true; const gia = j === nv; mostraVoce(j); cambioVoce = tempo + 5; if (gia || matchMedia('(hover:hover)').matches) location.href = voce.href; sveglia();
});
/* Sul telefono si passa da un mondo all'altro scorrendo di lato */
addEventListener('touchend', e => { if (!giu) return; const t = e.changedTouches[0], dx = t.clientX - giu[0]; if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(t.clientY - giu[1]) * 1.5) scegli((att + (dx < 0 ? 1 : K.length - 1)) % K.length, true) }, { passive: true });
document.addEventListener('visibilitychange', () => { prima = performance.now(); sveglia() }); addEventListener('pageshow', sveglia); addEventListener('resize', misura); document.fonts.ready.then(misura);
misura(); scegli(0);
