import { useEffect, useRef } from "react";
import gsap from "gsap";
import ilha from "@/assets/cena/ilha.webp";
import { Nuvens } from "./Nuvens";
import { Botao, linkWhatsApp } from "./Pecas";
import { criarBrasas } from "./motion/brasas";
import { criarNuvens } from "./motion/nuvens";
import { criarPalco } from "./motion/palco";
import { quandoPronto, semMovimento } from "./motion/util";
import { useTextos } from "./textos";

const Letras = ({ texto, brasa }: { texto: string; brasa?: boolean }) => (
  <>
    {[...texto].map((l, i) => (
      <span key={i} className={brasa ? "j-letra j-brasa" : "j-letra"}>
        {l === " " ? "\u00a0" : l}
      </span>
    ))}
  </>
);

// Digita e apaga buscas de exemplo no canto da cena.
function digitarBuscas(el: HTMLElement, buscas: string[]) {
  let vez = 0;
  let n = 0;
  let apagando = false;
  let timer = 0;
  const passo = () => {
    const frase = buscas[vez] ?? "";
    n += apagando ? -1 : 1;
    el.textContent = frase.slice(0, n);
    let espera = apagando ? 24 : 62;
    if (!apagando && n === frase.length) {
      apagando = true;
      espera = 2100;
    } else if (apagando && n === 0) {
      apagando = false;
      vez = (vez + 1) % buscas.length;
      espera = 420;
    }
    timer = window.setTimeout(passo, espera);
  };
  passo();
  return () => window.clearTimeout(timer);
}

