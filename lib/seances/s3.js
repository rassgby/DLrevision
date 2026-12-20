/* eslint-disable */
// @ts-nocheck
/* Séance 3 : Rétropropagation, vectorisation et premier réseau */
import { K } from '../kit';
const { T, R, L, AR, F, FX, PO, P, at, loop, dot, ring, runner, axes, fpts, box, bars, sig, fm, ease, easeIO, p, code, net } = K;

/* plan des données (même convention que la séance 1) */
const TUM = [[1, 1.5, 0], [1.6, 2.6, 0], [2.2, 1.2, 0], [.8, 3, 0], [3, 2.6, 0], [1.8, .7, 0], [3.8, 4.2, 1], [4.6, 3.2, 1], [3.2, 4.8, 1], [4.2, 5, 1], [5, 4.4, 1], [2.8, 3.6, 1]];
const mix = q => { const a = [15, 148, 136], b = [223, 68, 75]; return `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * q)).join(',')})`; };
function plane(pts, f, line, o = {}) {
  const x0 = o.x0 ?? 60, y0 = o.y0 ?? 50, S = o.S ?? 300, lo = o.lo ?? 0, hi = o.hi ?? 6, sc = S / (hi - lo);
  const X = v => x0 + (v - lo) * sc, Y = v => y0 + S - (v - lo) * sc; let s = `<clipPath id="pl${x0}"><rect x="${x0}" y="${y0}" width="${S}" height="${S}" rx="8"/></clipPath><g clip-path="url(#pl${x0})" opacity=".34">`;
  const n = 20, c = S / n; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const x = lo + (i + .5) * (hi - lo) / n, y = lo + (j + .5) * (hi - lo) / n; s += `<rect x="${(x0 + i * c).toFixed(1)}" y="${(y0 + S - (j + 1) * c).toFixed(1)}" width="${c + .6}" height="${c + .6}" fill="${mix(f(x, y))}"/>`; }
  s += `</g><rect x="${x0}" y="${y0}" width="${S}" height="${S}" rx="8" class="frame"/>`;
  if (line) s += `<g clip-path="url(#pl${x0})">${line(X, Y)}</g>`;
  let mis = 0; pts.forEach(([x, y, l]) => { const bad = (f(x, y) >= .5 ? 1 : 0) !== l; if (bad) mis++; s += `<circle cx="${X(x)}" cy="${Y(y)}" r="${o.r || 8}" class="${l ? 'pm' : 'pb'}"/>` + (bad ? `<circle cx="${X(x)}" cy="${Y(y)}" r="${(o.r || 8) + 5}" class="ring"/>` : ''); });
  return { s, mis, X, Y };
}
const lineOf = (w1, w2, b) => (X, Y) => { const n = Math.hypot(w1, w2); if (n < 1e-9) return ''; const ux = w1 / n, uy = w2 / n, c = -b / n, px = ux * c, py = uy * c; return `<line x1="${X(px - uy * 30)}" y1="${Y(py + ux * 30)}" x2="${X(px + uy * 30)}" y2="${Y(py - ux * 30)}" class="fr"/>`; };

/* chaîne de calcul : x → z → ŷ → L, avec pulsations aller (jaune) et retour (rouge) */
function chain(t, o = {}) {
  const B = [[20, 'w, b, x', o.v0 || ''], [175, 'z = wᵀx + b', o.v1 || ''], [330, 'ŷ = σ(z)', o.v2 || ''], [485, 'L(ŷ, y)', o.v3 || '']]; let s = '';
  B.forEach(([x, a, v], i) => s += PO(t, i * .15, x + 67, o.y + 32, R(x, o.y, 135, 64, i === 3 ? 'pill' : 'bx', 14) + T(x + 67, o.y + (v ? 27 : 37), a, 'lb c') + (v ? T(x + 67, o.y + 50, v, 'mono c acc') : '')));
  for (let i = 0; i < 3; i++) { const x1 = B[i][0] + 137, x2 = B[i + 1][0] - 2; s += AR(x1, o.y + 22, x2, o.y + 22) + `<line x1="${x2}" y1="${o.y + 44}" x2="${x1 + 2}" y2="${o.y + 44}" stroke="var(--mal)" stroke-width="1.8" marker-end="url(#ar)"/>`; }
  if (o.fwd !== undefined && o.fwd >= 0 && o.fwd <= 1) { const u = o.fwd * 3, i = Math.min(2, Math.floor(u)); s += dot(B[i][0] + 137 + (B[i + 1][0] - B[i][0] - 137) * (u - i), o.y + 22, 6); }
  if (o.bwd !== undefined && o.bwd >= 0 && o.bwd <= 1) { const u = o.bwd * 3, i = 2 - Math.min(2, Math.floor(u)), f = u - (2 - i); s += dot(B[i + 1][0] - (B[i + 1][0] - B[i][0] - 137) * f, o.y + 44, 6, 'var(--mal)'); }
  return s;
}

