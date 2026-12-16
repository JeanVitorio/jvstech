import type { BotVisualStatus } from "@/lib/bots";

interface AgentDeskProps {
  name: string;
  status: BotVisualStatus;
  statusLabel: string;
  niche: string;
  city: string;
  activity: string;
  companies: number;
  leads: number;
  maxLeads: number | null;
  cityIndex: number;
  cityTotal: number;
  shirt: string;
  hair: string;
  x: number;
  y: number;
  selected: boolean;
  onSelect: () => void;
}

const COR_POR_STATUS: Record<BotVisualStatus, string> = {
  running: "#22c55e",
  starting: "#ffb000",
  paused: "#ffb000",
  stopping: "#ffb000",
  completed: "#38bdf8",
  failed: "#ff2d00",
  offline: "#ff2d00",
  idle: "#6b7280",
};

export function AgentDesk({
  name,
  status,
  statusLabel,
  niche,
  city,
  activity,
  companies,
  leads,
  maxLeads,
  cityIndex,
  cityTotal,
  selected,
  onSelect,
}: AgentDeskProps) {
  const cor = COR_POR_STATUS[status];
  const ligado = status === "running" || status === "starting";
  const vazio = status === "offline" || status === "idle";
  const progressoCidades = cityTotal ? Math.round((cityIndex / cityTotal) * 100) : 0;
  const progressoLeads = maxLeads
    ? Math.min(100, Math.round((leads / maxLeads) * 100))
    : 0;

  return (
    <button
      type="button"
      onClick={onSelect}
      title={`${name} — ${statusLabel}. Clique para abrir o agente.`}
      className={`group w-full rounded-2xl border p-4 text-left transition ${
        selected
          ? "border-primary/50 bg-primary/10"
          : "border-white/10 bg-white/[0.04] hover:border-white/20 hover:bg-white/[0.07]"
      } ${vazio ? "opacity-70" : ""}`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold tracking-tight text-white">{name}</p>
          <p className="mt-1 flex items-center gap-1.5 text-xs text-white/55">
            <span className="inline-block h-1.5 w-1.5 shrink-0 rounded-full" style={{ background: cor }} />
            <span className="truncate">
              {statusLabel} · {niche}
            </span>
          </p>
        </div>
      </div>

      {ligado && activity && (
        <p className="mt-3 truncate text-xs text-white/45">{activity}</p>
      )}

      <div className="mt-3 grid grid-cols-2 gap-x-3 text-xs">
        <Dado rotulo="Cidade" valor={city || "—"} />
        <Dado rotulo="Empresas" valor={companies.toLocaleString("pt-BR")} />
      </div>

      <div className="mt-3 space-y-2">
        <Barra
          rotulo="Cidades"
          texto={cityTotal ? `${cityIndex}/${cityTotal}` : "—"}
          valor={progressoCidades}
          cor="#8e8e93"
        />
        <Barra
          rotulo="Leads"
          texto={
            maxLeads
              ? `${leads.toLocaleString("pt-BR")}/${maxLeads.toLocaleString("pt-BR")}`
              : leads.toLocaleString("pt-BR")
          }
          valor={maxLeads ? progressoLeads : leads > 0 ? 100 : 0}
          cor="#ff7a1a"
        />
      </div>
    </button>
  );
}

function Dado({ rotulo, valor }: { rotulo: string; valor: string }) {
  return (
    <div className="min-w-0">
      <p className="text-white/35">{rotulo}</p>
      <p className="truncate text-white/80">{valor}</p>
    </div>
  );
}

function Barra({
  rotulo,
  texto,
  valor,
  cor,
}: {
  rotulo: string;
  texto: string;
  valor: number;
  cor: string;
}) {
  return (
    <div>
      <div className="flex justify-between text-[9.5px] text-white/45">
        <span>{rotulo}</span>
        <span className="text-white/70">{texto}</span>
      </div>
      <div className="mt-0.5 h-1 overflow-hidden rounded-full bg-white/10">
        <div
          className="h-full rounded-full transition-all"
          style={{ width: `${valor}%`, background: cor }}
        />
      </div>
    </div>
  );
}
