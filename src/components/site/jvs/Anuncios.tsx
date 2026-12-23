import { useTextos } from "./textos";
import { enderecoDe, type Ramo } from "./ramos";

interface Props {
  ramo: Ramo;
  nome: string; // o que a pessoa digitou, pode vir vazio
}

const Arte = ({ tipo }: { tipo: Ramo["arte"] }) => (
  <div className={`j-arte j-arte--${tipo}`} data-monta>
    <i />
    <i />
    <i />
  </div>
);

const Perfil = ({ nome, nota }: { nome: string; nota: string }) => (
  <div className="j-perfil" data-monta>
    <b>{nome.charAt(0).toUpperCase()}</b>
    <p>
      <strong>{nome}</strong>
      <small>{nota}</small>
    </p>
  </div>
);

// O mesmo anúncio nos três lugares onde ele aparece: feed, stories e busca.
export function Anuncios({ ramo, nome }: Props) {
  const t = useTextos();
  const texto = t.ramos[ramo.id];
  const mostrado = nome || t.previa.semNome;
  return (
    <>
      <div className="j-feed">
        <Perfil nome={mostrado} nota={t.previa.patrocinado} />
        <div className="j-feed__peca">
          <p className="j-anuncio__titulo" data-monta>
            {texto.titulo}
          </p>
          <Arte tipo={ramo.arte} />
        </div>
        <p className="j-feed__acao" data-monta>
          {texto.acao}
          <svg viewBox="0 0 16 16">
            <path d="M6 3l5 5-5 5" />
          </svg>
        </p>
        <div className="j-feed__pe" data-monta>
          <svg viewBox="0 0 24 24">
            <path d="M12 20.5S3.5 15.6 3.5 9.4A4.7 4.7 0 0 1 12 6.7a4.7 4.7 0 0 1 8.5 2.7c0 6.2-8.5 11.1-8.5 11.1Z" />
          </svg>
          <svg viewBox="0 0 24 24">
            <path d="M20.5 11.6a8.3 8.3 0 0 1-12.2 7.3L3.5 20.5l1.6-4.7a8.3 8.3 0 1 1 15.4-4.2Z" />
          </svg>
          <svg viewBox="0 0 24 24">
            <path d="m21 3-7.2 18-3.6-7.9L3 9.4 21 3Zm0 0L10.2 13.1" />
          </svg>
          <p>{texto.apoio}</p>
        </div>
      </div>

      <div className="j-stories">
        <span className="j-stories__tempo">
          <i />
          <i />
          <i />
        </span>
        <Perfil nome={mostrado} nota={t.previa.patrocinado} />
        <Arte tipo={ramo.arte} />
        <p className="j-anuncio__titulo" data-monta>
          {texto.titulo}
        </p>
        <p className="j-stories__acao" data-monta>
          {texto.acao}
        </p>
      </div>

      <div className="j-busca">
        <p className="j-busca__campo" data-monta>
          <svg viewBox="0 0 20 20">
            <circle cx="8.5" cy="8.5" r="5.5" />
            <path d="m13 13 4.5 4.5" />
          </svg>
          {texto.busca}
        </p>
        <p className="j-busca__origem" data-monta>
          <b>{t.previa.patrocinado}</b> {enderecoDe(nome, t.dominio)}
        </p>
        <p className="j-busca__titulo" data-monta>
          {mostrado} | {texto.acao}
        </p>
        <p className="j-busca__apoio" data-monta>
          {texto.titulo} {texto.apoio}
        </p>
      </div>
    </>
  );
}
