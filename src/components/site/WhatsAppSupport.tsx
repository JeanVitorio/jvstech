import { MessageCircle } from "lucide-react";
import { linkWhatsApp } from "@/components/site/jvs/Pecas";
import { useTextos } from "@/components/site/jvs/textos";

export function WhatsAppSupport() {
  const t = useTextos();
  return (
    <a
      href={linkWhatsApp(t.mensagem)}
      target="_blank"
      rel="noreferrer"
      aria-label={t.ajudaRotulo}
      className="fixed bottom-5 right-5 z-50 flex h-12 w-12 items-center justify-center rounded-full border border-primary/40 bg-background/90 text-primary shadow-[var(--glow-ice)] backdrop-blur transition-transform hover:scale-105 sm:h-auto sm:w-auto sm:gap-2 sm:px-4 sm:py-3"
    >
      <MessageCircle className="h-5 w-5" aria-hidden="true" />
      <span className="hidden text-xs font-semibold sm:inline">{t.ajuda}</span>
    </a>
  );
}
