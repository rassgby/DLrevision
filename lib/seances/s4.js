/* eslint-disable */
// @ts-nocheck
/* Séance 4 : Activations, rétropropagation et réseaux profonds */
import { K } from '../kit';
const { T, R, L, AR, F, FX, PO, P, at, loop, dot, ring, runner, axes, fpts, box, bars, sig, fm, sci, ease, easeIO, p, code, net, table } = K;
const relu = z => Math.max(0, z), lrelu = z => z > 0 ? z : .1 * z, tanh = Math.tanh;

/* somme de ReLU qui approche sin x : nœuds réguliers, n premiers termes */
const reluApprox = knots => { const v = knots.map(Math.sin), s = knots.slice(0, -1).map((k, i) => (v[i + 1] - v[i]) / (knots[i + 1] - k)), c = s.map((si, i) => i ? si - s[i - 1] : si); return (x, n) => { let y = v[0]; for (let i = 0; i < Math.min(n, c.length); i++) y += c[i] * relu(x - knots[i]); return y; }; };

const L1 = {
  title: 'Pourquoi la non-linéarité', min: 12, lvl: 'Intermédiaire', lede: 'Sans fonction d’activation, cent couches ne valent qu’une seule.',
  counters: ['couches', 'neurones'],
  learn: [['Des couches linéaires se résument à une', 0], ['Insérer une activation', 1], ['Chaque ReLU ajoute un pli', 2], ['L’approximation universelle', 3]],
  steps: [
    { t: 'Sans activation', tag: 'Problème', dur: 9, b: '<p>Supposons $g(z) = z$ : $a^{[1]} = W^{[1]}x + b^{[1]}$ puis $a^{[2]} = W^{[2]}a^{[1]} + b^{[2]}$. En substituant :</p><p>$a^{[2]} = \\underbrace{W^{[2]}W^{[1]}}_{W\'}x + \\underbrace{W^{[2]}b^{[1]} + b^{[2]}}_{b\'}$</p><p>Une composée de fonctions linéaires est linéaire : <b>100 couches linéaires = 1 seule couche</b>. La frontière reste une droite, et le XOR reste impossible.</p>',
      cv: t => [ease(p(t, 2.5, 1.2)) > .9 ? '1' : '2', ''],
      v: t => {
        const q = ease(p(t, 2.5, 1.2)); let s = '';
        s += box(30, 150, 80, 60, 'x', 'bx', 'big c') + AR(114, 180, 150, 180);
        const x1 = 154 + 70 * q, x2 = 330 - 106 * q;
        s += `<g opacity="${1 - q}">${box(x1, 140, 150, 80, 'W⁽¹⁾, b⁽¹⁾', 'pill', 'lb c', 14)}</g><g opacity="${1 - q}">${AR(308, 180, 326, 180)}${box(x2, 140, 150, 80, 'W⁽²⁾, b⁽²⁾', 'pill', 'lb c', 14)}</g>`;
        if (q > 0) s += `<g opacity="${q}">${box(190, 140, 250, 80, 'W′ = W⁽²⁾W⁽¹⁾,  b′', 'bxb', 'lb c inv', 14)}</g>`;
        s += AR(484, 180, 530, 180) + `<circle cx="560" cy="180" r="28" class="hot"/>` + T(560, 187, 'ŷ', 'big c');
        if (t < 2.4) s += runner([[114, 180], [530, 180]], t, 2);
        s += F(t, .4, T(320, 100, t < 2.5 ? '2 couches, sans activation' : '= 1 seule couche linéaire', 'lb c' + (t < 2.5 ? '' : ' malt')));
        s += F(t, 3.8, T(320, 290, '100 couches linéaires = 1 seule couche', 'big c') + T(320, 320, 'la frontière reste une droite', 'sm c'));
        return s;
      } },
    { t: 'La solution', tag: 'Concept', b: '<p>On insère une fonction <b>non linéaire</b> $g$ (ReLU, tanh, …) entre les couches :</p><p>$W^{[2]}\\, g\\big(W^{[1]}x + b^{[1]}\\big)$</p><p>ne se simplifie plus. Le réseau peut alors tracer des frontières courbes.</p><p>Exception : la couche de <b>sortie</b> d’une régression (prédire un prix, une température) peut rester linéaire.</p>',
      c: ['2', ''],
      v: t => {
        let s = box(20, 150, 70, 60, 'x', 'bx', 'big c') + AR(94, 180, 118, 180) + box(122, 140, 130, 80, 'W⁽¹⁾, b⁽¹⁾', 'pill', 'lb c', 14) + AR(256, 180, 280, 180);
        s += PO(t, .3, 320, 180, R(284, 145, 72, 70, 'bxb', 35) + `<path d="M296,198 L320,198 L344,160" fill="none" stroke="var(--onb)" stroke-width="3.4"/>`) + AR(360, 180, 384, 180) + box(388, 140, 130, 80, 'W⁽²⁾, b⁽²⁾', 'pill', 'lb c', 14) + AR(522, 180, 546, 180) + `<circle cx="576" cy="180" r="26" class="hot"/>` + T(576, 187, 'ŷ', 'big c');
        s += F(t, .7, T(320, 250, 'g : ReLU, tanh…', 'lb c acc') + ring(320, 180, 38, t, 'var(--blue)', 1.8));
        if (t > 1) s += runner([[94, 180], [546, 180]], t, 2.4);
        s += F(t, 1.4, T(320, 320, 'W⁽²⁾ g(W⁽¹⁾x + b⁽¹⁾) ne se simplifie plus', 'big c'));
        return s;
      } },
    { t: 'Chaque ReLU ajoute un pli', tag: 'Concept', dur: 10, b: '<p>Une couche cachée de ReLU calcule :</p><p>$\\hat f(x) = \\sum_k c_k\\, \\mathrm{ReLU}(x - t_k)$</p><p>Chaque neurone ajoute un <b>pli</b> à la courbe, à la position $t_k$, avec une pente $c_k$. Regardez la courbe noire se rapprocher de la cible $\\sin x$ à mesure que les neurones arrivent.</p>',
      cv: t => ['1 cachée', String(Math.min(6, 1 + Math.floor(Math.max(0, t - .8) / 1.1)))],
      v: t => {
        const kn = [0, 1, 2, 3, 4, 5, 6.28], f = reluApprox(kn), n = Math.min(6, 1 + Math.floor(Math.max(0, t - .8) / 1.1));
        const A = axes({ x: 60, y: 60, w: 520, h: 260, xr: [0, 6.4], yr: [-1.3, 1.3], xAxisAt: 0, xt: [[1, '1'], [2, '2'], [3, '3'], [4, '4'], [5, '5'], [6, '6']], yt: [[1, '1'], [-1, '−1']], xl: 'x' });
        let s = A.s + P(fpts(Math.sin, 0, 6.4, A.X, A.Y), 1, '', 'fill="none" stroke="var(--blue)" stroke-width="3" stroke-dasharray="7 6" opacity=".55"') + T(A.X(1.4), A.Y(1.1), 'cible : sin x', 'sm acc');
        const qn = ease(p((t - .8) % 1.1, 0, .6));
        if (n > 1 && t < 7.4) s += P(fpts(x => f(x, n - 1), 0, 6.4, A.X, A.Y, 160, -1.35, 1.35), 1, '', 'fill="none" stroke="var(--mute)" stroke-width="2" stroke-dasharray="3 4"');
        s += P(fpts(x => f(x, n - 1) + (f(x, n) - f(x, n - 1)) * (t > 7.4 ? 1 : qn), 0, 6.4, A.X, A.Y, 160, -1.35, 1.35), 1, '', 'fill="none" stroke="var(--ink)" stroke-width="3.2"');
        for (let i = 0; i < n; i++) s += `<path d="M${A.X(kn[i])},${A.Y(-1.3) + 6} l-7,12 h14z" fill="${i === n - 1 ? 'var(--mal)' : 'var(--mute)'}"/>`;
        s += T(A.X(kn[n - 1]), A.Y(-1.3) + 34, `neurone ${n} : pli en x = ${kn[n - 1]}`, 'sm c malt');
        return s;
      } },
    { t: 'L’approximation universelle', tag: 'Théorème', dur: 9, b: '<p>Avec assez de neurones, une seule couche cachée non linéaire peut approcher <b>n’importe quelle fonction continue</b> (Cybenko 1989, Hornik 1991).</p><p>3, 6, 12, 24 neurones : l’erreur fond. Sans non-linéarité, on n’aurait que des droites.</p>',
      cv: t => { const N = [3, 6, 12, 24][Math.floor(loop(t, 8) * 4)]; return ['1 cachée', String(N)]; },
      v: t => {
        const N = [3, 6, 12, 24][Math.floor(loop(t, 8) * 4)], kn = Array.from({ length: N + 1 }, (_, i) => i * 6.28 / N), f = reluApprox(kn);
        const A = axes({ x: 60, y: 60, w: 520, h: 240, xr: [0, 6.4], yr: [-1.3, 1.3], xAxisAt: 0, xl: 'x' });
        let err = 0; for (let i = 0; i <= 200; i++) { const x = i / 200 * 6.28; err = Math.max(err, Math.abs(f(x, N) - Math.sin(x))); }
        let s = A.s + P(fpts(Math.sin, 0, 6.4, A.X, A.Y), 1, '', 'fill="none" stroke="var(--blue)" stroke-width="3" stroke-dasharray="7 6" opacity=".55"') + P(fpts(x => f(x, N), 0, 6.28, A.X, A.Y, 200), 1, '', 'fill="none" stroke="var(--ink)" stroke-width="3"');
        [3, 6, 12, 24].forEach((n, i) => s += `<g>${R(90 + i * 120, 330, 100, 40, n === N ? 'bxb' : 'bx', 20)}${T(140 + i * 120, 356, n + ' neurones', 'c' + (n === N ? ' inv' : ''))}</g>`);
        s += T(570, 80, 'écart max : ' + fm(err, 3), 'mono e');
        return s;
      } },
    { t: 'À vous !', tag: 'À vous', q: 's4q1', b: '<p>Trois couches, et $g(z) = z$ partout.</p>', c: ['3', '?'],
      v: t => net({ sizes: [3, 4, 4, 1], x0: 120, x1: 520, cy: 190, gap: 56, r: 17, fwd: loop(t, 2.5), lab: (l) => l > 0 ? 'z' : '' }).s + F(t, .4, T(320, 370, 'g(z) = z dans toutes les couches', 'lb c malt')) }
  ]
};

