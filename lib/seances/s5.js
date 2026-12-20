/* eslint-disable */
// @ts-nocheck
/* Séance 5 : Entraîner efficacement */
import { K } from '../kit';
const { T, R, L, AR, F, FX, PO, P, at, part, loop, dot, ring, runner, axes, fpts, box, bars, sig, fm, sci, ease, easeIO, p, code, net, table, valley, optimize, J2, rng, gauss } = K;

/* simulation : écart-type des activations dans un réseau ReLU de 15 couches */
let INIT = null;
function initSim() {
  if (INIT) return INIT; const n = 64, B = 40, r = rng(9), out = {};
  const X0 = Array.from({ length: n }, () => Array.from({ length: B }, () => gauss(r)));
  [['×1 (randn)', 1], ['×0.01', .01], ['Xavier', Math.sqrt(1 / n)], ['He', Math.sqrt(2 / n)]].forEach(([name, sc]) => {
    let A = X0, stds = [];
    for (let l = 0; l < 15; l++) { const W = Array.from({ length: n }, () => Array.from({ length: n }, () => gauss(r) * sc)); const Z = W.map(row => { const o = Array(B).fill(0); for (let j = 0; j < n; j++) { const w = row[j], a = A[j]; for (let b = 0; b < B; b++) o[b] += w * a[b]; } return o; }); A = Z.map(z => z.map(v => v > 0 ? v : 0)); let s = 0, c = 0; A.forEach(z => z.forEach(v => { s += v * v; c++; })); stds.push(Math.sqrt(s / c)); }
    out[name] = stds;
  });
  return INIT = out;
}
const COL = { '×1 (randn)': 'var(--mal)', '×0.01': '#b7791f', 'Xavier': 'var(--ben)', 'He': 'var(--blue)' };

const L1 = {
  title: 'Gradients évanescents et explosifs', min: 12, lvl: 'Avancé', lede: 'Un produit de nombreux facteurs explose ou s’éteint : pourquoi, comment le voir, comment le soigner.',
  counters: ['facteur f', 'après k couches'],
  learn: [['D’où vient le problème', 0], ['Reconnaître les symptômes', 1], ['La boîte à outils', 2]],
  steps: [
    { t: 'Un produit de facteurs', tag: 'Concept', dur: 9, b: '<p>De la couche $L$ à la couche 1, chaque couche multiplie le gradient par un facteur $\\approx w^{[l]} g\'(z^{[l]})$ :</p><p>$\\dfrac{\\partial \\mathcal{L}}{\\partial a^{[1]}} \\approx \\prod_{l=2}^{L} w^{[l]} g\'(z^{[l]}) \\cdot \\dfrac{\\partial \\mathcal{L}}{\\partial a^{[L]}} \\approx f^{L-1} \\cdots$</p><p>$f = 0.5$ : après 20 couches, $10^{-6}$, le gradient <b>s’évanouit</b>. $f = 1.5$ : il <b>explose</b>. Objectif : $f \\approx 1$ à chaque couche.</p>',
      cv: t => { const k = Math.min(20, Math.floor(Math.max(0, t - .4) * 4)); return ['0.5 · 1 · 1.5', `${sci(.5 ** k)} · 1 · ${sci(1.5 ** k)}`]; },
      v: t => {
        const A = axes({ x: 90, y: 40, w: 480, h: 290, xr: [0, 20], yr: [-7, 3], ylog: true, xt: [[0, '0'], [5, '5'], [10, '10'], [15, '15'], [20, '20']], yt: [[1e-6, '10⁻⁶'], [1e-3, '10⁻³'], [1, '1'], [100, '10²']], xl: 'nombre de couches traversées k', yl: 'facteur cumulé fᵏ' });
        const q = Math.min(1, Math.max(0, t - .4) * 4 / 20); let s = A.s;
        [[.5, 'var(--mal)', 'f = 0.5 : évanescent'], [1, 'var(--ben)', 'f = 1 : stable'], [1.5, 'var(--blue)', 'f = 1.5 : explosif']].forEach(([f, c, l], i) => { const pts = []; for (let k = 0; k <= 20; k++) pts.push([A.X(k), A.Y(Math.min(1e3, f ** k))]); s += P(pts, q, '', `fill="none" stroke="${c}" stroke-width="3.2"`); const e = at(pts, q); s += dot(e[0], e[1], 6, c) + F(t, 5.6 + i * .2, T(A.X(20) - 6, [A.Y(1e-6) + 22, A.Y(1) - 10, A.Y(500) + 4][i], l, 'lb e', `style="fill:${c}"`)); });
        return s;
      } },
    { t: 'Les symptômes', tag: 'Diagnostic', b: '<p><b>Gradient évanescent</b> : le coût stagne dès le début ; $\\|dW^{[1]}\\| \\ll \\|dW^{[L]}\\|$ ; les poids des premières couches ne bougent pas.</p><p><b>Gradient explosif</b> : le coût oscille violemment, puis affiche NaN ou inf ; les poids deviennent de plus en plus grands.</p>',
      c: ['', ''],
      v: t => {
        let s = PO(t, .1, 165, 200, R(20, 40, 290, 320, 'bx', 16) + T(40, 70, 'Évanescent', 'lb malt')) + PO(t, .3, 475, 200, R(330, 40, 290, 320, 'bx', 16) + T(350, 70, 'Explosif', 'lb acc'));
        const A1 = axes({ x: 50, y: 90, w: 230, h: 110, xr: [0, 50], yr: [0, 1], xl: 'itér.', yl: 'J' }), A2 = axes({ x: 360, y: 90, w: 230, h: 110, xr: [0, 50], yr: [0, 1], xl: 'itér.', yl: 'J' });
        s += F(t, .6, A1.s + A2.s);
        const q = ease(p(t, .8, 2)); s += P(fpts(k => .85 - .0006 * k + .01 * Math.sin(k), 0, 50, A1.X, A1.Y), q, '', 'fill="none" stroke="var(--mal)" stroke-width="3"');
        const pts = []; for (let k = 0; k <= 32; k++) pts.push([A2.X(k), A2.Y(Math.max(0, Math.min(1, .5 + .012 * k * Math.sin(k * 1.7) * (1 + k * .08))))]); s += P(pts, q, '', 'fill="none" stroke="var(--blue)" stroke-width="3"');
        s += F(t, 2.6, T(A2.X(36), A2.Y(.5), 'NaN', 'big malt'));
        s += F(t, 1.4, T(40, 250, '‖dW⁽¹⁾‖', 'mono') + `<rect x="130" y="236" width="6" height="20" rx="3" fill="var(--mal)"/>` + T(40, 284, '‖dW⁽ᴸ⁾‖', 'mono') + `<rect x="130" y="270" width="150" height="20" rx="3" fill="var(--mal)"/>` + T(40, 330, 'les premières couches n’apprennent pas', 'sm'));
        s += F(t, 1.6, T(350, 250, 'poids', 'mono') + `<rect x="420" y="236" width="${(30 + 150 * ease(p(t, 1.6, 2))).toFixed(1)}" height="20" rx="3" fill="var(--blue)"/>` + T(350, 330, 'le coût oscille, puis NaN / inf', 'sm'));
        return s;
      } },
    { t: 'La boîte à outils', tag: 'Remèdes', dur: 10, b: '<p>Cinq remèdes, tous vus dans ce cours :</p><p>• <b>Initialisation</b> Xavier (tanh) ou He (ReLU) : variance adaptée à la largeur.<br>• <b>Activation</b> ReLU / Leaky ReLU : $g\' = 1$ pour $z > 0$.<br>• <b>Normalisation</b> BatchNorm, LayerNorm : activations d’échelle contrôlée.<br>• <b>Connexions résiduelles</b> $a^{[l+2]} = g(z^{[l+2]} + a^{[l]})$ : un raccourci pour le gradient (ResNet).<br>• <b>Gradient clipping</b> : si $\\|g\\| > c$, $g \\leftarrow c\\,g/\\|g\\|$, contre l’explosion (fréquent en RNN).</p>',
      c: ['≈ 1', ''],
      v: t => {
        const it = ['Initialisation Xavier / He', 'Activation ReLU', 'Normalisation (BatchNorm…)', 'Connexions résiduelles', 'Gradient clipping']; let s = '';
        it.forEach((l, i) => s += FX(t, .2 + i * .3, R(20, 30 + i * 70, 270, 54, 'bx', 12) + `<circle cx="48" cy="${57 + i * 70}" r="14" fill="var(--blue)"/>` + T(48, 62 + i * 70, String(i + 1), 'c inv lb') + T(72, 62 + i * 70, l, '')));
        s += F(t, 1.4, [0, 1, 2].map(i => R(330 + i * 90, 60, 60, 40, 'pill', 10) + T(360 + i * 90, 85, 'a' + ['ˡ', 'ˡ⁺¹', 'ˡ⁺²'][i], 'c mono')).join('') + AR(392, 80, 418, 80) + AR(482, 80, 508, 80) + `<path d="M360,60 C360,20 540,20 540,58" fill="none" stroke="var(--ben)" stroke-width="2.6" marker-end="url(#ar)"/>` + T(450, 22, 'raccourci', 'sm c bent'));
        if (t > 1.6) s += runner([[360, 60], [380, 32], [450, 24], [520, 32], [540, 58]], t, 2);
        const A = axes({ x: 340, y: 170, w: 250, h: 180, xr: [-3, 3], yr: [-3, 3], xAxisAt: 0, yAxisAt: 0 });
        const u = loop(t, 3), g = [2.6 * Math.cos(u * 6.28), 2.6 * Math.sin(u * 6.28) * .9], n = Math.hypot(...g), c = 1.4, gc = n > c ? g.map(v => v * c / n) : g;
        s += F(t, 2, A.s + `<circle cx="${A.X(0)}" cy="${A.Y(0)}" r="${(A.X(c) - A.X(0)).toFixed(1)}" fill="none" stroke="var(--ben)" stroke-dasharray="5 4" stroke-width="2"/>` + `<line x1="${A.X(0)}" y1="${A.Y(0)}" x2="${A.X(g[0])}" y2="${A.Y(g[1])}" stroke="var(--mal)" stroke-width="2" stroke-dasharray="4 4" marker-end="url(#ar)"/>` + `<line x1="${A.X(0)}" y1="${A.Y(0)}" x2="${A.X(gc[0])}" y2="${A.Y(gc[1])}" class="lnb" marker-end="url(#arb)"/>` + T(600, 186, 'clipping : ‖g‖ ≤ c', 'sm e'));
        return s;
      } }
  ]
};