const L1 = {
  title: 'La règle de la chaîne', min: 10, lvl: 'Intermédiaire', lede: 'Mesurer l’effet de chaque paramètre sur l’erreur en remontant la chaîne des calculs.',
  counters: ['dz', 'dw', 'db'],
  learn: [['Forward puis backward', 0], ['Les trois formules du perceptron', 1], ['L’erreur comme moteur du gradient', 2]],
  steps: [
    { t: 'Remonter la chaîne', tag: 'Intuition', dur: 9, b: '<p>L’erreur $\\mathcal{L}$ dépend de $\\hat y$, qui dépend de $z$, qui dépend de $w$ et $b$.</p><p><b>Forward</b> (jaune) : on calcule de gauche à droite. <b>Backward</b> (rouge) : on remonte de droite à gauche en <b>multipliant les dérivées locales</b>. C’est la règle de la chaîne :</p><p>$\\dfrac{\\partial \\mathcal{L}}{\\partial w} = \\dfrac{\\partial \\mathcal{L}}{\\partial \\hat y} \\cdot \\dfrac{\\partial \\hat y}{\\partial z} \\cdot \\dfrac{\\partial z}{\\partial w}$</p>',
      cv: t => { const u = loop(t, 5); return u < .45 ? ['…', '…', '…'] : ['ŷ − y', 'dz · x', 'dz']; },
      v: t => {
        const u = loop(t, 5); let s = chain(t, { y: 110, fwd: u < .45 ? u / .45 : undefined, bwd: u >= .5 && u < .95 ? (u - .5) / .45 : undefined });
        s += F(t, .6, T(100, 90, 'forward →', 'lb') + T(560, 236, '← backward', 'lb e malt'));
        const lab = [[165, '∂z/∂w, ∂z/∂b'], [320, '∂ŷ/∂z'], [475, '∂L/∂ŷ']];
        lab.forEach(([x, l], i) => s += F(t, 1 + (2 - i) * .3, T(x, 200, l, 'mono c malt el')));
        s += F(t, 2.2, R(110, 260, 420, 70, 'bx', 14) + T(320, 288, 'on multiplie les dérivées locales', 'c') + T(320, 312, '∂L/∂w = ∂L/∂ŷ · ∂ŷ/∂z · ∂z/∂w', 'lb c mono'));
        return s;
      } },
    { t: 'Les résultats', tag: 'Résultat', b: '<p>Pour la sigmoïde avec la log-loss, la chaîne se simplifie de façon spectaculaire :</p><p>$dz = \\hat y - y \\qquad dw = dz\\,x \\qquad db = dz$</p><p>(On note $dz$ pour $\\partial \\mathcal{L}/\\partial z$, et ainsi de suite.) La démonstration est la leçon suivante.</p>',
      c: ['ŷ − y', 'dz · x', 'dz'],
      v: t => {
        let s = chain(t, { y: 50, bwd: loop(t, 3) });
        [['dz', '= ŷ − y', 'l’erreur de prédiction'], ['dw', '= dz · x', 'erreur × entrée'], ['db', '= dz', 'l’erreur seule']].forEach(([a, b, c], i) => { const x = 40 + i * 195; s += PO(t, .5 + i * .35, x + 87, 230, R(x, 170, 175, 130, i ? 'bx' : 'bxb', 16) + T(x + 87, 215, a, 'big c' + (i ? '' : ' inv')) + T(x + 87, 250, b, 'lb c mono' + (i ? '' : ' inv')) + T(x + 87, 280, c, 'sm c' + (i ? '' : ' inv'))); });
        s += ring(127, 235, 60, t, 'var(--blue)', 2);
        return s;
      } },
    { t: 'L’erreur comme moteur', tag: 'Concept', b: '<p>$dz = \\hat y - y$ est tout simplement l’<b>erreur de prédiction</b>.</p><p>Si le modèle a raison ($\\hat y \\approx y$), le gradient est presque nul : on ne change presque rien. S’il se trompe beaucoup, le gradient est fort : on corrige beaucoup.</p>',
      cv: t => { const a = .5 + .48 * Math.sin(t * .8); return ['y=1 : ' + fm(a - 1), 'y=0 : ' + fm(a), '']; },
      v: t => {
        const A = axes({ x: 90, y: 50, w: 460, h: 280, xr: [0, 1], yr: [-1, 1], xAxisAt: 0, xt: [[.5, '0.5'], [1, '1']], yt: [[1, '1'], [-1, '−1']], xl: 'ŷ', yl: 'dz = ŷ − y' });
        let s = A.s + P(fpts(a => a - 1, 0, 1, A.X, A.Y), ease(p(t, .2, 1)), 'lnb', 'stroke-width="3"') + P(fpts(a => a, 0, 1, A.X, A.Y), ease(p(t, .5, 1)), '', 'fill="none" stroke="var(--mal)" stroke-width="3"');
        s += F(t, 1.2, T(A.X(.6), A.Y(-.25), 'y = 1', 'lb acc') + T(A.X(.6), A.Y(.75), 'y = 0', 'lb malt'));
        const a = .5 + .48 * Math.sin(t * .8); if (t > 1.4) s += `<line x1="${A.X(a)}" x2="${A.X(a)}" y1="${A.Y(a - 1)}" y2="${A.Y(a)}" class="dash"/>` + dot(A.X(a), A.Y(a - 1), 7, 'var(--blue)') + dot(A.X(a), A.Y(a), 7, 'var(--mal)');
        s += F(t, 1.6, T(A.X(.02), A.Y(-.92), 'grosse erreur → gros gradient', 'sm') + T(A.X(.98), A.Y(-.85), 'ŷ → y : gradient nul', 'sm e') + AR(A.X(.95), A.Y(-.75), A.X(.99), A.Y(-.06), 'ln'));
        return s;
      } }
  ]
};

