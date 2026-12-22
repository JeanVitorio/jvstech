// Prévias ilustrativas da seção "Veja o seu site": textos e cores por ramo.
// Nada aqui é cliente real nem promessa; é a amostra que o visitante monta com o próprio nome.
export interface Ramo {
  id: string;
  rotulo: string;
  titulo: string;
  apoio: string;
  acao: string;
  menu: [string, string, string];
  blocos: [string, string, string];
  arte: "arcos" | "disco" | "listras" | "blocos" | "ondas" | "pilares";
  cores: { fundo: string; letra: string; destaque: string; apoio: string };
}

export const RAMOS: [Ramo, ...Ramo[]] = [
  {
    id: "clinica",
    rotulo: "Clínica",
    titulo: "Cuidado que começa antes da consulta.",
    apoio: "Escolha o horário e chegue sem fila.",
    acao: "Agendar horário",
    menu: ["Especialidades", "Equipe", "Convênios"],
    blocos: ["Avaliação", "Tratamentos", "Retorno"],
    arte: "arcos",
    cores: { fundo: "#e9f1ec", letra: "#12332b", destaque: "#1f7a63", apoio: "#b9d8c9" },
  },
  {
    id: "restaurante",
    rotulo: "Restaurante",
    titulo: "A mesa está posta. Falta você.",
    apoio: "Cardápio do dia e reserva em um toque.",
    acao: "Reservar mesa",
    menu: ["Cardápio", "A casa", "Reservas"],
    blocos: ["Entradas", "Da brasa", "Sobremesas"],
    arte: "disco",
    cores: { fundo: "#2a0f12", letra: "#ffe9cf", destaque: "#e8503a", apoio: "#6b1f22" },
  },
  {
    id: "oficina",
    rotulo: "Oficina",
    titulo: "Seu carro pronto. Sem conversa fiada.",
    apoio: "Conte o problema e receba o orçamento.",
    acao: "Pedir orçamento",
    menu: ["Serviços", "Revisão", "Onde fica"],
    blocos: ["Motor", "Freios", "Elétrica"],
    arte: "listras",
    cores: { fundo: "#14171b", letra: "#f3f4f1", destaque: "#ffc21a", apoio: "#39414a" },
  },
  {
    id: "advocacia",
    rotulo: "Advocacia",
    titulo: "O seu direito, explicado em português.",
    apoio: "Conte o caso com sigilo e saiba o próximo passo.",
    acao: "Falar com advogado",
    menu: ["Atuação", "O escritório", "Contato"],
    blocos: ["Trabalhista", "Família", "Empresarial"],
    arte: "pilares",
    cores: { fundo: "#f1ece2", letra: "#1d2433", destaque: "#8a6a36", apoio: "#d7c9ae" },
  },
  {
    id: "loja",
    rotulo: "Loja",
    titulo: "Chegou coleção nova. Vem ver primeiro.",
    apoio: "Escolha a peça e combine a entrega.",
    acao: "Ver novidades",
    menu: ["Novidades", "Coleções", "Trocas"],
    blocos: ["Vestidos", "Básicos", "Acessórios"],
    arte: "ondas",
    cores: { fundo: "#fbe6e4", letra: "#3a1230", destaque: "#e0407b", apoio: "#f4b9c4" },
  },
  {
    id: "imobiliaria",
    rotulo: "Imobiliária",
    titulo: "A chave certa está nesta página.",
    apoio: "Filtre pelo bairro e marque a visita.",
    acao: "Marcar visita",
    menu: ["Comprar", "Alugar", "Anunciar"],
    blocos: ["Casas", "Apartamentos", "Terrenos"],
    arte: "blocos",
    cores: { fundo: "#e6edf6", letra: "#11264a", destaque: "#2b63d9", apoio: "#b3c8ea" },
  },
];

export const enderecoDe = (nome: string) =>
  `${
    nome
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .replace(/[^a-z0-9]/g, "")
      .slice(0, 22) || "suaempresa"
  }.com.br`;
