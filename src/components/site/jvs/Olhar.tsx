import { useEffect, useRef } from "react";
import olhar from "@/assets/cena/olhar.webp";
import {
  amortecer,
  aoQuadro,
  limitar,
  pertoDaTela,
  progressoPreso,
  semMovimento,
  suave,
} from "./motion/util";

const FRASES = [
  "Agora mesmo alguém está procurando exatamente o que você vende.",
  "Abre três sites. Compara em silêncio. Fecha dois.",
  "Você nunca fica sabendo que perdeu.",
];
const ABAS = ["Concorrente", "Sua empresa", "Outro site"];
const TOTAL = FRASES.join(" ").split(" ").length;

// O lobo no escuro: os olhos abrem primeiro, o rosto aparece com a leitura e o cursor é a lanterna.
export function Olhar() {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const secao = ref.current;
    if (!secao) return;
    const palavras = [...secao.querySelectorAll<HTMLElement>(".j-olhar__palavra")];
    const abas = [...secao.querySelectorAll<HTMLElement>(".j-aba")];
    const foto = secao.querySelector<HTMLElement>(".j-olhar__foto");
    if (semMovimento() || !foto) {
      secao.classList.add("j-olhar--tudo");
      return;
    }

    const alvo = { x: 50, y: 50, luz: 0 };
    const luz = { x: 50, y: 50, luz: 0 };
    const mover = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const r = foto.getBoundingClientRect();
      alvo.x = ((e.clientX - r.left) / r.width) * 100;
      alvo.y = ((e.clientY - r.top) / r.height) * 100;
      alvo.luz = 1;
    };
    window.addEventListener("pointermove", mover, { passive: true });

    let p = 0;
    const parar = aoQuadro((dt) => {
      if (!pertoDaTela(secao)) return;
      p = amortecer(p, progressoPreso(secao), 0.14, dt);
      luz.x = amortecer(luz.x, alvo.x, 0.09, dt);
      luz.y = amortecer(luz.y, alvo.y, 0.09, dt);
      luz.luz = amortecer(luz.luz, alvo.luz, 0.06, dt);
      // a leitura já começa enquanto a tela sobe: quando ela prende, a primeira frase está acesa
      const entrada = limitar(1 - secao.getBoundingClientRect().top / window.innerHeight);
      const leitura = limitar((entrada - 0.5) / 0.5) * 0.4 + limitar(p / 0.55) * 0.6;
      const s = secao.style;
      s.setProperty("--olhos", suave(0.45, 0.85, entrada).toFixed(3));
      s.setProperty("--rosto", suave(0.02, 0.6, p).toFixed(3));
      s.setProperty("--zoom", (1.14 - p * 0.14).toFixed(4));
      s.setProperty("--lx", `${luz.x.toFixed(2)}%`);
      s.setProperty("--ly", `${luz.y.toFixed(2)}%`);
      s.setProperty("--lanterna", (luz.luz * 0.85).toFixed(3));
      const acesas = leitura * (TOTAL + 2);
      palavras.forEach((el, i) =>
        el.style.setProperty("--acesa", suave(0, 2, acesas - i).toFixed(3)),
      );
      abas[2]?.classList.toggle("j-aba--fechada", p > 0.34);
      abas[1]?.classList.toggle("j-aba--fechada", p > 0.42);
      abas[0]?.classList.toggle("j-aba--sozinha", p > 0.46);
    });
    return () => {
      parar();
      window.removeEventListener("pointermove", mover);
    };
  }, []);

  return (
    <section
      className="j-olhar"
      ref={ref}
      aria-label="O que acontece enquanto o seu site não vende"
    >
      <div className="j-olhar__palco">
        <div className="j-olhar__foto" aria-hidden="true">
          <img className="j-olhar__rosto" src={olhar} alt="" loading="lazy" />
          <img className="j-olhar__olhos" src={olhar} alt="" loading="lazy" />
          <img className="j-olhar__lanterna" src={olhar} alt="" loading="lazy" />
        </div>
        <div className="j-olhar__texto">
          {FRASES.map((f) => (
            <p key={f}>
              {f.split(" ").map((palavra, i) => (
                <span key={i} className="j-olhar__palavra">
                  {palavra}{" "}
                </span>
              ))}
            </p>
          ))}
          <div className="j-abas" aria-hidden="true">
            {ABAS.map((a) => (
              <span key={a} className="j-aba">
                <b />
                {a}
                <i>×</i>
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