const L2 = {
  title: 'Pourquoi dz = a − y', min: 14, lvl: 'Intermédiaire', lede: 'La démonstration complète, en trois dérivées, puis dw et db.',
  counters: ['a', 'facteur', 'dz'],
  learn: [['Dériver la log-loss', 0], ['Dériver la sigmoïde', 1], ['Assembler par la chaîne', 2], ['Obtenir dw et db', 3], ['Moyenner sur m exemples', 4]],
  steps: [
    { t: 'Dériver la perte', tag: 'Démonstration', b: '<p>Étape 1. On écrit $a = \\hat y$ et on dérive la log-loss par rapport à $a$ :</p><p>$\\mathcal{L}(a, y) = -\\big[y \\log a + (1-y) \\log(1-a)\\big]$</p><p>$\\dfrac{\\partial \\mathcal{L}}{\\partial a} = -\\dfrac{y}{a} + \\dfrac{1-y}{1-a}$</p><p>Le seul piège : $\\big(\\log(1-a)\\big)\' = \\dfrac{-1}{1-a}$.</p>',
      c: ['a', '∂L/∂a', ''],
      v: t => {
        let s = F(t, .1, T(320, 90, 'L(a, y) = −[ y log a + (1 − y) log(1 − a) ]', 'big c'));
        s += F(t, .8, AR(320, 110, 320, 160, 'lnb', 'arb') + T(334, 142, 'dériver par rapport à a', 'sm'));
        s += PO(t, 1.4, 320, 210, R(130, 176, 380, 70, 'pill', 16) + T(320, 220, '∂L/∂a = − y/a + (1 − y)/(1 − a)', 'big c'));
        s += F(t, 2.2, R(170, 290, 300, 50, 'bx', 12) + T(320, 321, 'attention : (log(1 − a))′ = −1/(1 − a)', 'c malt'));
        return s;
      } },
    { t: 'Dériver la sigmoïde', tag: 'Démonstration', b: '<p>Étape 2. La dérivée de la sigmoïde a une forme très pratique :</p><p>$\\sigma\'(z) = \\dfrac{e^{-z}}{(1 + e^{-z})^2} = \\underbrace{\\dfrac{1}{1 + e^{-z}}}_{\\sigma(z)} \\cdot \\underbrace{\\dfrac{e^{-z}}{1 + e^{-z}}}_{1 - \\sigma(z)}$</p><p>Donc $\\sigma\'(z) = a(1-a)$. Elle culmine à $0.25$ en $z = 0$ et s’écrase vers 0 de chaque côté.</p>',
      cv: t => { const z = 5 * Math.sin(t * .7), a = sig(z); return [fm(a), 'a(1−a) = ' + fm(a * (1 - a), 3), '']; },
      v: t => {
        const A = axes({ x: 70, y: 50, w: 500, h: 280, xr: [-6, 6], yr: [0, 1], yAxisAt: 0, xt: [[-4, '−4'], [4, '4']], yt: [[.25, '0.25'], [.5, '0.5'], [1, '1']], xl: 'z' });
        let s = A.s + P(fpts(sig, -6, 6, A.X, A.Y), ease(p(t, .1, 1.2)), 'lnb', 'stroke-width="3"') + P(fpts(z => sig(z) * (1 - sig(z)), -6, 6, A.X, A.Y), ease(p(t, .6, 1.2)), '', 'fill="none" stroke="var(--mal)" stroke-width="3.4"');
        s += F(t, 1.4, T(A.X(3), A.Y(.9), 'σ(z) = a', 'lb acc') + T(A.X(1.2), A.Y(.3), 'σ′(z) = a(1 − a)', 'lb malt'));
        const z = 5 * Math.sin(t * .7), a = sig(z); if (t > 1.6) s += dot(A.X(z), A.Y(a), 6, 'var(--blue)') + dot(A.X(z), A.Y(a * (1 - a)), 7, 'var(--mal)');
        return s;
      } },
    { t: 'Assembler', tag: 'Démonstration', dur: 10, b: '<p>Étape 3. La règle de la chaîne multiplie les deux :</p><p>$dz = \\left(-\\dfrac{y}{a} + \\dfrac{1-y}{1-a}\\right) a(1-a) = -y(1-a) + (1-y)a$</p><p>$= -y + \\cancel{ya} + a - \\cancel{ya} = a - y$</p><p>Vérification sur la tumeur A : $-1.314 \\times 0.182 = -0.239 = 0.761 - 1$. ✓</p>',
      c: ['0.761', '0.182', '−0.239'],
      v: t => {
        let s = F(t, .1, T(320, 70, 'dz = ∂L/∂a · ∂a/∂z', 'lb c'));
        s += F(t, .6, T(320, 120, '= ( − y/a + (1 − y)/(1 − a) ) · a(1 − a)', 'big c'));
        s += F(t, 1.4, T(320, 170, '= − y(1 − a) + (1 − y) a', 'big c'));
        const st = t > 3 ? ' style="text-decoration:line-through;text-decoration-thickness:3px"' : '';
        s += F(t, 2.2, `<text x="320" y="220" class="big c">= − y + <tspan class="malt"${st}>ya</tspan> + a − <tspan class="malt"${st}>ya</tspan></text>`);
        s += PO(t, 3.8, 320, 272, R(200, 244, 240, 56, 'bxb', 16) + T(320, 280, 'dz = a − y', 'big c inv')) + (t > 4 ? ring(320, 272, 50, t, 'var(--blue)', 2) : '');
        s += F(t, 4.6, T(320, 350, 'tumeur A : −1.314 × 0.182 = −0.239 = 0.761 − 1 ✓', 'mono c'));
        return s;
      } },
    { t: 'dw et db', tag: 'Démonstration', b: '<p>$z = w_1 x_1 + \\dots + w_i x_i + \\dots + w_n x_n + b$. Seul $w_i$ varie : $\\dfrac{\\partial z}{\\partial w_i} = x_i$ et $\\dfrac{\\partial z}{\\partial b} = 1$.</p><p>Donc $dw_i = dz \\cdot x_i$ et $db = dz$. En vecteur : $dw = (a - y)\\,x$.</p><p><b>Correction = erreur × entrée.</b> Si $x_i = 0$, $w_i$ ne bouge pas : il n’a pas contribué. Tumeur A : $dw = -0.239 \\times (1.2,\\ -0.5,\\ 0.8)$.</p>',
      c: ['0.761', '', '−0.239'],
      v: t => {
        let s = F(t, .1, T(320, 56, 'dw = dz · x   avec dz = −0.239', 'lb c'));
        const X0 = 430, sc = 320; s += F(t, .3, `<line x1="${X0}" x2="${X0}" y1="80" y2="310" stroke="var(--ink)" stroke-width="1.5"/>`);
        [['x₁ = 1.2', -.286], ['x₂ = −0.5', .119], ['x₃ = 0.8', -.191], ['b', -.239]].forEach(([l, v], i) => { const y = 92 + i * 54, q = ease(p(t, .6 + i * .35, .7)), w = v * sc * q; s += T(70, y + 22, i < 3 ? 'dw' + '₁₂₃'[i] : 'db', 'lb e') + T(84, y + 22, i < 3 ? '(' + l + ')' : '', 'sm') + `<rect x="${Math.min(X0, X0 + w)}" y="${y}" width="${Math.abs(w).toFixed(1)}" height="32" rx="6" fill="${v < 0 ? 'var(--blue)' : 'var(--mal)'}"/>` + F(t, .9 + i * .35, T(v < 0 ? X0 + w - 8 : X0 + w + 8, y + 22, fm(v, 3), 'mono ' + (v < 0 ? 'e' : ''))); });
        s += F(t, 2.4, T(320, 350, 'dw négatif → w augmentera : la mise à jour retire α·dw', 'sm c'));
        return s;
      } },
    { t: 'Sur m exemples', tag: 'Notation', b: '<p>Le coût $J$ est une moyenne : son gradient est la <b>moyenne</b> des gradients.</p><p>$dw = \\dfrac{1}{m} \\sum_i x^{(i)} dz^{(i)} = \\dfrac{1}{m} X\\, dZ^\\top \\qquad db = \\dfrac{1}{m} \\sum_i dz^{(i)}$</p><p>C’est exactement ce que l’on va <b>vectoriser</b> : un produit matriciel à la place d’une boucle.</p>',
      c: ['', '', 'moyenne'],
      v: t => {
        const blk = (x, y, w, h, lab, dim, c, a) => PO(t, a, x + w / 2, y + h / 2, `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="6" fill="${c}" stroke="var(--ink)" stroke-width="1.4"/>` + T(x + w / 2, y + h / 2 + 6, lab, 'lb c') + T(x + w / 2, y + h + 20, dim, 'sm c mono'));
        let s = T(60, 70, 'dw =', 'big') + T(140, 70, '1/m', 'big');
        s += blk(200, 90, 150, 110, 'X', 'nₓ × m', 'var(--soft)', .3) + T(372, 150, '·', 'big c') + blk(392, 60, 40, 170, 'dZᵀ', 'm × 1', '#fbe1e2', .6) + T(462, 150, '=', 'big c') + blk(492, 90, 40, 110, 'dw', 'nₓ × 1', '#ffe6a3', .9);
        const q = loop(t, 3); if (t > 1.2) s += `<rect x="200" y="${90 + 110 * q - 4}" width="150" height="8" fill="var(--blue)" opacity=".35"/><rect x="492" y="${90 + 110 * q - 4}" width="40" height="8" fill="var(--blue)" opacity=".5"/>`;
        s += F(t, 1.6, T(60, 320, 'db = 1/m · somme des dz⁽ⁱ⁾', 'lb') + T(60, 350, 'chaque ligne de X rencontre toute la colonne dZᵀ', 'sm'));
        return s;
      } },
    { t: 'À vous !', tag: 'À vous', q: 's3q1', b: '<p>Appliquez $dz = a - y$, puis $dw = dz\\,x$.</p>', c: ['0.3', '', '?'],
      v: t => chain(t, { y: 140, v0: 'x = (2, −1)', v2: 'a = 0.3', v3: 'y = 1', bwd: loop(t, 3) }) + F(t, .8, T(320, 280, 'dw = ?', 'big c malt')) },
  ]
};

