import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";
import { LOGO_TRACOS } from "./logoTracos";
import { temMouse } from "./motion/util";

export const linkWhatsApp = (mensagem: string) =>
  `https://wa.me/5546991163405?text=${encodeURIComponent(mensagem)}`;

export const MENSAGEM_PADRAO = "Olá! Vi o site da JVS e quero um site para a minha empresa.";

// O lobo da JVS em vetor: os traços se desenham e o preenchimento em brasa entra depois.
export function LogoLobo({ className = "", id }: { className?: string; id: string }) {
  return (
    <svg className={`j-lobo ${className}`} viewBox="60 40 910 920" aria-hidden="true">
      <defs>
        <linearGradient id={id} x1="0.75" y1="0" x2="0.2" y2="1">
          <stop offset="0" stopColor="#ffd08a" />
          <stop offset="0.38" stopColor="#ff9a2e" />
          <stop offset="0.72" stopColor="#ff5a0a" />
          <stop offset="1" stopColor="#c42a04" />
        </linearGradient>
      </defs>
      <path
        className="j-lobo__cheio"
        d={LOGO_TRACOS.join("")}
        fillRule="evenodd"
        fill={`url(#${id})`}
      />
      {LOGO_TRACOS.map((d, i) => (
        <path
          key={i}
          className="j-lobo__traco"
          d={d}
          pathLength={1}
          stroke={`url(#${id})`}
          style={{ "--i": i } as CSSProperties}
        />
      ))}
    </svg>
  );
}

// Título que sobe palavra por palavra de dentro da própria linha. Trechos entre *asteriscos* saem em brasa.
export function Frase({ texto }: { texto: string }) {
  let emBrasa = false;
  return (
    <>
      {texto.split(" ").map((bruta, i) => {
        if (bruta.startsWith("*")) emBrasa = true;
        const brasa = emBrasa;
        if (/\*[.,?!]?$/.test(bruta) && bruta.length > 1) emBrasa = false;
        return (
          <span key={i}>
            <span className="j-mascara">
              <span className={brasa ? "j-brasa" : undefined} style={{ "--i": i } as CSSProperties}>
                {bruta.replaceAll("*", "")}
              </span>
            </span>{" "}
          </span>
        );
      })}
    </>
  );
}

// Botão que puxa na direção do cursor (só com mouse).
export function Botao({
  href,
  children,
  tom = "papel",
}: {
  href: string;
  children: ReactNode;
  tom?: "papel" | "brasa" | "tinta";
}) {
  const ref = useRef<HTMLAnchorElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || !temMouse()) return;
    const mover = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      const x = e.clientX - (r.left + r.width / 2);
      const y = e.clientY - (r.top + r.height / 2);
      el.style.setProperty("--px", `${(x * 0.22).toFixed(1)}px`);
      el.style.setProperty("--py", `${(y * 0.3).toFixed(1)}px`);
    };
    const soltar = () => {
      el.style.setProperty("--px", "0px");
      el.style.setProperty("--py", "0px");
    };
    el.addEventListener("pointermove", mover);
    el.addEventListener("pointerleave", soltar);
    return () => {
      el.removeEventListener("pointermove", mover);
      el.removeEventListener("pointerleave", soltar);
    };
  }, []);

  const externo = href.startsWith("http");
  return (
    <a
      ref={ref}
      className={`j-botao j-botao--${tom}`}
      href={href}
      {...(externo ? { target: "_blank", rel: "noreferrer" } : {})}
    >
      <span className="j-botao__texto">{children}</span>
      <span className="j-botao__seta" aria-hidden="true">
        <svg
          viewBox="0 0 16 16"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.7"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M2.5 8h11M9 3.5 13.5 8 9 12.5" />
        </svg>
      </span>
    </a>
  );
}
