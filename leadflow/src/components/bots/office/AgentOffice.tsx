import { useEffect, useMemo, useRef, useState } from "react";
import { Plus, Users } from "lucide-react";
import { AgentDesk } from "./AgentDesk";
import { Button } from "@/components/ui/button";
import { botStatusLabel, botVisualStatus } from "@/lib/bots";
import { useApp } from "@/store/AppStore";
import type { BotRuntime } from "@/types/bots";

interface AgentOfficeProps {
  runtimes: BotRuntime[];
  leadCounts?: Record<string, number>;
  // Último lote de leads que algum agente importou, vindo dos eventos do banco.
  ultimaEntrega?: { botId: string; quantidade: number; quando: string } | null;
  selectedId?: string;
  criandoDesabilitado?: boolean;
  onSelect: (runtime: BotRuntime) => void;
  onNovoAgente: () => void;
}

interface Ponto {
  x: number;
  y: number;
}

interface Entrega {
  id: number;
  origem: Ponto;
  destino: Ponto;
  // Chave do responsável que vai receber os papéis.
  responsavel: string;
  camisa: string;
  cabelo: string;
  quantidade: number;
}

interface Pop {
  id: number;
  texto: string;
  x: number;
  y: number;
}

const CAMISAS = ["#ff6500", "#38bdf8", "#22c55e", "#a855f7", "#ffb000", "#f43f5e"];
const CABELOS = ["#2b2118", "#4a2c13", "#1b1b20", "#5c3a1e"];
const POR_FILA = 3;
// Altura da sala e altura de cada fila, para a sala não ficar vazia com
// poucos agentes nem apertada com muitos.
const ALTURA_POR_FILAS: Record<number, number> = { 1: 520, 2: 700, 3: 900 };
const FILAS_POR_QUANTIDADE: Record<number, number[]> = {
  1: [86],
  2: [56, 94],
  3: [42, 68, 94],
};
const ALTURA_MESA_CHEFE: Record<number, number> = { 1: 36, 2: 22, 3: 16 };

function corDoAgente(id: string, paleta: string[]) {
  let soma = 0;
  for (const caractere of id) soma += caractere.charCodeAt(0);
  return paleta[soma % paleta.length];
}

// Agentes sem responsável definido caem no e-mail de quem criou o agente.
function chaveDoResponsavel(runtime: BotRuntime) {
  return runtime.config.lead_owner_id || runtime.config.owner_email || "sem-responsavel";
}

function nomeDoResponsavel(
  runtime: BotRuntime,
  usuarios: { id: string; name: string; email: string }[],
) {
  const usuario = usuarios.find((item) => item.id === runtime.config.lead_owner_id);
  return usuario?.name || runtime.config.owner_email || "Sem responsável";
}

// Distribui as mesas em filas, da frente para o fundo da sala.
function posicaoDaMesa(indice: number, total: number): Ponto {
  const filas = Math.max(1, Math.ceil(total / POR_FILA));
  const alturas = FILAS_POR_QUANTIDADE[filas] ?? FILAS_POR_QUANTIDADE[3];
  const fila = Math.floor(indice / POR_FILA);
  const naFila = Math.min(POR_FILA, total - fila * POR_FILA);
  const coluna = indice % POR_FILA;
  return {
    x: ((coluna + 1) * 100) / (naFila + 1),
    y: alturas[Math.min(fila, alturas.length - 1)],
  };
}

