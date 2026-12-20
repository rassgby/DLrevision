/* eslint-disable */
// @ts-nocheck
/* Séance 7 : Mener un projet de deep learning */
import { K } from '../kit';
const { T, R, L, AR, F, FX, PO, P, at, part, loop, dot, ring, runner, axes, fpts, box, bars, sig, fm, sci, ease, easeIO, p, code, net, table, rng, gauss } = K;

/* barre horizontale empilée : segs = [[valeur, couleur, libellé]] */
const stack = (x, y, h, segs, sc, q = 1) => { let s = '', cx = x; segs.forEach(([v, c, l]) => { const w = v * sc * q; s += `<rect x="${cx}" y="${y}" width="${Math.max(0, w).toFixed(1)}" height="${h}" fill="${c}"/>`; if (l && q > .9 && w > 30) s += T(cx + w / 2, y + h / 2 + 5, l, 'c inv el'); cx += w; }); return s; };

const L1 = {
  title: 'Orthogonalisation', min: 10, lvl: 'Intermédiaire', lede: 'Savoir quelle idée essayer en premier, et régler un problème à la fois.',
  counters: ['', ''],
  learn: [['Pourquoi une stratégie', 0], ['Un bouton, un effet', 1], ['La chaîne des quatre objectifs', 2]],
  steps: [
    { t: 'Pourquoi une stratégie', tag: 'Problème', dur: 8, b: '<p>Votre classifieur atteint 90 %. Que faire ? Plus de données, des données plus variées, entraîner plus longtemps, essayer Adam, un réseau plus grand, plus petit, du dropout, de la L2, une autre architecture…</p><p>Choisir au hasard peut coûter des <b>mois</b> : par exemple six mois à collecter des données… pour un problème qui venait du biais.</p><p>Ces deux dernières séances : savoir quelle idée essayer en premier, à partir de quelques mesures simples.</p>',
      c: ['90 %', ''],
      v: t => { const I = ['plus de données', 'données plus variées', 'entraîner plus longtemps', 'essayer Adam', 'réseau plus grand', 'réseau plus petit', 'dropout, L2', 'autre architecture', 'autres activations', 'plus d’unités cachées']; const r = rng(3); let s = PO(t, .1, 320, 200, `<circle cx="320" cy="200" r="54" class="hot"/>` + T(320, 196, 'classifieur', 'sm c') + T(320, 220, '90 %', 'big c'));
        I.forEach((l, i) => { const a = i / I.length * 6.28 - 1.57, w = l.length * 7.2 + 24, x = Math.min(630 - w / 2, Math.max(10 + w / 2, 320 + Math.cos(a) * 225)), y = 200 + Math.sin(a) * 150; s += PO(t, .4 + i * .15, x, y, R(x - w / 2, y - 17, w, 34, 'bx', 17) + T(x, y + 5, l, 'c')); });
        s += F(t, 2.4, T(320, 390, 'laquelle essayer en premier ?', 'lb c malt')); return s; } },
    { t: 'Un bouton, un effet', tag: 'Analogie', dur: 9, b: '<p>Une vieille télévision a un bouton pour la <b>hauteur</b> de l’image, un pour la <b>largeur</b>, un pour l’<b>inclinaison</b>. Chaque bouton n’agit que sur une chose : on peut régler l’image.</p><p>Un bouton qui changerait les trois à la fois rendrait le réglage impossible. C’est l’<b>orthogonalisation</b> : des leviers indépendants.</p>',
      cv: t => [['hauteur', 'largeur', 'inclinaison'][Math.floor(loop(t, 6) * 3)], ''],
      v: t => { const k = Math.floor(loop(t, 6) * 3), u = Math.sin(loop(t, 2) * 6.28); const hgt = k === 0 ? 1 + .25 * u : 1, wid = k === 1 ? 1 + .25 * u : 1, tilt = k === 2 ? 10 * u : 0;
        let s = R(60, 60, 330, 260, 'bx', 26) + R(84, 84, 282, 212, '', 18, 'fill="#1b2636"') + `<g transform="translate(225 190) rotate(${tilt}) scale(${wid} ${hgt})"><rect x="-80" y="-55" width="160" height="110" rx="8" fill="#5b84ff"/><circle cx="-36" cy="-12" r="16" fill="#ffc93c"/><path d="M-80,55 L-20,0 L20,30 L50,10 L80,55Z" fill="#0f9488"/></g>`;
        ['hauteur', 'largeur', 'inclinaison'].forEach((l, i) => { const y = 100 + i * 80, a = i === k ? u * 2 : 0; s += `<circle cx="470" cy="${y}" r="26" fill="${i === k ? '#ffe6a3' : 'var(--soft)'}" stroke="var(--ink)" stroke-width="1.6"/><line x1="470" y1="${y}" x2="${470 + 20 * Math.cos(a - 1.57)}" y2="${y + 20 * Math.sin(a - 1.57)}" stroke="var(--ink)" stroke-width="4" stroke-linecap="round"/>` + T(510, y + 5, l, 'lb'); });
        return s + T(320, 370, 'un bouton, un effet', 'big c acc'); } },
    { t: 'Quatre objectifs, quatre boutons', tag: 'Méthode', dur: 9, b: '<p>Un projet doit réussir, dans l’ordre :</p><p>1. bien sur le <b>train</b> → réseau plus grand, meilleur optimiseur (Adam) ;<br>2. bien sur le <b>dev</b> → régularisation, train plus grand ;<br>3. bien sur le <b>test</b> → dev plus grand (on a surappris le dev) ;<br>4. bien dans le <b>monde réel</b> → changer le dev ou la fonction de coût.</p><p>Contre-exemple : l’arrêt précoce agit à la fois sur le train (on arrête d’optimiser) et sur le dev (on régularise). Ce n’est pas un bouton orthogonal.</p>',
      cv: t => ['objectif ' + (1 + Math.floor(loop(t, 8) * 4)), ''],
      v: t => { const G = [['bien sur le train', 'réseau plus grand, Adam'], ['bien sur le dev', 'régularisation, train plus grand'], ['bien sur le test', 'dev plus grand'], ['bien dans le monde réel', 'changer le dev ou le coût']]; const k = Math.floor(loop(t, 8) * 4); let s = '';
        G.forEach(([a, b], i) => { const y = 40 + i * 84, on = i === k; s += FX(t, i * .25, R(30, y, 230, 60, on ? 'bxb' : 'bx', 14) + T(145, y + 36, a, 'lb c' + (on ? ' inv' : '')) + `<line x1="264" y1="${y + 30}" x2="316" y2="${y + 30}" stroke="${on ? 'var(--blue)' : 'var(--line)'}" stroke-width="2" marker-end="url(#${on ? 'arb' : 'ar'})"/>` + R(320, y + 6, 290, 48, on ? 'pill' : 'bx', 24) + T(465, y + 36, b, 'c')); if (i < 3) s += F(t, i * .25 + .2, AR(145, y + 62, 145, y + 82, 'ln')); });
        return s; } }
  ]
};