const ACT = [['Sigmoïde', sig, 'σ(z) = 1/(1+e⁻ᶻ)', 'sortie dans [0, 1]'], ['Tanh', tanh, 'tanh(z)', 'sortie dans [−1, 1]'], ['ReLU', relu, 'max(0, z)', 'sortie dans [0, +∞)'], ['Leaky ReLU', lrelu, 'max(0.01z, z)', 'jamais « mort »']];
const L2 = {
  title: 'Les fonctions d’activation', min: 10, lvl: 'Intermédiaire', lede: 'Sigmoïde, tanh, ReLU, Leaky ReLU : leurs formes, leurs dérivées, et laquelle choisir.',
  counters: ['z', 'g(z)', 'g′(z)'],
  learn: [['Les quatre grandes activations', 0], ['Le gradient évanescent', 1], ['Leurs dérivées', 2], ['Que choisir', 3]],
  steps: [
    { t: 'Panorama', tag: 'Concept', b: '<p>Quatre fonctions à connaître :</p><p><b>Sigmoïde</b> : sortie dans $[0, 1]$. <b>Tanh</b> : sortie dans $[-1, 1]$, centrée en 0. <b>ReLU</b> : $\\max(0, z)$. <b>Leaky ReLU</b> : $\\max(0.01z, z)$, qui ne s’annule jamais complètement.</p><p>(La pente négative de Leaky ReLU est exagérée sur le dessin pour être visible.)</p>',
      cv: t => { const z = 3 * Math.sin(t * .8); return [fm(z), 'ReLU : ' + fm(relu(z)), z > 0 ? '1' : '0']; },
      v: t => {
        const z = 3 * Math.sin(t * .8); let s = '';
        ACT.forEach(([n, f, fx, d], i) => { const x0 = 20 + (i % 2) * 310, y0 = 20 + Math.floor(i / 2) * 185; s += PO(t, i * .2, x0 + 145, y0 + 85, R(x0, y0, 290, 170, 'bx', 14) + T(x0 + 14, y0 + 26, n, 'lb') + T(x0 + 14, y0 + 46, fx, 'sm mono') + T(x0 + 14, y0 + 158, d, 'sm'));
          const A = axes({ x: x0 + 150, y: y0 + 26, w: 120, h: 110, xr: [-3, 3], yr: i === 1 ? [-1.2, 1.2] : i >= 2 ? [-.6, 3] : [0, 1], xAxisAt: i === 0 ? undefined : 0, yAxisAt: 0 });
          if (t > i * .2 + .2) s += A.s + P(fpts(f, -3, 3, A.X, A.Y, 80), ease(p(t, i * .2 + .3, 1)), 'lnb', 'stroke-width="3"') + dot(A.X(z), A.Y(f(z)), 5); });
        return s;
      } },
    { t: 'Le gradient évanescent', tag: 'Problème', b: '<p>Pour la sigmoïde et tanh, $g\'(z) \\approx 0$ dès que $|z|$ est grand (zones rouges) : la fonction <b>sature</b>.</p><p>Le gradient devient quasi nul et l’apprentissage se bloque. ReLU n’a pas ce défaut pour $z > 0$ : sa dérivée y vaut exactement 1.</p>',
      cv: t => { const z = 5 * Math.sin(t * .6); return [fm(z), 'σ′ = ' + fm(sig(z) * (1 - sig(z)), 3), 'tanh′ = ' + fm(1 - tanh(z) ** 2, 3)]; },
      v: t => {
        const A = axes({ x: 70, y: 60, w: 500, h: 260, xr: [-6, 6], yr: [0, 1.1], yAxisAt: 0, xt: [[-4, '−4'], [4, '4']], yt: [[.25, '0.25'], [1, '1']], xl: 'z', yl: 'g′(z)' });
        let s = `<rect x="${A.X(-6)}" y="${A.Y(1.1)}" width="${A.X(-3) - A.X(-6)}" height="${A.Y(0) - A.Y(1.1)}" fill="#fbe1e2"/><rect x="${A.X(3)}" y="${A.Y(1.1)}" width="${A.X(6) - A.X(3)}" height="${A.Y(0) - A.Y(1.1)}" fill="#fbe1e2"/>` + T(A.X(-4.5), A.Y(.9), 'saturation', 'sm c malt') + T(A.X(4.5), A.Y(.9), 'saturation', 'sm c malt') + A.s;
        s += P(fpts(z => sig(z) * (1 - sig(z)), -6, 6, A.X, A.Y), ease(p(t, .2, 1)), 'lnb', 'stroke-width="3"') + P(fpts(z => 1 - tanh(z) ** 2, -6, 6, A.X, A.Y), ease(p(t, .5, 1)), '', 'fill="none" stroke="var(--ben)" stroke-width="3"') + P(fpts(z => z > 0 ? 1 : 0, -6, 6, A.X, A.Y, 400), ease(p(t, .8, 1)), '', 'fill="none" stroke="var(--ink)" stroke-width="2.4" stroke-dasharray="6 5"');
        s += F(t, 1.4, T(A.X(.3), A.Y(.2), 'σ′', 'lb acc') + T(A.X(.9), A.Y(.75), 'tanh′', 'lb bent') + T(A.X(4.5), A.Y(1) - 8, 'ReLU′ = 1', 'lb c'));
        const z = 5 * Math.sin(t * .6); if (t > 1.6) s += dot(A.X(z), A.Y(sig(z) * (1 - sig(z))), 6, 'var(--blue)') + dot(A.X(z), A.Y(1 - tanh(z) ** 2), 6, 'var(--ben)');
        return s;
      } },
    { t: 'Les dérivées', tag: 'Formules', b: '<p>La rétropropagation utilise $g\'(z)$ à chaque couche : une dérivée simple, c’est un calcul plus rapide et plus stable.</p><p>Sigmoïde : $a(1-a)$. Tanh : $1 - a^2$. ReLU : 0 ou 1. Leaky ReLU : 0.01 ou 1.</p><p>Avantage de ReLU : dérivée triviale, et <b>aucune atténuation</b> du gradient pour $z > 0$.</p>',
      c: ['', '', ''],
      v: t => table(70, [{ x: 40 }, { x: 230 }, { x: 420 }], [['Fonction', 'g(z)', 'g′(z)'], ['Sigmoïde', 'σ(z)', 'a(1 − a)'], ['Tanh', 'tanh(z)', '1 − a²'], ['ReLU', 'max(0, z)', '0 si z < 0,  1 si z > 0'], ['Leaky ReLU', 'max(0.01z, z)', '0.01 si z < 0,  1 si z > 0']], t, .1, { rh: 56, head: true, x0: 30, x1: 610, hl: (i, j) => i > 0 && j === 0 ? 'lb' : j > 0 ? 'mono' : '' }) + F(t, 1.6, `<rect x="30" y="${70 + 3 * 56 - 36}" width="580" height="50" rx="10" fill="none" stroke="var(--blue)" stroke-width="2.4"/>`) },
    { t: 'Que choisir ?', tag: 'Pratique', b: '<p>La recommandation moderne :</p><p>• <b>couches cachées</b> : ReLU (ou Leaky ReLU) ;<br>• <b>sortie</b> : sigmoïde pour 2 classes, softmax pour plus de 2 classes, rien (linéaire) pour une régression.</p>',
      c: ['', '', ''],
      v: t => { const N = net({ sizes: [3, 5, 5, 1], x0: 110, x1: 530, cy: 180, gap: 50, r: 16, fwd: loop(t, 2.4) }); return N.s + F(t, .4, R(200, 320, 160, 40, 'pill', 20) + T(280, 346, 'cachées : ReLU', 'lb c') + `<path d="M250,318 L250,${180 + 2 * 50 + 18} M320,318 L320,${180 + 2 * 50 + 18}" class="ln" stroke-dasharray="4 4"/>`) + F(t, .9, R(440, 320, 180, 40, 'bxb', 20) + T(530, 346, 'sortie : σ ou softmax', 'lb c inv') + `<path d="M530,318 L530,${198}" class="ln" stroke-dasharray="4 4"/>`); } }
  ]
};

