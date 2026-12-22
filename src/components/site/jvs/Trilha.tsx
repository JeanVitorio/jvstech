import { useEffect, useRef } from "react";
import { Frase } from "./Pecas";
import {
  amortecer,
  aoQuadro,
  limitar,
  pertoDaTela,
  progressoPreso,
  semMovimento,
  suave,
} from "./motion/util";

const PASSOS = [
  {
    nome: "Farejar",
    texto:
      "Uma conversa no WhatsApp. A gente descobre quem é o seu cliente e o que trava a compra dele.",
  },
  {
    nome: "Rastrear",
    texto:
      "O caminho antes do desenho: o que ele lê primeiro, o que tira a dúvida e onde ele clica.",
  },
  {
    nome: "Atacar",
    texto:
      "Texto, design e movimento nascem juntos, no computador e no celular. Você acompanha e opina.",
  },
  {
    nome: "Marcar território",
    texto:
      "Site no ar, no seu domínio. Um endereço só seu para pôr no cartão, no Instagram e no anúncio.",
  },
];

const sorteio = (n: number) => {
  const v = Math.sin(n * 91.7) * 9631.13;
  return v - Math.floor(v);
};

// Fileira de pinheiros em um caminho só, sempre igual para a mesma semente.
function pinheiros(semente: number, quantos: number, altura: number) {
  let d = "";
  for (let i = 0; i < quantos; i++) {
    const x = (i + sorteio(semente + i) * 0.8) * (1000 / quantos);
    const h = altura * (0.55 + sorteio(semente * 3 + i) * 0.45);
    const w = h * 0.125;
    const pe = 202;
    d += `M${x.toFixed(1)} ${(pe - h).toFixed(1)}`;
    for (let k = 1; k <= 8; k++) {
      const y = pe - h + (h * 0.94 * k) / 8;
      const l = (w * k) / 8;
      d += `L${(x + l).toFixed(1)} ${y.toFixed(1)}L${(x + l * 0.5).toFixed(1)} ${(y - h * 0.035).toFixed(1)}`;
    }
    d += `L${x.toFixed(1)} ${pe}`;
    for (let k = 8; k >= 1; k--) {
      const y = pe - h + (h * 0.94 * k) / 8;
      const l = (w * k) / 8;
      d += `L${(x - l * 0.5).toFixed(1)} ${(y - h * 0.035).toFixed(1)}L${(x - l).toFixed(1)} ${y.toFixed(1)}`;
    }
    d += "Z";
  }
  return d;
}

const MATA_LONGE = pinheiros(3, 58, 74);
const MATA_PERTO = pinheiros(11, 40, 150);
const PEGADAS = 34;
const OLHOS: Array<[number, number]> = [
  [17, 44],
  [39, 52],
  [61, 40],
  [83, 50],
];

const Pegada = () => (
  <svg viewBox="0 0 40 44">
    <path d="M20 20c7 0 12 7 12 13s-5 8-12 8-12-2-12-8 5-13 12-13Z" />
    <ellipse cx="7" cy="18" rx="4" ry="6.4" transform="rotate(-24 7 18)" />
    <ellipse cx="15" cy="9" rx="4.2" ry="7" transform="rotate(-8 15 9)" />
    <ellipse cx="25" cy="9" rx="4.2" ry="7" transform="rotate(8 25 9)" />
    <ellipse cx="33" cy="18" rx="4" ry="6.4" transform="rotate(24 33 18)" />
  </svg>
);

// A rolagem vira caminhada: a mata passa de lado e as pegadas do lobo aparecem na frente.
export function Trilha() {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const secao = ref.current;
    if (!secao) return;
    const chao = secao.querySelector<HTMLElement>(".j-trilha__chao");
    const fundos = [...secao.querySelectorAll<HTMLElement>("[data-passo]")];
    const pegadas = [...secao.querySelectorAll<HTMLElement>(".j-pegada")];
    const passos = [...secao.querySelectorAll<HTMLElement>(".j-passo")];
    if (!chao || semMovimento()) {
      secao.classList.add("j-trilha--parada");
      return;
    }
    let p = 0;
    let ultimo = -1;
    let largura = 0;
    const parar = aoQuadro((dt) => {
      if (!pertoDaTela(secao)) return;
      // uma pausa no começo e no fim, para dar tempo de ler antes de a mata andar
      p = amortecer(p, limitar((progressoPreso(secao) - 0.07) / 0.87), 0.13, dt);
      if (p === ultimo && largura === window.innerWidth) return;
      ultimo = p;
      largura = window.innerWidth;
      const curso = chao.scrollWidth - largura;
      chao.style.transform = `translate3d(${(-p * curso).toFixed(1)}px, 0, 0)`;
      for (const f of fundos) {
        f.style.transform = `translate3d(${(-p * curso * Number(f.dataset["passo"])).toFixed(1)}px, 0, 0)`;
      }
      // a ponta da trilha anda da esquerda até perto da borda direita da tela
      const ponta = (p * curso + largura * (0.3 + p * 0.66)) / chao.scrollWidth;
      pegadas.forEach((el, i) => {
        const v = suave(0, 0.022, ponta - i / PEGADAS);
        el.style.opacity = v.toFixed(3);
        el.style.setProperty("--pisa", (1.7 - v * 0.7).toFixed(3));
      });
      for (const el of passos) {
        const r = el.getBoundingClientRect();
        const centro = (r.left + r.width / 2) / largura;
        el.style.setProperty("--foco", limitar(1.5 - Math.abs(centro - 0.5) * 2.1).toFixed(3));
      }
    });
    return parar;
  }, []);

  return (
    <section className="j-trilha" id="como-funciona" ref={ref}>
      <div className="j-trilha__palco">
        <div className="j-trilha__lua" data-passo="0.03" aria-hidden="true" />
        <div className="j-trilha__terra" aria-hidden="true" />
        <svg
          className="j-mata j-mata--longe"
          data-passo="0.14"
          viewBox="0 0 1000 200"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path d={MATA_LONGE} />
        </svg>
        <div className="j-trilha__olhos" data-passo="0.24" aria-hidden="true">
          {OLHOS.map(([x, y]) => (
            <span key={x} style={{ left: `${x}%`, top: `${y}%`, animationDelay: `${-x / 9}s` }} />
          ))}
        </div>
        <svg
          className="j-mata j-mata--perto"
          data-passo="0.42"
          viewBox="0 0 1000 200"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path d={MATA_PERTO} />
        </svg>
        <div className="j-trilha__chao">
          <div className="j-trilha__abre">
            <p className="j-rotulo" data-sobe>
              [ como funciona ]
            </p>
            <h2 className="j-titulo" data-revela>
              <Frase texto="Quatro passos. *Nenhum* no escuro." />
            </h2>
          </div>
          {PASSOS.map((passo) => (
            <article key={passo.nome} className="j-passo">
              <h3>{passo.nome}</h3>
              <p>{passo.texto}</p>
            </article>
          ))}
          <div className="j-pegadas" aria-hidden="true">
            {Array.from({ length: PEGADAS }, (_, i) => (
              <span
                key={i}
                className="j-pegada"
                style={{ left: `${(i / PEGADAS) * 100}%`, top: i % 2 ? "58%" : "12%" }}
              >
                <Pegada />
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
