import * as s1 from "./seance1";
import s2 from "./seances/s2";
import s3 from "./seances/s3";
import s4 from "./seances/s4";
import s5 from "./seances/s5";
import s6 from "./seances/s6";
import s7 from "./seances/s7";

export type Quiz = {
  id: string;
  tag: string;
  q: string;
  o: string[];
  a: number;
  e: string;
};

/** Réglages manuels du schéma de la séance 1 (frontière de décision). */
export type SceneState = { th: number; d: number; k: number; win: number };

export type Step = {
  t: string;
  tag: string;
  /** corps de l'explication (HTML + formules $…$) */
  b?: string;
  /** liste « À retenir » */
  r?: string[];
  /** id de la question posée à cette étape */
  q?: string;
  /** valeurs des compteurs (statiques) */
  c?: string[];
  /** valeurs des compteurs, calculées à l'instant t */
  cv?: (t: number) => string[];
  /** scène SVG de l'instant t (séances 2 à 7) */
  v?: (t: number) => string;
  /** scène 3D (three.js) à la place du SVG ; `v` sert de repli sans WebGL */
  three?: "valley" | "race";
  /** la scène bouge en continu */
  an?: number;
  /** curseurs affichés sous le schéma */
  ctl?: "free" | "scale";
  /** durée de lecture automatique (secondes) */
  dur?: number;
};

export type Lesson = {
  title: string;
  min: number;
  lvl: string;
  lede: string;
  counters: string[];
  learn: [string, number][];
  steps: Step[];
  /** séance 1 : une fonction de scène par leçon */
  scene?: (
    step: number,
    t: number,
    st: SceneState,
  ) => string | { svg: string; c: string[] };
};

export type Seance = { n: number; t: string; lessons: Lesson[]; quiz: Quiz[] };

export const ALL: Seance[] = [
  {
    n: 1,
    t: (s1.SE as { t: string }[])[0].t,
    lessons: s1.LS as unknown as Lesson[],
    quiz: s1.Q as Quiz[],
  },
  ...([s2, s3, s4, s5, s6, s7] as unknown as Seance[]).sort((a, b) => a.n - b.n),
];

export const QUIZ_BY_ID: Record<string, Quiz> = {};
ALL.forEach((s) => s.quiz.forEach((q) => (QUIZ_BY_ID[q.id] = q)));

/** Nombre total de défis (les questions du cours + le « calcul express »). */
export const TOTAL_QUIZ = Object.keys(QUIZ_BY_ID).length + 1;
export const TOTAL_LESSONS = ALL.reduce((n, s) => n + s.lessons.length, 0);

export const lessonKey = (si: number, li: number) => `s${ALL[si].n}-${li + 1}`;
export const lessonPath = (si: number, li: number) =>
  `/cours/${ALL[si].n}/${li + 1}`;

export const FIRST_LESSON = lessonPath(0, 0);

export { s1 };