/* softmax : scores, exponentielles, probabilités */
const SC = [5, 2, -1, 3], EX = SC.map(Math.exp), SM = EX.reduce((a, b) => a + b), PR = EX.map(v => v / SM), NM = ['chat', 'chien', 'poussin', 'autre'];
function smBars(t, from, to, lab, fmt, o = {}) {
  const q = ease(p(t, .2, 1.2)); const vals = to.map((v, i) => from[i] + (v - from[i]) * q); const mx = o.max || Math.max(...vals.map(Math.abs)), base = o.base ?? 300, H = o.H || 230;
  let s = `<line x1="60" x2="600" y1="${base}" y2="${base}" stroke="var(--ink)" stroke-width="1.4"/>` + T(60, 40, lab, 'lb');
  vals.forEach((v, i) => { const x = 90 + i * 130, h = v / mx * H; s += `<rect x="${x}" y="${Math.min(base, base - h)}" width="90" height="${Math.abs(h).toFixed(1)}" rx="6" fill="${i === 0 ? 'var(--blue)' : '#94acf0'}"/>` + T(x + 45, v >= 0 ? base - h - 10 : base - h + 22, fmt(v), 'mono c') + T(x + 45, base + 26, NM[i], 'c'); });
  return s;
}
const L3 = {
  title: 'Softmax', min: 12, lvl: 'Intermédiaire', lede: 'Plus de deux classes : transformer des scores en probabilités qui somment à 1.',
  counters: ['classe', 'valeur'],
  learn: [['Le problème à C classes', 0], ['Passer à l’exponentielle', 1], ['Normaliser', 2], ['Perte et gradient', 3], ['La stabilité numérique', 4], ['Softmax ou sigmoïdes', 5]],
  steps: [
    { t: 'C classes', tag: 'Problème', b: '<p>Pour $C$ classes (chat, chien, poussin, autre), il faut $C$ probabilités <b>positives</b> qui <b>somment à 1</b>.</p><p>La couche de sortie a donc $C$ neurones : $z^{[L]} \\in \\mathbb{R}^C$. Ici, les scores bruts sont $(5,\\ 2,\\ -1,\\ 3)$ : certains négatifs, et leur somme ne vaut pas 1.</p>',
      c: ['chat', 'z = 5'], v: t => smBars(t, [0, 0, 0, 0], SC, 'Étape 1 : les scores z', v => fm(v, 0), { max: 5, base: 240, H: 160 }) },
    { t: 'L’exponentielle', tag: 'Calcul', b: '<p>On passe chaque score à l’exponentielle : $t_k = e^{z_k}$.</p><p>Tout devient <b>positif</b>, et les écarts sont amplifiés : $e^5 = 148.4$ écrase $e^2 = 7.4$.</p>',
      c: ['chat', 'e⁵ = 148.4'], v: t => smBars(t, SC.map(v => v * 148.4 / 5), EX, 'Étape 2 : tₖ = e^zₖ', v => fm(v, v < 1 ? 2 : 1), { max: 148.4, base: 320, H: 250 }) },
    { t: 'Normaliser', tag: 'Calcul', b: '<p>On divise par la somme : $\\hat y_k = \\dfrac{e^{z_k}}{\\sum_j e^{z_j}}$.</p><p>Résultat : $(0.842,\\ 0.042,\\ 0.002,\\ 0.114)$. Des probabilités qui somment à 1 : « chat » à <b>84 %</b>.</p><p>Avec $C = 2$, softmax redonne exactement la sigmoïde.</p>',
      cv: t => ['chat', fm(148.4 + (.842 - 148.4) * ease(p(t, .2, 1.2)), 3)], v: t => smBars(t, EX.map(v => v / 148.4), PR.map(v => v / .842), 'Étape 3 : ŷₖ = tₖ / Σ tⱼ', v => fm(v * .842, 3), { max: 1, base: 320, H: 250 }) + F(t, 1.6, T(590, 70, 'somme = 1', 'lb e acc')) },
    { t: 'Perte et gradient', tag: 'Résultat', b: '<p>L’étiquette est « one-hot » : $y = (1, 0, 0, 0)$ pour « chat ». La perte (entropie croisée) :</p><p>$\\mathcal{L} = -\\sum_k y_k \\log \\hat y_k = -\\log \\hat y_{\\text{vraie classe}} = -\\log 0.842 = 0.172$</p><p>Et le gradient a <b>la même forme qu’en binaire</b> : $dz^{[L]} = \\hat y - y = (-0.158,\\ 0.042,\\ 0.002,\\ 0.114)$. Le reste de la rétropropagation est inchangé.</p>',
      c: ['chat', 'L = 0.172'],
      v: t => { const d = PR.map((v, i) => v - (i === 0 ? 1 : 0)); let s = T(60, 40, 'dz = ŷ − y', 'lb') + `<line x1="60" x2="600" y1="200" y2="200" stroke="var(--ink)" stroke-width="1.4"/>`; d.forEach((v, i) => { const x = 90 + i * 130, h = v * 400 * ease(p(t, .2 + i * .2, .8)); s += T(x + 45, 80, 'y = ' + (i ? 0 : 1), 'mono c') + T(x + 45, 104, 'ŷ = ' + fm(PR[i], 3), 'mono c') + `<rect x="${x}" y="${Math.min(200, 200 - h)}" width="90" height="${Math.abs(h).toFixed(1)}" rx="6" fill="${v < 0 ? 'var(--blue)' : 'var(--mal)'}"/>` + F(t, .6 + i * .2, T(x + 45, v < 0 ? 200 - h + 22 : 200 - h - 8, fm(v, 3), 'mono c')) + T(x + 45, 360, NM[i], 'c'); }); return s; } },
    { t: 'Stabilité numérique', tag: 'Code', b: '<p>$e^{1000}$ déborde : l’ordinateur renvoie l’infini, puis des NaN.</p><p>Astuce : soustraire le maximum avant l’exponentielle. Le résultat est <b>identique</b>, car le facteur $e^{-\\max}$ se simplifie entre le numérateur et le dénominateur, et le plus grand exposant devient 0.</p>',
      c: ['', 'e¹⁰⁰⁰ = ∞'],
      v: t => code(60, 60, 520, ['def softmax(Z):            # Z : (C, m)', '    Z = Z - Z.max(0, keepdims=True)', '    T = np.exp(Z)', '    return T / T.sum(0, keepdims=True)'], 1 + Math.floor(loop(t, 3) * 3)) + F(t, .8, T(80, 240, 'scores (1000, 997, 994)', 'mono') + T(80, 266, 'sans l’astuce : e¹⁰⁰⁰ → inf → NaN', 'mono malt')) + F(t, 1.6, T(80, 306, 'avec l’astuce : (0, −3, −6) → (0.950, 0.047, 0.002)', 'mono acc')) },
    { t: 'Softmax ou sigmoïdes ?', tag: 'Pratique', b: '<p><b>Softmax</b> : une seule classe par exemple (c’est un chat <i>ou</i> un chien).</p><p>Si un exemple peut avoir <b>plusieurs étiquettes à la fois</b> (piéton <i>et</i> voiture sur la même photo), on met une <b>sigmoïde par sortie</b>. On le reverra avec l’apprentissage multi-tâche.</p>',
      c: ['', ''],
      v: t => {
        let s = PO(t, .1, 160, 190, R(30, 70, 260, 260, 'bx', 16) + T(160, 102, 'Softmax', 'lb c') + T(160, 124, 'une seule classe', 'sm c'));
        PR.forEach((v, i) => s += F(t, .4 + i * .1, T(60, 166 + i * 40, NM[i], '') + `<rect x="150" y="${152 + i * 40}" width="${(v * 120).toFixed(1)}" height="20" rx="5" fill="var(--blue)"/>` + T(160 + v * 120, 167 + i * 40, fm(v, 2), 'mono el')));
        s += F(t, .9, T(160, 320, 'somme = 1', 'sm c acc'));
        const ml = [['piéton', .91], ['voiture', .87], ['panneau stop', .08], ['feu', .64]];
        s += PO(t, .6, 480, 190, R(350, 70, 260, 260, 'bx', 16) + T(480, 102, 'Une sigmoïde par sortie', 'lb c') + T(480, 124, 'plusieurs étiquettes', 'sm c'));
        ml.forEach(([n, v], i) => s += F(t, .9 + i * .1, T(370, 166 + i * 40, n, '') + `<rect x="480" y="${152 + i * 40}" width="${(v * 110).toFixed(1)}" height="20" rx="5" fill="${v > .5 ? 'var(--ben)' : 'var(--line)'}"/>` + T(490 + v * 110, 167 + i * 40, fm(v, 2), 'mono el')));
        s += F(t, 1.4, T(480, 320, 'chaque sortie entre 0 et 1, indépendante', 'sm c bent'));
        return s;
      } }
  ]
};

