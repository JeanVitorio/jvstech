import { useEffect, useRef } from "react";
import { Frase } from "./Pecas";
import { criarMapa } from "./motion/mapa";
import {
  amortecer,
  aoQuadro,
  limitar,
  pertoDaTela,
  progressoPreso,
  semMovimento,
} from "./motion/util";
import { useTextos } from "./textos";

// Como funciona: cada passo acende mais um pedaço do Brasil, a partir de Pato Branco, até o mapa
// inteiro ganhar as cores da bandeira.
export function Alcance() {
  const t = useTextos().como;
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const secao = ref.current;
    const canvas = secao?.querySelector("canvas");
    const mapa = canvas ? criarMapa(canvas) : null;
    if (!secao || !mapa) return;
    const passos = [...secao.querySelectorAll<HTMLElement>(".j-alcance__passo")];
    if (semMovimento()) {
      secao.classList.add("j-alcance--parado");
      mapa.desenhar(0, 1, 1);
      return mapa.parar;
    }

    let p = 0;
    let tempo = 0;
    const parar = aoQuadro((dt) => {
      if (!pertoDaTela(secao, 0)) return;
      tempo += dt;
      const entrada = limitar(1 - secao.getBoundingClientRect().top / window.innerHeight);
      const preso = progressoPreso(secao);
      // o primeiro passo já acende enquanto a tela sobe: ninguém fica esperando a rolagem
      p = amortecer(p, limitar((entrada - 0.5) / 0.5) * 0.16 + preso * 0.9, 0.09, dt);
      mapa.desenhar(tempo, limitar(p / 0.7), limitar((p - 0.7) / 0.28));
      const atual = Math.min(passos.length - 1, Math.floor(preso * 0.999 * passos.length));
      passos.forEach((el, i) => {
        el.dataset["estado"] = i === atual ? "agora" : i < atual ? "feito" : "depois";
      });
    });
    return () => {
      parar();
      mapa.parar();
    };
  }, []);

  return (
    <section className="j-alcance" id="como-funciona" ref={ref}>
      <div className="j-alcance__palco">
        <canvas role="img" aria-label={t.alt} />
        <div className="j-alcance__texto">
          <p className="j-rotulo" data-sobe>
            {t.rotulo}
          </p>
          <h2 className="j-titulo" data-revela>
            <Frase texto={t.titulo} />
          </h2>
          <ol>
            {t.passos.map((passo, i) => (
              <li
                key={passo.nome}
                className="j-alcance__passo"
                data-estado={i === 0 ? "agora" : "depois"}
              >
                <h3>{passo.nome}</h3>
                <div>
                  <p>{passo.texto}</p>
                </div>
              </li>
            ))}
          </ol>
          <p className="j-alcance__nota">{t.texto}</p>
        </div>
      </div>
    </section>
  );
}