/* valeurs du cycle complet (tumeur A, α = 0.5) */
const W0 = [.9, .4, 1.1], B0 = -.6, W1 = [1.043, .340, 1.195], B1 = -.481;
function cycleScene(t, phase) {
  const N = (x, y, lab, val, cls = 'node') => `<circle cx="${x}" cy="${y}" r="27" class="${cls}"/>` + T(x, y - 3, lab, 'sm c') + T(x, y + 13, val, 'mono c el');
  const xs = [1.2, -.5, .8], Y = [110, 190, 270]; let s = '';
  const w = phase >= 2 ? W0.map((v, i) => v + (W1[i] - v) * ease(p(t, .4 + i * .25, .9))) : W0, b = phase >= 2 ? B0 + (B1 - B0) * ease(p(t, 1.1, .9)) : B0;
  Y.forEach((y, i) => { s += `<line x1="117" y1="${y}" x2="273" y2="190" class="${phase === 1 ? '' : 'ln'}" ${phase === 1 ? 'stroke="var(--mal)" stroke-width="2"' : ''}/>` + T(195, (y + 190) / 2 + (y < 190 ? -8 : y > 190 ? 18 : -8), 'w' + '₁₂₃'[i] + ' = ' + fm(w[i], 3), 'mono c el halo ' + (phase === 2 ? 'acc' : '')); });
  Y.forEach((y, i) => s += N(90, y, 'x' + '₁₂₃'[i], fm(xs[i], 1)));
  const z = phase >= 3 ? 1.557 : 1.164, a = phase >= 3 ? .826 : .761, Lo = phase >= 3 ? .191 : .273;
  s += `<circle cx="300" cy="58" r="28" class="nodeb"/>` + T(300, 52, 'b', 'sm c') + T(300, 68, fm(b, 3), 'mono c el') + AR(300, 84, 300, 160);
  s += N(300, 190, 'z', fm(z, 3), phase === 0 || phase === 3 ? 'hot' : 'nodeb') + AR(328, 190, 382, 190) + N(410, 190, 'a = σ(z)', fm(a, 3), 'nodeb') + AR(438, 190, 492, 190) + N(520, 190, 'L', fm(Lo, 3), 'hot');
  if (phase === 0 || phase === 3) s += runner([[117, 190], [273, 190]], t, 2) + runner([[328, 190], [492, 190]], t, 2, .6);
  if (phase === 1) { s += runner([[492, 205], [438, 205], [382, 205], [328, 205]], t, 2, 0, 6, 'var(--mal)'); s += F(t, .3, T(465, 230, 'da = −1.314', 'mono c malt el') + T(355, 230, 'dz = −0.239', 'mono c malt el')); s += F(t, .9, R(30, 316, 580, 64, 'bx', 12) + T(320, 342, 'dw = (−0.286, 0.119, −0.191)    db = −0.239', 'lb c mono malt') + T(320, 366, 'dw = dz · x', 'sm c')); }
  if (phase === 2) s += F(t, .2, R(30, 316, 580, 64, 'bx', 12) + T(320, 342, 'w := w − α dw    b := b − α db    (α = 0.5)', 'lb c mono acc') + T(320, 366, 'chaque poids recule dans le sens opposé à son gradient', 'sm c'));
  if (phase === 3) s += F(t, .3, R(30, 316, 580, 64, 'bx', 12) + T(320, 342, 'L passe de 0.273 à 0.191', 'lb c') + T(320, 366, '−30 % en un seul cycle', 'sm c acc'));
  return s;
}

