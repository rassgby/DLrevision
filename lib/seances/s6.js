/* eslint-disable */
// @ts-nocheck
/* Séance 6 : Normaliser et régulariser */
import { K } from '../kit';
const { T, R, L, AR, F, FX, PO, P, at, part, loop, dot, ring, runner, axes, fpts, box, bars, sig, fm, sci, ease, easeIO, p, code, net, table, rng, gauss, polyfit } = K;

/* données de la régression polynomiale (vraie fonction sin 2πx) */
const TRUE = x => Math.sin(2 * Math.PI * x);
const DATA = (() => { const r = rng(42), tr = [], dv = []; for (let i = 0; i < 12; i++) { const x = (i + .2 + .6 * r()) / 12; tr.push([x, TRUE(x) + .25 * gauss(r)]); } for (let i = 0; i < 60; i++) { const x = .02 + .96 * r(); dv.push([x, TRUE(x) + .25 * gauss(r)]); } return { tr, dv }; })();
const fitCache = {};
const fit = (deg, lam = 0) => { const k = deg + '|' + lam; if (fitCache[k]) return fitCache[k]; const f = polyfit(DATA.tr.map(d => d[0]), DATA.tr.map(d => d[1]), deg, lam); const rms = s => Math.sqrt(s.reduce((a, [x, y]) => a + (f(x) - y) ** 2, 0) / s.length); let nw = 0; { const n = deg + 1, xs = Array.from({ length: n }, (_, i) => i / deg); } return fitCache[k] = { f, tr: rms(DATA.tr), dv: rms(DATA.dv) }; };
function polyPlot(t, f, o = {}) {
  const A = axes({ x: 60, y: 40, w: 330, h: 300, xr: [0, 1], yr: [-2, 2], xAxisAt: 0, xt: [[.5, '0.5'], [1, '1']], yt: [[1, '1'], [-1, '−1'], [2, '2']], xl: 'x' });
  let s = `<clipPath id="pp"><rect x="60" y="30" width="350" height="320"/></clipPath>` + A.s + P(fpts(TRUE, 0, 1, A.X, A.Y), 1, '', 'fill="none" stroke="var(--ben)" stroke-width="2.4" stroke-dasharray="7 5"');
  if (f) s += `<g clip-path="url(#pp)">${P(fpts(f, 0, 1, A.X, A.Y, 200, -3, 3), o.q ?? 1, '', 'fill="none" stroke="var(--blue)" stroke-width="3.2"')}</g>`;
  DATA.tr.forEach(([x, y]) => s += dot(A.X(x), A.Y(y), 5, 'var(--ink)'));
  return { A, s };
}