const L2 = {
  title: 'Initialisations Xavier et He', min: 14, lvl: 'Avancé', lede: 'D’où viennent les formules, et ce qu’elles changent sur 15 couches.',
  counters: ['initialisation', 'écart-type'],
  learn: [['La variance d’une somme', 0], ['tanh contre ReLU', 1], ['L’expérience des 15 couches', 2], ['Le code', 3]],
  steps: [
    { t: 'La variance d’une somme', tag: 'Démonstration', b: '<p>Un neurone à $n$ entrées : $z = \\sum_{j=1}^{n} w_j a_j$, avec $w_j$ et $a_j$ indépendants et $\\mathbb{E}[w_j] = 0$.</p><p>$\\mathrm{Var}(z) = \\sum_j \\mathrm{Var}(w_j a_j) = n\\,\\mathrm{Var}(w)\\,\\mathbb{E}[a^2]$</p><p>On veut <b>la même échelle à chaque couche</b> : $\\mathrm{Var}(z) = \\mathrm{Var}(z_{\\text{préc.}})$. Il faut donc que $\\mathrm{Var}(w)$ compense $n$.</p>',
      c: ['', ''],
      v: t => {
        const N = net({ sizes: [6, 1], x0: 140, x1: 360, cy: 190, gap: 46, r: 16, fwd: loop(t, 2), lab: (l, i) => l ? 'z' : 'a' });
        let s = N.s + F(t, .3, T(250, 60, 'n entrées', 'lb c'));
        s += F(t, .8, R(400, 90, 220, 60, 'bx', 12) + T(510, 126, 'z = Σ wⱼ aⱼ', 'lb c mono'));
        s += F(t, 1.4, R(400, 170, 220, 60, 'pill', 12) + T(510, 206, 'Var(z) = n·Var(w)·E[a²]', 'c mono el'));
        s += F(t, 2, R(400, 250, 220, 60, 'bxb', 12) + T(510, 278, 'même échelle partout', 'c inv') + T(510, 298, '⇒ Var(w) ∝ 1/n', 'lb c inv mono'));
        return s;
      } },
    { t: 'tanh contre ReLU', tag: 'Démonstration', b: '<p><b>tanh</b> : autour de 0, $\\mathbb{E}[a^2] \\approx \\mathrm{Var}(z_{\\text{préc.}})$, donc $\\mathrm{Var}(w) = \\dfrac{1}{n}$ : c’est <b>Xavier</b> (Glorot et Bengio, 2010, souvent simplifiée de $\\frac{2}{n_{in}+n_{out}}$).</p><p><b>ReLU</b> : la moitié des sorties est nulle, $\\mathbb{E}[a^2] = \\tfrac12 \\mathrm{Var}(z_{\\text{préc.}})$, donc il faut doubler : $\\mathrm{Var}(w) = \\dfrac{2}{n}$. C’est <b>He</b> (He et al., 2015).</p>',
      c: ['', ''],
      v: t => {
        const A = axes({ x: 60, y: 70, w: 240, h: 200, xr: [-3, 3], yr: [0, .45], yAxisAt: 0, xl: 'z' }), B = axes({ x: 360, y: 70, w: 240, h: 200, xr: [-3, 3], yr: [0, .45], yAxisAt: 0, xl: 'a = ReLU(z)' });
        const g = x => Math.exp(-x * x / 2) / 2.5066;
        let s = T(180, 50, 'z : centrée, variance v', 'lb c') + T(480, 50, 'ReLU : la moitié tombe à 0', 'lb c');
        s += A.s + `<path d="${K.d(fpts(g, -3, 3, A.X, A.Y))}L${A.X(3)},${A.Y(0)}L${A.X(-3)},${A.Y(0)}Z" fill="var(--soft)" stroke="var(--blue)" stroke-width="2"/>`;
        const q = ease(p(t, .6, 1.2)); s += B.s + `<path d="${K.d(fpts(g, 0, 3, B.X, B.Y))}L${B.X(3)},${B.Y(0)}L${B.X(0)},${B.Y(0)}Z" fill="var(--soft)" stroke="var(--blue)" stroke-width="2"/>` + `<path d="${K.d(fpts(g, -3, 0, B.X, B.Y))}L${B.X(0)},${B.Y(0)}L${B.X(-3)},${B.Y(0)}Z" fill="#fbe1e2" stroke="var(--mal)" stroke-width="2" opacity="${(1 - q).toFixed(2)}"/>` + `<rect x="${B.X(0) - 6}" y="${B.Y(.45 * q)}" width="12" height="${(B.Y(0) - B.Y(.45 * q)).toFixed(1)}" fill="var(--mal)"/>`;
        s += F(t, 1.8, T(B.X(0) + 12, B.Y(.42), '50 % de zéros', 'sm malt'));
        s += F(t, 2.2, R(60, 310, 240, 56, 'pill', 14) + T(180, 335, 'tanh : Xavier', 'lb c') + T(180, 356, 'Var(w) = 1/n', 'mono c') + R(360, 310, 240, 56, 'bxb', 14) + T(480, 335, 'ReLU : He', 'lb c inv') + T(480, 356, 'Var(w) = 2/n', 'mono c inv'));
        return s;
      } },
    { t: '15 couches ReLU', tag: 'Expérience', dur: 10, b: '<p>Simulation dans votre navigateur : un réseau ReLU de 15 couches de 64 neurones, quatre initialisations.</p><p>• <code>randn</code> sans réduction : l’échelle est multipliée par environ $\\sqrt{n/2} \\approx 5.7$ à chaque couche, <b>explosion</b>.<br>• ×0.01 : divisée par environ 18, <b>extinction</b>.<br>• Xavier avec ReLU : divisée par $\\sqrt 2$ à chaque couche, lente extinction.<br>• <b>He avec ReLU : stable</b>, l’écart-type reste proche de 1. C’est exactement le but.</p>',
      cv: t => { const S = initSim(), k = Math.min(14, Math.floor(Math.max(0, t - .3) * 2)); return ['He', fm(S.He[k], 2)]; },
      v: t => {
        const S = initSim(), k = Math.min(14, Math.floor(Math.max(0, t - .3) * 2)), q = Math.min(1, Math.max(0, t - .3) * 2 / 14);
        const A = axes({ x: 80, y: 40, w: 400, h: 300, xr: [1, 15], yr: [-15, 15], ylog: true, xt: [[1, '1'], [5, '5'], [10, '10'], [15, '15']], yt: [[1e-15, '10⁻¹⁵'], [1e-10, '10⁻¹⁰'], [1e-5, '10⁻⁵'], [1, '1'], [1e5, '10⁵'], [1e10, '10¹⁰'], [1e15, '10¹⁵']], xl: 'couche l', yl: 'écart-type des activations' });
        let s = A.s;
        Object.keys(S).forEach((n, i) => { const pts = S[n].map((v, l) => [A.X(l + 1), A.Y(Math.min(1e15, Math.max(1e-15, v)))]); s += P(pts, q, '', `fill="none" stroke="${COL[n]}" stroke-width="3"`); const e = at(pts, q); s += dot(e[0], e[1], 5, COL[n]); s += `<rect x="500" y="${70 + i * 40}" width="18" height="18" rx="4" fill="${COL[n]}"/>` + T(526, 84 + i * 40, n, 'lb') + T(526, 102 + i * 40, 'σ = ' + sci(S[n][k]), 'mono el'); });
        return s;
      } },
    { t: 'En pratique', tag: 'Code', b: '<p>Deux lignes suffisent :</p><p>He pour les couches ReLU, Xavier (ou LeCun) pour tanh, et les biais à zéro.</p><p>Les frameworks le font pour vous (<code>kaiming_normal_</code>, <code>xavier_normal_</code> en PyTorch), mais il faut savoir lequel choisir.</p>',
      c: ['He / Xavier', ''],
      v: t => code(60, 60, 520, ['# n : nombre d’entrées, k : nombre de neurones', '# He (ReLU)', 'W = np.random.randn(k, n) * np.sqrt(2/n)', '# Xavier / LeCun (tanh)', 'W = np.random.randn(k, n) * np.sqrt(1/n)', 'b = np.zeros((k, 1))'], [2, 4, 5][Math.floor(loop(t, 4.5) * 3)]) + F(t, .8, T(320, 300, 'écart-type He pour n = 512 : √(2/512) = 0.0625', 'lb c mono el')) },
    { t: 'À vous !', tag: 'À vous', q: 's5q1', b: '<p>Une couche ReLU à 512 entrées.</p>', c: ['He', '?'],
      v: t => net({ sizes: [7, 1], x0: 200, x1: 440, cy: 190, gap: 40, r: 14, fwd: loop(t, 2) }).s + F(t, .3, T(200, 40, '512 entrées', 'lb c') + T(440, 120, 'ReLU', 'lb c') + T(320, 370, 'écart-type des poids (He) ?', 'lb c malt')) }
  ]
};