const L3 = {
  title: 'Un cycle complet', min: 12, lvl: 'Intermédiaire', lede: 'Forward, backward, mise à jour : un tour complet sur la tumeur A, chiffres à l’appui.',
  counters: ['a', 'L', 'w₁'],
  learn: [['Forward : de x à L', 0], ['Backward : de L à dw', 1], ['La mise à jour', 2], ['Le nouveau forward', 3], ['Apprendre = répéter', 4]],
  steps: [
    { t: 'Forward', tag: 'Calcul', b: '<p>Tumeur A : $x = (1.2,\\ -0.5,\\ 0.8)$, $y = 1$, avec $w = (0.9,\\ 0.4,\\ 1.1)$ et $b = -0.6$.</p><p>$z = 1.164$, puis $a = \\sigma(z) = 0.761$, puis $\\mathcal{L} = -\\log(0.761) = 0.273$.</p>', c: ['0.761', '0.273', '0.900'], v: t => cycleScene(t, 0) },
    { t: 'Backward', tag: 'Calcul', b: '<p>On remonte :</p><p>$da = -\\dfrac{1}{0.761} = -1.314$ puis $dz = a - y = -0.239$.</p><p>$dw = dz\\,x = (-0.286,\\ 0.119,\\ -0.191)$ et $db = -0.239$.</p>', c: ['0.761', '0.273', 'dw₁ = −0.286'], v: t => cycleScene(t, 1) },
    { t: 'Mise à jour', tag: 'Calcul', b: '<p>Avec $\\alpha = 0.5$ :</p><p>$w := (0.9,\\ 0.4,\\ 1.1) - 0.5\\,(-0.286,\\ 0.119,\\ -0.191) = (1.043,\\ 0.340,\\ 1.195)$</p><p>$b := -0.6 - 0.5 \\times (-0.239) = -0.481$</p><p>Regardez les poids changer sur le schéma.</p>', cv: t => ['0.761', '0.273', fm(.9 + .143 * ease(p(t, .4, .9)), 3)], v: t => cycleScene(t, 2) },
    { t: 'Nouveau forward', tag: 'Résultat', b: '<p>Avec les nouveaux paramètres : $z = 1.557$, $a = 0.826$ et $\\mathcal{L} = 0.191$.</p><p>La perte passe de 0.273 à 0.191 : <b>−30 %</b> en un seul cycle. Répéter ce cycle sur toutes les tumeurs, c’est <b>apprendre</b>.</p>', c: ['0.826', '0.191', '1.043'], v: t => cycleScene(t, 3) },
    { t: 'Apprendre = répéter', tag: 'Observation', dur: 10, b: '<p>Sur 12 tumeurs à deux mesures, on répète le cycle (en moyenne sur les 12) depuis $w = 0$, $b = 0$.</p><p>La frontière se place en quelques dizaines d’itérations. Ensuite $\\|w\\|$ continue de grandir : la sigmoïde devient plus tranchée et $J$ baisse encore, alors que plus rien n’est mal classé.</p>',
      cv: t => { const k = Math.floor(gdN(t)); const r = gd[Math.min(gd.length - 1, k)]; return [`it. ${k}`, fm(r.J, 3), fm(r.w1, 2)]; },
      v: t => {
        const k = Math.min(gd.length - 1, Math.floor(gdN(t))), r = gd[k];
        const f = (x, y) => sig(r.w1 * x + r.w2 * y + r.b); const pl = plane(TUM, f, lineOf(r.w1, r.w2, r.b));
        let s = pl.s;
        const A = axes({ x: 410, y: 70, w: 190, h: 200, xr: [0, 3.5], yr: [0, .75], xt: [[0, '1'], [1, '10'], [2, '100'], [3, '10³']], yt: [[.25, '0.25'], [.5, '0.5']], xl: 'itération (log)', yl: 'J' });
        const pts = gd.slice(0, k + 1).map((g, i) => [A.X(Math.log10(i + 1)), A.Y(Math.min(.75, g.J))]);
        s += A.s + `<path d="${K.d(pts)}" class="lnb"/>` + dot(pts[pts.length - 1][0], pts[pts.length - 1][1], 5);
        s += T(410, 320, `${12 - pl.mis} / 12 bien classés`, 'lb ' + (pl.mis ? '' : 'acc')) + T(410, 344, `‖w‖ = ${fm(Math.hypot(r.w1, r.w2), 2)}`, 'mono');
        return s;
      } }
  ]
};
/* descente de gradient précalculée pour l’étape « Apprendre = répéter » */
const gd = (() => { let w1 = 0, w2 = 0, b = 0; const out = []; const m = TUM.length; const cx = 3, cy = 3; for (let it = 0; it <= 3000; it++) { let g1 = 0, g2 = 0, gb = 0, J = 0; TUM.forEach(([x, y, l]) => { const a = sig(w1 * (x) + w2 * (y) + b); J -= l * Math.log(Math.max(a, 1e-12)) + (1 - l) * Math.log(Math.max(1 - a, 1e-12)); const dz = a - l; g1 += dz * x; g2 += dz * y; gb += dz; }); out.push({ w1, w2, b, J: J / m }); w1 -= .5 * g1 / m; w2 -= .5 * g2 / m; b -= .5 * gb / m; } return out; })();
const gdN = t => Math.min(3000, Math.pow(10, Math.max(0, t - .5) * .55) - 1);

