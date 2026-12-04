import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  canUseMessageBots,
  deleteMessageBot,
  listLeadStages,
  listMessageBotRuntimes,
  listOwnerNiches,
  listWhatsAppSessions,
  requestMessageBotCommand,
  saveMessageBot,
} from "@/services/messageBots";
import type {
  MessageBotCommand,
  MessageBotConfig,
  MessageBotFormData,
  MessageBotRuntime,
} from "@/types/messageBots";

// Com agente conectando ou enviando, a tela precisa de notícia rápida (o QR
// Code chega por aqui). Parado, consultar a toda hora só pesa no banco.
const RITMO_ATIVO = 20_000;
const RITMO_PARADO = 120_000;

function temAgenteAtivo(runtimes?: MessageBotRuntime[]) {
  return (runtimes ?? []).some((item) => {
    if (item.control?.command === "parado") return false;
    if (["connecting", "qr_pending"].includes(item.session.status)) return true;
    const batida = item.runtime?.heartbeat_at;
    return Boolean(batida && Date.now() - new Date(batida).getTime() < 120_000);
  });
}

export function useMessageBots() {
  return useQuery({
    queryKey: ["message-bots", "runtime"],
    queryFn: listMessageBotRuntimes,
    staleTime: 15_000,
    refetchInterval: (query) =>
      temAgenteAtivo(query.state.data) ? RITMO_ATIVO : RITMO_PARADO,
    refetchIntervalInBackground: false,
    retry: 1,
  });
}

export function useMessageBotPermission() {
  return useQuery({
    queryKey: ["whatsapp", "message-bot-permission"],
    queryFn: canUseMessageBots,
    staleTime: 5 * 60_000,
    retry: false,
  });
}

// A lista de sessões só é usada no formulário do agente: não precisa de
// consulta periódica, basta estar atualizada quando a tela abre.
export function useWhatsAppSessions() {
  return useQuery({
    queryKey: ["message-bots", "sessions"],
    queryFn: listWhatsAppSessions,
    staleTime: 60_000,
    retry: 1,
  });
}

export function useMessageBotOptions(ownerId?: string) {
  const stages = useQuery({
    queryKey: ["message-bots", "stages"],
    queryFn: listLeadStages,
    staleTime: 60_000,
  });
  const niches = useQuery({
    queryKey: ["message-bots", "niches", ownerId],
    queryFn: () => listOwnerNiches(ownerId!),
    enabled: Boolean(ownerId),
    staleTime: 30_000,
  });
  return { stages, niches };
}

// Recarrega os dados dos agentes sem trocar de tela nem piscar a página.
export function useMessageBotRefresh() {
  const client = useQueryClient();
  return () =>
    client.refetchQueries({ queryKey: ["message-bots"], type: "active" });
}

export function useMessageBotActions() {
  const client = useQueryClient();
  const invalidate = () =>
    client.invalidateQueries({ queryKey: ["message-bots"] });

  const command = useMutation({
    mutationFn: (input: {
      botId: string;
      command: MessageBotCommand;
      runnerId?: string | null;
    }) =>
      requestMessageBotCommand(
        input.botId,
        input.command,
        input.runnerId,
      ),
    onSuccess: invalidate,
  });
  const save = useMutation({
    mutationFn: (input: {
      form: MessageBotFormData;
      createdBy: string;
      current?: MessageBotConfig;
    }) => saveMessageBot(input.form, input.createdBy, input.current),
    onSuccess: invalidate,
  });
  const remove = useMutation({
    mutationFn: deleteMessageBot,
    onSuccess: invalidate,
  });
  return { command, save, remove };
}
