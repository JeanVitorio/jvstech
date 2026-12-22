import nuvem1 from "@/assets/cena/nuvem-1.webp";
import nuvem2 from "@/assets/cena/nuvem-2.webp";
import nuvem3 from "@/assets/cena/nuvem-3.webp";
import nuvem4 from "@/assets/cena/nuvem-4.webp";
import nuvem6 from "@/assets/cena/nuvem-6.webp";
import nuvem7 from "@/assets/cena/nuvem-7.webp";

const ARQUIVOS = {
  1: { src: nuvem1, p: 240 / 1110 },
  2: { src: nuvem2, p: 211 / 350 },
  3: { src: nuvem3, p: 369 / 705 },
  4: { src: nuvem4, p: 255 / 434 },
  6: { src: nuvem6, p: 246 / 1208 },
  7: { src: nuvem7, p: 210 / 279 },
} as const;

// [arquivo, x (fração da largura), y (centro, fração da altura), largura (unidades), espelhada, opacidade]
type Nuvem = [keyof typeof ARQUIVOS, number, number, number, (0 | 1)?, number?];

interface Camada {
  vel: number;
  computador: Nuvem[];
  celular: Nuvem[];
}

const CENA = {
  fundo: {
    vel: 0.32,
    computador: [
      [2, 0.05, 0.34, 11, 1, 0.75],
      [7, 0.8, 0.2, 9, 0, 0.6],
      [4, 0.9, 0.42, 12, 0, 0.75],
      [1, 0.62, 0.36, 18, 0, 0.5],
      [7, 0.2, 0.17, 6, 1, 0.45],
    ],
    celular: [
      [2, -0.12, 0.24, 34, 1, 0.7],
      [7, 0.7, 0.16, 22, 0, 0.55],
      [4, 0.78, 0.42, 26, 0, 0.7],
    ],
  },
  horizonte: {
    vel: 0.55,
    computador: [
      [3, -0.05, 0.56, 33],
      [6, 0.16, 0.7, 74],
      [1, 0.6, 0.64, 52, 1],
      [4, 0.86, 0.55, 19, 1],
    ],
    celular: [
      [3, -0.36, 0.46, 78],
      [6, 0.04, 0.55, 150],
      [1, 0.52, 0.49, 110, 1],
    ],
  },
  frente: {
    vel: 0.95,
    computador: [
      [6, 0.3, 0.85, 72, 1],
      [1, -0.2, 0.9, 80],
      [3, 0.74, 0.8, 36, 1],
      [7, 0.06, 0.76, 13],
      [2, 0.5, 0.98, 30],
    ],
    celular: [
      [6, -0.3, 0.6, 160, 1],
      [3, 0.56, 0.58, 82, 1],
      [1, 0.2, 0.74, 170],
      [4, -0.2, 0.86, 80],
    ],
  },
  muro: {
    vel: 0.5,
    computador: [
      [3, -0.05, 0.17, 70],
      [4, 0.6, 0.15, 52, 1],
      [6, -0.3, 0.42, 160, 1],
      [1, 0.36, 0.47, 140],
      [3, 0.42, 0.66, 80, 1],
      [6, -0.2, 0.78, 170],
    ],
    celular: [
      [3, -0.4, 0.14, 150],
      [4, 0.45, 0.12, 110, 1],
      [6, -1, 0.38, 320, 1],
      [1, -0.3, 0.44, 280],
      [3, 0.1, 0.62, 170, 1],
      [6, -0.6, 0.76, 330],
    ],
  },
  final: {
    vel: 0.6,
    computador: [
      [3, -0.06, 0.66, 40],
      [6, 0.34, 0.8, 84, 1],
      [4, 0.8, 0.66, 30, 1],
      [1, -0.1, 0.9, 90],
      [1, 0.56, 0.93, 80, 1],
    ],
    celular: [
      [3, -0.3, 0.8, 100],
      [6, 0, 0.9, 190, 1],
      [4, 0.6, 0.79, 70, 1],
    ],
  },
} satisfies Record<string, Camada>;

export function Nuvens({ camada }: { camada: keyof typeof CENA }) {
  const { vel, computador, celular }: Camada = CENA[camada];
  const todas = [
    ...computador.map((n) => ({ n, tela: "computador" })),
    ...celular.map((n) => ({ n, tela: "celular" })),
  ];
  return (
    <>
      {todas.map(({ n: [arquivo, x, y, largura, espelhada, opacidade], tela }, i) => (
        <div
          key={i}
          hidden
          className={espelhada ? "j-nuvem j-nuvem--vira" : "j-nuvem"}
          data-tela={tela}
          data-x={x}
          data-y={y}
          data-largura={largura}
          data-proporcao={ARQUIVOS[arquivo].p}
          data-vel={vel}
          style={opacidade ? { opacity: opacidade } : undefined}
        >
          <img src={ARQUIVOS[arquivo].src} alt="" decoding="async" draggable={false} />
        </div>
      ))}
    </>
  );
}
