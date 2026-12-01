import { useMemo } from "react";
import { MessageCircle, Plus, RefreshCw } from "lucide-react";
import { MessageDesk, type MessageVisualStatus } from "./MessageDesk";
import { BossDesk } from "@/components/bots/office/BossDesk";
import { Bebedouro, PlacaDaParede, Planta } from "@/components/bots/office/OfficeProps";
import { Button } from "@/components/ui/button";
import { useApp } from "@/store/AppStore";
import type { MessageBotRuntime } from "@/types/messageBots";
import "@/components/bots/office/office.css";

interface Props {
  runtimes: MessageBotRuntime[];
  selectedId?: string;
  atualizando?: boolean;
  onSelect: (runtime: MessageBotRuntime) => void;
  onNovoAgente: () => void;
  onAtualizar: () => void;
}

const CAMISAS = ["#22c55e", "#ff6500", "#38bdf8", "#a855f7", "#ffb000", "#f43f5e"];
const CABELOS = ["#2b2118", "#4a2c13", "#1b1b20", "#5c3a1e"];
const POR_FILA = 3;
const ALTURA_POR_FILAS: Record<number, number> = { 1: 520, 2: 700, 3: 900 };
const FILAS_POR_QUANTIDADE: Record<number, number[]> = {
  1: [86],
  2: [56, 94],
  3: [42, 68, 94],
};
const ALTURA_MESA_CHEFE: Record<number, number> = { 1: 36, 2: 22, 3: 16 };

const ROTULOS: Record<MessageVisualStatus, string> = {
  running: "Enviando",
  starting: "Iniciando",
  waiting_qr: "Aguardando QR Code",
  paused: "Pausado",
  outside_schedule: "Fora da agenda",
  hourly_limit: "Limite por hora",
  no_leads: "Sem leads",
  failed: "Falhou",
  stopped: "Parado",
  idle: "Inativo",
};

const SESSAO: Record<string, string> = {
  ready: "Conectada",
  connecting: "Conectando",
  qr_pending: "Ler QR Code",
  disconnected: "Desconectada",
  error: "Com erro",
};

function corDoAgente(id: string, paleta: string[]) {
  let soma = 0;
  for (const caractere of id) soma += caractere.charCodeAt(0);
  return paleta[soma % paleta.length];
}

// O estado do agente vem do runtime; sem batida recente ele está parado.
export function statusDoAgente(item: MessageBotRuntime): MessageVisualStatus {
  const { runtime, control, session } = item;
  if (control?.command === "parado") return "stopped";
  const recente =
    runtime?.heartbeat_at &&
    Date.now() - new Date(runtime.heartbeat_at).getTime() < 120_000;
  if (!recente) {
    if (session.status === "qr_pending") return "waiting_qr";
    return runtime?.status === "failed" ? "failed" : "idle";
  }
  if (session.status === "qr_pending") return "waiting_qr";
  const status = (runtime?.status ?? "idle") as MessageVisualStatus;
  return status in ROTULOS ? status : "idle";
}

