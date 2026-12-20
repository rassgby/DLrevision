/* eslint-disable */
// @ts-nocheck
/* Séance 2 : Apprendre : coût et descente de gradient */
import { K } from '../kit';
const { T, R, L, AR, F, FX, PO, P, at, part, loop, dot, ring, runner, axes, fpts, box, bars, sig, fm, ease, easeIO, p, op } = K;
const J = w => (w - 2) ** 2, dJ = w => 2 * (w - 2);
const iters = (w0, a, n) => { const o = [w0]; for (let i = 0; i < n; i++) o.push(o[i] - a * dJ(o[i])); return o; };

/* courbe sigmoïde réutilisée */
function sigPlot(t, o = {}) {
  const A = axes({ x: 70, y: 60, w: 500, h: 260, xr: [-6, 6], yr: [0, 1], yAxisAt: 0, xt: [[-4, '−4'], [-2, '−2'], [2, '2'], [4, '4']], yt: [[.5, '0.5'], [1, '1']], xl: 'z', yl: 'σ(z)' });
  let s = `<line x1="70" x2="580" y1="${A.Y(1)}" y2="${A.Y(1)}" class="dash"/><line x1="70" x2="580" y1="${A.Y(.5)}" y2="${A.Y(.5)}" class="dash" opacity=".5"/>` + A.s;
  s += P(fpts(sig, -6, 6, A.X, A.Y), o.draw ?? 1, 'lnb', 'stroke-width="3.4"');
  return { A, s };
}

const L1 = {
  title: 'La sigmoïde', min: 8, lvl: 'Débutant', lede: 'Pourquoi une simple droite ne peut pas donner une probabilité, et la fonction qui règle le problème.',
  counters: ['z', 'sortie'],
  learn: [['Pourquoi une droite ne suffit pas', 0], ['La forme de la sigmoïde', 1], ['Ses trois repères', 2], ['La formulation complète', 3]],
  steps: [
    { t: 'Une droite ne suffit pas', tag: 'Problème', b: '<p>Une régression linéaire calcule $w^\\top x + b$. Mais une droite n’a pas de limite : elle donne des valeurs <b>inférieures à 0</b> ou <b>supérieures à 1</b>.</p><p>Une probabilité de −0.4 ou de 1.3 n’a aucun sens. Il faut une fonction qui <b>écrase</b> la sortie entre 0 et 1.</p>',
      cv: t => { const x = 4 * Math.sin(t * .8), y = .5 + .3 * x; return [fm(x), fm(y)]; },
      v: t => {
        const A = axes({ x: 70, y: 50, w: 500, h: 300, xr: [-4, 4], yr: [-1, 2], xAxisAt: 0, yAxisAt: 0, xt: [[-4, '−4'], [-2, '−2'], [2, '2'], [4, '4']], yt: [[1, '1'], [2, '2'], [-1, '−1']], xl: 'x', yl: 'sortie' });
        let s = F(t, .2, `<rect x="70" y="${A.Y(2)}" width="500" height="${A.Y(1) - A.Y(2)}" fill="#fbe1e2"/><rect x="70" y="${A.Y(0)}" width="500" height="${A.Y(-1) - A.Y(0)}" fill="#fbe1e2"/>${T(560, A.Y(1.5), 'au-dessus de 1 : impossible', 'sm e malt')}${T(560, A.Y(-.5), 'en dessous de 0 : impossible', 'sm e malt')}`) + A.s;
        s += P(fpts(x => .5 + .3 * x, -4, 4, A.X, A.Y), ease(p(t, .6, 1.4)), 'lnb', 'stroke-width="3"');
        if (t > 2) { const x = 4 * Math.sin(t * .8), y = .5 + .3 * x, bad = y < 0 || y > 1; s += `<line x1="${A.X(x)}" x2="${A.X(x)}" y1="${A.Y(0)}" y2="${A.Y(y)}" class="dash"/>` + dot(A.X(x), A.Y(y), 8, bad ? 'var(--mal)' : 'var(--sun)') + T(A.X(x) + 12, A.Y(y) - 10, fm(y), 'mono ' + (bad ? 'malt' : '')); }
        return s;
      } },
    { t: 'Écraser entre 0 et 1', tag: 'Concept', b: '<p>La <b>sigmoïde</b> transforme n’importe quel nombre réel en un nombre entre 0 et 1 :</p><p>$\\sigma(z) = \\dfrac{1}{1 + e^{-z}}$</p><p>Suivez le point : quel que soit $z$, la sortie reste dans la bande. C’est exactement ce qu’il faut pour une probabilité.</p>',
      cv: t => { const z = t < 1.6 ? 0 : 6 * Math.sin((t - 1.6) * .7); return [fm(z), fm(sig(z))]; },
      v: t => {
        const { A, s } = sigPlot(t, { draw: ease(p(t, .2, 1.4)) }); let o = s;
        if (t > 1.6) { const z = 6 * Math.sin((t - 1.6) * .7), y = sig(z); o += `<line x1="${A.X(z)}" x2="${A.X(z)}" y1="${A.Y(0)}" y2="${A.Y(y)}" class="dash"/><line x1="${A.X(-6)}" x2="${A.X(z)}" y1="${A.Y(y)}" y2="${A.Y(y)}" class="dash"/>` + dot(A.X(z), A.Y(y), 8) + T(A.X(z), A.Y(0) + 52, 'z = ' + fm(z), 'mono c acc') + T(A.X(-6) + 6, A.Y(y) - 8, fm(y), 'mono'); }
        return o;
      } },
    { t: 'Trois repères', tag: 'Concept', b: '<p>Trois valeurs à retenir :</p><p>$z \\to +\\infty$ : $\\sigma \\to 1$<br>$z \\to -\\infty$ : $\\sigma \\to 0$<br>$\\sigma(0) = 0.5$</p><p>Le point $z = 0$ est donc la frontière : au-dessus, le modèle penche pour la classe 1.</p>',
      c: ['0', '0.5'],
      v: t => {
        const { A, s } = sigPlot(t); let o = s;
        o += PO(t, .3, A.X(0), A.Y(.5), dot(A.X(0), A.Y(.5), 9, 'var(--blue)') + T(A.X(0) + 14, A.Y(.5) + 22, 'σ(0) = 0.5', 'lb acc')) + ring(A.X(0), A.Y(.5), 9, t, 'var(--blue)');
        o += F(t, 1, AR(A.X(2.5), A.Y(1) + 30, A.X(5.6), A.Y(1) + 6, 'lnb', 'arb') + T(A.X(2.2), A.Y(1) + 50, 'z → +∞ : σ → 1', 'lb'));
        o += F(t, 1.6, AR(A.X(-2.5), A.Y(0) - 30, A.X(-5.6), A.Y(0) - 6, 'lnb', 'arb') + T(A.X(-5.8), A.Y(0) - 44, 'z → −∞ : σ → 0', 'lb'));
        return o;
      } },
    { t: 'La formulation', tag: 'Notation', b: '<p>On garde la droite, mais on la fait passer dans la sigmoïde :</p><p>$z = w^\\top x + b \\qquad \\hat y = \\sigma(z)$</p><p>Les <b>paramètres</b> à apprendre sont $w \\in \\mathbb{R}^{n_x}$ et $b \\in \\mathbb{R}$. C’est la régression logistique, notre perceptron de la séance 1.</p>',
      c: ['wᵀx + b', 'σ(z)'],
      v: t => {
        const pts = [[110, 160], [560, 160]]; let s = '';
        s += F(t, 0, box(40, 130, 90, 60, 'x', 'bx', 'big c')) + F(t, .4, AR(134, 160, 186, 160) + box(190, 125, 150, 70, 'z = wᵀx + b', 'pill', 'lb c', 14));
        s += F(t, .8, AR(344, 160, 396, 160) + box(400, 125, 80, 70, 'σ', 'bxb', 'big c inv', 14)) + F(t, 1.2, AR(484, 160, 528, 160) + `<circle cx="560" cy="160" r="30" class="hot"/>` + T(560, 167, 'ŷ', 'big c'));
        if (t > 1.6) s += runner([[130, 160], [190, 160]], t, 2.4, 0) + runner([[340, 160], [400, 160]], t, 2.4, .8) + runner([[480, 160], [530, 160]], t, 2.4, 1.6) + ring(560, 160, 30, t);
        s += F(t, 2, T(320, 260, 'Paramètres appris', 'sm c') + box(180, 274, 130, 44, 'w ∈ ℝⁿˣ', 'bx', 'lb c mono') + box(330, 274, 130, 44, 'b ∈ ℝ', 'bx', 'lb c mono'));
        s += F(t, 2.6, T(320, 360, 'régression logistique = perceptron à activation sigmoïde', 'c acc'));
        return s;
      } }
  ]
};

