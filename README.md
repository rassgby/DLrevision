# Deep learning pas à pas (Next.js)

Cours interactif de deep learning en français : 7 séances, 38 leçons, schémas SVG animés,
défis en QCM et bac à sable de descente de gradient. Portage Next.js (App Router) de la version HTML/JS d'origine.

```bash
npm install
npm run dev      # http://localhost:3000
npm run build && npm start
```

## Routes
- `/` : programme des 7 séances
- `/cours/[séance]/[leçon]` : lecteur de leçon (`#eN` = étape N), pré-rendu pour les 38 leçons
- `/defis` : questions des 7 séances + « calcul express » aléatoire
- `/bac-a-sable` : neurone, frontière de décision et descente de gradient

## Structure
- `lib/kit.js`, `lib/seance1.js`, `lib/seances/s2…s7.js` : contenu et scènes SVG du cours (repris tels quels de l'original)
- `lib/data.ts` : types et assemblage du cours · `lib/progress.ts` : progression (localStorage `dl-pas-a-pas`)
- `components/LessonPlayer.tsx` : lecteur (animation, lecture auto, clavier ← → R A Espace)
- `components/three/` : scènes 3D (three.js + react-three-fiber), chargées à la demande. `CostSurface` = surface de coût avec bille et flèche de descente ; `ValleyScene` = séance 2 (leçon 4, étape 4) ; `RaceScene` = séance 5 (leçon 5, étape 5), quatre billes pour les quatre optimiseurs. Repli sur le schéma SVG sans WebGL.
- `app/globals.css` : feuille de style d'origine

D'après le polycopié du Dr Moustapha Mbaye (ESP/UCAD, 2026-2027). Prototype non officiel.
