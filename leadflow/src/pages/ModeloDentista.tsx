import { useEffect, useRef, useState } from "react";
import { useParams, useSearchParams } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { hideBootLoader } from "@/lib/bootLoader";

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

const tratamentos = [
  ["Avaliação inicial", "A consulta que começa ouvindo a queixa, antes de falar em orçamento.", "M4 14c2-6 6-9 8-9s6 3 8 9"],
  ["Limpeza e prevenção", "O cuidado de rotina que evita o tratamento caro lá na frente.", "M12 3v18M5 9h14"],
  ["Estética do sorriso", "Resultado natural, explicado com calma e sem promessa exagerada.", "M4 15c3 4 13 4 16 0"],
  ["Ortodontia", "Aparelho com etapas definidas e retorno sempre combinado.", "M3 12h18M7 8v8M17 8v8"],
  ["Implantes", "Planejamento em fases, para a decisão ser tomada com segurança.", "M12 3l4 5-4 13-4-13z"],
  ["Urgência", "Dor não espera: o contato direto fica visível em toda a página.", "M12 2v12M12 18v2"],
];

const motivos = [
  ["Atendimento com hora marcada", "A agenda é combinada antes, então a sala de espera não vira incerteza."],
  ["Explicação antes do procedimento", "O paciente entende o que será feito e por quê, em palavras simples."],
  ["Contato direto com a clínica", "A conversa acontece no WhatsApp, sem formulário que ninguém responde."],
];

const horarios = [
  ["Segunda a sexta", "Horário comercial"],
  ["Sábado", "Agenda sob consulta"],
  ["Urgências", "Avise pelo WhatsApp"],
];