const L2 = {
  title: 'À quoi sert une fonction de coût', min: 8, lvl: 'Débutant', lede: 'Transformer « apprendre » en « minimiser un nombre ».',
  counters: ['Coût J'],
  learn: [['La boucle d’apprentissage', 0], ['Perte et coût : deux niveaux', 1], ['Les qualités d’un bon coût', 2]],
  steps: [
    { t: 'La boucle', tag: 'Concept', dur: 8, b: '<p>Le modèle prédit $\\hat y$, on le compare à la vérité $y$, on corrige $w$ et $b$, et on recommence.</p><p>La fonction de coût fait la <b>comparaison</b> : elle transforme « apprendre » en « <b>minimiser un nombre</b> ». On peut alors utiliser les dérivées et la descente de gradient.</p>',
      c: ['—'],
      v: t => {
        const B = [[40, 170, 'Données', 'x (mesures)'], [230, 60, 'Modèle', 'ŷ = σ(wᵀx + b)'], [420, 170, 'Comparaison', 'L(ŷ, y)'], [230, 280, 'Correction', 'ajuster w, b']];
        let s = '';
        B.forEach(([x, y, a, b], i) => s += PO(t, i * .3, x + 90, y + 30, R(x, y, 180, 60, i === 2 ? 'pill' : 'bx', 14) + T(x + 90, y + 26, a, 'lb c') + T(x + 90, y + 46, b, 'sm c mono')));
        const loopP = [[220, 170], [320, 120], [420, 170], [510, 230], [420, 290], [320, 340], [130, 290], [130, 230], [220, 170]];
        s += F(t, 1.2, `<path d="M220,180 Q230,120 260,120 M410,120 Q470,120 510,170 M510,230 Q500,300 410,310 M230,310 Q140,300 130,230" class="lnb flow" fill="none"/>`);
        s += F(t, 1.5, AR(600, 110, 560, 166, 'ln') + T(600, 100, 'vérité y', 'sm e')) + F(t, 1.8, T(320, 262, 'répéter', 'lb c acc'));
        if (t > 2) s += runner([[130, 200], [250, 120], [400, 120], [510, 200], [400, 320], [250, 320], [130, 200]], t, 4) + `<path d="M296,215 a24,24 0 1,1 48,0" fill="none" stroke="var(--blue)" stroke-width="2" marker-end="url(#arb)" transform="rotate(${(t * 90) % 360} 320 215)"/>`;
        return s;
      } },
    { t: 'Perte et coût', tag: 'Notation', b: '<p>La <b>perte</b> $\\mathcal{L}(\\hat y^{(i)}, y^{(i)})$ mesure l’erreur sur <b>un</b> exemple.</p><p>Le <b>coût</b> en est la moyenne sur les $m$ exemples :</p><p>$J(w, b) = \\dfrac{1}{m} \\sum_{i=1}^{m} \\mathcal{L}(\\hat y^{(i)}, y^{(i)})$</p><p>Un seul nombre résume la qualité du modèle sur tout le jeu.</p>',
      cv: t => [t > 2.4 ? fm(1.18 * ease(p(t, 2.4, .8))) : '—'],
      v: t => {
        const rows = [['A', .27], ['B', .01], ['C', 3.00], ['D', 1.43]]; const X = v => 140 + v * 130; let s = T(140, 56, 'Perte de chaque tumeur', 'sm');
        rows.forEach(([l, v], i) => { const y = 74 + i * 62, q = ease(p(t, .3 + i * .35, .7)); s += T(120, y + 28, 'Tumeur ' + l, 'e') + `<rect x="140" y="${y}" width="${(X(v) - 140) * q + 2}" height="40" rx="8" fill="${l === 'C' ? 'var(--mal)' : 'var(--blue)'}"/>` + F(t, .5 + i * .35, T(X(v) * q + 10 + (1 - q) * 140, y + 26, fm(v), 'mono')); });
        const q = ease(p(t, 2.4, 1));
        if (q > 0) s += `<line x1="${X(1.18)}" x2="${X(1.18)}" y1="${330 - 270 * q}" y2="330" stroke="var(--ink)" stroke-width="2.4" stroke-dasharray="6 5"/>` + F(t, 3, T(X(1.18) + 8, 350, 'J = moyenne = 1.18', 'lb'));
        return s;
      } },
    { t: 'Un bon coût', tag: 'Concept', b: '<p>Une bonne fonction de coût est :</p><p>• <b>positive</b>, et nulle si la prédiction est parfaite ;<br>• d’autant plus grande que l’erreur est <b>grave</b> ;<br>• <b>dérivable</b>, pour calculer un gradient, et idéalement <b>convexe</b>, pour n’avoir qu’un seul minimum.</p>',
      c: ['≥ 0'],
      v: t => {
        const it = [['≥ 0, nulle si parfait', x => (x - 1.5) ** 2 * .7], ['grande si l’erreur est grave', x => Math.exp(x * .9) * .25], ['dérivable et convexe', x => (x - 1.5) ** 2 * .7]];
        let s = '';
        it.forEach(([lab, f], i) => { const x0 = 30 + i * 200; s += PO(t, i * .5, x0 + 90, 200, R(x0, 70, 180, 250, 'bx', 16) + T(x0 + 90, 300, lab, 'c')); const A = axes({ x: x0 + 26, y: 96, w: 130, h: 150, xr: [0, 3], yr: [0, 3] }); if (t > i * .5 + .4) s += A.s + P(fpts(f, 0, 3, A.X, A.Y, 60, 0, 3.2), ease(p(t, i * .5 + .5, 1)), 'lnb', 'stroke-width="3"') + (i !== 1 ? PO(t, i * .5 + 1.3, A.X(1.5), A.Y(0), dot(A.X(1.5), A.Y(0), 6, 'var(--ben)')) : '') + PO(t, i * .5 + 1.4, x0 + 156, 90, `<circle cx="${x0 + 156}" cy="90" r="13" class="ok"/><path d="M${x0 + 150},90l4,4l8,-8" class="tick"/>`); });
        return s;
      } }
  ]
};

