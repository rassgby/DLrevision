"use client";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { Canvas, useFrame } from "@react-three/fiber";
import { Line, OrbitControls } from "@react-three/drei";

/** Une bille qui descend la surface, avec sa trajectoire. */
export type SeriesDef = {
  /** couleur de la trajectoire (et de la bille, sauf `ball`) */
  color: string;
  ball?: string;
  /** rayon de la bille (0,24 par défaut) */
  r?: number;
  /** flèche de plus forte pente au niveau de la bille */
  arrow?: boolean;
};

export type SeriesState = {
  /** positions passées (w₁, w₂) */
  trail: [number, number][];
  /** position actuelle */
  ball: [number, number] | null;
};

export type SurfaceState = {
  /** le coût J(w₁, w₂) */
  f: (x: number, z: number) => number;
  /** change quand la surface doit être recalculée */
  key: string;
  /** une entrée par élément de `series` */
  series: SeriesState[];
  caption?: string;
};

export type CostSurfaceProps = {
  /** lu à chaque image : aucune mise à jour React pendant l'animation */
  getState: () => SurfaceState;
  series: SeriesDef[];
  xr: [number, number];
  zr: [number, number];
  /** taille de la surface dans la scène (largeur, profondeur) */
  size: [number, number];
  /** J à partir duquel la surface est écrêtée, et hauteur correspondante */
  jMax: number;
  hMax: number;
  target?: [number, number];
  labels: { x: string; z: string; y: string };
  camera: [number, number, number];
  lookAt: [number, number, number];
  label: string;
  hint?: string;
  /** légende affichée en bas à gauche */
  legend?: { label: string; color: string }[];
};

const STOPS = ["#0f9488", "#e9d9a8", "#df444b"].map((c) => new THREE.Color(c));
const MAXTRAIL = 1200;

function colorAt(q: number, out: THREE.Color) {
  const u = Math.min(1, Math.max(0, q)) * 2;
  const i = Math.min(1, Math.floor(u));
  return out.copy(STOPS[i]).lerp(STOPS[i + 1], u - i);
}


/** Étiquette de texte : un sprite dessiné sur un canvas 2D (pas de DOM dans la scène). */
function Label({ text, position, color = "#18202e", size = 0.55 }: { text: string; position: [number, number, number]; color?: string; size?: number }) {
  const tex = useMemo(() => {
    const c = document.createElement("canvas");
    const family = getComputedStyle(document.body).getPropertyValue("--font-grotesk").trim() || "sans-serif";
    const SUB = "₀₁₂₃₄₅₆₇₈₉";
    const main = [...text].filter((ch) => !SUB.includes(ch)).join("");
    const sub = [...text].filter((ch) => SUB.includes(ch)).map((ch) => SUB.indexOf(ch)).join("");
    const px = 64, spx = 40, ctx = c.getContext("2d")!;
    ctx.font = `700 ${px}px ${family}`;
    const mw = Math.ceil(ctx.measureText(main).width);
    ctx.font = `700 ${spx}px ${family}`;
    const sw = sub ? Math.ceil(ctx.measureText(sub).width) + 2 : 0;
    const w = mw + sw + 24;
    c.width = w; c.height = px + 36;
    const draw = (str: string, x: number, y: number, size: number) => {
      ctx.font = `700 ${size}px ${family}`;
      ctx.textAlign = "left"; ctx.textBaseline = "middle";
      ctx.lineJoin = "round"; ctx.lineWidth = 12; ctx.strokeStyle = "#f6f2eb"; ctx.strokeText(str, x, y);
      ctx.fillStyle = color; ctx.fillText(str, x, y);
    };
    draw(main, 12, c.height / 2 - 4, px);
    if (sub) draw(sub, 12 + mw + 2, c.height / 2 + 18, spx);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return { t, ratio: c.width / c.height };
  }, [text, color]);
  useEffect(() => () => tex.t.dispose(), [tex]);
  return (
    <sprite position={position} scale={[size * tex.ratio, size, 1]} renderOrder={10}>
      <spriteMaterial map={tex.t} transparent depthTest={false} />
    </sprite>
  );
}

