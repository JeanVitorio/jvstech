import { createFileRoute } from "@tanstack/react-router";
import ilha from "@/assets/cena/ilha.webp";
import archivo from "@/assets/fontes/archivo-latin-wdth-normal.woff2";
import { Pagina } from "@/components/site/jvs/Pagina";

const title = "JVS Tech | Criação de sites que vendem";
const description =
  "Software house de Pato Branco, PR. A JVS Tech cria sites, landing pages e sistemas sob medida. Digite o nome da sua empresa e veja uma prévia do seu site na hora.";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [
      { rel: "preload", as: "image", href: ilha },
      { rel: "preload", as: "font", type: "font/woff2", href: archivo, crossOrigin: "anonymous" },
    ],
  }),
  component: Pagina,
});