export function Hero() {
  const textos = useTextos();
  const t = textos.hero;
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const hero = ref.current;
    const palco = hero?.querySelector<HTMLElement>(".j-palco");
    if (!hero || !palco) return;
    const limpar: Array<() => void> = [criarNuvens(palco)];

    const hora = palco.querySelector<HTMLElement>("[data-hora]");
    const relogio = () => {
      if (hora)
        hora.textContent = new Date().toLocaleTimeString(textos.html, {
          hour: "2-digit",
          minute: "2-digit",
        });
    };
    relogio();
    const idRelogio = window.setInterval(relogio, 10000);
    limpar.push(() => window.clearInterval(idRelogio));

    const busca = palco.querySelector<HTMLElement>("[data-busca]");
    if (semMovimento()) {
      if (busca) busca.textContent = t.buscas[0] ?? "";
      return () => limpar.forEach((f) => f());
    }

    limpar.push(criarPalco(hero, palco));
    const canvas = palco.querySelector("canvas");
    if (canvas) limpar.push(criarBrasas(canvas, 70));

    // Entrada em camadas: tudo nasce escondido e só toca quando o carregamento sai da frente.
    const camada = (nome: string) => `[data-camada="${nome}"] > .j-camada__in`;
    const ctx = gsap.context(() => {
      const H = palco.clientHeight;
      const tl = gsap.timeline({ paused: true, defaults: { ease: "expo.out" } });
      tl.fromTo(
        ".j-sol",
        { yPercent: 70, scale: 0.7, autoAlpha: 0 },
        { yPercent: 0, scale: 1, autoAlpha: 1, duration: 3 },
        0,
      )
        .fromTo(
          camada("fundo"),
          { y: 50, autoAlpha: 0 },
          { y: 0, autoAlpha: 1, duration: 2.2 },
          0.15,
        )
        .fromTo(
          camada("horizonte"),
          { y: 90, autoAlpha: 0 },
          { y: 0, autoAlpha: 1, duration: 2.2 },
          0.25,
        )
        .fromTo(
          camada("ilha"),
          { y: H * 0.32, scale: 0.9, autoAlpha: 0 },
          { y: 0, scale: 1, autoAlpha: 1, duration: 2.8, ease: "power3.out" },
          0.3,
        )
        .fromTo(
          camada("frente"),
          { y: 170, autoAlpha: 0 },
          { y: 0, autoAlpha: 1, duration: 2.4 },
          0.5,
        )
        .fromTo(
          ".j-letra",
          { yPercent: 125, rotate: 9 },
          { yPercent: 0, rotate: 0, duration: 1.3, stagger: 0.035 },
          0.75,
        )
        .fromTo(
          ".j-linha > span",
          { yPercent: 115 },
          { yPercent: 0, duration: 1.2, stagger: 0.09 },
          1.25,
        )
        .fromTo(
          ".j-hero__acoes",
          { y: 22, autoAlpha: 0 },
          { y: 0, autoAlpha: 1, duration: 1.1 },
          1.55,
        )
        .fromTo(
          ".j-hud > *, .j-dica > *",
          { autoAlpha: 0 },
          { autoAlpha: 1, duration: 0.7, stagger: 0.12, ease: "power1.out" },
          1.6,
        );
      limpar.push(
        quandoPronto(() => {
          tl.play();
          if (busca) limpar.push(digitarBuscas(busca, t.buscas));
        }),
      );
    }, palco);

    return () => {
      limpar.forEach((f) => f());
      ctx.revert();
    };
  }, [t, textos.html]);

  return (
    <header className="j-hero" id="topo" ref={ref}>
      <div className="j-palco">
        <div className="j-camada" data-camada="ceu" data-prof="0.06" data-saida="0.05">
          <div className="j-camada__in">
            <div className="j-ceu" />
            <div className="j-estrelas" />
            <div className="j-sol" />
          </div>
        </div>
        <div
          className="j-camada j-camada--fundo"
          data-camada="fundo"
          data-prof="0.18"
          data-saida="0.16"
        >
          <div className="j-camada__in">
            <Nuvens camada="fundo" />
          </div>
        </div>
        <div className="j-camada" data-camada="horizonte" data-prof="0.34" data-saida="0.32">
          <div className="j-camada__in">
            <div className="j-neblina j-neblina--horizonte" />
            <Nuvens camada="horizonte" />
          </div>
        </div>
        <div
          className="j-camada j-camada--ilha"
          data-camada="ilha"
          data-prof="0.58"
          data-saida="0.55"
          data-escala="-0.12"
        >
          <div className="j-camada__in">
            <div className="j-ilha">
              <div className="j-ilha__flutua">
                <img src={ilha} width={1168} height={1146} alt={t.alt} fetchPriority="high" />
                <span className="j-ilha__luz" />
                <span className="j-ilha__lava" />
              </div>
            </div>
          </div>
        </div>
        <div
          className="j-camada j-camada--frente"
          data-camada="frente"
          data-prof="1"
          data-saida="1.25"
          data-escala="0.38"
        >
          <div className="j-camada__in">
            <div className="j-neblina j-neblina--frente" />
            <Nuvens camada="frente" />
          </div>
        </div>
        <div className="j-sombra" />
        <canvas className="j-brasas" aria-hidden="true" />
        <div className="j-camada j-camada--muro" data-camada="muro" aria-hidden="true">
          <div className="j-camada__in">
            <div className="j-neblina j-neblina--muro" />
            <Nuvens camada="muro" />
          </div>
        </div>
        <div className="j-veu" />

        <div className="j-hero__texto">
          <h1 className="j-marca" aria-label={`${t.linha1} ${t.brasa} ${t.linha2}`}>
            <span className="j-marca__linha" aria-hidden="true">
              <span className="j-marca__peca">
                <Letras texto={t.linha1} />
              </span>
              <span className="j-marca__vao"> </span>
              <span className="j-marca__peca">
                <Letras texto={t.brasa} brasa />
              </span>
            </span>
            <span className="j-marca__linha" aria-hidden="true">
              <span className="j-marca__peca">
                <Letras texto={t.linha2} />
              </span>
            </span>
          </h1>
          <div className="j-chamada">
            <p>
              {t.chamada.map((linha) => (
                <span key={linha} className="j-linha">
                  <span>{linha}</span>
                </span>
              ))}
            </p>
            <div className="j-hero__acoes">
              <Botao href={linkWhatsApp(textos.mensagem)}>{textos.nav.cta}</Botao>
              <a className="j-elo" href="#previa">
                {t.ver}
              </a>
            </div>
          </div>
        </div>

        <div className="j-hud j-hud--esq">
          <p>
            <span data-hora>--:--</span> · {t.local}
          </p>
          <p>{t.oficio}</p>
        </div>
        <div className="j-hud j-hud--dir" aria-hidden="true">
          <p>{t.busca}</p>
          <p className="j-hud__busca">
            <span data-busca />
            <i />
          </p>
        </div>
        <p className="j-dica" aria-hidden="true">
          <span>{t.dica}</span>
        </p>
      </div>
    </header>
  );
}