type Map = {
  X: (x: number) => number; Z: (z: number) => number; H: (j: number) => number;
  cx: (x: number) => number; cz: (z: number) => number;
};

/** Objets 3D d'une bille : trajectoire (ligne + points), bille, flèche de pente. */
function makeRunner(def: SeriesDef) {
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(new Float32Array((MAXTRAIL + 1) * 3), 3));
  geo.setDrawRange(0, 0);
  const group = new THREE.Group();
  const line = new THREE.Line(geo, new THREE.LineBasicMaterial({ color: def.color }));
  const pts = new THREE.Points(geo, new THREE.PointsMaterial({ color: def.color, size: 8, sizeAttenuation: false }));
  const r = def.r ?? 0.24;
  const bc = def.ball ?? def.color;
  const ball = new THREE.Mesh(
    new THREE.SphereGeometry(r, 32, 20),
    new THREE.MeshStandardMaterial({ color: bc, roughness: 0.35, emissive: bc, emissiveIntensity: 0.25 }),
  );
  group.add(line, pts, ball);
  let arrow: THREE.ArrowHelper | null = null;
  if (def.arrow) {
    arrow = new THREE.ArrowHelper(new THREE.Vector3(1, 0, 0), new THREE.Vector3(), 1, "#df444b", 0.3, 0.17);
    group.add(arrow);
  }

  const update = (st: SurfaceState, sr: SeriesState | undefined, map: Map, xr: [number, number], zr: [number, number]) => {
    const tp = geo.getAttribute("position") as THREE.BufferAttribute;
    const src = sr ? (sr.trail.length > MAXTRAIL ? sr.trail.slice(-MAXTRAIL) : sr.trail) : [];
    const lift = (x: number, z: number) => map.H(st.f(x, z)) + 0.05;
    let n = 0;
    src.forEach(([x, z]) => { const cx = map.cx(x), cz = map.cz(z); tp.setXYZ(n++, map.X(cx), lift(cx, cz), map.Z(cz)); });
    const b = sr?.ball ?? null;
    if (b) { const cx = map.cx(b[0]), cz = map.cz(b[1]); tp.setXYZ(n++, map.X(cx), lift(cx, cz), map.Z(cz)); }
    tp.needsUpdate = true;
    geo.setDrawRange(0, n);

    ball.visible = !!b;
    if (b) {
      const cx = map.cx(b[0]), cz = map.cz(b[1]);
      ball.position.set(map.X(cx), map.H(st.f(cx, cz)) + r, map.Z(cz));
    }
    if (arrow) {
      let shown = false;
      if (b) {
        const [bx, bz] = b, e = 1e-3;
        const gx = (st.f(bx + e, bz) - st.f(bx - e, bz)) / (2 * e), gz = (st.f(bx, bz + e) - st.f(bx, bz - e)) / (2 * e);
        const gn = Math.hypot(gx, gz);
        const inside = bx >= xr[0] && bx <= xr[1] && bz >= zr[0] && bz <= zr[1];
        if (gn > 1e-3 && inside) {
          // point d'arrivée sur la surface, un peu plus bas dans le sens de la descente
          const step = (0.9 * Math.min(xr[1] - xr[0], zr[1] - zr[0])) / 8;
          const ex = map.cx(bx - (gx / gn) * step), ez = map.cz(bz - (gz / gn) * step);
          const from = new THREE.Vector3(map.X(bx), map.H(st.f(bx, bz)) + r, map.Z(bz));
          const to = new THREE.Vector3(map.X(ex), map.H(st.f(ex, ez)) + r, map.Z(ez));
          const d = to.clone().sub(from), len = d.length();
          if (len > 0.08) {
            arrow.position.copy(from);
            arrow.setDirection(d.normalize());
            arrow.setLength(Math.min(1.5, 0.3 + len * 1.4), 0.4, 0.22);
            shown = true;
          }
        }
      }
      arrow.visible = shown;
    }
  };

  const dispose = () => {
    geo.dispose();
    line.material.dispose();
    pts.material.dispose();
    ball.geometry.dispose();
    ball.material.dispose();
  };
  return { group, update, dispose };
}

