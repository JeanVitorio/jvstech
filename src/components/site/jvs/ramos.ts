import type { Textos } from "./textos";

// Prévias ilustrativas da seção "Veja o seu anúncio": arte e cores por ramo (os textos ficam em textos/).
// Nada aqui é cliente real nem promessa; é a amostra que o visitante monta com o próprio nome.
export interface Ramo {
  id: keyof Textos["ramos"];
  arte: "arcos" | "disco" | "listras" | "blocos" | "ondas" | "pilares";
  cores: { fundo: string; letra: string; destaque: string; apoio: string };
}

export const RAMOS: [Ramo, ...Ramo[]] = [
  {
    id: "clinica",
    arte: "arcos",
    cores: { fundo: "#e9f1ec", letra: "#12332b", destaque: "#1f7a63", apoio: "#b9d8c9" },
  },
  {
    id: "restaurante",
    arte: "disco",
    cores: { fundo: "#2a0f12", letra: "#ffe9cf", destaque: "#e8503a", apoio: "#6b1f22" },
  },
  {
    id: "oficina",
    arte: "listras",
    cores: { fundo: "#14171b", letra: "#f3f4f1", destaque: "#ffc21a", apoio: "#39414a" },
  },
  {
    id: "advocacia",
    arte: "pilares",
    cores: { fundo: "#f1ece2", letra: "#1d2433", destaque: "#8a6a36", apoio: "#d7c9ae" },
  },
  {
    id: "loja",
    arte: "ondas",
    cores: { fundo: "#fbe6e4", letra: "#3a1230", destaque: "#e0407b", apoio: "#f4b9c4" },
  },
  {
    id: "imobiliaria",
    arte: "blocos",
    cores: { fundo: "#e6edf6", letra: "#11264a", destaque: "#2b63d9", apoio: "#b3c8ea" },
  },
];

export const enderecoDe = (nome: string, dominio: string) =>
  `${
    nome
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .replace(/[^a-z0-9]/g, "")
      .slice(0, 22) || "suaempresa"
  }${dominio}`;