/* nuage de points pour la normalisation des entrées */
const CLOUD = (() => { const r = rng(21), o = []; for (let i = 0; i < 60; i++) { const u = gauss(r), v = gauss(r); o.push([6 + 3.2 * u, 3 + .6 * v + .3 * u]); } return o; })();
const L3 = {
  title: 'Normaliser les entrées', min: 8, lvl: 'Intermédiaire', lede: 'Centrer et réduire chaque caractéristique : la vallée s’arrondit et tout va plus vite.',
  counters: ['μ', 'σ'],
  learn: [['Centrer et réduire', 0], ['Pourquoi ça accélère', 1]],
  steps: [
    { t: 'Centrer et réduire', tag: 'Concept', dur: 8, b: '<p>Pour chaque caractéristique :</p><p>$\\mu = \\dfrac{1}{m} \\sum_i x^{(i)} \\qquad \\sigma^2 = \\dfrac{1}{m} \\sum_i (x^{(i)} - \\mu)^2 \\qquad x := \\dfrac{x - \\mu}{\\sigma}$</p><p>Le nuage se centre sur l’origine puis prend la même échelle dans toutes les directions.</p><p><b>Attention</b> : on utilise les mêmes $\\mu$ et $\\sigma$ (ceux du train) pour le dev et le test.</p>',
      cv: t => [t < 2 ? '(6, 3)' : '(0, 0)', t < 4 ? '(3.2, 0.7)' : '(1, 1)'],
      v: t => {
        const A = axes({ x: 70, y: 40, w: 500, h: 300, xr: [-6, 14], yr: [-6, 6], xAxisAt: 0, yAxisAt: 0, xl: 'x₁', yl: 'x₂' });
        const q1 = ease(p(t, 1.2, 1.2)), q2 = ease(p(t, 3.2, 1.2)); let s = A.s;
        CLOUD.forEach(([x, y]) => { let a = x - 6 * q1, b = y - 3 * q1; a = a / (1 + (3.2 - 1) * q2); b = b / (1 + (.7 - 1) * q2); s += `<circle cx="${A.X(a)}" cy="${A.Y(b)}" r="4.5" fill="var(--blue)" opacity=".75"/>`; });
        s += T(560, 70, t < 1.2 ? 'données brutes' : t < 3.2 ? 'centrées : x − μ' : 'réduites : (x − μ) / σ', 'lb e');
        return s;
      } },
    { t: 'Pourquoi ça accélère', tag: 'Expérience', dur: 9, b: '<p>Si les caractéristiques ont des échelles très différentes, la fonction de coût forme une <b>vallée allongée</b> : il faut un petit $\\alpha$, et la descente zigzague.</p><p>Après normalisation, la vallée s’arrondit : on peut prendre un grand $\\alpha$ et filer droit au minimum. Même nombre de pas, résultat sans comparaison.</p>',
      cv: t => { const k = Math.min(12, Math.floor(Math.max(0, t - .5) * 2)), a = optimize('gd', { kappa: 20, alpha: .09, steps: 12, start: [-3.5, 1.2] })[k], b = optimize('gd', { kappa: 1, alpha: .9, steps: 12, start: [-3.5, 1.2] })[k]; return ['brutes ' + sci(J2(a, 20)), 'normalisées ' + sci(J2(b, 1))]; },
      v: t => {
        const k = Math.min(12, Math.floor(Math.max(0, t - .5) * 2)); let s = '';
        [[20, .09, 30, 'Entrées brutes'], [1, .9, 330, 'Entrées normalisées']].forEach(([kp, al, x0, lab]) => {
          const A = axes({ x: x0, y: 70, w: 270, h: 230, xr: [-4, 4], yr: [-4, 4], xAxisAt: 0, yAxisAt: 0 });
          const pth = optimize('gd', { kappa: kp, alpha: al, steps: 12, start: [-3.5, 1.2] }), pts = pth.slice(0, k + 1).map(w => [A.X(w[0]), A.Y(w[1])]);
          s += T(x0 + 135, 50, lab, 'lb c') + valley(A.X, A.Y, kp, [.5, 1.5, 3, 5, 7.5]) + A.s + `<path d="${K.d(pts)}" fill="none" stroke="var(--mal)" stroke-width="2.4"/>` + pts.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3" fill="var(--mal)"/>`).join('') + dot(pts[pts.length - 1][0], pts[pts.length - 1][1], 6) + T(x0 + 135, 330, `après ${k} pas : J = ${sci(J2(pth[k], kp))}`, 'mono c el');
        });
        return s;
      } }
  ]
};

