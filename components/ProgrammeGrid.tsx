"use client";
import Link from "next/link";
import { ALL, lessonKey, lessonPath } from "@/lib/data";
import { useProgress } from "@/lib/progress";

export default function ProgrammeGrid() {
  const P = useProgress();
  return (
    <div className="grid">
      {ALL.map((s, si) => {
        const dn = s.lessons.filter((_, i) => P.done[lessonKey(si, i)]).length;
        return (
          <article className="card sc on" key={s.n} style={{ animationDelay: `${si * 70}ms` }}>
            <span className="n">
              Séance {s.n} · environ 2 h · {dn} / {s.lessons.length} leçons faites
            </span>
            <h3>{s.t}</h3>
            <ol>
              {s.lessons.map((l, i) => (
                <li key={i}><Link href={lessonPath(si, i)}>{l.title}</Link></li>
              ))}
            </ol>
            <Link className="cta" href={lessonPath(si, 0)}>{dn ? "Reprendre" : "Commencer"}</Link>
          </article>
        );
      })}
    </div>
  );
}