const L4 = {
  title: 'Rétropropagation à L couches', min: 12, lvl: 'Avancé', lede: 'Propager l’erreur de la sortie vers l’entrée, couche par couche.',
  counters: ['sens', 'couche'],
  learn: [['Attribuer la responsabilité de l’erreur', 0], ['Couche de sortie et couche cachée', 1], ['La formule générale', 2]],
  steps: [
    { t: 'Remonter la chaîne de production', tag: 'Intuition', dur: 8, b: '<p>Une chaîne de production livre un produit défectueux : on remonte la chaîne pour savoir quel maillon a causé l’erreur, et à quel point.</p><p>On calcule $\\dfrac{\\partial J}{\\partial W^{[l]}}$ et $\\dfrac{\\partial J}{\\partial b^{[l]}}$ <b>couche par couche</b>, de la sortie vers l’entrée : exactement le cycle du perceptron, répété à chaque couche.</p>',
      cv: t => { const u = loop(t, 5); return [u < .5 ? 'forward →' : '← backward', u < .5 ? String(1 + Math.floor(u * 2 * 3)) : String(3 - Math.floor((u - .5) * 2 * 3))]; },
      v: t => { const u = loop(t, 5); const N = net({ sizes: [3, 4, 4, 1], x0: 100, x1: 540, cy: 190, gap: 58, r: 18, fwd: u < .5 ? u * 2 : undefined, bwd: u >= .5 ? (u - .5) * 2 : undefined }); return N.s + T(100, 52, 'X', 'lb c') + T(540, 52, 'J', 'lb c') + F(t, .3, T(320, 370, u < .5 ? 'forward : on calcule et on garde les Z⁽ˡ⁾' : 'backward : dW⁽ˡ⁾, db⁽ˡ⁾, puis dA⁽ˡ⁻¹⁾ pour la couche d’avant', 'lb c' + (u < .5 ? '' : ' malt'))); } },
    { t: 'Sortie, puis couche cachée', tag: 'Formules', dur: 8, b: '<p><b>Couche de sortie</b> (sigmoïde + log-loss) :</p><p>$dZ^{[2]} = A^{[2]} - Y \\quad dW^{[2]} = \\tfrac{1}{m} dZ^{[2]} A^{[1]\\top} \\quad db^{[2]} = \\tfrac{1}{m} \\textstyle\\sum dZ^{[2]}$</p><p><b>Couche cachée</b> : l’erreur arrive par $W^{[2]\\top}$ :</p><p>$dA^{[1]} = W^{[2]\\top} dZ^{[2]} \\quad dZ^{[1]} = dA^{[1]} * g^{[1]\\prime}(Z^{[1]})$</p><p>$*$ est le produit <b>élément par élément</b>.</p>',
      cv: t => ['← backward', loop(t, 4) < .5 ? '2' : '1'],
      v: t => { const u = loop(t, 4); const N = net({ sizes: [3, 4, 1], x0: 80, x1: 300, cy: 190, gap: 60, r: 18, bwd: u, col: (l) => (l === 2 && u < .5) || (l === 1 && u >= .5) ? '#fbe1e2' : l === 0 ? 'var(--paper)' : 'var(--soft)' });
        const C = [['couche 2 (sortie)', 'dZ⁽²⁾ = A⁽²⁾ − Y', 'dW⁽²⁾ = (1/m) dZ⁽²⁾ A⁽¹⁾ᵀ'], ['couche 1 (cachée)', 'dA⁽¹⁾ = W⁽²⁾ᵀ dZ⁽²⁾', 'dZ⁽¹⁾ = dA⁽¹⁾ * g′(Z⁽¹⁾)']];
        let s = N.s; C.forEach((c, i) => { const on = (u < .5) === (i === 0); s += `<g opacity="${on ? 1 : .35}">${R(330, 80 + i * 130, 290, 104, on ? 'pill' : 'bx', 14)}${T(346, 106 + i * 130, c[0], 'sm')}${T(346, 134 + i * 130, c[1], 'lb mono el')}${T(346, 160 + i * 130, c[2], 'lb mono el')}</g>`; }); return s; } },
    { t: 'La formule générale', tag: 'Résultat', b: '<p>Pour toute couche $l$ :</p><p>$dZ^{[l]} = dA^{[l]} * g^{[l]\\prime}(Z^{[l]})$<br>$dW^{[l]} = \\tfrac{1}{m} dZ^{[l]} A^{[l-1]\\top}$<br>$db^{[l]} = \\tfrac{1}{m} \\textstyle\\sum dZ^{[l]}$<br>$dA^{[l-1]} = W^{[l]\\top} dZ^{[l]}$</p><p>En NumPy, la somme s’écrit <code>np.sum(dZ, axis=1, keepdims=True)</code>.</p>',
      c: ['← backward', 'l'],
      v: t => { const f = ['dZ⁽ˡ⁾ = dA⁽ˡ⁾ * g′(Z⁽ˡ⁾)', 'dW⁽ˡ⁾ = (1/m) dZ⁽ˡ⁾ A⁽ˡ⁻¹⁾ᵀ', 'db⁽ˡ⁾ = (1/m) Σ dZ⁽ˡ⁾', 'dA⁽ˡ⁻¹⁾ = W⁽ˡ⁾ᵀ dZ⁽ˡ⁾']; let s = PO(t, 0, 90, 200, R(30, 150, 120, 100, 'pill', 14) + T(90, 196, 'dA⁽ˡ⁾', 'big c') + T(90, 224, 'arrive de l + 1', 'sm c')); f.forEach((x, i) => s += FX(t, .4 + i * .35, R(200, 62 + i * 70, 300, 54, i === 3 ? 'bxb' : 'bx', 12) + T(350, 95 + i * 70, x, 'lb c mono el' + (i === 3 ? ' inv' : '')))); s += F(t, 1.8, AR(504, 300, 560, 300, 'lnb', 'arb') + T(590, 290, 'vers', 'sm c') + T(590, 308, 'l − 1', 'sm c')); return s; } }
  ]
};