const L4 = {
  title: 'Mini-batch', min: 12, lvl: 'Intermédiaire', lede: 'Combien d’exemples regarder avant chaque pas ? Tous, un seul, ou un petit paquet.',
  counters: ['taille', 'pas par époque'],
  learn: [['Le problème des grands jeux', 0], ['Batch, mini-batch, stochastique', 1], ['Un coût bruité', 2], ['L’algorithme', 3], ['Choisir la taille', 4]],
  steps: [
    { t: 'Le problème', tag: 'Problème', dur: 7, b: '<p>Avec $m = 5\\,000\\,000$ exemples, un seul pas de descente de gradient demande de traiter les cinq millions d’exemples.</p><p>C’est beaucoup trop lent : on attend longtemps avant de faire le moindre progrès.</p>',
      cv: t => ['5 000 000', '1'],
      v: t => { const q = Math.min(1, t / 5); let s = T(40, 80, 'm = 5 000 000 exemples', 'big'); for (let i = 0; i < 200; i++) s += `<rect x="${40 + (i % 40) * 14}" y="${110 + Math.floor(i / 40) * 14}" width="11" height="11" rx="2" fill="${i / 200 < q ? 'var(--blue)' : 'var(--line)'}"/>`; s += T(40, 230, 'exemples déjà traités pour le premier pas…', 'sm') + T(600, 230, Math.round(q * 100) + ' %', 'mono e'); if (q >= 1) s += PO(t, 5, 320, 300, R(190, 276, 260, 48, 'bxb', 24) + T(320, 306, 'enfin : 1 pas de gradient', 'lb c inv')); return s; } },
    { t: 'Trois façons', tag: 'Concept', dur: 9, b: '<p><b>Batch</b> (taille $m$) : gradient exact, mais très lent par itération.</p><p><b>Mini-batch</b> (64 à 512) : on découpe en paquets $X^{\\{t\\}}, Y^{\\{t\\}}$ et on fait un pas par paquet. Rapide et vectorisé : <b>le choix standard</b>.</p><p><b>Stochastique</b> (taille 1) : très bruité, et on perd l’avantage de la vectorisation.</p><p>Une <b>époque</b> = un passage complet sur le jeu : 1 pas (batch), $m/64$ pas (mini-batch de 64), $m$ pas (SGD).</p>',
      cv: t => ['m · 64 · 1', '1 · m/64 · m'],
      v: t => { let s = ''; const rows = [['Batch', 1, 'var(--blue)'], ['Mini-batch', 8, 'var(--ben)'], ['SGD', 40, 'var(--mal)']];
        rows.forEach(([l, n, c], i) => { const y = 70 + i * 100, w = 340 / n; s += T(40, y - 10, l, 'lb'); for (let j = 0; j < n; j++) { const on = j < (Math.floor(loop(t, 4) * n) + 1); s += `<rect x="${110 + j * w}" y="${y}" width="${Math.max(1, w - 2)}" height="40" rx="${Math.min(6, w / 3)}" fill="${on ? c : 'var(--line)'}" opacity="${on ? 1 : .6}"/>`; } s += T(600, y + 26, n === 1 ? '1 pas' : n === 8 ? 'un pas par paquet' : 'un pas par exemple', 'sm e'); });
        return s; } },
    { t: 'Un coût bruité', tag: 'Observation', dur: 8, b: '<p>Avec des mini-batchs, le coût de chaque paquet $J^{\\{t\\}}$ <b>baisse en tendance mais oscille</b> : chaque paquet est un peu différent.</p><p>Avec SGD, chaque pas ne voit qu’un exemple : le coût est très bruité, et l’on ne s’arrête jamais exactement au minimum.</p>',
      c: ['', ''],
      v: t => { const A = axes({ x: 70, y: 50, w: 500, h: 270, xr: [0, 120], yr: [0, 1.6], xt: [[40, '40'], [80, '80'], [120, '120']], yt: [[.5, '0.5'], [1, '1'], [1.5, '1.5']], xl: 'itération t', yl: 'coût J⁽ᵗ⁾' }); const r = rng(4), r2 = rng(8); const base = k => .15 + 1.1 * Math.exp(-k / 25);
        const q = ease(p(t, .2, 3)); let s = A.s; const mb = [], sg = [], bt = []; for (let k = 0; k <= 120; k++) { bt.push([A.X(k), A.Y(base(k))]); mb.push([A.X(k), A.Y(Math.max(0, base(k) + .12 * gauss(r)))]); sg.push([A.X(k), A.Y(Math.min(1.6, Math.max(0, base(k) + .35 * gauss(r2))))]); }
        s += P(sg, q, '', 'fill="none" stroke="var(--mal)" stroke-width="1.4" opacity=".7"') + P(mb, q, '', 'fill="none" stroke="var(--ben)" stroke-width="2"') + P(bt, q, '', 'fill="none" stroke="var(--blue)" stroke-width="3.4"');
        s += F(t, 3, T(560, 80, 'batch', 'lb e acc') + T(560, 102, 'mini-batch de 64', 'lb e bent') + T(560, 124, 'SGD', 'lb e malt')); return s; } },
    { t: 'L’algorithme', tag: 'Code', dur: 10, b: '<p>1. <b>Mélanger</b> à chaque époque, sinon les mini-batchs sont toujours les mêmes (et parfois triés par classe !).<br>2. <b>Découper</b> en mini-batchs ; le dernier peut être plus petit.<br>3 à 5. Exactement le cycle forward, backward, mise à jour, sur $X^{\\{t\\}}$ au lieu de $X$.</p><p>Dimensions : $X^{\\{t\\}} \\in \\mathbb{R}^{n_x \\times 64}$, $Y^{\\{t\\}} \\in \\mathbb{R}^{1 \\times 64}$.</p>',
      cv: t => ['64', 'époque ' + (1 + Math.floor(t / 5))],
      v: t => code(40, 30, 560, ['for epoque in range(nb_epoques):', '    perm = np.random.permutation(m)       # 1', '    Xm, Ym = X[:, perm], Y[:, perm]', '    for t in range(0, m, taille):         # 2', '        Xt = Xm[:, t:t+taille]', '        Yt = Ym[:, t:t+taille]', '        A, cache = forward(Xt, p)         # 3', '        J = cout(A, Yt)', '        g = backward(cache, Yt)           # 4', '        p = maj(p, g, alpha)              # 5'], [1, 2, 3, 4, 5, 6, 7, 8, 9, 3, 4, 5, 6, 7, 8, 9][Math.floor(loop(t, 8) * 16)], { lh: 26 }) },
    { t: 'Choisir la taille', tag: 'Pratique', b: '<p>Petit jeu ($m \\le 2000$) : batch, tout simplement.</p><p>Sinon : 64, 128, 256 ou 512, des <b>puissances de 2</b>, en restant dans la mémoire du GPU.</p>',
      c: ['64 → 512', ''],
      v: t => { let s = PO(t, .1, 160, 110, R(40, 70, 240, 80, 'pill', 16) + T(160, 104, 'm ≤ 2000', 'lb c mono') + T(160, 128, 'batch complet', 'c')); [64, 128, 256, 512].forEach((n, i) => s += PO(t, .5 + i * .2, 360 + i * 70, 260, `<rect x="${360 + i * 70 - 28}" y="${260 - 10 - i * 14}" width="56" height="${20 + i * 28}" rx="8" fill="var(--soft)" stroke="var(--blue)"/>` + T(360 + i * 70, 300, String(n), 'lb c mono'))); s += F(t, 1.4, T(465, 340, 'sinon : puissances de 2', 'c') + T(465, 362, 'dans la mémoire du GPU', 'sm c')); return s; } },
    { t: 'À vous !', tag: 'À vous', q: 's5q2', b: '<p>Un million d’exemples, des mini-batchs de 1 000.</p>', c: ['1 000', '?'],
      v: t => { let s = T(320, 60, 'm = 1 000 000', 'big c'); for (let i = 0; i < 100; i++) s += `<rect x="${70 + (i % 25) * 20}" y="${100 + Math.floor(i / 25) * 26}" width="16" height="20" rx="3" fill="${i === Math.floor(loop(t, 5) * 100) ? 'var(--sun)' : 'var(--soft)'}" stroke="var(--blue)" stroke-width=".8"/>`; return s + F(t, .5, T(320, 250, 'paquets de 1 000 : combien de mises à jour par époque ?', 'lb c malt')); } }
  ]
};

