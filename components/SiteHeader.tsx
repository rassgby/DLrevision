"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { ALL, FIRST_LESSON, TOTAL_LESSONS, lessonKey, lessonPath } from "@/lib/data";
import { useProgress } from "@/lib/progress";

export default function SiteHeader() {
  const path = usePathname();
  const P = useProgress();
  const [open, setOpen] = useState(false);

  const m = /^\/cours\/(\d+)\/(\d+)/.exec(path);
  const curN = m ? +m[1] : null;
  const curL = m ? +m[2] : null;
  const subN = curN ?? (P.last ? +P.last.split("-")[0] : 1);

  const done = ALL.reduce(
    (n, s, si) => n + s.lessons.filter((_, li) => P.done[lessonKey(si, li)]).length,
    0,
  );

  let courseHref = FIRST_LESSON;
  if (P.last) {
    const [n, l] = P.last.split("-").map(Number);
    const si = ALL.findIndex((s) => s.n === n);
    if (si >= 0 && l >= 1 && l <= ALL[si].lessons.length) courseHref = lessonPath(si, l - 1);
  }

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  }, [open]);

  const tab = (on: boolean) => (on ? { "aria-current": "page" as const } : {});

  return (
    <>
      <header className="top">
        <button className="ib" aria-label="Ouvrir le programme du cours" aria-expanded={open} onClick={() => setOpen(true)}>
          <svg width="20" height="20" viewBox="0 0 20 20"><path d="M3 5h14M3 10h14M3 15h14" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>
        </button>
        <Link className="brand" href="/">
          <svg width="38" height="34" viewBox="0 0 38 34" aria-hidden="true">
            <path d="M10 9L25 17M10 25L25 17" stroke="#c9c0b2" strokeWidth="2" />
            <circle r="2.6" fill="#ffc93c"><animateMotion dur="1.6s" repeatCount="indefinite" path="M10 9L25 17" /></circle>
            <circle r="2.6" fill="#ffc93c"><animateMotion dur="1.6s" begin=".8s" repeatCount="indefinite" path="M10 25L25 17" /></circle>
            <circle cx="6" cy="9" r="4.5" fill="#0f9488" />
            <circle cx="6" cy="25" r="4.5" fill="#df444b" />
            <circle cx="28" cy="17" r="8" fill="#2b59e0"><animate attributeName="r" values="8;9;8" dur="1.6s" repeatCount="indefinite" /></circle>
          </svg>
          <span>Deep learning<small>pas à pas · séance {subN}</small></span>
        </Link>
        <nav className="tabs" aria-label="Sections">
          <Link href={courseHref} {...tab(path === "/" || path.startsWith("/cours"))}>Cours</Link>
          <Link href="/defis" {...tab(path.startsWith("/defis"))}>Défis</Link>
          <Link href="/bac-a-sable" {...tab(path.startsWith("/bac-a-sable"))}>Bac à sable</Link>
        </nav>
        <div className="prog" title="Leçons terminées">
          <span>{done} / {TOTAL_LESSONS}</span>
          <i><b style={{ width: `${(done / TOTAL_LESSONS) * 100}%` }} /></i>
        </div>
      </header>

      {open && <div id="scrim" onClick={() => setOpen(false)} />}
      <nav id="drawer" className={open ? "open" : ""} aria-label="Programme du cours" aria-hidden={!open} inert={!open} onClick={(e) => (e.target as HTMLElement).closest("a") && setOpen(false)}>
        <button className="ib" aria-label="Fermer le programme" onClick={() => setOpen(false)}>
          <svg width="18" height="18" viewBox="0 0 18 18"><path d="M4 4l10 10M14 4L4 14" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>
        </button>
        <h2>Programme</h2>
        <div>
          {ALL.map((s, si) => (
            <div className="se" key={s.n} style={{ animationDelay: `${si * 50}ms` }}>
              <h3>{s.t}<span>Séance {s.n}</span></h3>
              <ol>
                {s.lessons.map((l, li) => (
                  <li key={li}>
                    <Link href={lessonPath(si, li)} className={curN === s.n && curL === li + 1 ? "cur" : ""}>
                      <i className={P.done[lessonKey(si, li)] ? "d" : ""} />
                      {l.title}
                    </Link>
                  </li>
                ))}
              </ol>
            </div>
          ))}
        </div>
      </nav>
    </>
  );
}