const L3 = {
  title: 'La log-loss', min: 14, lvl: 'Intermédiaire', lede: 'Pourquoi on ne prend pas l’erreur quadratique, et la perte qui la remplace.',
  counters: ['ŷ', 'log-loss', 'quadratique'],
  learn: [['Les défauts de l’erreur quadratique', 0], ['Le gradient qui s’éteint', 1], ['La formule de la log-loss', 2], ['La calculer sur des exemples', 3], ['Son origine : la vraisemblance', 4]],
  steps: [
    { t: 'Pourquoi pas le carré ?', tag: 'Problème', b: '<p>Prenons une tumeur maligne, $y = 1$, et comparons deux pertes en fonction de $\\hat y$.</p><p>L’erreur quadratique $(1 - \\hat y)^2$ est <b>plafonnée à 1</b> : même $\\hat y = 0.001$, une erreur grave et « sûre d’elle », ne coûte presque rien de plus que $\\hat y = 0.3$.</p><p>La log-loss $-\\log \\hat y$, elle, part à l’infini.</p>',
      cv: t => { const y = t < 1.8 ? .99 : .5 + .49 * Math.cos((t - 1.8) * .8); return [fm(y), fm(-Math.log(y)), fm((1 - y) ** 2)]; },
      v: t => {
        const A = axes({ x: 70, y: 50, w: 500, h: 280, xr: [0, 1], yr: [0, 5], xt: [[0, '0'], [.5, '0.5'], [1, '1']], yt: [[1, '1'], [2, '2'], [4, '4']], xl: 'ŷ (probabilité « malin »)', yl: 'perte' });
        let s = A.s + P(fpts(x => -Math.log(x), .005, 1, A.X, A.Y, 150, 0, 5), ease(p(t, .2, 1.2)), 'lnb', 'stroke-width="3.2"') + P(fpts(x => (1 - x) ** 2, 0, 1, A.X, A.Y), ease(p(t, .6, 1.2)), '', 'fill="none" stroke="var(--mal)" stroke-width="3.2" stroke-dasharray="8 5"');
        s += F(t, 1.4, T(A.X(.1) + 6, A.Y(4.4), '−log ŷ', 'lb acc') + T(A.X(.55), A.Y(.45), '(1 − ŷ)²', 'lb malt'));
        s += F(t, 1.6, AR(A.X(.14), A.Y(2.5), A.X(.045), A.Y(3), 'ln') + T(A.X(.15), A.Y(2.4), 'erreur grave et « sûre d’elle »', 'sm'));
        if (t > 1.8) { const y = .5 + .49 * Math.cos((t - 1.8) * .8); s += `<line x1="${A.X(y)}" x2="${A.X(y)}" y1="${A.Y(0)}" y2="${A.Y(Math.min(5, -Math.log(y)))}" class="dash"/>` + dot(A.X(y), A.Y(Math.min(5, -Math.log(y))), 7, 'var(--blue)') + dot(A.X(y), A.Y((1 - y) ** 2), 7, 'var(--mal)'); }
        return s;
      } },
    { t: 'Le gradient qui s’éteint', tag: 'Problème', b: '<p>Avec une sigmoïde, l’erreur quadratique donne $\\dfrac{\\partial \\mathcal{L}}{\\partial z} = 2(a - y)\\,a(1 - a)$.</p><p>Quand $a \\approx 0$ alors que $y = 1$, le facteur $a(1-a)$ écrase tout : le modèle <b>apprend le moins là où il se trompe le plus</b>. Et $J$ n’est pas convexe.</p><p>Avec la log-loss, $\\dfrac{\\partial \\mathcal{L}}{\\partial z} = a - y$ : le gradient reste fort.</p>',
      cv: t => { const a = .5 + .48 * Math.cos(t * .7); return [fm(a), fm(1 - a), fm(2 * a * (1 - a) ** 2)]; },
      v: t => {
        const A = axes({ x: 70, y: 60, w: 500, h: 260, xr: [0, 1], yr: [0, 1], xt: [[0, '0'], [.5, '0.5'], [1, '1']], yt: [[.5, '0.5'], [1, '1']], xl: 'a = ŷ  (vraie classe y = 1)', yl: '|∂L/∂z|  : force du gradient' });
        let s = `<rect x="${A.X(0)}" y="${A.Y(1)}" width="${A.X(.15) - A.X(0)}" height="${A.Y(0) - A.Y(1)}" fill="#fbe1e2"/>` + A.s;
        s += P(fpts(a => 1 - a, 0, 1, A.X, A.Y), ease(p(t, .2, 1.2)), 'lnb', 'stroke-width="3.2"') + P(fpts(a => 2 * a * (1 - a) ** 2, 0, 1, A.X, A.Y), ease(p(t, .5, 1.2)), '', 'fill="none" stroke="var(--mal)" stroke-width="3.2" stroke-dasharray="8 5"');
        s += F(t, 1.4, T(A.X(.2), A.Y(.86), 'log-loss : a − y', 'lb acc') + T(A.X(.42), A.Y(.4), 'quadratique : 2(a − y) a(1 − a)', 'lb malt'));
        s += F(t, 1.8, T(A.X(.075), A.Y(.08) - 4, 'erreur', 'sm c malt') + T(A.X(.075), A.Y(.08) + 12, 'maximale', 'sm c malt'));
        const a = .5 + .48 * Math.cos(t * .7); if (t > 1) s += dot(A.X(a), A.Y(1 - a), 7, 'var(--blue)') + dot(A.X(a), A.Y(2 * a * (1 - a) ** 2), 7, 'var(--mal)');
        return s;
      } },
    { t: 'La log-loss', tag: 'Concept', b: '<p>$\\mathcal{L}(\\hat y, y) = -\\big[\\,y \\log \\hat y + (1 - y) \\log(1 - \\hat y)\\,\\big]$</p><p>Un seul terme est actif à la fois :<br>• $y = 1$ : $\\mathcal{L} = -\\log \\hat y$, qui tend vers 0 si $\\hat y \\to 1$ ;<br>• $y = 0$ : $\\mathcal{L} = -\\log(1 - \\hat y)$, qui tend vers 0 si $\\hat y \\to 0$.</p><p>Pour la régression logistique, $J$ est <b>convexe</b> : un seul minimum, garanti.</p>',
      cv: t => { const one = loop(t, 5) < .5; return [one ? 'y = 1' : 'y = 0', one ? '−log ŷ' : '−log(1−ŷ)', '—']; },
      v: t => {
        const A = axes({ x: 70, y: 50, w: 500, h: 280, xr: [0, 1], yr: [0, 5], xt: [[0, '0'], [.5, '0.5'], [1, '1']], yt: [[2, '2'], [4, '4']], xl: 'ŷ', yl: 'L' });
        const one = loop(t, 5) < .5, o1 = t < 2 ? 1 : one ? 1 : .2, o0 = t < 2 ? 1 : one ? .2 : 1;
        let s = A.s + `<g opacity="${o1}">${P(fpts(x => -Math.log(x), .007, 1, A.X, A.Y, 150, 0, 5), ease(p(t, .2, 1.2)), 'lnb', 'stroke-width="3.4"')}${F(t, 1.2, T(A.X(.12), A.Y(4.2), 'y = 1 : −log ŷ', 'lb acc'))}</g>`;
        s += `<g opacity="${o0}">${P(fpts(x => -Math.log(1 - x), 0, .993, A.X, A.Y, 150, 0, 5), ease(p(t, .6, 1.2)), '', 'fill="none" stroke="var(--mal)" stroke-width="3.4"')}${F(t, 1.4, T(A.X(.88), A.Y(4.2), 'y = 0 : −log(1 − ŷ)', 'lb e malt'))}</g>`;
        if (t > 2) { const u = loop(t, 2.5), x = one ? 1 - .95 * u : .05 + .9 * u, y = one ? -Math.log(x) : -Math.log(1 - x); s += dot(A.X(x), A.Y(Math.min(5, y)), 7, one ? 'var(--blue)' : 'var(--mal)'); }
        s += F(t, 2, T(320, 380, 'un seul terme actif à la fois', 'sm c'));
        return s;
      } },
    { t: 'Quatre tumeurs', tag: 'Calcul', dur: 9, b: '<p>Calculons la perte de quatre tumeurs :</p><p>A : $y=1,\\ \\hat y = 0.76$ → $0.27$ (correct)<br>B : $y=1,\\ \\hat y = 0.99$ → $0.01$ (excellent)<br>C : $y=1,\\ \\hat y = 0.05$ → $3.00$ (grave, et sûr de lui)<br>D : $y=0,\\ \\hat y = 0.76$ → $1.43$ (erreur)</p><p>$J = \\tfrac14(0.27 + 0.01 + 3.00 + 1.43) = 1.18$. La tumeur C pèse <b>64 %</b> du coût : c’est elle que la descente de gradient corrigera en priorité.</p>',
      cv: t => [t > 3 ? fm(1.18 * ease(p(t, 3, .8))) : '—', 'J = 1.18', ''],
      v: t => {
        const rows = [['A', 'y = 1', '0.76', .27, 'var(--blue)'], ['B', 'y = 1', '0.99', .01, 'var(--blue)'], ['C', 'y = 1', '0.05', 3, 'var(--mal)'], ['D', 'y = 0', '0.76', 1.43, '#e58b8f']];
        let s = T(40, 52, 'Tumeur', 'sm') + T(150, 52, 'vérité', 'sm c') + T(230, 52, 'ŷ', 'sm c') + T(290, 52, 'perte L', 'sm');
        rows.forEach(([n, y, yh, l, c], i) => { const yy = 74 + i * 58, q = ease(p(t, .3 + i * .4, .7)); s += F(t, .2 + i * .4, T(40, yy + 26, n, 'lb') + T(150, yy + 26, y, 'mono c') + T(230, yy + 26, yh, 'mono c')) + `<rect x="290" y="${yy + 6}" width="${(l * 95 * q).toFixed(1)}" height="30" rx="7" fill="${c}"/>` + F(t, .5 + i * .4, T(296 + l * 95 * q, yy + 27, fm(l), 'mono')); });
        const q = ease(p(t, 2.6, 1)); const segs = [[.27, 'var(--blue)'], [.01, 'var(--blue)'], [3, 'var(--mal)'], [1.43, '#e58b8f']]; let x = 40;
        if (q > 0) { s += T(40, 322, 'Part de chaque tumeur dans le coût', 'sm'); segs.forEach(([v, c]) => { const w = v / 4.71 * 560 * q; s += `<rect x="${x}" y="332" width="${w.toFixed(1)}" height="26" fill="${c}"/>`; x += w; }); }
        s += F(t, 3.4, T(40 + (.28 / 4.71) * 560 + 1.5 / 4.71 * 560, 350, 'C : 64 %', 'lb c inv')) + F(t, 3.6, T(600, 390, 'J = 1.18', 'big e'));
        return s;
      } },
    { t: 'D’où vient-elle ?', tag: 'Origine', b: '<p>Le modèle donne $P(y = 1 \\mid x) = \\hat y$ et $P(y = 0 \\mid x) = 1 - \\hat y$, ce qui s’écrit en une seule formule :</p><p>$P(y \\mid x) = \\hat y^{\\,y}\\,(1 - \\hat y)^{1 - y}$</p><p>On veut <b>maximiser</b> cette probabilité de la bonne réponse. Prendre $-\\log$ transforme le maximum en minimum et le produit en somme : on retombe exactement sur la log-loss. C’est le <b>maximum de vraisemblance</b>.</p>',
      c: ['', '', ''],
      v: t => {
        let s = PO(t, .1, 180, 100, R(60, 70, 240, 64, 'bx', 14) + T(180, 98, 'si y = 1', 'sm c') + T(180, 120, 'P = ŷ', 'lb c mono')) + PO(t, .4, 460, 100, R(340, 70, 240, 64, 'bx', 14) + T(460, 98, 'si y = 0', 'sm c') + T(460, 120, 'P = 1 − ŷ', 'lb c mono'));
        s += F(t, .9, `<path d="M180,140 L300,190 M460,140 L340,190" class="ln" marker-end="url(#ar)"/>` + R(170, 196, 300, 56, 'pill', 14) + T(320, 230, 'P(y | x) = ŷ^y · (1 − ŷ)^(1−y)', 'lb c mono'));
        s += F(t, 1.7, AR(320, 256, 320, 296, 'lnb', 'arb') + T(334, 282, '− log', 'lb acc'));
        s += PO(t, 2.2, 320, 330, R(120, 302, 400, 56, 'bxb', 14) + T(320, 336, 'L = −[y log ŷ + (1 − y) log(1 − ŷ)]', 'lb c inv'));
        return s;
      } },
    { t: 'À vous !', tag: 'À vous', q: 's2q1', b: '<p>Une tumeur maligne, et un modèle très sûr de lui… dans le mauvais sens.</p>', c: ['0.01', '?', ''],
      v: t => {
        const A = axes({ x: 70, y: 50, w: 500, h: 280, xr: [0, 1], yr: [0, 5], xt: [[0, '0'], [.5, '0.5'], [1, '1']], yt: [[2, '2'], [4, '4']], xl: 'ŷ', yl: 'L = −log ŷ' });
        return A.s + P(fpts(x => -Math.log(x), .007, 1, A.X, A.Y, 150, 0, 5), 1, 'lnb', 'stroke-width="3.2"') + PO(t, .3, A.X(.01), A.Y(4.6), dot(A.X(.01) + 4, A.Y(4.6), 8, 'var(--mal)')) + F(t, .6, T(A.X(.01) + 18, A.Y(4.6) + 5, 'ŷ = 0.01 → L = ?', 'lb malt'));
      } }
  ]
};

