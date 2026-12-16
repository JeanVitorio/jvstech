import { useEffect, useRef } from "react";
import { ArrowRight, Check, ChevronDown, Sparkles } from "lucide-react";
import gsap from "gsap";
import { LeadFlowLink } from "@/components/site/LeadFlowLink";

const assurances = ["50 leads por mês grátis", "Sem cartão de crédito", "Cancele quando quiser"];

const metricas = [
  { rotulo: "Leads no mês", valor: "128" },
  { rotulo: "Com WhatsApp", valor: "96" },
  { rotulo: "Em negociação", valor: "11" },
];

const amostra = [
  { nome: "Distribuidora Água Clara", cidade: "Curitiba", etapa: "Novo" },
  { nome: "Suplementos Vida Ativa", cidade: "São Paulo", etapa: "Contato" },
  { nome: "Contabilidade Horizonte", cidade: "Pato Branco", etapa: "Proposta" },
];

export function SalesHero() {
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      const timeline = gsap.timeline({ defaults: { ease: "power3.out" } });
      timeline
        .from(".hero-sala", { opacity: 0, y: 24, duration: 1.1 })
        .from(".hero-copy > *", { y: 28, opacity: 0, stagger: 0.08, duration: 0.75 }, 0.2)
        .from(".hero-proof", { y: 18, opacity: 0, stagger: 0.07, duration: 0.6 }, 0.7);
    }, root);
    return () => ctx.revert();
  }, []);

  return (
    <section
      id="topo"
      ref={root}
      className="relative min-h-screen overflow-hidden bg-background pb-16 pt-28 md:pb-20 md:pt-32"
    >
      <div className="tech-grid pointer-events-none absolute inset-0 opacity-40" />
      <div className="pointer-events-none absolute left-[-12rem] top-20 h-[34rem] w-[34rem] rounded-full bg-primary/10 blur-[150px]" />
      <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/20 to-transparent" />

      <div className="relative z-10 mx-auto grid min-h-[calc(100vh-10rem)] max-w-7xl items-center gap-12 px-5 md:px-6 lg:grid-cols-[0.95fr_1.05fr] lg:gap-16">
        <div className="hero-copy max-w-2xl">
          <span className="pixel-tag">
            <Sparkles className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
            Sua próxima venda começa com o lead certo
          </span>
          <h1 className="mt-7 font-display text-[2.65rem] font-semibold leading-[0.98] tracking-[-0.045em] sm:text-6xl lg:text-[4.6rem]">
            Transforme buscas em <span className="text-brand">oportunidades reais.</span>
          </h1>
          <p className="mt-7 max-w-xl text-base leading-relaxed text-foreground/70 md:text-lg">
            O LeadFlow encontra empresas no Google, enriquece cada contato com site, WhatsApp e
            Instagram e entrega tudo organizado para sua equipe vender.
          </p>

          <div className="mt-9 flex flex-col gap-3 sm:flex-row sm:items-center">
            <LeadFlowLink
              href="/LeadFlow/signup?plan=free"
              className="pixel-btn group inline-flex min-h-14 items-center justify-center gap-2 bg-brand px-8 py-4 text-sm font-semibold text-primary-foreground"
            >
              Gerar meus primeiros leads
              <ArrowRight
                className="h-4 w-4 transition-transform group-hover:translate-x-1"
                aria-hidden="true"
              />
            </LeadFlowLink>
            <a
              href="#planos"
              className="inline-flex min-h-14 items-center justify-center rounded-full border border-white/15 bg-white/[0.04] px-8 py-4 text-sm font-medium text-foreground/85 backdrop-blur-xl transition-colors hover:bg-white/[0.08]"
            >
              Conhecer os planos
            </a>
          </div>

          <div className="mt-6 flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:gap-x-6">
            {assurances.map((item) => (
              <p
                key={item}
                className="hero-proof flex items-center gap-2 text-xs text-muted-foreground"
              >
                <span className="grid h-4 w-4 place-items-center rounded-full bg-primary/15">
                  <Check className="h-3 w-3 text-primary" aria-hidden="true" />
                </span>
                {item}
              </p>
            ))}
          </div>
        </div>

        <div className="hero-sala pixel-panel relative mx-auto w-full max-w-xl p-5 sm:p-6 lg:ml-auto">
          <div className="flex items-center justify-between gap-3 border-b border-white/10 pb-4">
            <div>
              <p className="text-sm font-semibold tracking-tight">Prospecção de hoje</p>
              <p className="mt-0.5 text-xs text-muted-foreground">Contatos prontos para a equipe</p>
            </div>
            <span className="rounded-full bg-primary/15 px-2.5 py-1 text-[11px] font-medium text-primary">
              Ao vivo
            </span>
          </div>

          <div className="mt-4 grid grid-cols-3 gap-2">
            {metricas.map((item) => (
              <div key={item.rotulo} className="rounded-2xl bg-white/[0.04] px-3 py-3">
                <p className="text-[11px] text-muted-foreground">{item.rotulo}</p>
                <p className="mt-1 font-display text-2xl font-semibold tracking-tight">{item.valor}</p>
              </div>
            ))}
          </div>

          <ul className="mt-4 divide-y divide-white/8">
            {amostra.map((lead) => (
              <li key={lead.nome} className="flex items-center justify-between gap-3 py-3">
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium">{lead.nome}</p>
                  <p className="text-xs text-muted-foreground">{lead.cidade}</p>
                </div>
                <span className="shrink-0 rounded-full border border-white/10 px-2.5 py-1 text-[11px] text-foreground/70">
                  {lead.etapa}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <a
        href="#servicos"
        aria-label="Conhecer os recursos"
        className="absolute bottom-5 left-1/2 z-20 flex -translate-x-1/2 flex-col items-center gap-1 text-muted-foreground transition-colors hover:text-primary"
      >
        <span className="text-[0.68rem] font-medium tracking-tight">Entenda em 1 minuto</span>
        <ChevronDown className="h-4 w-4" aria-hidden="true" />
      </a>
    </section>
  );
}