const L1 = {
  title: 'BatchNorm', min: 14, lvl: 'Avancé', lede: 'Normaliser aussi les entrées de chaque couche, puis laisser le réseau choisir l’échelle utile.',
  counters: ['μ', 'σ²'],
  learn: [['L’idée de BatchNorm', 0], ['Le calcul pas à pas', 1], ['Les paramètres γ et β', 2], ['Entraînement et test', 3], ['Ses limites', 4]],
  steps: [
    { t: 'L’idée', tag: 'Concept', b: '<p>Normaliser les entrées accélère l’apprentissage. Pourquoi ne pas normaliser aussi les entrées de <b>chaque couche</b>, c’est-à-dire les $z^{[l]}$ ?</p><p>$a^{[l-1]} \\to z^{[l]} = W^{[l]}a^{[l-1]} \\to$ <b>BN</b> $\\to \\tilde z^{[l]} \\to g(\\tilde z^{[l]}) = a^{[l]}$, avec deux paramètres appris $\\gamma^{[l]}$ et $\\beta^{[l]}$.</p><p>Ce que l’on gagne : un $\\alpha$ plus grand possible, beaucoup moins de sensibilité à l’initialisation, un léger effet régularisant. Et $b^{[l]}$ devient inutile, absorbé par $\\beta^{[l]}$.</p>',
      c: ['', ''],
      v: t => { const B = [[20, 'a⁽ˡ⁻¹⁾', 'bx'], [150, 'z = Wa', 'bx'], [280, 'BN', 'bxb'], [410, 'g(z̃)', 'bx'], [530, 'a⁽ˡ⁾', 'bx']]; let s = '';
        B.forEach(([x, l, c], i) => { s += PO(t, i * .2, x + 45, 170, R(x, 140, 90, 60, c, 12) + T(x + 45, 176, l, 'lb c mono' + (c === 'bxb' ? ' inv' : ''))); if (i < 4) s += F(t, i * .2 + .1, AR(x + 92, 170, B[i + 1][0] - 2, 170)); });
        s += F(t, 1, `<path d="M325,120 L325,96" class="ln" stroke-dasharray="4 4"/>` + R(255, 56, 140, 40, 'pill', 20) + T(325, 82, 'γ, β appris', 'c mono'));
        if (t > 1.2) s += runner([[110, 170], [530, 170]], t, 2.4);
        s += F(t, 1.6, T(325, 236, 'z̃', 'lb c acc'));
        ['α plus grand possible', 'moins sensible à l’initialisation', 'léger effet régularisant'].forEach((l, i) => s += FX(t, 1.8 + i * .3, `<circle cx="140" cy="${276 + i * 32}" r="9" fill="var(--ben)"/><path d="M135,${276 + i * 32}l3.5,3.5l6,-7" class="tick"/>` + T(158, 281 + i * 32, l, '')));
        s += F(t, 2.8, T(600, 318, 'b devient inutile :', 'sm e') + T(600, 338, 'absorbé par β', 'sm e'));
        return s; } },
    { t: 'Pas à pas', tag: 'Calcul', dur: 10, b: '<p>Un neurone, un mini-batch de 4 exemples : $z = (2, 4, 6, 8)$.</p><p>1. Moyenne : $\\mu = 5$. 2. Variance : $\\sigma^2 = 5$.<br>3. Normaliser : $\\hat z = \\dfrac{z - \\mu}{\\sqrt{\\sigma^2 + \\epsilon}} = (-1.34,\\ -0.45,\\ 0.45,\\ 1.34)$.<br>4. Mise à l’échelle apprise : $\\tilde z = \\gamma \\hat z + \\beta$, ici $\\gamma = 2$, $\\beta = 1$ : $(-1.68,\\ 0.11,\\ 1.89,\\ 3.68)$.</p>',
      cv: t => [t > 1 ? '5' : '—', t > 2 ? '5' : '—'],
      v: t => { const z = [2, 4, 6, 8], m = 5, sd = Math.sqrt(5), zh = z.map(v => (v - m) / sd), zt = zh.map(v => 2 * v + 1);
        const ph = Math.min(3, Math.floor(Math.max(0, t - .5) / 2)), u = ease(p((t - .5) % 2, 0, 1.2)); const X = v => 320 + v * 42;
        const cur = z.map((v, i) => { const st = [v, v - m, zh[i], zt[i]]; return ph >= 3 ? st[3] : st[ph] + (st[ph + 1] - st[ph]) * u; });
        let s = L(40, 250, 600, 250, 'ln'); [-6, -4, -2, 0, 2, 4, 6].forEach(v => s += L(X(v), 246, X(v), 254, 'ln') + T(X(v), 272, String(v).replace('-', '−'), 'sm c'));
        s += `<line x1="${X(0)}" x2="${X(0)}" y1="200" y2="250" class="dash"/>`;
        cur.forEach((v, i) => s += dot(X(v), 236, 8, ['var(--blue)', '#5b84ff', '#94acf0', '#c9d6fb'][i]) + T(X(v), i % 2 ? 196 : 216, fm(v, 2), 'mono c el'));
        const lab = ['z', 'z − μ', 'ẑ = (z − μ)/σ', 'z̃ = γẑ + β'];
        lab.forEach((l, i) => s += `<g opacity="${i <= ph ? 1 : .3}">${R(30 + i * 150, 40, 140, 60, i === ph ? 'bxb' : 'bx', 12)}${T(100 + i * 150, 76, l, 'lb c' + (i === ph ? ' inv' : ''))}</g>`);
        s += F(t, 1, T(320, 330, 'μ = 5    σ² = 5    γ = 2    β = 1', 'lb c mono'));
        return s; } },
    { t: 'γ et β', tag: 'Concept', b: '<p>$\\gamma$ et $\\beta$ sont appris exactement comme $W$ : le réseau choisit lui-même la moyenne et l’échelle utiles à chaque neurone.</p><p>Il peut même <b>annuler</b> BatchNorm : avec $\\gamma = \\sqrt{\\sigma^2 + \\epsilon}$ et $\\beta = \\mu$, on retrouve $\\tilde z = z$. BatchNorm ne retire donc aucune liberté au réseau.</p>',
      cv: t => { const u = .5 + .5 * Math.sin(t * .9); return [fm(1 + 4 * u, 2), fm(.5 + 1.74 * u, 2)]; },
      v: t => { const u = .5 + .5 * Math.sin(t * .9), g = .5 + (Math.sqrt(5) - .5) * u, b = 1 + 4 * u; const A = axes({ x: 70, y: 50, w: 500, h: 250, xr: [-4, 10], yr: [0, .6], yAxisAt: 0, xl: 'z̃' });
        const pdf = x => Math.exp(-(((x - b) / g) ** 2) / 2) / (g * 2.5066);
        let s = A.s + `<path d="${K.d(fpts(pdf, -4, 10, A.X, A.Y, 160))}" fill="none" stroke="var(--blue)" stroke-width="3"/>` + `<line x1="${A.X(b)}" x2="${A.X(b)}" y1="${A.Y(0)}" y2="${A.Y(pdf(b))}" class="dash"/>` + T(A.X(b), A.Y(0) + 34, 'β = ' + fm(b, 2), 'mono c acc');
        s += T(560, 70, 'γ = ' + fm(g, 2), 'lb e mono') + T(560, 92, 'largeur ∝ γ', 'sm e');
        s += F(t, .5, R(150, 352, 340, 40, 'pill', 20) + T(320, 377, 'γ = √(σ² + ε), β = μ : BN s’annule', 'c mono el'));
        return s; } },
    { t: 'Entraînement et test', tag: 'Concept', dur: 9, b: '<p>À l’<b>entraînement</b>, $\\mu$ et $\\sigma^2$ sont calculés sur chaque mini-batch. En parallèle, on tient des moyennes mobiles exponentielles :</p><p>$\\mu_{\\text{mob}} \\leftarrow 0.9\\, \\mu_{\\text{mob}} + 0.1\\, \\mu$</p><p>Au <b>test</b>, il n’y a pas de mini-batch (souvent un seul exemple) : on utilise $\\mu_{\\text{mob}}$ et $\\sigma^2_{\\text{mob}}$, figés. En PyTorch, <code>model.train()</code> et <code>model.eval()</code> basculent entre les deux.</p>',
      cv: t => { const k = Math.min(40, Math.floor(t * 6)); return ['mob. ' + fm(MU.mob[k], 2), 'batch ' + fm(MU.b[k], 2)]; },
      v: t => { const k = Math.min(40, Math.floor(t * 6)); const A = axes({ x: 70, y: 50, w: 460, h: 240, xr: [0, 40], yr: [0, 7], xt: [[10, '10'], [20, '20'], [30, '30'], [40, '40']], yt: [[5, '5']], xl: 'mini-batch', yl: 'μ' });
        let s = A.s + `<line x1="${A.X(0)}" x2="${A.X(40)}" y1="${A.Y(5)}" y2="${A.Y(5)}" class="dash"/>`; MU.b.slice(0, k + 1).forEach((v, i) => s += `<circle cx="${A.X(i)}" cy="${A.Y(v)}" r="3.4" fill="var(--mute)"/>`); s += `<path d="${K.d(MU.mob.slice(0, k + 1).map((v, i) => [A.X(i), A.Y(v)]))}" fill="none" stroke="var(--blue)" stroke-width="3"/>`;
        s += T(540, 70, 'μ de chaque mini-batch', 'sm e') + T(540, 92, 'moyenne mobile', 'lb e acc');
        if (k >= 40) s += PO(t, 6.8, 320, 350, R(170, 328, 300, 44, 'bxb', 22) + T(320, 355, 'test : μ_mob figé = ' + fm(MU.mob[40], 2), 'c inv mono el'));
        return s; } },
    { t: 'Ses limites', tag: 'Limites', b: '<p>• Petits mini-batchs : statistiques <b>bruitées</b>.<br>• Comportement <b>différent</b> à l’entraînement et au test.<br>• Mal adaptée aux séquences (RNN, Transformers) : on préfère <b>LayerNorm</b>.</p><p>BatchNorm a été proposée par Ioffe et Szegedy (2015) pour réduire le « décalage de covariance interne » ; son efficacité s’explique aujourd’hui surtout par un coût plus <b>lisse</b> (Santurkar et al., 2018).</p>',
      c: ['', ''],
      v: t => code(60, 50, 520, ['couche = nn.Sequential(', '    nn.Linear(30, 64, bias=False),', '    nn.BatchNorm1d(64),', '    nn.ReLU())', '', 'model.train()   # stats du mini-batch', 'model.eval()    # moyennes mobiles'], [2, 5, 6][Math.floor(loop(t, 4.5) * 3)], { lh: 26 }) + F(t, .6, T(80, 300, 'bias=False : β de BatchNorm joue ce rôle', 'sm')) }
  ]
};
const MU = (() => { const r = rng(3), b = [], mob = []; let m = 0; for (let i = 0; i <= 40; i++) { const v = 5 + .9 * gauss(r); b.push(v); m = .9 * m + .1 * v; mob.push(i < 1 ? v * .1 : m); } return { b, mob }; })();

