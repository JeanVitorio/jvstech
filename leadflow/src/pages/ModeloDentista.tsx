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

export default function ModeloDentista() {
  const { slug = "" } = useParams();
  const [busca] = useSearchParams();
  const [dados, setDados] = useState<DadosModelo | null>(null);
  const [estado, setEstado] = useState<"carregando" | "pronto" | "ausente">("carregando");
  const [recusado, setRecusado] = useState(false);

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
    return <main style={pagina}>Carregando modelo...</main>;
  }
  if (estado === "ausente" || !dados) {
    return <main style={pagina}>Este modelo não está disponível.</main>;
  }

  const cidade = dados.cidade?.trim() || "sua cidade";
  const whatsapp = apenasDigitos(dados.whatsapp || dados.telefone);
  const conversa = whatsapp
    ? `https://wa.me/${whatsapp}?text=${encodeURIComponent(`Olá, vi o site modelo da ${dados.nome} e gostaria de mais informações.`)}`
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
    <main style={pagina}>
      <style>{css}</style>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <p className="faixa">Modelo de demonstração · proposta da JVS Soluções · fotos e textos são provisórios</p>
      <header className="topo">
        <p className="marca">{dados.nome}</p>
        <p className="cidade">{cidade}</p>
      </header>
      <section className="hero">
        <h1>{dados.nome}</h1>
        <p>
          A {dados.nome} atende em {cidade}. Esta página é um modelo de demonstração,
          montado só com os dados públicos já disponíveis
          {dados.nicho ? ` (${dados.nicho})` : ""}. Nenhum fato além desses dados foi inventado.
        </p>
        {conversa && <a className="cta" href={conversa}>Falar no WhatsApp</a>}
      </section>
      <section>
        <h2>Atendimento</h2>
        <p>Consulta, avaliação e acompanhamento odontológico. Os horários e serviços específicos ficam para a clínica confirmar.</p>
      </section>
      <section>
        <h2>Onde estamos</h2>
        <p>{cidade}</p>
        {dados.telefone && <p>Telefone: {dados.telefone}</p>}
        {dados.mapa && <p><a href={dados.mapa}>Ver no Google Maps</a></p>}
      </section>
      <section>
        <h2>Contato</h2>
        <p>Fale com a clínica pelo WhatsApp. Este formulário é ilustrativo e não envia dados.</p>
        <form onSubmit={(evento) => evento.preventDefault()}>
          <input placeholder="Seu nome" aria-label="Seu nome" />
          <input placeholder="Seu WhatsApp" aria-label="Seu WhatsApp" />
          <button type="button" disabled>Enviar</button>
        </form>
      </section>
      <footer>
        {recusado
          ? <p>Pedido registrado. Esta empresa não será mais contatada por esta prospecção.</p>
          : <p><a href="?recusar=1">Não quero mais ser contatado</a></p>}
        <p>Modelo de demonstração preparado pela JVS Soluções, Pato Branco-PR.</p>
      </footer>
      {conversa && <a className="whatsapp" href={conversa}>WhatsApp</a>}
    </main>
  );
}

const pagina: React.CSSProperties = {
  margin: 0,
  minHeight: "100vh",
  background: "#f4fbfb",
  color: "#12324a",
  fontFamily: "Sora, system-ui, sans-serif",
};

const css = `
  .faixa { margin: 0; padding: 8px 16px; background: #e7f6ef; color: #1d6b45; font-size: 12px; text-align: center; }
  .topo, section, footer { padding: 24px 20px; max-width: 720px; margin: 0 auto; }
  .marca { margin: 0; font-size: 22px; font-weight: 700; color: #0e7490; }
  .cidade { margin: 4px 0 0; color: #5b7280; }
  h1 { font-size: 34px; line-height: 1.1; margin: 0 0 12px; }
  h2 { font-size: 20px; margin: 0 0 8px; }
  p { line-height: 1.55; }
  .cta, .whatsapp { display: inline-block; background: #14b86a; color: white; text-decoration: none; font-weight: 700; border-radius: 999px; }
  .cta { padding: 12px 18px; }
  .whatsapp { position: fixed; right: 16px; bottom: 16px; padding: 14px 18px; box-shadow: 0 8px 24px rgb(20 184 106 / 35%); }
  form { display: grid; gap: 8px; }
  input, button { font: inherit; padding: 12px; border-radius: 10px; border: 1px solid #d5e4ea; }
  button { background: #0e7490; color: white; }
  a { color: #0e7490; }
`;
