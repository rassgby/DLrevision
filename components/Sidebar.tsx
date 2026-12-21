"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ALL, TOTAL_LESSONS, lessonKey, lessonPath } from "@/lib/data";
import { useProgress } from "@/lib/progress";
import { setNav } from "@/lib/nav";
import { Ico, seanceIcon } from "./Icons";

export default function Sidebar({ open }: { open: boolean }) {
  const path = usePathname();
  const P = useProgress();
  const m = /^\/cours\/(\d+)\/(\d+)/.exec(path);
  const curN = m ? +m[1] : null;
  const curL = m ? +m[2] : null;
  /* séances ouvertes/fermées à la main ; sinon seule la séance courante est ouverte */
  const [manual, setManual] = useState<Record<number, boolean>>({});
  const listRef = useRef<HTMLDivElement>(null);

  const done = ALL.reduce((n, s, si) => n + s.lessons.filter((_, li) => P.done[lessonKey(si, li)]).length, 0);

  useEffect(() => {
    listRef.current?.querySelector("a.cur")?.scrollIntoView({ block: "nearest" });
  }, [path]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setNav({ drawer: false });
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <aside className={`side${open ? " open" : ""}`} aria-label="Programme du cours">
      <div className="side-in">
        <div className="sd-h">
          <Ico n="book" size={24} />
          Cours
          <small>{TOTAL_LESSONS} leçons</small>
        </div>
        <nav className="sd-list" ref={listRef} onClick={(e) => (e.target as HTMLElement).closest("a") && setNav({ drawer: false })}>
          {ALL.map((s, si) => {
            const isCur = curN === s.n;
            const isOpen = manual[si] ?? isCur;
            const dn = s.lessons.filter((_, li) => P.done[lessonKey(si, li)]).length;
            return (
              <div className={`sx${isCur ? " cur" : ""}`} key={s.n}>
                <button className="sx-b" aria-expanded={isOpen} title={s.t} onClick={() => setManual((o) => ({ ...o, [si]: !isOpen }))}>
                  <Ico n="chev" size={16} sw={2.2} />
                  <span className="si"><Ico n={seanceIcon(si)} size={22} /></span>
                  <span className="tt">{String(s.n).padStart(2, "0")}. {s.t}</span>
                  <span className="ct">{dn}/{s.lessons.length}</span>
                </button>
                {isOpen && (
                  <ol>
                    {s.lessons.map((l, li) => {
                      const cur = isCur && curL === li + 1;
                      return (
                        <li key={li}>
                          <Link href={lessonPath(si, li)} className={cur ? "cur" : ""} aria-current={cur ? "page" : undefined}>
                            <i className={P.done[lessonKey(si, li)] ? "d" : ""} />
                            {l.title}
                          </Link>
                        </li>
                      );
                    })}
                  </ol>
                )}
              </div>
            );
          })}
        </nav>
        <div className="sd-prog" title="Leçons terminées">
          Progression
          <i><b style={{ width: `${(done / TOTAL_LESSONS) * 100}%` }} /></i>
          <span>{done} / {TOTAL_LESSONS}</span>
        </div>
      </div>
    </aside>
  );
}
