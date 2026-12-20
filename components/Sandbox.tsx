"use client";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import dynamic from "next/dynamic";
import { s1 } from "@/lib/data";
import { tex } from "@/lib/tex";
import { burstAt } from "@/lib/confetti";
import { supportsWebGL } from "@/lib/webgl";
import type { SeriesDef, SurfaceState } from "./three/CostSurface";

/* three.js n'est téléchargé que si l'on passe en relief 3D */
const CostSurface = dynamic(() => import("./three/CostSurface"), {
  ssr: false,
  loading: () => <div className="s3d-loading">Chargement de la 3D…</div>,
});
const noop = () => () => {};
const SERIES: SeriesDef[] = [{ color: "#df444b", ball: "#ffc93c", arrow: true }];

const { DEFS, TUM, XOR, plot, params, fromW, sig, f2 } = s1;

type Pt = [number, number, number];
type SB = {
  pts: Pt[]; w1: number; w2: number; b: number; it: number; run: boolean; cls: number;
  raf: number; trail: number[][]; hist: number[]; fr: number; newI: number; won: number; t: number;
  path3: [number, number][];
};

const NOTE =
  "À chaque itération : $w := w - \\alpha\\,\\partial J/\\partial w$ et $b := b - \\alpha\\,\\partial J/\\partial b$, avec la log-loss. Les traits pâles montrent les positions précédentes de la droite. Sur le XOR, le coût stagne : une droite ne suffit pas.";

