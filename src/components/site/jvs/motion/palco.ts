import { amortecer, aoQuadro, pertoDaTela, progressoPreso, suave, temMouse } from "./util";

// Compõe as camadas do hero: parallax do cursor e separação na rolagem (a câmera desce para dentro
// da nuvem). Cada .j-camada diz a profundidade, quanto sobe na saída e quanto cresce ou encolhe.
const RATO = { x: 30, y: 16 };
const SAIDA = {
  texto: [0.02, 0.3],
  hud: [0, 0.2],
  ilha: [0.34, 0.64],
  veu: [0.52, 0.9],
  muro: [1.16, 1.62],
} as const;

export function criarPalco(hero: HTMLElement, palco: HTMLElement) {
  const camadas = [...palco.querySelectorAll<HTMLElement>(".j-camada[data-prof]")].map((el) => ({
    el,
    prof: Number(el.dataset["prof"]),
    saida: Number(el.dataset["saida"]),
    escala: Number(el.dataset["escala"] ?? 0),
    ilha: el.dataset["camada"] === "ilha",
  }));
  const muro = palco.querySelector<HTMLElement>('[data-camada="muro"]');
  const texto = palco.querySelector<HTMLElement>(".j-hero__texto");
  const veu = palco.querySelector<HTMLElement>(".j-veu");
  const sombra = palco.querySelector<HTMLElement>(".j-sombra");
  const huds = palco.querySelectorAll<HTMLElement>(".j-hud, .j-dica");
  const letras = [...palco.querySelectorAll<HTMLElement>(".j-letra")].map((el) => ({ el, v: 0 }));

  const alvo = { x: 0, y: 0, px: -9999, py: -9999 };
  const rato = { x: 0, y: 0 };
  let prog = 0;
  let ultimo = "";
  const mouse = temMouse();

  const aoMover = (e: PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    alvo.x = (e.clientX / window.innerWidth) * 2 - 1;
    alvo.y = (e.clientY / window.innerHeight) * 2 - 1;
    alvo.px = e.clientX;
    alvo.py = e.clientY;
  };
  const aoSair = () => {
    alvo.x = alvo.y = 0;
    alvo.px = alvo.py = -9999;
  };
  window.addEventListener("pointermove", aoMover, { passive: true });
  document.documentElement.addEventListener("pointerleave", aoSair);

  const desenhar = (H: number) => {
    for (const c of camadas) {
      const x = -rato.x * RATO.x * c.prof;
      const y = -rato.y * RATO.y * c.prof - prog * c.saida * H;
      c.el.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0) scale(${(1 + prog * c.escala).toFixed(4)})`;
      if (c.ilha) c.el.style.opacity = (1 - suave(...SAIDA.ilha, prog)).toFixed(3);
    }
    if (muro) {
      const y = (SAIDA.muro[0] - SAIDA.muro[1] * prog) * H;
      muro.style.transform = `translate3d(${(-rato.x * RATO.x * 1.3).toFixed(2)}px, ${y.toFixed(2)}px, 0)`;
    }
    if (veu) veu.style.opacity = suave(...SAIDA.veu, prog).toFixed(3);
    const visivel = 1 - suave(...SAIDA.texto, prog);
    if (sombra) sombra.style.opacity = visivel.toFixed(3);
    if (texto) {
      texto.style.transform = `translate3d(0, ${(-prog * 0.62 * H).toFixed(2)}px, 0)`;
      texto.style.opacity = visivel.toFixed(3);
      texto.style.visibility = visivel <= 0.01 ? "hidden" : "";
    }
    const hud = (1 - suave(...SAIDA.hud, prog)).toFixed(3);
    huds.forEach((h) => h.style.setProperty("--some", hud));
  };

  // As letras do título engordam quando o cursor chega perto (eixo de largura da fonte).
  const esticarLetras = (dt: number) => {
    for (const l of letras) {
      const r = l.el.getBoundingClientRect();
      const d = Math.hypot(alvo.px - (r.left + r.width / 2), alvo.py - (r.top + r.height / 2));
      const meta = 1 - suave(20, 240, d);
      const novo = amortecer(l.v, meta, 0.12, dt);
      if (Math.abs(novo - l.v) < 0.002) continue;
      l.v = novo;
      l.el.style.fontVariationSettings = `"wdth" ${(106 + novo * 19).toFixed(1)}, "wght" ${(640 + novo * 220).toFixed(0)}`;
    }
  };

  const parar = aoQuadro((dt) => {
    const perto = pertoDaTela(hero, 0);
    palco.classList.toggle("j-palco--parado", !perto);
    document.documentElement.dataset["hero"] = perto && prog < 0.6 ? "1" : "0";
    if (!perto) return;
    rato.x = amortecer(rato.x, alvo.x, 0.055, dt);
    rato.y = amortecer(rato.y, alvo.y, 0.055, dt);
    prog = amortecer(prog, progressoPreso(hero), 0.16, dt);
    const H = palco.clientHeight;
    const chave = `${rato.x.toFixed(4)}|${rato.y.toFixed(4)}|${prog.toFixed(4)}|${H}`;
    if (chave !== ultimo) {
      ultimo = chave;
      desenhar(H);
    }
    if (mouse && prog < 0.3) esticarLetras(dt);
  });

  return () => {
    parar();
    delete document.documentElement.dataset["hero"];
    window.removeEventListener("pointermove", aoMover);
    document.documentElement.removeEventListener("pointerleave", aoSair);
  };
}