/* vue de dessus de la vallée J = (w1² + 10 w2²)/2 : lignes de niveau et zigzag de la descente */
const valley2D = t => {
  const A = axes({ x: 70, y: 60, w: 500, h: 250, xr: [-4, 4], yr: [-2, 2], xAxisAt: 0, yAxisAt: 0, xl: 'w₁', yl: 'w₂' });
  let s = K.valley(A.X, A.Y, 10, [.3, 1, 2, 3.5, 5.5, 8]) + A.s;
  const pth = K.optimize('gd', { kappa: 10, alpha: .17, steps: 30, start: [-3.6, 1.4] }).map(w => [A.X(w[0]), A.Y(w[1])]);
  const q = Math.min(1, Math.max(0, t - .8) * 4 / 30); const pp = K.part(pth, q);
  s += P(pth, q, '', 'fill="none" stroke="var(--mal)" stroke-width="2.4"') + pp.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3" fill="var(--mal)"/>`).join('');
  const e = pp[pp.length - 1]; s += dot(e[0], e[1], 7) + dot(A.X(0), A.Y(0), 5, 'var(--ben)');
  s += F(t, 2, T(320, 360, 'vallée étroite en w₂, longue en w₁ : zigzag', 'lb c'));
  return s;
};

const L4 = {
  title: 'Descendre la montagne', min: 12, lvl: 'Intermédiaire', lede: 'La descente de gradient : sentir la pente, faire un pas, recommencer.',
  counters: ['w', 'J(w)', 'pente'],
  learn: [['L’intuition du randonneur', 0], ['La règle de mise à jour', 1], ['Dérouler les pas à la main', 2], ['La surface de coût en relief', 3], ['Le zigzag vu de dessus', 4]],
  steps: [
    { t: 'Aveugle sur la montagne', tag: 'Intuition', dur: 9, b: '<p>Imaginez-vous aveugle sur une montagne. Pour descendre :</p><p>1. sentir la pente sous vos pieds ;<br>2. faire un pas dans le sens de la descente ;<br>3. recommencer jusqu’au fond de la vallée.</p><p>La pente, c’est la <b>dérivée</b> de $J$. C’est tout l’algorithme.</p>',
      cv: t => { const ws = iters(-1, .15, 12), k = Math.min(12, Math.floor(Math.max(0, t - 1) / 1)), w = ws[k]; return [fm(w), fm(J(w)), fm(dJ(w))]; },
      v: t => {
        const A = axes({ x: 70, y: 40, w: 500, h: 300, xr: [-1.5, 5.5], yr: [0, 12.5] });
        let s = `<path d="${K.d(fpts(J, -1.5, 5.5, A.X, A.Y, 120, 0, 12.5))} L${A.X(5.5)},${A.Y(0)} L${A.X(-1.5)},${A.Y(0)}Z" fill="#e8e0d2"/>` + P(fpts(J, -1.5, 5.5, A.X, A.Y, 120, 0, 12.5), 1, '', 'fill="none" stroke="#8a8172" stroke-width="3"');
        s += `<path d="M${A.X(1.4)},${A.Y(.2)} l18,-20 l14,12 l10,-8 l16,16Z" fill="#cfc5b4"/>`;
        const ws = iters(-1, .15, 12), f = Math.max(0, t - 1), k = Math.min(11, Math.floor(f)), u = K.easeIO(Math.min(1, (f - k) / .7));
        const w = t < 1 ? -1 : ws[k] + (ws[k + 1] - ws[k]) * u, y = J(w), sl = dJ(w);
        ws.slice(0, k + 1).forEach(q => s += `<circle cx="${A.X(q)}" cy="${A.Y(J(q))}" r="3" fill="var(--blue)"/>`);
        s += `<line x1="${A.X(w - 1)}" y1="${A.Y(y - sl)}" x2="${A.X(w + 1)}" y2="${A.Y(y + sl)}" stroke="var(--mal)" stroke-width="2.4" stroke-dasharray="6 4"/>`;
        s += `<g transform="translate(${A.X(w)} ${A.Y(y) - 4})"><circle cy="-20" r="8" fill="var(--ink)"/><path d="M0,-12 v14 M0,2 l-7,12 M0,2 l7,12 M-9,-6 l18,0" stroke="var(--ink)" stroke-width="3" stroke-linecap="round"/><path d="M12,-8 l14,16" stroke="#8a8172" stroke-width="2.4"/></g>`;
        s += F(t, .4, T(A.X(2), A.Y(0) + 30, 'fond de la vallée', 'sm c') + T(A.X(-1.2), A.Y(11.5), 'pente = dérivée', 'sm malt'));
        return s;
      } },
    { t: 'La règle de mise à jour', tag: 'Concept', b: '<p>À chaque itération :</p><p>$w := w - \\alpha \\dfrac{\\partial J}{\\partial w} \\qquad b := b - \\alpha \\dfrac{\\partial J}{\\partial b}$</p><p>La dérivée donne la <b>direction</b> et la <b>raideur</b> de la pente : elle est calculée. Le <b>taux d’apprentissage</b> $\\alpha$ est la longueur du pas : c’est nous qui le choisissons.</p>',
      c: ['', '', ''],
      v: t => {
        const parts = [[60, 'w', 'nouveau', 'position suivante', 'var(--ink)'], [170, '=', '', '', 'var(--mute)'], [240, 'w', 'actuel', 'où l’on est', 'var(--ink)'], [330, '−', '', 'on descend', 'var(--mal)'], [400, 'α', '', 'taille du pas (choisie)', 'var(--blue)'], [460, '×', '', '', 'var(--mute)'], [540, '∂J/∂w', '', 'pente (calculée)', '#b7791f']];
        let s = '';
        parts.forEach(([x, a, sub, lab, c], i) => { s += PO(t, i * .25, x, 160, `<text x="${x}" y="170" class="c" style="font:700 40px 'Space Grotesk';fill:${c}">${a}</text>` + (sub ? T(x + 22, 186, sub, 'sm') : '')); if (lab) s += F(t, 1.8 + i * .2, `<line x1="${x}" x2="${x}" y1="190" y2="${230 + (i % 2) * 40}" stroke="${c}" stroke-width="1.6"/>` + T(x, 248 + (i % 2) * 40, lab, 'c', `style="fill:${c}"`)); });
        s += F(t, 3.4, T(320, 360, 'et pareil pour b :  b := b − α ∂J/∂b', 'lb c'));
        return s;
      } },
    { t: 'Pas à pas en 1D', tag: 'Calcul', dur: 10, b: '<p>Prenons $J(w) = (w - 2)^2$, de minimum $w^* = 2$, et $\\alpha = 0.15$, en partant de $w_0 = -1$.</p><p>La dérivée vaut $2(w - 2)$. Loin du minimum, la pente est raide : les pas sont grands. Près du minimum, elle s’aplatit : les pas rapetissent tout seuls.</p><p>Après 6 pas : $w_6 = 1.65$, la pente ne vaut plus que $-0.71$.</p>',
      cv: t => { const ws = iters(-1, .15, 6), k = Math.min(6, Math.floor(loop(t, 9) * 9 / 1.2)); const w = ws[Math.min(6, k)]; return [fm(w), fm(J(w)), fm(dJ(w))]; },
      v: t => {
        const A = axes({ x: 70, y: 50, w: 500, h: 290, xr: [-1.5, 4], yr: [0, 10], xt: [[-1, '−1'], [0, '0'], [1, '1'], [2, '2'], [3, '3'], [4, '4']], yt: [[2, '2'], [4, '4'], [6, '6'], [8, '8']], xl: 'w', yl: 'J(w)' });
        let s = A.s + P(fpts(J, -1.5, 4, A.X, A.Y, 100, 0, 10.5), 1, '', 'fill="none" stroke="#8a8172" stroke-width="3"') + `<line x1="${A.X(2)}" x2="${A.X(2)}" y1="${A.Y(0)}" y2="${A.Y(9)}" class="dash"/>` + T(A.X(2), A.Y(9) - 6, 'minimum', 'sm c');
        const ws = iters(-1, .15, 6), u = loop(t, 9) * 9, k = Math.min(6, Math.floor(u / 1.2)), f = Math.min(1, (u - k * 1.2) / .6);
        for (let i = 0; i < k; i++) s += `<path d="M${A.X(ws[i])},${A.Y(J(ws[i]))} Q${(A.X(ws[i]) + A.X(ws[i + 1])) / 2},${A.Y(J(ws[i])) - 30} ${A.X(ws[i + 1])},${A.Y(J(ws[i + 1]))}" fill="none" stroke="var(--blue)" stroke-width="1.6" marker-end="url(#arb)"/>` + dot(A.X(ws[i]), A.Y(J(ws[i])), 4, 'var(--blue)') + T(A.X(ws[i]), A.Y(0) + 34, 'w' + '₀₁₂₃₄₅₆'[i], 'sm c');
        const w = k < 6 ? ws[k] + (ws[k + 1] - ws[k]) * K.easeIO(Math.max(0, (f - .4) / .6)) : ws[6], y = J(w), sl = dJ(w);
        s += `<line x1="${A.X(w - 1)}" y1="${A.Y(y - sl)}" x2="${A.X(w + 1)}" y2="${A.Y(y + sl)}" stroke="var(--mal)" stroke-width="2.2" stroke-dasharray="6 4"/>` + dot(A.X(w), A.Y(y), 8) + T(A.X(w) + 12, A.Y(y) - 12, 'pente ' + fm(sl), 'mono malt');
        if (k >= 6) s += T(A.X(1.65), A.Y(0) + 34, 'w₆ = 1.65', 'lb c acc');
        return s;
      } },
    { t: 'La montagne en relief', tag: 'Observation', dur: 11, three: 'valley', b: '<p>Avec deux paramètres $w_1$ et $w_2$, le coût $J$ devient une <b>surface</b> : la hauteur est la valeur de $J$. Ici $J = (w_1^2 + 10\\,w_2^2)/2$, une vallée <b>étroite</b> dans la direction $w_2$ et <b>longue</b> dans la direction $w_1$.</p><p>La bille applique la descente de gradient ($\\alpha = 0.17$). À chaque pas, la flèche rouge indique la plus forte pente. <b>Glissez pour tourner la vue</b> : la bille rebondit d’un flanc à l’autre au lieu de filer vers le fond.</p>',
      cv: t => { const pth = K.optimize('gd', { kappa: 10, alpha: .17, steps: 30, start: [-3.6, 1.4] }), k = Math.min(30, Math.floor(Math.max(0, t - .8) * 4)); const w = pth[k]; return [`(${fm(w[0])}, ${fm(w[1])})`, fm(K.J2(w, 10), 3), 'itér. ' + k]; },
      v: valley2D },
    { t: 'Et en 2D ?', tag: 'Observation', dur: 9, b: '<p>C’est la vue de dessus de la surface précédente : on la dessine par ses <b>lignes de niveau</b>. Chaque pas est perpendiculaire à la ligne de niveau courante.</p><p>Si la vallée est <b>étroite</b> dans une direction et <b>longue</b> dans l’autre, la descente zigzague d’un bord à l’autre et avance lentement vers le fond.</p><p>Remèdes : Momentum, RMSProp, Adam (séance 5).</p>',
      cv: t => { const pth = K.optimize('gd', { kappa: 10, alpha: .17, steps: 30, start: [-3.6, 1.4] }), k = Math.min(30, Math.floor(Math.max(0, t - .8) * 4)); const w = pth[k]; return [`(${fm(w[0])}, ${fm(w[1])})`, fm(K.J2(w, 10), 3), 'itér. ' + k]; },
      v: valley2D }
  ]
};

