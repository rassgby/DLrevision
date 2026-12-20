"use client";
import { useMemo } from "react";
import { K } from "@/lib/kit";
import CostSurface, { type SeriesDef, type SurfaceState } from "./CostSurface";

const KAPPA = 25;
const STEPS = 40;
const J = (x: number, z: number) => (x * x + KAPPA * z * z) / 2;

/** Mêmes optimiseurs, réglages et point de départ que la vue de dessus de la leçon. */
const OPT = [
  { kind: "gd", alpha: 0.075, label: "simple", color: "#5b6372" },
  { kind: "mom", alpha: 0.2, label: "Momentum", color: "#0f9488" },
  { kind: "rms", alpha: 0.2, label: "RMSProp", color: "#b7791f" },
  { kind: "adam", alpha: 0.5, label: "Adam", color: "#2b59e0" },
] as const;

const PATHS: [number, number][][] = OPT.map((o) =>
  K.optimize(o.kind, { kappa: KAPPA, alpha: o.alpha, steps: STEPS, start: [-3.6, 1.2] }),
);
const SERIES: SeriesDef[] = OPT.map((o) => ({ color: o.color, r: 0.2 }));
const LEGEND = OPT.map((o) => ({ label: o.label, color: o.color }));

/**
 * Séance 5 : quatre billes sur la même vallée J = (w₁² + 25 w₂²) / 2,
 * une par optimiseur, au rythme du temps de la leçon (40 itérations).
 */
export default function RaceScene({ timeRef }: { timeRef: { current: number } }) {
  const getState = useMemo(
    () => (): SurfaceState => {
      const u = Math.min(STEPS, Math.max(0, timeRef.current - 0.4) * 6);
      const k = Math.min(STEPS - 1, Math.floor(u)), f = u - k;
      return {
        f: J,
        key: "race",
        series: PATHS.map((p) => {
          const a = p[k], b = p[k + 1];
          return { trail: p.slice(0, k + 1), ball: [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f] };
        }),
      };
    },
    [timeRef],
  );
  return (
    <CostSurface
      getState={getState}
      series={SERIES}
      legend={LEGEND}
      xr={[-4, 4]}
      zr={[-1.6, 1.6]}
      size={[8, 3.2]}
      jMax={32}
      hMax={2.6}
      target={[0, 0]}
      labels={{ x: "w₁", z: "w₂", y: "J" }}
      camera={[-5.0, 9.2, 8.0]}
      lookAt={[0, 0.2, 0]}
      label="Surface du coût J en relief, avec quatre billes qui descendent la même vallée : descente simple, Momentum, RMSProp et Adam"
    />
  );
}
