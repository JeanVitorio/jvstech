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