const L2 = {
  title: 'LayerNorm', min: 8, lvl: 'Avancé', lede: 'Normaliser chaque exemple sur ses neurones, plutôt que chaque neurone sur le mini-batch.',
  counters: ['normalise', ''],
  learn: [['Une ligne ou une colonne', 0], ['Lequel choisir', 1]],
  steps: [
    { t: 'Ligne ou colonne', tag: 'Concept', dur: 8, b: '<p>Rangeons les $z$ d’une couche dans un tableau : une <b>ligne</b> par neurone, une <b>colonne</b> par exemple du mini-batch.</p><p><b>BatchNorm</b> normalise une <b>ligne</b> : un neurone, sur tous les exemples du mini-batch.</p><p><b>LayerNorm</b> normalise une <b>colonne</b> : un exemple, sur tous ses neurones. Il ne dépend donc pas des autres exemples.</p>',
      cv: t => [loop(t, 4) < .5 ? 'une ligne (BatchNorm)' : 'une colonne (LayerNorm)', ''],
      v: t => { const bn = loop(t, 4) < .5, k = Math.floor(loop(t, 2) * 4); let s = T(320, 40, 'exemples du mini-batch →', 'sm c') + `<text transform="translate(60,200) rotate(-90)" class="sm c">← neurones</text>`;
        for (let i = 0; i < 4; i++) for (let j = 0; j < 6; j++) { const on = bn ? i === (k % 4) : j === (k + 1) % 6; s += `<rect x="${110 + j * 72}" y="${70 + i * 62}" width="64" height="54" rx="8" fill="${on ? (bn ? '#ffe6a3' : 'var(--soft)') : 'var(--paper)'}" stroke="${on ? (bn ? '#b7791f' : 'var(--blue)') : 'var(--line)'}" stroke-width="${on ? 2 : 1}"/>` + T(142 + j * 72, 102 + i * 62, `z${'₁₂₃₄'[i]}⁽${'¹²³⁴⁵⁶'[j]}⁾`, 'c mono el'); }
        s += T(320, 340, bn ? 'BatchNorm : une ligne' : 'LayerNorm : une colonne', 'big c' + (bn ? '' : ' acc'));
        return s; } },
    { t: 'Lequel choisir', tag: 'Comparaison', b: '<p>BatchNorm dépend du mini-batch et se comporte différemment à l’entraînement et au test ; il est impossible avec un mini-batch de taille 1.</p><p>LayerNorm est identique à l’entraînement et au test, et fonctionne même avec un seul exemple.</p><p>Usage typique : <b>BatchNorm pour les CNN</b> (vision), <b>LayerNorm pour les Transformers</b> et les grands modèles de langage.</p>',
      c: ['', ''],
      v: t => table(80, [{ x: 40 }, { x: 410, a: 'c' }, { x: 560, a: 'c' }], [['', 'BatchNorm', 'LayerNorm'], ['dépend du mini-batch', 'oui', 'non'], ['identique train / test', 'non', 'oui'], ['mini-batch de taille 1', 'impossible', 'possible'], ['usage typique', 'CNN (vision)', 'Transformers, LLM']], t, .1, { rh: 58, head: true, hl: (i, j) => i > 0 && j === 2 ? 'lb acc' : i > 0 && j === 1 ? 'lb' : '' }) }
  ]
};

