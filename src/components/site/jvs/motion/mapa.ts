import { CAPITAIS, ORIGEM, PONTOS, PROPORCAO, type Ponto } from "../brasil/mapa";
import { suave } from "./util";

// Mapa do Brasil em pontos de luz. O fogo sai de Pato Branco, percorre o país e, na segunda
// passada, cada ponto assume a cor da bandeira projetada sobre o mapa.
const longe = (a: Ponto, b: Ponto) => Math.hypot(a.x - b.x, a.y - b.y);
const ALCANCE = Math.max(...PONTOS.map((p) => longe(p, ORIGEM)));

function corDaBandeira({ x, y }: Ponto) {
  // disco e losango centrados no miolo do mapa, nas proporções oficiais (20 x 14 módulos)
  const m = 1 / 17.4;
  const dx = (x - 0.53) / m;
  const dy = (y - PROPORCAO * 0.46) / m;
  if (Math.hypot(dx, dy) < 3.5) {
    const arco = Math.hypot(dx + 2, dy - 7);
    return arco > 7.85 && arco < 8.65 ? "#ffffff" : "#4a5be0";
  }
  return Math.abs(dx) / 8.3 + Math.abs(dy) / 5.3 < 1 ? "#ffcb00" : "#12b85a";
}

const LUZES = PONTOS.map((p, i) => ({
  ...p,
  d: longe(p, ORIGEM) / ALCANCE,
  cor: corDaBandeira(p),
  fase: (i * 2.399) % 6.283,
}));

const ROTAS = CAPITAIS.map((c, i) => ({
  c,
  d: longe(c, ORIGEM) / ALCANCE,
  meio: {
    x: (c.x + ORIGEM.x) / 2 + (c.y - ORIGEM.y) * 0.16,
    y: (c.y + ORIGEM.y) / 2 - Math.abs(c.x - ORIGEM.x) * 0.16 - 0.03,
  },
  fase: (i * 0.618) % 1,
}));

export function criarMapa(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;
  let lado = 0;
  let sx = 0;
  let sy = 0;
  const medir = () => {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const L = canvas.clientWidth;
    const A = canvas.clientHeight;
    canvas.width = Math.round(L * dpr);
    canvas.height = Math.round(A * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    lado = Math.min(L * 0.96, (A * 0.96) / PROPORCAO);
    sx = (L - lado) / 2;
    sy = (A - lado * PROPORCAO) / 2;
  };
  medir();
  const olho = new ResizeObserver(medir);
  olho.observe(canvas);

  // fogo: 0 a 1 acende o país; cores: 0 a 1 troca a brasa pelas cores da bandeira
  const desenhar = (tempo: number, fogo: number, cores: number) => {
    ctx.clearRect(0, 0, canvas.clientWidth, canvas.clientHeight);
    const raio = lado * 0.0052;
    const frente = fogo * 1.12;
    const frenteCor = cores * 1.12;
    for (const l of LUZES) {
      const x = sx + l.x * lado;
      const y = sy + l.y * lado;
      const aceso = suave(0, 0.05, frente - l.d);
      const onda = aceso * (1 - suave(0.04, 0.2, frente - l.d)) * (fogo < 1 ? 1 : 0);
      const pintado = suave(0, 0.04, frenteCor - l.d);
      const pulso = 0.82 + 0.18 * Math.sin(tempo * 1.8 + l.fase + l.d * 9);
      ctx.globalAlpha = 0.17 + aceso * 0.75 * pulso;
      ctx.fillStyle = pintado > 0.5 ? l.cor : aceso > 0.02 ? "#ff8a2b" : "#ffb98a";
      ctx.beginPath();
      ctx.arc(x, y, raio * (1 + aceso * 0.22 + onda * 0.9), 0, 6.283);
      ctx.fill();
    }

    ctx.lineCap = "round";
    const ox = sx + ORIGEM.x * lado;
    const oy = sy + ORIGEM.y * lado;
    for (const r of ROTAS) {
      const t = suave(r.d - 0.12, r.d + 0.06, frente);
      if (t <= 0) continue;
      const mx = sx + r.meio.x * lado;
      const my = sy + r.meio.y * lado;
      const fx = sx + r.c.x * lado;
      const fy = sy + r.c.y * lado;
      const em = (k: number): [number, number] => [
        (1 - k) ** 2 * ox + 2 * (1 - k) * k * mx + k * k * fx,
        (1 - k) ** 2 * oy + 2 * (1 - k) * k * my + k * k * fy,
      ];
      ctx.globalAlpha = 0.5 - cores * 0.22;
      ctx.strokeStyle = "#ffe2b8";
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.moveTo(ox, oy);
      for (let k = 1; k <= 18; k++) ctx.lineTo(...em((k / 18) * t));
      ctx.stroke();
      if (t < 1) continue;
      // um impulso de luz corre pela rota até a capital
      const [px, py] = em((tempo * 0.32 + r.fase) % 1);
      ctx.globalAlpha = 0.95;
      ctx.fillStyle = "#fff3e4";
      ctx.beginPath();
      ctx.arc(px, py, 1.9, 0, 6.283);
      ctx.arc(fx, fy, raio * 1.5, 0, 6.283);
      ctx.fill();
    }

    // a origem pulsa desde o começo
    const bate = (tempo * 0.7) % 1;
    ctx.globalAlpha = (1 - bate) * 0.8;
    ctx.strokeStyle = "#ffb35c";
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(ox, oy, raio * (2 + bate * 8), 0, 6.283);
    ctx.stroke();
    ctx.globalAlpha = 1;
    ctx.fillStyle = "#fff3e4";
    ctx.beginPath();
    ctx.arc(ox, oy, raio * 1.9, 0, 6.283);
    ctx.fill();
  };

  return { desenhar, parar: () => olho.disconnect() };
}
