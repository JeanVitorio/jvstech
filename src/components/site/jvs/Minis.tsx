import type { CSSProperties } from "react";
import ilha from "@/assets/cena/ilha.webp";

// Pequenas cenas dos serviços, todas em CSS (ver minis.css).

// Radar: a varredura passa e acende quem tem motivo para comprar.
const ALVOS: Array<[x: number, y: number, giro: number]> = [
  [64, 26, 0.09],
  [78, 58, 0.29],
  [56, 80, 0.46],
  [27, 66, 0.66],
  [31, 30, 0.86],
];

export const MiniRadar = () => (
  <div className="j-mini j-mini--radar">
    <div>
      <i />
      <i />
      <i />
      <u />
      {ALVOS.map(([x, y, giro]) => (
        <b key={x} style={{ left: `${x}%`, top: `${y}%`, animationDelay: `${(giro - 1) * 5}s` }} />
      ))}
    </div>
  </div>
);

// Mesa de corte: a agulha anda na linha do tempo e a tela troca a cada corte.
export const MiniVideo = () => (
  <div className="j-mini j-mini--video">
    <div className="j-corte__tela">
      <img src={ilha} alt="" loading="lazy" />
      <span />
    </div>
    <div className="j-corte__linha">
      <p>
        <i style={{ flex: 24 }} />
        <i style={{ flex: 26 }} />
        <i style={{ flex: 20 }} />
        <i style={{ flex: 30 }} />
      </p>
      <p>
        <i style={{ flex: 38 }} />
        <i style={{ flex: 62 }} />
      </p>
      <b />
    </div>
  </div>
);

// Antes e depois: a mesma imagem, crua de um lado e tratada do outro.
export const MiniImagem = () => (
  <div className="j-mini j-mini--imagem">
    <img src={ilha} alt="" loading="lazy" />
    <div>
      <img src={ilha} alt="" loading="lazy" />
    </div>
    <b />
  </div>
);

// Três versões disputam; a que o público escolhe cresce.
export const MiniCriativo = () => (
  <div className="j-mini j-mini--criativo">
    {[0.42, 1, 0.3].map((forca, i) => (
      <div key={forca} style={{ "--forca": forca, "--i": i } as CSSProperties}>
        <u />
        <s />
        <s />
        <p>
          <b />
        </p>
      </div>
    ))}
  </div>
);

export const MiniAlvo = ({ texto }: { texto: string }) => (
  <div className="j-mini j-mini--alvo">
    <i />
    <i />
    <i />
    <span>{texto}</span>
    <svg viewBox="0 0 20 20">
      <path d="M2 1.5 17.5 9l-6.6 1.9L8 17.5z" />
    </svg>
  </div>
);