const L3 = {
  title: 'Train, dev, test', min: 8, lvl: 'Débutant', lede: 'Trois ensembles, trois rôles, et deux règles pour les découper.',
  counters: ['m', 'découpage'],
  learn: [['Le rôle de chaque ensemble', 0], ['Les deux règles', 1]],
  steps: [
    { t: 'Trois ensembles', tag: 'Concept', dur: 8, b: '<p><b>Train</b> : apprendre les paramètres $W, b$.</p><p><b>Dev</b> (validation) : comparer des modèles, choisir les hyperparamètres.</p><p><b>Test</b> : estimer la performance finale, sans biais. Ne jamais régler quoi que ce soit dessus.</p><p>Avec $m = 10\\,000$ : 60 / 20 / 20 %. Avec $m = 10^6$ : 98 / 1 / 1 %.</p>',
      cv: t => loop(t, 6) < .5 ? ['10 000', '60 / 20 / 20'] : ['1 000 000', '98 / 1 / 1'],
      v: t => { const u = ease(p(loop(t, 6) < .5 ? 0 : loop(t, 6) * 6 - 3, 0, 1)), tr = 60 + 38 * u, dv = 20 - 19 * u; const W = 560, X = 40;
        let s = T(X, 70, loop(t, 6) < .5 ? 'm = 10 000' : 'm = 1 000 000', 'big') + `<rect x="${X}" y="100" width="${W * tr / 100}" height="70" rx="10" fill="var(--blue)"/><rect x="${X + W * tr / 100 + 3}" y="100" width="${W * dv / 100 - 3}" height="70" rx="6" fill="#b7791f"/><rect x="${X + W * (tr + dv) / 100 + 3}" y="100" width="${W * dv / 100 - 3}" height="70" rx="6" fill="var(--ben)"/>`;
        s += T(X + W * tr / 200, 142, 'train ' + Math.round(tr) + ' %', 'lb c inv');
        [['Train', 'apprendre W, b', 'var(--blue)'], ['Dev', 'comparer, choisir les hyperparamètres', '#b7791f'], ['Test', 'estimation finale, sans biais', 'var(--ben)']].forEach(([a, b, c], i) => s += FX(t, .4 + i * .3, `<rect x="40" y="${214 + i * 52}" width="16" height="16" rx="4" fill="${c}"/>` + T(66, 228 + i * 52, a, 'lb') + T(140, 228 + i * 52, b, '')));
        return s; } },
    { t: 'Deux règles', tag: 'Règles', b: '<p>1. Le dev et le test viennent de la <b>même distribution</b> : celle des données que l’on vise vraiment.</p><p>2. Avec $10^6$ exemples, <b>10 000 suffisent</b> pour le dev et pour le test. Inutile de leur réserver 20 % chacun.</p>',
      c: ['', ''],
      v: t => { let s = PO(t, .1, 165, 170, R(40, 80, 250, 180, 'bx', 16) + T(165, 114, 'même distribution', 'lb c') + `<circle cx="125" cy="180" r="40" fill="#b7791f" opacity=".8"/><circle cx="205" cy="180" r="40" fill="var(--ben)" opacity=".8"/>` + T(125, 186, 'dev', 'lb c inv') + T(205, 186, 'test', 'lb c inv') + T(165, 244, 'la cible visée', 'sm c'));
        s += PO(t, .5, 475, 170, R(350, 80, 250, 180, 'bx', 16) + T(475, 114, 'm = 10⁶', 'lb c') + T(475, 166, '10 000', 'big c acc') + T(475, 196, 'suffisent pour dev et test', 'sm c'));
        return s; } }
  ]
};

