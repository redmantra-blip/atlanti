/* Attrezzi comuni agli atlanti */
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const FERMO = matchMedia('(prefers-reduced-motion: reduce)'), OSSO = [236, 230, 217], TITOLO = document.title;
const nf = (x, d = 1) => x.toLocaleString('it-IT', { maximumFractionDigits: d, useGrouping: 'always' });
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const piatto = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/’/g, "'").toLowerCase();
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const caso = s => { let h = 2166136261; for (const c of String(s)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); h ^= h >>> 15; return ((Math.imul(h, 2246822507) >>> 0) % 1e5) / 1e5 };
const sagoma = k => `<svg viewBox="0 0 512 512" aria-hidden="true"><path d="${ICONE[k]}"/></svg>`;
const rgbDi = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
/* Larghezza del nome fra 0 e 1: più è noto, più è largo */
const largoNome = k => `font-stretch:${Math.round(66 + 59 * clamp(k, 0, 1))}%;font-weight:${Math.round(460 + 340 * clamp(k, 0, 1))}`;
const via = (u, t, s = '') => `<li><a href="${esc(u)}" target="_blank" rel="noopener"><b>${esc(t)}</b>${s ? `<span>${esc(s)}</span>` : ''}</a></li>`;
const elenca = l => l.length < 2 ? l.join('') : l.slice(0, -1).join(', ') + (/^[eE]/.test(l.at(-1)) ? ' ed ' : ' e ') + l.at(-1);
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
