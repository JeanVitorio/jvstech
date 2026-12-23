import { useEffect, useRef } from "react";
import { Frase } from "./Pecas";
import { criarTecido } from "./motion/tecido";
import { amortecer, aoQuadro, limitar, pertoDaTela, semMovimento } from "./motion/util";
import { useTextos } from "./textos";

// Uma fita de cetim nas cores do Brasil costura o papel dos serviços na noite, e as três frases
// se enchem de luz conforme sobem na tela.
export function Legado() {
  const t = useTextos().legado;
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const secao = ref.current;
    const fita = secao?.querySelector<HTMLCanvasElement>(".j-legado__fita");
    if (!secao || !fita) return;
    const parado = semMovimento();
    const frases = [...secao.querySelectorAll<HTMLElement>(".j-legado__frase")];
    if (parado) frases.forEach((f) => f.style.setProperty("--cheio", "1"));

    let mostra = 0;
    const tecido = criarTecido(fita, {
      arte: "fita",
      malha: [260, 14],
      quadro: (dt, L, A) => {
        const r = fita.getBoundingClientRect();
        const meta = limitar((window.innerHeight - r.top) / (window.innerHeight * 0.75));
        mostra = parado ? 1 : amortecer(mostra, meta, 0.07, dt);
        const altura = Math.max(56, L * 0.062);
        return {
          x: -L * 0.02,
          y: (A - altura) / 2,
          largura: L * 1.04,
          altura,
          vento: 1,
          ritmo: parado ? 0 : 1,
          mostra,
        };
      },
    });

    const parar = parado
      ? () => {}
      : aoQuadro(() => {
          if (!pertoDaTela(secao)) return;
          const H = window.innerHeight;
          for (const f of frases) {
            const cheio = limitar((H * 0.86 - f.getBoundingClientRect().top) / (H * 0.42));
            f.style.setProperty("--cheio", cheio.toFixed(3));
          }
        });
    return () => {
      parar();
      tecido?.();
    };
  }, []);

  return (
    <section className="j-legado" ref={ref}>
      <canvas className="j-legado__fita" aria-hidden="true" />
      <h2 className="j-titulo" data-revela>
        <Frase texto={t.titulo} />
      </h2>
      <ol>
        {t.linhas.map((l) => (
          <li key={l.frase}>
            <p className="j-legado__frase">{l.frase}</p>
            <p className="j-texto">{l.texto}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