export default function Sandbox() {
  const sb = useRef<SB>({
    pts: TUM.map((p: number[]) => p.slice() as Pt), w1: 0.3, w2: -0.6, b: 1, it: 0, run: false, cls: 1,
    raf: 0, trail: [], hist: [], fr: 0, newI: -1, won: 0, t: 0, path3: [],
  });
  const svgRef = useRef<SVGSVGElement>(null);
  const lossRef = useRef<SVGSVGElement>(null);
  const thRef = useRef<HTMLInputElement>(null);
  const dRef = useRef<HTMLInputElement>(null);
  const kRef = useRef<HTMLInputElement>(null);
  const oThRef = useRef<HTMLOutputElement>(null);
  const oDRef = useRef<HTMLOutputElement>(null);
  const oKRef = useRef<HTMLOutputElement>(null);
  const itRef = useRef<HTMLElement>(null);
  const jRef = useRef<HTMLElement>(null);
  const misRef = useRef<HTMLElement>(null);
  const alphaRef = useRef(0.1);

  const [running, setRunning] = useState(false);
  const [data, setData] = useState("tum");
  const [cls, setCls] = useState(1);
  const [view, setView] = useState<"2d" | "3d">("2d");
  const webgl = useSyncExternalStore(noop, supportsWebGL, () => false);

  const cost = () => {
    const s = sb.current;
    let J = 0;
    s.pts.forEach(([x, y, l]) => {
      const a = Math.min(1 - 1e-9, Math.max(1e-9, sig(s.w1 * x + s.w2 * y + s.b)));
      J -= l * Math.log(a) + (1 - l) * Math.log(1 - a);
    });
    return s.pts.length ? J / s.pts.length : NaN;
  };

  /* état lu à chaque image par la vue 3D : J(w₁, w₂) à b fixé, et la bille */
  const surfaceState = (): SurfaceState => {
    const s = sb.current, pts = s.pts, b = s.b;
    const f = (w1: number, w2: number) => {
      if (!pts.length) return 0;
      let J = 0;
      for (const [x, y, l] of pts) {
        const a = Math.min(1 - 1e-9, Math.max(1e-9, sig(w1 * x + w2 * y + b)));
        J -= l * Math.log(a) + (1 - l) * Math.log(1 - a);
      }
      return J / pts.length;
    };
    const sum = pts.reduce((a, p) => a + p[0] * 3 + p[1] * 7 + p[2], 0);
    return {
      f,
      key: `${pts.length}|${sum.toFixed(2)}|${b.toFixed(2)}`,
      series: [{ trail: s.path3, ball: [s.w1, s.w2] }],
      caption: `Coupe à b = ${f2(b)} fixé : la surface bouge quand b change`,
    };
  };

  const draw = () => {
    const s = sb.current;
    const r = plot(s.pts, s.w1, s.w2, s.b, { trail: s.trail, newI: s.newI, t: s.run ? s.t : undefined });
    if (svgRef.current)
      svgRef.current.innerHTML = (DEFS + r.svg).replace(/id="/g, 'id="s').replace(/url\(#/g, "url(#s");
    if (misRef.current) misRef.current.textContent = s.pts.length ? `${r.mis} / ${s.pts.length}` : "—";
    if (itRef.current) itRef.current.textContent = String(s.it);
    const J = cost();
    if (jRef.current) jRef.current.textContent = isNaN(J) ? "—" : J.toFixed(3);
    const f = fromW(s.w1, s.w2, s.b);
    if (thRef.current) thRef.current.value = String(f.th);
    if (oThRef.current) oThRef.current.textContent = Math.round(f.th) + "°";
    if (dRef.current) dRef.current.value = String(f.d);
    if (oDRef.current) oDRef.current.textContent = f2(f.d);
    if (kRef.current) kRef.current.value = String(f.k);
    if (oKRef.current) oKRef.current.textContent = f.k.toFixed(1);
    const h = s.hist, mx = Math.max(0.5, ...h);
    let pl = "";
    h.forEach((v, i) => (pl += (i ? "L" : "M") + (10 + (i / Math.max(1, h.length - 1)) * 280).toFixed(1) + "," + (98 - (v / mx) * 80).toFixed(1)));
    if (lossRef.current)
      lossRef.current.innerHTML = `<text x="10" y="16" class="sm">Coût J</text><text x="290" y="16" class="sm e">${h.length ? "itération " + s.it : "lancez la descente"}</text><line x1="10" x2="290" y1="98" y2="98" stroke="var(--line)"/>${pl ? `<path d="${pl}" fill="none" stroke="var(--blue)" stroke-width="2.4"/><circle cx="290" cy="${(98 - (h[h.length - 1] / mx) * 80).toFixed(1)}" r="4" fill="var(--sun)" stroke="var(--ink)"/>` : ""}`;
    return r;
  };

  const step = () => {
    const s = sb.current, m = s.pts.length, al = alphaRef.current;
    if (!m) return;
    for (let n = 0; n < 8; n++) {
      let g1 = 0, g2 = 0, gb = 0;
      s.pts.forEach(([x, y, l]) => {
        const dz = sig(s.w1 * x + s.w2 * y + s.b) - l;
        g1 += dz * x; g2 += dz * y; gb += dz;
      });
      s.w1 -= (al * g1) / m; s.w2 -= (al * g2) / m; s.b -= (al * gb) / m; s.it++;
    }
  };

  const toggle = (v: boolean) => {
    const s = sb.current;
    s.run = v;
    setRunning(v);
    cancelAnimationFrame(s.raf);
    if (v) {
      s.newI = -1;
      if (!s.it) { s.hist = [cost()]; s.won = 0; }
      if (!s.path3.length) s.path3 = [[s.w1, s.w2]];
      s.raf = requestAnimationFrame(loop);
    } else {
      s.trail = [];
      draw();
    }
  };

  function loop() {
    const s = sb.current;
    if (!s.run) return;
    step(); s.fr++; s.t += 1 / 60;
    if (s.fr % 6 === 0) { s.trail.push([s.w1, s.w2, s.b]); if (s.trail.length > 8) s.trail.shift(); }
    if (s.fr % 4 === 0) { s.path3.push([s.w1, s.w2]); if (s.path3.length > 900) s.path3 = s.path3.filter((_, i) => i % 2 === 0); }
    if (s.fr % 3 === 0) { s.hist.push(cost()); if (s.hist.length > 240) s.hist = s.hist.filter((_, i) => i % 2 === 0); }
    const r = draw();
    if (r.mis === 0 && s.pts.length && !s.won) { s.won = 1; burstAt(svgRef.current); }
    if (s.it >= 20000) { toggle(false); return; }
    s.raf = requestAnimationFrame(loop);
  }

  const clear = () => { const s = sb.current; s.it = 0; s.hist = []; s.trail = []; s.won = 0; s.path3 = []; };

  const reset = () => {
    toggle(false);
    Object.assign(sb.current, { w1: 0.3, w2: -0.6, b: 1 });
    clear();
    draw();
  };

  const onSlider = () => {
    toggle(false);
    const p = params(+thRef.current!.value, +dRef.current!.value, +kRef.current!.value);
    Object.assign(sb.current, p);
    sb.current.newI = -1;
    sb.current.path3 = [];
    draw();
  };

  const pickData = (d: string) => {
    toggle(false);
    const s = sb.current;
    s.pts = (d === "tum" ? TUM.map((p: number[]) => p.slice()) : d === "xor" ? XOR.map((p: number[]) => p.slice()) : []) as Pt[];
    clear();
    s.newI = -1;
    setData(d);
    draw();
  };

  const onPlane = (e: React.MouseEvent<SVGSVGElement>) => {
    const sv = e.currentTarget, s = sb.current, pt = sv.createSVGPoint();
    pt.x = e.clientX; pt.y = e.clientY;
    const q = pt.matrixTransform(sv.getScreenCTM()!.inverse());
    const x = (q.x - 60) / 50, y = (350 - q.y) / 50;
    if (x < 0 || x > 6 || y < 0 || y > 6) return;
    const k = s.pts.findIndex((p) => Math.hypot(p[0] - x, p[1] - y) < 0.25);
    if (k >= 0) { s.pts.splice(k, 1); s.newI = -1; }
    else { s.pts.push([+x.toFixed(2), +y.toFixed(2), s.cls]); s.newI = s.pts.length - 1; }
    clear();
    if (!s.run) draw();
  };

  useEffect(() => {
    const s = sb.current;
    draw();
    return () => { s.run = false; cancelAnimationFrame(s.raf); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <main className="wrap">
      <div className="sbw">
        <section className="card">
          <div className="crumb">Bac à sable</div>
          <div className="lh"><h1>Réglez le neurone vous-même</h1></div>
          <p className="lede">Cliquez dans le plan pour ajouter une tumeur, cliquez sur un point pour l’enlever. Réglez w et b à la main, ou lancez la descente de gradient et regardez la droite chercher sa place.</p>
          {webgl && (
            <div className="seg" role="group" aria-label="Type de vue">
              <button aria-pressed={view === "2d"} onClick={() => setView("2d")}>Plan des données</button>
              <button aria-pressed={view === "3d"} onClick={() => setView("3d")}>Surface de coût 3D</button>
            </div>
          )}
          <div className="stage">
            {view === "3d" && webgl && (
              <CostSurface
                getState={surfaceState}
                series={SERIES}
                xr={[-5, 5]}
                zr={[-5, 5]}
                size={[6.4, 6.4]}
                jMax={3}
                hMax={2.4}
                labels={{ x: "w₁", z: "w₂", y: "J" }}
                camera={[-5.2, 8.2, 8.4]}
                lookAt={[0, 0.3, 0]}
                label="Surface du coût J en fonction de w₁ et w₂ (b fixé), avec la position actuelle de la droite"
              />
            )}
            <svg id="sbx" ref={svgRef} viewBox="0 0 640 400" role="img" aria-label="Plan des données avec la frontière de décision" onClick={onPlane} style={view === "3d" && webgl ? { display: "none" } : undefined} />
            <div className="stagectl">
              <label className="rg"><span>Direction de w</span><input ref={thRef} type="range" min={0} max={359} step={1} defaultValue={0} onChange={onSlider} /><output ref={oThRef} /></label>
              <label className="rg"><span>Position</span><input ref={dRef} type="range" min={-3} max={3} step={0.05} defaultValue={0} onChange={onSlider} /><output ref={oDRef} /></label>
              <label className="rg"><span>Facteur k</span><input ref={kRef} type="range" min={0.2} max={10} step={0.1} defaultValue={1} onChange={onSlider} /><output ref={oKRef} /></label>
            </div>
          </div>
          {view === "3d" && webgl && <p className="small">La surface montre le coût pour chaque (w₁, w₂), b restant fixe. Repassez au plan des données pour ajouter ou retirer des points.</p>}
        </section>
        <aside className="card">
          <div className="ch">Données</div>
          <div className="seg">
            {[["tum", "Tumeurs"], ["xor", "XOR"], ["vide", "Vider"]].map(([d, l]) => (
              <button key={d} aria-pressed={data === d} onClick={() => pickData(d)}>{l}</button>
            ))}
          </div>
          <div className="ch">Un clic ajoute une tumeur…</div>
          <div className="seg">
            {[[0, "bénigne"], [1, "maligne"]].map(([c, l]) => (
              <button key={c} aria-pressed={cls === c} onClick={() => { sb.current.cls = +c; setCls(+c); }}>{l}</button>
            ))}
          </div>
          <div className="ch">Descente de gradient <span className="small">(aperçu de la séance 2)</span></div>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
            <button className="btn pri" onClick={() => toggle(!sb.current.run)}>{running ? "Arrêter" : "Lancer"}</button>
            <button className="btn" onClick={reset}>Réinitialiser w et b</button>
            <label className="small">α{" "}
              <select defaultValue="0.1" onChange={(e) => (alphaRef.current = +e.target.value)}>
                <option>0.03</option><option>0.1</option><option>0.3</option><option>1</option>
              </select>
            </label>
          </div>
          <div className="stats">
            <div><span>Itération</span><b ref={itRef}>0</b></div>
            <div><span>Coût J</span><b ref={jRef}>—</b></div>
            <div><span>Mal classés</span><b ref={misRef}>—</b></div>
          </div>
          <svg id="sbLoss" ref={lossRef} viewBox="0 0 300 110" role="img" aria-label="Courbe du coût J au fil des itérations" />
          <p className="small" dangerouslySetInnerHTML={{ __html: tex(NOTE) }} />
        </aside>
      </div>
    </main>
  );
}
