import { useEffect, useRef, useState, type CSSProperties } from "react";
import gsap from "gsap";
import { Anuncios } from "./Anuncios";
import { Botao, Frase, linkWhatsApp } from "./Pecas";
import { semMovimento, temMouse } from "./motion/util";
import { RAMOS, type Ramo } from "./ramos";
import { useTextos } from "./textos";

const PASSO = 0.14; // segundos entre uma peça e a próxima

// O visitante digita o nome, escolhe o ramo e vê o próprio anúncio ser montado por um cursor da JVS.
export function Previa() {
  const { previa: t, ramos } = useTextos();
  const [nome, setNome] = useState("");
  const [ramo, setRamo] = useState<Ramo>(RAMOS[0]);
  const palcoRef = useRef<HTMLDivElement>(null);
  const jaVisto = useRef(false);
  const empresa = nome.trim();
  const rotulo = ramos[ramo.id].rotulo;

  // Monta o anúncio peça por peça: o cursor vai até cada bloco e ele aparece ali.
  useEffect(() => {
    const palco = palcoRef.current;
    if (!palco || semMovimento()) return;
    const cursor = palco.querySelector<HTMLElement>(".j-artesao");
    const quadro = palco.querySelector<HTMLElement>(".j-mesa__gira");
    const pecas = [...palco.querySelectorAll<HTMLElement>("[data-monta]")];
    if (!cursor || !quadro) return;

    const tl = gsap.timeline({ paused: true });
    gsap.set(pecas, { autoAlpha: 0 });
    tl.set(cursor, { autoAlpha: 1 }, 0);
    pecas.forEach((peca, i) => {
      const quando = 0.15 + i * PASSO;
      tl.to(
        cursor,
        {
          x: () =>
            peca.offsetLeft + somaPais(peca, quadro).x + Math.min(peca.offsetWidth * 0.7, 260),
          y: () => peca.offsetTop + somaPais(peca, quadro).y + peca.offsetHeight * 0.6,
          duration: PASSO,
          ease: "power3.inOut",
        },
        quando - 0.1,
      );
      tl.fromTo(
        peca,
        { autoAlpha: 0, y: 26, scale: 0.94, clipPath: "inset(0% 100% 0% 0%)" },
        {
          autoAlpha: 1,
          y: 0,
          scale: 1,
          clipPath: "inset(0% 0% 0% 0%)",
          duration: 0.7,
          ease: "expo.out",
          clearProps: "clipPath,transform",
        },
        quando,
      );
    });
    tl.to(
      cursor,
      { x: "+=70", y: "+=60", autoAlpha: 0, duration: 0.7, ease: "power2.in" },
      0.45 + pecas.length * PASSO,
    );

    if (jaVisto.current) {
      tl.play();
      return () => void tl.kill();
    }
    const olho = new IntersectionObserver(
      ([e]) => {
        if (!e?.isIntersecting) return;
        jaVisto.current = true;
        tl.play();
        olho.disconnect();
      },
      { threshold: 0.35 },
    );
    olho.observe(palco);
    return () => {
      olho.disconnect();
      tl.kill();
    };
  }, [ramo]);

  // A mesa inclina com o cursor.
  useEffect(() => {
    const palco = palcoRef.current;
    if (!palco || !temMouse() || semMovimento()) return;
    const mover = (e: PointerEvent) => {
      const r = palco.getBoundingClientRect();
      if (r.bottom < 0 || r.top > window.innerHeight) return;
      gsap.to(palco, {
        "--gx": ((e.clientX - r.left) / r.width - 0.5) * 9,
        "--gy": ((e.clientY - r.top) / r.height - 0.5) * -7,
        duration: 0.9,
        ease: "power3.out",
        overwrite: true,
      });
    };
    window.addEventListener("pointermove", mover, { passive: true });
    return () => window.removeEventListener("pointermove", mover);
  }, []);

  const cores = {
    "--s-fundo": ramo.cores.fundo,
    "--s-letra": ramo.cores.letra,
    "--s-destaque": ramo.cores.destaque,
    "--s-apoio": ramo.cores.apoio,
  } as CSSProperties;

  return (
    <section className="j-previa" id="previa">
      <div className="j-previa__painel">
        <p className="j-rotulo" data-sobe>
          {t.rotulo}
        </p>
        <h2 className="j-titulo" data-revela>
          <Frase texto={t.titulo} />
        </h2>
        <label className="j-campo" data-sobe>
          <span>{t.campo}</span>
          <input
            type="text"
            value={nome}
            maxLength={26}
            placeholder={t.exemplo}
            autoComplete="organization"
            onChange={(e) => setNome(e.target.value)}
          />
        </label>
        <div className="j-ramos" role="group" aria-label={t.ramo} data-sobe>
          {RAMOS.map((r) => (
            <button
              key={r.id}
              type="button"
              aria-pressed={r.id === ramo.id}
              onClick={() => setRamo(r)}
            >
              {ramos[r.id].rotulo}
            </button>
          ))}
        </div>
        <div className="j-previa__acao" data-sobe>
          <Botao
            tom="brasa"
            href={linkWhatsApp(empresa ? t.comNome(empresa, rotulo) : t.anonima(rotulo))}
          >
            {t.cta}
          </Botao>
          <p>{t.nota}</p>
        </div>
      </div>

      <div className="j-mesa" ref={palcoRef} style={cores} aria-hidden="true">
        <div className="j-mesa__gira">
          <Anuncios ramo={ramo} nome={empresa} />
          <span className="j-artesao">
            <svg viewBox="0 0 20 20">
              <path d="M2 1.5 17.5 9l-6.6 1.9L8 17.5z" />
            </svg>
            JVS
          </span>
        </div>
      </div>
    </section>
  );
}

// Posição de uma peça em relação à mesa (os pais posicionados entram na conta).
function somaPais(peca: HTMLElement, ate: HTMLElement) {
  let x = 0;
  let y = 0;
  let pai = peca.offsetParent as HTMLElement | null;
  while (pai && pai !== ate) {
    x += pai.offsetLeft;
    y += pai.offsetTop;
    pai = pai.offsetParent as HTMLElement | null;
  }
  return { x, y };
}
