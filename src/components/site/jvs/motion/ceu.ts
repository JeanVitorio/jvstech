import { CONSTELACOES, ESTRELAS } from "../brasil/estrelas";
import { amortecer, aoQuadro, pertoDaTela, semMovimento } from "./util";

// O céu da bandeira: as 27 estrelas oficiais em tamanho de tela, entre estrelas de fundo.
// A constelação escolhida se liga por linhas e mostra o nome.
interface Fundo {
  x: number;
  y: number;
  r: number;
  prof: number;
  fase: number;
}

const FUNDO: Fundo[] = Array.from({ length: 240 }, () => ({
  x: Math.random(),
  y: Math.random(),
  r: 0.4 + Math.random() ** 4 * 1.3,
  prof: 0.2 + Math.random() * 0.8,
  fase: Math.random() * 6.28,
}));

export function criarCeu(canvas: HTMLCanvasElement, nomes: string[], escolhida: () => number) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return () => {};
  let L = 0;
  let A = 0;
  let celular = false;
  const medir = () => {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    L = canvas.clientWidth;
    A = canvas.clientHeight;
    celular = window.innerWidth <= 960;
    canvas.width = Math.round(L * dpr);
    canvas.height = Math.round(A * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  medir();
  const olho = new ResizeObserver(medir);
  olho.observe(canvas);

  const alvo = { x: 0, y: 0 };
  const rato = { x: 0, y: 0 };
  const mover = (e: PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    alvo.x = (e.clientX / window.innerWidth) * 2 - 1;
    alvo.y = (e.clientY / window.innerHeight) * 2 - 1;
  };
  window.addEventListener("pointermove", mover, { passive: true });

  const forca = CONSTELACOES.map(() => 0);
  let tempo = 0;
  let cadente = -2; // segundos até a próxima estrela cadente quando negativo

  const estrela = (x: number, y: number, r: number, luz: number) => {
    const g = ctx.createRadialGradient(x, y, 0, x, y, r * 6);
    g.addColorStop(0, `rgba(255, 214, 160, ${(0.5 * luz).toFixed(3)})`);
    g.addColorStop(1, "rgba(255, 140, 50, 0)");
    ctx.fillStyle = g;
    ctx.fillRect(x - r * 6, y - r * 6, r * 12, r * 12);
    ctx.fillStyle = `rgba(255, 248, 236, ${luz.toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, 6.283);
    ctx.fill();
  };

  const desenhar = (dt: number) => {
    tempo += dt;
    rato.x = amortecer(rato.x, alvo.x, 0.05, dt);
    rato.y = amortecer(rato.y, alvo.y, 0.05, dt);
    ctx.clearRect(0, 0, L, A);
    for (const f of FUNDO) {
      ctx.fillStyle = `rgba(255, 232, 205, ${(0.22 + 0.3 * (0.5 + 0.5 * Math.sin(tempo * 1.3 + f.fase)) * f.prof).toFixed(3)})`;
      const x = (f.x * L - rato.x * 14 * f.prof + tempo * 1.6 * f.prof) % L;
      ctx.beginPath();
      ctx.arc(x, f.y * A - rato.y * 9 * f.prof, f.r, 0, 6.283);
      ctx.fill();
    }

    // o disco da bandeira fica embaixo do título; no celular, no fundo da tela
    const raio = celular ? Math.min(L * 0.62, A * 0.36) : Math.min(L * 0.23, A * 0.5);
    const cx = (celular ? L * 0.5 : L * 0.23) - rato.x * 22;
    const cy = (celular ? A * 0.52 : A * 0.6) - rato.y * 14;
    const geral = celular ? 0.45 : 1;
    const onde = (i: number): [number, number] => {
      const e = ESTRELAS[i] ?? [0, 0, 0];
      return [cx + e[0] * raio, cy + e[1] * raio];
    };

    const atual = escolhida();
    const acesa = new Map<number, number>();
    CONSTELACOES.forEach((ligas, c) => {
      const f = amortecer(forca[c] ?? 0, c === atual ? 1 : 0, 0.06, dt);
      forca[c] = f;
      if (f < 0.01) return;
      let topo: [number, number] = [0, Infinity];
      ctx.strokeStyle = `rgba(255, 179, 92, ${(0.75 * f * geral).toFixed(3)})`;
      ctx.lineWidth = 1.3;
      for (const [a, b] of ligas) {
        const [x1, y1] = onde(a);
        const [x2, y2] = onde(b);
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x1 + (x2 - x1) * f, y1 + (y2 - y1) * f);
        ctx.stroke();
        for (const i of [a, b]) {
          acesa.set(i, f);
          const p = onde(i);
          if (p[1] < topo[1]) topo = p;
        }
      }
      if (celular) return;
      ctx.fillStyle = `rgba(255, 179, 92, ${(f * geral).toFixed(3)})`;
      ctx.font = '400 12.5px "Plex Mono JVS", monospace';
      ctx.textAlign = "center";
      ctx.fillText(nomes[c] ?? "", topo[0], topo[1] - 20);
    });
    ESTRELAS.forEach(([, , b], i) => {
      const [x, y] = onde(i);
      const f = acesa.get(i) ?? 0;
      const pisca = 0.8 + 0.2 * Math.sin(tempo * 2 + i * 1.9);
      estrela(x, y, b * (1.9 + f * 1.5), Math.min(1, (0.55 + f * 0.45) * pisca) * geral);
    });

    cadente += dt;
    if (cadente > 0) {
      const t = cadente / 0.9;
      const x = L * (0.35 + 0.6 * ((Math.floor(tempo) * 0.37) % 1)) + t * L * 0.22;
      const y = A * 0.08 + t * A * 0.2;
      const rastro = ctx.createLinearGradient(x, y, x - L * 0.1, y - A * 0.09);
      const luz = Math.sin(Math.min(1, t) * Math.PI);
      rastro.addColorStop(0, `rgba(255, 240, 215, ${luz.toFixed(3)})`);
      rastro.addColorStop(1, "rgba(255, 150, 60, 0)");
      ctx.strokeStyle = rastro;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x - L * 0.1, y - A * 0.09);
      ctx.stroke();
      if (t >= 1) cadente = -5 - Math.random() * 5;
    }
  };

  let parar = () => {};
  if (semMovimento()) {
    cadente = -Infinity;
    for (let i = 0; i < 90; i++) desenhar(0.05);
  } else parar = aoQuadro((dt) => pertoDaTela(canvas, 0) && desenhar(dt));
  return () => {
    parar();
    olho.disconnect();
    window.removeEventListener("pointermove", mover);
  };
}
