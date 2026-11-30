import { useEffect, useState } from "react";
import { useParams, useSearchParams } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";

interface DadosModelo {
  nome: string;
  cidade: string | null;
  telefone: string | null;
  whatsapp: string | null;
  nicho: string | null;
  mapa: string | null;
  status: string | null;
}

const db = supabase as unknown as {
  rpc: (nome: string, args: Record<string, string>) => Promise<{
    data: DadosModelo[] | null;
    error: { message: string } | null;
  }>;
};

function apenasDigitos(valor?: string | null) {
  return (valor ?? "").replace(/\D/g, "");
}

function monograma(nome: string) {
  const partes = nome
    .split(/\s+/)
    .map((parte) => parte.replace(/[^A-Za-zÀ-ÿ]/g, ""))
    .filter((parte) => parte.length > 2);
  const letras = (partes.length ? partes : nome.split(/\s+/)).slice(0, 2);
  return letras.map((parte) => parte[0]?.toUpperCase() ?? "").join("") || "D";
}

export default function ModeloDentista() {
  const { slug = "" } = useParams();
  const [busca] = useSearchParams();
  const [dados, setDados] = useState<DadosModelo | null>(null);
  const [estado, setEstado] = useState<"carregando" | "pronto" | "ausente">("carregando");
  const [recusado, setRecusado] = useState(false);

  useEffect(() => {
    const anterior = document.body.style.background;
    document.body.style.background = "#f6f3ee";
    return () => {
      document.body.style.background = anterior;
    };
  }, []);

  useEffect(() => {
    let ativo = true;
    db.rpc("prospecta_ler_site_modelo", { p_slug: slug }).then(({ data, error }) => {
      if (!ativo) return;
      const linha = data?.[0];
      if (error || !linha) {
        setEstado("ausente");
        return;
      }
      setDados(linha);
      setEstado("pronto");
    });
    return () => {
      ativo = false;
    };
  }, [slug]);

  useEffect(() => {
    if (busca.get("recusar") !== "1" || !slug) return;
    db.rpc("prospecta_recusar_site_modelo", { p_slug: slug }).then(({ error }) => {
      if (!error) setRecusado(true);
    });
  }, [busca, slug]);

  if (estado === "carregando") {
    return <main className="md">Carregando o consultório...</main>;
  }
  if (estado === "ausente" || !dados) {
    return <main className="md">Este modelo não está disponível.</main>;
  }

  const cidade = dados.cidade?.trim() || "sua cidade";
  const whatsapp = apenasDigitos(dados.whatsapp || dados.telefone);
  const conversa = whatsapp
    ? `https://wa.me/${whatsapp}?text=${encodeURIComponent(`Olá, gostaria de agendar um horário na ${dados.nome}.`)}`
    : null;
  const telefoneVisivel = dados.telefone?.trim() || dados.whatsapp?.trim() || "";
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Dentist",
    name: dados.nome,
    address: dados.cidade
      ? { "@type": "PostalAddress", addressLocality: dados.cidade, addressCountry: "BR" }
      : undefined,
    telephone: telefoneVisivel || undefined,
    url: window.location.href,
  };

  return (
    <div className="md">
      <style>{css}</style>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <p className="md-faixa">Modelo de demonstração · proposta visual da JVS Soluções</p>

      <header className="md-nav">
        <a className="md-logo" href="#topo">
          <span>{monograma(dados.nome)}</span>
          {dados.nome}
        </a>
        <nav>
          <a href="#cuidado">Cuidado</a>
          <a href="#visita">A visita</a>
          <a href="#contato">Contato</a>
        </nav>
        {conversa && <a className="md-nav-cta" href={conversa}>Agendar</a>}
      </header>

      <main id="topo">
        <section className="md-hero">
          <div>
            <p className="md-kicker">Odontologia · {cidade}</p>
            <h1>{dados.nome}</h1>
            <p className="md-lead">
              Um consultório apresentado com a calma e a clareza que o paciente espera
              antes de marcar a primeira visita em {cidade}.
            </p>
            <div className="md-acoes">
              {conversa && <a className="md-btn" href={conversa}>Falar no WhatsApp</a>}
              {dados.mapa && <a className="md-btn md-btn-claro" href={dados.mapa}>Como chegar</a>}
            </div>
          </div>
          <aside className="md-painel">
            <p className="md-painel-olho">Consultório</p>
            <strong>{monograma(dados.nome)}</strong>
            <h2>{dados.nome}</h2>
            <p>{cidade}</p>
            {telefoneVisivel && <p className="md-painel-tel">{telefoneVisivel}</p>}
          </aside>
        </section>

        <section className="md-dados">
          <article>
            <span>Cidade</span>
            <strong>{cidade}</strong>
          </article>
          <article>
            <span>Contato</span>
            <strong>{telefoneVisivel || "Pelo WhatsApp"}</strong>
          </article>
          <article>
            <span>Atendimento</span>
            <strong>{dados.nicho?.trim() || "Odontologia"}</strong>
          </article>
        </section>

        <section id="cuidado" className="md-bloco">
          <div className="md-intro">
            <p className="md-kicker">O cuidado</p>
            <h2>Uma presença à altura do consultório.</h2>
            <p>
              A {dados.nome} atende em {cidade}. Esta página organiza o essencial
              para o paciente encontrar, confiar e chamar. Horários e procedimentos
              específicos ficam para a clínica confirmar.
            </p>
          </div>
          <div className="md-cards">
            <article>
              <span>01</span>
              <h3>Primeira conversa</h3>
              <p>O paciente entende quem atende e chama no WhatsApp sem procurar o número.</p>
            </article>
            <article>
              <span>02</span>
              <h3>Visita com clareza</h3>
              <p>Cidade e mapa aparecem juntos, para a chegada ao consultório ser simples.</p>
            </article>
            <article>
              <span>03</span>
              <h3>Acompanhamento</h3>
              <p>O site guarda o contato da clínica para o retorno, do jeito que um consultório sério se apresenta.</p>
            </article>
          </div>
        </section>

        <section id="visita" className="md-visita">
          <div>
            <p className="md-kicker md-kicker-claro">A visita</p>
            <h2>Do primeiro contato ao consultório.</h2>
          </div>
          <ol>
            <li><strong>Encontra</strong><span>O nome da clínica aparece com a cidade, sem parecer anúncio genérico.</span></li>
            <li><strong>Confia</strong><span>O visual é limpo, sóbrio e fácil de ler no celular.</span></li>
            <li><strong>Chama</strong><span>O WhatsApp fica à mão em qualquer ponto da página.</span></li>
          </ol>
        </section>

        <section id="contato" className="md-contato">
          <div>
            <p className="md-kicker">Contato</p>
            <h2>Fale com a {dados.nome}.</h2>
            <p>{cidade}</p>
            {telefoneVisivel && <p className="md-tel">{telefoneVisivel}</p>}
            <div className="md-acoes">
              {conversa && <a className="md-btn" href={conversa}>Chamar no WhatsApp</a>}
              {dados.mapa && <a className="md-btn md-btn-claro" href={dados.mapa}>Abrir o mapa</a>}
            </div>
          </div>
          <form onSubmit={(evento) => evento.preventDefault()}>
            <p>Pedido de horário ilustrativo. Esta demonstração não envia os dados.</p>
            <label>Nome<input placeholder="Seu nome" aria-label="Seu nome" /></label>
            <label>WhatsApp<input placeholder="Seu WhatsApp" aria-label="Seu WhatsApp" /></label>
            <button type="button" disabled>Enviar pedido</button>
          </form>
        </section>
      </main>

      <footer className="md-rodape">
        {recusado
          ? <p>Pedido registrado. Esta empresa não será mais contatada por esta prospecção.</p>
          : <p><a href="?recusar=1">Não quero mais ser contatado</a></p>}
        <p>Modelo de demonstração · JVS Soluções · Pato Branco-PR</p>
      </footer>

      {conversa && (
        <a className="md-whatsapp" href={conversa} aria-label="Abrir WhatsApp">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M12.04 2C6.58 2 2.15 6.4 2.15 11.83c0 1.74.46 3.44 1.34 4.94L2 22l5.39-1.4a10 10 0 0 0 4.65 1.15h.01c5.46 0 9.89-4.4 9.89-9.83C21.94 6.4 17.5 2 12.04 2zm5.76 14.04c-.24.68-1.4 1.3-1.94 1.38-.5.07-1.12.1-1.81-.11-.42-.13-.95-.3-1.64-.59-2.88-1.24-4.76-4.14-4.9-4.33-.14-.19-1.16-1.54-1.16-2.94s.73-2.08 1-2.37c.24-.26.64-.38 1.02-.38.12 0 .23 0 .33.01.3.01.45-.02.68.52.24.58.83 2 .9 2.15.07.14.12.31.02.5-.1.19-.14.31-.28.48-.14.16-.29.37-.42.49-.14.13-.28.28-.12.54.16.26.7 1.15 1.5 1.86 1.03.92 1.9 1.2 2.17 1.34.26.13.42.11.57-.07.16-.19.67-.78.85-1.05.18-.26.36-.22.6-.13.24.1 1.53.72 1.79.85.26.13.44.19.5.3.07.1.07.61-.17 1.29z" />
          </svg>
        </a>
      )}
    </div>
  );
}

