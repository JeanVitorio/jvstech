import type { CSSProperties } from "react";
import { MiniAlvo, MiniCriativo, MiniImagem, MiniRadar, MiniVideo } from "./Minis";
import { Frase } from "./Pecas";
import { useTextos } from "./textos";

export function Servicos() {
  const t = useTextos().servicos;
  const servicos = [
    { ...t.trafego, mini: <MiniRadar /> },
    { ...t.video, mini: <MiniVideo /> },
    { ...t.imagem, mini: <MiniImagem /> },
    { ...t.criativo, mini: <MiniCriativo /> },
    { ...t.pagina, mini: <MiniAlvo texto={t.pagina.botao} /> },
  ];
  return (
    <section className="j-servicos" id="servicos">
      <div className="j-servicos__topo">
        <h2 className="j-titulo" data-revela>
          <Frase texto={t.titulo} />
        </h2>
        <p className="j-texto" data-sobe>
          {t.texto}
        </p>
      </div>
      <div className="j-servicos__lista">
        {servicos.map((s, i) => (
          <article key={s.titulo} data-sobe style={{ "--i": i % 2 } as CSSProperties}>
            <div aria-hidden="true">{s.mini}</div>
            <div>
              <h3>{s.titulo}</h3>
              <p>{s.texto}</p>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
