"use client";
import { useState } from "react";
import type { Quiz as QuizT } from "@/lib/data";
import { tex } from "@/lib/tex";
import { burstAt } from "@/lib/confetti";
import { markQuiz } from "@/lib/progress";

/** Une question à choix multiple. Remonter le composant (key) pour la réinitialiser. */
export default function Quiz({ q }: { q: QuizT }) {
  const [good, setGood] = useState<number | null>(null);
  const [bad, setBad] = useState<number[]>([]);
  const [tries, setTries] = useState(0);
  const [lastWrong, setLastWrong] = useState(false);

  const pick = (i: number, el: HTMLElement) => {
    if (good !== null) return;
    setTries((n) => n + 1);
    if (i === q.a) {
      setGood(i);
      setLastWrong(false);
      burstAt(el);
      markQuiz(q.id);
    } else {
      setBad((b) => [...b, i]);
      setLastWrong(true);
    }
  };

  return (
    <div className="quiz" data-id={q.id}>
      <div className="qq" dangerouslySetInnerHTML={{ __html: tex(q.q) }} />
      <div className="opts">
        {q.o.map((o, i) => (
          <button
            key={i}
            type="button"
            className={`opt${good === i ? " good" : bad.includes(i) ? " bad" : ""}`}
            disabled={good !== null ? good !== i : bad.includes(i)}
            onClick={(e) => pick(i, e.currentTarget)}
            dangerouslySetInnerHTML={{ __html: tex(o) }}
          />
        ))}
      </div>
      {tries > 0 && (
        <div
          key={tries}
          className={`fb${good === null && lastWrong ? " no" : ""}`}
          role="status"
          dangerouslySetInnerHTML={{
            __html:
              good !== null
                ? "<b>Exact.</b> " + tex(q.e)
                : "<b>Pas encore.</b> Relisez l’énoncé et réessayez.",
          }}
        />
      )}
    </div>
  );
}