const L4 = {
  title: 'Biais et variance', min: 16, lvl: 'Intermédiaire', lede: 'Sous-apprentissage, surapprentissage, et la recette pour savoir quoi faire.',
  counters: ['degré', 'erreur train · dev'],
  learn: [['Sous et surapprentissage', 0], ['Le compromis classique', 1], ['Diagnostiquer avec deux nombres', 2], ['La recette de base', 3]],
  steps: [
    { t: 'Trop simple, trop complexe', tag: 'Expérience', dur: 9, b: '<p>Douze points d’entraînement (noirs), une vraie fonction (pointillé vert), et trois polynômes ajustés en direct.</p><p>• <b>Degré 1</b> : trop simple, mauvais partout : <b>sous-apprentissage</b> (biais élevé).<br>• <b>Degré 3</b> : bon compromis.<br>• <b>Degré 9</b> : passe presque par chaque point, bruit compris : excellent sur le train, mauvais sur de nouvelles données. C’est le <b>surapprentissage</b> (variance élevée).</p>',
      cv: t => { const d = [1, 3, 9][Math.floor(loop(t, 9) * 3)], f = fit(d); return [String(d), fm(f.tr, 2) + ' · ' + fm(f.dv, 2)]; },
      v: t => { const d = [1, 3, 9][Math.floor(loop(t, 9) * 3)], f = fit(d); const { s } = polyPlot(t, f.f, { q: ease(p(loop(t, 3) * 3, 0, 1)) }); let o = s;
        o += table(80, [{ x: 420 }, { x: 520, a: 'e' }, { x: 610, a: 'e' }], [['erreur RMS', 'train', 'dev'], ...[1, 3, 9].map(k => ['degré ' + k, fm(fit(k).tr, 2), fm(fit(k).dv, 2)])], 9, 0, { rh: 34, head: true, x0: 410, x1: 620, hl: (i, j) => i > 0 && [1, 3, 9][i - 1] === d ? 'lb acc' : '' });
        o += T(515, 240, ['sous-apprentissage', 'bon compromis', 'surapprentissage'][[1, 3, 9].indexOf(d)], 'lb c ' + (d === 3 ? 'bent' : 'malt')) + T(515, 300, '— vraie fonction', 'sm c bent');
        return o; } },
    { t: 'Le compromis', tag: 'Concept', b: '<p>Quand la complexité augmente, le <b>biais</b> baisse (le modèle peut tout représenter) mais la <b>variance</b> monte (il colle au bruit). L’erreur totale passe par un minimum.</p><p>• Sous-apprentissage : erreur élevée sur le train et le test : <b>augmenter la capacité</b>.<br>• Surapprentissage : erreur faible sur le train, élevée sur le test : <b>régulariser</b>.</p>',
      c: ['', ''],
      v: t => { const A = axes({ x: 70, y: 50, w: 500, h: 270, xr: [0, 10], yr: [0, 10], xl: 'complexité', xlUp: true, yl: 'erreur' }); const b2 = x => 8 * Math.exp(-x / 2.2) + .3, va = x => .25 * Math.exp(x / 3), tot = x => b2(x) + va(x) + .4;
        let s = A.s + P(fpts(b2, 0, 10, A.X, A.Y), ease(p(t, .2, 1.2)), 'lnb', 'stroke-width="3"') + P(fpts(va, 0, 10, A.X, A.Y, 100, 0, 10), ease(p(t, .5, 1.2)), '', 'fill="none" stroke="var(--mal)" stroke-width="3"') + P(fpts(tot, 0, 10, A.X, A.Y, 100, 0, 10), ease(p(t, .8, 1.2)), '', 'fill="none" stroke="var(--ink)" stroke-width="3.4"');
        let xm = 0, vm = 1e9; for (let x = 0; x <= 10; x += .01) if (tot(x) < vm) { vm = tot(x); xm = x; }
        s += F(t, 1.6, `<line x1="${A.X(xm)}" x2="${A.X(xm)}" y1="${A.Y(0)}" y2="${A.Y(vm)}" class="dash"/>` + dot(A.X(xm), A.Y(vm), 7, 'var(--ben)') + T(A.X(xm), A.Y(vm) - 14, 'optimum', 'lb c bent') + T(A.X(1.5), A.Y(8.4), 'biais²', 'lb acc') + T(A.X(7.3), A.Y(1.3), 'variance', 'lb malt') + T(A.X(5.2), A.Y(2.6), 'erreur totale', 'lb'));
        s += F(t, 2, T(A.X(1.6), A.Y(0) + 34, '← sous-apprentissage', 'sm c') + T(A.X(8.4), A.Y(0) + 34, 'surapprentissage →', 'sm c'));
        return s; } },
    { t: 'Diagnostiquer', tag: 'Méthode', b: '<p>On compare l’erreur d’entraînement à l’erreur optimale (ici ≈ 0 %), puis l’erreur dev à l’erreur d’entraînement.</p><p>A : train 1 %, dev 11 % : <b>variance</b>. B : 15 %, 16 % : <b>biais</b>. C : 15 %, 30 % : <b>les deux</b>. D : 0.5 %, 1 % : <b>bon</b>.</p><p>Attention : ce diagnostic suppose une erreur optimale ≈ 0. Si même un expert se trompe à 15 %, le modèle B est excellent : on y reviendra avec la performance humaine.</p>',
      c: ['', ''],
      v: t => { const M = [['A', 1, 11, 'variance', 'var(--mal)'], ['B', 15, 16, 'biais', 'var(--blue)'], ['C', 15, 30, 'les deux', '#b7791f'], ['D', .5, 1, 'bon', 'var(--ben)']]; let s = '';
        M.forEach(([n, a, b, d, c], i) => { const x = 40 + i * 150, H = v => v * 7 * ease(p(t, .2 + i * .3, .8)); s += T(x + 60, 50, 'Modèle ' + n, 'lb c') + `<rect x="${x + 18}" y="${290 - H(a)}" width="38" height="${H(a)}" rx="5" fill="#94acf0"/><rect x="${x + 64}" y="${290 - H(b)}" width="38" height="${H(b)}" rx="5" fill="var(--blue)"/>` + F(t, .6 + i * .3, T(x + 37, 282 - H(a), a + ' %', 'sm c') + T(x + 83, 282 - H(b), b + ' %', 'sm c')) + T(x + 37, 310, 'train', 'sm c') + T(x + 83, 310, 'dev', 'sm c') + PO(t, 1.4 + i * .3, x + 60, 350, R(x + 10, 332, 100, 34, 'bx', 17) + T(x + 60, 354, d, 'lb c', `style="fill:${c}"`)); });
        return s + L(30, 290, 610, 290, 'ln'); } },
    { t: 'La recette', tag: 'Méthode', dur: 9, b: '<p>1. <b>Biais élevé</b> (erreur train) ? Réseau plus grand, entraîner plus longtemps, meilleur optimiseur, autre architecture. Recommencer.</p><p>2. <b>Variance élevée</b> (erreur dev) ? Plus de données, régularisation (L2, dropout, augmentation), autre architecture. Recommencer.</p><p>3. Sinon : terminé.</p><p>Le grand changement du deep learning : avec un réseau plus grand (bien régularisé) et plus de données, on réduit l’un <b>sans dégrader l’autre</b>. Le compromis est moins strict qu’autrefois.</p>',
      c: ['', ''],
      v: t => { let s = PO(t, .1, 140, 90, R(40, 60, 200, 60, 'bxb', 30) + T(140, 86, 'Biais élevé ?', 'lb c inv') + T(140, 106, '(erreur train)', 'sm c inv')) + PO(t, .5, 140, 220, R(40, 190, 200, 60, 'bxb', 30) + T(140, 216, 'Variance élevée ?', 'lb c inv') + T(140, 236, '(erreur dev)', 'sm c inv')) + PO(t, .9, 140, 335, R(70, 310, 140, 50, 'pill', 25) + T(140, 341, 'Terminé', 'lb c'));
        s += F(t, .3, AR(244, 90, 300, 90, 'ln') + T(272, 82, 'oui', 'sm c') + R(304, 54, 310, 72, 'bx', 12) + T(316, 80, 'réseau plus grand, entraîner plus', '') + T(316, 102, 'longtemps, meilleur optimiseur…', ''));
        s += F(t, .7, AR(244, 220, 300, 220, 'ln') + T(272, 212, 'oui', 'sm c') + R(304, 184, 310, 72, 'bx', 12) + T(316, 210, 'plus de données, régularisation', '') + T(316, 232, '(L2, dropout, augmentation)…', ''));
        s += F(t, .4, AR(140, 124, 140, 186, 'ln') + T(150, 160, 'non', 'sm')) + F(t, .8, AR(140, 254, 140, 306, 'ln') + T(150, 284, 'non', 'sm'));
        s += F(t, 1.2, `<path d="M460,128 C460,160 300,150 244,110" fill="none" stroke="var(--blue)" stroke-width="1.6" stroke-dasharray="4 4" marker-end="url(#arb)"/><path d="M460,258 C460,290 300,280 244,240" fill="none" stroke="var(--blue)" stroke-width="1.6" stroke-dasharray="4 4" marker-end="url(#arb)"/>`);
        if (t > 1.4) s += runner([[140, 90], [300, 90], [460, 90], [460, 140], [244, 110], [140, 120], [140, 220], [300, 220], [460, 220], [460, 270], [244, 240], [140, 250], [140, 335]], t, 6);
        return s; } },
    { t: 'À vous !', tag: 'À vous', q: 's6q1', b: '<p>Erreur train 12 %, erreur dev 13 %, erreur optimale ≈ 0.</p>', c: ['', '12 % · 13 %'],
      v: t => { let s = ''; [['train', 12], ['dev', 13]].forEach(([l, v], i) => { const h = v * 14 * ease(p(t, .2 + i * .3, .8)); s += `<rect x="${220 + i * 120}" y="${300 - h}" width="80" height="${h}" rx="6" fill="${i ? 'var(--blue)' : '#94acf0'}"/>` + T(260 + i * 120, 324, l, 'c') + F(t, .6, T(260 + i * 120, 290 - h, v + ' %', 'lb c')); }); return s + L(180, 300, 460, 300, 'ln') + F(t, 1, T(320, 370, 'priorité ?', 'lb c malt')); } }
  ]
};

