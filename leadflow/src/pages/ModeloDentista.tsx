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
  ["01", "Avaliação", "A primeira conversa, com tempo para entender o que a pessoa procura."],
  ["02", "Prevenção", "Retorno e orientação para o cuidado não ficar só na urgência."],
  ["03", "Estética", "O sorriso apresentado com discrição, sem promessa exagerada."],
  ["04", "Rotina", "Acompanhamento para quem já conhece o consultório."],
  ["05", "Agenda", "O horário combinado pelo WhatsApp, sem formulário perdido."],
  ["06", "Chegada", "Cidade e mapa no mesmo lugar, para a visita ser óbvia."],
];

function apenasDigitos(valor?: string | null) {
  return (valor ?? "").replace(/\D/g, "");
}

function formatarTelefone(valor?: string | null) {
  let digitos = apenasDigitos(valor);
  if (!digitos) return "";
  if (digitos.startsWith("55") && digitos.length > 11) digitos = digitos.slice(2);
  digitos = digitos.slice(0, 11);
  if (digitos.length < 10) return valor?.trim() || digitos;
  const ddd = digitos.slice(0, 2);
  const resto = digitos.slice(2);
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

function Retrato({ sigla }: { sigla: string }) {
  return (
    <div className="md-retrato" aria-hidden="true">
      <svg viewBox="0 0 640 820" className="md-cena">
        <rect width="640" height="820" rx="36" fill="#143044" />
        <rect x="48" y="48" width="544" height="724" rx="28" fill="none" stroke="#c6a36a" strokeOpacity="0.45" />
        <path d="M90 250c70-120 150-170 230-170s160 50 230 170" fill="none" stroke="#e7f3ee" strokeWidth="10" />
        <path d="M150 250c46-70 96-104 170-104s124 34 170 104" fill="none" stroke="#c6a36a" strokeWidth="3" />
        <circle cx="320" cy="430" r="92" fill="#1c6f76" />
        <text x="320" y="448" textAnchor="middle" fill="#f6f1e8" fontSize="54" fontFamily="Georgia, serif">{sigla}</text>
        <rect x="120" y="580" width="400" height="1" fill="#c6a36a" opacity="0.7" />
        <circle cx="150" cy="150" r="6" fill="#c6a36a" />
        <circle cx="490" cy="620" r="6" fill="#e7f3ee" />
      </svg>
    </div>
  );
}

export default function ModeloDentista() {
  const { slug = "" } = useParams();
  const [busca] = useSearchParams();
  const [dados, setDados] = useState<DadosModelo | null>(null);
  const [estado, setEstado] = useState<"carregando" | "pronto" | "ausente">("carregando");
  const [recusado, setRecusado] = useState(false);

  useEffect(() => {
    const anterior = document.body.style.background;
    document.body.style.background = "#f3efe8";
    return () => {
      document.body.style.background = anterior;
    };
  }, []);

  useEffect(() => {
    let ativo = true;
    db.rpc("prospecta_ler_site_modelo", { p_slug: slug }).then(({ data, error }) => {
      if (!ativo) return;
      if (error || !data?.[0]) {
        setEstado("ausente");
        return;
      }
      setDados(data[0]);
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
  if (!dados || estado === "ausente") return <main className="md">Este modelo não está disponível.</main>;

  const cidade = dados.cidade?.trim() || "sua cidade";
  const nicho = dados.nicho?.trim() || "Odontologia";
  const whatsapp = apenasDigitos(dados.whatsapp || dados.telefone);
  const telefone = formatarTelefone(dados.telefone || dados.whatsapp);
  const conversa = whatsapp
    ? `https://wa.me/${whatsapp}?text=${encodeURIComponent(`Olá, gostaria de agendar um horário na ${dados.nome}.`)}`
    : null;
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Dentist",
    name: dados.nome,
    address: dados.cidade ? { "@type": "PostalAddress", addressLocality: dados.cidade, addressCountry: "BR" } : undefined,
    telephone: dados.telefone || dados.whatsapp || undefined,
    url: window.location.href,
  };

  return (
    <div className="md">
      <style>{css}</style>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <p className="md-faixa">Modelo de demonstração · proposta visual da JVS Soluções</p>
      <header className="md-nav">
        <a className="md-logo" href="#topo"><i>{monograma(dados.nome)}</i><em>{dados.nome}</em></a>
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
          <div>
            <p className="md-kicker">{nicho} · {cidade}</p>
            <h1>{dados.nome}</h1>
            <p className="md-lead">
              Uma recepção digital para quem procura a clínica em {cidade}.
              O nome aparece primeiro. O telefone, legível. O mapa, a um toque.
            </p>
            <div className="md-acoes">
              {conversa && <a className="md-btn" href={conversa}>Falar no WhatsApp</a>}
              <a className="md-btn md-btn-claro" href="#contato">Ver o contato</a>
            </div>
            <dl className="md-mini">
              <div><dt>Cidade</dt><dd>{cidade}</dd></div>
              <div><dt>Cuidado</dt><dd>{nicho}</dd></div>
              {telefone && <div><dt>Telefone</dt><dd className="md-numero">{telefone}</dd></div>}
            </dl>
          </div>
          <Retrato sigla={monograma(dados.nome)} />
        </section>

        <div className="md-letreiro" aria-hidden="true">
          <p>{dados.nome} · {cidade} · {nicho} · atendimento com hora marcada · {dados.nome} · {cidade} · {nicho} ·</p>
        </div>

        <section id="consultorio" className="md-split">
          <div className="md-moldura">
            <span>{monograma(dados.nome)}</span>
            <p>Calma na entrada. Clareza no contato.</p>
            <small>{cidade}</small>
          </div>
          <div className="md-texto">
            <p className="md-kicker">O consultório</p>
            <h2>A {dados.nome} passa a ter uma porta à altura do atendimento.</h2>
            <p>
              Em {cidade}, a decisão de chamar acontece no celular. Esta página segura
              o nome da clínica, o lugar e o telefone com a mesma ordem de uma recepção organizada.
            </p>
            <p>
              Nada de ano de fundação, volume de pacientes ou procedimento que a clínica
              não tenha publicado. O que está aqui já é público, só que composto como um consultório.
            </p>
            <div className="md-notas">
              <article><strong>Nome em evidência</strong><span>A marca da clínica abre a página, sem competir com anúncio.</span></article>
              <article><strong>Contato limpo</strong><span>O número usa fonte de texto, com dígitos alinhados.</span></article>
              <article><strong>Caminho curto</strong><span>WhatsApp e mapa ficam visíveis do começo ao fim.</span></article>
            </div>
          </div>
        </section>

        <section id="cuidado" className="md-cuidado">
          <div className="md-intro">
            <p className="md-kicker">O cuidado</p>
            <h2>O que o paciente encontra antes de sentar na cadeira.</h2>
          </div>
          <div className="md-grade">
            {cuidados.map(([numero, titulo, texto]) => (
              <article key={numero}>
                <span>{numero}</span>
                <h3>{titulo}</h3>
                <p>{texto}</p>
              </article>
            ))}
          </div>
        </section>

        <section id="visita" className="md-visita">
          <div className="md-visita-titulo">
            <p className="md-kicker md-kicker-claro">A visita</p>
            <h2>Do anúncio no Google até a porta do consultório.</h2>
          </div>
          <ol>
            <li><em>01</em><strong>Reconhece</strong><span>{dados.nome} aparece com {cidade}, num visual de consultório e não de panfleto.</span></li>
            <li><em>02</em><strong>Confere</strong><span>{telefone ? `O telefone ${telefone} fica grande, numa fonte feita para número.` : "O WhatsApp fica à vista para a conversa começar."}</span></li>
            <li><em>03</em><strong>Chama</strong><span>O botão acompanha a rolagem e abre a conversa já com o nome da clínica.</span></li>
            <li><em>04</em><strong>Chega</strong><span>{dados.mapa ? "O mapa abre a localização publicada da clínica." : `A cidade ${cidade} orienta a chegada.`}</span></li>
          </ol>
        </section>

        <section className="md-citacao">
          <p>O consultório começa a ser escolhido quando parece fácil de confiar.</p>
          <span>{dados.nome}</span>
          <span>{cidade}</span>
        </section>

        <section id="contato" className="md-contato">
          <div>
            <p className="md-kicker">Recepção</p>
            <h2>Fale com a {dados.nome}.</h2>
            <p className="md-cidade-linha">{cidade} · {nicho}</p>
            {telefone && (
              <a className="md-numero md-numero-grande" href={conversa || `tel:${whatsapp}`}>{telefone}</a>
            )}
            <div className="md-acoes">
              {conversa && <a className="md-btn" href={conversa}>Chamar no WhatsApp</a>}
              {dados.mapa && <a className="md-btn md-btn-claro" href={dados.mapa}>Abrir o mapa</a>}
            </div>
          </div>
          <form onSubmit={(evento) => evento.preventDefault()}>
            <p>Pedido de horário ilustrativo. A demonstração não envia estes dados.</p>
            <label>Nome<input placeholder="Seu nome" aria-label="Seu nome" /></label>
            <label>WhatsApp<input placeholder="(00) 00000-0000" aria-label="Seu WhatsApp" /></label>
            <label>Quando<textarea rows={4} placeholder="Prefiro um horário de manhã" aria-label="Mensagem" /></label>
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
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12.04 2C6.58 2 2.15 6.4 2.15 11.83c0 1.74.46 3.44 1.34 4.94L2 22l5.39-1.4a10 10 0 0 0 4.65 1.15h.01c5.46 0 9.89-4.4 9.89-9.83C21.94 6.4 17.5 2 12.04 2zm5.76 14.04c-.24.68-1.4 1.3-1.94 1.38-.5.07-1.12.1-1.81-.11-.42-.13-.95-.3-1.64-.59-2.88-1.24-4.76-4.14-4.9-4.33-.14-.19-1.16-1.54-1.16-2.94s.73-2.08 1-2.37c.24-.26.64-.38 1.02-.38.12 0 .23 0 .33.01.3.01.45-.02.68.52.24.58.83 2 .9 2.15.07.14.12.31.02.5-.1.19-.14.31-.28.48-.14.16-.29.37-.42.49-.14.13-.28.28-.12.54.16.26.7 1.15 1.5 1.86 1.03.92 1.9 1.2 2.17 1.34.26.13.42.11.57-.07.16-.19.67-.78.85-1.05.18-.26.36-.22.6-.13.24.1 1.53.72 1.79.85.26.13.44.19.5.3.07.1.07.61-.17 1.29z" /></svg>
        </a>
      )}
    </div>
  );
}

const css = `
@import url("https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,500;9..144,620&family=Outfit:wght@400;500;620;700&display=swap");
.md { --ink:#122033; --navy:#143044; --teal:#1c6f76; --cream:#f3efe8; --gold:#b8925a; --line:rgba(18,32,51,.12); min-height:100vh; background:radial-gradient(900px 420px at 110% -10%, rgba(28,111,118,.18), transparent 60%), var(--cream); color:var(--ink); font-family:Outfit, "Segoe UI", sans-serif; }
.md * { box-sizing:border-box; }
.md-faixa { margin:0; padding:10px 16px; background:var(--navy); color:#d7efe8; font-size:11px; letter-spacing:.18em; text-align:center; text-transform:uppercase; }
.md-nav { position:sticky; top:0; z-index:5; display:flex; align-items:center; justify-content:space-between; gap:18px; padding:18px 7vw; background:rgba(243,239,232,.92); border-bottom:1px solid var(--line); backdrop-filter:blur(16px); }
.md-logo { display:flex; align-items:center; gap:12px; max-width:48vw; color:var(--ink); font-weight:650; text-decoration:none; }
.md-logo em { font-style:normal; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
.md-logo i, .md-moldura span { display:grid; place-items:center; width:46px; height:46px; border-radius:16px; background:var(--navy); color:#f4e7d4; font-style:normal; font-family:Fraunces, Georgia, serif; }
.md-nav nav { display:flex; gap:28px; }
.md-nav a { color:var(--ink); font-size:14px; letter-spacing:.04em; text-decoration:none; }
.md-nav-cta, .md-btn { display:inline-flex; align-items:center; justify-content:center; min-height:50px; padding:0 22px; border-radius:999px; background:var(--teal); color:#fff; font-weight:700; text-decoration:none; }
.md-btn-claro { background:transparent; color:var(--navy); box-shadow:inset 0 0 0 1.5px rgba(20,48,68,.3); }
.md-hero { display:grid; grid-template-columns:1.15fr .85fr; gap:48px; align-items:center; min-height:calc(100vh - 120px); padding:64px 7vw 36px; }
.md-kicker { margin:0 0 18px; color:var(--gold); font-size:12px; font-weight:700; letter-spacing:.2em; text-transform:uppercase; }
.md-kicker-claro { color:#e6d3b4; }
.md h1, .md h2, .md-citacao p { margin:0; font-family:Fraunces, Georgia, serif; font-weight:560; letter-spacing:-.04em; }
.md h1 { font-size:clamp(64px, 7.4vw, 118px); line-height:.88; max-width:11ch; }
.md h2 { font-size:clamp(40px, 4.6vw, 68px); line-height:.98; }
.md-lead, .md-texto p, .md-grade p, .md-visita span { color:#526373; font-size:18px; line-height:1.65; }
.md-lead { max-width:38rem; margin-top:24px; }
.md-acoes { display:flex; flex-wrap:wrap; gap:12px; margin-top:28px; }
.md-mini { display:grid; grid-template-columns:repeat(3, minmax(0,1fr)); gap:18px; max-width:640px; margin:42px 0 0; }
.md-mini div { padding-top:14px; border-top:1px solid var(--line); }
.md-mini dt { color:var(--gold); font-size:11px; letter-spacing:.16em; text-transform:uppercase; }
.md-mini dd { margin:6px 0 0; font-size:16px; }
.md-numero { font-family:Outfit, "Segoe UI", sans-serif; font-weight:620; font-variant-numeric:tabular-nums lining-nums; letter-spacing:.04em; font-feature-settings:"tnum" 1, "lnum" 1; }
.md-numero-grande, .md-contato .md-numero { display:inline-block; margin-top:12px; color:var(--ink); font-size:clamp(32px, 4vw, 52px); line-height:1; text-decoration:none; }
.md-retrato { min-height:640px; }
.md-cena { width:100%; height:100%; filter:drop-shadow(0 30px 60px rgba(18,32,51,.2)); }
.md-letreiro { overflow:hidden; border-block:1px solid var(--line); background:#fff; }
.md-letreiro p { margin:0; padding:16px 0; font-size:14px; letter-spacing:.22em; text-transform:uppercase; white-space:nowrap; }
.md-split, .md-cuidado, .md-contato { padding:96px 7vw; }
.md-split { display:grid; grid-template-columns:.8fr 1.2fr; gap:64px; align-items:center; }
.md-moldura { display:flex; flex-direction:column; justify-content:space-between; min-height:520px; padding:36px; border-radius:36px; background:linear-gradient(180deg, #e7f3ef 0%, #f8f1e4 100%); }
.md-moldura span { width:92px; height:92px; border-radius:28px; font-size:32px; }
.md-moldura p { max-width:12ch; margin:0; font-family:Fraunces, Georgia, serif; font-size:48px; line-height:1.02; color:var(--navy); }
.md-moldura small { color:var(--gold); letter-spacing:.16em; text-transform:uppercase; }
.md-notas { display:grid; gap:14px; margin-top:28px; }
.md-notas article, .md-grade article, .md-contato form { padding:24px; border:1px solid var(--line); border-radius:24px; background:#fff; }
.md-notas strong, .md-grade h3 { display:block; margin-bottom:6px; font-size:20px; }
.md-cuidado { display:grid; gap:42px; }
.md-intro { max-width:46rem; }
.md-grade { display:grid; grid-template-columns:repeat(3, 1fr); gap:16px; }
.md-grade span { color:var(--gold); letter-spacing:.16em; }
.md-visita { margin:0 7vw; padding:72px; border-radius:40px; background:radial-gradient(500px 220px at 100% 0%, rgba(198,163,106,.25), transparent 50%), var(--navy); color:#fff; }
.md-visita h2 { max-width:14ch; color:#fff; }
.md-visita ol { display:grid; grid-template-columns:1fr 1fr; gap:22px 32px; margin:36px 0 0; padding:0; list-style:none; }
.md-visita li { display:grid; gap:8px; padding-top:18px; border-top:1px solid rgba(255,255,255,.16); }
.md-visita em { color:#e6d3b4; font-style:normal; letter-spacing:.14em; }
.md-visita strong { font-size:26px; }
.md-visita span { color:#d5e2e8; }
.md-citacao { display:grid; gap:18px; padding:110px 7vw; }
.md-citacao p { max-width:14ch; font-size:clamp(48px, 6vw, 88px); line-height:.92; }
.md-citacao span { color:var(--gold); letter-spacing:.14em; text-transform:uppercase; }
.md-contato { display:grid; grid-template-columns:.9fr 1.1fr; gap:56px; }
.md-contato form { display:grid; gap:14px; padding:28px; }
.md-contato label { display:grid; gap:6px; color:#526373; font-size:13px; }
.md-contato input, .md-contato textarea, .md-contato button { width:100%; border:1px solid var(--line); border-radius:16px; font:inherit; }
.md-contato input, .md-contato textarea { padding:14px 16px; background:#fbfaf7; }
.md-contato button { min-height:52px; background:var(--navy); color:#fff; }
.md-rodape { display:flex; justify-content:space-between; gap:24px; padding:28px 7vw 120px; border-top:1px solid var(--line); color:#66788a; }
.md-rodape strong { color:var(--ink); font-size:20px; }
.md-rodape a { color:var(--teal); }
.md-whatsapp { position:fixed; right:22px; bottom:22px; z-index:6; display:grid; width:66px; height:66px; place-items:center; border-radius:50%; background:#1f8f55; box-shadow:0 18px 40px rgba(31,143,85,.35); }
.md-whatsapp svg { width:34px; height:34px; fill:#fff; }
@media (max-width:980px) {
  .md-nav nav { display:none; }
  .md-hero, .md-split, .md-grade, .md-visita ol, .md-contato, .md-mini { grid-template-columns:1fr; }
  .md-hero { min-height:0; padding:42px 20px 10px; }
  .md-split, .md-cuidado, .md-contato, .md-citacao { padding:64px 20px; }
  .md-visita { margin:0 20px; padding:36px 22px; }
  .md-rodape { display:grid; padding:24px 20px 110px; }
  .md h1, .md-citacao p, .md-visita h2 { max-width:none; }
  .md-retrato { min-height:420px; }
}
`;