const perguntas = [
  ["Preciso de encaminhamento para a primeira consulta?", "Não. A primeira conversa serve para entender a queixa e explicar o que pode ser feito."],
  ["Como combino o meu horário?", "Pelo WhatsApp do consultório, no botão que acompanha esta página."],
  ["Posso levar um acompanhante?", "Sim. Avise ao marcar para a recepção organizar o atendimento."],
  ["Quanto tempo dura a primeira visita?", "O tempo necessário para examinar, explicar e combinar os próximos passos."],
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

// Enquanto os dados não chegam, as iniciais saem do próprio endereço da página.
function monogramaDoSlug(slug: string) {
  const palavras = slug.replace(/-[a-z0-9]{6}$/i, "").split("-").filter(Boolean);
  return monograma(palavras.join(" ") || "Clinica");
}

// Contato da JVS para o dono da clínica comentar a proposta.
const JVS_WHATSAPP = "5546991163405";
const JVS_TELEFONE = "(46) 99116-3405";
const INTERVALO_CONVITE_MS = 60_000;

// Cena do topo: um ambiente de consultório desenhado, sem foto de banco de imagem.
function Vitrine({ sigla, cidade }: { sigla: string; cidade: string }) {
  return (
    <div className="md-vitrine">
      <div className="md-vitrine-halo" aria-hidden="true" />
      <svg className="md-vitrine-cena" viewBox="0 0 560 700" aria-hidden="true">
        <defs>
          <linearGradient id="mdFundo" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#15384d" />
            <stop offset="100%" stopColor="#0a1f2d" />
          </linearGradient>
          <linearGradient id="mdLuz" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#7ee0d2" stopOpacity="0.5" />
            <stop offset="100%" stopColor="#7ee0d2" stopOpacity="0" />
          </linearGradient>
        </defs>
        <rect width="560" height="700" rx="40" fill="url(#mdFundo)" />
        <ellipse cx="280" cy="128" rx="250" ry="152" fill="url(#mdLuz)" />
        <path d="M90 300c60-130 130-190 190-190s130 60 190 190" fill="none" stroke="#e9f6f1" strokeOpacity=".4" strokeWidth="1.5" />
        <path d="M140 330c42-84 90-124 140-124s98 40 140 124" fill="none" stroke="#c9a46a" strokeOpacity=".7" strokeWidth="1.5" />
        <circle cx="280" cy="330" r="98" fill="none" stroke="#c9a46a" strokeOpacity=".45" />
        <circle cx="280" cy="330" r="78" fill="#1c6f76" />
        <text x="280" y="352" textAnchor="middle" fill="#f6f1e8" fontSize="48" fontFamily="Fraunces, Georgia, serif">{sigla}</text>
        <rect x="120" y="470" width="320" height="1" fill="#c9a46a" opacity=".5" />
        <circle cx="150" cy="520" r="3" fill="#7ee0d2" />
        <circle cx="410" cy="200" r="3" fill="#c9a46a" />
      </svg>
      <div className="md-flutua md-flutua-a">
        <strong>Hora marcada</strong>
        <span>Agenda combinada antes da visita</span>
      </div>
      <div className="md-flutua md-flutua-b">
        <strong>{cidade}</strong>
        <span>Localização publicada no mapa</span>
      </div>
    </div>
  );
}

export default function ModeloDentista() {
  const { slug = "" } = useParams();
  const [busca] = useSearchParams();
  const [dados, setDados] = useState<DadosModelo | null>(null);
  const [estado, setEstado] = useState<"carregando" | "pronto" | "ausente">("carregando");
  const [recusado, setRecusado] = useState(false);
  const [convite, setConvite] = useState(false);
  const raiz = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // O visitante do modelo não espera o LeadFlow: o loading do app sai na hora.
    hideBootLoader();
    const anterior = document.body.style.background;
    document.body.style.background = "#0b1a26";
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

  // O convite volta a cada minuto: fechar só adia até a próxima vez.
  useEffect(() => {
    if (estado !== "pronto" || convite) return;
    const relogio = window.setTimeout(() => setConvite(true), INTERVALO_CONVITE_MS);
    return () => window.clearTimeout(relogio);
  }, [estado, convite]);

  useEffect(() => {
    if (!convite) return;
    const aoTeclar = (evento: KeyboardEvent) => {
      if (evento.key === "Escape") setConvite(false);
    };
    window.addEventListener("keydown", aoTeclar);
    return () => window.removeEventListener("keydown", aoTeclar);
  }, [convite]);

  // Cada bloco entra ao aparecer na tela e a barra do topo segue a leitura.
  useEffect(() => {
    if (estado !== "pronto" || !raiz.current) return;
    const no = raiz.current;
    const alvos = no.querySelectorAll("[data-surge]");
    const observador = new IntersectionObserver(
      (entradas) => {
        entradas.forEach((entrada) => {
          if (!entrada.isIntersecting) return;
          entrada.target.classList.add("md-visivel");
          observador.unobserve(entrada.target);
        });
      },
      { rootMargin: "0px 0px -12% 0px", threshold: 0.12 },
    );
    alvos.forEach((alvo) => observador.observe(alvo));

    const aoRolar = () => {
      const total = document.documentElement.scrollHeight - window.innerHeight;
      const lido = total > 0 ? window.scrollY / total : 0;
      no.style.setProperty("--md-progresso", `${Math.min(1, Math.max(0, lido)) * 100}%`);
    };
    aoRolar();
    window.addEventListener("scroll", aoRolar, { passive: true });
    return () => {
      observador.disconnect();
      window.removeEventListener("scroll", aoRolar);
    };
  }, [estado]);

  if (estado === "carregando") {
    return (
      <main className="md md-abertura">
        <style>{css}</style>
        <div className="md-abertura-marca">
          <span>{monogramaDoSlug(slug)}</span>
          <i aria-hidden="true" />
        </div>
      </main>
    );
  }
  if (!dados || estado === "ausente") {
    return (
      <main className="md md-abertura">
        <style>{css}</style>
        <p className="md-abertura-texto">Este modelo não está disponível.</p>
      </main>
    );
  }

  const cidade = dados.cidade?.trim() || "sua cidade";
  const nicho = dados.nicho?.trim() || "Odontologia";
  const sigla = monograma(dados.nome);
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
    <div className="md" ref={raiz}>
      <style>{css}</style>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <div className="md-grao" aria-hidden="true" />

      <p className="md-selo">Modelo de demonstração · proposta visual da JVS Soluções</p>

      <header className="md-nav">
        <span className="md-progresso" aria-hidden="true" />
        <a className="md-logo" href="#topo"><i>{sigla}</i><em>{dados.nome}</em></a>
        <nav>
          <a href="#consultorio">Consultório</a>
          <a href="#tratamentos">Tratamentos</a>
          <a href="#visita">A visita</a>
          <a href="#agenda">Agenda</a>
          <a href="#duvidas">Dúvidas</a>
        </nav>
        {conversa && <a className="md-btn md-btn-sm" href={conversa}>Agendar horário</a>}
      </header>

      <main id="topo">
        <section className="md-hero">
          <div className="md-hero-texto">
            <span className="md-pilula"><i /> {nicho} em {cidade}</span>
            <h1>Seu sorriso merece <em>um consultório inteiro</em> pensado nele.</h1>
            <p className="md-lead">
              A {dados.nome} atende em {cidade} com hora marcada. Aqui você encontra
              o contato direto, o caminho até a clínica e o que esperar da primeira visita.
            </p>
            <div className="md-acoes">
              {conversa && <a className="md-btn" href={conversa}>Agendar pelo WhatsApp</a>}
              {dados.mapa && <a className="md-btn md-btn-fantasma" href={dados.mapa}>Ver no mapa</a>}
            </div>
            {telefone && (
              <a className="md-tel-hero" href={conversa || `tel:${whatsapp}`}>
                <small>Fale agora</small>
                <strong className="md-numero">{telefone}</strong>
              </a>
            )}
            <ul className="md-chips">
              <li>Hora marcada</li>
              <li>Atendimento humano</li>
              <li>Resposta pelo WhatsApp</li>
            </ul>
          </div>
          <Vitrine sigla={sigla} cidade={cidade} />
        </section>

        <div className="md-letreiro" aria-hidden="true">
          <div>
            {Array.from({ length: 2 }).map((_, indice) => (
              <p key={indice}>
                {dados.nome} <i /> {cidade} <i /> {nicho} <i /> hora marcada <i /> atendimento humano <i />
              </p>
            ))}
          </div>
        </div>

        <section className="md-motivos" data-surge>
          {motivos.map(([titulo, texto], indice) => (
            <article key={titulo}>
              <span>{String(indice + 1).padStart(2, "0")}</span>
              <h3>{titulo}</h3>
              <p>{texto}</p>
            </article>
          ))}
        </section>

        <section id="consultorio" className="md-sobre" data-surge>
          <div className="md-sobre-arte">
            <div className="md-cartao-vidro">
              <span>{sigla}</span>
              <p>Um ambiente calmo para uma decisão tranquila.</p>
              <small>{cidade}</small>
            </div>
          </div>
          <div className="md-sobre-texto">
            <p className="md-olho">O consultório</p>
            <h2>Cada detalhe aqui existe para o paciente dizer sim com confiança.</h2>
            <p>
              A escolha do dentista acontece em segundos, no celular. Quando a clínica
              aparece organizada, o receio diminui e a conversa começa.
            </p>
            <p>
              Esta página coloca o nome da {dados.nome}, a cidade e o contato na ordem
              certa: primeiro a confiança, depois o convite para marcar.
            </p>
            <ul className="md-provas">
              <li><strong>Hora marcada</strong><span>O paciente chega sabendo que será atendido.</span></li>
              <li><strong>Contato direto</strong><span>O WhatsApp acompanha a rolagem inteira.</span></li>
              <li><strong>Chegada simples</strong><span>Cidade e mapa juntos, sem procurar endereço.</span></li>
            </ul>
          </div>
        </section>

        <section id="tratamentos" className="md-tratamentos" data-surge>
          <div className="md-cabeca">
            <p className="md-olho">Tratamentos</p>
            <h2>O cuidado explicado do jeito que o paciente entende.</h2>
            <p className="md-sub">Cada item abre uma conversa direta com a clínica, sem intermediário.</p>
          </div>
          <div className="md-grade">
            {tratamentos.map(([titulo, texto, traco]) => (
              <article key={titulo}>
                <span className="md-icone">
                  <svg viewBox="0 0 24 24" aria-hidden="true"><path d={traco} /></svg>
                </span>
                <h3>{titulo}</h3>
                <p>{texto}</p>
                {conversa && <a href={conversa}>Quero saber mais →</a>}
              </article>
            ))}
          </div>
        </section>

        <section id="visita" className="md-visita" data-surge>
          <div className="md-visita-topo">
            <p className="md-olho md-olho-claro">A visita</p>
            <h2>Quatro passos entre a busca no Google e a cadeira.</h2>
          </div>
          <ol>
            <li><em>01</em><strong>Encontra</strong><span>{dados.nome} aparece com {cidade}, num visual de consultório.</span></li>
            <li><em>02</em><strong>Confia</strong><span>A página é limpa, rápida e fácil de ler no celular.</span></li>
            <li><em>03</em><strong>Chama</strong><span>{telefone ? `O número ${telefone} fica visível em qualquer rolagem.` : "O WhatsApp fica visível em qualquer rolagem."}</span></li>
            <li><em>04</em><strong>Chega</strong><span>{dados.mapa ? "O mapa abre a localização publicada da clínica." : `A cidade ${cidade} orienta a chegada.`}</span></li>
          </ol>
        </section>

        <section className="md-frase" data-surge>
          <p>Quem transmite cuidado na tela<br />transmite cuidado na cadeira.</p>
          <span>{dados.nome} · {cidade}</span>
        </section>

        <section id="agenda" className="md-agenda" data-surge>
          <div>
            <p className="md-olho">Agenda e chegada</p>
            <h2>Combine o horário antes de sair de casa.</h2>
            <ul className="md-horarios">
              {horarios.map(([dia, info]) => (
                <li key={dia}><strong>{dia}</strong><span>{info}</span></li>
              ))}
            </ul>
            <p className="md-nota">Os horários exatos ficam a cargo da clínica confirmar no WhatsApp.</p>
          </div>
          <div className="md-local">
            <p className="md-olho">Onde fica</p>
            <strong>{cidade}</strong>
            {telefone && <a className="md-numero md-local-tel" href={conversa || `tel:${whatsapp}`}>{telefone}</a>}
            <div className="md-acoes">
              {dados.mapa && <a className="md-btn md-btn-fantasma" href={dados.mapa}>Abrir no mapa</a>}
              {conversa && <a className="md-btn" href={conversa}>Chamar agora</a>}
            </div>
          </div>
        </section>

        <section id="duvidas" className="md-duvidas" data-surge>
          <div className="md-cabeca">
            <p className="md-olho">Dúvidas</p>
            <h2>As perguntas que antecedem o primeiro contato.</h2>
          </div>
          <div className="md-faq">
            {perguntas.map(([pergunta, resposta]) => (
              <details key={pergunta}>
                <summary>{pergunta}<i aria-hidden="true" /></summary>
                <p>{resposta}</p>
              </details>
            ))}
          </div>
        </section>

        <section id="contato" className="md-chamada" data-surge>
          <div className="md-chamada-brilho" aria-hidden="true" />
          <div>
            <p className="md-olho md-olho-claro">Recepção</p>
            <h2>Marque um horário com a {dados.nome}.</h2>
            <p className="md-chamada-linha">{cidade} · {nicho}</p>
            {telefone && (
              <a className="md-numero md-tel-grande" href={conversa || `tel:${whatsapp}`}>{telefone}</a>
            )}
            <div className="md-acoes">
              {conversa && <a className="md-btn" href={conversa}>Chamar no WhatsApp</a>}
              {dados.mapa && <a className="md-btn md-btn-fantasma md-btn-claro" href={dados.mapa}>Como chegar</a>}
            </div>
          </div>
          <form onSubmit={(evento) => evento.preventDefault()}>
            <p>Pedido de horário ilustrativo. A demonstração não envia estes dados.</p>
            <label>Nome<input placeholder="Seu nome" aria-label="Seu nome" /></label>
            <label>WhatsApp<input placeholder="(00) 00000-0000" aria-label="Seu WhatsApp" /></label>
            <label>Quando prefere<textarea rows={3} placeholder="Manhã, a partir de terça" aria-label="Preferência de horário" /></label>
            <button type="button" disabled>Enviar pedido</button>
          </form>
        </section>
      </main>

      <footer className="md-rodape">
        <div>
          <i className="md-rodape-sigla">{sigla}</i>
          <strong>{dados.nome}</strong>
          <p>{cidade} · {nicho}</p>
          {telefone && <p className="md-numero">{telefone}</p>}
        </div>
        <div>
          {recusado
            ? <p>Pedido registrado. Esta empresa não será mais contatada por esta prospecção.</p>
            : <p><a href="?recusar=1">Não quero mais ser contatado</a></p>}
          <p>Modelo de demonstração · JVS Soluções · Pato Branco-PR</p>
        </div>
      </footer>

      {convite && (
        <div className="md-convite" role="dialog" aria-modal="true" aria-labelledby="md-convite-titulo">
          <button type="button" className="md-convite-fundo" aria-label="Fechar" onClick={() => setConvite(false)} />
          <div className="md-convite-caixa">
            <p className="md-olho">JVS Soluções</p>
            <h2 id="md-convite-titulo">O que você achou deste site?</h2>
            <p>
              Este é um modelo feito para a {dados.nome}. Me conte pelo WhatsApp o que
              mudaria, e deixo o site pronto no ar com o domínio da clínica.
            </p>
            <a
              className="md-btn"
              href={`https://wa.me/${JVS_WHATSAPP}?text=${encodeURIComponent(`Olá Jean, vi o site modelo da ${dados.nome} e quero falar sobre ele.`)}`}
            >
              Falar com a JVS · {JVS_TELEFONE}
            </a>
            <button type="button" className="md-convite-depois" onClick={() => setConvite(false)}>
              Continuar vendo o site
            </button>
          </div>
        </div>
      )}

      {conversa && (
        <a className="md-whatsapp" href={conversa} aria-label="Abrir WhatsApp">
          <svg viewBox="0 0 24 24" width="28" height="28" aria-hidden="true"><path d="M12.04 2C6.58 2 2.15 6.4 2.15 11.83c0 1.74.46 3.44 1.34 4.94L2 22l5.39-1.4a10 10 0 0 0 4.65 1.15h.01c5.46 0 9.89-4.4 9.89-9.83C21.94 6.4 17.5 2 12.04 2zm5.76 14.04c-.24.68-1.4 1.3-1.94 1.38-.5.07-1.12.1-1.81-.11-.42-.13-.95-.3-1.64-.59-2.88-1.24-4.76-4.14-4.9-4.33-.14-.19-1.16-1.54-1.16-2.94s.73-2.08 1-2.37c.24-.26.64-.38 1.02-.38.12 0 .23 0 .33.01.3.01.45-.02.68.52.24.58.83 2 .9 2.15.07.14.12.31.02.5-.1.19-.14.31-.28.48-.14.16-.29.37-.42.49-.14.13-.28.28-.12.54.16.26.7 1.15 1.5 1.86 1.03.92 1.9 1.2 2.17 1.34.26.13.42.11.57-.07.16-.19.67-.78.85-1.05.18-.26.36-.22.6-.13.24.1 1.53.72 1.79.85.26.13.44.19.5.3.07.1.07.61-.17 1.29z" /></svg>
          <span>Agendar</span>
        </a>
      )}
    </div>
  );
}

