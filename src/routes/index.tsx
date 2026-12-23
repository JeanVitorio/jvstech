import { createFileRoute } from "@tanstack/react-router";
import ilha from "@/assets/cena/ilha.webp";
import archivo from "@/assets/fontes/archivo-latin-wdth-normal.woff2";
import { Pagina } from "@/components/site/jvs/Pagina";
import { TEXTOS } from "@/components/site/jvs/textos";

const title = TEXTOS.pt.titulo;
const description =
  "Agência de marketing brasileira que atende todo o Brasil. Tráfego pago, edição de vídeos e de imagens para a sua marca ser vista, escolhida e lembrada.";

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