const VAL = { kappa: 25, start: [-3.6, 1.2], steps: 40 };
const OPT = [['gd', .075, 'descente simple', 'var(--mute)'], ['mom', .2, 'Momentum', 'var(--ben)'], ['rms', .2, 'RMSProp', '#b7791f'], ['adam', .5, 'Adam', 'var(--blue)']];
function race(t, kinds, title) {
  const A = axes({ x: 60, y: 60, w: 520, h: 260, xr: [-4, 4], yr: [-1.6, 1.6], xAxisAt: 0, yAxisAt: 0, xl: 'w₁', yl: 'w₂' }); const k = Math.min(40, Math.floor(Math.max(0, t - .4) * 6));
  let s = valley(A.X, A.Y, 25, [.3, 1, 2, 3.5, 5.5, 8]) + A.s + dot(A.X(0), A.Y(0), 5, 'var(--ben)');
  kinds.forEach(([kind, al, lab, c], i) => { const pth = optimize(kind, { ...VAL, alpha: al }).slice(0, k + 1).map(w => [A.X(w[0]), A.Y(Math.max(-1.7, Math.min(1.7, w[1])))]); s += `<path d="${K.d(pth)}" fill="none" stroke="${c}" stroke-width="2.6"/>` + dot(pth[pth.length - 1][0], pth[pth.length - 1][1], 6, c) + T(70, 360 + i * 0, '', '') + `<rect x="${70 + (i % 2) * 250}" y="${340 + Math.floor(i / 2) * 22}" width="16" height="16" rx="4" fill="${c}"/>` + T(94 + (i % 2) * 250, 353 + Math.floor(i / 2) * 22, `${lab} (α = ${al})`, 'sm'); });
  return s;
}
const L5 = {
  title: 'Momentum, RMSProp, Adam, AdamW', min: 18, lvl: 'Avancé', lede: 'Quatre façons de descendre plus intelligemment, toutes bâties sur les moyennes mobiles.',
  counters: ['itération', 'J'],
  learn: [['Les moyennes mobiles exponentielles', 0], ['Momentum', 1], ['RMSProp', 2], ['Adam', 3], ['La course en relief', 4], ['Les comparer', 5], ['AdamW', 6]],
  steps: [
    { t: 'Moyennes mobiles', tag: 'Outil', dur: 9, b: '<p>La brique de base :</p><p>$v_t = \\beta\\, v_{t-1} + (1 - \\beta)\\,\\theta_t, \\qquad v_0 = 0$</p><p>$v_t$ est environ la moyenne des $\\frac{1}{1-\\beta}$ dernières valeurs ($\\beta = 0.9$ : les 10 derniers jours).</p><p><b>Correction du biais</b> : $\\hat v_t = \\dfrac{v_t}{1 - \\beta^t}$. Grand effet au début (la courbe rouge part de 0 à tort), aucun effet ensuite.</p>',
      cv: t => ['jour ' + Math.min(120, Math.floor(t * 18)), ''],
      v: t => { const A = axes({ x: 70, y: 50, w: 500, h: 270, xr: [0, 120], yr: [0, 32], xt: [[40, '40'], [80, '80'], [120, '120']], yt: [[10, '10'], [20, '20'], [30, '30']], xl: 'jour t', yl: 'température (°C)' }); const r = rng(13), d = []; for (let k = 0; k <= 120; k++) d.push(10 + 12 * Math.sin(k / 120 * 3.14) + 3 * gauss(r));
        const n = Math.min(120, Math.floor(t * 18)); let s = A.s; d.slice(0, n + 1).forEach((v, k) => s += `<circle cx="${A.X(k)}" cy="${A.Y(v)}" r="2.6" fill="var(--mute)" opacity=".6"/>`);
        let v = 0; const raw = [], cor = []; d.forEach((x, k) => { v = .9 * v + .1 * x; raw.push([A.X(k), A.Y(v)]); cor.push([A.X(k), A.Y(v / (1 - .9 ** (k + 1)))]); });
        s += `<path d="${K.d(raw.slice(0, n + 1))}" fill="none" stroke="var(--mal)" stroke-width="2.4" stroke-dasharray="6 4"/><path d="${K.d(cor.slice(0, n + 1))}" fill="none" stroke="var(--blue)" stroke-width="3"/>`;
        s += F(t, 1, T(560, 70, 'moyenne mobile corrigée', 'lb e acc') + T(560, 92, 'sans correction (part de 0)', 'sm e malt')); return s; } },
    { t: 'Momentum', tag: 'Optimiseur', dur: 9, b: '<p>Intuition : une bille qui roule. Les oscillations « en travers » se compensent dans la moyenne ; le mouvement « le long » de la vallée s’accumule.</p><p>$v_{dW} = \\beta\\, v_{dW} + (1 - \\beta)\\, dW \\qquad W := W - \\alpha\\, v_{dW}$</p><p>(idem pour $b$), avec $\\beta = 0.9$ en général. Ici, le zigzag de la descente simple est amorti.</p>',
      cv: t => { const k = Math.min(40, Math.floor(Math.max(0, t - .4) * 6)); return [String(k), 'simple ' + sci(J2(optimize('gd', { ...VAL, alpha: .075 })[k], 25)) + ' · Mom. ' + sci(J2(optimize('mom', { ...VAL, alpha: .2 })[k], 25))]; },
      v: t => race(t, [OPT[0], OPT[1]]) },
    { t: 'RMSProp', tag: 'Optimiseur', dur: 9, b: '<p>Chaque composante est divisée par sa <b>taille typique</b> : grand gradient, petit pas ; petit gradient, grand pas.</p><p>$s_{dW} = \\beta_2\\, s_{dW} + (1 - \\beta_2)\\, dW^2 \\qquad W := W - \\alpha \\dfrac{dW}{\\sqrt{s_{dW}} + \\epsilon}$</p><p>Opérations élément par élément, $\\epsilon \\approx 10^{-8}$. Honnêtement : une vallée alignée sur les axes, comme ici, est le <b>cas idéal</b> pour RMSProp.</p>',
      cv: t => { const k = Math.min(40, Math.floor(Math.max(0, t - .4) * 6)); return [String(k), 'RMSProp ' + sci(J2(optimize('rms', { ...VAL, alpha: .2 })[k], 25))]; },
      v: t => race(t, [OPT[0], OPT[2]]) },
    { t: 'Adam', tag: 'Optimiseur', dur: 9, b: '<p><b>Adam</b> = Momentum + RMSProp + correction du biais :</p><p>$v = \\beta_1 v + (1-\\beta_1)\\, dW$ (direction)<br>$s = \\beta_2 s + (1-\\beta_2)\\, dW^2$ (échelle)<br>$\\hat v = \\dfrac{v}{1-\\beta_1^t}, \\quad \\hat s = \\dfrac{s}{1-\\beta_2^t}$<br>$W := W - \\alpha \\dfrac{\\hat v}{\\sqrt{\\hat s} + \\epsilon}$</p><p>Hyperparamètres (Kingma et Ba, 2015) : $\\alpha$ à régler, $\\beta_1 = 0.9$, $\\beta_2 = 0.999$, $\\epsilon = 10^{-8}$.</p>',
      cv: t => { const k = Math.min(40, Math.floor(Math.max(0, t - .4) * 6)); return [String(k), 'Adam ' + sci(J2(optimize('adam', { ...VAL, alpha: .5 })[k], 25))]; },
      v: t => race(t, [OPT[0], OPT[3]]) },
    { t: 'La course en relief', tag: 'Expérience', dur: 11, three: 'race', b: '<p>Les quatre optimiseurs partent du même point de la même vallée, $J = (w_1^2 + 25\\,w_2^2)/2$, étroite en $w_2$. <b>Glissez pour tourner la vue.</b></p><p>La <b>descente simple</b> rebondit d’un flanc à l’autre à chaque pas. <b>Momentum</b> rebondit moins et avance plus vite le long du fond. <b>RMSProp</b> et <b>Adam</b> normalisent le pas : ils quittent le flanc raide en quelques itérations. Adam, avec $\\alpha = 0.5$, fait de grands pas et dépasse le fond avant d’y revenir.</p>',
      cv: t => { const k = Math.min(40, Math.floor(Math.max(0, t - .4) * 6)); return [String(k), 'simple ' + sci(J2(optimize('gd', { ...VAL, alpha: .075 })[k], 25)) + ' · Adam ' + sci(J2(optimize('adam', { ...VAL, alpha: .5 })[k], 25))]; },
      v: t => race(t, OPT) },
    { t: 'Les comparer', tag: 'Expérience', dur: 9, b: '<p>Même vallée, quatre optimiseurs, 40 itérations, calculés en direct.</p><p>Sur cette vallée alignée sur les axes, RMSProp l’emporte nettement : c’est son cas idéal. En pratique, <b>Adam est le choix par défaut</b> : robuste sur des problèmes très variés. SGD + Momentum reste courant en vision et peut mieux généraliser.</p>',
      cv: t => ['40', ''],
      v: t => { const A = axes({ x: 80, y: 40, w: 470, h: 260, xr: [0, 40], yr: [-12, 2], ylog: true, xt: [[0, '0'], [10, '10'], [20, '20'], [30, '30'], [40, '40']], yt: [[1e-10, '10⁻¹⁰'], [1e-6, '10⁻⁶'], [1e-2, '10⁻²'], [10, '10']], xl: 'itération', yl: 'J (échelle log)' }); const q = Math.min(1, Math.max(0, t - .3) / 4); let s = A.s;
        OPT.forEach(([k, al, lab, c], i) => { const pts = optimize(k, { ...VAL, alpha: al }).map((w, j) => [A.X(j), A.Y(Math.max(1e-12, J2(w, 25)))]); s += P(pts, q, '', `fill="none" stroke="${c}" stroke-width="3"`); const e = at(pts, q); s += dot(e[0], e[1], 5, c) + `<rect x="${A.X(0) + 20 + (i % 2) * 220}" y="${342 + Math.floor(i / 2) * 22}" width="14" height="14" rx="3" fill="${c}"/>` + T(A.X(0) + 40 + (i % 2) * 220, 354 + Math.floor(i / 2) * 22, lab, 'sm'); });
        return s; } },
    { t: 'AdamW', tag: 'Optimiseur', b: '<p>Le problème de la régularisation L2 « dans » Adam : on ajoute $\\lambda W$ au gradient, puis Adam le divise par $\\sqrt{\\hat s}$. La décroissance effective vaut $\\approx \\lambda W / \\sqrt{\\hat s}$ : les poids aux grands gradients sont <b>moins régularisés</b>.</p><p><b>AdamW</b> applique la décroissance à part : $W := W - \\alpha\\left(\\dfrac{\\hat v}{\\sqrt{\\hat s} + \\epsilon} + \\lambda W\\right)$.</p><p>Exemple ($w = 1$, $\\lambda = 0.01$) : avec L2, un facteur 100 sépare les deux poids ; avec AdamW, ils sont régularisés pareil. C’est l’optimiseur de référence des Transformers (<code>torch.optim.AdamW</code>).</p>',
      c: ['', ''],
      v: t => { let s = T(320, 50, 'décroissance effective pour w = 1, λ = 0.01', 'lb c'); const X = v => 230 + Math.log10(v / 1e-4) / 3 * 360;
        [['L2 dans Adam', '√ŝ = 10', .001], ['L2 dans Adam', '√ŝ = 0.1', .1], ['AdamW', '√ŝ = 10', .01], ['AdamW', '√ŝ = 0.1', .01]].forEach(([a, b, v], i) => { const y = 80 + i * 66 + (i > 1 ? 20 : 0), q = ease(p(t, .3 + i * .3, .8)); s += T(40, y + 20, a, 'lb') + T(40, y + 40, b, 'sm mono') + `<rect x="230" y="${y + 6}" width="${((X(v) - 230) * q).toFixed(1)}" height="30" rx="6" fill="${i < 2 ? 'var(--mal)' : 'var(--blue)'}"/>` + F(t, .6 + i * .3, T(240 + (X(v) - 230) * q, y + 27, String(v), 'mono')); });
        s += F(t, 1.8, T(600, 225, '× 100 d’écart', 'lb e malt') + T(600, 372, 'identiques', 'lb e acc')); return s; } }
  ]
};

