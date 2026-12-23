import type { ReactNode } from "react";
import bandeira from "@/assets/brasil/bandeira.svg";
import { useTextos, type Idioma } from "./textos";

const EstadosUnidos = () => (
  <svg viewBox="0 0 38 26" preserveAspectRatio="xMinYMid slice">
    <path fill="#fff" d="M0 0h38v26H0z" />
    <path
      stroke="#b22234"
      strokeWidth="2"
      d="M0 1h38M0 5h38M0 9h38M0 13h38M0 17h38M0 21h38M0 25h38"
    />
    <path fill="#3c3b6e" d="M0 0h17v14H0z" />
    <path
      stroke="#fff"
      strokeWidth="1.3"
      strokeLinecap="round"
      strokeDasharray="0 3"
      d="M2.5 2.5h13M4 5.5h11M2.5 8.5h13M4 11.5h11"
    />
  </svg>
);

const Espanha = () => (
  <svg viewBox="0 0 38 26" preserveAspectRatio="xMidYMid slice">
    <path fill="#aa151b" d="M0 0h38v26H0z" />
    <path fill="#f1bf00" d="M0 6.5h38v13H0z" />
  </svg>
);

const OPCOES: Array<{ id: Idioma; nome: string; arte: ReactNode }> = [
  { id: "pt", nome: "Português", arte: <img src={bandeira} alt="" /> },
  { id: "en", nome: "English", arte: <EstadosUnidos /> },
  { id: "es", nome: "Español", arte: <Espanha /> },
];

export function Idiomas({
  atual,
  aoTrocar,
  oculto,
}: {
  atual: Idioma;
  aoTrocar: (idioma: Idioma) => void;
  oculto: boolean;
}) {
  const t = useTextos();
  return (
    <div
      className={oculto ? "j-idiomas j-idiomas--oculto" : "j-idiomas"}
      role="group"
      aria-label={t.idiomas}
    >
      {OPCOES.map((o) => (
        <button
          key={o.id}
          type="button"
          lang={o.id}
          title={o.nome}
          aria-label={o.nome}
          aria-pressed={o.id === atual}
          onClick={() => aoTrocar(o.id)}
        >
          <span>{o.arte}</span>
        </button>
      ))}
    </div>
  );
}