const css = `
@import url("https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,400;9..144,600&family=Outfit:wght@400;500;600;700&display=swap");
.md {
  --tinta:#0b1a26; --fundo:#f5f1ea; --papel:#fffdf9; --mar:#0f2b3c;
  --agua:#1f8f8f; --menta:#7ee0d2; --ouro:#c9a46a; --linha:rgba(11,26,38,.1);
  --md-progresso:0%;
  position:relative; min-height:100vh; color:var(--tinta);
  background:
    radial-gradient(1100px 520px at 108% -8%, rgba(31,143,143,.2), transparent 62%),
    radial-gradient(760px 420px at -10% 18%, rgba(201,164,106,.18), transparent 60%),
    var(--fundo);
  font-family:Outfit,"Segoe UI",sans-serif;
  overflow-x:hidden;
}
.md * { box-sizing:border-box; }
.md-abertura { display:grid; place-items:center; min-height:100vh; padding:40px 24px; }
.md-abertura-marca { display:grid; gap:22px; justify-items:center; }
.md-abertura-marca span { display:grid; place-items:center; width:104px; height:104px; border-radius:34px; font-family:Fraunces,Georgia,serif; font-size:38px; color:#f7f2e9;
  background:linear-gradient(150deg,#1f8f8f,#0f2b3c); box-shadow:0 22px 48px rgba(15,43,60,.3); animation:mdPulsa 1.8s ease-in-out infinite; }
.md-abertura-marca i { display:block; width:120px; height:3px; border-radius:3px; background:rgba(15,43,60,.12); overflow:hidden; position:relative; }
.md-abertura-marca i::after { content:""; position:absolute; inset:0 auto 0 0; width:40%; border-radius:3px; background:linear-gradient(90deg,#23a8a0,#c9a46a); animation:mdCorre 1.4s ease-in-out infinite; }
.md-abertura-texto { color:#50616f; }
@keyframes mdPulsa { 50% { transform:translateY(-8px) scale(1.03); } }
@keyframes mdCorre { from { transform:translateX(-100%); } to { transform:translateX(250%); } }
.md-convite { position:fixed; inset:0; z-index:12; display:grid; place-items:center; padding:20px; }
.md-convite-fundo { position:absolute; inset:0; border:0; padding:0; background:rgba(8,20,30,.62); backdrop-filter:blur(6px); cursor:pointer; }
.md-convite-caixa { position:relative; display:grid; gap:14px; width:min(460px,100%); padding:34px; border-radius:30px; background:var(--papel);
  box-shadow:0 40px 90px rgba(8,20,30,.42); animation:mdSobe .35s cubic-bezier(.2,.7,.2,1); }
.md-convite-caixa h2 { font-size:clamp(28px,4vw,38px); }
.md-convite-caixa p { margin:0; color:#50616f; line-height:1.6; }
.md-convite-caixa .md-btn { margin-top:8px; }
.md-convite-depois { border:0; background:none; color:#6b7c8a; font:inherit; font-size:14px; cursor:pointer; text-decoration:underline; }
@keyframes mdSobe { from { opacity:0; transform:translateY(18px); } }
.md-grao { position:fixed; inset:0; z-index:0; pointer-events:none; opacity:.4;
  background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='3'/%3E%3C/filter%3E%3Crect width='160' height='160' filter='url(%23n)' opacity='.055'/%3E%3C/svg%3E"); }
.md > *:not(.md-grao) { position:relative; z-index:1; }
.md-selo { margin:0; padding:10px 16px; background:var(--mar); color:#cdeee6; font-size:11px; letter-spacing:.2em; text-align:center; text-transform:uppercase; }
.md-nav { position:sticky; top:0; z-index:8; display:flex; align-items:center; justify-content:space-between; gap:18px; padding:16px 6vw; background:rgba(245,241,234,.82); border-bottom:1px solid var(--linha); backdrop-filter:blur(18px) saturate(140%); }
.md-progresso { position:absolute; left:0; bottom:-1px; width:var(--md-progresso); height:2px; background:linear-gradient(90deg,#23a8a0,#c9a46a); transition:width .12s linear; }
.md-logo { display:flex; align-items:center; gap:12px; max-width:50vw; color:var(--tinta); font-weight:650; text-decoration:none; }
.md-logo em { font-style:normal; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
.md-logo i, .md-cartao-vidro span, .md-rodape-sigla { display:grid; place-items:center; flex:none; width:46px; height:46px; border-radius:16px; font-style:normal; font-family:Fraunces,Georgia,serif; color:#f7f2e9;
  background:linear-gradient(150deg,#1f8f8f,#0f2b3c); box-shadow:0 10px 24px rgba(15,43,60,.28); }
.md-nav nav { display:flex; gap:24px; }
.md-nav nav a { position:relative; color:var(--tinta); font-size:14px; text-decoration:none; }
.md-nav nav a::after { content:""; position:absolute; left:0; bottom:-6px; width:0; height:2px; background:var(--agua); transition:width .25s ease; }
.md-nav nav a:hover::after { width:100%; }
.md-btn { display:inline-flex; align-items:center; justify-content:center; min-height:54px; padding:0 26px; border-radius:999px; color:#fff; font-weight:650; text-decoration:none;
  background:linear-gradient(135deg,#23a8a0,#136f78); box-shadow:0 16px 34px rgba(19,111,120,.3); transition:transform .22s ease, box-shadow .22s ease; }
.md-btn:hover { transform:translateY(-2px); box-shadow:0 22px 44px rgba(19,111,120,.38); }
.md-btn-sm { min-height:44px; padding:0 18px; font-size:14px; }
.md-btn-fantasma { background:transparent; color:var(--mar); box-shadow:inset 0 0 0 1.5px rgba(15,43,60,.26); }
.md-btn-fantasma:hover { box-shadow:inset 0 0 0 1.5px rgba(15,43,60,.5); }
.md-btn-claro { color:#eaf6f3; box-shadow:inset 0 0 0 1.5px rgba(234,246,243,.4); }
.md-hero { display:grid; grid-template-columns:1.08fr .92fr; gap:56px; align-items:center; padding:72px 6vw 48px; }
.md-pilula { display:inline-flex; align-items:center; gap:9px; padding:8px 16px; border-radius:999px; background:rgba(31,143,143,.1); color:#15606a; font-size:13px; font-weight:600; }
.md-pilula i { width:8px; height:8px; border-radius:50%; background:#23a8a0; box-shadow:0 0 0 4px rgba(35,168,160,.2); }
.md h1 { margin:22px 0 0; max-width:15ch; font-family:Fraunces,Georgia,serif; font-size:clamp(50px,6.2vw,92px); font-weight:600; line-height:.94; letter-spacing:-.035em; }
.md h1 em { font-style:italic; font-weight:400; color:#15606a; }
.md h2 { margin:0; font-family:Fraunces,Georgia,serif; font-size:clamp(34px,4.1vw,60px); font-weight:600; line-height:1; letter-spacing:-.03em; }
.md-lead, .md-sobre-texto p, .md-grade p, .md-visita span, .md-faq p, .md-sub, .md-motivos p { color:#50616f; font-size:17px; line-height:1.68; }
.md-lead { max-width:36rem; margin-top:22px; }
.md-sub { margin:14px 0 0; }
.md-acoes { display:flex; flex-wrap:wrap; gap:12px; margin-top:30px; }
.md-tel-hero { display:inline-flex; flex-direction:column; gap:2px; margin-top:28px; color:var(--tinta); text-decoration:none; }
.md-tel-hero small { color:var(--ouro); font-size:11px; letter-spacing:.18em; text-transform:uppercase; }
.md-numero { font-family:Outfit,"Segoe UI",sans-serif; font-weight:650; font-variant-numeric:tabular-nums lining-nums; font-feature-settings:"tnum" 1,"lnum" 1; letter-spacing:.03em; }
.md-tel-hero strong { font-size:clamp(26px,3vw,36px); }
.md-chips { display:flex; flex-wrap:wrap; gap:10px; margin:28px 0 0; padding:0; list-style:none; }
.md-chips li { padding:8px 14px; border-radius:999px; background:var(--papel); box-shadow:0 8px 20px rgba(11,26,38,.06); font-size:13px; color:#485a68; }
.md-vitrine { position:relative; }
.md-vitrine-halo { position:absolute; inset:-14% -8%; border-radius:50%; background:radial-gradient(circle,rgba(35,168,160,.3),transparent 62%); filter:blur(28px); }
.md-vitrine-cena { position:relative; width:100%; border-radius:40px; filter:drop-shadow(0 40px 70px rgba(11,26,38,.32)); animation:mdFlutua 7s ease-in-out infinite; }
.md-flutua { position:absolute; display:grid; gap:2px; padding:14px 18px; border-radius:18px; background:rgba(255,253,249,.92); box-shadow:0 18px 40px rgba(11,26,38,.22); backdrop-filter:blur(8px); }
.md-flutua strong { font-size:15px; }
.md-flutua span { color:#5c6c79; font-size:12px; }
.md-flutua-a { top:9%; left:-6%; animation:mdFlutua 6s ease-in-out infinite; }
.md-flutua-b { bottom:11%; right:-5%; animation:mdFlutua 8s ease-in-out infinite reverse; }
@keyframes mdFlutua { 50% { transform:translateY(-12px); } }
.md-letreiro { overflow:hidden; border-block:1px solid var(--linha); background:var(--papel); }
.md-letreiro div { display:flex; width:max-content; animation:mdDesliza 32s linear infinite; }
.md-letreiro p { display:flex; align-items:center; gap:22px; margin:0; padding:16px 22px 16px 0; font-size:13px; letter-spacing:.24em; text-transform:uppercase; white-space:nowrap; }
.md-letreiro i { width:6px; height:6px; border-radius:50%; background:var(--ouro); }
@keyframes mdDesliza { to { transform:translateX(-50%); } }
[data-surge] { opacity:0; transform:translateY(26px); transition:opacity .7s ease, transform .7s cubic-bezier(.2,.7,.2,1); }
[data-surge].md-visivel { opacity:1; transform:none; }
.md-motivos { display:grid; grid-template-columns:repeat(3,1fr); gap:18px; padding:72px 6vw 0; }
.md-motivos article { padding:28px; border-radius:26px; background:var(--papel); box-shadow:0 14px 34px rgba(11,26,38,.07); }
.md-motivos span { color:var(--ouro); font-size:13px; letter-spacing:.18em; }
.md-motivos h3 { margin:12px 0 8px; font-size:22px; }
.md-sobre, .md-tratamentos, .md-duvidas, .md-agenda { padding:104px 6vw; }
.md-sobre { display:grid; grid-template-columns:.85fr 1.15fr; gap:62px; align-items:center; }
.md-sobre-arte { position:relative; min-height:520px; border-radius:38px; overflow:hidden;
  background:linear-gradient(165deg,#dff0ea,#f8f0e2 70%); box-shadow:inset 0 0 0 1px rgba(255,255,255,.7); }
.md-sobre-arte::after { content:""; position:absolute; inset:auto -20% -40% -20%; height:60%; border-radius:50%; background:radial-gradient(circle,rgba(31,143,143,.22),transparent 65%); }
.md-cartao-vidro { position:absolute; inset:34px; display:flex; flex-direction:column; justify-content:space-between; padding:30px; border-radius:28px; background:rgba(255,253,249,.55); box-shadow:0 24px 50px rgba(11,26,38,.12); backdrop-filter:blur(6px); }
.md-cartao-vidro span { width:84px; height:84px; border-radius:26px; font-size:30px; }
.md-cartao-vidro p { max-width:13ch; margin:0; font-family:Fraunces,Georgia,serif; font-size:40px; line-height:1.03; color:var(--mar); }
.md-cartao-vidro small { color:var(--ouro); letter-spacing:.18em; text-transform:uppercase; }
.md-olho { margin:0 0 16px; color:var(--ouro); font-size:12px; font-weight:700; letter-spacing:.2em; text-transform:uppercase; }
.md-olho-claro { color:#e3cfa9; }
.md-provas { display:grid; gap:14px; margin:28px 0 0; padding:0; list-style:none; }
.md-provas li { display:grid; gap:3px; padding:16px 18px; border-radius:18px; background:var(--papel); box-shadow:0 10px 24px rgba(11,26,38,.06); }
.md-provas strong { font-size:16px; }
.md-provas span { color:#5c6c79; font-size:14px; }
.md-cabeca { max-width:46rem; margin-bottom:44px; }
.md-grade { display:grid; grid-template-columns:repeat(3,1fr); gap:18px; }
.md-grade article { display:grid; align-content:start; gap:10px; padding:30px; border-radius:26px; background:var(--papel); box-shadow:0 14px 34px rgba(11,26,38,.07);
  transition:transform .25s ease, box-shadow .25s ease; }
.md-grade article:hover { transform:translateY(-6px); box-shadow:0 26px 54px rgba(11,26,38,.14); }
.md-icone { display:grid; place-items:center; width:52px; height:52px; border-radius:18px; background:linear-gradient(150deg,rgba(35,168,160,.16),rgba(201,164,106,.18)); }
.md-icone svg { width:26px; height:26px; fill:none; stroke:#15606a; stroke-width:1.8; stroke-linecap:round; }
.md-grade h3 { margin:6px 0 0; font-size:22px; }
.md-grade a { color:#15606a; font-weight:650; font-size:14px; text-decoration:none; }
.md-grade a:hover { text-decoration:underline; }
.md-visita { margin:0 6vw; padding:76px; border-radius:44px; color:#fff;
  background:radial-gradient(640px 280px at 102% 0%, rgba(201,164,106,.28), transparent 55%), linear-gradient(160deg,#143546,#0a1f2d);
  box-shadow:0 40px 80px rgba(11,26,38,.28); }
.md-visita h2 { max-width:15ch; color:#fff; }
.md-visita ol { display:grid; grid-template-columns:1fr 1fr; gap:26px 36px; margin:40px 0 0; padding:0; list-style:none; }
.md-visita li { display:grid; gap:7px; padding-top:20px; border-top:1px solid rgba(255,255,255,.16); }
.md-visita em { color:#e3cfa9; font-style:normal; letter-spacing:.16em; font-size:13px; }
.md-visita strong { font-size:25px; }
.md-visita span { color:#cfdfe6; }
.md-frase { display:grid; gap:16px; padding:116px 6vw; }
.md-frase p { margin:0; font-family:Fraunces,Georgia,serif; font-size:clamp(40px,5.4vw,80px); font-weight:400; font-style:italic; line-height:1.02; letter-spacing:-.03em; }
.md-frase span { color:var(--ouro); letter-spacing:.16em; text-transform:uppercase; font-size:13px; }
.md-agenda { display:grid; grid-template-columns:1.1fr .9fr; gap:48px; align-items:start; }
.md-horarios { display:grid; gap:12px; margin:30px 0 0; padding:0; list-style:none; }
.md-horarios li { display:flex; align-items:baseline; justify-content:space-between; gap:18px; padding-bottom:12px; border-bottom:1px solid var(--linha); }
.md-horarios strong { font-size:18px; }
.md-horarios span { color:#5c6c79; }
.md-nota { margin:18px 0 0; color:#6b7c8a; font-size:14px; }
.md-local { padding:34px; border-radius:30px; background:var(--papel); box-shadow:0 20px 44px rgba(11,26,38,.09); }
.md-local strong { display:block; font-family:Fraunces,Georgia,serif; font-size:34px; }
.md-local-tel { display:inline-block; margin-top:10px; color:var(--tinta); font-size:26px; text-decoration:none; }
.md-faq { display:grid; gap:12px; }
.md-faq details { padding:22px 26px; border-radius:22px; background:var(--papel); box-shadow:0 12px 28px rgba(11,26,38,.07); }
.md-faq summary { display:flex; align-items:center; justify-content:space-between; gap:16px; font-size:19px; font-weight:600; cursor:pointer; list-style:none; }
.md-faq summary::-webkit-details-marker { display:none; }
.md-faq summary i { flex:none; width:22px; height:22px; border-radius:50%; background:rgba(31,143,143,.14); position:relative; }
.md-faq summary i::before, .md-faq summary i::after { content:""; position:absolute; inset:50% 6px auto; height:2px; background:#15606a; transform:translateY(-50%); }
.md-faq summary i::after { transform:translateY(-50%) rotate(90deg); transition:transform .2s ease; }
.md-faq details[open] summary i::after { transform:translateY(-50%) rotate(0); }
.md-faq p { margin:14px 0 0; }
.md-chamada { position:relative; display:grid; grid-template-columns:1fr 1fr; gap:56px; margin:0 6vw; padding:72px; border-radius:44px; overflow:hidden; color:#fff;
  background:linear-gradient(150deg,#164054,#0a1f2d); box-shadow:0 40px 90px rgba(11,26,38,.3); }
.md-chamada-brilho { position:absolute; top:-40%; right:-10%; width:60%; height:140%; background:radial-gradient(circle,rgba(35,168,160,.32),transparent 62%); filter:blur(10px); }
.md-chamada > div { position:relative; }
.md-chamada h2 { color:#fff; }
.md-chamada-linha { margin:14px 0 0; color:#cfdfe6; }
.md-tel-grande { display:inline-block; margin:14px 0 0; color:#fff; font-size:clamp(34px,4.4vw,60px); line-height:1; text-decoration:none; }
.md-chamada form { position:relative; display:grid; gap:13px; padding:28px; border-radius:28px; background:rgba(255,253,249,.96); color:var(--tinta); }
.md-chamada form p { margin:0; color:#5c6c79; font-size:13px; }
.md-chamada label { display:grid; gap:6px; color:#50616f; font-size:13px; }
.md-chamada input, .md-chamada textarea, .md-chamada button { width:100%; border:1px solid var(--linha); border-radius:16px; font:inherit; }
.md-chamada input, .md-chamada textarea { padding:14px 16px; background:#f8f6f1; }
.md-chamada button { min-height:52px; background:var(--mar); color:#fff; }
.md-rodape { display:flex; justify-content:space-between; gap:26px; margin-top:96px; padding:36px 6vw 130px; border-top:1px solid var(--linha); color:#66788a; }
.md-rodape strong { display:block; margin-top:14px; color:var(--tinta); font-size:21px; }
.md-rodape p { margin:4px 0 0; }
.md-rodape a { color:#15606a; }
.md-whatsapp { position:fixed; inset:auto 22px 22px auto; z-index:9; display:inline-flex; align-items:center; gap:10px; width:max-content; max-width:calc(100vw - 44px);
  padding:14px 20px 14px 16px; border-radius:999px;
  background:linear-gradient(135deg,#2ab06a,#128a4f); color:#fff; font-weight:650; white-space:nowrap; text-decoration:none; box-shadow:0 20px 44px rgba(18,138,79,.4); transition:transform .22s ease; }
.md-whatsapp:hover { transform:translateY(-3px); }
.md-whatsapp svg { flex:none; width:28px; height:28px; fill:#fff; }
@media (max-width:1040px) {
  .md-nav nav { display:none; }
  .md-hero, .md-sobre, .md-grade, .md-visita ol, .md-chamada, .md-motivos, .md-agenda { grid-template-columns:1fr; }
  .md-hero { padding:44px 20px 24px; }
  .md-motivos { padding:56px 20px 0; }
  .md-sobre, .md-tratamentos, .md-duvidas, .md-frase, .md-agenda { padding:68px 20px; }
  .md-visita, .md-chamada { margin:0 20px; padding:38px 24px; border-radius:32px; }
  .md-sobre-arte { min-height:360px; }
  .md-cartao-vidro { inset:22px; padding:22px; }
  .md-flutua-a { left:0; }
  .md-flutua-b { right:0; }
  .md-rodape { display:grid; padding:30px 20px 120px; }
  .md h1, .md-visita h2, .md-cartao-vidro p { max-width:none; }
  .md-whatsapp span { display:none; }
  .md-whatsapp { padding:16px; }
}
@media (prefers-reduced-motion:reduce) {
  .md-vitrine-cena, .md-flutua, .md-letreiro div { animation:none; }
  [data-surge] { opacity:1; transform:none; transition:none; }
}
`;
