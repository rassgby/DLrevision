"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { FIRST_LESSON, lessonPath, ALL } from "@/lib/data";
import { useProgress } from "@/lib/progress";
import { toggleNav } from "@/lib/nav";
import { Ico } from "./Icons";
import SearchBox from "./SearchBox";

export default function SiteHeader() {
  const path = usePathname();
  const P = useProgress();
  const inCourse = path.startsWith("/cours");

  let courseHref = FIRST_LESSON;
  if (P.last) {
    const [n, l] = P.last.split("-").map(Number);
    const si = ALL.findIndex((s) => s.n === n);
    if (si >= 0 && l >= 1 && l <= ALL[si].lessons.length) courseHref = lessonPath(si, l - 1);
  }

  const tab = (on: boolean) => (on ? { "aria-current": "page" as const } : {});

  return (
    <header className="top">
      {inCourse && (
        <button className="ib" aria-label="Afficher ou masquer le programme du cours" onClick={toggleNav}>
          <Ico n="menu" size={22} />
        </button>
      )}
      <Link className="brand" href="/">
        <svg width="40" height="36" viewBox="0 0 38 34" aria-hidden="true">
          <path d="M10 9L25 17M10 25L25 17" stroke="#d9b9a2" strokeWidth="2" />
          <circle r="2.6" fill="#ffc93c"><animateMotion dur="1.6s" repeatCount="indefinite" path="M10 9L25 17" /></circle>
          <circle r="2.6" fill="#ffc93c"><animateMotion dur="1.6s" begin=".8s" repeatCount="indefinite" path="M10 25L25 17" /></circle>
          <circle cx="6" cy="9" r="4.5" fill="#0f9488" />
          <circle cx="6" cy="25" r="4.5" fill="#df444b" />
          <circle cx="28" cy="17" r="8" fill="#2b59e0"><animate attributeName="r" values="8;9;8" dur="1.6s" repeatCount="indefinite" /></circle>
        </svg>
        <span>Deep learning<small>Du perceptron aux réseaux profonds</small></span>
      </Link>
      <nav className="tabs" aria-label="Sections">
        <Link href={courseHref} {...tab(path === "/" || inCourse)}><Ico n="book" /><span className="tt">Cours</span></Link>
        <Link href="/defis" {...tab(path.startsWith("/defis"))}><Ico n="check" /><span className="tt">Défis</span></Link>
        <Link href="/bac-a-sable" {...tab(path.startsWith("/bac-a-sable"))}><Ico n="flask" /><span className="tt">Bac à sable</span></Link>
      </nav>
      <SearchBox />
      <span className="by"><small>Made by</small><b>rassgby</b></span>
    </header>
  );
}
