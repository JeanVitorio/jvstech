import { LOGO_TRACOS } from "../logoTracos";
import { compilar } from "./placa";
import { FRAGMENTO, VERTICE } from "./publicoShader";
import { amortecer, aoQuadro, pertoDaTela } from "./util";

// O público que vira marca: pontos de luz saem da multidão, formam a logo da JVS e, na rolagem,
// se reorganizam em um gráfico que sobe.
export interface Cena {
  forma: number;
  grafico: number;
  some: number;
}

const CAMPOS = [
  ["alvo", 2],
  ["barra", 2],
  ["chao", 2],
  ["acaso", 4],
  ["papel", 2],
] as const;
const POR_PONTO = 12;
const BARRAS = [0.16, 0.24, 0.33, 0.45, 0.6, 0.79, 1];
const LARGURA_BARRA = 0.108;
const VAO = 0.052;

// Meio-tom da logo: malha em colmeia, com pontos menores onde o contorno corta a célula.
function lerLogo(passo: number) {
  const c = document.createElement("canvas");
  c.width = c.height = 1000;
  const ctx = c.getContext("2d", { willReadFrequently: true });
  if (!ctx) return [];
  ctx.fill(new Path2D(LOGO_TRACOS.join("")), "evenodd");
  const { data } = ctx.getImageData(0, 0, 1000, 1000);
  const cheio = (x: number, y: number) =>
    (data[(Math.round(y) * 1000 + Math.round(x)) * 4 + 3] ?? 0) > 127 ? 1 : 0;
  const pontos: Array<{ x: number; y: number; cobre: number }> = [];
  let linha = 0;
  for (let y = 56; y < 936; y += passo * 0.866, linha++)
    for (let x = 80 + (linha % 2) * passo * 0.5; x < 955; x += passo) {
      let soma = 0;
      for (let i = -1; i <= 1; i++)
        for (let j = -1; j <= 1; j++) soma += cheio(x + i * passo * 0.36, y + j * passo * 0.36);
      if (soma >= 3) pontos.push({ x: (x - 518) / 880, y: (y - 496) / 880, cobre: soma / 9 });
    }
  return pontos;
}

// Lugares do gráfico: no máximo um por ponto da logo, para nenhuma barra ficar com furo.
function lerGrafico(total: number, folga = 1): Array<{ x: number; y: number }> {
  const area = LARGURA_BARRA * BARRAS.reduce((s, h) => s + h, 0);
  const passo = Math.sqrt(area / total) * folga;
  const colunas = Math.max(3, Math.round(LARGURA_BARRA / passo));
  const inicio = -(BARRAS.length * (LARGURA_BARRA + VAO) - VAO) / 2;
  const pontos: Array<{ x: number; y: number }> = [];
  BARRAS.forEach((h, b) => {
    for (let y = 0; y < h; y += passo)
      for (let i = 0; i < colunas; i++)
        pontos.push({
          x: inicio + b * (LARGURA_BARRA + VAO) + (i / (colunas - 1)) * LARGURA_BARRA,
          y: 0.5 - y,
        });
  });
  if (pontos.length > total) return lerGrafico(total, folga * 1.01);
  return pontos.sort((a, b) => a.x - b.x);
}

function montar(passo: number, multidao: number, fluxo: number) {
  const logo = lerLogo(passo).sort((a, b) => a.x - b.x);
  const grafico = lerGrafico(logo.length);
  const total = logo.length + multidao + fluxo;
  const dados = new Float32Array(total * POR_PONTO);
  const r = Math.random;
  for (let i = 0; i < total; i++) {
    const tipo = i < multidao ? 1 : i < multidao + fluxo ? 2 : 0;
    const n = i - multidao - fluxo;
    const l = tipo === 0 ? logo[n] : logo[Math.floor(r() * logo.length)];
    const g = grafico[Math.floor((Math.max(0, n) / logo.length) * grafico.length)];
    // mais gente ao fundo, como em uma multidão vista de cima
    const z = Math.sqrt(1 + r() * (tipo === 1 ? 69 : 20));
    dados.set(
      [
        l?.x ?? 0,
        l?.y ?? 0,
        g?.x ?? 0,
        g?.y ?? 0,
        (r() - 0.5) * 1.16,
        z,
        r(),
        r(),
        r(),
        r(),
        tipo,
        0.62 + (l?.cobre ?? 1) * 0.38,
      ],
      i * POR_PONTO,
    );
  }
  return { dados, total };
}

