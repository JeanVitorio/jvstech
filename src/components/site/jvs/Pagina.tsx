import { useEffect, useRef, useState } from "react";
import { SiteFooter } from "@/components/site/SiteFooter";
import { WhatsAppSupport } from "@/components/site/WhatsAppSupport";
import { Duvidas } from "./Duvidas";
import { Final } from "./Final";
import { Garras } from "./Garras";
import { Hero } from "./Hero";
import { Olhar } from "./Olhar";
import { LogoLobo, MENSAGEM_PADRAO, linkWhatsApp } from "./Pecas";
import { Previa } from "./Previa";
import { Servicos } from "./Servicos";
import { Trilha } from "./Trilha";
import { quandoPronto } from "./motion/util";

const ELOS = [
  { href: "#previa", texto: "Prévia" },
  { href: "#servicos", texto: "Serviços" },
  { href: "#como-funciona", texto: "Como funciona" },
  { href: "#duvidas", texto: "Dúvidas" },
];

function Nav() {
  const [oculta, setOculta] = useState(false);

  useEffect(() => {
    let antes = window.scrollY;
    const aoRolar = () => {
      const y = window.scrollY;
      if (y < 40 || y < antes - 4) setOculta(false);
      else if (y > antes + 4) setOculta(true);
      if (Math.abs(y - antes) > 4) antes = y;
    };
    window.addEventListener("scroll", aoRolar, { passive: true });
    return () => window.removeEventListener("scroll", aoRolar);
  }, []);

  return (
    <nav
      className={oculta ? "j-nav j-nav--oculta" : "j-nav"}
      aria-label="Principal"
      onFocus={() => setOculta(false)}
    >
      <a className="j-nav__marca" href="#topo">
        <LogoLobo id="fogo-nav" />
        JVS Tech
      </a>
      {ELOS.map((e) => (
        <a key={e.href} className="j-nav__elo" href={e.href}>
          {e.texto}
        </a>
      ))}
      <a
        className="j-nav__cta"
        href={linkWhatsApp(MENSAGEM_PADRAO)}
        target="_blank"
        rel="noreferrer"
      >
        Quero meu site
      </a>
    </nav>
  );
}

// Ladrilho de ruído do grão de filme, gerado uma vez.
function criarGrao(el: HTMLElement) {
  const c = document.createElement("canvas");
  c.width = c.height = 180;
  const ctx = c.getContext("2d");
  if (!ctx) return;
  const img = ctx.createImageData(180, 180);
  for (let i = 0; i < img.data.length; i += 4) {
    const v = 128 + (Math.random() + Math.random() - 1) * 120;
    img.data[i] = img.data[i + 1] = img.data[i + 2] = v;
    img.data[i + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
  el.style.setProperty("--grao", `url(${c.toDataURL("image/png")})`);
}

export function Pagina() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const pagina = ref.current;
    if (!pagina) return;
    criarGrao(pagina);
    pagina.classList.add("j-ativo");
    const olho = new IntersectionObserver(
      (entradas) => {
        for (const e of entradas) {
          if (!e.isIntersecting) continue;
          e.target.classList.add("visto");
          olho.unobserve(e.target);
        }
      },
      { threshold: 0.2, rootMargin: "0px 0px -6% 0px" },
    );
    const cancelar = quandoPronto(() =>
      pagina.querySelectorAll("[data-revela], [data-sobe]").forEach((el) => olho.observe(el)),
    );
    return () => {
      cancelar();
      olho.disconnect();
    };
  }, []);

  return (
    <div className="jvs" ref={ref}>
      <Nav />
      <main>
        <Hero />
        <Olhar />
        <Previa />
        <Garras />
        <Servicos />
        <Trilha />
        <Duvidas />
        <Final />
      </main>
      <SiteFooter />
      <div className="j-zap">
        <WhatsAppSupport />
      </div>
      <div className="j-grao" aria-hidden="true" />
    </div>
  );
}
