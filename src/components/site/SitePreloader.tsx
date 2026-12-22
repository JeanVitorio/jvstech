import { useEffect, useState } from "react";
import { LogoLobo } from "@/components/site/jvs/Pecas";

// O bastante para o lobo terminar de se desenhar.
const TEMPO_MINIMO_MS = 1500;
const TEMPO_MAXIMO_MS = 3500;

// Cobre a página até ela carregar (ou no máximo 3,5 s) e some com fade.
// Ao sair, avisa a página ("jvs:pronto") para a entrada das animações começar.
export function SitePreloader() {
  const [done, setDone] = useState(false);
  const [removed, setRemoved] = useState(false);

  useEffect(() => {
    let timer: number | undefined;
    const finish = () => {
      window.removeEventListener("load", finish);
      window.clearTimeout(limit);
      const wait = Math.max(0, TEMPO_MINIMO_MS - performance.now());
      timer = window.setTimeout(() => {
        setDone(true);
        document.documentElement.dataset["pronto"] = "1";
        window.dispatchEvent(new Event("jvs:pronto"));
      }, wait);
    };
    const limit = window.setTimeout(finish, TEMPO_MAXIMO_MS);
    if (document.readyState === "complete") finish();
    else window.addEventListener("load", finish);

    return () => {
      window.removeEventListener("load", finish);
      window.clearTimeout(limit);
      window.clearTimeout(timer);
    };
  }, []);

  if (removed) return null;

  return (
    <div
      className={done ? "jvs-loader is-done" : "jvs-loader"}
      role="status"
      aria-live="polite"
      aria-hidden={done}
      onTransitionEnd={(event) => {
        if (done && event.target === event.currentTarget) setRemoved(true);
      }}
    >
      <LogoLobo id="fogo-carrega" className="j-carrega" />
      <span className="sr-only">Carregando</span>
    </div>
  );
}