const L4 = {
  title: 'Vectoriser avec NumPy', min: 12, lvl: 'Intermédiaire', lede: 'Remplacer les boucles par des produits matriciels : des centaines de fois plus rapide.',
  counters: ['boucles', 'temps'],
  learn: [['Boucle Python contre NumPy', 0], ['Le principe du SIMD', 1], ['Le perceptron sans boucle', 2], ['Les dimensions', 3], ['La boucle qui reste', 4]],
  steps: [
    { t: 'La course', tag: 'Expérience', dur: 8, b: '<p>Calculons $z = w^\\top x + b$ pour $n = 10^6$ composantes.</p><p>Une boucle Python traite les nombres <b>un par un</b> : environ 300 ms. <code>np.dot</code> délègue le calcul à du code compilé et parallèle : environ 0.6 ms, soit <b>×500</b>.</p><p>Ces temps ont été mesurés sur un CPU ; l’ordre de grandeur varie selon la machine.</p>',
      cv: t => { const q = Math.min(1, Math.max(0, t - .8) / 4); return ['1 contre 0', Math.round(300 * q) + ' ms']; },
      v: t => {
        let s = F(t, 0, T(40, 50, 'Non vectorisé', 'lb malt') + code(40, 60, 270, ['z = 0', 'for i in range(n):', '    z += w[i] * x[i]', 'z += b'], Math.floor(loop(t, .6) * 2) + 1));
        s += F(t, .3, T(340, 50, 'Vectorisé', 'lb acc') + code(340, 60, 270, ['z = np.dot(w, x) + b'], 0));
        const q = Math.min(1, Math.max(0, t - .8) / 4), q2 = Math.min(1, Math.max(0, t - .8) / .02);
        s += T(40, 240, 'boucle Python', 'sm') + `<rect x="40" y="250" width="560" height="26" rx="6" fill="var(--bg)" stroke="var(--line)"/><rect x="40" y="250" width="${560 * q}" height="26" rx="6" fill="var(--mal)"/>` + T(600, 296, Math.round(300 * q) + ' ms', 'mono e');
        s += T(40, 322, 'NumPy', 'sm') + `<rect x="40" y="332" width="560" height="26" rx="6" fill="var(--bg)" stroke="var(--line)"/><rect x="40" y="332" width="${Math.max(2, 560 * .002 * q2)}" height="26" rx="6" fill="var(--blue)"/>` + F(t, 1, T(60, 351, '0.6 ms', 'mono acc'));
        if (q >= 1) s += PO(t, 4.9, 470, 160, R(400, 130, 160, 60, 'bxb', 14) + T(480, 168, '× 500', 'big c inv'));
        return s;
      } },
    { t: 'Le principe : SIMD', tag: 'Concept', dur: 8, b: '<p><b>SIMD</b> : <i>Single Instruction, Multiple Data</i>. Le processeur (et encore plus le GPU) applique la même opération à plusieurs nombres d’un coup.</p><p>À gauche, une boucle visite les cases une par une. À droite, une instruction vectorielle traite une rangée entière à chaque cycle.</p>',
      cv: t => { const k = Math.floor(t * 4); return ['', `${Math.min(32, k)} contre ${Math.min(32, k * 4)} cases`]; },
      v: t => {
        const k = Math.floor(t * 4); let s = T(160, 50, 'une à la fois', 'lb c malt') + T(480, 50, 'une rangée par cycle', 'lb c acc');
        for (let i = 0; i < 32; i++) { const r = Math.floor(i / 4), c = i % 4; const d1 = (i % 32) < (k % 40), d2 = r < Math.floor((k % 40) / 1) && r * 4 < (k % 40) * 4; s += `<rect x="${100 + c * 32}" y="${70 + r * 34}" width="28" height="28" rx="5" fill="${i === k % 40 ? 'var(--sun)' : d1 ? 'var(--mal)' : 'var(--paper)'}" stroke="var(--line)"/>`; s += `<rect x="${420 + c * 32}" y="${70 + r * 34}" width="28" height="28" rx="5" fill="${r === k % 40 ? 'var(--sun)' : r < k % 40 ? 'var(--blue)' : 'var(--paper)'}" stroke="var(--line)"/>`; }
        s += F(t, .5, T(320, 370, 'même instruction, plusieurs données', 'lb c'));
        return s;
      } },
    { t: 'De deux boucles à zéro', tag: 'Code', dur: 10, b: '<p>On empile les exemples <b>en colonnes</b> dans $X$, et tout le calcul d’une itération tient en huit lignes, sans aucune boucle :</p><p>exactement les formules démontrées : $dZ = A - Y$, $dw = \\frac{1}{m} X dZ^\\top$, $db = \\frac{1}{m}\\sum dZ$.</p>',
      cv: t => [['2', '1', '0'][Math.min(2, Math.floor(t / 2.5))], ''],
      v: t => {
        const ph = Math.min(2, Math.floor(t / 2.5)); let s = '';
        ['Boucles : 2', 'Boucles : 1', 'Boucles : 0'].forEach((l, i) => s += `<g opacity="${i === ph ? 1 : .35}">${R(40 + i * 190, 30, 170, 36, i === ph ? 'bxb' : 'bx', 18)}${T(125 + i * 190, 53, l, 'lb c' + (i === ph ? ' inv' : ''))}</g>`);
        const C = [['for i in range(m):', '  for j in range(n_x):', '    dw[j] += x[j,i] * dz[i]'], ['for i in range(m):', '  dw += X[:, i] * dz[i]'], ['Z  = np.dot(w.T, X) + b', 'A  = sigmoid(Z)', 'dZ = A - Y', 'dw = np.dot(X, dZ.T) / m', 'db = np.sum(dZ) / m', 'w  = w - alpha * dw', 'b  = b - alpha * db']];
        s += code(60, 90, 520, C[ph], ph === 2 ? Math.floor(loop(t, 3.5) * 7) : Math.floor(loop(t, 1) * C[ph].length));
        return s;
      } },
    { t: 'Les dimensions', tag: 'Notation', b: '<p>$X \\in \\mathbb{R}^{n_x \\times m}$, $w \\in \\mathbb{R}^{n_x \\times 1}$, $Z, A \\in \\mathbb{R}^{1 \\times m}$, $b \\in \\mathbb{R}$.</p><p>$w^\\top X$ donne $(1 \\times n_x)(n_x \\times m) = (1 \\times m)$ : une valeur $z$ par exemple. Le $b$ est ajouté à chaque colonne : c’est le <b>broadcasting</b> de NumPy.</p>',
      c: ['0', '1 × m'],
      v: t => {
        const blk = (x, y, w, h, lab, dim, c, a) => PO(t, a, x + w / 2, y + h / 2, `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="6" fill="${c}" stroke="var(--ink)" stroke-width="1.4"/>` + T(x + w / 2, y + h / 2 + 6, lab, 'lb c') + T(x + w / 2, y + h + 20, dim, 'sm c mono'));
        let s = blk(30, 150, 110, 30, 'wᵀ', '1 × nₓ', '#ffe6a3', .1) + T(160, 172, '·', 'big c') + blk(180, 90, 200, 110, 'X', 'nₓ × m', 'var(--soft)', .4) + T(400, 172, '+ b', 'big c') + T(445, 172, '=', 'big c') + blk(470, 150, 140, 30, 'Z', '1 × m', '#fbe1e2', .8);
        const q = loop(t, 3); if (t > 1.2) { const cx = 180 + 200 * q; s += `<rect x="${cx - 4}" y="90" width="8" height="110" fill="var(--blue)" opacity=".4"/><rect x="${470 + 140 * q - 4}" y="150" width="8" height="30" fill="var(--blue)" opacity=".6"/>`; }
        s += F(t, 1.4, T(320, 290, 'chaque colonne de X (un exemple) donne une case de Z', 'c') + T(320, 318, 'b est ajouté à toutes les cases : broadcasting', 'sm c'));
        return s;
      } },
    { t: 'La boucle qui reste', tag: 'Limite', b: '<p>Une boucle ne peut pas disparaître : celle sur les <b>itérations</b> de la descente de gradient.</p><p>Chaque pas a besoin des paramètres produits par le pas précédent. On vectorise <b>à l’intérieur</b> d’une itération, jamais entre deux itérations.</p>',
      c: ['1', ''],
      v: t => {
        let s = ''; for (let i = 0; i < 5; i++) { const x = 30 + i * 120; s += PO(t, i * .3, x + 50, 170, R(x, 130, 100, 80, i === 4 ? 'bx' : 'pill', 14) + T(x + 50, 165, i === 4 ? '…' : 'itération ' + (i + 1), 'c') + T(x + 50, 188, i === 4 ? '' : 'w, b', 'sm c mono')); if (i < 4) s += F(t, i * .3 + .2, AR(x + 102, 170, x + 118, 170, 'lnb', 'arb')); }
        if (t > 1.6) s += runner([[80, 170], [560, 170]], t, 3);
        s += F(t, 1.8, T(320, 270, 'chaque pas dépend du précédent :', 'c') + T(320, 296, 'on ne peut pas les calculer en parallèle', 'lb c'));
        return s;
      } }
  ]
};

