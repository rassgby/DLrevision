"use client";
import { useEffect, useState } from "react";
import { ALL, QUIZ_BY_ID, TOTAL_QUIZ, type Quiz as QuizT } from "@/lib/data";
import { genCalc } from "@/lib/calc";
import { useProgress } from "@/lib/progress";
import Quiz from "./Quiz";

export default function DefisView() {
  const P = useProgress();
  const [ds, setDs] = useState(0);
  // question aléatoire : tirée après l'hydratation pour que le HTML serveur reste identique
  const [calc, setCalc] = useState<QuizT | null>(null);
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => setCalc(genCalc() as QuizT), []);

  const s = ALL[ds];
  const qs: QuizT[] = ds === 0 && calc ? [...s.quiz, calc] : s.quiz;
  const score = Object.keys(P.q).filter((id) => id in QUIZ_BY_ID || id === "calc").length;

  return (
    <main className="wrap ph">
      <div className="dh">
        <div>
          <h1>Défis de la séance {s.n}</h1>
          <p style={{ margin: "8px 0 0" }}>Les questions « À vous ! » du cours, des vrai-ou-faux et des calculs. Choisissez une séance.</p>
          <div className="seg" style={{ marginTop: 12 }}>
            {ALL.map((x, i) => (
              <button key={x.n} aria-pressed={i === ds} onClick={() => setDs(i)}>Séance {x.n}</button>
            ))}
          </div>
        </div>
        <div className="score">
          <span>{score} / {TOTAL_QUIZ}</span>
          <small>réussis</small>
          <div className="bar"><i style={{ width: `${(score / TOTAL_QUIZ) * 100}%` }} /></div>
        </div>
      </div>
      <div className="grid">
        {qs.map((q, k) => (
          <article className="card sc qc" key={`${ds}-${q.id}-${q.q}`} style={{ animationDelay: `${k * 60}ms` }}>
            <span className="tag">{q.tag}</span>
            <Quiz q={q} />
            {q.id === "calc" && (
              <button className="btn again" onClick={() => setCalc(genCalc() as QuizT)}>Nouvelle question</button>
            )}
          </article>
        ))}
      </div>
    </main>
  );
}