const L6 = {
  title: 'Planifier α, chercher les hyperparamètres', min: 16, lvl: 'Avancé', lede: 'Faire décroître α, choisir quoi régler en premier, et chercher au hasard plutôt qu’en grille.',
  counters: ['α', ''],
  learn: [['Pourquoi décroître α', 0], ['Les plans de α et le warmup', 1], ['L’ordre de réglage', 2], ['Grille ou hasard', 3], ['L’échelle logarithmique', 4], ['Panda ou caviar', 5]],
  steps: [
    { t: 'Pourquoi décroître α', tag: 'Concept', dur: 9, b: '<p>Avec un $\\alpha$ constant et des mini-batchs bruités, on tourne autour du minimum sans jamais s’y poser.</p><p>Avec $\\alpha_t = \\dfrac{0.3}{1 + 0.08\\,t}$ : <b>grands pas au début</b> pour avancer vite, <b>petits pas à la fin</b> pour se stabiliser.</p>',
      cv: t => { const k = Math.min(100, Math.floor(t * 14)); return ['0.3 · ' + fm(.3 / (1 + .08 * k), 3), 'itér. ' + k]; },
      v: t => { const A = axes({ x: 70, y: 50, w: 500, h: 270, xr: [0, 100], yr: [-1.2, 3.2], xAxisAt: 0, xt: [[20, '20'], [60, '60'], [100, '100']], yt: [[2, '2'], [1, '1'], [-1, '−1']], xl: 'itération', yl: 'w (minimum en 0)' }); const r = rng(31), r2 = rng(31); let a = 3, b = 3; const P1 = [], P2 = []; for (let k = 0; k <= 100; k++) { P1.push([A.X(k), A.Y(a)]); P2.push([A.X(k), A.Y(b)]); const g1 = a + 1.6 * gauss(r), g2 = b + 1.6 * gauss(r2); a -= .3 * g1; b -= .3 / (1 + .08 * k) * g2; }
        const q = Math.min(1, t * 14 / 100); return A.s + P(P1, q, '', 'fill="none" stroke="var(--mal)" stroke-width="1.8"') + P(P2, q, '', 'fill="none" stroke="var(--blue)" stroke-width="3"') + F(t, 1, T(560, 70, 'α = 0.3 constant', 'lb e malt') + T(560, 92, 'α décroissant', 'lb e acc')); } },
    { t: 'Les plans de α', tag: 'Concept', dur: 9, b: '<p>Plusieurs formules, avec $\\alpha_0 = 0.1$ :</p><p>• inverse : $\\alpha_t = \\dfrac{\\alpha_0}{1 + k t}$<br>• exponentielle : $\\alpha_t = 0.95^t \\alpha_0$<br>• par paliers : $\\alpha$ divisé par 2 toutes les 10 époques<br>• cosinus : $\\tfrac{\\alpha_0}{2}\\big(1 + \\cos\\tfrac{\\pi(t - t_w)}{T - t_w}\\big)$</p><p><b>Warmup</b> : démarrer avec un petit $\\alpha$ qui monte pendant quelques époques ($t_w = 5$) évite les premiers pas instables, quand les statistiques d’Adam sont encore mal estimées. Très utilisé pour les Transformers.</p>',
      cv: t => ['α₀ = 0.1', ''],
      v: t => { const A = axes({ x: 70, y: 50, w: 500, h: 260, xr: [0, 50], yr: [0, .11], xt: [[10, '10'], [20, '20'], [30, '30'], [40, '40'], [50, '50']], yt: [[.05, '0.05'], [.1, '0.1']], xl: 'époque t', yl: 'αₜ' });
        const S = [[k => .1 / (1 + .1 * k), 'inverse', 'var(--mute)'], [k => .1 * .95 ** k, 'exponentielle', 'var(--ben)'], [k => .1 / 2 ** Math.floor(k / 10), 'paliers', '#b7791f'], [k => k < 5 ? .1 * k / 5 : .05 * (1 + Math.cos(Math.PI * (k - 5) / 45)), 'cosinus + warmup', 'var(--blue)']];
        let s = `<rect x="${A.X(0)}" y="${A.Y(.11)}" width="${A.X(5) - A.X(0)}" height="${A.Y(0) - A.Y(.11)}" fill="#fff1c6"/>` + T(A.X(2.5), A.Y(.105), 'warmup', 'sm c') + A.s;
        S.forEach(([f, l, c], i) => { s += P(fpts(f, 0, 50, A.X, A.Y, 300), ease(p(t, .2 + i * .5, 1.4)), '', `fill="none" stroke="${c}" stroke-width="${i === 3 ? 3.4 : 2.4}"`) + F(t, .8 + i * .5, `<rect x="${80 + i * 130}" y="352" width="14" height="14" rx="3" fill="${c}"/>` + T(100 + i * 130, 364, l, 'sm')); });
        return s; } },
    { t: 'Quoi régler en premier', tag: 'Pratique', b: '<p>Un ordre indicatif, proposé par Andrew Ng : une heuristique, pas une loi.</p><p>1. le taux d’apprentissage $\\alpha$ ;<br>2. $\\beta$ (Momentum), la taille du mini-batch, le nombre d’unités cachées ;<br>3. le nombre de couches, la décroissance de $\\alpha$ ;<br>rarement : $\\beta_1$, $\\beta_2$, $\\epsilon$ d’Adam.</p>',
      c: ['n° 1', ''],
      v: t => { const L0 = [['α', 560, 'var(--blue)'], ['β, mini-batch, unités cachées', 420, '#5b84ff'], ['couches, décroissance de α', 300, '#94acf0'], ['β₁, β₂, ε d’Adam', 160, '#c9d6fb']]; let s = T(40, 50, 'importance décroissante', 'sm'); L0.forEach(([l, w, c], i) => s += FX(t, .2 + i * .35, `<rect x="40" y="${70 + i * 72}" width="${w}" height="54" rx="12" fill="${c}"/>` + T(60, 104 + i * 72, l, 'lb' + (i < 2 ? ' inv' : '')))); return s; } },
    { t: 'Grille ou hasard', tag: 'Concept', dur: 8, b: '<p>Avec une <b>grille</b> 3 × 3, on n’essaie que <b>3 valeurs</b> de l’hyperparamètre important ($\\alpha$), répétées trois fois pour l’hyperparamètre sans importance ($\\epsilon$).</p><p>Avec 9 essais <b>au hasard</b>, on essaie <b>9 valeurs différentes</b> de $\\alpha$ (Bergstra et Bengio, 2012). Puis on zoome sur la zone prometteuse.</p>',
      cv: t => ['3 valeurs · 9 valeurs', ''],
      v: t => { const r = rng(17); const G = [], H = []; for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) G.push([.2 + .3 * i, .2 + .3 * j]); for (let i = 0; i < 9; i++) H.push([.08 + .84 * r(), .08 + .84 * r()]);
        let s = ''; [[G, 40, 'Grille'], [H, 340, 'Aléatoire']].forEach(([pts, x0, l]) => { s += T(x0 + 130, 40, l, 'lb c') + R(x0, 56, 260, 220, 'bx', 10) + T(x0 + 130, 300, 'α (important) →', 'sm c') + `<text transform="translate(${x0 - 10},166) rotate(-90)" class="sm c">ε (peu important) →</text>`;
          pts.forEach(([a, b], i) => s += PO(t, .2 + i * .1, x0 + a * 260, 276 - b * 220, `<circle cx="${x0 + a * 260}" cy="${276 - b * 220}" r="7" fill="var(--blue)"/>`));
          if (t > 1.6) pts.forEach(([a, b]) => { const y = 276 - b * 220, q = ease(p(t, 1.6, 1)); s += `<line x1="${x0 + a * 260}" x2="${x0 + a * 260}" y1="${y}" y2="${y + (330 - y) * q}" stroke="var(--blue)" stroke-dasharray="3 3" opacity=".6"/>` + (q >= 1 ? `<path d="M${x0 + a * 260},330 l-6,10 h12z" fill="var(--mal)"/>` : ''); }); });
        s += F(t, 2.8, T(170, 372, '3 valeurs de α', 'lb c malt') + T(470, 372, '9 valeurs de α', 'lb c acc')); return s; } },
    { t: 'L’échelle logarithmique', tag: 'Concept', dur: 8, b: '<p>Pour $\\alpha \\in [10^{-4}, 1]$, tirer <b>uniformément</b> mettrait 90 % des essais dans $[0.1, 1]$.</p><p>On tire plutôt l’<b>exposant</b> : $r \\sim \\mathcal{U}[-4, 0]$, puis $\\alpha = 10^r$. Chaque décade reçoit autant d’essais.</p><p>Même idée pour $\\beta \\in [0.9, 0.999]$ : on tire $1 - \\beta$ en échelle logarithmique.</p>',
      cv: t => ['10ʳ', ''],
      v: t => { const r = rng(5), X = v => 70 + (Math.log10(v) + 4) / 4 * 500; let s = ''; [[0, 'tirage uniforme sur α'], [1, 'tirage uniforme sur l’exposant']].forEach(([k, l]) => { const y0 = 110 + k * 150; s += T(70, y0 - 40, l, 'lb' + (k ? ' acc' : ' malt')) + L(70, y0, 570, y0, 'ln'); [-4, -3, -2, -1, 0].forEach(e => s += L(X(10 ** e), y0 - 4, X(10 ** e), y0 + 4, 'ln') + T(X(10 ** e), y0 + 22, e ? '10' + '⁻' + '⁰¹²³⁴'[-e] : '1', 'sm c'));
          const n = Math.min(30, Math.floor(Math.max(0, t - .3) * 10)); for (let i = 0; i < n; i++) { const v = k ? 10 ** (-4 + 4 * r()) : 1e-4 + r() * (1 - 1e-4); s += `<circle cx="${X(v).toFixed(1)}" cy="${y0 - 14 - (i % 3) * 8}" r="5" fill="${k ? 'var(--blue)' : 'var(--mal)'}" opacity=".8"/>`; } }); return s; } },
    { t: 'Panda ou caviar', tag: 'Pratique', dur: 8, b: '<p>Deux façons de travailler :</p><p>• le <b>panda</b> : peu de calcul, on surveille un seul modèle et on l’ajuste au jour le jour ;<br>• le <b>caviar</b> : beaucoup de calcul, on entraîne de nombreux modèles en parallèle et on garde le meilleur.</p>',
      c: ['', ''],
      v: t => { let s = ''; const A1 = axes({ x: 50, y: 70, w: 230, h: 220, xr: [0, 10], yr: [0, 1.2], xl: 'jours', yl: 'J' }), A2 = axes({ x: 350, y: 70, w: 230, h: 220, xr: [0, 10], yr: [0, 1.2], xl: 'temps', yl: 'J' });
        s += T(165, 46, 'Panda : un modèle', 'lb c') + T(465, 46, 'Caviar : beaucoup de modèles', 'lb c') + A1.s + A2.s; const q = ease(p(t, .3, 3.5));
        s += P(fpts(k => 1 - .25 * Math.min(k, 3) / 3 + (k > 3 ? .1 : 0) - .2 * Math.max(0, Math.min(k - 3.5, 3)) / 3 - .25 * Math.max(0, k - 7) / 3, 0, 10, A1.X, A1.Y, 100), q, 'lnb', 'stroke-width="3"');
        for (let i = 0; i < 7; i++) { const f = k => .25 + .7 * Math.exp(-k * (.15 + i * .07)) + .05 * i; s += P(fpts(f, 0, 10, A2.X, A2.Y, 60), q, '', `fill="none" stroke="${i === 6 ? 'var(--mal)' : i === 0 ? 'var(--ben)' : '#94acf0'}" stroke-width="${i === 0 ? 3.2 : 1.8}"`); }
        s += F(t, 3.4, T(465, 320, 'on garde le meilleur', 'sm c bent')); return s; } },
    { t: 'À retenir : séance 5', tag: 'À retenir', r: ['Le gradient est un produit : il explose ou s’éteint si f ≠ 1', 'He (Var(w) = 2/n) pour ReLU, Xavier (1/n) pour tanh', 'Mini-batch de 64 à 512 : le bon compromis', 'Adam = Momentum + RMSProp + biais ; AdamW découple', 'α est l’hyperparamètre n° 1 : échelle log, hasard'] }
  ]
};

