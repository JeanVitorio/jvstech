import { useEffect, useRef, useState, type CSSProperties } from "react";
import { Frase } from "./Pecas";
import { criarCeu } from "./motion/ceu";
import { useTextos } from "./textos";

// Perguntas sobre o céu da bandeira: cada uma que abre acende uma constelação.
export function Duvidas() {
  const t = useTextos().duvidas;
  const [aberta, setAberta] = useState(0);
  const ceuRef = useRef<HTMLCanvasElement>(null);
  const atual = useRef(0);

  useEffect(() => {
    atual.current = aberta;
  }, [aberta]);

  useEffect(() => {
    const canvas = ceuRef.current;
    if (!canvas) return;
    return criarCeu(canvas, t.ceu, () => atual.current);
  }, [t]);

  return (
    <section className="j-duvidas" id="duvidas">
      <canvas className="j-duvidas__ceu" ref={ceuRef} aria-hidden="true" />
      <div className="j-duvidas__grade">
        <h2 className="j-titulo" data-revela>
          <Frase texto={t.titulo} />
        </h2>
        <div>
          {t.lista.map((d, i) => (
            <div
              key={d.p}
              className="j-duvida"
              data-aberta={i === aberta}
              data-sobe
              style={{ "--i": i } as CSSProperties}
            >
              <h3>
                <button
                  type="button"
                  aria-expanded={i === aberta}
                  aria-controls={`duvida-${i}`}
                  onClick={() => setAberta(i === aberta ? -1 : i)}
                >
                  {d.p}
                  <i aria-hidden="true" />
                </button>
              </h3>
              <div className="j-duvida__corpo" id={`duvida-${i}`} inert={i !== aberta}>
                <p>{d.r}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