// Devolve a função que desliga, ou null se o aparelho não tem WebGL2 (a página mostra a logo parada).
export function criarPublico(
  canvas: HTMLCanvasElement,
  quadro: (dt: number) => Cena,
  parado = false,
) {
  const gl = canvas.getContext("webgl2", { antialias: false, alpha: true });
  const programa = gl && compilar(gl, VERTICE, FRAGMENTO);
  if (!gl || !programa) return null;
  gl.useProgram(programa);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  const u = (nome: string) => gl.getUniformLocation(programa, nome);
  const onde = {
    tela: u("tela"),
    dpr: u("dpr"),
    tempo: u("tempo"),
    forma: u("forma"),
    grafico: u("grafico"),
    some: u("some"),
    passo: u("passo"),
    marca: u("marca"),
    horizonte: u("horizonte"),
    rato: u("rato"),
    desvio: u("desvio"),
    halo: u("halo"),
  };

  const buffer = gl.createBuffer();
  let L = 0;
  let A = 0;
  let total = 0;
  let passoAtual = 0;
  const medir = () => {
    L = canvas.clientWidth;
    A = canvas.clientHeight;
    if (!L || !A) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(L * dpr);
    canvas.height = Math.round(A * dpr);
    gl.viewport(0, 0, canvas.width, canvas.height);
    // em pé (celular): marca em cima, texto embaixo; deitada: marca à direita
    const emPe = L <= 900;
    const altura = emPe ? Math.min(L * 0.84, A * 0.42) : Math.min(L * 0.43, A * 0.72);
    const espaco = emPe ? 4.1 : Math.max(4.6, altura / 128);
    gl.uniform2f(onde.tela, L, A);
    gl.uniform1f(onde.dpr, dpr);
    gl.uniform1f(onde.passo, espaco);
    gl.uniform3f(onde.marca, L * (emPe ? 0.5 : 0.715), A * (emPe ? 0.335 : 0.475), altura);
    gl.uniform1f(onde.horizonte, A * (emPe ? 0.5 : 0.63));

    const passo = Math.round((espaco / altura) * 880 * 4) / 4;
    if (passo === passoAtual) return;
    passoAtual = passo;
    const feito = montar(passo, emPe ? 1300 : 3600, emPe ? 130 : 340);
    total = feito.total;
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, feito.dados, gl.STATIC_DRAW);
    let salto = 0;
    for (const [nome, tamanho] of CAMPOS) {
      const lugar = gl.getAttribLocation(programa, nome);
      gl.enableVertexAttribArray(lugar);
      gl.vertexAttribPointer(lugar, tamanho, gl.FLOAT, false, POR_PONTO * 4, salto * 4);
      salto += tamanho;
    }
  };

  const alvo = { x: 0, y: 0, forca: 0 };
  const rato = { x: 0, y: 0, forca: 0 };
  let tempo = 3;
  const desenhar = (dt: number) => {
    if (!total) return;
    const cena = quadro(dt);
    tempo += dt;
    rato.forca = amortecer(rato.forca, alvo.forca, 0.08, dt);
    rato.x = amortecer(rato.x, alvo.x, 0.16, dt);
    rato.y = amortecer(rato.y, alvo.y, 0.16, dt);
    gl.clear(gl.COLOR_BUFFER_BIT);
    if (cena.some <= 0) return;
    gl.uniform1f(onde.tempo, tempo);
    gl.uniform1f(onde.forma, cena.forma);
    gl.uniform1f(onde.grafico, cena.grafico);
    gl.uniform1f(onde.some, cena.some);
    gl.uniform3f(onde.rato, rato.x, rato.y, rato.forca);
    gl.uniform2f(
      onde.desvio,
      (0.5 - rato.x / L) * 26 * rato.forca,
      (0.5 - rato.y / A) * 12 * rato.forca,
    );
    // primeiro o brilho em volta (soma luz), depois os pontos
    for (const halo of [1, 0]) {
      gl.uniform1f(onde.halo, halo);
      gl.drawArrays(gl.POINTS, 0, total);
    }
  };

  medir();
  const olho = new ResizeObserver(() => {
    medir();
    desenhar(0);
  });
  olho.observe(canvas);

  const aoMover = (e: PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    const r = canvas.getBoundingClientRect();
    alvo.x = e.clientX - r.left;
    alvo.y = e.clientY - r.top;
    // no primeiro movimento a luz nasce no cursor, sem atravessar a tela
    if (rato.forca < 0.01) Object.assign(rato, { x: alvo.x, y: alvo.y });
    alvo.forca = 1;
  };
  const aoSair = () => {
    alvo.forca = 0;
  };
  let parar = () => {};
  if (parado) desenhar(0);
  else {
    window.addEventListener("pointermove", aoMover, { passive: true });
    document.documentElement.addEventListener("pointerleave", aoSair);
    parar = aoQuadro((dt) => {
      if (pertoDaTela(canvas, 0)) desenhar(dt);
    });
  }

  return () => {
    parar();
    olho.disconnect();
    window.removeEventListener("pointermove", aoMover);
    document.documentElement.removeEventListener("pointerleave", aoSair);
    // só libera a placa se o canvas saiu mesmo da página (em desenvolvimento o efeito roda duas vezes)
    window.setTimeout(() => {
      if (!canvas.isConnected) gl.getExtension("WEBGL_lose_context")?.loseContext();
    }, 0);
  };
}
