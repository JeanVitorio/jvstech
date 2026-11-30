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

const cuidados = [
  ["Avaliação", "A primeira conversa, com tempo para ouvir o que o paciente procura."],
  ["Prevenção", "Retornos e orientação para manter o cuidado em dia."],
  ["Estética", "Um sorriso apresentado com discrição, sem promessa exagerada."],
  ["Rotina", "Acompanhamento claro para quem já é paciente do consultório."],
  ["Agenda", "Horário combinado pelo WhatsApp, do jeito mais direto."],
  ["Chegada", "Cidade e mapa juntos, para a visita não virar dúvida."],
];

function apenasDigitos(valor?: string | null) {
  return (valor ?? "").replace(/\D/g, "");
}

function formatarTelefone(valor?: string | null) {
  let digitos = apenasDigitos(valor);
  if (!digitos) return "";
  if (digitos.startsWith("55") && digitos.length > 11) digitos = digitos.slice(2);
  digitos = digitos.slice(0, 11);
  const ddd = digitos.slice(0, 2);
  const resto = digitos.slice(2);
  if (digitos.length < 10) return valor?.trim() || digitos;
  if (resto.length <= 8) return `(${ddd}) ${resto.slice(0, 4)}-${resto.slice(4)}`;
  return `(${ddd}) ${resto.slice(0, 5)}-${resto.slice(5)}`;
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
    document.body.style.background = "#f4f1eb";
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

  if (estado === "carregando") return <main className="md">Carregando o consultório...</main>;
  if (estado === "ausente" || !dados) return <main className="md">Este modelo não está disponível.</main>;

  const cidade = dados.cidade?.trim() || "sua cidade";
  const whatsapp = apenasDigitos(dados.whatsapp || dados.telefone);
  const telefone = formatarTelefone(dados.telefone || dados.whatsapp);
  const conversa = whatsapp
    ? `https://wa.me/${whatsapp}?text=${encodeURIComponent(`Olá, gostaria de agendar um horário na ${dados.nome}.`)}`
    : null;
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Dentist",
    name: dados.nome,
    address: dados.cidade
      ? { "@type": "PostalAddress", addressLocality: dados.cidade, addressCountry: "BR" }
      : undefined,
    telephone: dados.telefone || dados.whatsapp || undefined,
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
          <em>{dados.nome}</em>
        </a>
        <nav>
          <a href="#consultorio">Consultório</a>
          <a href="#cuidado">Cuidado</a>
          <a href="#visita">Visita</a>
          <a href="#contato">Contato</a>
        </nav>
        {conversa && <a className="md-nav-cta" href={conversa}>Agendar horário</a>}
      </header>

      <main id="topo">
        <section className="md-hero">
          <div className="md-hero-copy">
            <p className="md-kicker">Odontologia em {cidade}</p>
            <h1>{dados.nome}</h1>
            <p className="md-lead">
              Cuidado odontológico com uma apresentação silenciosa e precisa.
              O paciente vê o nome, a cidade e o caminho para chamar, antes mesmo de sair de casa.
            </p>
            <div className="md-acoes">
              {conversa && <a className="md-btn" href={conversa}>Falar no WhatsApp</a>}
              <a className="md-btn md-btn-claro" href="#contato">Ver o contato</a>
            </div>
          </div>
          <aside className="md-painel">
            <div className="md-painel-topo">
              <span>{monograma(dados.nome)}</span>
              <p>Consultório</p>
            </div>
            <h2>{dados.nome}</h2>
            <ul>
              <li><small>Cidade</small><b>{cidade}</b></li>
              <li><small>Especialidade</small><b>{dados.nicho?.trim() || "Odontologia"}</b></li>
              {telefone && <li><small>Telefone</small><b className="md-numero">{telefone}</b></li>}
            </ul>
          </aside>
        </section>

        <section className="md-faixa-dados">
          <p>{dados.nome}</p>
          <p>{cidade}</p>
          <p>{dados.nicho?.trim() || "Atendimento odontológico"}</p>
          {telefone && <p className="md-numero">{telefone}</p>}
        </section>

        <section id="consultorio" className="md-split">
          <div className="md-split-visual">
            <span>{monograma(dados.nome)}</span>
            <p>Um espaço pensado para transmitir calma antes da cadeira.</p>
          </div>
          <div>
            <p className="md-kicker">O consultório</p>
            <h2>A {dados.nome} merece uma porta de entrada à altura.</h2>
            <p>
              Em {cidade}, o paciente decide em poucos segundos se a clínica parece
              organizada. Esta página guarda o nome, o lugar e o telefone com o
              mesmo cuidado de uma recepção bem arrumada.
            </p>
            <p>
              Não há número inventado nem história de fundação. O que aparece é o
              que a clínica já tornou público, composto como um consultório que se leva a sério.
            </p>
            {dados.mapa && <a className="md-link" href={dados.mapa}>Abrir a localização no mapa</a>}
          </div>
        </section>

        <section id="cuidado" className="md-cuidado">
          <div className="md-intro">
            <p className="md-kicker">O cuidado</p>
            <h2>Seis motivos para o paciente permanecer na página.</h2>
          </div>
          <div className="md-grade">
            {cuidados.map(([titulo, texto], indice) => (
              <article key={titulo}>
                <span>{String(indice + 1).padStart(2, "0")}</span>
                <h3>{titulo}</h3>
                <p>{texto}</p>
              </article>
            ))}
          </div>
        </section>

        <section id="visita" className="md-visita">
          <div>
            <p className="md-kicker md-kicker-claro">A visita</p>
            <h2>Três passos, sem pressa e sem formulário escondido.</h2>
          </div>
          <ol>
            <li>
              <strong>Reconhece a clínica</strong>
              <span>O nome {dados.nome} abre a página, com {cidade} logo ao lado.</span>
            </li>
            <li>
              <strong>Confere o contato</strong>
              <span>{telefone ? `O telefone ${telefone} aparece legível, em fonte de texto, não de título.` : "O WhatsApp fica visível para a conversa começar."}</span>
            </li>
            <li>
              <strong>Chama quando quiser</strong>
              <span>O botão verde acompanha a rolagem e abre a conversa com a clínica.</span>
            </li>
          </ol>
        </section>

        <section className="md-citacao">
          <p>Um sorriso começa a ser cuidado quando o consultório parece fácil de encontrar.</p>
          <span>{dados.nome} · {cidade}</span>
        </section>

        <section id="contato" className="md-contato">
          <div>
            <p className="md-kicker">Contato</p>
            <h2>Fale com a recepção.</h2>
            <p className="md-cidade">{cidade}</p>
            {telefone && <p className="md-numero md-numero-grande">{telefone}</p>}
            <div className="md-acoes">
              {conversa && <a className="md-btn" href={conversa}>Chamar no WhatsApp</a>}
              {dados.mapa && <a className="md-btn md-btn-claro" href={dados.mapa}>Como chegar</a>}
            </div>
          </div>
          <form onSubmit={(evento) => evento.preventDefault()}>
            <p>Pedido de horário ilustrativo. Esta demonstração não envia os dados.</p>
            <label>Nome<input placeholder="Seu nome" aria-label="Seu nome" /></label>
            <label>WhatsApp<input placeholder="(00) 00000-0000" aria-label="Seu WhatsApp" /></label>
            <label>Mensagem<textarea placeholder="Prefiro um horário de manhã" aria-label="Mensagem" rows={4} /></label>
            <button type="button" disabled>Enviar pedido</button>
          </form>
        </section>
      </main>

      <footer className="md-rodape">
        <div>
          <strong>{dados.nome}</strong>
          <p>{cidade}</p>
          {telefone && <p className="md-numero">{telefone}</p>}
        </div>
        <div>
          {recusado
            ? <p>Pedido registrado. Esta empresa não será mais contatada por esta prospecção.</p>
            : <p><a href="?recusar=1">Não quero mais ser contatado</a></p>}
          <p>Modelo de demonstração · JVS Soluções · Pato Branco-PR</p>
        </div>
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
  --ink: #122033;
  --navy: #17344b;
  --teal: #1c6f76;
  --cream: #f4f1eb;
  --gold: #9c7b4b;
  --line: rgba(18, 32, 51, 0.12);
  min-height: 100vh;
  background:
    radial-gradient(880px 380px at 100% 0%, rgba(28, 111, 118, 0.14), transparent 55%),
    var(--cream);
  color: var(--ink);
  font-family: "Sora", "Segoe UI", sans-serif;
}
.md * { box-sizing: border-box; }
.md-faixa { margin: 0; padding: 9px 16px; background: var(--navy); color: #d7efe8; font-size: 11px; letter-spacing: 0.16em; text-align: center; text-transform: uppercase; }
.md-nav { position: sticky; top: 0; z-index: 5; display: flex; align-items: center; justify-content: space-between; gap: 18px; padding: 18px 8vw; background: rgba(244, 241, 235, 0.94); border-bottom: 1px solid var(--line); backdrop-filter: blur(16px); }
.md-logo { display: flex; align-items: center; gap: 12px; max-width: 46vw; color: var(--ink); font-style: normal; font-weight: 650; text-decoration: none; }
.md-logo em { font-style: normal; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.md-logo span, .md-painel-topo span, .md-split-visual span { display: grid; place-items: center; flex: none; width: 44px; height: 44px; border-radius: 14px; background: var(--navy); color: #f4e7d4; font-size: 14px; font-weight: 700; }
.md-nav nav { display: flex; gap: 26px; }
.md-nav a { color: var(--ink); font-size: 14px; text-decoration: none; }
.md-nav-cta, .md-btn { display: inline-flex; align-items: center; justify-content: center; min-height: 48px; padding: 0 20px; border-radius: 999px; background: var(--teal); color: white; font-weight: 700; text-decoration: none; }
.md-btn-claro { background: transparent; color: var(--navy); box-shadow: inset 0 0 0 1.5px rgba(23, 52, 75, 0.28); }
.md-hero, .md-split, .md-cuidado, .md-contato { padding: 88px 8vw; }
.md-hero { display: grid; grid-template-columns: 1.25fr 0.75fr; gap: 56px; align-items: end; min-height: 78vh; }
.md-kicker { margin: 0 0 18px; color: var(--gold); font-size: 12px; font-weight: 750; letter-spacing: 0.18em; text-transform: uppercase; }
.md-kicker-claro { color: #e4d3b8; }
.md h1, .md h2, .md-citacao p { margin: 0; font-family: Georgia, "Times New Roman", serif; font-weight: 500; letter-spacing: -0.035em; }
.md h1 { max-width: 12ch; font-size: clamp(58px, 7vw, 104px); line-height: 0.9; }
.md h2 { font-size: clamp(36px, 4vw, 62px); line-height: 1.02; }
.md-lead, .md-split p, .md-grade p, .md-visita span, .md-contato form p { color: #516273; font-size: 17px; line-height: 1.7; }
.md-lead { max-width: 40rem; margin-top: 22px; }
.md-acoes { display: flex; flex-wrap: wrap; gap: 12px; margin-top: 32px; }
.md-painel { padding: 28px; border-radius: 30px; background: linear-gradient(165deg, rgba(255,255,255,0.08), transparent 42%), var(--navy); color: white; box-shadow: 0 34px 80px rgba(18, 32, 51, 0.2); }
.md-painel-topo { display: flex; align-items: center; justify-content: space-between; margin-bottom: 48px; }
.md-painel-topo p { margin: 0; color: #e4d3b8; font-size: 12px; letter-spacing: 0.16em; text-transform: uppercase; }
.md-painel h2 { color: white; font-size: 40px; }
.md-painel ul { display: grid; gap: 16px; margin: 28px 0 0; padding: 0; list-style: none; }
.md-painel li { display: grid; gap: 4px; padding-top: 14px; border-top: 1px solid rgba(255,255,255,0.14); }
.md-painel small { color: #d5e4ea; font-size: 11px; letter-spacing: 0.14em; text-transform: uppercase; }
.md-painel b { font-weight: 600; }
.md-numero { font-family: "Sora", "Segoe UI", sans-serif; font-variant-numeric: tabular-nums; font-feature-settings: "tnum"; letter-spacing: 0.01em; font-weight: 620; }
.md-numero-grande { margin: 8px 0 0; color: var(--ink); font-size: 40px; line-height: 1.15; }
.md-faixa-dados { display: grid; grid-template-columns: 1.4fr repeat(3, 1fr); gap: 18px; margin: 0 8vw; padding: 22px 0; border-top: 1px solid var(--line); border-bottom: 1px solid var(--line); }
.md-faixa-dados p { margin: 0; font-size: 15px; }
.md-split { display: grid; grid-template-columns: 0.85fr 1.15fr; gap: 64px; align-items: center; }
.md-split-visual { display: flex; flex-direction: column; justify-content: space-between; min-height: 460px; padding: 32px; border-radius: 32px; background: linear-gradient(180deg, #e7f3ef, #f7f1e6 70%); }
.md-split-visual span { width: 84px; height: 84px; border-radius: 26px; font-size: 28px; }
.md-split-visual p { max-width: 16ch; margin: 0; font-family: Georgia, serif; font-size: 34px; line-height: 1.15; color: var(--navy); }
.md-link { display: inline-block; margin-top: 18px; color: var(--teal); font-weight: 700; }
.md-cuidado { display: grid; gap: 36px; }
.md-intro { max-width: 40rem; }
.md-grade { display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; }
.md-grade article, .md-contato form { padding: 26px; border: 1px solid var(--line); border-radius: 24px; background: white; }
.md-grade span { color: var(--gold); font-size: 13px; letter-spacing: 0.14em; }
.md-grade h3 { margin: 18px 0 8px; font-size: 24px; }
.md-visita { display: grid; grid-template-columns: 0.8fr 1.2fr; gap: 40px; margin: 0 8vw 20px; padding: 64px; border-radius: 36px; background: var(--navy); color: white; }
.md-visita h2 { color: white; }
.md-visita ol { display: grid; gap: 22px; margin: 0; padding: 0; list-style: none; }
.md-visita li { display: grid; gap: 6px; padding-top: 18px; border-top: 1px solid rgba(255,255,255,0.14); }
.md-visita strong { font-size: 22px; }
.md-visita span { color: #d5e1e8; }
.md-citacao { padding: 92px 8vw; }
.md-citacao p { max-width: 16ch; font-size: clamp(40px, 5vw, 72px); line-height: 0.98; }
.md-citacao span { display: block; margin-top: 22px; color: var(--gold); letter-spacing: 0.08em; text-transform: uppercase; font-size: 13px; }
.md-contato { display: grid; grid-template-columns: 0.9fr 1.1fr; gap: 48px; align-items: start; }
.md-cidade { margin-bottom: 0; color: #516273; }
.md-contato form { display: grid; gap: 14px; }
.md-contato label { display: grid; gap: 7px; color: #516273; font-size: 13px; }
.md-contato input, .md-contato textarea, .md-contato button { width: 100%; border: 1px solid var(--line); border-radius: 14px; font: inherit; }
.md-contato input, .md-contato textarea { padding: 14px; background: #fbfaf7; }
.md-contato button { min-height: 50px; background: var(--navy); color: white; }
.md-rodape { display: flex; justify-content: space-between; gap: 24px; padding: 28px 8vw 110px; border-top: 1px solid var(--line); color: #66788a; font-size: 14px; }
.md-rodape strong { color: var(--ink); }
.md-rodape a { color: var(--teal); }
.md-whatsapp { position: fixed; right: 20px; bottom: 20px; z-index: 6; display: grid; width: 64px; height: 64px; place-items: center; border-radius: 50%; background: #1f8f55; box-shadow: 0 16px 34px rgba(31, 143, 85, 0.35); }
.md-whatsapp svg { width: 32px; height: 32px; fill: white; }
@media (max-width: 980px) {
  .md-nav nav { display: none; }
  .md-hero, .md-split, .md-grade, .md-visita, .md-contato, .md-faixa-dados, .md-rodape { grid-template-columns: 1fr; }
  .md-hero { min-height: 0; padding: 48px 20px; }
  .md-split, .md-cuidado, .md-contato { padding: 56px 20px; }
  .md-faixa-dados, .md-visita { margin-left: 20px; margin-right: 20px; }
  .md-visita, .md-citacao, .md-rodape { padding-left: 20px; padding-right: 20px; }
  .md-split-visual { min-height: 280px; }
  .md h1, .md-citacao p { max-width: none; }
  .md-numero-grande { font-size: 32px; }
}
`;
