import { PixelWorker, type WorkerPose } from "@/components/bots/office/PixelWorker";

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

const POSE_POR_STATUS: Record<MessageVisualStatus, WorkerPose> = {
  running: "working",
  starting: "walking",
  waiting_qr: "alert",
  paused: "idle",
  outside_schedule: "idle",
  hourly_limit: "idle",
  no_leads: "idle",
  failed: "alert",
  stopped: "away",
  idle: "away",
};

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
  shirt,
  hair,
  x,
  y,
  selected,
  onSelect,
}: MessageDeskProps) {
  const pose = POSE_POR_STATUS[status];
  const cor = COR_POR_STATUS[status];
  const ligado = status === "running" || status === "starting";
  const vazio = pose === "away";
  const enviadosNaHora = Math.min(100, perHour ? Math.round((sent / perHour) * 100) : 0);

  return (
    <button
      type="button"
      onClick={onSelect}
      title={`${name} — ${statusLabel}. Clique para abrir o agente.`}
      className={`jvs-desk group text-left ${vazio ? "jvs-desk--dim" : ""}`}
      style={{ left: `${x}%`, top: `${y}%`, zIndex: Math.round(y) }}
    >
      <div className="relative flex flex-col items-center">
        {ligado && nextSendAt && (
          <div className="mb-1 max-w-[168px] truncate rounded-md border border-success/30 bg-black/70 px-2 py-1 text-[10px] text-success/90">
            Próximo envio {new Date(nextSendAt).toLocaleTimeString("pt-BR", {
              hour: "2-digit",
              minute: "2-digit",
            })}
          </div>
        )}

        <div className="relative -mb-5 flex h-[72px] items-end">
          {vazio ? (
            <CadeiraVazia />
          ) : (
            <PixelWorker pose={pose} shirt={shirt} hair={hair} size={46} />
          )}
        </div>

        <svg width="118" height="62" viewBox="0 0 118 62" shapeRendering="crispEdges" aria-hidden="true">
          <rect x="34" y="2" width="50" height="30" rx="2" fill="#1b1d24" />
          <rect x="37" y="5" width="44" height="24" fill={ligado ? "#07140d" : "#0d0d10"} />
          {ligado && (
            <g className="jvs-desk__screen-glow">
              {/* conversa na tela: balões de mensagem */}
              <rect x="40" y="9" width="20" height="3" rx="1" fill="#22c55e" />
              <rect x="58" y="14" width="18" height="3" rx="1" fill="rgba(255,255,255,0.45)" />
              <rect x="40" y="19" width="24" height="3" rx="1" fill="rgba(34,197,94,0.7)" />
            </g>
          )}
          {!ligado && <rect x="44" y="15" width="30" height="2" fill="rgba(255,255,255,0.08)" />}
          <rect x="55" y="32" width="8" height="4" fill="#15171d" />

          <rect x="6" y="36" width="106" height="7" rx="2" fill="#2a2d3a" />
          <rect x="6" y="36" width="106" height="2" fill="#3a3e4f" />
          <rect x="14" y="43" width="5" height="16" fill="#23262f" />
          <rect x="99" y="43" width="5" height="16" fill="#23262f" />
          <rect x="44" y="33" width="30" height="3" fill="#3a3e4f" />

          {/* celular ao lado do teclado */}
          <rect x="20" y="24" width="9" height="13" rx="2" fill="#15171d" />
          <rect x="21" y="26" width="7" height="9" fill={ligado ? "#22c55e" : "#2a2d3a"} />
          <rect x="84" y="29" width="7" height="7" rx="1" fill={cor} opacity="0.85" />

          <ellipse cx="59" cy="60" rx="46" ry="4" fill="rgba(0,0,0,0.45)" />
        </svg>

        <div
          className={`jvs-desk__plate -mt-1 w-[184px] rounded-xl border px-2.5 py-2 transition ${
            selected
              ? "border-primary/70 bg-primary/15"
              : "border-white/10 bg-black/55 group-hover:border-primary/50 group-hover:bg-black/70"
          }`}
        >
          <p className="truncate text-[11.5px] font-semibold text-white">{name}</p>
          <p className="mt-0.5 flex items-center gap-1 text-[10px] text-white/55">
            <span
              className="inline-block h-1.5 w-1.5 shrink-0 rounded-full"
              style={{ background: cor, boxShadow: `0 0 6px ${cor}` }}
            />
            <span className="truncate">{statusLabel} · {niche}</span>
          </p>

          <div className="mt-1.5 grid grid-cols-2 gap-x-2 text-[10px]">
            <Dado rotulo="Sessão" valor={sessionLabel} />
            <Dado rotulo="Falhas" valor={failed.toLocaleString("pt-BR")} />
          </div>

          <div className="mt-1.5">
            <div className="flex justify-between text-[9.5px] text-white/45">
              <span>Enviadas</span>
              <span className="text-white/70">
                {sent.toLocaleString("pt-BR")}
                {perHour ? ` · ${perHour}/h` : ""}
              </span>
            </div>
            <div className="mt-0.5 h-1 overflow-hidden rounded-full bg-white/10">
              <div
                className="h-full rounded-full transition-all"
                style={{ width: `${enviadosNaHora}%`, background: "#22c55e" }}
              />
            </div>
          </div>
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

function CadeiraVazia() {
  return (
    <svg width="34" height="44" viewBox="0 0 17 22" shapeRendering="crispEdges" aria-hidden="true">
      <rect x="3" y="2" width="11" height="9" rx="1" fill="#32353f" />
      <rect x="4" y="3" width="9" height="7" fill="#40445a" />
      <rect x="2" y="11" width="13" height="3" fill="#32353f" />
      <rect x="7" y="14" width="3" height="5" fill="#262933" />
      <rect x="3" y="19" width="11" height="2" fill="#262933" />
    </svg>
  );
}
