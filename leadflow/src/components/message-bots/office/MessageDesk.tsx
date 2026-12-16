export type MessageVisualStatus =
  | "running"
  | "starting"
  | "waiting_qr"
  | "paused"
  | "outside_schedule"
  | "hourly_limit"
  | "no_leads"
  | "failed"
  | "stopped"
  | "idle";

interface MessageDeskProps {
  name: string;
  status: MessageVisualStatus;
  statusLabel: string;
  niche: string;
  sessionLabel: string;
  sent: number;
  failed: number;
  perHour: number;
  nextSendAt?: string | null;
  shirt: string;
  hair: string;
  x: number;
  y: number;
  selected: boolean;
  onSelect: () => void;
}

const COR_POR_STATUS: Record<MessageVisualStatus, string> = {
  running: "#22c55e",
  starting: "#ffb000",
  waiting_qr: "#38bdf8",
  paused: "#ffb000",
  outside_schedule: "#6b7280",
  hourly_limit: "#ffb000",
  no_leads: "#6b7280",
  failed: "#ff2d00",
  stopped: "#6b7280",
  idle: "#6b7280",
};

// Mesa de um agente de WhatsApp: o telefone na mesa mostra se ele está falando.
export function MessageDesk({
  name,
  status,
  statusLabel,
  niche,
  sessionLabel,
  sent,
  failed,
  perHour,
  nextSendAt,
  selected,
  onSelect,
}: MessageDeskProps) {
  const cor = COR_POR_STATUS[status];
  const ligado = status === "running" || status === "starting";
  const vazio = status === "stopped" || status === "idle";
  const enviadosNaHora = Math.min(100, perHour ? Math.round((sent / perHour) * 100) : 0);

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
      <p className="truncate text-sm font-semibold tracking-tight text-white">{name}</p>
      <p className="mt-1 flex items-center gap-1.5 text-xs text-white/55">
        <span className="inline-block h-1.5 w-1.5 shrink-0 rounded-full" style={{ background: cor }} />
        <span className="truncate">
          {statusLabel} · {niche}
        </span>
      </p>

      {ligado && nextSendAt && (
        <p className="mt-3 text-xs text-white/45">
          Próximo envio{" "}
          {new Date(nextSendAt).toLocaleTimeString("pt-BR", {
            hour: "2-digit",
            minute: "2-digit",
          })}
        </p>
      )}

      <div className="mt-3 grid grid-cols-2 gap-x-3 text-xs">
        <Dado rotulo="Sessão" valor={sessionLabel} />
        <Dado rotulo="Falhas" valor={failed.toLocaleString("pt-BR")} />
      </div>

      <div className="mt-3">
        <div className="flex justify-between text-[11px] text-white/45">
          <span>Enviadas</span>
          <span className="text-white/70">
            {sent.toLocaleString("pt-BR")}
            {perHour ? ` · ${perHour}/h` : ""}
          </span>
        </div>
        <div className="mt-1 h-1 overflow-hidden rounded-full bg-white/10">
          <div
            className="h-full rounded-full transition-all"
            style={{ width: `${enviadosNaHora}%`, background: "#34c759" }}
          />
        </div>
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