const L5 = {
  title: 'Vérifier ses gradients', min: 12, lvl: 'Avancé', lede: 'La différence centrée : le moyen simple d’être sûr que la rétropropagation est juste.',
  counters: ['ε', 'erreur'],
  learn: [['La différence centrée', 0], ['L’appliquer au perceptron', 1], ['Lire l’écart relatif', 2], ['Les bonnes pratiques', 3]],
  steps: [
    { t: 'La différence centrée', tag: 'Concept', dur: 9, b: '<p>Une dérivée est une pente : on peut l’estimer avec deux évaluations de $J$ et la comparer au gradient de la rétropropagation.</p><p>$\\dfrac{\\partial J}{\\partial \\theta} \\approx \\dfrac{J(\\theta + \\epsilon) - J(\\theta - \\epsilon)}{2\\epsilon}$</p><p>Exemple $f(\\theta) = \\theta^3$ en $\\theta = 1$, vraie dérivée 3, avec $\\epsilon = 0.01$ : d’un seul côté 3.0301 (erreur $\\approx 3 \\cdot 10^{-2}$), centrée 3.0001 (erreur $10^{-4}$). L’erreur est en $O(\\epsilon^2)$ au lieu de $O(\\epsilon)$.</p>',
      cv: t => { const e = .5 * Math.pow(.2, loop(t, 6) * 2); return [fm(e, 3), 'unilat. ' + sci((Math.pow(1 + e, 3) - 1) / e - 3) + ' · centrée ' + sci((Math.pow(1 + e, 3) - Math.pow(1 - e, 3)) / (2 * e) - 3)]; },
      v: t => { const e = .5 * Math.pow(.2, loop(t, 6) * 2), f = x => x ** 3; const A = axes({ x: 80, y: 40, w: 460, h: 290, xr: [.3, 1.7], yr: [0, 4.5], xt: [[1, '1']], xl: 'θ', yl: 'f(θ) = θ³' });
        const ln = (x1, y1, sl, c, dash) => `<line x1="${A.X(x1 - .6)}" y1="${A.Y(y1 - .6 * sl)}" x2="${A.X(x1 + .6)}" y2="${A.Y(y1 + .6 * sl)}" stroke="${c}" stroke-width="2.4" ${dash ? 'stroke-dasharray="6 5"' : ''}/>`;
        let s = A.s + P(fpts(f, .3, 1.65, A.X, A.Y), 1, '', 'fill="none" stroke="var(--ink)" stroke-width="3"');
        s += ln(1, 1, 3, 'var(--ink)', true) + ln(1, 1, (f(1 + e) - 1) / e, 'var(--mal)') + ln(1, 1, (f(1 + e) - f(1 - e)) / (2 * e), 'var(--blue)');
        s += dot(A.X(1), A.Y(1), 6, 'var(--ink)') + dot(A.X(1 + e), A.Y(f(1 + e)), 5, 'var(--mal)') + dot(A.X(1 - e), A.Y(f(1 - e)), 5, 'var(--blue)') + dot(A.X(1 + e), A.Y(f(1 + e)), 5, 'var(--blue)');
        s += T(560, 70, 'tangente (vraie : 3)', 'sm e') + T(560, 92, 'un côté : ' + fm((f(1 + e) - 1) / e, 4), 'mono e malt') + T(560, 114, 'centrée : ' + fm((f(1 + e) - f(1 - e)) / (2 * e), 4), 'mono e acc') + T(560, 136, 'ε = ' + fm(e, 3), 'mono e');
        return s; } },
    { t: 'Sur notre perceptron', tag: 'Calcul', b: '<p>Tumeur A, $\\epsilon = 10^{-4}$ : rétropropagation et estimation numérique coïncident à $10^{-10}$ près.</p><p>$\\dfrac{\\|g_{\\text{rétro}} - g_{\\text{num}}\\|}{\\|g_{\\text{rétro}}\\| + \\|g_{\\text{num}}\\|} = 3.8 \\cdot 10^{-10}$ ✓</p><p>Introduisons un bug ($dw = dz$, en oubliant $x$) : l’écart relatif saute à <b>0.40</b>. Bug détecté, et la colonne montre où.</p>',
      c: ['10⁻⁴', '3.8·10⁻¹⁰'],
      v: t => table(70, [{ x: 40 }, { x: 250, a: 'e' }, { x: 420, a: 'e' }, { x: 590, a: 'e' }], [['', 'rétroprop.', 'numérique', 'avec bug'], ['dw₁', '−0.286401', '−0.286401', '−0.2387'], ['dw₂', '0.119334', '0.119334', '−0.2387'], ['dw₃', '−0.190934', '−0.190934', '−0.2387'], ['db', '−0.238667', '−0.238667', '−0.2387']], t, .1, { rh: 48, head: true, hl: (i, j) => j === 3 && i > 0 && i < 4 ? 'mono malt' : j > 0 ? 'mono' : 'lb' }) + F(t, 1.6, R(40, 300, 270, 60, 'bx', 12) + T(175, 326, 'écart relatif', 'sm c') + T(175, 348, '3.8·10⁻¹⁰ ✓', 'lb c acc') + R(330, 300, 270, 60, 'bx', 12) + T(465, 326, 'avec le bug', 'sm c') + T(465, 348, '0.40 : bug !', 'lb c malt')) },
    { t: 'Lire l’écart relatif', tag: 'Repères', b: '<p>Les repères :</p><p>• moins de $10^{-7}$ : correct ;<br>• autour de $10^{-5}$ : à vérifier ;<br>• plus de $10^{-3}$ : bug probable.</p><p>Si c’est faux, comparez <b>composante par composante</b> pour localiser le bug : une couche ? les $b$ ?</p>',
      c: ['', ''],
      v: t => { const X = e => 60 + (e + 12) / 12 * 520; let s = `<rect x="${X(-12)}" y="170" width="${X(-7) - X(-12)}" height="40" fill="#d9f1ee"/><rect x="${X(-7)}" y="170" width="${X(-3) - X(-7)}" height="40" fill="#fff1c6"/><rect x="${X(-3)}" y="170" width="${X(0) - X(-3)}" height="40" fill="#fbe1e2"/>`;
        [-12, -10, -7, -5, -3, 0].forEach(e => s += L(X(e), 210, X(e), 218, 'ln') + T(X(e), 236, e ? '10' + String(e).replace('-', '⁻').replace(/\d/g, d => '⁰¹²³⁴⁵⁶⁷⁸⁹'[d]) : '1', 'mono c'));
        s += T((X(-12) + X(-7)) / 2, 196, 'correct', 'lb c bent') + T((X(-7) + X(-3)) / 2, 196, 'à vérifier', 'lb c') + T((X(-3) + X(0)) / 2, 196, 'bug probable', 'lb c malt');
        [[-9.42, '3.8·10⁻¹⁰', 'notre perceptron', 'var(--ben)'], [-.4, '0.40', 'avec le bug', 'var(--mal)'], [-1.7, '2·10⁻²', 'question « À vous »', 'var(--ink)']].forEach(([e, v, l, c], i) => s += PO(t, .5 + i * .5, X(e), 150, `<path d="M${X(e)},166 l-8,-14 h16z" fill="${c}"/>` + T(X(e), 112 - (i === 2 ? 40 : 0), v, 'lb c', `style="fill:${c}"`) + T(X(e), 132 - (i === 2 ? 40 : 0), l, 'sm c')));
        return s; } },
    { t: 'Les bonnes pratiques', tag: 'Pratique', b: '<p><b>À faire</b> : l’utiliser pour déboguer, une fois, sur un petit réseau ; regarder quelles composantes diffèrent ; inclure la régularisation dans $J$.</p><p><b>À éviter</b> : pendant l’entraînement (deux évaluations de $J$ par paramètre, beaucoup trop lent) ; avec le dropout actif ($J$ devient aléatoire).</p><p>Un gradient faux mais presque bon donne un modèle qui apprend… mal, sans aucun message d’erreur.</p>',
      c: ['', ''],
      v: t => { let s = PO(t, .1, 165, 200, R(30, 60, 270, 280, 'bx', 16) + T(50, 92, 'À faire', 'lb bent')) + PO(t, .4, 475, 200, R(340, 60, 270, 280, 'bx', 16) + T(360, 92, 'À éviter', 'lb malt'));
        [['déboguer une fois,', 'sur un petit réseau'], ['comparer composante', 'par composante'], ['inclure la régularisation', 'dans J']].forEach(([a, b], i) => s += FX(t, .6 + i * .3, `<circle cx="58" cy="${130 + i * 70}" r="11" fill="var(--ben)"/><path d="M52,${130 + i * 70}l4,4l8,-8" class="tick"/>` + T(78, 128 + i * 70, a, '') + T(78, 148 + i * 70, b, 'sm')));
        [['pendant l’entraînement :', '2 évaluations par paramètre'], ['avec le dropout actif :', 'J devient aléatoire']].forEach(([a, b], i) => s += FX(t, 1.2 + i * .3, `<circle cx="368" cy="${130 + i * 70}" r="11" fill="var(--mal)"/><path d="M363,${125 + i * 70}l10,10M373,${125 + i * 70}l-10,10" stroke="#fff" stroke-width="2.4"/>` + T(388, 128 + i * 70, a, '') + T(388, 148 + i * 70, b, 'sm')));
        return s; } },
    { t: 'À vous !', tag: 'À vous', q: 's4q2', b: '<p>Vous lancez la vérification et obtenez un écart relatif de $2 \\cdot 10^{-2}$.</p>', c: ['10⁻⁴', '2·10⁻²'],
      v: t => PO(t, .1, 320, 190, R(170, 130, 300, 120, 'bx', 16) + T(320, 172, 'écart relatif', 'c') + T(320, 214, '2·10⁻²', 'big c malt')) }
  ]
};