/* données disque / anneau */
const RING = (() => { const r = K.rng(5), out = []; for (let i = 0; i < 13; i++) { const a = r() * 6.28, d = Math.sqrt(r()) * .95; out.push([d * Math.cos(a), d * Math.sin(a), 1]); } for (let i = 0; i < 22; i++) { const a = i / 22 * 6.28 + r() * .2, d = 1.55 + r() * .6; out.push([d * Math.cos(a), d * Math.sin(a), 0]); } return out; })();
const L5 = {
  title: 'Un réseau à 2 couches', min: 14, lvl: 'Intermédiaire', lede: 'Quand une droite ne suffit plus : ajouter une couche cachée.',
  counters: ['erreurs', 'couche'],
  learn: [['Les limites d’une droite', 0], ['L’architecture et ses dimensions', 1], ['La propagation avant', 2], ['La formule générale', 3]],
  steps: [
    { t: 'Une droite ne suffit plus', tag: 'Problème', dur: 10, b: '<p>Un disque (rouge) entouré d’un anneau (vert). Aucune droite ne fait mieux que <b>13 erreurs sur 35</b> : le score obtenu en classant tout en « anneau ».</p><p>Ajoutons une couche cachée : la frontière devient <b>courbe</b>, et il n’y a plus aucune erreur. Même idée pour le XOR.</p>',
      cv: t => { if (t < 5) { const th = t * 1.3, f = (x, y) => (Math.cos(th) * x + Math.sin(th) * y + .3 * Math.sin(t)) >= 0 ? 1 : 0; return [RING.filter(([x, y, l]) => f(x, y) !== l).length + ' / 35', 'un neurone']; } return [(ease(p(t, 5.5, 1.5)) > .95 ? 0 : '…') + ' / 35', 'couche cachée']; },
      v: t => {
        let f, line;
        if (t < 5) { const th = t * 1.3, d = .3 * Math.sin(t); f = (x, y) => sig(4 * (Math.cos(th) * x + Math.sin(th) * y + d)); line = lineOf(Math.cos(th), Math.sin(th), d); }
        else { const q = ease(p(t, 5.5, 1.5)), r0 = 3.2 - 1.95 * q; f = (x, y) => sig(5 * (r0 - Math.hypot(x, y)) * (q > 0 ? 1 : 1)); line = (X, Y) => `<circle cx="${X(0)}" cy="${Y(0)}" r="${(X(r0) - X(0)).toFixed(1)}" fill="none" stroke="var(--ink)" stroke-width="2.6"/>`; }
        const pl = plane(RING, f, line, { lo: -2.6, hi: 2.6, r: 7 });
        let s = pl.s + T(390, 90, t < 5 ? 'Un seul neurone' : 'Réseau à couche cachée', 'lb') + T(390, 114, t < 5 ? 'une droite' : 'une frontière courbe', 'sm') + T(390, 170, 'Erreurs', 'sm') + T(390, 202, `${pl.mis} / 35`, 'big' + (pl.mis ? ' malt' : ' acc'));
        s += `<circle cx="400" cy="250" r="7" class="pm"/>` + T(414, 255, 'disque', 'sm') + `<circle cx="480" cy="250" r="7" class="pb"/>` + T(494, 255, 'anneau', 'sm');
        if (t > 4.4 && t < 5.6) s += PO(t, 4.4, 480, 320, R(390, 296, 200, 44, 'bxb', 22) + T(490, 324, '+ une couche cachée', 'lb c inv'));
        return s;
      } },
    { t: 'L’architecture', tag: 'Notation', b: '<p>Trois entrées, une couche cachée de 4 neurones, une sortie.</p><p>$W^{[1]} \\in \\mathbb{R}^{4 \\times 3}$, $b^{[1]} \\in \\mathbb{R}^{4 \\times 1}$, $W^{[2]} \\in \\mathbb{R}^{1 \\times 4}$, $b^{[2]} \\in \\mathbb{R}^{1 \\times 1}$.</p><p>On l’appelle un réseau <b>à 2 couches</b> : une cachée et une de sortie. On ne compte pas l’entrée.</p>',
      c: ['', '2 couches'],
      v: t => {
        const N = net({ sizes: [3, 4, 1], x0: 110, x1: 470, cy: 190, gap: 62, r: 20, fwd: t > 1.6 ? loop(t, 2.2) : undefined, lab: (l, i) => l === 0 ? 'x' + '₁₂₃'[i] : l === 1 ? 'a' + '₁₂₃₄'[i] : 'ŷ' });
        let s = F(t, 0, N.s);
        s += F(t, .5, T(110, 36, 'Entrée', 'lb c') + T(110, 56, 'n⁽⁰⁾ = 3', 'sm c mono') + T(290, 36, 'Cachée', 'lb c') + T(290, 56, 'n⁽¹⁾ = 4', 'sm c mono') + T(470, 36, 'Sortie', 'lb c') + T(470, 56, 'n⁽²⁾ = 1', 'sm c mono'));
        s += F(t, 1, T(200, 340, 'W⁽¹⁾ : 4 × 3', 'lb c mono acc') + T(200, 362, 'b⁽¹⁾ : 4 × 1', 'mono c') + T(380, 340, 'W⁽²⁾ : 1 × 4', 'lb c mono acc') + T(380, 362, 'b⁽²⁾ : 1 × 1', 'mono c'));
        s += F(t, 1.6, R(510, 150, 120, 80, 'bx', 12) + T(570, 182, 'on ne compte', 'sm c') + T(570, 200, 'pas l’entrée', 'sm c'));
        return s;
      } },
    { t: 'La propagation avant', tag: 'Concept', dur: 9, b: '<p>Couche par couche, la même opération :</p><p>$Z^{[1]} = W^{[1]} A^{[0]} + b^{[1]} \\qquad A^{[1]} = g^{[1]}(Z^{[1]})$</p><p>$Z^{[2]} = W^{[2]} A^{[1]} + b^{[2]} \\qquad A^{[2]} = \\sigma(Z^{[2]}) = \\hat Y$</p><p>avec $A^{[0]} = X$. Chaque couche est un perceptron… à plusieurs neurones.</p>',
      cv: t => ['', loop(t, 3) < .5 ? 'couche 1' : 'couche 2'],
      v: t => {
        const u = loop(t, 3); const N = net({ sizes: [3, 4, 1], x0: 90, x1: 330, cy: 190, gap: 60, r: 18, fwd: u, col: (l, i) => (l === 1 && u < .5) || (l === 2 && u >= .5) ? '#ffe6a3' : l === 0 ? 'var(--paper)' : 'var(--soft)' });
        let s = N.s;
        const fl = [['Z⁽¹⁾ = W⁽¹⁾A⁽⁰⁾ + b⁽¹⁾', 'A⁽¹⁾ = g⁽¹⁾(Z⁽¹⁾)'], ['Z⁽²⁾ = W⁽²⁾A⁽¹⁾ + b⁽²⁾', 'A⁽²⁾ = σ(Z⁽²⁾) = Ŷ']];
        fl.forEach((f, i) => { const on = (u < .5) === (i === 0); s += `<g opacity="${on ? 1 : .35}">${R(370, 90 + i * 120, 250, 90, on ? 'pill' : 'bx', 14)}${T(390, 118 + i * 120, 'couche ' + (i + 1), 'sm')}${T(390, 144 + i * 120, f[0], 'lb mono el')}${T(390, 166 + i * 120, f[1], 'lb mono el')}</g>`; });
        s += F(t, .6, T(90, 340, 'X = A⁽⁰⁾', 'mono c') + T(330, 340, 'Ŷ', 'lb c'));
        return s;
      } },
    { t: 'La formule générale', tag: 'Résultat', b: '<p>Pour toute couche $l$ :</p><p>$Z^{[l]} = W^{[l]} A^{[l-1]} + b^{[l]} \\qquad A^{[l]} = g^{[l]}(Z^{[l]})$</p><p>$g^{[l]}$ est la fonction d’activation de la couche. Et on <b>garde $Z^{[l]}$ en mémoire</b> (le « cache ») : la rétropropagation en aura besoin.</p>',
      c: ['', 'couche l'],
      v: t => {
        let s = PO(t, .1, 160, 170, R(60, 130, 200, 80, 'bx', 14) + T(160, 166, 'A⁽ˡ⁻¹⁾', 'big c') + T(160, 192, 'entrée de la couche', 'sm c'));
        s += F(t, .5, AR(264, 170, 330, 170, 'lnb', 'arb')) + PO(t, .7, 410, 170, R(334, 110, 160, 120, 'bxb', 16) + T(414, 156, 'Z = WA + b', 'lb c inv') + T(414, 186, 'A = g(Z)', 'lb c inv'));
        s += F(t, 1.1, AR(498, 170, 560, 170, 'lnb', 'arb') + T(590, 178, 'A⁽ˡ⁾', 'big c'));
        s += F(t, 1.6, `<path d="M414,234 L414,290" class="ln" stroke-dasharray="4 4" marker-end="url(#ar)"/>` + R(334, 294, 160, 50, 'pill', 12) + T(414, 324, 'cache : Z⁽ˡ⁾', 'lb c mono'));
        s += F(t, 2.1, T(240, 330, 'à garder pour le backward', 'sm e malt'));
        if (t > 1.2) s += runner([[264, 170], [560, 170]], t, 2.2);
        return s;
      } },
    { t: 'À vous !', tag: 'À vous', q: 's3q2', b: '<p>Règle des dimensions : $W^{[l]}$ est de taille $(n^{[l]},\\ n^{[l-1]})$.</p>', c: ['', '?'],
      v: t => net({ sizes: [5, 6, 1], x0: 140, x1: 500, cy: 200, gap: 44, r: 14, fwd: loop(t, 2.5) }).s + F(t, .3, T(140, 70, '30 entrées', 'lb c') + T(320, 70, '64 neurones', 'lb c') + T(500, 70, '1 sortie', 'lb c') + T(320, 370, 'X : 30 × 1000.   W⁽¹⁾ et Z⁽¹⁾ ?', 'lb c malt')) },
    { t: 'À retenir : séance 3', tag: 'À retenir', r: ['dz = a − y : le gradient est l’erreur de prédiction', 'dw = (1/m) X dZᵀ,  db = (1/m) Σ dz', 'Vectoriser : des produits matriciels au lieu de boucles', 'Réseau à 2 couches : Z⁽ˡ⁾ = W⁽ˡ⁾A⁽ˡ⁻¹⁾ + b⁽ˡ⁾, A⁽ˡ⁾ = g(Z⁽ˡ⁾)', 'Une couche cachée permet des frontières courbes'] }
  ]
};

