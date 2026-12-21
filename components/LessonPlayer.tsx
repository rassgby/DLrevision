"use client";
import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ALL, QUIZ_BY_ID, TOTAL_LESSONS, lessonKey, lessonPath, s1 } from "@/lib/data";
import { tex } from "@/lib/tex";
import { burstAt } from "@/lib/confetti";
import { getProgress, markDone, setLast, useProgress } from "@/lib/progress";
import { supportsWebGL } from "@/lib/webgl";
import Quiz from "./Quiz";
import { Ico } from "./Icons";

/* three.js n'est téléchargé que pour les étapes qui ont une scène 3D */
const ValleyScene = dynamic(() => import("./three/ValleyScene"), {
  ssr: false,
  loading: () => <div className="s3d-loading">Chargement de la 3D…</div>,
});
const RaceScene = dynamic(() => import("./three/RaceScene"), {
  ssr: false,
  loading: () => <div className="s3d-loading">Chargement de la 3D…</div>,
});
const noop = () => () => {};

const { DEFS, recap, params, plot, TUM, f2, fm, ease } = s1;

const reduced = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const tagCls = (g: string) =>
  g === "Calcul" || g === "Décision" ? "t-calc" : g === "Piège" || g === "Limite" ? "t-pb" : g === "À retenir" ? "t-ok" : "";
const flash = (el: Element) => {
  el.classList.remove("chg");
  void (el as HTMLElement).offsetWidth;
  el.classList.add("chg");
};

