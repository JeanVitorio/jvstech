import { useState, type CSSProperties } from "react";
import { Frase } from "./Pecas";

const DUVIDAS = [
  {
    p: "Já tenho Instagram. Preciso de site?",
    r: "No Instagram, a um dedo de distância está o concorrente. No seu site só existe você: sem anúncio do lado, sem distração, com o botão de chamar sempre à mão.",
  },
  {
    p: "Quanto custa?",
    r: "Depende do que o site precisa fazer. Por isso a conversa vem primeiro, e o valor vem antes de qualquer trabalho começar. Se não fizer sentido para você, fica por isso mesmo.",
  },
  {
    p: "Em quanto tempo fica pronto?",
    r: "O prazo sai junto com o valor, de acordo com o tamanho do site e com o material que você já tem.",
  },
  {
    p: "Não tenho texto nem foto. E agora?",
    r: "Não trava nada. Você conta o que faz do seu jeito, e a gente transforma em texto que vende. O que faltar de imagem entra em uma lista antes de publicar.",
  },
  {
    p: "Vai ficar bom no celular?",
    r: "O celular tem desenho próprio, não é o site do computador espremido. Abra esta página no seu e confira.",
  },
];

export function Duvidas() {
  const [aberta, setAberta] = useState(0);
  return (
    <section className="j-duvidas" id="duvidas">
      <h2 className="j-titulo" data-revela>
        <Frase texto="O que passa pela cabeça antes de *chamar.*" />
      </h2>
      <div>
        {DUVIDAS.map((d, i) => (
          <div
            key={d.p}
            className={i === aberta ? "j-duvida j-duvida--aberta" : "j-duvida"}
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
    </section>
  );
}
