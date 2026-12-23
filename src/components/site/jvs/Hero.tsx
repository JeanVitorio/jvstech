import { useEffect, useRef } from "react";
import { Botao, Frase, LogoLobo, linkWhatsApp } from "./Pecas";
import { criarPublico } from "./motion/publico";
import {
  amortecer,
  aoQuadro,
  limitar,
  pertoDaTela,
  progressoPreso,
  quandoPronto,
  semMovimento,
  suave,
} from "./motion/util";
import { useTextos } from "./textos";

const ENTRADA_S = 3.2;

// Abertura: o público se junta e forma a marca. Ao rolar, a marca vira resultado.
export function Hero() {
  const textos = useTextos();
  const t = textos.hero;
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const hero = ref.current;
    const canvas = hero?.querySelector("canvas");
    if (!hero || !canvas) return;
    const raiz = document.documentElement;
    const parado = semMovimento();
    let pronto = false;
    let entrada = 0;
    let p = 0;

    const publico = criarPublico(
      canvas,
      (dt) => {
        if (parado) return { forma: 1, grafico: 0, some: 1 };
        if (pronto) entrada = Math.min(1, entrada + dt / ENTRADA_S);
        return {
          forma: entrada,
          grafico: limitar((p - 0.16) / 0.42),
          some: 1 - suave(0.84, 1, p),
        };
      },
      parado,
    );
    if (!publico) hero.classList.add("j-hero--simples");

    const frase = hero.querySelector(".j-hero__virada");
    const limpar = [
      quandoPronto(() => {
        pronto = true;
        hero
          .querySelectorAll("[data-revela], [data-sobe]")
          .forEach((el) => el.classList.add("visto"));
      }),
      aoQuadro((dt) => {
        const perto = pertoDaTela(hero, 0);
        p = amortecer(p, progressoPreso(hero), 0.14, dt);
        raiz.dataset["hero"] = perto && p < 0.7 ? "1" : "0";
        if (!perto) return;
        hero.style.setProperty("--texto", (1 - suave(0.04, 0.24, p)).toFixed(3));
        hero.style.setProperty("--virada", (1 - suave(0.86, 1, p)).toFixed(3));
        frase?.classList.toggle("visto", p > 0.42);
      }),
    ];
    return () => {
      publico?.();
      limpar.forEach((f) => f());
      delete raiz.dataset["hero"];
    };
  }, []);

  return (
    <header className="j-hero" id="topo" ref={ref}>
      <div className="j-hero__palco">
        <div className="j-hero__luz" aria-hidden="true" />
        <canvas role="img" aria-label={t.alt} />
        <LogoLobo id="fogo-hero" />
        <div className="j-hero__sombra" aria-hidden="true" />
        <div className="j-hero__texto">
          <h1 className="j-titulo" data-revela>
            <Frase texto={t.titulo} />
          </h1>
          <p className="j-texto" data-sobe>
            {t.texto}
          </p>
          <div data-sobe>
            <Botao tom="brasa" href={linkWhatsApp(textos.mensagem)}>
              {textos.nav.cta}
            </Botao>
          </div>
        </div>
        <p className="j-titulo j-hero__virada">
          <Frase texto={t.virada} />
        </p>
      </div>
    </header>
  );
}
