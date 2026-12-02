import { useState } from "react";
import { ShieldAlert } from "lucide-react";
import { toast } from "sonner";
import { MessageBotCard } from "@/components/message-bots/MessageBotCard";
import { MessageOffice } from "@/components/message-bots/office/MessageOffice";
import { MessageBotFormDialog } from "@/components/message-bots/MessageBotFormDialog";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useAuth } from "@/context/AuthContext";
import { useOnlineRunners } from "@/hooks/useBots";
import { AppLoader } from "@/components/AppLoader";
import {
  useMessageBotActions,
  useMessageBotOptions,
  useMessageBotPermission,
  useMessageBotRefresh,
  useMessageBots,
  useWhatsAppSessions,
} from "@/hooks/useMessageBots";
import { useApp } from "@/store/AppStore";
import type {
  MessageBotCommand,
  MessageBotConfig,
  MessageBotFormData,
  MessageBotRuntime,
} from "@/types/messageBots";

const errorMessage = (error: unknown, fallback: string) =>
  error instanceof Error ? error.message : fallback;

export default function MessageBots() {
  const { user } = useAuth();
  const { users } = useApp();
  const bots = useMessageBots();
  const sessions = useWhatsAppSessions();
  const runners = useOnlineRunners();
  const actions = useMessageBotActions();
  const messageBotPermission = useMessageBotPermission();
  const [ownerId, setOwnerId] = useState(user?.id ?? "");
  const options = useMessageBotOptions(ownerId);
  const [editing, setEditing] = useState<MessageBotConfig>();
  const [formOpen, setFormOpen] = useState(false);
  const [starting, setStarting] = useState<MessageBotRuntime | null>(null);
  const [riskBot, setRiskBot] = useState<MessageBotRuntime | null>(null);
  const [runnerId, setRunnerId] = useState("");
  const [abertoId, setAbertoId] = useState<string | null>(null);
  const [atualizando, setAtualizando] = useState(false);
  const recarregar = useMessageBotRefresh();
  const isLeader = user?.role === "leader";
  const canUseUnofficial = messageBotPermission.data === true;
  const visibleBots = canUseUnofficial ? (bots.data ?? []) : [];
  const aberto = visibleBots.find((item) => item.config.id === abertoId) ?? null;

  async function atualizarAgentes() {
    setAtualizando(true);
    try {
      await recarregar();
    } finally {
      setAtualizando(false);
    }
  }
  const selectableUsers = isLeader
    ? users
    : users.filter((item) => item.id === user?.id);
  // Todos os PCs com o app aberto podem receber o agente. Antes a lista ficava
  // presa ao PC da última conexão, e com ele desligado não havia onde iniciar.
  const availableRunners = runners.data ?? [];
  const runnerDaSessao = starting?.session.runner_id ?? null;
  const trocandoDePc = Boolean(
    runnerId && runnerDaSessao && runnerId !== runnerDaSessao,
  );

  async function save(form: MessageBotFormData) {
    if (!user) return;
    try {
      await actions.save.mutateAsync({
        form,
        current: editing,
        createdBy: user.id,
      });
      toast.success(editing ? "Agente atualizado." : "Agente criado.");
      setFormOpen(false);
      setEditing(undefined);
    } catch (error) {
      toast.error(errorMessage(error, "Não foi possível salvar o agente."));
    }
  }

  async function remove(config: MessageBotConfig) {
    if (!confirm(`Excluir o agente "${config.name}"?`)) return;
    try {
      await actions.remove.mutateAsync(config);
      toast.success("Agente excluído.");
      setFormOpen(false);
      setEditing(undefined);
    } catch (error) {
      toast.error(errorMessage(error, "Não foi possível excluir o agente."));
    }
  }

  async function command(
    item: MessageBotRuntime,
    commandValue: MessageBotCommand,
  ) {
    try {
      await actions.command.mutateAsync({
        botId: item.config.id,
        command: commandValue,
        runnerId: item.control?.target_runner_id,
      });
      toast.success("Comando enviado.");
    } catch (error) {
      toast.error(errorMessage(error, "Não foi possível enviar o comando."));
    }
  }

  async function start() {
    if (!starting || !runnerId) return;
    try {
      await actions.command.mutateAsync({
        botId: starting.config.id,
        command: "rodando",
        runnerId,
      });
      toast.success("Inicialização solicitada. Aguarde o QR Code.");
      setStarting(null);
      setRunnerId("");
    } catch (error) {
      toast.error(errorMessage(error, "Não foi possível iniciar o agente."));
    }
  }

  function requestStart(item: MessageBotRuntime) {
    if (!canUseUnofficial) return;
    setRiskBot(item);
  }

  function continueStart() {
    if (!riskBot) return;
    const conhecidos = runners.data ?? [];
    const anterior = riskBot.session.runner_id ?? "";
    // Pré-seleciona o PC da última conexão só quando ele está aberto agora;
    // com um único PC disponível, já deixa escolhido.
    const sugerido = conhecidos.some((runner) => runner.id === anterior)
      ? anterior
      : conhecidos.length === 1
        ? conhecidos[0].id
        : "";
    setRunnerId(sugerido);
    setStarting(riskBot);
    setRiskBot(null);
  }

  function novoAgente() {
    setEditing(undefined);
    setOwnerId(user?.id ?? "");
    setFormOpen(true);
  }

  return (
    <div className="mx-auto flex min-h-[calc(100vh-5.5rem)] max-w-[1700px] flex-col p-4 sm:p-6">
      {bots.isLoading ? (
        <Card>
          <AppLoader variant="inline" label="Carregando agentes" />
        </Card>
      ) : bots.isError ? (
        <Card className="p-10 text-center text-destructive">
          Não foi possível carregar os agentes. Execute o SQL de instalação.
        </Card>
      ) : (
        <MessageOffice
          runtimes={visibleBots}
          selectedId={aberto?.config.id}
          atualizando={atualizando}
          onSelect={(item) => setAbertoId(item.config.id)}
          onNovoAgente={novoAgente}
          onAtualizar={atualizarAgentes}
        />
      )}

      <Dialog open={Boolean(aberto)} onOpenChange={(open) => !open && setAbertoId(null)}>
        <DialogContent className="max-h-[92vh] max-w-2xl overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{aberto?.config.name}</DialogTitle>
          </DialogHeader>
          {aberto && (
            <MessageBotCard
              item={aberto}
              busy={actions.command.isPending}
              canUseUnofficial={canUseUnofficial}
              atualizando={atualizando}
              onAtualizar={atualizarAgentes}
              onStart={() => requestStart(aberto)}
              onCommand={(value) => command(aberto, value)}
              onEdit={() => {
                setEditing(aberto.config);
                setOwnerId(aberto.config.lead_owner_id);
                setAbertoId(null);
                setFormOpen(true);
              }}
              onDelete={() => remove(aberto.config)}
            />
          )}
        </DialogContent>
      </Dialog>

      <MessageBotFormDialog
        open={formOpen}
        current={editing}
        users={selectableUsers}
        sessions={sessions.data ?? []}
        canUseUnofficial={canUseUnofficial}
        stages={options.stages.data ?? []}
        niches={options.niches.data ?? []}
        defaultOwnerId={ownerId || user?.id || ""}
        saving={actions.save.isPending || actions.remove.isPending}
        onOwnerChange={setOwnerId}
        onOpenChange={(open) => {
          setFormOpen(open);
          if (!open) setEditing(undefined);
        }}
        onSave={save}
        onDelete={editing ? () => remove(editing) : undefined}
      />

      <AlertDialog open={Boolean(riskBot)} onOpenChange={(open) => !open && setRiskBot(null)}>
        <AlertDialogContent className="border-destructive/50">
          <AlertDialogHeader>
            <div className="mb-2 flex h-12 w-12 items-center justify-center rounded-full bg-destructive/10 text-destructive">
              <ShieldAlert className="h-6 w-6" />
            </div>
            <AlertDialogTitle>Risco de bloqueio do WhatsApp</AlertDialogTitle>
            <AlertDialogDescription>
              Este agente usa o WhatsApp Web. Envios em excesso podem levar o WhatsApp
              a limitar ou bloquear o número. Mantenha intervalos e limites por hora moderados.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              onClick={continueStart}
            >
              Continuar
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <Dialog open={Boolean(starting)} onOpenChange={(open) => !open && setStarting(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Iniciar e conectar agente</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-muted-foreground">
            Escolha o PC que vai manter o WhatsApp conectado. Ele precisa estar
            com o app LeadFlow aberto.
          </p>
          <Select value={runnerId} onValueChange={setRunnerId}>
            <SelectTrigger><SelectValue placeholder="Selecione um PC com o app aberto" /></SelectTrigger>
            <SelectContent>
              {availableRunners.map((runner) => (
                <SelectItem key={runner.id} value={runner.id}>
                  {runner.name}
                  {runner.id === runnerDaSessao ? " · já conectado aqui" : ""}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {!availableRunners.length && (
            <p className="text-sm text-warning">
              Nenhum PC com o app aberto. Abra o LeadFlow no computador que vai
              enviar as mensagens e tente de novo.
            </p>
          )}
          {trocandoDePc && (
            <p className="text-sm text-muted-foreground">
              Este agente estava conectado em outro PC. Ao iniciar aqui, o
              WhatsApp vai pedir um novo QR Code neste computador.
            </p>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setStarting(null)}>Cancelar</Button>
            <Button disabled={!runnerId} onClick={start}>Iniciar</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