/** Compteurs animés [data-cu="de|à|décimales|délai(ms)|suffixe"]. */
function runCU(root: Element) {
  const now = performance.now();
  root.querySelectorAll<HTMLElement>("[data-cu]").forEach((el) => {
    const [a, b, dec, dl, suf] = el.dataset.cu!.split("|");
    const A = +a, B = +b, D = +dec, L = +dl;
    if (reduced()) { el.textContent = fm(B, D) + suf; return; }
    const tick = (ts: number) => {
      if (!el.isConnected) return;
      const p = ease((ts - now - L) / 1000);
      el.textContent = fm(A + (B - A) * p, D) + suf;
      if (ts - now - L < 1000) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  });
}

export default function LessonPlayer({ si, li }: { si: number; li: number }) {
  const router = useRouter();
  const seance = ALL[si];
  const lesson = seance.lessons[li];
  const n = lesson.steps.length;
  const P = useProgress();
  const doneL = !!P.done[lessonKey(si, li)];

  const [step, setStep] = useState(0);
  const [paused, setPausedState] = useState(false);
  const [auto, setAutoState] = useState(false);
  const [ctl, setCtl] = useState({ th: 110, d: 1.2, k: 1.5 });
  const [won, setWon] = useState(false);

  const svgRef = useRef<SVGSVGElement>(null);
  const countersRef = useRef<HTMLDivElement>(null);
  const apFillRef = useRef<HTMLElement>(null);
  const stepRef = useRef(0);
  const pausedRef = useRef(false);
  const autoRef = useRef(false);
  const tRef = useRef(0);
  const lastRef = useRef(0);
  const rafRef = useRef(0);
  const apT = useRef(0);
  const apLast = useRef(0);
  const apRaf = useRef(0);
  const prevC = useRef<string[]>([]);
  const stRef = useRef({ th: 110, d: 1.2, k: 1.5, win: 0 });
  const goRef = useRef<(d: number) => void>(() => {});

  /* ---------- dessin de la scène ---------- */
  const draw = useCallback(
    (fresh: boolean) => {
      const sv = svgRef.current, box = countersRef.current;
      if (!sv || !box) return;
      const idx = stepRef.current, S = lesson.steps[idx], t = tRef.current;
      let svg: string, c: string[] = S.c || [];
      const solid = !!S.three && supportsWebGL();
      if (solid) { svg = ""; c = S.cv ? S.cv(t) : c; }
      else if (S.r) svg = recap(S.r);
      else if (S.v) { svg = S.v(t); c = S.cv ? S.cv(t) : S.c || []; }
      else {
        const out = lesson.scene!(idx, t, stRef.current);
        if (typeof out === "string") svg = out; else { svg = out.svg; c = out.c; }
      }
      sv.innerHTML = DEFS + svg;
      if (fresh) {
        try {
          sv.setCurrentTime(0);
          if (reduced()) { sv.setCurrentTime(20); sv.pauseAnimations(); }
          else if (pausedRef.current) sv.pauseAnimations(); else sv.unpauseAnimations();
        } catch { /* SMIL indisponible */ }
        runCU(sv);
      }
      if (fresh || box.children.length !== lesson.counters.length)
        box.innerHTML = lesson.counters.map((k, i) => `<div><span>${k}</span><b>${c[i] ?? "—"}</b></div>`).join("");
      const kids = Array.from(box.children);
      kids.forEach((d, i) => {
        const v = c[i] ?? "—", b = d.querySelector("b")!;
        if (b.textContent !== v) { b.textContent = v; if (!(S.an || S.v)) flash(d); }
      });
      if (fresh && prevC.current.length)
        kids.forEach((d, i) => { if ((c[i] ?? "—") !== (prevC.current[i] ?? "—")) flash(d); });
      if (fresh) prevC.current = c.slice();
    },
    [lesson],
  );

  const enterAnim = () => {
    const sv = svgRef.current;
    if (!sv) return;
    sv.classList.remove("enter");
    void sv.getBoundingClientRect();
    sv.classList.add("enter");
  };

  /* ---------- changement d'étape ---------- */
  const applyStep = (next: number) => {
    const S = lesson.steps[next], st = stRef.current;
    if (S.ctl === "free") { st.th = 110; st.d = 1.2; st.win = 0; }
    if (S.ctl === "scale") st.k = 1.5;
    setCtl({ th: st.th, d: st.d, k: st.k });
    setWon(false);
    stepRef.current = next;
    setStep(next);
    history.replaceState(null, "", location.pathname + (next ? `#e${next + 1}` : ""));
    if (next === n - 1 && !getProgress().done[lessonKey(si, li)]) {
      markDone(lessonKey(si, li));
      setTimeout(() => burstAt(svgRef.current), 500);
    }
  };

  const setPause = (v: boolean) => {
    pausedRef.current = v;
    setPausedState(v);
    try {
      if (v) svgRef.current?.pauseAnimations();
      else svgRef.current?.unpauseAnimations();
    } catch { /* */ }
  };

  const apLoop = (ts: number) => {
    if (!autoRef.current) return;
    if (!apLast.current) apLast.current = ts;
    const dt = ts - apLast.current;
    apLast.current = ts;
    const S = lesson.steps[stepRef.current];
    if (!pausedRef.current && !S.q && !S.ctl) apT.current += dt;
    const dur = (S.dur || 7.5) * 1000;
    if (apFillRef.current) apFillRef.current.style.width = Math.min(100, (apT.current / dur) * 100) + "%";
    if (apT.current >= dur) { apT.current = 0; goRef.current(1); }
    apRaf.current = requestAnimationFrame(apLoop);
  };

  const setAuto = (v: boolean) => {
    autoRef.current = v;
    setAutoState(v);
    cancelAnimationFrame(apRaf.current);
    apT.current = 0; apLast.current = 0;
    if (apFillRef.current) apFillRef.current.style.width = "0";
    if (v) { if (pausedRef.current) setPause(false); apRaf.current = requestAnimationFrame(apLoop); }
  };

  const go = (d: number) => {
    const cur = stepRef.current;
    if (d > 0) {
      if (cur < n - 1) applyStep(cur + 1);
      else {
        setAuto(false);
        router.push(
          li < seance.lessons.length - 1 ? lessonPath(si, li + 1) : si < ALL.length - 1 ? lessonPath(si + 1, 0) : "/defis",
        );
      }
    } else if (cur > 0) applyStep(cur - 1);
    else if (li > 0) router.push(`${lessonPath(si, li - 1)}#e${seance.lessons[li - 1].steps.length}`);
    else if (si > 0) {
      const pl = ALL[si - 1].lessons;
      router.push(`${lessonPath(si - 1, pl.length - 1)}#e${pl[pl.length - 1].steps.length}`);
    }
  };

  const replay = () => {
    tRef.current = 0; lastRef.current = 0;
    enterAnim();
    draw(true);
    apT.current = 0;
  };

  useEffect(() => { goRef.current = go; });

  /* au montage : mémoriser la leçon, rejoindre l'étape donnée par #eN */
  useEffect(() => {
    setLast(`${seance.n}-${li + 1}`);
    const m = /^#e(\d+)$/.exec(location.hash);
    if (m) {
      const k = Math.min(n, Math.max(1, +m[1])) - 1;
      if (k > 0) applyStep(k);
    }
    return () => { cancelAnimationFrame(rafRef.current); cancelAnimationFrame(apRaf.current); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /* à chaque étape : (re)lancer la scène */
  useEffect(() => {
    const S = lesson.steps[step];
    enterAnim();
    cancelAnimationFrame(rafRef.current);
    tRef.current = 0; lastRef.current = 0;
    const loop = (ts: number) => {
      if (!lastRef.current) lastRef.current = ts;
      if (!pausedRef.current) tRef.current += (ts - lastRef.current) / 1000;
      lastRef.current = ts;
      draw(false);
      rafRef.current = requestAnimationFrame(loop);
    };
    const an = S.an || S.v;
    if (an && !reduced()) { draw(true); rafRef.current = requestAnimationFrame(loop); }
    else { tRef.current = S.v ? 30 : an ? 3 : 0; draw(true); }
    apT.current = 0;
    return () => cancelAnimationFrame(rafRef.current);
  }, [step, lesson, draw]);

  /* clavier */
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement;
      if (el.closest?.("input,select,textarea") || e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === "ArrowRight") { e.preventDefault(); goRef.current(1); }
      else if (e.key === "ArrowLeft") { e.preventDefault(); goRef.current(-1); }
      else if (e.key === "r" || e.key === "R") document.getElementById("replay")?.click();
      else if (e.key === "a" || e.key === "A") document.getElementById("auto")?.click();
      else if (e.key === " " && !el.closest?.("button,a")) { e.preventDefault(); document.getElementById("pause")?.click(); }
    };
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  }, []);

  /* curseurs du schéma */
  const onCtl = (id: "th" | "d" | "k", v: number) => {
    const st = stRef.current;
    st[id] = v;
    setCtl({ th: st.th, d: st.d, k: st.k });
    if (id !== "k") {
      const p = params(st.th, st.d, st.k), r = plot(TUM, p.w1, p.w2, p.b), was = st.win;
      st.win = r.mis === 0 ? 1 : 0;
      if (st.win && !was) { burstAt(svgRef.current); setWon(true); }
    }
    draw(false);
  };

  /* ---------- rendu ---------- */
  const S = lesson.steps[step];
  const webgl = useSyncExternalStore(noop, supportsWebGL, () => false);
  const use3d = !!S.three && webgl;
  const bodyHtml = useMemo(() => tex(S.b || ""), [S.b]);
  const rank = ALL.slice(0, si).reduce((a, x) => a + x.lessons.length, 0) + li + 1;
  const nextLabel =
    step < n - 1 ? `Suite : ${lesson.steps[step + 1].t}`
    : li < seance.lessons.length - 1 ? `Leçon suivante : ${seance.lessons[li + 1].title}`
    : si < ALL.length - 1 ? `Séance ${ALL[si + 1].n} : ${ALL[si + 1].t}`
    : "Passer aux défis";
  const nextShort =
    step < n - 1 ? "Suivant"
    : li < seance.lessons.length - 1 ? "Leçon suivante"
    : si < ALL.length - 1 ? "Séance suivante"
    : "Les défis";

  /* garde l'étape courante visible dans la barre d'étapes */
  const pillsRef = useRef<HTMLOListElement>(null);
  useEffect(() => {
    const ol = pillsRef.current, el = ol?.querySelector<HTMLElement>(".sp.c");
    if (ol && el) ol.scrollTo({ left: el.offsetLeft - ol.clientWidth / 2 + el.offsetWidth / 2, behavior: reduced() ? "auto" : "smooth" });
  }, [step]);

  return (
    <div className="lp">
      <div className="lp-main">
        <div className="lp-top">
          <div>
            <h1>{lesson.title}</h1>
            <p className="lede">{lesson.lede}</p>
            <div className="meta"><span>{lesson.lvl}</span><span>{n} étapes</span></div>
          </div>
          <nav className="crumbs" aria-label="Fil d’Ariane">
            <Link href="/"><Ico n="book" size={20} />Cours</Link>
            <Ico n="chev" size={18} />
            <span className="cr">Séance {seance.n}</span>
          </nav>
        </div>
        <div className={`stage${paused ? " paused" : ""}`}>
          <div className="counters" ref={countersRef} />
          <div className="sctl">
            <button id="auto" aria-pressed={auto} aria-label="Lecture automatique des étapes (A)" onClick={() => setAuto(!autoRef.current)}>
              <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M4 2.5l9 5.5-9 5.5z" fill="currentColor" /></svg>
            </button>
            <button id="replay" aria-label="Rejouer cette étape (R)" onClick={replay}>
              <svg width="18" height="18" viewBox="0 0 18 18"><path d="M3 9a6 6 0 1 0 2-4.5M3 3v3.5h3.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>
            </button>
            <button id="pause" aria-label={paused ? "Reprendre (Espace)" : "Pause (Espace)"} onClick={() => setPause(!pausedRef.current)}>
              <svg width="18" height="18" viewBox="0 0 18 18">
                {paused ? <path d="M5 3.5l9 5.5-9 5.5z" fill="currentColor" /> : <path d="M6 4v10M12 4v10" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />}
              </svg>
            </button>
          </div>
          {use3d && S.three === "valley" && <ValleyScene timeRef={tRef} />}
          {use3d && S.three === "race" && <RaceScene timeRef={tRef} />}
          <svg id="scene" ref={svgRef} viewBox="0 0 640 400" role="img" aria-label="Schéma animé de l’étape" style={use3d ? { display: "none" } : undefined} />
          <div className="stagectl">
            {S.ctl === "free" && (
              <>
                <label className="rg"><span>Direction de w</span>
                  <input type="range" min={0} max={359} step={1} value={ctl.th} onChange={(e) => onCtl("th", +e.target.value)} />
                  <output>{Math.round(ctl.th)}°</output></label>
                <label className="rg"><span>Position (biais)</span>
                  <input type="range" min={-3} max={3} step={0.05} value={ctl.d} onChange={(e) => onCtl("d", +e.target.value)} />
                  <output>{f2(ctl.d)}</output></label>
              </>
            )}
            {S.ctl === "scale" && (
              <label className="rg"><span>Facteur k</span>
                <input type="range" min={0.5} max={10} step={0.5} value={ctl.k} onChange={(e) => onCtl("k", +e.target.value)} />
                <output>× {ctl.k}</output></label>
            )}
          </div>
          <div className="apbar"><i ref={apFillRef} /></div>
        </div>
      </div>

      <aside className="panel">
        <div className="card">
          <div className="sh"><span>Étape {step + 1} sur {n}</span><span className={`tag ${tagCls(S.tag)}`}>{S.tag}</span></div>
          <div key={step} className="fadein">
            <h2 id="sTitle">{S.t}</h2>
            <div className="sbody">
              {S.b && <div dangerouslySetInnerHTML={{ __html: bodyHtml }} />}
              {S.r && <ul className="rl">{S.r.map((x, i) => <li key={i} style={{ animationDelay: `${i * 120}ms` }}>{x}</li>)}</ul>}
              {S.q && <Quiz key={S.q} q={QUIZ_BY_ID[S.q]} />}
              {won && <p className="win fadein" style={{ color: "var(--ben)", fontWeight: 600 }}>Bravo : 0 erreur sur 12.</p>}
            </div>
          </div>
          <div className="keys">← → étape · R rejouer · Espace pause · A lecture auto</div>
        </div>
        <div className="card">
          <div className="ch">
            <Ico n="target" size={24} />Vous apprendrez
            <small>{lesson.learn.filter(([, a]) => step >= a || doneL).length}/{lesson.learn.length}</small>
          </div>
          <ul className="learn">
            {lesson.learn.map(([x, a], i) => {
              const on = step >= a || doneL;
              return <li key={i} className={on ? `on${a === step && !doneL ? " new" : ""}` : ""}>{x}</li>;
            })}
          </ul>
        </div>
      </aside>

      <div className="bar" role="group" aria-label="Navigation dans la leçon">
        <div className="bar-info">
          <span className="bi-ico"><Ico n="doc" size={24} /></span>
          <div>
            <small>Leçon {rank} sur {TOTAL_LESSONS} · <Ico n="clock" size={14} /> {lesson.min} min</small>
            <b>{lesson.title}</b>
          </div>
        </div>
        <ol className="pills" ref={pillsRef}>
          {lesson.steps.map((x, i) => (
            <li key={i}>
              <button className={`sp ${i === step ? "c" : i < step ? "d" : ""}`} title={x.t} aria-label={`Étape ${i + 1} : ${x.t}`} aria-current={i === step ? "step" : undefined} onClick={() => applyStep(i)}>
                <span className="n">{i + 1}</span>
                {i === step && <span className="lbl">{x.t}</span>}
              </button>
            </li>
          ))}
        </ol>
        <div className="bar-mini"><b>{step + 1}/{n}</b> {S.t}</div>
        <div className="bar-nav">
          <button className="btn" disabled={step === 0 && li === 0 && si === 0} onClick={() => go(-1)} aria-label="Précédent">
            <Ico n="back" size={18} sw={2.2} /><span className="pv">Précédent</span>
          </button>
          <button className="btn pri" onClick={() => go(1)} title={nextLabel} aria-label={nextLabel}>
            {nextShort}<Ico n="chev" size={18} sw={2.2} />
          </button>
        </div>
      </div>
    </div>
  );
}
