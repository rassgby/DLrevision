type Part = { x: number; y: number; vx: number; vy: number; r: number; vr: number; s: number; c: string; l: number };

let cv: HTMLCanvasElement | null = null;
let cx: CanvasRenderingContext2D | null = null;
let parts: Part[] = [];
let raf = 0;

function fit() {
  if (!cv) return;
  cv.width = innerWidth * devicePixelRatio;
  cv.height = innerHeight * devicePixelRatio;
}

function ensure() {
  if (cv) return;
  cv = document.createElement("canvas");
  cv.id = "fx";
  cv.setAttribute("aria-hidden", "true");
  document.body.appendChild(cv);
  cx = cv.getContext("2d");
  fit();
  addEventListener("resize", fit);
}

function frame() {
  if (!cv || !cx) return;
  const d = devicePixelRatio;
  cx.clearRect(0, 0, cv.width, cv.height);
  parts = parts.filter((p) => p.l > 0);
  parts.forEach((p) => {
    p.x += p.vx; p.y += p.vy; p.vy += 0.28; p.vx *= 0.985; p.r += p.vr; p.l -= 0.012;
    cx!.save();
    cx!.globalAlpha = Math.min(1, p.l * 2);
    cx!.translate(p.x * d, p.y * d);
    cx!.rotate(p.r);
    cx!.fillStyle = p.c;
    cx!.fillRect((-p.s * d) / 2, (-p.s * d) / 4, p.s * d, (p.s * d) / 2);
    cx!.restore();
  });
  raf = parts.length ? requestAnimationFrame(frame) : 0;
  if (!parts.length) cx.clearRect(0, 0, cv.width, cv.height);
}

export function confetti(x: number, y: number, n = 60) {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  ensure();
  const C = ["#2b59e0", "#ffc93c", "#0f9488", "#df444b", "#7d9cff"];
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2, v = 4 + Math.random() * 7;
    parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 5, r: Math.random() * 6.28, vr: (Math.random() - 0.5) * 0.4, s: 5 + Math.random() * 5, c: C[i % 5], l: 1 });
  }
  if (!raf) raf = requestAnimationFrame(frame);
}

export const burstAt = (el: Element | null) => {
  if (!el) return;
  const r = el.getBoundingClientRect();
  confetti(r.left + r.width / 2, r.top + r.height / 2);
};
