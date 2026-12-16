import { useEffect, useState } from "react";
import { AlertTriangle, Filter, Trophy, Users } from "lucide-react";
import {
  montarVendedores,
  montarVendedoresDoResumo,
  type EtapaResumo,
  type LeadResumo,
  type ResumoResponsavel,
  type VendedorResumo,
} from "./funnelData";

interface SalesFloorProps {
  usuarios: { id: string; name: string; email: string; avatar_url?: string | null }[];
  // Leads da equipe inteira: o salão não muda com o filtro do quadro.
  // Usado só quando o resumo do banco não está disponível.
  leads?: LeadResumo[];
  // Números já somados pelo banco, para não baixar a base inteira.
  resumo?: ResumoResponsavel[];
  etapas: EtapaResumo[];
  mostrarTodos: boolean;
  responsavelSelecionado: string;
  comemoracao: { id: number; ownerId: string | null; valor: number } | null;
  onSelecionar: (ownerId: string) => void;
  // Botões da página (período, nova etapa, novo lead) no alto da sala.
  acoes?: React.ReactNode;
  // Busca e filtros, numa faixa fina logo abaixo do cabeçalho.
  filtros?: React.ReactNode;
  // O quadro e o corredor ficam dentro da própria sala.
  children?: React.ReactNode;
}

const CAMISAS = ["#ff6500", "#38bdf8", "#22c55e", "#a855f7", "#ffb000", "#f43f5e"];
const CABELOS = ["#2b2118", "#4a2c13", "#1b1b20", "#5c3a1e"];
const MEDALHAS = ["#ffb000", "#cbd5e1", "#b45309"];

// Valores curtos para caber na mesa sem quebrar linha.
const reais = (valor: number) => {
  if (valor >= 1_000_000) {
    return `R$ ${(valor / 1_000_000).toLocaleString("pt-BR", { maximumFractionDigits: 1 })} mi`;
  }
  if (valor >= 1_000) {
    return `R$ ${Math.round(valor / 1_000).toLocaleString("pt-BR")} mil`;
  }
  return `R$ ${Math.round(valor).toLocaleString("pt-BR")}`;
};

function corPor(id: string, paleta: string[]) {
  let soma = 0;
  for (const caractere of id) soma += caractere.charCodeAt(0);
  return paleta[soma % paleta.length];
}

// Salão de vendas: a equipe toda em cena, independente do filtro do quadro.
export function SalesFloor({
  usuarios,
  leads,
  resumo,
  etapas,
  mostrarTodos,
  responsavelSelecionado,
  comemoracao,
  onSelecionar,
  acoes,
  filtros,
  children,
}: SalesFloorProps) {
  const vendedores = resumo
    ? montarVendedoresDoResumo(usuarios, resumo, mostrarTodos)
    : montarVendedores(usuarios, leads ?? [], etapas, mostrarTodos);
  // Sem equipe montada a sala não aparece, mas o funil continua em pé.
  if (!vendedores.length) {
    return (
      <div className="flex min-h-0 flex-1 flex-col gap-3">
        {acoes}
        {filtros}
        {children}
      </div>
    );
  }

  const lider = vendedores[0];
  const totalNegociacao = vendedores.reduce((s, v) => s + v.valorEmNegociacao, 0);
  const totalGanho = vendedores.reduce((s, v) => s + v.valorGanhoNoMes, 0);
  const totalAtrasados = vendedores.reduce((s, v) => s + v.atrasados, 0);

  return (
    <section className="flex min-h-[calc(100vh-7.5rem)] flex-col rounded-3xl border border-white/10 bg-white/[0.03] backdrop-blur-xl">

      <header className="relative z-30 flex flex-wrap items-center justify-between gap-3 px-5 pt-4">
        <div className="min-w-0">
          <p className="text-lg font-semibold tracking-tight text-white">Equipe comercial</p>
          <p className="text-xs text-white/50">
            {mostrarTodos
              ? "Toda a equipe. Selecione uma pessoa para filtrar o funil."
              : "Seus números do mês."}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Resumo icone={Users} texto={`${vendedores.length} na equipe`} />
          <Resumo texto={`${reais(totalNegociacao)} em negociação`} cor="#38bdf8" />
          <Resumo texto={`${reais(totalGanho)} ganhos no mês`} cor="#22c55e" />
          {totalAtrasados > 0 && (
            <Resumo
              icone={AlertTriangle}
              texto={`${totalAtrasados} atrasado(s)`}
              cor="#ff2d00"
            />
          )}
        </div>
        {acoes && <div className="flex flex-wrap items-center gap-2">{acoes}</div>}
      </header>

      {filtros && <div className="relative z-30 px-5 pt-3">{filtros}</div>}

      <div className="relative mt-1 flex shrink-0 flex-col gap-4 px-5 pb-4 pt-4 md:flex-row md:items-start">
        <div className="flex min-w-0 flex-1 items-end gap-5 overflow-x-auto pb-1">
          {vendedores.map((vendedor) => (
            <Mesa
              key={vendedor.id}
              vendedor={vendedor}
              selecionado={responsavelSelecionado === vendedor.id}
              comemorando={comemoracao?.ownerId === vendedor.id}
              valorComemorado={comemoracao?.valor ?? 0}
              chaveComemoracao={comemoracao?.id ?? 0}
              onSelecionar={() => onSelecionar(vendedor.id)}
            />
          ))}
        </div>

        {/* quadro do mês pendurado na parede */}
        {vendedores.length > 1 && (
        <aside className="w-full shrink-0 rounded-2xl border border-white/10 bg-black/25 p-3 md:w-[214px]">
            <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-primary">
              <Trophy className="h-3.5 w-3.5" /> Placar do mês
            </p>
            <ul className="mt-2 space-y-1.5">
              {vendedores.slice(0, 3).map((vendedor, posicao) => (
                <li key={vendedor.id} className="flex items-center gap-2 text-[11px]">
                  <span
                    className="grid h-4 w-4 shrink-0 place-items-center rounded-full text-[9px] font-bold text-black"
                    style={{ background: MEDALHAS[posicao] }}
                  >
                    {posicao + 1}
                  </span>
                  <span className="flex-1 truncate text-white/80">{vendedor.nome}</span>
                  <span className="tabular-nums text-white/60">
                    {reais(vendedor.valorGanhoNoMes)}
                  </span>
                </li>
              ))}
            </ul>
            <p className="mt-2 border-t border-white/10 pt-2 text-[10px] text-white/45">
              {lider.valorGanhoNoMes > 0
                ? `${lider.nome} lidera com ${lider.ganhosNoMes} fechamento(s).`
                : "Ninguém fechou negócio neste mês ainda."}
            </p>
          </aside>
        )}
      </div>

      {/* painel de trabalho da sala: quadro ou corredor */}
      {children && (
        <div className="relative flex min-h-[320px] flex-1 flex-col border-t border-white/10 bg-black/35 px-4 py-4 backdrop-blur-sm">
          {children}
        </div>
      )}
    </section>
  );
}