const L6 = {
  title: 'Un réseau profond', min: 16, lvl: 'Avancé', lede: 'Pourquoi aller en profondeur, comment compter les paramètres, et le code complet en NumPy.',
  counters: ['couches', 'paramètres'],
  learn: [['L’intérêt de la profondeur', 0], ['Dimensions et paramètres', 1], ['Les blocs forward et backward', 2], ['Initialiser au hasard', 3], ['Le code NumPy', 4], ['Paramètres et hyperparamètres', 5]],
  steps: [
    { t: 'Pourquoi la profondeur', tag: 'Concept', dur: 9, b: '<p>Calculer la parité $x_1 \\oplus x_2 \\oplus \\dots \\oplus x_n$ :</p><p>• un réseau <b>profond</b> : un arbre de profondeur $O(\\log n)$ ;<br>• une seule couche cachée : de l’ordre de $2^n$ unités.</p><p>Les couches successives composent des traits de plus en plus abstraits (contours, puis yeux, puis visages ; phonèmes, puis mots, puis phrases).</p>',
      cv: t => ['3 (profond)', '7 portes contre 2⁸ = 256'],
      v: t => { let s = ''; const Y = [330, 250, 170, 90]; let xs = Array.from({ length: 8 }, (_, i) => 60 + i * 74);
        xs.forEach((x, i) => s += PO(t, i * .05, x, Y[0], `<circle cx="${x}" cy="${Y[0]}" r="16" class="node"/>` + T(x, Y[0] + 5, 'x' + '₁₂₃₄₅₆₇₈'[i], 'c')));
        for (let lv = 1; lv <= 3; lv++) { const nx = []; for (let i = 0; i < xs.length; i += 2) { const x = (xs[i] + xs[i + 1]) / 2; nx.push(x); s += F(t, lv * .7, `<line x1="${xs[i]}" y1="${Y[lv - 1] - 16}" x2="${x}" y2="${Y[lv] + 16}" class="ln"/><line x1="${xs[i + 1]}" y1="${Y[lv - 1] - 16}" x2="${x}" y2="${Y[lv] + 16}" class="ln"/>`) + PO(t, lv * .7 + .2, x, Y[lv], `<circle cx="${x}" cy="${Y[lv]}" r="17" fill="${lv === 3 ? '#ffe6a3' : 'var(--soft)'}" stroke="var(--ink)"/>` + T(x, Y[lv] + 6, '⊕', 'lb c')); } xs = nx; }
        s += F(t, 2.8, T(600, 60, 'profondeur log₂ 8 = 3', 'lb e acc'));
        return s; } },
    { t: 'Dimensions et paramètres', tag: 'Calcul', b: '<p>Règle des dimensions pour la couche $l$ :</p><p>$W^{[l]} : (n^{[l]},\\ n^{[l-1]}) \\quad b^{[l]} : (n^{[l]},\\ 1) \\quad Z^{[l]}, A^{[l]} : (n^{[l]},\\ m)$</p><p>Exemple $n = [30, 64, 32, 16, 1]$ : 1 984 + 2 080 + 528 + 17 = <b>4 609 paramètres</b>.</p><p>Réflexe de débogage, à chaque ligne : $(n^{[l]}, n^{[l-1]}) \\times (n^{[l-1]}, m) = (n^{[l]}, m)$.</p>',
      cv: t => ['4', String(Math.round(4609 * ease(p(t, 1, 2))))],
      v: t => { const rows = [['l = 1', '(64, 30)', 1984], ['l = 2', '(32, 64)', 2080], ['l = 3', '(16, 32)', 528], ['l = 4', '(1, 16)', 17]]; let s = T(40, 50, 'n = [30, 64, 32, 16, 1]', 'lb mono');
        rows.forEach(([l, d, v], i) => { const y = 80 + i * 56, q = ease(p(t, .3 + i * .35, .8)); s += F(t, .2 + i * .35, T(40, y + 24, l, 'lb') + T(110, y + 24, 'W : ' + d, 'mono')) + `<rect x="270" y="${y + 4}" width="${(v / 2080 * 230 * q).toFixed(1)}" height="28" rx="6" fill="var(--blue)"/>` + F(t, .5 + i * .35, T(280 + v / 2080 * 230 * q, y + 24, String(v), 'mono')); });
        s += F(t, 1.8, L(40, 312, 600, 312, 'ln') + T(40, 342, 'total', 'lb') + T(600, 342, '4 609 paramètres', 'big e acc') + T(40, 370, 'nˡ × nˡ⁻¹ poids + nˡ biais', 'sm'));
        return s; } },
    { t: 'Les blocs', tag: 'Concept', dur: 9, b: '<p>Chaque couche a <b>deux fonctions</b> :</p><p>• <b>forward</b> : entrée $A^{[l-1]}$, sortie $A^{[l]}$ et un cache $(A^{[l-1]}, Z^{[l]})$ ;<br>• <b>backward</b> : entrée $dA^{[l]}$ et le cache, sortie $dA^{[l-1]}$, $dW^{[l]}$, $db^{[l]}$.</p><p>Point de départ du retour : $dZ^{[L]} = A^{[L]} - Y$. Puis la mise à jour $W^{[l]} := W^{[l]} - \\alpha\\, dW^{[l]}$ pour toutes les couches. Une itération = un aller, un retour, une mise à jour.</p>',
      cv: t => { const u = loop(t, 6); return [u < .45 ? 'aller' : u < .9 ? 'retour' : 'mise à jour', '']; },
      v: t => { const u = loop(t, 6), X = [40, 210, 380]; let s = T(40, 46, 'a⁽⁰⁾ = x', 'mono') + T(600, 46, 'a⁽ᴸ⁾ = ŷ', 'mono e');
        X.forEach((x, i) => { s += R(x + 10, 60, 150, 60, u < .45 && Math.floor(u / .45 * 3) === i ? 'hot' : 'bx', 12) + T(x + 85, 88, ['couche 1', 'couche 2', 'couche L'][i], 'lb c') + T(x + 85, 108, 'W, b', 'sm c mono') + R(x + 10, 250, 150, 60, u >= .45 && u < .9 && 2 - Math.floor((u - .45) / .45 * 3) === i ? 'hot' : 'bx', 12) + T(x + 85, 278, ['couche 1', 'couche 2', 'couche L'][i], 'lb c') + T(x + 85, 298, 'dW, db', 'sm c mono malt') + `<line x1="${x + 85}" y1="124" x2="${x + 85}" y2="246" stroke="var(--mute)" stroke-dasharray="4 4"/>` + T(x + 92, 190, 'cache Z', 'sm'); if (i < 2) s += AR(x + 162, 90, x + 178, 90) + `<line x1="${x + 178}" y1="280" x2="${x + 164}" y2="280" stroke="var(--mal)" stroke-width="1.8" marker-end="url(#ar)"/>`; });
        s += AR(552, 120, 552, 246, 'ln') + T(545, 236, 'dZᴸ = Aᴸ − Y', 'sm e malt');
        if (u >= .9) s += PO(t, 0, 320, 350, R(170, 330, 300, 40, 'bxb', 20) + T(320, 356, 'W := W − α dW, pour chaque couche', 'c inv'));
        return s; } },
    { t: 'Initialiser au hasard', tag: 'Piège', dur: 8, b: '<p>Si $W^{[l]} = 0$, tous les neurones d’une couche calculent <b>la même chose</b>, reçoivent le même gradient, et restent identiques pour toujours : la symétrie n’est jamais brisée.</p><p>Solution : $W$ aléatoire et petit (par exemple <code>np.random.randn(n_h, n_x) * 0.01</code>), $b$ à zéro. Pour les réseaux profonds, on fera mieux avec Xavier et He (séance 5).</p>',
      cv: t => [loop(t, 6) < .5 ? 'W = 0' : 'W aléatoire', ''],
      v: t => { const zero = loop(t, 6) < .5, r = K.rng(Math.floor(t * 2) + 3); const cols = ['#f6c6c8', '#c9d6fb', '#c8ece6', '#ffe6a3'];
        const N = net({ sizes: [3, 4, 4, 1], x0: 120, x1: 520, cy: 190, gap: 58, r: 19, fwd: loop(t, 2), col: (l, i) => l === 0 ? 'var(--paper)' : l === 3 ? '#ffe6a3' : zero ? '#e6edfd' : cols[(i + l) % 4], lab: (l, i) => l === 0 || l === 3 ? '' : zero ? '0.50' : fm(.2 + .6 * r(), 2) });
        return N.s + T(320, 46, zero ? 'W = 0 : tous les neurones identiques' : 'W aléatoire : chaque neurone se spécialise', 'lb c' + (zero ? ' malt' : ' acc')); } },
    { t: 'Le code', tag: 'Code', dur: 10, b: '<p>Un réseau profond complet en NumPy tient en trois fonctions : initialisation He, forward (ReLU partout, sigmoïde en sortie) et backward.</p><p><code>(Z > 0)</code> est la dérivée de ReLU ; <code>dA = W.T @ dZ</code> transmet l’erreur à la couche précédente. Le retour parcourt les couches à l’envers : chaque gradient a besoin de celui de la couche suivante.</p><p>Testé dans le cours : réseau 2-16-16-1 sur le disque et l’anneau, vérification du gradient à $1.9 \\cdot 10^{-10}$, 100 % bien classés.</p>',
      cv: t => ['3 fonctions', ''],
      v: t => { const lines = ['def forward(X, p, L):', '    A, caches = X, []', '    for l in range(1, L+1):', '        Z = p[\'W\'+str(l)] @ A + p[\'b\'+str(l)]', '        caches.append((A, Z))', '        A = sigmoid(Z) if l == L else relu(Z)', '    return A, caches', '', 'def backward(AL, Y, p, caches, L):', '    dZ = AL - Y', '    for l in range(L, 0, -1):', '        A_prev, Z = caches[l-1]', '        if l < L: dZ = dA * (Z > 0)', '        dW = dZ @ A_prev.T / m', '        dA = p[\'W\'+str(l)].T @ dZ']; return code(30, 20, 580, lines, Math.floor(loop(t, 7.5) * lines.length), { lh: 22 }); } },
    { t: 'Paramètres et hyperparamètres', tag: 'Concept', dur: 8, b: '<p><b>Paramètres</b> : $W^{[l]}$, $b^{[l]}$, réglés par la descente de gradient.</p><p><b>Hyperparamètres</b> : choisis par nous, ils contrôlent la valeur finale des paramètres : $\\alpha$, le nombre d’itérations, le nombre de couches $L$, les unités $n^{[l]}$, les activations, et bientôt mini-batch, Momentum, régularisation.</p><p>Le deep learning est <b>empirique</b> : idée, code, expérience, et on recommence. Plus ce cycle est rapide, plus on progresse.</p>',
      c: ['', ''],
      v: t => { let s = PO(t, .1, 140, 110, R(30, 50, 220, 120, 'pill', 16) + T(140, 82, 'Paramètres', 'lb c') + T(140, 108, 'W⁽ˡ⁾, b⁽ˡ⁾', 'mono c') + T(140, 134, 'appris', 'sm c acc')) + PO(t, .4, 140, 270, R(30, 200, 220, 150, 'bx', 16) + T(140, 230, 'Hyperparamètres', 'lb c') + T(140, 256, 'α, itérations, L, nˡ', 'mono c') + T(140, 278, 'activations, mini-batch…', 'sm c') + T(140, 312, 'choisis par nous', 'sm c malt'));
        const C = [[450, 90, 'Idée'], [560, 270, 'Code'], [340, 270, 'Expérience']]; C.forEach(([x, y, l], i) => s += PO(t, .8 + i * .2, x, y, `<circle cx="${x}" cy="${y}" r="44" fill="${i === 0 ? '#ffe6a3' : 'var(--soft)'}" stroke="var(--ink)"/>` + T(x, y + 5, l, 'lb c')));
        if (t > 1.6) s += `<path d="M485,120 Q545,170 548,226 M516,282 L384,282 M350,226 Q360,150 412,112" class="lnb flow" fill="none"/>` + runner([[485, 120], [548, 226], [384, 282], [412, 112]], t, 3);
        return s; } },
    { t: 'À retenir : séance 4', tag: 'À retenir', r: ['Sans non-linéarité, un réseau profond = une couche linéaire', 'ReLU dans les cachées ; sigmoïde (2 classes) ou softmax (C)', 'Softmax + entropie croisée : encore dz = ŷ − y', 'Chaque couche : un forward (avec cache) et un backward', 'Toujours vérifier ses gradients avant d’entraîner'] }
  ]
};