export function MessageOffice({
  runtimes,
  selectedId,
  atualizando,
  onSelect,
  onNovoAgente,
  onAtualizar,
}: Props) {
  const { users } = useApp();
  const filas = Math.max(1, Math.ceil(runtimes.length / POR_FILA));
  const alturaSala = ALTURA_POR_FILAS[filas] ?? ALTURA_POR_FILAS[3];
  const alturaChefes = ALTURA_MESA_CHEFE[filas] ?? 16;

  const mesas = useMemo(
    () =>
      runtimes.map((item, indice) => {
        const total = runtimes.length;
        const porFila = Math.max(1, Math.ceil(total / POR_FILA));
        const alturas = FILAS_POR_QUANTIDADE[porFila] ?? FILAS_POR_QUANTIDADE[3];
        const fila = Math.floor(indice / POR_FILA);
        const naFila = Math.min(POR_FILA, total - fila * POR_FILA);
        return {
          item,
          status: statusDoAgente(item),
          camisa: corDoAgente(item.config.id, CAMISAS),
          cabelo: corDoAgente(item.config.slug, CABELOS),
          responsavel: item.config.lead_owner_id || "sem-responsavel",
          posicao: {
            x: ((indice % POR_FILA) + 1) * (100 / (naFila + 1)),
            y: alturas[Math.min(fila, alturas.length - 1)],
          },
        };
      }),
    [runtimes],
  );

  const responsaveis = useMemo(() => {
    const porChave = new Map<string, { chave: string; nome: string; enviadas: number }>();
    for (const mesa of mesas) {
      const atual = porChave.get(mesa.responsavel) ?? {
        chave: mesa.responsavel,
        nome:
          users.find((usuario) => usuario.id === mesa.item.config.lead_owner_id)?.name ??
          "Sem responsável",
        enviadas: 0,
      };
      atual.enviadas += mesa.item.runtime?.sent_count ?? 0;
      porChave.set(mesa.responsavel, atual);
    }
    const lista = [...porChave.values()].sort((a, b) =>
      a.nome.localeCompare(b.nome, "pt-BR"),
    );
    return lista.map((responsavel, indice) => ({
      ...responsavel,
      posicao: {
        x: ((indice + 1) * 100) / (lista.length + 1),
        y: alturaChefes,
      },
      camisa: corDoAgente(responsavel.chave, CAMISAS),
      cabelo: corDoAgente(responsavel.nome, CABELOS),
    }));
  }, [mesas, users, alturaChefes]);

  const resumo = useMemo(() => {
    const conta = { enviando: 0, esperandoQr: 0, parados: 0 };
    for (const mesa of mesas) {
      if (["running", "starting"].includes(mesa.status)) conta.enviando += 1;
      else if (mesa.status === "waiting_qr") conta.esperandoQr += 1;
      else conta.parados += 1;
    }
    return conta;
  }, [mesas]);

  return (
    <section className="jvs-office flex h-full flex-col border border-white/10">
      <div className="jvs-office__wall" />
      <div className="jvs-office__floor" />
      <div className="jvs-office__spot" style={{ left: "32%", top: "16%" }} />
      <div className="jvs-office__spot" style={{ left: "58%", top: "48%" }} />

      <header className="relative z-40 flex flex-wrap items-center justify-between gap-3 px-5 pt-4">
        <div>
          <p className="font-display text-lg font-bold tracking-tight text-white">
            Sala das mensagens
          </p>
          <p className="text-xs text-white/50">
            Cada mesa é um agente de WhatsApp. Clique para ler o QR Code e acompanhar os envios.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Legenda cor="#22c55e" texto={`${resumo.enviando} enviando`} />
          <Legenda cor="#38bdf8" texto={`${resumo.esperandoQr} no QR Code`} />
          <Legenda
            cor="#6b7280"
            texto={`${resumo.parados} ${resumo.parados === 1 ? "parado" : "parados"}`}
          />
          <Button
            size="sm"
            variant="outline"
            className="h-8 gap-1.5 border-white/15 bg-black/40 text-[11px] text-white/80 hover:bg-black/60"
            onClick={onAtualizar}
            disabled={atualizando}
          >
            <RefreshCw className={`h-3.5 w-3.5 ${atualizando ? "animate-spin" : ""}`} />
            Atualizar
          </Button>
          <Button size="sm" className="h-8 gap-1.5 shadow-glow" onClick={onNovoAgente}>
            <Plus className="h-3.5 w-3.5" /> Novo agente
          </Button>
        </div>
      </header>

      <div className="relative mt-2 w-full flex-1" style={{ minHeight: alturaSala }}>
        <PlacaDaParede />
        <Planta x={5} y={70} />
        <Planta x={95} y={74} />
        <Bebedouro x={10} y={40} />

        {responsaveis.map((responsavel) => (
          <BossDesk
            key={responsavel.chave}
            nome={responsavel.nome}
            totalLeads={responsavel.enviadas}
            x={responsavel.posicao.x}
            y={responsavel.posicao.y}
            recebendo={false}
            camisa={responsavel.camisa}
            cabelo={responsavel.cabelo}
          />
        ))}

        {mesas.map((mesa) => (
          <MessageDesk
            key={mesa.item.config.id}
            name={mesa.item.config.name}
            status={mesa.status}
            statusLabel={ROTULOS[mesa.status]}
            niche={mesa.item.config.niche}
            sessionLabel={SESSAO[mesa.item.session.status] ?? mesa.item.session.status}
            sent={mesa.item.runtime?.sent_count ?? 0}
            failed={mesa.item.runtime?.failed_count ?? 0}
            perHour={mesa.item.config.max_messages_per_hour}
            nextSendAt={mesa.item.runtime?.next_send_at}
            shirt={mesa.camisa}
            hair={mesa.cabelo}
            x={mesa.posicao.x}
            y={mesa.posicao.y}
            selected={selectedId === mesa.item.config.id}
            onSelect={() => onSelect(mesa.item)}
          />
        ))}

        {!mesas.length && (
          <div className="absolute inset-x-0 bottom-24 text-center">
            <MessageCircle className="mx-auto h-8 w-8 text-white/25" />
            <p className="mt-2 text-sm text-white/50">
              A sala está vazia. Crie um agente para ocupar a primeira mesa.
            </p>
          </div>
        )}
      </div>
    </section>
  );
}

function Legenda({ cor, texto }: { cor: string; texto: string }) {
  return (
    <span className="flex items-center gap-1.5 rounded-full border border-white/10 bg-black/40 px-2.5 py-1 text-[11px] text-white/70">
      <span
        className="h-2 w-2 rounded-full"
        style={{ background: cor, boxShadow: `0 0 6px ${cor}` }}
      />
      {texto}
    </span>
  );
}
