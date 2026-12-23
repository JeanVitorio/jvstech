import { createContext, useContext } from "react";
import { en } from "./en";
import { es } from "./es";
import { pt, type Textos } from "./pt";

export type { Textos };
export type Idioma = "pt" | "en" | "es";

export const TEXTOS: Record<Idioma, Textos> = { pt, en, es };

// Fora da página inicial (documentos legais) não há provedor: vale o português.
export const ContextoTextos = createContext<Textos>(pt);
export const useTextos = () => useContext(ContextoTextos);