const L5 = {
  title: 'L2 et dropout', min: 16, lvl: 'Intermédiaire', lede: 'Deux façons de réduire la variance : pénaliser les grands poids, ou éteindre des neurones au hasard.',
  counters: ['λ', '‖w‖'],
  learn: [['La pénalité L2', 0], ['Pourquoi elle réduit la variance', 1], ['L2 en action', 2], ['Le dropout', 3], ['Le dropout inversé', 4]],
  steps: [
    { t: 'Pénaliser les grands poids', tag: 'Concept', b: '<p>Nouveau coût :</p><p>$J_{\\text{reg}} = J + \\dfrac{\\lambda}{2m} \\sum_{l=1}^{L} \\|W^{[l]}\\|_F^2, \\qquad \\|W\\|_F^2 = \\sum_{i,j} w_{ij}^2$</p><p>$\\lambda$ est un hyperparamètre ; $b$ n’est pas régularisé. Nouveau gradient : $dW^{[l]} = (\\text{rétroprop.}) + \\frac{\\lambda}{m} W^{[l]}$, donc</p><p>$W^{[l]} := \\Big(1 - \\dfrac{\\alpha\\lambda}{m}\\Big) W^{[l]} - \\alpha\\,(\\text{rétroprop.})$</p><p>Un facteur inférieur à 1 à chaque pas : c’est le <b>weight decay</b>.</p>',
      cv: t => ['λ > 0', 'facteur ' + fm(.97 ** Math.min(60, Math.floor(t * 10)), 2)],
      v: t => { const r = rng(2), W = Array.from({ length: 30 }, () => gauss(r) * 1.4), f = .97 ** Math.min(60, Math.floor(t * 10)); let s = T(320, 50, 'chaque pas multiplie W par (1 − αλ/m) < 1', 'lb c');
        W.forEach((w, i) => { const v = w * f, x = 50 + i * 18.5; s += `<rect x="${x}" y="${Math.min(200, 200 - v * 40)}" width="13" height="${Math.abs(v * 40).toFixed(1)}" rx="3" fill="${v > 0 ? 'var(--blue)' : 'var(--mal)'}"/>`; });
        s += L(40, 200, 600, 200, 'ln') + T(600, 330, 'weight decay', 'big e acc') + T(600, 356, 'les poids fondent vers 0 sans s’annuler', 'sm e'); return s; } },
    { t: 'Pourquoi ça marche', tag: 'Intuition', b: '<p>$\\lambda$ grand ⇒ $W$ petits ⇒ $z$ proches de 0 ⇒ tanh travaille dans sa zone <b>presque linéaire</b>.</p><p>Chaque couche devient presque linéaire, donc la fonction globale est plus simple : moins de place pour coller au bruit.</p>',
      cv: t => { const l = .5 + .5 * Math.sin(t * .7); return ['grand' + (l > .5 ? '' : ' → petit'), '']; },
      v: t => { const A = axes({ x: 70, y: 50, w: 500, h: 260, xr: [-4, 4], yr: [-1.2, 1.2], xAxisAt: 0, yAxisAt: 0, xl: 'z', yl: 'tanh(z)' }); const w = 1.2 + 2.6 * (.5 + .5 * Math.sin(t * .7));
        return `<rect x="${A.X(-w / 2)}" y="${A.Y(1.2)}" width="${A.X(w / 2) - A.X(-w / 2)}" height="${A.Y(-1.2) - A.Y(1.2)}" fill="#fff1c6"/>` + T(A.X(0), A.Y(-1.12), 'zone utilisée', 'sm c') + A.s + P(fpts(Math.tanh, -4, 4, A.X, A.Y), 1, 'lnb', 'stroke-width="3"') + P(fpts(z => z, -1, 1, A.X, A.Y), 1, '', 'fill="none" stroke="var(--mal)" stroke-dasharray="5 4" stroke-width="2"') + T(A.X(3), A.Y(-.6), w < 2 ? 'λ grand : z petits, quasi linéaire' : 'λ petit : z grands, non linéaire', 'lb c' + (w < 2 ? ' acc' : '')); } },
    { t: 'L2 en action', tag: 'Expérience', dur: 9, b: '<p>Même polynôme de degré 9, régularisé avec trois valeurs de $\\lambda$, ajusté en direct :</p><p>• $\\lambda = 0$ : surapprentissage, coefficients énormes.<br>• $\\lambda$ petit : la courbe s’assagit et suit la vraie fonction.<br>• $\\lambda$ trop grand : poids écrasés, on retombe dans le <b>sous-apprentissage</b>.</p><p>$\\lambda$ se choisit sur le dev.</p>',
      cv: t => { const l = [0, 1e-4, 1][Math.floor(loop(t, 9) * 3)], f = fit(9, l); return [({ 0: '0', 1e-4: '10⁻⁴', 1: '1' })[l], fm(f.tr, 2) + ' · ' + fm(f.dv, 2)]; },
      v: t => { const lams = [0, 1e-4, 1], l = lams[Math.floor(loop(t, 9) * 3)], f = fit(9, l); const { s } = polyPlot(t, f.f, { q: ease(p(loop(t, 3) * 3, 0, 1)) }); let o = s;
        o += table(80, [{ x: 420 }, { x: 520, a: 'e' }, { x: 610, a: 'e' }], [['degré 9', 'train', 'dev'], ...lams.map(k => ['λ = ' + ({ 0: '0', 1e-4: '10⁻⁴', 1: '1' })[k], fm(fit(9, k).tr, 2), fm(fit(9, k).dv, 2)])], 9, 0, { rh: 34, head: true, x0: 410, x1: 620, hl: (i, j) => i > 0 && lams[i - 1] === l ? 'lb acc' : '' });
        o += T(515, 240, ['surapprentissage', 'bon compromis', 'sous-apprentissage'][lams.indexOf(l)], 'lb c ' + (l === 1e-4 ? 'bent' : 'malt'));
        return o; } },
    { t: 'Le dropout', tag: 'Concept', dur: 8, b: '<p>À chaque itération d’entraînement, on <b>éteint au hasard</b> une partie des neurones (ici 40 %). Le réseau ne peut plus compter sur un neurone en particulier : il répartit l’information.</p><p>Au <b>test</b>, plus de dropout : tous les neurones sont actifs.</p>',
      cv: t => [loop(t, 8) > .75 ? 'test' : 'itération ' + (1 + Math.floor(t / 2)), 'p = 0.6'],
      v: t => { const test = loop(t, 8) > .75, r = rng(7 + Math.floor(t / 2) * 13); const off = {}; for (let l = 1; l <= 2; l++) for (let i = 0; i < 5; i++) off[l + '-' + i] = !test && r() < .4;
        const N = net({ sizes: [3, 5, 5, 1], x0: 110, x1: 530, cy: 190, gap: 52, r: 17, fwd: loop(t, 2), mask: (l, i) => !!off[l + '-' + i] });
        return N.s + T(320, 40, test ? 'test : tous actifs' : 'entraînement : ~40 % éteints', 'lb c' + (test ? ' acc' : ' malt')); } },
    { t: 'Le dropout inversé', tag: 'Code', b: '<p>Avec <code>p = 0.6</code> (probabilité de garder un neurone) :</p><p>On tire un masque, on éteint, puis on <b>divise par $p$</b>. Ainsi l’espérance ne change pas : $\\mathbb{E}[a \\cdot d / p] = a$.</p><p>Au test, il n’y a <b>rien à corriger</b> : tous les neurones actifs, sans facteur.</p>',
      c: ['', 'p = 0.6'],
      v: t => code(60, 50, 520, ['p = 0.6                                # keep_prob', 'd = np.random.rand(*a.shape) < p       # masque', 'a = a * d                              # ~40 % éteints', 'a = a / p                              # même espérance'], Math.floor(loop(t, 5) * 4), { lh: 28 }) + F(t, .8, T(320, 260, 'E[a · d / p] = a · p / p = a', 'big c mono')) + F(t, 1.4, T(320, 310, 'au test : rien à faire', 'lb c acc')) },
    { t: 'À vous !', tag: 'À vous', q: 's6q2', b: '<p>Vous avez entraîné avec un dropout inversé, $p = 0.8$.</p>', c: ['', 'p = 0.8'],
      v: t => net({ sizes: [3, 5, 5, 1], x0: 110, x1: 530, cy: 190, gap: 52, r: 17, fwd: loop(t, 2) }).s + F(t, .3, T(320, 40, 'au test, que faire ?', 'lb c malt')) }
  ]
};