const L5 = {
  title: 'Le taux d’apprentissage α', min: 12, lvl: 'Intermédiaire', lede: 'Trop petit, on n’arrive jamais ; trop grand, on saute par-dessus la vallée.',
  counters: ['α', 'w après 6 pas'],
  learn: [['L’analogie du randonneur', 0], ['Trois scénarios', 1], ['Pourquoi ça diverge', 2], ['Diagnostiquer avec la courbe de J', 3], ['Quelles valeurs essayer', 4]],
  steps: [
    { t: 'Dans le brouillard', tag: 'Intuition', b: '<p>Le randonneur dans le brouillard : la pente lui dit <b>où aller</b>, $\\alpha$ est la longueur de son enjambée.</p><p>Trop courte, il n’arrive jamais. Trop longue, il saute par-dessus la vallée et se retrouve plus haut de l’autre côté.</p><p>$\\alpha$ est un <b>hyperparamètre</b> : on le choisit, il n’est pas appris.</p>',
      c: ['?', ''],
      v: t => {
        const pan = (x0, a, lab, col) => { const A = axes({ x: x0, y: 80, w: 240, h: 220, xr: [-1, 5], yr: [0, 10] }); const ws = iters(0, a, 10); const k = Math.min(10, Math.floor(loop(t, 7) * 7 / .5)); let s = P(fpts(J, -1, 5, A.X, A.Y, 80, 0, 10), 1, '', 'fill="none" stroke="#8a8172" stroke-width="3"'); for (let i = 0; i < k; i++) { const a1 = [A.X(ws[i]), A.Y(Math.min(10, J(ws[i])))], b1 = [A.X(Math.max(-1, Math.min(5, ws[i + 1]))), A.Y(Math.min(10, J(ws[i + 1])))]; s += `<path d="M${a1[0]},${a1[1]} Q${(a1[0] + b1[0]) / 2},${Math.min(a1[1], b1[1]) - 30} ${b1[0]},${b1[1]}" fill="none" stroke="${col}" stroke-width="1.8" marker-end="url(#ar)"/>`; } const w = ws[k]; s += dot(A.X(Math.max(-1, Math.min(5, w))), A.Y(Math.min(10, J(w))), 7, col) + T(x0 + 120, 330, lab, 'lb c') + T(x0 + 120, 352, 'α = ' + a, 'mono c'); return s; };
        return F(t, 0, pan(40, .03, 'Enjambée trop courte', 'var(--blue)')) + F(t, .3, pan(360, .97, 'Enjambée trop longue', 'var(--mal)'));
      } },
    { t: 'Trois scénarios', tag: 'Expérience', dur: 9, b: '<p>Même vallée $J(w) = (w-2)^2$, même départ $w_0 = 0$, trois valeurs de $\\alpha$, six pas :</p><p>$\\alpha = 0.05$ : trop petit, $w_6 = 0.94$, encore loin.<br>$\\alpha = 0.30$ : bien choisi, $w_6 = 1.99$.<br>$\\alpha = 1.05$ : trop grand, $w_6 = -1.54$ : <b>divergence</b>.</p>',
      cv: t => { const k = Math.min(6, Math.floor(Math.max(0, t - .6) / .7)); return ['0.05 · 0.30 · 1.05', [0.05, .3, 1.05].map(a => fm(iters(0, a, 6)[k])).join(' · ')]; },
      v: t => {
        const k = Math.min(6, Math.floor(Math.max(0, t - .6) / .7)); let s = '';
        [[.05, 'trop petit', 'var(--blue)'], [.3, 'bien choisi', 'var(--ben)'], [1.05, 'trop grand', 'var(--mal)']].forEach(([a, lab, col], j) => {
          const x0 = 20 + j * 206, A = axes({ x: x0 + 10, y: 70, w: 170, h: 200, xr: [-3, 5], yr: [0, 26] }); const ws = iters(0, a, 6);
          s += F(t, j * .2, R(x0, 40, 196, 320, 'bx', 14) + T(x0 + 98, 64, 'α = ' + a, 'lb c mono') + P(fpts(J, -3, 5, A.X, A.Y, 80), 1, '', 'fill="none" stroke="#8a8172" stroke-width="2.6"'));
          for (let i = 0; i < k; i++) s += `<line x1="${A.X(ws[i])}" y1="${A.Y(J(ws[i]))}" x2="${A.X(ws[i + 1])}" y2="${A.Y(J(ws[i + 1]))}" stroke="${col}" stroke-width="1.8" marker-end="url(#ar)"/>`;
          if (t > j * .2) s += dot(A.X(ws[k]), A.Y(J(ws[k])), 7, col) + T(x0 + 98, 300, lab, 'lb c', `style="fill:${col}"`) + T(x0 + 98, 324, 'après ' + k + ' pas', 'sm c') + T(x0 + 98, 346, 'w = ' + fm(ws[k]), 'mono c');
        });
        return s;
      } },
    { t: 'Pourquoi ça diverge', tag: 'Concept', b: '<p>Sur cette vallée, un pas donne :</p><p>$w_{t+1} - 2 = (1 - 2\\alpha)(w_t - 2)$</p><p>L’écart au minimum est multiplié par $|1 - 2\\alpha|$ à chaque pas. S’il est inférieur à 1, l’écart fond ; s’il dépasse 1, c’est-à-dire $\\alpha > 1$, il <b>grandit</b> à chaque pas : divergence.</p>',
      cv: t => { const a = .65 + .6 * Math.sin(t * .6); return [fm(a), '×' + fm(Math.abs(1 - 2 * a))]; },
      v: t => {
        const A = axes({ x: 70, y: 50, w: 500, h: 270, xr: [0, 1.3], yr: [0, 1.6], xt: [[0, '0'], [.5, '0.5'], [1, '1']], yt: [[1, '1']], xl: 'α', yl: 'facteur |1 − 2α|' });
        let s = `<rect x="${A.X(1)}" y="${A.Y(1.6)}" width="${A.X(1.3) - A.X(1)}" height="${A.Y(0) - A.Y(1.6)}" fill="#fbe1e2"/>` + T(A.X(1.15), A.Y(1.45), 'divergence', 'lb c malt') + `<line x1="${A.X(0)}" x2="${A.X(1.3)}" y1="${A.Y(1)}" y2="${A.Y(1)}" class="dash"/>` + A.s;
        s += P(fpts(a => Math.abs(1 - 2 * a), 0, 1.3, A.X, A.Y, 130), ease(p(t, .2, 1.2)), 'lnb', 'stroke-width="3.2"');
        [[.05, 'var(--blue)'], [.3, 'var(--ben)'], [1.05, 'var(--mal)']].forEach(([a, c], i) => s += PO(t, 1.2 + i * .3, A.X(a), A.Y(Math.abs(1 - 2 * a)), dot(A.X(a), A.Y(Math.abs(1 - 2 * a)), 7, c) + T(A.X(a), A.Y(Math.abs(1 - 2 * a)) - 14, 'α = ' + a, 'sm c')));
        const a = .65 + .6 * Math.sin(t * .6); if (t > 2.2) s += dot(A.X(a), A.Y(Math.abs(1 - 2 * a)), 6);
        s += F(t, 1.5, T(A.X(.5), A.Y(0) + 34, 'α = 0.5 : un seul pas suffit', 'sm c acc'));
        return s;
      } },
    { t: 'Lire la courbe de J', tag: 'Diagnostic', b: '<p>En pratique, on ne voit pas la vallée : on surveille <b>J au fil des itérations</b>.</p><p>• $J$ <b>monte</b> : $\\alpha$ trop grand, il faut le diviser.<br>• $J$ baisse <b>trop lentement</b> : $\\alpha$ trop petit, on peut l’augmenter.<br>• $J$ chute vite puis se stabilise : $\\alpha$ bien choisi.</p>',
      cv: t => { const k = Math.min(15, Math.floor(Math.max(0, t - .3) * 5)); return ['3 courbes', 'itér. ' + k]; },
      v: t => {
        const A = axes({ x: 70, y: 50, w: 500, h: 270, xr: [0, 15], yr: [0, 8], xt: [[0, '0'], [5, '5'], [10, '10'], [15, '15']], yt: [[2, '2'], [4, '4'], [6, '6'], [8, '8']], xl: 'itération t', yl: 'J' });
        const q = Math.min(1, Math.max(0, t - .3) * 5 / 15); let s = A.s;
        [[1.05, 'var(--mal)', 'α trop grand : J monte'], [.05, 'var(--blue)', 'α trop petit : lent'], [.3, 'var(--ben)', 'α bien choisi']].forEach(([a, c, lab], i) => { const pts = []; for (let k = 0; k <= 15; k++) pts.push([A.X(k), A.Y(Math.min(8.3, J(iters(0, a, k)[k])))]); s += P(pts, q, '', `fill="none" stroke="${c}" stroke-width="3"`); const e = K.at(pts, q); s += dot(e[0], e[1], 5, c); s += F(t, 3 + i * .3, T(380, 80 + i * 24, lab, 'lb', `style="fill:${c}"`)); });
        return s;
      } },
    { t: 'Quelles valeurs essayer', tag: 'Pratique', b: '<p>On essaie des valeurs espacées d’un facteur 3 environ :</p><p>$0.001,\\ 0.003,\\ 0.01,\\ 0.03,\\ 0.1,\\ 0.3$</p><p>On garde la plus grande qui fait encore baisser $J$ proprement. C’est l’hyperparamètre <b>numéro un</b> : on y reviendra en séance 5 avec la recherche en échelle logarithmique.</p>',
      c: ['0.001 → 0.3', ''],
      v: t => {
        const vals = [.001, .003, .01, .03, .1, .3], X = v => 70 + (Math.log10(v) + 3.2) / 2.8 * 500; let s = AR(60, 200, 600, 200) + T(600, 230, 'α (échelle logarithmique)', 'sm e');
        vals.forEach((v, i) => s += PO(t, .2 + i * .25, X(v), 200, `<circle cx="${X(v)}" cy="200" r="14" fill="${i === 4 ? 'var(--blue)' : 'var(--soft)'}" stroke="var(--blue)" stroke-width="1.6"/>` + T(X(v), 172, String(v), 'mono c')));
        s += F(t, 2, `<path d="M${X(.001)},250 C${X(.003)},290 ${X(.1)},290 ${X(.3)},250" fill="none" stroke="var(--mute)" stroke-width="1.5" stroke-dasharray="4 4"/>` + T(320, 310, 'chaque point : environ ×3 le précédent', 'sm c'));
        s += F(t, 2.6, T(X(.1), 110, 'J baisse bien', 'lb c acc') + AR(X(.1), 118, X(.1), 180, 'lnb', 'arb'));
        return s;
      } },
    { t: 'À vous !', tag: 'À vous', q: 's2q2', b: '<p>Votre courbe d’entraînement ressemble à celle-ci. Que faites-vous ?</p>', c: ['?', ''],
      v: t => { const A = axes({ x: 70, y: 50, w: 500, h: 270, xr: [0, 10], yr: [0, 8], xl: 'itération', yl: 'J' }); const pts = []; for (let k = 0; k <= 10; k++) pts.push([A.X(k), A.Y(Math.min(8, 1 * 1.22 ** k + .3 * Math.sin(k)))]); return A.s + P(pts, ease(p(t, .2, 1.6)), '', 'fill="none" stroke="var(--mal)" stroke-width="3.4"') + F(t, 1.8, T(A.X(9), A.Y(7.6), 'J augmente !', 'lb e malt')); } },
    { t: 'À retenir : séance 2', tag: 'À retenir', r: ['La perte mesure un exemple, le coût J en est la moyenne', 'Log-loss : L = −[y log ŷ + (1−y) log(1−ŷ)], convexe', 'Descente de gradient : w := w − α ∂J/∂w', 'α trop petit : lent ; trop grand : oscillations, divergence', 'Surveiller la courbe de J pour régler α'] }
  ]
};

