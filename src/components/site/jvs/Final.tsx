import { useEffect, useRef } from "react";
import { Nuvens } from "./Nuvens";
import { Botao, Frase, LogoLobo, MENSAGEM_PADRAO, linkWhatsApp } from "./Pecas";
import { criarBrasas } from "./motion/brasas";
import { criarNuvens } from "./motion/nuvens";
import {
  amortecer,
  aoQuadro,
  pertoDaTela,
  progressoPreso,
  semMovimento,
  suave,
} from "./motion/util";

// O lobo da marca nasce atrás das nuvens, traço por traço, e pega fogo no fim da rolagem.
export function Final() {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const secao = ref.current;
    const palco = secao?.querySelector<HTMLElement>(".j-final__palco");
    if (!secao || !palco) return;
    const limpar = [criarNuvens(palco)];
    if (semMovimento()) return () => limpar.forEach((f) => f());
    secao.classList.add("j-final--vivo");
    const canvas = secao.querySelector("canvas");
    if (canvas) limpar.push(criarBrasas(canvas, 60));

    const frase = secao.querySelector(".j-final__texto");
    let p = 0;
    limpar.push(
      aoQuadro((dt) => {
        const perto = pertoDaTela(secao, 0);
        secao.classList.toggle("j-palco--parado", !perto);
        if (!perto) return;
        p = amortecer(p, progressoPreso(secao), 0.12, dt);
        secao.style.setProperty("--traco", suave(0, 0.56, p).toFixed(4));
        secao.style.setProperty("--chama", suave(0.42, 0.74, p).toFixed(4));
        secao.style.setProperty("--nasce", (1 - suave(0, 0.72, p)).toFixed(4));
        if (p > 0.5) frase?.classList.add("visto");
      }),
    );
    return () => limpar.forEach((f) => f());
  }, []);

  return (
    <section className="j-final" id="contato" ref={ref}>
      <div className="j-final__palco">
        <div className="j-final__lobo">
          <LogoLobo id="fogo-final" />
        </div>
        <div className="j-final__nuvens" aria-hidden="true">
          <Nuvens camada="final" />
        </div>
        <canvas className="j-brasas" aria-hidden="true" />
        <div className="j-final__texto">
          <h2 className="j-titulo">
            <Frase texto="O próximo cliente já está procurando. Deixa ele *encontrar você.*" />
          </h2>
          <div className="j-final__acao">
            <Botao tom="brasa" href={linkWhatsApp(MENSAGEM_PADRAO)}>
              Quero meu site
            </Botao>
            <p>
              Sem formulário. Você cai direto na conversa: <b>(46) 99116-3405</b>
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
