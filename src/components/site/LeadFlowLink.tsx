import type { AnchorHTMLAttributes, MouseEvent, ReactNode } from "react";

// O site (TanStack) e o app (/LeadFlow) são duas aplicações. Sem recarregar
// a página, o roteador do site intercepta o clique, some o conteúdo e fica
// a tela preta. Este link mostra o indicador na hora e vai para o app de verdade.

function mostrarLoader() {
  if (document.getElementById("jvs-nav-loader")) return;
  const el = document.createElement("div");
  el.id = "jvs-nav-loader";
  el.className = "jvs-loader jvs-loader--hold";
  el.setAttribute("role", "status");
  el.setAttribute("aria-live", "polite");
  el.innerHTML = `
    <div class="jvs-loader__mark" aria-hidden="true"><span class="jvs-loader__spin"></span></div>
    <p class="jvs-loader__brand">LeadFlow</p>
    <div class="jvs-loader__bar"><span></span></div>
    <span class="jvs-loader__label">Carregando</span>
  `;
  document.body.appendChild(el);
}

export function irParaLeadFlow(href: string) {
  mostrarLoader();
  window.location.assign(href);
}

export function LeadFlowLink({
  href,
  className,
  children,
  ...rest
}: {
  href: string;
  className?: string;
  children: ReactNode;
} & Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "href" | "className" | "children">) {
  function onClick(event: MouseEvent<HTMLAnchorElement>) {
    if (
      event.defaultPrevented ||
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    ) {
      return;
    }
    event.preventDefault();
    irParaLeadFlow(href);
  }

  return (
    <a href={href} className={className} onClick={onClick} {...rest}>
      {children}
    </a>
  );
}
