import { useEffect, useRef } from "react";
import bandeira from "@/assets/brasil/bandeira.svg";
import { Nuvens } from "./Nuvens";
import { Frase } from "./Pecas";
import { criarBrasas } from "./motion/brasas";
import { criarNuvens } from "./motion/nuvens";
import { criarTecido } from "./motion/tecido";
import {
  amortecer,
  aoQuadro,
  limitar,
  pertoDaTela,
  progressoPreso,
  semMovimento,
  suave,
} from "./motion/util";
import { useTextos } from "./textos";

// A bandeira é hasteada pela rolagem: sobe no mastro, abre com o vento e bate mais forte
// quanto mais rápido a pessoa rola.
export function Patria() {
  const t = useTextos().patria;
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const secao = ref.current;
    const palco = secao?.querySelector<HTMLElement>(".j-patria__palco");
    const pano = secao?.querySelector<HTMLCanvasElement>(".j-patria__pano");
    if (!secao || !palco || !pano) return;
    const limpar = [criarNuvens(palco)];
    const desligar = () => limpar.forEach((f) => f());
    if (semMovimento()) {
      secao.classList.add("j-patria--parada");
      return desligar;
    }

    let p = 0;
    let rajada = 0;
    let antes = window.scrollY;
    const tecido = criarTecido(pano, {
      arte: "bandeira",
      quadro: (dt, L, A) => {
        const entrada = limitar(1 - secao.getBoundingClientRect().top / window.innerHeight);
        const meta = limitar((entrada - 0.45) / 0.55) * 0.5 + progressoPreso(secao) * 0.7;
        p = amortecer(p, limitar(meta), 0.09, dt);
        const v = Math.abs(window.scrollY - antes) / Math.max(dt, 0.008);
        antes = window.scrollY;
        rajada = amortecer(rajada, limitar(v / 2600), 0.05, dt);

        const estreita = window.innerWidth <= 900;
        const largura = estreita ? Math.min(L * 0.84, A * 0.62) : Math.min(L * 0.5, A * 0.98);
        const x = estreita ? L * 0.09 : L * 0.455;
        const topo = estreita ? A * 0.13 : A * 0.12;
        secao.style.setProperty("--mastro", `${x.toFixed(1)}px`);
        return {
          x,
          y: topo + (1 - suave(0, 0.85, p)) * A * (estreita ? 0.3 : 0.5),
          largura,
          altura: largura * 0.7,
          vento: 0.12 + suave(0.08, 0.9, p) * 0.88,
          ritmo: 0.95 + rajada * 1.7,
        };
      },
    });
    if (tecido) limpar.push(tecido);
    else secao.classList.add("j-patria--parada");

    const canvas = palco.querySelector<HTMLCanvasElement>(".j-brasas");
    if (canvas) limpar.push(criarBrasas(canvas, 46));
    limpar.push(aoQuadro(() => palco.classList.toggle("j-palco--parado", !pertoDaTela(secao, 0))));
    return desligar;
  }, []);

  return (
    <section className="j-patria" ref={ref}>
      <div className="j-patria__palco">
        <div className="j-patria__sol" aria-hidden="true" />
        <div className="j-patria__nuvens" aria-hidden="true">
          <Nuvens camada="final" />
        </div>
        <span className="j-mastro" aria-hidden="true" />
        <canvas className="j-patria__pano" role="img" aria-label={t.alt} />
        <img className="j-patria__fixa" src={bandeira} alt={t.alt} loading="lazy" />
        <div className="j-patria__sombra" aria-hidden="true" />
        <canvas className="j-brasas" aria-hidden="true" />
        <div className="j-patria__texto">
          <p className="j-rotulo" data-sobe>
            {t.rotulo}
          </p>
          <h2 className="j-titulo" data-revela>
            <Frase texto={t.titulo} />
          </h2>
          <p className="j-texto" data-sobe>
            {t.texto}
          </p>
        </div>
      </div>
    </section>
  );
}
