import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SiteFooter } from "@/components/site/SiteFooter";
import { LeadFlowLink } from "@/components/site/LeadFlowLink";

export function FinalCta() {
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const ctx = gsap.context(() => {
      gsap.from(".cta-copy > *", {
        y: 40,
        opacity: 0,
        stagger: 0.12,
        duration: 0.9,
        ease: "power3.out",
        scrollTrigger: { trigger: root.current, start: "top 72%" },
      });
    }, root);
    return () => ctx.revert();
  }, []);

  return (
    <section id="orcamento" ref={root} className="relative overflow-hidden pt-24">
      <div className="tech-grid pointer-events-none absolute inset-0 opacity-30" />

      <div className="relative mx-auto max-w-3xl px-6">
        <div className="cta-copy pixel-panel p-9 text-center">
          <p className="text-sm font-medium text-primary">Seu próximo lead começa aqui</p>
          <h2 className="mt-4 font-display text-3xl font-semibold leading-tight tracking-tight md:text-4xl">
            Crie sua conta agora e gere seus{" "}
            <span className="text-brand">primeiros leads gratuitamente.</span>
          </h2>
          <p className="mx-auto mt-4 max-w-md text-sm leading-relaxed text-muted-foreground">
            Você recebe 50 leads por mês no plano Free, sem cadastrar cartão. Quando precisar de
            mais volume, escolha o plano ideal em poucos cliques.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <LeadFlowLink
              href="/LeadFlow/signup?plan=free"
              className="pixel-btn inline-flex items-center bg-brand px-8 py-4 text-sm font-semibold text-primary-foreground"
            >
              Criar minha conta grátis
            </LeadFlowLink>
            <a
              href="https://wa.me/5546991163405?text=Ol%C3%A1%21%20Preciso%20de%20ajuda%20para%20escolher%20um%20plano%20do%20LeadFlow."
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center rounded-full border border-white/15 px-6 py-4 text-sm font-medium text-foreground/80 transition-colors hover:bg-white/[0.06]"
            >
              Falar com um especialista
            </a>
          </div>
        </div>
      </div>

      <SiteFooter className="mt-16" />
    </section>
  );
}
