"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { ALL, lessonPath } from "@/lib/data";
import { Ico } from "./Icons";

const norm = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

type Entry = { si: number; li: number; title: string; sub: string; head: string; hay: string };
const INDEX: Entry[] = ALL.flatMap((s, si) =>
  s.lessons.map((l, li) => ({
    si,
    li,
    title: l.title,
    sub: `Séance ${s.n} · ${s.t}`,
    head: norm(l.title),
    hay: norm([l.title, l.lede, s.t, ...l.steps.map((x) => x.t)].join(" ")),
  })),
);

function search(q: string): Entry[] {
  const toks = norm(q).split(/\s+/).filter(Boolean);
  if (!toks.length) return [];
  return INDEX.filter((e) => toks.every((t) => e.hay.includes(t)))
    .sort((a, b) => +toks.every((t) => b.head.includes(t)) - +toks.every((t) => a.head.includes(t)))
    .slice(0, 8);
}

/** Bouton de recherche + palette de commande (⌘K / Ctrl K) sur les leçons. */
export default function SearchBox() {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const [sel, setSel] = useState(0);
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const res = useMemo(() => search(q), [q]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((o) => !o);
      }
    };
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    if (open) inputRef.current?.focus();
  }, [open]);

  const close = () => {
    setOpen(false);
    setQ("");
    setSel(0);
  };
  const go = (e: Entry) => {
    close();
    router.push(lessonPath(e.si, e.li));
  };

  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") close();
    else if (e.key === "ArrowDown") { e.preventDefault(); setSel((s) => Math.min(res.length - 1, s + 1)); }
    else if (e.key === "ArrowUp") { e.preventDefault(); setSel((s) => Math.max(0, s - 1)); }
    else if (e.key === "Enter" && res[sel]) go(res[sel]);
  };

  return (
    <>
      <button className="srch" onClick={() => setOpen(true)} aria-label="Rechercher une leçon (Ctrl K)" aria-haspopup="dialog">
        <Ico n="search" size={22} />
        <span>Rechercher un sujet…</span>
        <kbd>⌘K</kbd>
      </button>
      {open && (
        <div className="pal-scrim" onMouseDown={(e) => e.target === e.currentTarget && close()}>
          <div className="pal" role="dialog" aria-modal="true" aria-label="Rechercher une leçon">
            <div className="pal-in">
              <Ico n="search" size={22} />
              <input
                ref={inputRef}
                value={q}
                onChange={(e) => { setQ(e.target.value); setSel(0); }}
                onKeyDown={onKey}
                placeholder="Sigmoïde, Adam, dropout, rétropropagation…"
                role="combobox"
                aria-expanded={res.length > 0}
                aria-controls="pal-list"
                aria-activedescendant={res[sel] ? `pal-${sel}` : undefined}
                aria-label="Rechercher une leçon"
              />
              <kbd>Échap</kbd>
            </div>
            {res.length > 0 ? (
              <ul id="pal-list" role="listbox">
                {res.map((e, i) => (
                  <li key={`${e.si}-${e.li}`} id={`pal-${i}`} role="option" aria-selected={i === sel} onMouseMove={() => setSel(i)}>
                    <Link href={lessonPath(e.si, e.li)} onClick={close} tabIndex={-1}>
                      <Ico n="doc" size={20} />
                      <span><b>{e.title}</b><small>{e.sub}</small></span>
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="pal-empty">{q.trim() ? "Aucune leçon ne correspond." : "Tapez un mot pour chercher dans les titres de leçons et d’étapes."}</p>
            )}
          </div>
        </div>
      )}
    </>
  );
}