export function AgentOffice({
  runtimes,
  leadCounts,
  ultimaEntrega,
  selectedId,
  criandoDesabilitado,
  onSelect,
  onNovoAgente,
}: AgentOfficeProps) {
  const { users } = useApp();
  const [entregas, setEntregas] = useState<Entrega[]>([]);
  const [pops, setPops] = useState<Pop[]>([]);
  const [recebendo, setRecebendo] = useState<string[]>([]);
  const contagemAnterior = useRef<Record<string, number> | null>(null);
  const proximoId = useRef(1);

  const filas = Math.max(1, Math.ceil(runtimes.length / POR_FILA));
  const alturaSala = ALTURA_POR_FILAS[filas] ?? ALTURA_POR_FILAS[3];
  const alturaChefes = ALTURA_MESA_CHEFE[filas] ?? 16;

  const mesas = useMemo(
    () =>
      runtimes.map((runtime, indice) => ({
        runtime,
        posicao: posicaoDaMesa(indice, runtimes.length),
        camisa: corDoAgente(runtime.config.id, CAMISAS),
        cabelo: corDoAgente(runtime.config.slug, CABELOS),
        status: botVisualStatus(runtime),
        responsavel: chaveDoResponsavel(runtime),
      })),
    [runtimes],
  );

  // Uma mesa por responsável que tenha pelo menos um agente, ativo ou não.
  const responsaveis = useMemo(() => {
    const porChave = new Map<string, { chave: string; nome: string; leads: number }>();
    for (const mesa of mesas) {
      const chave = mesa.responsavel;
      const atual = porChave.get(chave) ?? {
        chave,
        nome: nomeDoResponsavel(mesa.runtime, users),
        leads: 0,
      };
      atual.leads += leadCounts?.[mesa.runtime.config.id] ?? 0;
      porChave.set(chave, atual);
    }

    const lista = [...porChave.values()].sort((a, b) =>
      a.nome.localeCompare(b.nome, "pt-BR"),
    );
    return lista.map((item, indice) => ({
      ...item,
      posicao: {
        x: ((indice + 1) * 100) / (lista.length + 1),
        y: alturaChefes,
      } as Ponto,
      camisa: corDoAgente(item.chave, CAMISAS),
      cabelo: corDoAgente(item.nome, CABELOS),
    }));
  }, [mesas, users, leadCounts, alturaChefes]);

  const mesaDoResponsavel = (chave: string) =>
    responsaveis.find((item) => item.chave === chave) ?? responsaveis[0];

  // Mesa do agente que fez a última entrega registrada no banco.
  const indiceUltimaEntrega = ultimaEntrega
    ? mesas.findIndex((mesa) => mesa.runtime.config.id === ultimaEntrega.botId)
    : -1;

  const resumo = useMemo(() => {
    const conta = { trabalhando: 0, parados: 0, concluidos: 0 };
    for (const mesa of mesas) {
      if (["running", "starting"].includes(mesa.status)) conta.trabalhando += 1;
      else if (mesa.status === "completed") conta.concluidos += 1;
      else conta.parados += 1;
    }
    return conta;
  }, [mesas]);

  function enviarEntrega(indiceMesa: number, quantidade: number) {
    const mesa = mesas[indiceMesa];
    if (!mesa) return;
    const id = proximoId.current++;
    setPops((atual) => [
      ...atual,
      {
        id,
        texto: `${mesa.runtime.config.name} entregou +${quantidade} ${quantidade === 1 ? "lead" : "leads"}`,
        x: 0,
        y: 0,
      },
    ]);
    window.setTimeout(
      () => setPops((atual) => atual.filter((pop) => pop.id !== id)),
      3200,
    );
  }

  // Lead novo no banco: o agente leva os papéis até a mesa do responsável.
  useEffect(() => {
    if (!leadCounts) return;
    const anterior = contagemAnterior.current;
    contagemAnterior.current = { ...leadCounts };
    if (!anterior) return;
    mesas.forEach((mesa, indice) => {
      const agora = leadCounts[mesa.runtime.config.id] ?? 0;
      const antes = anterior[mesa.runtime.config.id] ?? 0;
      if (agora > antes) enviarEntrega(indice, agora - antes);
    });
    // mesas entra na dependência só pela posição; recalcular não dispara entrega
    // porque a comparação usa a contagem anterior.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [leadCounts]);

  return (
    <section className="flex h-full flex-col rounded-3xl border border-white/10 bg-white/[0.03] p-4 backdrop-blur-xl sm:p-5">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-lg font-semibold tracking-tight text-white">Prospecção</p>
          <p className="text-xs text-white/50">
            Acompanhe cada agente e os leads entregues ao responsável.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Legenda cor="#34c759" texto={`${resumo.trabalhando} trabalhando`} />
          <Legenda
            cor="#8e8e93"
            texto={`${resumo.parados} ${resumo.parados === 1 ? "parado" : "parados"}`}
          />
          <Legenda
            cor="#0a84ff"
            texto={`${resumo.concluidos} ${resumo.concluidos === 1 ? "concluído" : "concluídos"}`}
          />
          {indiceUltimaEntrega >= 0 && ultimaEntrega && (
            <Button
              size="sm"
              variant="outline"
              className="h-8 border-white/15 bg-white/[0.04] text-[11px] text-white/80 hover:bg-white/[0.08]"
              title={`${mesas[indiceUltimaEntrega].runtime.config.name} entregou ${ultimaEntrega.quantidade} lead(s) em ${new Date(ultimaEntrega.quando).toLocaleString("pt-BR")}`}
              onClick={() => enviarEntrega(indiceUltimaEntrega, ultimaEntrega.quantidade)}
            >
              Última entrega · {ultimaEntrega.quantidade.toLocaleString("pt-BR")}{" "}
              {ultimaEntrega.quantidade === 1 ? "lead" : "leads"}
            </Button>
          )}
          <Button
            size="sm"
            className="h-8 gap-1.5"
            disabled={criandoDesabilitado}
            onClick={onNovoAgente}
          >
            <Plus className="h-3.5 w-3.5" /> Novo agente
          </Button>
        </div>
      </header>

      {pops.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-2">
          {pops.map((pop) => (
            <span
              key={pop.id}
              className="rounded-full border border-white/10 bg-white/[0.06] px-3 py-1 text-xs text-white/80"
            >
              {pop.texto}
            </span>
          ))}
        </div>
      )}

      {responsaveis.length > 0 && (
        <div className="mt-4 flex gap-2 overflow-x-auto pb-1">
          {responsaveis.map((responsavel) => (
            <div
              key={responsavel.chave}
              className="min-w-[180px] rounded-2xl border border-white/10 bg-black/20 px-3 py-2"
            >
              <p className="truncate text-xs text-white/45">Responsável</p>
              <p className="truncate text-sm font-medium text-white">{responsavel.nome}</p>
              <p className="mt-1 text-xs tabular-nums text-white/55">
                {responsavel.leads.toLocaleString("pt-BR")} leads
              </p>
            </div>
          ))}
        </div>
      )}

      <div className="mt-4 grid flex-1 content-start gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {mesas.map((mesa) => {
          const estado = mesa.runtime.checkpoints.scraper?.state ?? {};
          return (
            <AgentDesk
              key={mesa.runtime.config.id}
              name={mesa.runtime.config.name}
              status={mesa.status}
              statusLabel={botStatusLabel(mesa.status)}
              niche={mesa.runtime.config.niche}
              city={estado.cidade_atual || estado.ultima_cidade || ""}
              activity={estado.atividade_atual ?? ""}
              companies={Number(estado.total_itens || estado.ultima_cidade_total_empresas || 0)}
              leads={leadCounts?.[mesa.runtime.config.id] ?? 0}
              maxLeads={mesa.runtime.config.max_leads}
              cityIndex={Number(estado.indice_cidade || 0)}
              cityTotal={Number(estado.total_cidades || mesa.runtime.config.cities.length || 0)}
              shirt={mesa.camisa}
              hair={mesa.cabelo}
              x={mesa.posicao.x}
              y={mesa.posicao.y}
              selected={selectedId === mesa.runtime.config.id}
              onSelect={() => onSelect(mesa.runtime)}
            />
          );
        })}
      </div>

      {!mesas.length && (
        <div className="flex flex-1 flex-col items-center justify-center py-16 text-center">
          <Users className="h-6 w-6 text-white/30" />
          <p className="mt-3 text-sm text-white/55">
            Nenhum agente ainda. Crie o primeiro para começar a prospecção.
          </p>
        </div>
      )}
    </section>
  );
}

function Legenda({ cor, texto }: { cor: string; texto: string }) {
  return (
    <span className="flex items-center gap-1.5 rounded-full border border-white/10 bg-black/30 px-2.5 py-1 text-[11px] text-white/70">
      <span className="h-1.5 w-1.5 rounded-full" style={{ background: cor }} />
      {texto}
    </span>
  );
}