const L2 = {
  title: 'Une seule métrique', min: 14, lvl: 'Intermédiaire', lede: 'Un seul nombre pour comparer, des seuils pour le reste, et une cible bien placée.',
  counters: ['', ''],
  learn: [['Précision, rappel, F1', 0], ['Optimiser et satisfaire', 1], ['Choisir le dev et le test', 2], ['Changer une métrique qui ment', 3]],
  steps: [
    { t: 'Précision et rappel', tag: 'Concept', b: '<p><b>Précision</b> : parmi les images classées « chat », combien en sont vraiment ?<br><b>Rappel</b> : parmi les vrais chats, combien ont été trouvés ?</p><p>A : 95 % et 90 %. B : 98 % et 85 %. Lequel est meilleur ? Avec deux nombres, on hésite.</p><p>Le <b>score F1</b>, moyenne harmonique, n’en fait qu’un : $F_1 = \\dfrac{2}{\\frac{1}{P} + \\frac{1}{R}} = \\dfrac{2PR}{P + R}$. A : 92.4 %, B : 91.0 %. <b>A l’emporte</b>. La moyenne harmonique pénalise un déséquilibre entre P et R.</p>',
      c: ['A : 92.4 %', 'B : 91.0 %'],
      v: t => { const D = [['A', 95, 90, 92.4], ['B', 98, 85, 91.0]]; let s = '';
        D.forEach(([n, P0, R0, F1], i) => { const x0 = 40 + i * 300, q = ease(p(t, .2 + i * .3, .9)); s += T(x0 + 120, 46, 'Classifieur ' + n, 'lb c'); [['précision', P0, '#94acf0'], ['rappel', R0, '#94acf0'], ['F1', F1, 'var(--blue)']].forEach(([l, v, c], j) => { const h = (v - 70) * 8 * (j === 2 ? ease(p(t, 1.4, .8)) : q); s += `<rect x="${x0 + 20 + j * 80}" y="${300 - h}" width="60" height="${Math.max(0, h).toFixed(1)}" rx="6" fill="${c}"/>` + T(x0 + 50 + j * 80, 324, l, 'sm c') + ((j < 2 ? q : ease(p(t, 1.4, .8))) > .9 ? T(x0 + 50 + j * 80, 290 - h, v + ' %', 'mono c el') : ''); }); });
        s += L(30, 300, 610, 300, 'ln') + F(t, 2.2, T(160, 370, 'A l’emporte', 'lb c acc')); return s; } },
    { t: 'Optimiser et satisfaire', tag: 'Méthode', b: '<p>Trois classifieurs : A (90 %, 80 ms), B (92 %, 95 ms), C (95 %, 1 500 ms).</p><p>On <b>maximise</b> la précision (métrique à optimiser) <b>sous la contrainte</b> temps ≤ 100 ms (métrique à satisfaire). C est éliminé, <b>B gagne</b>.</p><p>Règle : avec $N$ métriques, 1 à optimiser et $N - 1$ à satisfaire (un seuil suffit). Exemple, le mot de réveil d’un assistant vocal : maximiser le taux de détection, avec au plus un faux réveil par 24 h.</p>',
      c: ['précision', '≤ 100 ms'],
      v: t => { let s = table(70, [{ x: 60 }, { x: 330, a: 'c' }, { x: 520, a: 'c' }], [['Classifieur', 'Précision', 'Temps de calcul'], ['A', '90 %', '80 ms'], ['B', '92 %', '95 ms'], ['C', '95 %', '1 500 ms']], t, .1, { rh: 56, head: true, hl: (i, j) => i === 2 ? 'lb acc' : j === 0 ? 'lb' : 'mono' });
        const q = ease(p(t, 1.4, .6)); if (q > 0) s += `<line x1="40" x2="${40 + 560 * q}" y1="${70 + 3 * 56 - 6}" y2="${70 + 3 * 56 - 6}" stroke="var(--mal)" stroke-width="3"/>` + F(t, 1.8, T(600, 70 + 3 * 56 + 22, 'éliminé : plus de 100 ms', 'sm e malt'));
        s += F(t, 2.2, R(40, 300, 270, 60, 'pill', 14) + T(175, 326, 'à optimiser', 'sm c') + T(175, 348, 'maximiser la précision', 'lb c') + R(330, 300, 270, 60, 'bx', 14) + T(465, 326, 'à satisfaire', 'sm c') + T(465, 348, 'temps ≤ 100 ms', 'lb c'));
        if (t > 2.4) s += ring(330, 70 + 2 * 56 - 10, 24, t, 'var(--blue)'); return s; } },
    { t: 'Placer la cible', tag: 'Méthode', dur: 8, b: '<p>Le dev et la métrique définissent la <b>cible</b> : l’équipe passe des mois à viser cette cible. Si elle est mal placée, tout ce travail est perdu.</p><p>Histoire vraie (détails changés) : une équipe optimise pendant des mois un modèle d’accord de prêt sur des quartiers à revenus moyens… puis le teste sur des quartiers à revenus faibles. Tout est à refaire.</p><p>Règle : dev et test doivent refléter les données attendues à l’avenir, et venir de la même distribution. Le dev doit être assez grand pour distinguer deux modèles (0.1 point d’écart demande des milliers d’exemples).</p>',
      c: ['', ''],
      v: t => { const tg = (x, y, c) => [44, 30, 16].map((r, i) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${i % 2 ? 'var(--paper)' : c}" stroke="${c}" stroke-width="2"/>`).join(''); const u = loop(t, 4); let s = PO(t, .1, 160, 160, tg(160, 160, 'var(--mal)')) + T(160, 240, 'cible mal placée', 'lb c malt') + PO(t, .4, 480, 160, tg(480, 160, 'var(--ben)')) + T(480, 240, 'données visées', 'lb c bent');
        if (t > 1) { const q = ease(u * 1.4); s += `<line x1="${320 - 140 * q}" y1="${330 - 170 * q}" x2="${330 - 140 * q}" y2="${330 - 170 * q}" stroke="var(--ink)" stroke-width="3" marker-end="url(#ar)"/>` + (q > .95 ? dot(160, 160, 5, 'var(--ink)') : ''); }
        s += F(t, 1.6, T(320, 330, 'des mois de travail visent la mauvaise cible', 'lb c') + T(320, 356, 'dev + métrique = la cible', 'sm c')); return s; } },
    { t: 'Quand la métrique ment', tag: 'Méthode', b: '<p>Application de photos de chats. Algorithme A : 3 % d’erreur, mais il laisse passer des images pornographiques. Algorithme B : 5 % d’erreur, il n’en laisse passer aucune.</p><p>La métrique préfère A, les utilisateurs (et vous) préfèrent B : elle ne mesure plus ce qui compte. On la <b>change</b>, par exemple avec une erreur pondérée :</p><p>$\\text{Erreur} = \\dfrac{1}{\\sum_i w^{(i)}} \\sum_i w^{(i)}\\, \\mathbb{1}\\big(\\hat y^{(i)} \\ne y^{(i)}\\big)$ avec $w^{(i)} = 10$ pour une image inacceptable.</p><p>Orthogonalisation encore : d’abord placer la cible, ensuite seulement viser.</p>',
      c: ['A : 3 %', 'B : 5 %'],
      v: t => { const q = ease(p(t, 1.6, 1)); let s = T(320, 50, q > .5 ? 'erreur pondérée (w = 10 pour l’inacceptable)' : 'erreur simple', 'lb c');
        [['A', 3, 8, 'laisse passer l’inacceptable'], ['B', 5, 5, 'n’en laisse passer aucune']].forEach(([n, e1, e2, d], i) => { const e = e1 + (e2 - e1) * q, y = 90 + i * 110; s += T(40, y + 30, 'Algorithme ' + n, 'lb') + `<rect x="200" y="${y + 8}" width="${(e * 40).toFixed(1)}" height="36" rx="8" fill="${i ? 'var(--ben)' : 'var(--mal)'}"/>` + T(210 + e * 40, y + 32, fm(e, 1) + ' %', 'mono') + T(200, y + 66, d, 'sm'); });
        s += F(t, 2.6, T(320, 350, 'la métrique corrigée préfère B', 'lb c acc')); return s; } }
  ]
};

const L3 = {
  title: 'Performance humaine et biais évitable', min: 14, lvl: 'Intermédiaire', lede: 'L’erreur humaine dit combien de progrès reste possible.',
  counters: ['biais évitable', 'variance'],
  learn: [['La courbe face à l’humain', 0], ['Le biais évitable', 1], ['Quelle performance humaine', 2], ['Quand la machine dépasse l’humain', 3]],
  steps: [
    { t: 'Se comparer à l’humain', tag: 'Concept', dur: 8, b: '<p>Les progrès sont rapides jusqu’au niveau humain, puis ralentissent, sans jamais dépasser l’<b>erreur de Bayes</b> : le plancher, car certaines images sont simplement illisibles.</p><p>Tant que l’on fait moins bien que l’humain, on peut faire étiqueter plus de données par des humains, analyser les erreurs (pourquoi l’humain a-t-il raison ?) et mieux évaluer biais et variance.</p>',
      c: ['', ''],
      v: t => { const A = axes({ x: 70, y: 50, w: 500, h: 270, xr: [0, 10], yr: [0, 1], xl: 'temps de travail', yl: 'performance (précision)' }); let s = A.s + `<line x1="${A.X(0)}" x2="${A.X(10)}" y1="${A.Y(.92)}" y2="${A.Y(.92)}" stroke="var(--ink)" stroke-width="2" stroke-dasharray="8 5"/>` + T(A.X(10), A.Y(.92) - 8, 'optimum de Bayes (meilleur possible)', 'sm e') + `<line x1="${A.X(0)}" x2="${A.X(10)}" y1="${A.Y(.78)}" y2="${A.Y(.78)}" stroke="var(--ben)" stroke-width="2" stroke-dasharray="4 4"/>` + T(A.X(10), A.Y(.78) + 18, 'performance humaine', 'sm e bent');
        const f = x => .92 - .82 * Math.exp(-x / 2.2); s += P(fpts(f, 0, 10, A.X, A.Y), ease(p(t, .3, 3)), 'lnb', 'stroke-width="3.4"'); const e = at(fpts(f, 0, 10, A.X, A.Y), ease(p(t, .3, 3))); s += dot(e[0], e[1], 7); return s; } },
    { t: 'Le biais évitable', tag: 'Concept', dur: 8, b: '<p>Même modèle, erreur train 8 %, erreur dev 10 %. Faut-il réduire le biais ou la variance ? Ça dépend de l’humain :</p><p>• <b>chats</b>, humain à 1 % : biais évitable 7 %, variance 2 % : <b>réduire le biais</b>.<br>• <b>images floues</b>, humain à 7.5 % : biais évitable 0.5 %, variance 2 % : <b>réduire la variance</b>.</p><p>Biais évitable = erreur train − erreur humaine. Variance = erreur dev − erreur train. L’erreur humaine sert d’estimation de l’erreur de Bayes.</p>',
      cv: t => loop(t, 8) < .5 ? ['7 %', '2 %'] : ['0.5 %', '2 %'],
      v: t => { const sc = 44, q = ease(p(t, .2, 1.2)); let s = ''; [0, 2, 4, 6, 8, 10, 12].forEach(v => s += L(60 + v * sc, 60, 60 + v * sc, 300, '', 'stroke="var(--line)"') + T(60 + v * sc, 54, v + ' %', 'sm c'));
        s += T(40, 120, 'chats (humain 1 %)', 'lb') + stack(60, 132, 44, [[1, '#8a8172', ''], [7, 'var(--blue)', 'biais évitable 7 %'], [2, 'var(--mal)', 'var. 2 %']], sc, q) + F(t, 1.4, T(600, 200, '⇒ réduire le biais', 'lb e acc'));
        s += T(40, 250, 'floues (humain 7.5 %)', 'lb') + stack(60, 262, 44, [[7.5, '#8a8172', 'erreur humaine'], [.5, 'var(--blue)', ''], [2, 'var(--mal)', 'var. 2 %']], sc, q) + F(t, 1.8, T(600, 334, '⇒ réduire la variance', 'lb e malt'));
        return s; } },
    { t: 'Quelle performance humaine ?', tag: 'Méthode', b: '<p>Imagerie médicale : personne non formée 3 %, médecin 1 %, médecin expérimenté 0.7 %, équipe de médecins expérimentés 0.5 %.</p><p>Pour estimer l’erreur de Bayes, on prend <b>la meilleure</b> : ≤ 0.5 %.</p><p>Pourquoi c’est important : train 0.7 %, dev 0.8 %. Avec 0.5 % comme référence, le biais évitable (0.2) dépasse la variance (0.1). Avec 1 %, on n’aurait rien vu.</p>',
      c: ['0.2', '0.1'],
      v: t => { const D = [['personne non formée', 3], ['médecin', 1], ['médecin expérimenté', .7], ['équipe de médecins', .5]]; let s = bars(230, 60, 330, D.map(([l, v], i) => ({ l, v, txt: v + ' %', c: i === 3 ? 'var(--blue)' : '#94acf0', q: ease(p(t, .2 + i * .2, .7)) })), { h: 34, g: 16, max: 3 });
        s += F(t, 1.4, R(40, 276, 560, 80, 'bx', 14) + T(60, 304, 'train 0.7 %, dev 0.8 %, référence 0.5 %', 'lb') + T(60, 334, 'biais évitable 0.2  >  variance 0.1 : travailler le biais', 'acc')); return s; } },
    { t: 'Quand la machine dépasse l’humain', tag: 'Concept', b: '<p>Publicité en ligne, recommandation de produits, logistique, prêts : la machine y dépasse déjà l’humain.</p><p>Ce sont des problèmes de <b>données structurées</b>, avec énormément de données, et où l’humain n’est pas naturellement bon. Une fois l’humain dépassé, on ne sait plus où se trouve l’erreur de Bayes : il devient plus dur de savoir quoi améliorer.</p>',
      c: ['', ''],
      v: t => { const D = ['publicité en ligne', 'recommandation', 'logistique', 'prêts']; let s = ''; D.forEach((l, i) => s += PO(t, .2 + i * .25, 160 + (i % 2) * 320, 110 + Math.floor(i / 2) * 120, R(40 + (i % 2) * 320, 70 + Math.floor(i / 2) * 120, 240, 80, 'bx', 16) + T(160 + (i % 2) * 320, 116 + Math.floor(i / 2) * 120, l, 'lb c'))); return s + F(t, 1.4, T(320, 350, 'données structurées + énormément de données', 'lb c acc')); } },
    { t: 'À vous !', tag: 'À vous', q: 's7q1', b: '<p>Erreur humaine 0.5 %, train 2 %, dev 2.5 %.</p>', c: ['?', '?'],
      v: t => { let s = ''; [['humain', .5], ['train', 2], ['dev', 2.5]].forEach(([l, v], i) => { const h = v * 90 * ease(p(t, .2 + i * .2, .7)); s += `<rect x="${170 + i * 110}" y="${300 - h}" width="70" height="${h}" rx="6" fill="${['#8a8172', '#94acf0', 'var(--blue)'][i]}"/>` + T(205 + i * 110, 324, l, 'c') + F(t, .5 + i * .2, T(205 + i * 110, 290 - h, v + ' %', 'lb c')); }); return s + L(140, 300, 500, 300, 'ln') + F(t, 1.2, T(320, 370, 'sur quoi travailler ?', 'lb c malt')); } }
  ]
};

const L4 = {
  title: 'Analyse d’erreurs', min: 12, lvl: 'Intermédiaire', lede: 'Regarder ses erreurs avant d’agir : quelques heures qui évitent des mois.',
  counters: ['erreur dev', 'plafond'],
  learn: [['Compter avant d’agir', 0], ['Plusieurs idées en parallèle', 1], ['Les étiquettes fausses', 2], ['Construire vite, puis itérer', 3]],
  steps: [
    { t: 'Compter avant d’agir', tag: 'Méthode', dur: 9, b: '<p>Le classifieur de chats a 10 % d’erreur en dev. Certaines erreurs sont des chiens. Faut-il passer un mois à le rendre meilleur sur les chiens ?</p><p>La méthode (quelques heures) : prendre environ 100 exemples dev mal classés et <b>compter</b> combien sont des chiens.</p><p>• 5 chiens sur 100 : au mieux 10 % → 9.5 %. Pas la peine.<br>• 50 chiens sur 100 : au mieux 10 % → 5 %. Là, l’effort vaut la peine.</p>',
      cv: t => { const n = loop(t, 9) < .5 ? 5 : 50; return ['10 %', '→ ' + fm(10 - n / 10, 1) + ' %']; },
      v: t => { const half = loop(t, 9) < .5, n = half ? 5 : 50, r = rng(half ? 3 : 8), idx = new Set(); while (idx.size < n) idx.add(Math.floor(r() * 100)); const k = Math.min(100, Math.floor(loop(t, 4.5) * 4.5 * 40));
        let s = T(40, 40, '100 erreurs du dev', 'sm'); for (let i = 0; i < 100; i++) { const x = 40 + (i % 20) * 22, y = 52 + Math.floor(i / 20) * 26; s += `<rect x="${x}" y="${y}" width="18" height="20" rx="4" fill="${i < k && idx.has(i) ? '#b7791f' : i < k ? '#c9d6fb' : 'var(--line)'}"/>`; }
        s += T(500, 70, n + ' chiens', 'big') + T(500, 96, 'sur 100 erreurs', 'sm');
        s += T(40, 230, 'plafond si on corrige tous les chiens', 'sm') + `<rect x="40" y="244" width="440" height="34" rx="6" fill="var(--line)"/><rect x="40" y="244" width="${44 * (10 - n / 10)}" height="34" rx="6" fill="${half ? '#94acf0' : 'var(--blue)'}"/>` + T(50, 266, '10 % → ' + fm(10 - n / 10, 1) + ' %', 'lb inv');
        s += T(40, 330, half ? 'pas la peine d’y passer un mois' : 'l’effort vaut la peine', 'lb ' + (half ? 'malt' : 'acc')); return s; } },
    { t: 'Plusieurs idées en parallèle', tag: 'Méthode', dur: 9, b: '<p>Un tableau : une ligne par erreur, une colonne par cause possible (chien, grand félin, image floue, étiquette fausse…). On ajoute des colonnes au fil de la lecture.</p><p>Résultat : chiens 8 %, grands félins 43 %, images floues 61 %, étiquettes 6 %. Les <b>grands félins</b> et les <b>images floues</b> sont les pistes prioritaires. Les chiens peuvent attendre.</p>',
      c: ['10 %', ''],
      v: t => { const cols = ['Chien', 'Félin', 'Flou', 'Étiq.']; const rows = [[1, 0, 0, 0, 'pitbull'], [0, 0, 1, 0, ''], [0, 1, 1, 0, 'lion, pluie'], [0, 1, 0, 0, ''], [0, 0, 1, 1, 'chat oublié']]; const tot = [8, 43, 61, 6];
        let s = T(40, 46, 'Image', 'sm') + cols.map((c, j) => T(150 + j * 90, 46, c, 'sm c')).join('') + T(520, 46, 'Commentaire', 'sm');
        rows.forEach((r, i) => s += F(t, .2 + i * .25, L(30, 58 + i * 36, 610, 58 + i * 36, '', 'stroke="var(--line)"') + T(40, 82 + i * 36, String([1, 2, 3, 47, 98][i]), 'mono') + r.slice(0, 4).map((v, j) => v ? `<circle cx="${150 + j * 90}" cy="${77 + i * 36}" r="10" fill="var(--blue)"/><path d="M${145 + j * 90},${77 + i * 36}l3.5,3.5l6,-7" class="tick"/>` : '').join('') + T(520, 82 + i * 36, r[4], 'sm')));
        s += F(t, 1.6, L(30, 246, 610, 246, 'ln') + T(40, 270, '% du total', 'lb'));
        tot.forEach((v, j) => { const h = v * 1.1 * ease(p(t, 1.8 + j * .15, .7)); s += `<rect x="${130 + j * 90}" y="${370 - h}" width="40" height="${h}" rx="5" fill="${v > 40 ? 'var(--blue)' : '#c9d6fb'}"/>` + F(t, 2 + j * .15, T(150 + j * 90, 362 - h, v + ' %', 'lb c')); });
        return s; } },
    { t: 'Des étiquettes fausses', tag: 'Méthode', b: '<p><b>Dans le train</b> : le deep learning est assez robuste aux erreurs aléatoires (un étiqueteur distrait), beaucoup moins aux erreurs systématiques (tous les chats blancs étiquetés « chien »).</p><p><b>Dans le dev</b> : regarder les chiffres. Erreur dev 10 %, dont 0.6 % dues aux étiquettes : pas prioritaire. Erreur dev 2 %, dont 0.6 % : <b>oui</b>, 30 % des erreurs, on ne peut plus comparer fiablement deux modèles à 2.1 % et 1.9 %.</p><p>Bonnes pratiques : corriger dev et test <b>ensemble</b> ; regarder aussi les exemples bien classés.</p>',
      c: ['10 % · 2 %', ''],
      v: t => { const sc = 46, q = ease(p(t, .2, 1)); let s = ''; [0, 2, 4, 6, 8, 10].forEach(v => s += T(60 + v * sc, 64, v + ' %', 'sm c'));
        s += T(40, 110, 'cas 1 : erreur dev 10 %', 'lb') + stack(60, 122, 44, [[9.4, '#94acf0', 'autres causes 9.4 %'], [.6, 'var(--mal)', '']], sc, q) + F(t, 1.2, T(600, 190, 'étiquettes : 6 % des erreurs → pas prioritaire', 'sm e'));
        s += T(40, 250, 'cas 2 : erreur dev 2 %', 'lb') + stack(60, 262, 44, [[1.4, '#94acf0', ''], [.6, 'var(--mal)', '']], sc, q) + F(t, 1.6, T(170, 290, '← 0.6 % d’étiquettes = 30 % des erreurs', 'sm malt') + T(600, 340, 'corriger dev et test, ensemble', 'lb e acc')); return s; } },
    { t: 'Construire vite, puis itérer', tag: 'Méthode', dur: 8, b: '<p>Reconnaissance vocale : bruit de fond, accents, micro éloigné, voix d’enfants, hésitations… tant de pistes !</p><p>La méthode : 1. fixer le dev, le test et la métrique ; 2. construire un premier système <b>rapidement</b> (quelques jours) ; 3. utiliser l’analyse biais-variance et l’analyse d’erreurs pour choisir la suite.</p><p>Le piège : passer des semaines à concevoir un système complexe avant d’avoir vu une seule erreur réelle. Exception : un domaine bien connu, où l’on peut partir d’une solution éprouvée.</p>',
      c: ['', ''],
      v: t => { const S = [[160, 90, 'fixer dev, test', 'et la métrique'], [480, 90, 'premier système', 'en quelques jours'], [320, 300, 'biais, variance,', 'analyse d’erreurs']]; let s = '';
        S.forEach(([x, y, a, b], i) => s += PO(t, i * .3, x, y, R(x - 100, y - 36, 200, 72, i === 1 ? 'bxb' : 'bx', 16) + T(x, y - 4, a, 'lb c' + (i === 1 ? ' inv' : '')) + T(x, y + 18, b, 'sm c' + (i === 1 ? ' inv' : ''))));
        s += F(t, 1, `<path d="M262,90 L378,90 M470,128 Q450,230 402,268 M238,268 Q190,230 170,128" class="lnb flow" fill="none"/>`); if (t > 1.2) s += runner([[262, 90], [378, 90], [480, 126], [402, 268], [238, 268], [160, 126], [262, 90]], t, 4); return s; } }
  ]
};

const L5 = {
  title: 'Décalage des données', min: 14, lvl: 'Avancé', lede: 'Quand le train et le dev ne viennent pas de la même distribution.',
  counters: ['', ''],
  learn: [['Deux distributions', 0], ['Le set train-dev', 1], ['Réduire le décalage', 2]],
  steps: [
    { t: 'Deux distributions', tag: 'Problème', dur: 8, b: '<p>Application mobile : 200 000 images du web (nettes, bien cadrées) et seulement 10 000 images de l’application (floues, mal cadrées). C’est sur ces dernières qu’il faut être bon.</p><p><b>Option 1</b> : tout mélanger (train 205 000, dev et test 2 500). Le dev contient surtout des images du web : mauvaise cible.</p><p><b>Option 2, recommandée</b> : train = 200 000 web + 5 000 appli ; dev et test = images de l’<b>application</b> seulement. La cible est la bonne. Le train diffère du dev, mais c’est le moindre mal, et l’on garde l’apport des 200 000 images du web.</p>',
      cv: t => [loop(t, 8) < .5 ? 'option 1' : 'option 2', ''],
      v: t => { const o2 = loop(t, 8) >= .5; let s = T(40, 50, o2 ? 'Option 2 (recommandée)' : 'Option 1 : tout mélanger', 'big' + (o2 ? ' acc' : ' malt'));
        if (!o2) s += `<rect x="40" y="90" width="470" height="60" rx="8" fill="#94acf0"/>` + T(275, 126, 'train 205 000 (web + appli mélangés)', 'c') + `<rect x="520" y="90" width="80" height="60" rx="8" fill="#94acf0"/>` + T(560, 116, 'dev, test', 'sm c') + T(560, 136, '2 500', 'sm c') + T(40, 200, 'le dev : 95 % d’images du web', 'lb malt') + T(40, 226, 'on vise la mauvaise cible', '');
        else s += `<rect x="40" y="90" width="430" height="60" rx="8" fill="#94acf0"/><rect x="470" y="90" width="40" height="60" fill="var(--blue)"/>` + T(255, 126, 'train : 200 000 web', 'c') + T(490, 170, '+ 5 000 appli', 'sm c acc') + `<rect x="520" y="90" width="80" height="60" rx="8" fill="var(--blue)"/>` + T(560, 116, 'dev, test', 'sm c inv') + T(560, 136, 'appli', 'sm c inv') + T(40, 220, 'dev et test = la vraie cible', 'lb acc') + T(40, 246, 'on garde l’apport des 200 000 images du web', '');
        return s; } },
    { t: 'Le set train-dev', tag: 'Méthode', dur: 9, b: '<p>Le <b>train-dev</b> est une partie du train, de même distribution que lui, mais non utilisée pour l’entraînement. Il sépare deux problèmes :</p><p>• humain → train : <b>biais évitable</b> ;<br>• train → train-dev : <b>variance</b> ;<br>• train-dev → dev : <b>décalage des données</b>.</p><p>A (1, 9, 10 %) : variance. B (1, 1.5, 10 %) : décalage. C (10, 11, 12 %) : biais. D (10, 11, 20 %) : biais évitable 10 % <b>et</b> décalage 9 %.</p>',
      cv: t => ['cas ' + 'ABCD'[Math.floor(loop(t, 8) * 4)], ''],
      v: t => { const C = [['A', 1, 9, 10, 'variance'], ['B', 1, 1.5, 10, 'décalage'], ['C', 10, 11, 12, 'biais'], ['D', 10, 11, 20, 'biais + décalage']]; const k = Math.floor(loop(t, 8) * 4), c = C[k]; const Y = v => 330 - v * 13;
        let s = T(40, 46, 'cas ' + c[0], 'big'); const lv = [['humain', 0], ['train', c[1]], ['train-dev', c[2]], ['dev', c[3]]];
        lv.forEach(([l, v], i) => { const x = 160 + i * 110; s += `<rect x="${x - 30}" y="${Y(v)}" width="60" height="${330 - Y(v)}" rx="5" fill="${['#8a8172', '#94acf0', '#5b84ff', 'var(--blue)'][i]}"/>` + T(x, 352, l, 'c') + T(x, Y(v) - 8, v + ' %', 'mono c el'); if (i) { const d = v - lv[i - 1][1], lab = ['biais évitable', 'variance', 'décalage des données'][i - 1]; s += T(40, 78 + i * 24, lab + ' : +' + fm(d, 1) + ' %', d >= 5 ? 'lb malt' : ''); } });
        s += L(110, 330, 600, 330, 'ln') + T(600, 46, '→ ' + c[4], 'lb e malt'); return s; } },
    { t: 'Réduire le décalage', tag: 'Méthode', dur: 8, b: '<p>1. Analyse d’erreurs manuelle : en quoi le dev diffère-t-il ? (par exemple : beaucoup de bruit de voiture).<br>2. Rendre le train plus semblable, ou collecter des données plus proches du dev.</p><p><b>Synthèse de données</b> : phrase enregistrée au calme + bruit de voiture = audio « en voiture » synthétique. On crée à moindre coût des milliers d’heures qui ressemblent à la cible.</p><p><b>Piège</b> : 10 000 h de parole + 1 h de bruit de voiture répétée. Pour l’oreille humaine c’est réaliste, mais le réseau peut <b>surapprendre ce bruit</b>. Même risque avec des voitures de jeu vidéo (une vingtaine de modèles seulement).</p>',
      c: ['', ''],
      v: t => { const wave = (x0, y0, a, f, n, c, ph = 0) => { let d = ''; for (let k = 0; k <= 60; k++) { const x = x0 + k * 2.5, y = y0 + a(k) * Math.sin(k * f + ph); d += (k ? 'L' : 'M') + x.toFixed(1) + ',' + y.toFixed(1); } return `<path d="${d}" fill="none" stroke="${c}" stroke-width="2"/>`; };
        let s = PO(t, .1, 115, 150, R(40, 100, 150, 100, 'bx', 14) + wave(52, 150, k => 18 * Math.sin(k / 9), .9, 60, 'var(--blue)', t * 4) + T(115, 222, 'phrase au calme', 'sm c'));
        s += F(t, .4, T(215, 158, '+', 'big c')) + PO(t, .6, 315, 150, R(240, 100, 150, 100, 'bx', 14) + wave(252, 150, () => 6, 2.4, 60, '#8a8172', t * 9) + T(315, 222, 'bruit de voiture', 'sm c'));
        s += F(t, .9, T(415, 158, '=', 'big c')) + PO(t, 1.1, 525, 150, R(450, 100, 150, 100, 'bxb', 14) + wave(462, 150, k => 18 * Math.sin(k / 9) + 5, .9, 60, 'var(--onb)', t * 4) + T(525, 222, 'audio « en voiture »', 'sm c'));
        s += F(t, 1.8, R(40, 270, 560, 80, 'bx', 14) + T(60, 300, 'piège : 1 h de bruit répétée sur 10 000 h', 'lb malt') + T(60, 328, 'le réseau peut surapprendre ce bruit précis', '')); return s; } },
    { t: 'À vous !', tag: 'À vous', q: 's7q2', b: '<p>Train 1 %, train-dev 1.2 %, dev 8 %.</p>', c: ['', ''],
      v: t => { let s = ''; [['train', 1], ['train-dev', 1.2], ['dev', 8]].forEach(([l, v], i) => { const h = v * 28 * ease(p(t, .2 + i * .2, .7)); s += `<rect x="${170 + i * 110}" y="${300 - h}" width="70" height="${h}" rx="6" fill="${['#94acf0', '#5b84ff', 'var(--blue)'][i]}"/>` + T(205 + i * 110, 324, l, 'c') + F(t, .5 + i * .2, T(205 + i * 110, 290 - h, v + ' %', 'lb c')); }); return s + L(140, 300, 500, 300, 'ln') + F(t, 1.2, T(320, 370, 'quel est le problème ?', 'lb c malt')); } }
  ]
};

const L6 = {
  title: 'Transfert, multi-tâche, bout en bout', min: 16, lvl: 'Avancé', lede: 'Réutiliser un réseau, apprendre plusieurs tâches à la fois, ou tout apprendre d’un coup.',
  counters: ['', ''],
  learn: [['L’apprentissage par transfert', 0], ['L’apprentissage multi-tâche', 1], ['L’apprentissage de bout en bout', 2], ['Les architectures modernes', 3], ['Le résumé du cours', 4]],
  steps: [
    { t: 'Le transfert', tag: 'Concept', dur: 9, b: '<p>Un réseau appris sur une tâche A (1 million d’images) : on garde ses couches et on remplace la sortie pour une tâche B.</p><p>Peu de données B : on ne réentraîne que la ou les dernières couches. Plus de données B : tout le réseau (<b>fine-tuning</b>), en partant des poids de A (<b>pré-entraînement</b>).</p><p>Quand ça marche : même type d’entrée $x$ ; beaucoup plus de données pour A que pour B ; les traits appris sur A sont utiles pour B. Exemple : reconnaissance vocale → détection d’un mot de réveil.</p>',
      cv: t => [loop(t, 8) < .5 ? 'tâche A' : 'tâche B', ''],
      v: t => { const B = loop(t, 8) >= .5, q = ease(p(loop(t, 8) * 8 - 4, 0, 1)); const N = net({ sizes: [4, 5, 5, 1], x0: 110, x1: 520, cy: 200, gap: 50, r: 17, fwd: loop(t, 2), col: (l) => l === 3 ? (B ? 'var(--ben)' : '#ffe6a3') : l === 0 ? 'var(--paper)' : 'var(--soft)' });
        let s = N.s + T(520, 270, B ? 'ŷ (B)' : 'ŷ (A)', 'lb c' + (B ? ' bent' : ''));
        s += `<rect x="90" y="70" width="320" height="260" rx="16" fill="none" stroke="var(--blue)" stroke-width="2" stroke-dasharray="6 5"/>` + T(250, 60, B ? 'couches conservées' : 'appris sur A : 1 million d’images', 'lb c acc');
        if (B) s += `<g opacity="${q}"><rect x="480" y="150" width="80" height="100" rx="14" fill="none" stroke="var(--ben)" stroke-width="2.6"/>` + T(520, 140, 'nouvelle sortie', 'sm c bent') + '</g>';
        return s; } },
    { t: 'Le multi-tâche', tag: 'Concept', dur: 8, b: '<p>Conduite autonome : 4 questions par image (piéton, voiture, panneau stop, feu). Une image peut contenir un piéton <i>et</i> une voiture : $y^{(i)} \\in \\{0, 1\\}^4$, donc <b>4 sigmoïdes</b>, pas un softmax.</p><p>$J = \\dfrac{1}{m} \\sum_{i=1}^{m} \\sum_{j=1}^{4} \\mathcal{L}(\\hat y_j^{(i)}, y_j^{(i)})$, en ignorant les étiquettes manquantes (« ? »).</p><p>Quand ça marche : traits de bas niveau partagés, données comparables, réseau assez grand. C’est plus rare que le transfert.</p>',
      c: ['4 sigmoïdes', ''],
      v: t => { const N = net({ sizes: [4, 5, 5, 4], x0: 210, x1: 470, cy: 200, gap: 50, r: 16, fwd: loop(t, 2) }); const out = [['piéton', '1'], ['voiture', '1'], ['stop', '?'], ['feu', '0']];
        let s = R(30, 130, 130, 140, 'bx', 12) + `<rect x="44" y="230" width="102" height="26" fill="#8a8172"/><rect x="64" y="200" width="44" height="30" rx="6" fill="var(--blue)"/><circle cx="76" cy="232" r="6" fill="var(--ink)"/><circle cx="100" cy="232" r="6" fill="var(--ink)"/><circle cx="130" cy="186" r="7" fill="var(--ink)"/><path d="M130,193 v22 M130,215 l-6,14 M130,215 l6,14" stroke="var(--ink)" stroke-width="3"/><rect x="140" y="150" width="8" height="30" fill="var(--ink)"/><circle cx="144" cy="156" r="3" fill="var(--mal)"/>` + T(95, 290, 'une image', 'sm c') + AR(164, 200, 190, 200) + N.s;
        out.forEach(([l, v], i) => { const y = 200 + (i - 1.5) * 50; s += FX(t, .4 + i * .2, AR(490, y, 510, y) + T(520, y + 5, l, '') + T(610, y + 5, 'y = ' + v, 'mono e ' + (v === '?' ? 'malt' : ''))); });
        return s + F(t, 1.4, T(560, 330, '« ? » : ignorée dans J', 'sm c malt')); } },
    { t: 'De bout en bout', tag: 'Concept', dur: 9, b: '<p>Reconnaissance vocale classique : audio → traits (MFCC) → phonèmes → mots → transcription. <b>De bout en bout</b> : un seul réseau, de $x$ à $y$.</p><p><b>Pour</b> : laisser les données parler ; moins de composants conçus à la main. <b>Contre</b> : demande beaucoup de données ; écarte des connaissances utiles codées à la main.</p><p>Question clé : ai-je assez de données pour apprendre directement $x \\to y$ avec la complexité nécessaire ? Exemple, un portique à reconnaissance faciale : deux étapes (trouver le visage, puis l’identifier) marchent mieux qu’un réseau unique, car il existe beaucoup de données pour chaque sous-tâche, très peu pour la tâche complète.</p>',
      cv: t => [loop(t, 8) < .5 ? 'pipeline' : 'bout en bout', ''],
      v: t => { const S = ['audio x', 'traits (MFCC)', 'phonèmes', 'mots', 'transcription y']; let s = T(40, 60, 'pipeline classique', 'lb');
        S.forEach((l, i) => { const x = 30 + i * 120; s += PO(t, i * .2, x + 50, 110, R(x, 84, 104, 52, i === 0 || i === 4 ? 'pill' : 'bx', 12) + T(x + 52, 115, l, 'c el')); if (i < 4) s += AR(x + 106, 110, x + 118, 110); });
        if (t > 1) s += runner([[82, 110], [562, 110]], t, 4);
        s += F(t, 1.4, T(40, 210, 'de bout en bout', 'lb acc') + R(30, 234, 104, 52, 'pill', 12) + T(82, 265, 'audio x', 'c el') + `<path d="M136,260 L508,260" class="lnb flow" marker-end="url(#arb)"/>` + R(220, 240, 200, 40, 'bxb', 20) + T(320, 265, 'un seul réseau', 'c inv') + R(510, 234, 104, 52, 'pill', 12) + T(562, 265, 'transcription y', 'c el'));
        s += F(t, 2.2, T(320, 340, 'question clé : assez de données pour x → y ?', 'lb c')); return s; } },
    { t: 'Les architectures modernes', tag: 'Ouverture', dur: 9, b: '<p><b>Réseaux convolutifs (CNN)</b> : des filtres glissent sur l’image ; peu de paramètres, traits réutilisés partout (ResNet, EfficientNet).</p><p><b>Transformers</b> : chaque mot « regarde » les autres grâce à l’attention ; modèles de langage, traduction, reconnaissance vocale.</p><p>Tout ce que vous savez s’y applique tel quel : rétropropagation, He, mini-batch, Adam et AdamW, BatchNorm (CNN), LayerNorm (Transformers), dropout, transfert, et les connexions résiduelles $a^{[l+2]} = g(z^{[l+2]} + a^{[l]})$.</p>',
      c: ['', ''],
      v: t => { let s = T(150, 44, 'CNN : un filtre qui glisse', 'lb c') + T(470, 44, 'Transformer : l’attention', 'lb c'); const u = loop(t, 6), fx = Math.floor(u * 25) % 5, fy = Math.floor(u * 5);
        for (let i = 0; i < 7; i++) for (let j = 0; j < 7; j++) s += `<rect x="${40 + j * 30}" y="${70 + i * 30}" width="28" height="28" rx="3" fill="#c9d6fb" opacity="${.4 + ((i * 7 + j) * 37 % 10) / 16}"/>`;
        s += `<rect x="${40 + fx * 30 - 2}" y="${70 + fy * 30 - 2}" width="92" height="92" rx="6" fill="none" stroke="var(--mal)" stroke-width="3"/>`;
        const W = ['le', 'chat', 'dort', 'ici']; W.forEach((w, i) => s += T(380, 108 + i * 50, w, 'lb e') + T(400 + i * 50 + 22, 80, w, 'sm c'));
        const hl = Math.floor(loop(t, 4) * 4); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const v = i === j ? .6 : ((i + 2 * j) * 13 % 7) / 14; s += `<rect x="${400 + j * 50}" y="${90 + i * 50}" width="46" height="46" rx="6" fill="var(--blue)" opacity="${(i === hl ? .25 + v : .08 + v * .4).toFixed(2)}"/>`; }
        s += F(t, .8, T(320, 370, 'la même boîte à outils : rétroprop., He, Adam, normalisation, dropout', 'sm c')); return s; } },
    { t: 'Le résumé du cours', tag: 'Résumé', dur: 10, b: '<p>1. <b>Le neurone</b> : perceptron, frontière de décision, log-loss, descente de gradient, $dz = a - y$, vectorisation.</p><p>2. <b>Les réseaux</b> : couches, non-linéarité, softmax, rétropropagation, vérification du gradient, réseaux profonds.</p><p>3. <b>Bien entraîner</b> : gradients évanescents ou explosifs, Xavier et He, mini-batch, Momentum, RMSProp, Adam, AdamW, planification de $\\alpha$, BatchNorm, LayerNorm.</p><p>4. <b>Bien généraliser</b> : train, dev, test, biais et variance, L2, dropout, augmentation, arrêt précoce.</p><p>5. <b>Mener un projet</b> : orthogonalisation, une seule métrique, performance humaine, analyse d’erreurs, décalage, transfert, multi-tâche, bout en bout.</p>',
      c: ['', ''],
      v: t => { const B = [['Le neurone', 'séances 1 à 3'], ['Les réseaux', 'séances 3 et 4'], ['Bien entraîner', 'séance 5'], ['Bien généraliser', 'séance 6'], ['Mener un projet', 'séance 7']]; let s = '';
        B.forEach(([a, b], i) => { const x = 30 + i * 120; s += PO(t, .2 + i * .3, x + 55, 200, R(x, 120 + (4 - i) * 0, 110, 160 - 0, i === 4 ? 'bxb' : 'pill', 16) + T(x + 55, 190, String(i + 1), 'big c' + (i === 4 ? ' inv' : '')) + T(x + 55, 222, a, 'lb c el' + (i === 4 ? ' inv' : '')) + T(x + 55, 244, b, 'sm c' + (i === 4 ? ' inv' : ''))); if (i < 4) s += F(t, .4 + i * .3, AR(x + 112, 200, x + 118, 200, 'lnb', 'arb')); });
        s += F(t, 2, T(320, 330, '« comprendre ses fondements mathématiques reste essentiel »', 'lb c acc') + T(320, 354, 'Dr Moustapha Mbaye', 'sm c')); return s; } },
    { t: 'À retenir : séance 7', tag: 'À retenir', r: ['Orthogonalisation : un bouton, un effet', 'Une métrique à optimiser, les autres à satisfaire ; dev/test = la cible', 'Biais évitable = train − humain ; variance = dev − train', 'Analyse d’erreurs : estimer le plafond de chaque idée', 'Transfert si beaucoup de données pour A, peu pour B'] }
  ]
};