/* la lettre R et ses transformations */
const RL = (x, y, s, tf = '', o = {}) => `<g transform="translate(${x} ${y}) ${tf}"><rect x="${-s / 2}" y="${-s / 2}" width="${s}" height="${s}" rx="8" fill="${o.bg || 'var(--paper)'}" stroke="var(--line)"/><text x="0" y="${s * .2}" text-anchor="middle" style="font:700 ${s * .6}px 'Space Grotesk';fill:${o.c || 'var(--ink)'}">R</text></g>`;
const L6 = {
  title: 'Augmentation et arrêt précoce', min: 12, lvl: 'Intermédiaire', lede: 'Fabriquer des exemples gratuitement, et savoir quand s’arrêter.',
  counters: ['', ''],
  learn: [['L’augmentation de données', 0], ['Garder l’étiquette juste', 1], ['L’arrêt précoce', 2], ['Son défaut', 3]],
  steps: [
    { t: 'Plus d’exemples, gratuitement', tag: 'Concept', dur: 8, b: '<p>On crée de nouveaux exemples d’entraînement par des transformations <b>qui ne changent pas l’étiquette</b> : miroir, rotation, recadrage, bruit, luminosité.</p><p>C’est beaucoup moins cher que de collecter de nouvelles données.</p><p>Pour l’audio (reconnaissance vocale) : bruit de fond, changement de vitesse ou de hauteur, réverbération, masquage de bandes temps et fréquence (SpecAugment).</p>',
      c: ['', ''],
      v: t => { const tf = [['original', ''], ['miroir', 'scale(-1 1)'], ['rotation', 'rotate(12)'], ['recadrage', 'scale(1.35)'], ['bruit', ''], ['luminosité', '']]; let s = '';
        tf.forEach(([l, f], i) => { const x = 110 + (i % 3) * 210, y = 120 + Math.floor(i / 3) * 160; let g = RL(x, y, 110, f, { bg: i === 5 ? '#fff6d6' : 'var(--paper)', c: i === 5 ? '#8a8172' : 'var(--ink)' }); if (i === 3) g = `<clipPath id="cr"><rect x="${x - 55}" y="${y - 55}" width="110" height="110" rx="8"/></clipPath><g clip-path="url(#cr)">${g}</g>`; if (i === 4) { const r = rng(5); for (let k = 0; k < 120; k++) g += `<circle cx="${x - 50 + r() * 100}" cy="${y - 50 + r() * 100}" r="1.4" fill="var(--ink)" opacity=".5"/>`; } s += PO(t, i * .25, x, y, g + T(x, y + 76, l, 'lb c')); });
        return s; } },
    { t: 'Garder l’étiquette juste', tag: 'Piège', b: '<p>Une transformation doit rester <b>réaliste</b> et <b>préserver la classe</b> :</p><p>• un « 6 » retourné devient un « 9 » ;<br>• on ne retourne pas du texte.</p><p>Et on n’augmente que le <b>train</b> : le dev et le test restent des données réelles.</p>',
      c: ['', ''],
      v: t => { const q = ease(p(loop(t, 4) * 4, .5, 1.2)); return `<g transform="translate(200 170) rotate(${180 * q})"><text x="0" y="40" text-anchor="middle" style="font:700 120px 'Space Grotesk';fill:var(--ink)">6</text></g>` + T(200, 300, q > .5 ? 'c’est devenu un 9 !' : 'un 6', 'lb c' + (q > .5 ? ' malt' : '')) + F(t, .6, R(360, 110, 240, 140, 'bx', 14) + T(480, 150, 'on augmente', 'c') + T(480, 182, 'le train seulement', 'lb c acc') + T(480, 216, 'dev et test : réels', 'sm c')); } },
    { t: 'L’arrêt précoce', tag: 'Concept', dur: 9, b: '<p>Pendant l’entraînement, l’erreur train baisse toujours. L’erreur dev, elle, baisse puis <b>remonte</b> quand le modèle commence à surapprendre.</p><p><b>Arrêt précoce</b> (early stopping) : garder les paramètres de l’époque où l’erreur dev est minimale, ici vers l’époque 120.</p>',
      cv: t => ['époque ' + Math.round(10 ** (1 + 2 * Math.min(1, Math.max(0, t - .3) / 4))), ''],
      v: t => { const A = axes({ x: 70, y: 50, w: 500, h: 260, xr: [1, 3], yr: [0, .32], xt: [[1, '10'], [2, '100'], [3, '1000']], yt: [[.1, '0.1'], [.2, '0.2'], [.3, '0.3']], xl: 'époque (échelle log)', yl: 'erreur quadratique moyenne' }); const tr = u => .28 * Math.exp(-(u - 1) * 1.6) + .01, dv = u => tr(u) + .02 + .06 * Math.max(0, u - 2.08) ** 1.6 * 2.2;
        const q = Math.min(1, Math.max(0, t - .3) / 4); let s = A.s + P(fpts(tr, 1, 3, A.X, A.Y), q, 'lnb', 'stroke-width="3"') + P(fpts(dv, 1, 3, A.X, A.Y), q, '', 'fill="none" stroke="var(--mal)" stroke-width="3"');
        let um = 1, vm = 9; for (let u = 1; u <= 3; u += .005) if (dv(u) < vm) { vm = dv(u); um = u; }
        if (q > .6) s += PO(t, 2.8, A.X(um), A.Y(vm), `<line x1="${A.X(um)}" x2="${A.X(um)}" y1="${A.Y(0)}" y2="${A.Y(.3)}" stroke="var(--ben)" stroke-width="2.4" stroke-dasharray="6 4"/>` + dot(A.X(um), A.Y(vm), 8, 'var(--ben)') + T(A.X(um), A.Y(.3) - 6, 'arrêter ici (époque 120)', 'lb c bent'));
        s += F(t, 1, T(560, A.Y(tr(3)) - 10, 'train', 'lb e acc') + T(560, A.Y(dv(3)) - 8, 'dev', 'lb e malt')); return s; } },
    { t: 'Un bouton à deux effets', tag: 'Limite', b: '<p>L’arrêt précoce est pratique, mais un seul bouton agit sur <b>deux objectifs</b> à la fois : bien optimiser $J$, et ne pas surapprendre.</p><p>On lui préfère souvent la régularisation L2 et un entraînement complet : un bouton, un effet. C’est l’<b>orthogonalisation</b>, au programme de la séance 7.</p>',
      c: ['', ''],
      v: t => { let s = PO(t, .1, 320, 110, `<circle cx="320" cy="110" r="50" fill="var(--soft)" stroke="var(--blue)" stroke-width="3"/><line x1="320" y1="110" x2="${320 + 38 * Math.cos(t * 1.5)}" y2="${110 + 38 * Math.sin(t * 1.5)}" stroke="var(--blue)" stroke-width="5" stroke-linecap="round"/>` + T(320, 186, 'arrêt précoce', 'lb c'));
        s += F(t, .6, AR(290, 200, 190, 260, 'ln') + AR(350, 200, 450, 260, 'ln') + R(70, 264, 220, 60, 'bx', 12) + T(180, 300, 'arrête d’optimiser J', 'c') + R(350, 264, 220, 60, 'bx', 12) + T(460, 300, 'évite le surapprentissage', 'c'));
        return s; } },
    { t: 'À retenir : séance 6', tag: 'À retenir', r: ['BatchNorm : par neurone sur le mini-batch ; LayerNorm : par exemple', 'Dev et test : même distribution, celle visée', 'Biais élevé : réseau plus grand ; variance : données, régularisation', 'L2 = weight decay ; dropout = éteindre au hasard', 'Arrêt précoce : pratique, mais un bouton à deux effets'] }
  ]
};