function Scene(p: CostSurfaceProps & { capRef: React.RefObject<HTMLDivElement | null> }) {
  const { getState, xr, zr, size, jMax, hMax, target, capRef } = p;
  const [sx, sz] = size;
  const NX = 64;
  const NZ = Math.max(20, Math.round((NX * sz) / sx));
  const GS = 4; // une ligne de grille toutes les GS mailles

  const map = useMemo(() => {
    const xc = (xr[0] + xr[1]) / 2, zc = (zr[0] + zr[1]) / 2;
    return {
      X: (x: number) => ((x - xc) / (xr[1] - xr[0])) * sx,
      Z: (z: number) => ((z - zc) / (zr[1] - zr[0])) * sz,
      H: (j: number) => (Math.min(Math.max(j, 0), jMax) / jMax) * hMax,
      cx: (x: number) => Math.min(xr[1], Math.max(xr[0], x)),
      cz: (z: number) => Math.min(zr[1], Math.max(zr[0], z)),
    };
  }, [xr, zr, sx, sz, jMax, hMax]);

  /* surface */
  const surface = useMemo(() => {
    const g = new THREE.BufferGeometry();
    const n = (NX + 1) * (NZ + 1);
    g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(n * 3), 3));
    g.setAttribute("color", new THREE.BufferAttribute(new Float32Array(n * 3), 3));
    const idx: number[] = [];
    for (let j = 0; j < NZ; j++)
      for (let i = 0; i < NX; i++) {
        const a = j * (NX + 1) + i, b = a + 1, c = a + NX + 1, d = c + 1;
        idx.push(a, c, b, b, c, d);
      }
    g.setIndex(idx);
    return g;
  }, [NX, NZ]);

  /* grille filaire qui épouse la surface */
  const grid = useMemo(() => {
    const g = new THREE.BufferGeometry();
    const rows = Math.floor(NZ / GS) + 1, cols = Math.floor(NX / GS) + 1;
    const segs = rows * NX + cols * NZ;
    g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(segs * 2 * 3), 3));
    return g;
  }, [NX, NZ]);

  /* une bille (et sa trajectoire) par série */
  const runners = useMemo(() => p.series.map(makeRunner), [p.series]);
  useEffect(() => () => runners.forEach((r) => r.dispose()), [runners]);
  useEffect(() => () => { surface.dispose(); grid.dispose(); }, [surface, grid]);

  const keyRef = useRef("");
  const tmp = useMemo(() => new THREE.Color(), []);

  const rebuild = (f: SurfaceState["f"]) => {
    const pos = surface.getAttribute("position") as THREE.BufferAttribute;
    const col = surface.getAttribute("color") as THREE.BufferAttribute;
    const h = new Float32Array((NX + 1) * (NZ + 1));
    for (let j = 0; j <= NZ; j++)
      for (let i = 0; i <= NX; i++) {
        const x = xr[0] + ((xr[1] - xr[0]) * i) / NX, z = zr[0] + ((zr[1] - zr[0]) * j) / NZ;
        const v = j * (NX + 1) + i, y = map.H(f(x, z));
        h[v] = y;
        pos.setXYZ(v, map.X(x), y, map.Z(z));
        colorAt(y / hMax, tmp);
        col.setXYZ(v, tmp.r, tmp.g, tmp.b);
      }
    pos.needsUpdate = col.needsUpdate = true;
    surface.computeVertexNormals();
    const gp = grid.getAttribute("position") as THREE.BufferAttribute;
    let k = 0;
    const put = (a: number, b: number) => {
      gp.setXYZ(k++, pos.getX(a), h[a] + 0.012, pos.getZ(a));
      gp.setXYZ(k++, pos.getX(b), h[b] + 0.012, pos.getZ(b));
    };
    for (let j = 0; j <= NZ; j += GS) for (let i = 0; i < NX; i++) put(j * (NX + 1) + i, j * (NX + 1) + i + 1);
    for (let i = 0; i <= NX; i += GS) for (let j = 0; j < NZ; j++) put(j * (NX + 1) + i, (j + 1) * (NX + 1) + i);
    gp.needsUpdate = true;
  };

  useFrame(() => {
    const st = getState();
    if (st.key !== keyRef.current) { keyRef.current = st.key; rebuild(st.f); }

    runners.forEach((r, i) => r.update(st, st.series[i], map, xr, zr));
    if (capRef.current) capRef.current.textContent = st.caption ?? "";
  });

  const corner = (x: number, z: number): [number, number, number] => [map.X(x), 0, map.Z(z)];
  const base: [number, number, number][] = [
    corner(xr[0], zr[0]), corner(xr[1], zr[0]), corner(xr[1], zr[1]), corner(xr[0], zr[1]), corner(xr[0], zr[0]),
  ];

  return (
    <>
      <ambientLight intensity={1.15} />
      <directionalLight position={[-3, 7, 5]} intensity={1.6} />
      <mesh geometry={surface}>
        <meshStandardMaterial vertexColors roughness={0.9} metalness={0} side={THREE.DoubleSide} />
      </mesh>
      <lineSegments geometry={grid}>
        <lineBasicMaterial color="#18202e" transparent opacity={0.22} />
      </lineSegments>

      <Line points={base} color="#5b6372" lineWidth={1.4} />
      <Line points={[corner(xr[0], zr[0]), [map.X(xr[0]), hMax * 1.1, map.Z(zr[0])]]} color="#5b6372" lineWidth={1.4} />

      {runners.map((r, i) => <primitive key={i} object={r.group} />)}

      {target && (
        <mesh position={[map.X(target[0]), 0.06, map.Z(target[1])]}>
          <sphereGeometry args={[0.1, 20, 14]} />
          <meshStandardMaterial color="#0f9488" />
        </mesh>
      )}

      <Label text={p.labels.x} position={[map.X(xr[1]) + 0.35, 0, map.Z(zr[0])]} />
      <Label text={p.labels.z} position={[map.X(xr[0]), 0, map.Z(zr[1]) + 0.35]} />
      <Label text={p.labels.y} position={[map.X(xr[0]), hMax * 1.1 + 0.3, map.Z(zr[0])]} />
      {target && <Label text="minimum" position={[map.X(target[0]), 0.75, map.Z(target[1])]} color="#0f9488" size={0.3} />}

      <OrbitControls
        makeDefault
        enablePan={false}
        enableZoom={false}
        enableDamping
        minPolarAngle={0.35}
        maxPolarAngle={Math.PI / 2 - 0.06}
        target={p.lookAt}
        onStart={(e) => {
          const el = (e as unknown as { target?: { domElement?: HTMLElement } } | undefined)?.target?.domElement;
          if (el) el.style.touchAction = "pan-y";
        }}
      />
    </>
  );
}

export default function CostSurface(props: CostSurfaceProps) {
  const capRef = useRef<HTMLDivElement>(null);
  return (
    <div className="s3d" role="img" aria-label={props.label}>
      <Canvas
        camera={{ position: props.camera, fov: 38, near: 0.1, far: 100 }}
        dpr={[1, 2]}
        gl={{ antialias: true, alpha: true }}
        onCreated={({ gl }) => { gl.domElement.style.touchAction = "pan-y"; }}
      >
        <Scene {...props} capRef={capRef} />
      </Canvas>
      <div className="s3d-bl">
        {props.legend && (
          <ul className="s3d-legend">
            {props.legend.map((l) => (
              <li key={l.label}><i style={{ background: l.color }} />{l.label}</li>
            ))}
          </ul>
        )}
        <div ref={capRef} className="s3d-cap" />
      </div>
      <span className="s3d-hint">{props.hint ?? "Glissez pour faire tourner"}</span>
    </div>
  );
}
