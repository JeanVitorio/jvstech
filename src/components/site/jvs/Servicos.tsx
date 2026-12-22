import type { CSSProperties, ReactNode } from "react";
import { Frase } from "./Pecas";

const MiniSite = () => (
  <div className="j-mini j-mini--site">
    <div>
      <b />
      <s />
      <s />
      <u />
      <b />
      <s />
      <u />
    </div>
  </div>
);

const MiniAlvo = () => (
  <div className="j-mini j-mini--alvo">
    <i />
    <i />
    <i />
    <span>Quero</span>
    <svg viewBox="0 0 20 20">
      <path d="M2 1.5 17.5 9l-6.6 1.9L8 17.5z" />
    </svg>
  </div>
);

const MiniCurva = () => (
  <div className="j-mini j-mini--curva">
    <svg viewBox="0 0 240 150">
      <path d="M20 128 C 60 128, 70 22, 220 22" pathLength={1} />
      <circle r="9">
        <animateMotion
          dur="3.2s"
          repeatCount="indefinite"
          keyPoints="0;1;1;0"
          keyTimes="0;0.42;0.7;1"
          calcMode="spline"
          keySplines="0.2 0 0.1 1;0 0 1 1;0.6 0 0.2 1"
          path="M20 128 C 60 128, 70 22, 220 22"
        />
      </circle>
    </svg>
  </div>
);

const MiniRede = () => (
  <div className="j-mini j-mini--rede">
    <svg viewBox="0 0 240 150">
      {["M120 75 40 30", "M120 75 200 26", "M120 75 34 122", "M120 75 206 120"].map((d, i) => (
        <g key={d} style={{ "--i": i } as CSSProperties}>
          <path d={d} />
          <path className="j-pulso" d={d} pathLength={1} />
        </g>
      ))}
      {["25 19", "185 15", "19 111", "191 109"].map((posicao) => (
        <rect key={posicao} transform={`translate(${posicao})`} width="30" height="22" rx="6" />
      ))}
      <circle cx="120" cy="75" r="17" />
    </svg>
  </div>
);

const SERVICOS: Array<{ titulo: string; texto: string; mini: ReactNode }> = [
  {
    titulo: "Site institucional",
    texto:
      "Quem pesquisa o seu nome encontra uma empresa séria, entende o que você faz e sabe por onde chamar.",
    mini: <MiniSite />,
  },
  {
    titulo: "Landing page",
    texto:
      "Uma oferta, uma página, um botão. Para o clique do anúncio que você pagou não morrer no caminho.",
    mini: <MiniAlvo />,
  },
  {
    titulo: "Site com movimento",
    texto:
      "Igual a este. A pessoa rola por curiosidade e, quando percebe, já leu tudo o que precisava.",
    mini: <MiniCurva />,
  },
  {
    titulo: "Sistema sob medida",
    texto: "Para quando a planilha não aguenta mais. A gente desenha, programa e coloca no ar.",
    mini: <MiniRede />,
  },
];

export function Servicos() {
  return (
    <section className="j-servicos" id="servicos">
      <div className="j-servicos__topo">
        <h2 className="j-titulo" data-revela>
          <Frase texto="O que a sua empresa precisa agora?" />
        </h2>
        <p className="j-texto" data-sobe>
          A JVS é uma software house: quem desenha o seu site também sabe programar o que vem depois
          dele.
        </p>
      </div>
      <div className="j-servicos__lista">
        {SERVICOS.map((s, i) => (
          <article key={s.titulo} data-sobe style={{ "--i": i % 2 } as CSSProperties}>
            {s.mini}
            <h3>{s.titulo}</h3>
            <p>{s.texto}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