export default {
  n: 2, t: 'Apprendre : coût et descente de gradient', lessons: [L1, L2, L3, L4, L5],
  quiz: [
    { id: 's2q1', tag: 'Séance 2 · question 1', q: 'Tumeur maligne ($y = 1$), le modèle prédit $\\hat y = 0.01$. Que vaut la log-loss ?', o: ['$0.01$', '$0.99$', '$\\approx 4.6$'], a: 2, e: '$\\mathcal{L} = -\\log(0.01) \\approx 4.6$ : une erreur commise avec assurance coûte très cher.' },
    { id: 's2q2', tag: 'Séance 2 · question 2', q: 'Pendant l’entraînement, $J$ augmente à chaque itération. Que faire ?', o: ['augmenter $\\alpha$', 'diminuer $\\alpha$', 'faire plus d’itérations'], a: 1, e: 'Le pas est trop grand : on saute par-dessus le minimum. Il faut diviser $\\alpha$, par 3 ou par 10.' },
    { id: 's2q3', tag: 'Vrai ou faux', q: '$\\alpha$ est appris par la descente de gradient, comme $w$ et $b$.', o: ['Vrai', 'Faux'], a: 1, e: '$\\alpha$ est un hyperparamètre : c’est nous qui le choisissons.' },
    { id: 's2q4', tag: 'Calcul', q: 'Que vaut $\\sigma(0)$ ?', o: ['$0$', '$0.5$', '$1$'], a: 1, e: '$\\sigma(0) = 1/(1 + e^0) = 1/2$.' },
    { id: 's2q5', tag: 'Calcul', q: 'Avec $J(w) = (w-2)^2$, $w = 0$ et $\\alpha = 0.25$, que vaut $w$ après un pas ?', o: ['$0.5$', '$1$', '$2$'], a: 1, e: '$\\partial J/\\partial w = 2(0 - 2) = -4$, donc $w := 0 - 0.25 \\times (-4) = 1$.' }
  ]
};
