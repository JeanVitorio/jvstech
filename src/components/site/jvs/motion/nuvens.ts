// Deriva das nuvens (ideia do Zênite): cada nuvem anima em CSS de logo antes da borda esquerda até
// logo depois da direita, com atraso negativo para nascer no lugar certo. A volta nunca aparece.
const FOLGA = 90;

const unidade = (celular: boolean, L: number, A: number) =>
  (celular ? Math.max(L, A * 0.62) : Math.min(L, A * 1.9)) / 100;

export function criarNuvens(palco: HTMLElement) {
  const nuvens = [...palco.querySelectorAll<HTMLElement>(".j-nuvem")];

  const posicionar = () => {
    const celular = window.innerWidth <= 760;
    const L = palco.clientWidth;
    const A = palco.clientHeight;
    const u = unidade(celular, L, A);
    for (const el of nuvens) {
      const d = el.dataset;
      el.hidden = (d["tela"] === "celular") !== celular;
      if (el.hidden) continue;
      const w = Number(d["largura"]) * u;
      const h = w * Number(d["proporcao"]);
      const inicio = -w - FOLGA;
      const percurso = L + w + 2 * FOLGA;
      const duracao = percurso / (Number(d["vel"]) * u);
      const x = Number(d["x"]) * L;
      const fase = ((((x - inicio) / percurso) % 1) + 1) % 1;
      el.style.width = `${w}px`;
      el.style.height = `${h}px`;
      el.style.top = `${Number(d["y"]) * A - h / 2}px`;
      el.style.setProperty("--de", `${inicio}px`);
      el.style.setProperty("--ate", `${inicio + percurso}px`);
      el.style.setProperty("--x", `${x}px`);
      el.style.setProperty("--dur", `${duracao.toFixed(2)}s`);
      el.style.setProperty("--atraso", `${(-fase * duracao).toFixed(2)}s`);
    }
  };

  posicionar();
  let espera = 0;
  const aoMudar = () => {
    window.clearTimeout(espera);
    espera = window.setTimeout(posicionar, 120);
  };
  window.addEventListener("resize", aoMudar);
  return () => {
    window.clearTimeout(espera);
    window.removeEventListener("resize", aoMudar);
  };
}
