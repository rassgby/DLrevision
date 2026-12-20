"use client";
import { useMemo } from "react";
import { K } from "@/lib/kit";
import CostSurface, { type SeriesDef, type SurfaceState } from "./CostSurface";

const KAPPA = 10;
const J = (x: number, z: number) => (x * x + KAPPA * z * z) / 2;
const PATH: [number, number][] = K.optimize("gd", { kappa: KAPPA, alpha: 0.17, steps: 30, start: [-3.6, 1.4] });
const KEY = "valley";
const SERIES: SeriesDef[] = [{ color: "#df444b", ball: "#ffc93c", arrow: true }];

/**
 * Séance 2 : la vallée J = (w₁² + 10 w₂²) / 2 et la descente de gradient (α = 0,17),
 * au rythme du temps de la leçon (mêmes 30 pas que la vue de dessus).
 */
export default function ValleyScene({ timeRef }: { timeRef: { current: number } }) {
  const getState = useMemo(
    () => (): SurfaceState => {
      const u = Math.min(30, Math.max(0, timeRef.current - 0.8) * 4);
      const k = Math.min(29, Math.floor(u)), f = u - k;
      const a = PATH[k], b = PATH[k + 1];
      return {
        f: J,
        key: KEY,
        series: [{ trail: PATH.slice(0, k + 1), ball: [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f] }],
      };
    },
    [timeRef],
  );
  return (
    <CostSurface
      getState={getState}
      series={SERIES}
      xr={[-4, 4]}
      zr={[-2, 2]}
      size={[8, 4]}
      jMax={30}
      hMax={2.6}
      target={[0, 0]}
      labels={{ x: "w₁", z: "w₂", y: "J" }}
      camera={[-5.0, 9.2, 8.0]}
      lookAt={[0, 0.2, 0]}
      label="Surface du coût J en relief, avec une bille qui descend la vallée par descente de gradient"
    />
  );
}
