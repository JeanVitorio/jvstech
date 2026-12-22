import { aoQuadro, pertoDaTela } from "./util";

interface Brasa {
  x: number;
  y: number;
  vx: number;
  vy: number;
  raio: number;
  vida: number;
  fase: number;
}

// Brasas subindo, em canvas. O cursor abre caminho entre elas.
export function criarBrasas(canvas: HTMLCanvasElement, quantidade = 60) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return () => {};
  const dpr = Math.min(1.5, window.devicePixelRatio || 1);
  let L = 0;
  let A = 0;
  const rato = { x: -999, y: -999 };

  const medir = () => {
    L = canvas.clientWidth;
    A = canvas.clientHeight;
    canvas.width = Math.round(L * dpr);
    canvas.height = Math.round(A * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };

  const nascer = (espalhada: boolean): Brasa => ({
    x: Math.random() * L,
    y: espalhada ? Math.random() * A : A + 20,
    vx: 0,
    vy: -(14 + Math.random() * 46),
    raio: 0.6 + Math.random() ** 3 * 2.6,
    vida: 0.35 + Math.random() * 0.65,
    fase: Math.random() * 6.28,
  });

  medir();
  const total = window.innerWidth <= 760 ? Math.round(quantidade * 0.5) : quantidade;
  const brasas = Array.from({ length: total }, () => nascer(true));

  const aoMover = (e: PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    const r = canvas.getBoundingClientRect();
    rato.x = e.clientX - r.left;
    rato.y = e.clientY - r.top;
  };
  window.addEventListener("pointermove", aoMover, { passive: true });
  window.addEventListener("resize", medir);

  let tempo = 0;
  const parar = aoQuadro((dt) => {
    if (!pertoDaTela(canvas, 0)) return;
    tempo += dt;
    ctx.clearRect(0, 0, L, A);
    ctx.globalCompositeOperation = "lighter";
    for (let i = 0; i < brasas.length; i++) {
      const b = brasas[i];
      if (!b) continue;
      const dx = b.x - rato.x;
      const dy = b.y - rato.y;
      const dist = Math.hypot(dx, dy);
      if (dist < 130 && dist > 0) b.vx += (dx / dist) * (130 - dist) * 2.4 * dt;
      b.vx *= 0.96;
      b.x += (b.vx + Math.sin(tempo * 0.9 + b.fase) * 12) * dt;
      b.y += b.vy * dt;
      if (b.y < -20) brasas[i] = nascer(false);
      const brilho =
        b.vida * (0.55 + 0.45 * Math.sin(tempo * 3 + b.fase * 3)) * Math.min(1, b.y / (A * 0.35));
      if (brilho <= 0.02) continue;
      ctx.fillStyle = `rgba(255, ${120 + Math.round(b.vida * 70)}, 40, ${(brilho * 0.16).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.raio * 4, 0, 6.283);
      ctx.fill();
      ctx.fillStyle = `rgba(255, 206, 140, ${brilho.toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.raio, 0, 6.283);
      ctx.fill();
    }
  });

  return () => {
    parar();
    window.removeEventListener("pointermove", aoMover);
    window.removeEventListener("resize", medir);
  };
}