function Resumo({
  icone: Icone,
  texto,
  cor = "#94a3b8",
}: {
  icone?: typeof Users;
  texto: string;
  cor?: string;
}) {
  return (
    <span className="flex items-center gap-1.5 rounded-full border border-white/10 bg-black/45 px-2.5 py-1 text-[11px] text-white/75">
      {Icone ? (
        <Icone className="h-3 w-3" style={{ color: cor }} />
      ) : (
        <span
          className="h-2 w-2 rounded-full"
          style={{ background: cor, boxShadow: `0 0 6px ${cor}` }}
        />
      )}
      {texto}
    </span>
  );
}

function Mesa({
  vendedor,
  selecionado,
  comemorando,
  valorComemorado,
  chaveComemoracao,
  onSelecionar,
}: {
  vendedor: VendedorResumo;
  selecionado: boolean;
  comemorando: boolean;
  valorComemorado: number;
  chaveComemoracao: number;
  onSelecionar: () => void;
}) {
  const [festa, setFesta] = useState(false);

  useEffect(() => {
    if (!comemorando || !chaveComemoracao) return;
    setFesta(true);
    const tempo = window.setTimeout(() => setFesta(false), 2600);
    return () => window.clearTimeout(tempo);
  }, [comemorando, chaveComemoracao]);

  const semLeads = vendedor.emNegociacao === 0 && vendedor.ganhosNoMes === 0;

  return (
    <button
      type="button"
      onClick={onSelecionar}
      title={`${vendedor.nome} — clique para filtrar o funil`}
      className={`group relative w-[220px] shrink-0 rounded-2xl border px-3 py-3 text-left transition ${
        selecionado
          ? "border-primary/50 bg-primary/10"
          : "border-white/10 bg-white/[0.04] hover:border-white/20"
      } ${semLeads ? "opacity-70" : ""}`}
    >
      {festa && (
        <span className="absolute -top-2 right-3 rounded-full bg-white px-2 py-0.5 text-[11px] font-medium text-black">
          +{reais(valorComemorado)}
        </span>
      )}

      <div className="flex items-center gap-1.5">
        <p className="flex-1 truncate text-sm font-semibold text-white">{vendedor.nome}</p>
        {selecionado && <Filter className="h-3.5 w-3.5 shrink-0 text-primary" />}
      </div>

      {vendedor.paraHoje > 0 && !festa && (
        <p className="mt-2 text-[11px] text-white/50">{vendedor.paraHoje} follow-up(s) hoje</p>
      )}

      <div className="mt-3 space-y-1.5 text-xs">
        <Linha
          rotulo="Negociando"
          valor={`${vendedor.emNegociacao} · ${reais(vendedor.valorEmNegociacao)}`}
        />
        <Linha
          rotulo="Ganhos no mês"
          valor={`${vendedor.ganhosNoMes} · ${reais(vendedor.valorGanhoNoMes)}`}
          destaque={vendedor.valorGanhoNoMes > 0}
        />
      </div>

      {vendedor.atrasados > 0 ? (
        <p className="mt-3 flex items-center gap-1 text-[11px] text-destructive">
          <AlertTriangle className="h-3 w-3 shrink-0" />
          {vendedor.atrasados} atrasado(s)
        </p>
      ) : semLeads ? (
        <p className="mt-3 text-[11px] text-white/35">Sem leads no momento.</p>
      ) : (
        <p className="mt-3 text-[11px] text-white/45">Follow-ups em dia.</p>
      )}
    </button>
  );
}

function Linha({
  rotulo,
  valor,
  destaque,
}: {
  rotulo: string;
  valor: string;
  destaque?: boolean;
}) {
  return (
    <div className="flex items-baseline justify-between gap-2">
      <span className="shrink-0 text-white/40">{rotulo}</span>
      <span
        className={`truncate text-right tabular-nums ${
          destaque ? "font-semibold text-success" : "text-white/75"
        }`}
      >
        {valor}
      </span>
    </div>
  );
}