export default {
  n: 7, t: 'Mener un projet de deep learning', lessons: [L1, L2, L3, L4, L5, L6],
  quiz: [
    { id: 's7q1', tag: 'Séance 7 · question 1', q: 'Erreur humaine 0.5 %, train 2 %, dev 2.5 %. Sur quoi travailler ?', o: ['réduire le biais', 'réduire la variance', 'agrandir le dev'], a: 0, e: 'Biais évitable $= 2 - 0.5 = 1.5$ point, variance $= 2.5 - 2 = 0.5$ point : le biais domine.' },
    { id: 's7q2', tag: 'Séance 7 · question 2', q: 'Train 1 %, train-dev 1.2 %, dev 8 %. Quel est le problème ?', o: ['la variance', 'le décalage des données', 'le biais évitable'], a: 1, e: 'Bon sur des données jamais vues de même distribution (train-dev), mauvais sur le dev : les distributions diffèrent.' },
    { id: 's7q3', tag: 'Calcul', q: 'Précision 80 %, rappel 80 %. Que vaut le F1 ?', o: ['64 %', '80 %', '160 %'], a: 1, e: '$F_1 = 2PR/(P + R) = 2 \\times 0.8 \\times 0.8 / 1.6 = 0.8$.' },
    { id: 's7q4', tag: 'Concept', q: 'Accuracy maximale avec un temps de réponse ≤ 100 ms : le temps est une métrique…', o: ['à optimiser', 'à satisfaire', 'inutile'], a: 1, e: 'Un seuil suffit : c’est une métrique à satisfaire (satisficing).' },
    { id: 's7q5', tag: 'Concept', q: 'Quand l’apprentissage par transfert de A vers B a-t-il le plus de chances de marcher ?', o: ['Beaucoup de données pour B, peu pour A', 'Beaucoup de données pour A, peu pour B, même type d’entrée', 'Des entrées de types différents'], a: 1, e: 'Les traits appris sur un grand jeu A servent à une tâche B voisine, pauvre en données.' }
  ]
};
