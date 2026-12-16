import { cn } from "@/lib/utils";

type LoaderVariant = "screen" | "inline" | "compact";

const VARIANT_CLASS: Record<LoaderVariant, string> = {
  screen: "",
  inline: "jvs-loader--inline text-muted-foreground",
  compact: "jvs-loader--inline jvs-loader--compact text-muted-foreground",
};

// Indicador de carregamento. "screen" cobre a tela; "inline" e "compact"
// ficam no lugar dos dados que ainda estão chegando.
export function AppLoader({
  variant = "screen",
  label = "Carregando",
  className,
}: {
  variant?: LoaderVariant;
  label?: string;
  className?: string;
}) {
  return (
    <div
      className={cn("jvs-loader", VARIANT_CLASS[variant], className)}
      role="status"
      aria-live="polite"
    >
      <div className="jvs-loader__mark" aria-hidden="true">
        <span className="jvs-loader__spin" />
      </div>
      {variant === "screen" && <p className="jvs-loader__brand">LeadFlow</p>}
      <div className="jvs-loader__bar">
        <span />
      </div>
      <span className="jvs-loader__label">{label}</span>
    </div>
  );
}
