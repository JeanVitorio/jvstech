import gsap from "gsap";

export const limitar = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));

// Passagem suave de 0 a 1 enquanto v anda de a até b.
export const suave = (a: number, b: number, v: number) => {
  const t = limitar((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};

export const semMovimento = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export const temMouse = () => window.matchMedia("(hover: hover) and (pointer: fine)").matches;

// Um laço de quadros só para a página toda. Devolve a função que desliga.
export function aoQuadro(fn: (dt: number) => void) {
  const passo = (_tempo: number, delta: number) => fn(Math.min(0.05, delta / 1000));
  gsap.ticker.add(passo);
  return () => gsap.ticker.remove(passo);
}

// Quanto da rolagem de uma seção com palco preso já passou (0 a 1).
export function progressoPreso(el: HTMLElement) {
  const r = el.getBoundingClientRect();
  const curso = r.height - window.innerHeight;
  return curso > 0 ? limitar(-r.top / curso) : 0;
}

export function pertoDaTela(el: HTMLElement, folga = 200) {
  const r = el.getBoundingClientRect();
  return r.bottom > -folga && r.top < window.innerHeight + folga;
}

export function amortecer(atual: number, alvo: number, forca: number, dt: number) {
  const v = atual + (alvo - atual) * (1 - Math.pow(1 - forca, dt * 60));
  return Math.abs(alvo - v) < 0.0004 ? alvo : v;
}

// Chama fn quando o carregamento inicial sai da frente (ver SitePreloader).
export function quandoPronto(fn: () => void) {
  if (document.documentElement.dataset["pronto"] === "1") {
    fn();
    return () => {};
  }
  window.addEventListener("jvs:pronto", fn, { once: true });
  return () => window.removeEventListener("jvs:pronto", fn);
}