export default {
  n: 4, t: 'Activations, rétropropagation et réseaux profonds', lessons: [L1, L2, L3, L4, L5, L6],
  quiz: [
    { id: 's4q1', tag: 'Séance 4 · question 1', q: 'Un réseau de 3 couches sans activation ($g(z) = z$) peut représenter…', o: ['n’importe quelle fonction', 'seulement une fonction affine', 'la fonction XOR'], a: 1, e: 'Une composée de fonctions affines est affine : $W^{[3]}W^{[2]}W^{[1]}x + b\'$.' },
    { id: 's4q2', tag: 'Séance 4 · question 2', q: 'Vérification du gradient : écart relatif $= 2 \\cdot 10^{-2}$. Conclusion ?', o: ['tout est correct', 'bug probable dans la rétropropagation', '$\\epsilon$ est trop petit'], a: 1, e: 'Au-delà de $10^{-3}$, un bug est très probable : comparer composante par composante pour le localiser.' },
    { id: 's4q3', tag: 'Calcul', q: 'Softmax de $z = (0, 0)$ ?', o: ['$(0, 0)$', '$(0.5,\\ 0.5)$', '$(1, 1)$'], a: 1, e: '$e^0 = 1$ pour les deux, divisé par la somme 2 : $(0.5,\\ 0.5)$.' },
    { id: 's4q4', tag: 'Vrai ou faux', q: 'Initialiser tous les poids à zéro fonctionne, car la descente de gradient les différenciera.', o: ['Vrai', 'Faux'], a: 1, e: 'Les neurones d’une couche restent identiques : même calcul, même gradient. Il faut briser la symétrie.' },
    { id: 's4q5', tag: 'Dimensions', q: 'Pour $n = [30, 64, 32]$, quelle est la taille de $W^{[2]}$ ?', o: ['$(64, 32)$', '$(32, 64)$', '$(32, 30)$'], a: 1, e: '$W^{[l]}$ est de taille $(n^{[l]}, n^{[l-1]}) = (32, 64)$.' }
  ]
};
