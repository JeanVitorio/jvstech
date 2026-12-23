import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { SiteFooter } from "@/components/site/SiteFooter";
import { WhatsAppSupport } from "@/components/site/WhatsAppSupport";
import { Alcance } from "./Alcance";
import { Convite } from "./Convite";
import { Duvidas } from "./Duvidas";
import { Final } from "./Final";
import { Garras } from "./Garras";
import { Hero } from "./Hero";
import { Idiomas } from "./Idiomas";
import { Legado } from "./Legado";
import { Patria } from "./Patria";
import { LogoLobo, linkWhatsApp } from "./Pecas";
import { Previa } from "./Previa";
import { Servicos } from "./Servicos";
import { quandoPronto } from "./motion/util";
import { ContextoTextos, TEXTOS, useTextos, type Idioma } from "./textos";

const ELOS = [
  { href: "#previa", texto: "previa" },
  { href: "#servicos", texto: "servicos" },
  { href: "#como-funciona", texto: "como" },
  { href: "#duvidas", texto: "duvidas" },
] as const;

interface NavProps {
  idioma: Idioma;
  aoTrocar: (idioma: Idioma) => void;
}

function Nav({ idioma, aoTrocar }: NavProps) {
  const t = useTextos();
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
    <div onFocus={() => setOculta(false)}>
      <nav className={oculta ? "j-nav j-nav--oculta" : "j-nav"} aria-label={t.nav.rotulo}>
        <a className="j-nav__marca" href="#topo">
          <LogoLobo id="fogo-nav" />
          JVS Marketing
        </a>
        {ELOS.map((e) => (
          <a key={e.href} className="j-nav__elo" href={e.href}>
            {t.nav[e.texto]}
          </a>
        ))}
        <a className="j-nav__cta" href={linkWhatsApp(t.mensagem)} target="_blank" rel="noreferrer">
          {t.nav.cta}
        </a>
      </nav>
      <Idiomas atual={idioma} aoTrocar={aoTrocar} oculto={oculta} />
    </div>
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
  const [idioma, setIdioma] = useState<Idioma>("pt"); // o site sempre abre em português
  const rolagem = useRef<number | null>(null);
  const t = TEXTOS[idioma];

  const trocarIdioma = (novo: Idioma) => {
    rolagem.current = window.scrollY;
    setIdioma(novo);
  };

  useEffect(() => {
    const pagina = ref.current;
    if (!pagina) return;
    document.documentElement.lang = t.html;
    document.title = t.titulo;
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
    // a troca de idioma remonta as seções: a pessoa continua no ponto em que estava
    if (rolagem.current !== null) window.scrollTo(0, rolagem.current);
    rolagem.current = null;
    return () => {
      cancelar();
      olho.disconnect();
    };
  }, [t]);

  useLayoutEffect(() => {
    if (!ref.current) return;
    criarGrao(ref.current);
    ref.current.classList.add("j-ativo");
  }, []);

  return (
    <ContextoTextos.Provider value={t}>
      <div className="jvs" ref={ref}>
        <Nav idioma={idioma} aoTrocar={trocarIdioma} />
        <main key={idioma}>
          <Hero />
          <Patria />
          <Previa />
          <Garras />
          <Servicos />
          <Legado />
          <Alcance />
          <Duvidas />
          <Final />
        </main>
        <SiteFooter />
        <div className="j-zap">
          <WhatsAppSupport />
        </div>
        <div className="j-grao" aria-hidden="true" />
        <Convite />
      </div>
    </ContextoTextos.Provider>
  );
}
