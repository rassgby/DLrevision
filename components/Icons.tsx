const c = (x: number, y: number, r: number) => `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0`;

const PATHS = {
  book: "M12 7v14M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z",
  check: c(12, 12, 9) + "M8 12.2l3 3 5-6",
  flask: "M10 2v6.5L4.5 19a2 2 0 0 0 1.8 3h11.4a2 2 0 0 0 1.8-3L14 8.5V2M8.5 2h7M7 16h10",
  search: c(11, 11, 7) + "M20 20l-3.5-3.5",
  chev: "M9 6l6 6-6 6",
  back: "M15 6l-6 6 6 6",
  menu: "M4 6h16M4 12h16M4 18h16",
  clock: c(12, 12, 9) + "M12 7v5l3 2",
  doc: "M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8zM14 3v5h5M9 13h6M9 17h6",
  target: c(12, 12, 9) + c(12, 12, 5) + c(12, 12, 1),
  // une icône par séance
  s1: c(6, 6, 2.5) + c(6, 18, 2.5) + c(18, 12, 3) + "M8.2 7.2l7.4 3.6M8.2 16.8l7.4-3.6",
  s2: "M22 17l-8.5-8.5-5 5L2 7M16 17h6v-6",
  s3: "M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7",
  s4: "M12 3l9 5-9 5-9-5zM3 12.5l9 5 9-5M3 17l9 5 9-5",
  s5: "M13 2L4 14h7l-1 8 9-12h-7z",
  s6: "M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z",
  s7: "M5 21V4M5 4h11l-2 4 2 4H5",
} as const;

export type IconName = keyof typeof PATHS;

export function Ico({ n, size = 22, sw = 1.8 }: { n: IconName; size?: number; sw?: number }) {
  return (
    <svg className="ico" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={PATHS[n]} />
    </svg>
  );
}

export const seanceIcon = (si: number): IconName => `s${(si % 7) + 1}` as IconName;