const css = `
.md {
  --ink: #102033;
  --navy: #16324a;
  --teal: #1d6d74;
  --mint: #e7f3ee;
  --cream: #f6f3ee;
  --gold: #a68456;
  --line: rgba(16, 32, 51, 0.12);
  min-height: 100vh;
  background:
    radial-gradient(900px 420px at 100% -10%, rgba(29, 109, 116, 0.16), transparent 60%),
    var(--cream);
  color: var(--ink);
  font-family: "Sora", "Segoe UI", sans-serif;
}
.md * { box-sizing: border-box; }
.md-faixa {
  margin: 0;
  padding: 8px 16px;
  background: var(--navy);
  color: #d7efe8;
  font-size: 11px;
  letter-spacing: 0.14em;
  text-align: center;
  text-transform: uppercase;
}
.md-nav {
  position: sticky;
  top: 0;
  z-index: 5;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 16px 7vw;
  background: rgba(246, 243, 238, 0.92);
  border-bottom: 1px solid var(--line);
  backdrop-filter: blur(16px);
}
.md-logo {
  display: flex;
  align-items: center;
  gap: 10px;
  color: var(--ink);
  font-weight: 650;
  text-decoration: none;
}
.md-logo span, .md-painel strong {
  display: grid;
  place-items: center;
  width: 42px;
  height: 42px;
  border-radius: 14px;
  background: var(--navy);
  color: #f3e7d4;
  font-size: 14px;
}
.md-nav nav { display: flex; gap: 22px; }
.md-nav a { color: var(--ink); text-decoration: none; font-size: 14px; }
.md-nav-cta, .md-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: 46px;
  padding: 0 18px;
  border-radius: 999px;
  background: var(--teal);
  color: white;
  font-weight: 700;
  text-decoration: none;
}
.md-btn-claro {
  background: transparent;
  color: var(--navy);
  box-shadow: inset 0 0 0 1px rgba(22, 50, 74, 0.28);
}
.md-hero, .md-bloco, .md-contato, .md-rodape { padding: 72px 7vw; }
.md-hero {
  display: grid;
  grid-template-columns: 1.3fr 0.7fr;
  gap: 48px;
  align-items: end;
}
.md-kicker {
  margin: 0 0 14px;
  color: var(--gold);
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.16em;
  text-transform: uppercase;
}
.md-kicker-claro { color: #d7c4a4; }
.md h1 {
  margin: 0;
  max-width: 11ch;
  font-family: Georgia, "Times New Roman", serif;
  font-size: clamp(46px, 6vw, 84px);
  font-weight: 500;
  line-height: 0.95;
  letter-spacing: -0.04em;
}
.md h2 {
  margin: 0;
  font-family: Georgia, "Times New Roman", serif;
  font-size: clamp(32px, 4vw, 52px);
  font-weight: 500;
  line-height: 1.05;
  letter-spacing: -0.03em;
}
.md-lead, .md-intro p, .md-cards p, .md-visita span, .md-contato p {
  color: #4d5d6d;
  font-size: 16px;
  line-height: 1.65;
}
.md-lead { max-width: 38rem; }
.md-acoes { display: flex; flex-wrap: wrap; gap: 12px; margin-top: 28px; }
.md-painel {
  padding: 32px;
  border-radius: 28px;
  background:
    linear-gradient(160deg, rgba(255,255,255,0.08), transparent 40%),
    var(--navy);
  color: white;
  box-shadow: 0 30px 70px rgba(16, 32, 51, 0.18);
}
.md-painel-olho { margin: 0 0 28px; color: #d7c4a4; letter-spacing: 0.14em; text-transform: uppercase; font-size: 12px; }
.md-painel strong { width: 72px; height: 72px; border-radius: 22px; font-size: 24px; }
.md-painel h2 { margin: 22px 0 8px; color: white; font-size: 34px; }
.md-painel p { margin: 0; color: #d5e4ea; }
.md-painel-tel { margin-top: 18px !important; color: white !important; font-size: 20px; }
.md-dados {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 1px;
  margin: 0 7vw 10px;
  overflow: hidden;
  border: 1px solid var(--line);
  border-radius: 22px;
  background: var(--line);
}
.md-dados article { padding: 22px 24px; background: white; }
.md-dados span { display: block; margin-bottom: 6px; color: var(--gold); font-size: 12px; letter-spacing: 0.12em; text-transform: uppercase; }
.md-bloco { display: grid; grid-template-columns: 0.8fr 1.2fr; gap: 40px; }
.md-cards { display: grid; gap: 14px; }
.md-cards article, .md-contato form {
  padding: 24px;
  border: 1px solid var(--line);
  border-radius: 22px;
  background: white;
}
.md-cards span, .md-visita strong { color: var(--teal); }
.md-cards h3 { margin: 10px 0; font-size: 22px; }
.md-visita {
  display: grid;
  grid-template-columns: 0.8fr 1.2fr;
  gap: 32px;
  margin: 0 7vw;
  padding: 56px;
  border-radius: 32px;
  background: var(--navy);
  color: white;
}
.md-visita h2, .md-visita li { color: white; }
.md-visita ol { display: grid; gap: 18px; margin: 0; padding: 0; list-style: none; }
.md-visita li { display: grid; gap: 4px; padding-top: 16px; border-top: 1px solid rgba(255,255,255,0.14); }
.md-visita span { color: #c9d7df; }
.md-contato { display: grid; grid-template-columns: 1fr 1fr; gap: 36px; align-items: start; }
.md-tel { color: var(--ink) !important; font-family: Georgia, serif; font-size: 32px !important; }
.md-contato form { display: grid; gap: 12px; }
.md-contato label { display: grid; gap: 6px; font-size: 13px; color: #4d5d6d; }
.md-contato input, .md-contato button {
  width: 100%;
  min-height: 48px;
  padding: 0 14px;
  border: 1px solid var(--line);
  border-radius: 14px;
  font: inherit;
}
.md-contato button { background: var(--navy); color: white; }
.md-rodape { padding-top: 10px; color: #6b7c8c; font-size: 13px; }
.md-rodape a { color: var(--teal); }
.md-whatsapp {
  position: fixed;
  right: 18px;
  bottom: 18px;
  display: grid;
  width: 62px;
  height: 62px;
  place-items: center;
  border-radius: 50%;
  background: #1f8f55;
  box-shadow: 0 16px 34px rgba(31, 143, 85, 0.35);
}
.md-whatsapp svg { width: 32px; height: 32px; fill: white; }
@media (max-width: 860px) {
  .md-nav nav { display: none; }
  .md-hero, .md-bloco, .md-visita, .md-contato, .md-dados { grid-template-columns: 1fr; }
  .md-hero, .md-bloco, .md-contato, .md-rodape { padding: 48px 20px; }
  .md-dados, .md-visita { margin-left: 20px; margin-right: 20px; }
  .md-visita { padding: 32px 22px; }
  .md h1 { max-width: none; }
}
`;