export default {
  n: 6, t: 'Normaliser et régulariser', lessons: [L1, L2, L3, L4, L5, L6],
  quiz: [
    { id: 's6q1', tag: 'Séance 6 · question 1', q: 'Erreur train 12 %, erreur dev 13 % (erreur optimale ≈ 0). Priorité ?', o: ['collecter plus de données', 'un réseau plus grand', 'ajouter du dropout'], a: 1, e: 'Biais élevé (12 % dès l’entraînement), variance faible : il faut plus de capacité, pas de régularisation.' },
    { id: 's6q2', tag: 'Séance 6 · question 2', q: 'Dropout inversé avec $p = 0.8$ à l’entraînement. Que faire au test ?', o: ['multiplier les activations par 0.8', 'rien : pas de dropout au test', 'garder le dropout'], a: 1, e: 'La division par $p$ à l’entraînement conserve l’espérance : au test, tous les neurones actifs, sans correction.' },
    { id: 's6q3', tag: 'Concept', q: 'Quelle normalisation utilisent les Transformers ?', o: ['BatchNorm', 'LayerNorm', 'aucune'], a: 1, e: 'LayerNorm ne dépend pas du mini-batch et se comporte pareil à l’entraînement et au test.' },
    { id: 's6q4', tag: 'Calcul', q: 'BatchNorm sur $z = (1, 3)$ avec $\\gamma = 1$, $\\beta = 0$ (et $\\epsilon \\approx 0$). Que vaut $\\tilde z$ ?', o: ['$(-1, 1)$', '$(0, 2)$', '$(-2, 2)$'], a: 0, e: '$\\mu = 2$, $\\sigma^2 = 1$, donc $\\hat z = (z - 2)/1 = (-1, 1)$.' },
    { id: 's6q5', tag: 'Vrai ou faux', q: 'On peut augmenter aussi le dev et le test pour avoir plus d’exemples d’évaluation.', o: ['Vrai', 'Faux'], a: 1, e: 'On n’augmente que le train : le dev et le test doivent rester des données réelles, de la distribution visée.' }
  ]
};