export default {
  n: 5, t: 'Entraîner efficacement', lessons: [L1, L2, L3, L4, L5, L6],
  quiz: [
    { id: 's5q1', tag: 'Séance 5 · question 1', q: 'Couche ReLU à 512 entrées. Écart-type des poids avec l’initialisation de He ?', o: ['$\\sqrt{2/512} \\approx 0.0625$', '$\\sqrt{1/512} \\approx 0.0442$', '$1$'], a: 0, e: 'He : $\\mathrm{Var}(w) = 2/n$, donc $\\sigma = \\sqrt{2/512} = 0.0625$ ($0.0442$ est Xavier).' },
    { id: 's5q2', tag: 'Séance 5 · question 2', q: '$m = 1\\,000\\,000$ exemples, mini-batchs de 1 000. Combien de mises à jour par époque ?', o: ['1', '1 000', '1 000 000'], a: 1, e: 'Une mise à jour par mini-batch : $10^6 / 10^3 = 1\\,000$ pas par époque.' },
    { id: 's5q3', tag: 'Concept', q: 'Adam combine…', o: ['Momentum et dropout', 'Momentum, RMSProp et une correction du biais', 'RMSProp et la régularisation L2'], a: 1, e: '$v$ (Momentum) donne la direction, $s$ (RMSProp) l’échelle, et les deux sont corrigés du biais.' },
    { id: 's5q4', tag: 'Concept', q: 'Pour chercher $\\alpha \\in [10^{-4}, 1]$, on tire…', o: ['$\\alpha$ uniformément', '$r \\sim \\mathcal{U}[-4, 0]$ puis $\\alpha = 10^r$', '$\\alpha$ sur une grille régulière'], a: 1, e: 'L’échelle logarithmique donne autant d’essais à chaque décade.' },
    { id: 's5q5', tag: 'Vrai ou faux', q: 'Pour normaliser le dev et le test, on recalcule $\\mu$ et $\\sigma$ sur ces ensembles.', o: ['Vrai', 'Faux'], a: 1, e: 'On utilise les $\\mu$ et $\\sigma$ du train, pour que le modèle voie les mêmes transformations.' }
  ]
};
