import { useEffect, useRef, useState, type CSSProperties } from "react";
import gsap from "gsap";
import { Botao, Frase, linkWhatsApp } from "./Pecas";
import { semMovimento, temMouse } from "./motion/util";
import { RAMOS, enderecoDe, type Ramo } from "./ramos";

function Tela({ ramo, nome, celular }: { ramo: Ramo; nome: string; celular?: boolean }) {
  return (
    <div className={celular ? "j-tela j-tela--celular" : "j-tela"}>
      <div className="j-tela__topo" data-monta>
        <b>{nome}</b>
        {!celular && (
          <span>
            {ramo.menu.map((m) => (
              <em key={m}>{m}</em>
            ))}
          </span>
        )}
      </div>
      <div className="j-tela__corpo">
        <div>
          <p className="j-tela__titulo" data-monta>
            {ramo.titulo}
          </p>
          <p className="j-tela__apoio" data-monta>
            {ramo.apoio}
          </p>
          <span className="j-tela__acao" data-monta>
            {ramo.acao}
          </span>
        </div>
        <div className={`j-arte j-arte--${ramo.arte}`} data-monta>
          <i />
          <i />
          <i />
        </div>
      </div>
      {!celular && (
        <div className="j-tela__blocos">
          {ramo.blocos.map((b) => (
            <span key={b} data-monta>
              {b}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}

// O visitante digita o nome, escolhe o ramo e vê o próprio site ser montado por um cursor da JVS.
export function Previa() {
  const [nome, setNome] = useState("");
  const [ramo, setRamo] = useState<Ramo>(RAMOS[0]);
  const palcoRef = useRef<HTMLDivElement>(null);
  const jaVisto = useRef(false);
  const mostrado = nome.trim() || "Sua empresa";

  // Monta o site peça por peça: o cursor vai até cada bloco e ele aparece ali.
  useEffect(() => {
    const palco = palcoRef.current;
    if (!palco || semMovimento()) return;
    const cursor = palco.querySelector<HTMLElement>(".j-artesao");
    const quadro = palco.querySelector<HTMLElement>(".j-navegador");
    const pecas = [...palco.querySelectorAll<HTMLElement>(".j-navegador [data-monta]")];
    const doCelular = palco.querySelectorAll<HTMLElement>(".j-fone [data-monta]");
    if (!cursor || !quadro) return;

    const tl = gsap.timeline({ paused: true });
    gsap.set([...pecas, ...doCelular], { autoAlpha: 0 });
    tl.set(cursor, { autoAlpha: 1 }, 0);
    pecas.forEach((peca, i) => {
      const quando = 0.15 + i * 0.24;
      tl.to(
        cursor,
        {
          x: () =>
            peca.offsetLeft + somaPais(peca, quadro).x + Math.min(peca.offsetWidth * 0.7, 260),
          y: () => peca.offsetTop + somaPais(peca, quadro).y + peca.offsetHeight * 0.6,
          duration: 0.24,
          ease: "power3.inOut",
        },
        quando - 0.12,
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
          clearProps: "clipPath",
        },
        quando,
      );
    });
    const fim = 0.15 + pecas.length * 0.24;
    tl.fromTo(
      doCelular,
      { autoAlpha: 0, y: 18 },
      { autoAlpha: 1, y: 0, duration: 0.6, stagger: 0.08, ease: "expo.out" },
      fim - 0.5,
    );
    tl.to(
      cursor,
      { x: "+=70", y: "+=60", autoAlpha: 0, duration: 0.7, ease: "power2.in" },
      fim + 0.3,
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
          [ teste agora, sem cadastro ]
        </p>
        <h2 className="j-titulo" data-revela>
          <Frase texto="Veja o *seu site* antes de falar com a gente." />
        </h2>
        <label className="j-campo" data-sobe>
          <span>Nome da sua empresa</span>
          <input
            type="text"
            value={nome}
            maxLength={26}
            placeholder="Digite aqui"
            autoComplete="organization"
            onChange={(e) => setNome(e.target.value)}
          />
        </label>
        <div className="j-ramos" role="group" aria-label="Ramo da empresa" data-sobe>
          {RAMOS.map((r) => (
            <button
              key={r.id}
              type="button"
              aria-pressed={r.id === ramo.id}
              onClick={() => setRamo(r)}
            >
              {r.rotulo}
            </button>
          ))}
        </div>
        <div className="j-previa__acao" data-sobe>
          <Botao
            tom="brasa"
            href={linkWhatsApp(
              nome.trim()
                ? `Olá! Montei uma prévia no site da JVS. Empresa: ${nome.trim()}. Ramo: ${ramo.rotulo}. Quero o meu site de verdade.`
                : `Olá! Montei uma prévia no site da JVS (${ramo.rotulo}). Quero o meu site de verdade.`,
            )}
          >
            Quero esse de verdade
          </Botao>
          <p>Isto é só um rascunho automático. O seu é desenhado do zero.</p>
        </div>
      </div>

      <div className="j-mesa" ref={palcoRef} style={cores} aria-hidden="true">
        <div className="j-mesa__gira">
          <div className="j-navegador">
            <div className="j-navegador__barra">
              <i />
              <i />
              <i />
              <span>{enderecoDe(nome)}</span>
            </div>
            <Tela ramo={ramo} nome={mostrado} />
            <span className="j-artesao">
              <svg viewBox="0 0 20 20">
                <path d="M2 1.5 17.5 9l-6.6 1.9L8 17.5z" />
              </svg>
              JVS
            </span>
          </div>
          <div className="j-fone">
            <Tela ramo={ramo} nome={mostrado} celular />
          </div>
        </div>
      </div>
    </section>
  );
}

// Posição de uma peça em relação ao navegador (os pais posicionados entram na conta).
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
