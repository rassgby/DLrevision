/* eslint-disable */
// @ts-nocheck
/* Boîte à outils SVG pour les scènes animées par le temps t (en secondes).
   Chaque scène est une fonction v(t) qui renvoie le SVG de l'instant t. */
export const K = (() => {
  const clamp = x => Math.min(1, Math.max(0, x));
  const ease = x => 1 - Math.pow(1 - clamp(x), 3);
  const easeIO = x => { x = clamp(x); return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
  const easeB = x => { x = clamp(x); const c = 1.7; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
  const p = (t, a, d = .6) => clamp((t - a) / d);
  const sig = z => 1 / (1 + Math.exp(-z));
  const fm = (v, d = 2) => (Math.abs(v) < .5 * 10 ** -d ? 0 : v).toFixed(d).replace('-', '−');
  const sci = v => { if (v === 0) return '0'; const e = Math.floor(Math.log10(Math.abs(v))), m = v / 10 ** e; if (e === 0) return m.toFixed(1).replace('-', '−'); return `${m.toFixed(1)}·10${String(e).replace('-', '⁻').replace(/\d/g, d => '⁰¹²³⁴⁵⁶⁷⁸⁹'[d])}`; };
  const T = (x, y, s, c = '', ex = '') => `<text x="${x}" y="${y}" class="${c}" ${ex}>${s}</text>`;
  const R = (x, y, w, h, c = 'bx', r = 10, ex = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" class="${c}" ${ex}/>`;
  const L = (x1, y1, x2, y2, c = 'ln', ex = '') => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" class="${c}" ${ex}/>`;
  const AR = (x1, y1, x2, y2, c = 'ln', m = 'ar') => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" class="${c}" marker-end="url(#${m})"/>`;
  /* apparition : fondu + glissement */
  const F = (t, a, s, d = .5, dy = 10) => { const q = ease(p(t, a, d)); if (q <= 0) return ''; return q >= 1 ? s : `<g opacity="${q.toFixed(3)}" transform="translate(0 ${((1 - q) * dy).toFixed(1)})">${s}</g>`; };
  const FX = (t, a, s, d = .5, dx = -20) => { const q = ease(p(t, a, d)); if (q <= 0) return ''; return q >= 1 ? s : `<g opacity="${q.toFixed(3)}" transform="translate(${((1 - q) * dx).toFixed(1)} 0)">${s}</g>`; };
  /* apparition avec rebond autour de (x, y) */
  const PO = (t, a, x, y, s, d = .5) => { const q = easeB(p(t, a, d)); if (q <= 0) return ''; return q >= 1 ? s : `<g transform="translate(${x} ${y}) scale(${q.toFixed(3)}) translate(${-x} ${-y})">${s}</g>`; };
  const op = (t, a, d = .5) => ease(p(t, a, d)).toFixed(3);
  /* polylignes */
  const d = pts => pts.map((q, i) => (i ? 'L' : 'M') + q[0].toFixed(1) + ',' + q[1].toFixed(1)).join('');
  const lens = pts => { const l = [0]; for (let i = 1; i < pts.length; i++) l.push(l[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])); return l; };
  const part = (pts, q) => { if (q >= 1) return pts; if (q <= 0) return [pts[0]]; const l = lens(pts), tot = l[l.length - 1] * q, out = [pts[0]]; for (let i = 1; i < pts.length; i++) { if (l[i] <= tot) out.push(pts[i]); else { const r = (tot - l[i - 1]) / (l[i] - l[i - 1] || 1); out.push([pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * r, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * r]); break; } } return out; };
  const at = (pts, q) => { const a = part(pts, clamp(q)); return a[a.length - 1]; };
  const P = (pts, q, c = 'lnb', ex = '') => `<path d="${d(part(pts, q))}" class="${c}" ${ex}/>`;
  const loop = (t, per, off = 0) => (((t + off) % per) + per) % per / per;
  const dot = (x, y, r = 6, f = 'var(--sun)', ex = '') => `<circle cx="${(+x).toFixed(1)}" cy="${(+y).toFixed(1)}" r="${r}" fill="${f}" stroke="var(--ink)" stroke-width="1.2" ${ex}/>`;
  const ring = (x, y, r, t, col = 'var(--sun)', per = 1.6) => { const q = loop(t, per); return `<circle cx="${x}" cy="${y}" r="${(r * (1 + q)).toFixed(1)}" fill="none" stroke="${col}" stroke-width="3" opacity="${(0.8 * (1 - q)).toFixed(2)}"/>`; };
  /* point qui voyage sur un segment ou une polyligne, en boucle */
  const runner = (pts, t, per, off = 0, r = 6, f = 'var(--sun)') => { const q = loop(t, per, off); const [x, y] = at(pts, q); return dot(x, y, r, f); };
  /* repère */
  const axes = o => {
    const { x, y, w, h, xr, yr, ylog } = o;
    const X = v => x + (v - xr[0]) / (xr[1] - xr[0]) * w;
    const Y = ylog ? v => y + h - (Math.log10(Math.max(v, 1e-300)) - yr[0]) / (yr[1] - yr[0]) * h : v => y + h - (v - yr[0]) / (yr[1] - yr[0]) * h;
    const y0 = o.xAxisAt !== undefined ? Y(o.xAxisAt) : y + h, x0 = o.yAxisAt !== undefined ? X(o.yAxisAt) : x;
    let s = AR(x, y0, x + w + 12, y0) + AR(x0, y + h, x0, y - 12);
    (o.xt || []).forEach(([v, lab]) => s += L(X(v), y0, X(v), y0 + 5) + T(X(v), y0 + 19, lab, 'sm c'));
    (o.yt || []).forEach(([v, lab]) => s += L(x0 - 5, Y(v), x0, Y(v)) + T(x0 - 8, Y(v) + 4, lab, 'sm e'));
    if (o.xl) s += T(x + w + 10, y0 + (o.xlUp ? -8 : 34), o.xl, 'sm e');
    if (o.yl) s += T(x0 + 8, y - 4, o.yl, 'sm');
    return { X, Y, s };
  };
  const fpts = (f, a, b, X, Y, n = 120, lo = -1e9, hi = 1e9) => { const out = []; for (let i = 0; i <= n; i++) { const v = a + (b - a) * i / n; out.push([X(v), Y(Math.min(hi, Math.max(lo, f(v))))]); } return out; };
  /* liste récapitulative animée */
  const recap = (items, t) => items.map((s, i) => FX(t, .2 + i * .3, `${R(40, 40 + i * 66, 560, 52, 'bx', 12)}<circle cx="72" cy="${66 + i * 66}" r="12" class="ok"/><path d="M66,${66 + i * 66}l4,4l8,-8" class="tick"/>${T(96, 71 + i * 66, s, 'rc')}`, .5)).join('');
  /* boîte avec texte centré */
  const box = (x, y, w, h, s, c = 'bx', tc = 'c', r = 10) => R(x, y, w, h, c, r) + T(x + w / 2, y + h / 2 + 5, s, tc);
  /* barres horizontales : rows = [{l, v, c, txt}] */
  const bars = (x, y, w, rows, o = {}) => {
    const h = o.h || 26, g = o.g || 12, mx = o.max || Math.max(...rows.map(r => r.v)), q = o.q ?? 1;
    return rows.map((r, i) => { const yy = y + i * (h + g), ww = Math.max(0, r.v / mx * w * (r.q ?? q)); return T(x - 10, yy + h / 2 + 5, r.l, 'e ' + (r.lc || '')) + `<rect x="${x}" y="${yy}" width="${ww.toFixed(1)}" height="${h}" rx="6" fill="${r.c || 'var(--blue)'}"/>` + (r.txt !== undefined ? T(x + ww + 8, yy + h / 2 + 5, r.txt, 'mono') : ''); }).join('');
  };
  /* tableau : cols = [{x, a:'s'|'c'|'e'}], rows = [[...]], apparition ligne par ligne */
  const table = (y0, cols, rows, t, a0 = 0, o = {}) => {
    const rh = o.rh || 34, x0 = o.x0 ?? 30, x1 = o.x1 ?? 610; let s = '';
    rows.forEach((r, i) => { const y = y0 + i * rh; const hd = o.head && i === 0;
      s += F(t, a0 + i * (o.step ?? .25), (hd ? '' : L(x0, y - rh + 10, x1, y - rh + 10, '', 'stroke="var(--line)"')) + r.map((cell, j) => cell === '' ? '' : T(cols[j].x, y, cell, (hd ? 'sm ' : '') + (cols[j].a === 'c' ? 'c ' : cols[j].a === 'e' ? 'e ' : '') + (cols[j].k || '') + ' ' + ((o.hl && o.hl(i, j)) || ''))).join(''), .4); });
    return s;
  };
  /* bloc de code avec une ligne surlignée */
  const code = (x, y, w, lines, hl = -1, o = {}) => {
    const lh = o.lh || 22; let s = R(x, y, w, lines.length * lh + 18, 'bx', 10);
    if (hl >= 0) s += `<rect x="${x + 4}" y="${y + 9 + hl * lh - 2}" width="${w - 8}" height="${lh}" rx="5" fill="#ffe6a3"/>`;
    lines.forEach((l, i) => s += `<text x="${x + 14}" y="${y + 9 + i * lh + 15}" class="code">${l.replace(/&/g, '&amp;').replace(/</g, '&lt;')}</text>`);
    return s;
  };
  /* réseau en couches. o = {sizes, x0, x1, cy, gap, r, t, fwd (0..1), bwd (0..1), mask(l,i) -> bool off, lab(l,i), col(l,i)} */
  const net = o => {
    const n = o.sizes.length, gap = o.gap || 46, r = o.r || 15, pos = [];
    o.sizes.forEach((m, l) => { const x = n === 1 ? o.x0 : o.x0 + (o.x1 - o.x0) * l / (n - 1); pos.push(Array.from({ length: m }, (_, i) => [x, o.cy + (i - (m - 1) / 2) * gap])); });
    let s = '';
    for (let l = 0; l < n - 1; l++) pos[l].forEach((a, i) => pos[l + 1].forEach((b, j) => { const off = o.mask && (o.mask(l, i) || o.mask(l + 1, j)); s += `<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke="${off ? 'var(--line)' : (o.ec || '#b9b2a6')}" stroke-width="${off ? 1 : 1.3}" ${off ? 'stroke-dasharray="3 4"' : ''}/>`; }));
    const pulse = (q, col) => { if (q === undefined || q < 0 || q > 1) return ''; const seg = q * (n - 1), l = Math.min(n - 2, Math.floor(seg)), f = seg - l; let out = ''; pos[l].forEach((a, i) => pos[l + 1].forEach((b, j) => { if (o.mask && (o.mask(l, i) || o.mask(l + 1, j))) return; out += `<circle cx="${(a[0] + (b[0] - a[0]) * f).toFixed(1)}" cy="${(a[1] + (b[1] - a[1]) * f).toFixed(1)}" r="3.6" fill="${col}"/>`; })); return out; };
    s += pulse(o.fwd, 'var(--sun)') + pulse(o.bwd !== undefined ? 1 - o.bwd : undefined, 'var(--mal)');
    pos.forEach((col, l) => col.forEach(([x, y], i) => { const off = o.mask && o.mask(l, i); const c = o.col ? o.col(l, i) : (l === 0 ? 'var(--paper)' : l === n - 1 ? '#ffe6a3' : 'var(--soft)'); s += `<circle cx="${x}" cy="${y}" r="${r}" fill="${off ? 'var(--bg)' : c}" stroke="${off ? 'var(--line)' : 'var(--ink)'}" stroke-width="1.5" ${off ? 'stroke-dasharray="3 3"' : ''}/>`; if (off) s += `<path d="M${x - 6},${y - 6}l12,12M${x + 6},${y - 6}l-12,12" stroke="var(--mal)" stroke-width="2"/>`; if (o.lab) { const lb = o.lab(l, i); if (lb) s += T(x, y + 4, lb, 'c mono el'); } }));
    return { s, pos };
  };
  /* lignes de niveau d'une vallée J = (w1² + κ w2²)/2 */
  const valley = (X, Y, kappa, levels, col = '#c9c0b2') => levels.map(c => { const rx = Math.sqrt(2 * c), ry = Math.sqrt(2 * c / kappa); return `<ellipse cx="${X(0)}" cy="${Y(0)}" rx="${(X(rx) - X(0)).toFixed(1)}" ry="${(Y(0) - Y(ry)).toFixed(1)}" fill="none" stroke="${col}" stroke-width="1.3"/>`; }).join('');
  /* optimiseurs sur une vallée quadratique J = (w1² + κ w2²)/2 */
  const optimize = (kind, o) => {
    const k = o.kappa, g = w => [w[0], k * w[1]], path = [o.start.slice()];
    let w = o.start.slice(), v = [0, 0], s = [0, 0];
    for (let t = 1; t <= o.steps; t++) {
      const gr = g(w);
      if (kind === 'gd') w = [w[0] - o.alpha * gr[0], w[1] - o.alpha * gr[1]];
      if (kind === 'mom') { v = v.map((vi, i) => .9 * vi + .1 * gr[i]); w = w.map((wi, i) => wi - o.alpha * v[i]); }
      if (kind === 'rms') { s = s.map((si, i) => .9 * si + .1 * gr[i] ** 2); w = w.map((wi, i) => wi - o.alpha * gr[i] / (Math.sqrt(s[i]) + 1e-8)); }
      if (kind === 'adam') { v = v.map((vi, i) => .9 * vi + .1 * gr[i]); s = s.map((si, i) => .999 * si + .001 * gr[i] ** 2); w = w.map((wi, i) => wi - o.alpha * (v[i] / (1 - .9 ** t)) / (Math.sqrt(s[i] / (1 - .999 ** t)) + 1e-8)); }
      path.push(w.slice());
    }
    return path;
  };
  const J2 = (w, k) => (w[0] ** 2 + k * w[1] ** 2) / 2;
  /* générateur pseudo-aléatoire reproductible */
  const rng = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
  const gauss = r => { let u = 0, v = 0; while (!u) u = r(); while (!v) v = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); };
  /* moindres carrés polynomiaux (avec régularisation λ) sur x ∈ [0,1] */
  const polyfit = (xs, ys, deg, lam = 0) => {
    const n = deg + 1, A = Array.from({ length: n }, () => Array(n).fill(0)), bb = Array(n).fill(0);
    xs.forEach((x, k) => { const ph = Array.from({ length: n }, (_, i) => x ** i); for (let i = 0; i < n; i++) { bb[i] += ph[i] * ys[k]; for (let j = 0; j < n; j++) A[i][j] += ph[i] * ph[j]; } });
    for (let i = 1; i < n; i++) A[i][i] += lam;
    for (let i = 0; i < n; i++) { let mx = i; for (let r = i + 1; r < n; r++) if (Math.abs(A[r][i]) > Math.abs(A[mx][i])) mx = r; [A[i], A[mx]] = [A[mx], A[i]];[bb[i], bb[mx]] = [bb[mx], bb[i]]; for (let r = i + 1; r < n; r++) { const f = A[r][i] / A[i][i]; for (let c = i; c < n; c++) A[r][c] -= f * A[i][c]; bb[r] -= f * bb[i]; } }
    const c = Array(n).fill(0); for (let i = n - 1; i >= 0; i--) { let sm = bb[i]; for (let j = i + 1; j < n; j++) sm -= A[i][j] * c[j]; c[i] = sm / A[i][i]; }
    return x => c.reduce((a, ci, i) => a + ci * x ** i, 0);
  };
  return { clamp, ease, easeIO, easeB, p, sig, fm, sci, T, R, L, AR, F, FX, PO, op, d, part, at, P, loop, dot, ring, runner, axes, fpts, recap, box, bars, table, code, net, valley, optimize, J2, rng, gauss, polyfit };
})();