export default {
  n: 3, t: 'Rétropropagation, vectorisation et premier réseau', lessons: [L1, L2, L3, L4, L5],
  quiz: [
    { id: 's3q1', tag: 'Séance 3 · question 1', q: 'Un exemple avec $x = (2, -1)$, $y = 1$ et une prédiction $a = 0.3$. Que vaut $dw$ ?', o: ['$(-1.4,\\ 0.7)$', '$(1.4,\\ -0.7)$', '$(-0.7,\\ -0.7)$'], a: 0, e: '$dz = a - y = -0.7$, puis $dw = dz\\,x = -0.7 \\times (2, -1) = (-1.4,\\ 0.7)$.' },
    { id: 's3q2', tag: 'Séance 3 · question 2', q: '$X \\in \\mathbb{R}^{30 \\times 1000}$ et une couche cachée de 64 neurones. Dimensions de $W^{[1]}$ et $Z^{[1]}$ ?', o: ['$(30, 64)$ et $(64, 1000)$', '$(64, 30)$ et $(64, 1000)$', '$(64, 30)$ et $(1000, 64)$'], a: 1, e: '$W^{[l]}$ : $(n^{[l]}, n^{[l-1]}) = (64, 30)$ et $Z^{[1]} = W^{[1]} X + b^{[1]}$ : $(64, 1000)$.' },
    { id: 's3q3', tag: 'Vrai ou faux', q: 'Avec la vectorisation, on peut aussi supprimer la boucle sur les itérations de la descente de gradient.', o: ['Vrai', 'Faux'], a: 1, e: 'Chaque pas dépend du précédent : cette boucle reste.' },
    { id: 's3q4', tag: 'Calcul', q: 'Que vaut $\\sigma\'(z)$ si $a = \\sigma(z) = 0.5$ ?', o: ['$0.5$', '$0.25$', '$1$'], a: 1, e: '$\\sigma\'(z) = a(1 - a) = 0.5 \\times 0.5 = 0.25$, son maximum.' },
    { id: 's3q5', tag: 'Dimensions', q: 'Avec $X \\in \\mathbb{R}^{n_x \\times m}$ et $dZ \\in \\mathbb{R}^{1 \\times m}$, quelle est la taille de $X\\,dZ^\\top$ ?', o: ['$n_x \\times 1$', '$1 \\times m$', '$m \\times n_x$'], a: 0, e: '$(n_x \\times m)(m \\times 1) = (n_x \\times 1)$ : la taille de $w$.' }
  ]
};
