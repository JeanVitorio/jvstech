import { useEffect, useRef } from "react";
import { Frase } from "./Pecas";
import {
  amortecer,
  aoQuadro,
  pertoDaTela,
  progressoPreso,
  semMovimento,
  suave,
} from "./motion/util";
import { useTextos } from "./textos";

const GARRAS = 5; // a última nasce fora da tela e fecha o canto de baixo
const PONTOS = 16;

// Ruído fixo por ponto: a borda do rasgo sai irregular, e igual a cada quadro.
const ruido = (n: number) => {
  const v = Math.sin(n * 127.1) * 43758.5453;
  return v - Math.floor(v);
};

// As garras riscam a tela de cima para baixo e depois o rasgo se abre até cobrir tudo.
function rasgo(p: number) {
  if (p >= 0.995) return "none";
  const abre = suave(0.34, 1, p);
  const ida: string[] = [];
  const volta: string[] = [];
  for (let g = 0; g < GARRAS; g++) {
    const risco = suave(g * 0.045, 0.24 + g * 0.045, p);
    const topo = 22 + g * 25;
    const comprimento = 124 * risco;
    const direita: string[] = [];
    const esquerda: string[] = [];
    for (let i = 0; i <= PONTOS; i++) {
      const t = i / PONTOS;
      const y = -12 + comprimento * t;
      const x = topo - ((y + 12) / 124) * 26;
      const ponta = Math.sin(Math.PI * t) ** 0.7;
      const fino = ponta * (1.1 + ruido(g * 31 + i) * 0.9) * risco;
      const largo = abre * (25 + ruido(g * 17 + i) * 5 * (1 - abre));
      direita.push(`${(x + fino + largo).toFixed(2)}% ${y.toFixed(2)}%`);
      esquerda.push(`${(x - fino * 0.7 - largo).toFixed(2)}% ${y.toFixed(2)}%`);
    }
    const origem = direita[0] ?? "0% 0%";
    ida.push(...direita, ...esquerda.reverse(), origem);
    volta.unshift(origem);
  }
  return `polygon(${[...ida, ...volta].join(",")})`;
}

export function Garras() {
  const t = useTextos().garras;
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const secao = ref.current;
    const papel = secao?.querySelector<HTMLElement>(".j-garras__papel");
    const brilho = secao?.querySelector<HTMLElement>(".j-garras__brilho");
    if (!secao || !papel || !brilho || semMovimento()) return;
    let p = 0;
    let ultimo = -1;
    const parar = aoQuadro((dt) => {
      if (!pertoDaTela(secao)) return;
      p = amortecer(p, progressoPreso(secao), 0.18, dt);
      if (p === ultimo) return;
      ultimo = p;
      const q = suave(0.1, 0.9, p) * 0.35 + Math.min(1, Math.max(0, (p - 0.1) / 0.72)) * 0.65;
      papel.style.clipPath = rasgo(q);
      brilho.style.clipPath = rasgo(Math.min(0.994, q + 0.03));
      brilho.style.opacity = q > 0.002 ? "1" : "0";
      papel.style.visibility = q > 0.002 ? "visible" : "hidden";
      const tranco = q > 0.02 && q < 0.4 ? Math.sin(q * 160) * (0.4 - q) * 16 : 0;
      secao.style.setProperty("--tranco", `${tranco.toFixed(2)}px`);
    });
    return parar;
  }, []);

  return (
    <section className="j-garras" ref={ref}>
      <div className="j-garras__palco">
        <p className="j-garras__frase">
          <span>
            {t.antes[0]}
            <br />
            {t.antes[1]}
          </span>
        </p>
        <div className="j-garras__brilho" aria-hidden="true" />
        <div className="j-garras__papel">
          <p className="j-garras__frase">
            <span>
              {t.depois[0]}
              <br />
              <Frase texto={t.depois[1] ?? ""} />
            </span>
          </p>
        </div>
      </div>
    </section>
  );
}
