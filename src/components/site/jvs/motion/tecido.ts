import bandeira from "@/assets/brasil/bandeira.svg";
import { aoQuadro, pertoDaTela } from "./util";
import { FRAGMENTO, VERTICE } from "./tecidoShader";

// Pano em WebGL: uma malha que ondula, com dobras, luz e brilho. Faz a bandeira e a fita de cetim.
export interface Quadro {
  x: number; // canto de cima do lado preso, em px do canvas
  y: number;
  largura: number;
  altura: number;
  vento: number; // 0 caído, 1 esticado
  ritmo: number; // velocidade da ondulação
  mostra?: number; // quanto do comprimento já apareceu
}

interface Opcoes {
  arte: "bandeira" | "fita";
  malha?: [number, number];
  quadro: (dt: number, largura: number, altura: number) => Quadro;
}

function pintarFita() {
  const c = document.createElement("canvas");
  c.width = 8;
  c.height = 256;
  const ctx = c.getContext("2d");
  if (!ctx) return c;
  const faixas: Array<[string, number, number]> = [
    ["#009440", 0, 0.44],
    ["#ffcb00", 0.44, 0.8],
    ["#302681", 0.8, 1],
  ];
  for (const [cor, de, ate] of faixas) {
    ctx.fillStyle = cor;
    ctx.fillRect(0, de * 256, 8, (ate - de) * 256 + 1);
  }
  return c;
}

function pintarBandeira(pronta: (c: HTMLCanvasElement) => void) {
  const img = new Image();
  img.onload = () => {
    const c = document.createElement("canvas");
    c.width = 2000;
    c.height = 1400;
    c.getContext("2d")?.drawImage(img, 0, 0, 2000, 1400);
    pronta(c);
  };
  img.src = bandeira;
}

function compilar(gl: WebGL2RenderingContext) {
  const programa = gl.createProgram();
  for (const [tipo, fonte] of [
    [gl.VERTEX_SHADER, VERTICE],
    [gl.FRAGMENT_SHADER, FRAGMENTO],
  ] as const) {
    const s = gl.createShader(tipo);
    if (!s) return null;
    gl.shaderSource(s, fonte);
    gl.compileShader(s);
    gl.attachShader(programa, s);
  }
  gl.linkProgram(programa);
  return gl.getProgramParameter(programa, gl.LINK_STATUS) ? programa : null;
}

function criarMalha(gl: WebGL2RenderingContext, [cols, lins]: [number, number]) {
  const pontos = new Float32Array((cols + 1) * (lins + 1) * 2);
  let n = 0;
  for (let j = 0; j <= lins; j++)
    for (let i = 0; i <= cols; i++) {
      pontos[n++] = i / cols;
      pontos[n++] = j / lins;
    }
  const indices = new Uint16Array(cols * lins * 6);
  n = 0;
  for (let j = 0; j < lins; j++)
    for (let i = 0; i < cols; i++) {
      const a = j * (cols + 1) + i;
      const b = a + cols + 1;
      for (const v of [a, b, a + 1, a + 1, b, b + 1]) indices[n++] = v;
    }
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, pontos, gl.STATIC_DRAW);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, indices, gl.STATIC_DRAW);
  return indices.length;
}

// Devolve a função que desliga, ou null se o aparelho não tem WebGL2 (a seção mostra a imagem parada).
export function criarTecido(canvas: HTMLCanvasElement, { arte, malha = [96, 56], quadro }: Opcoes) {
  const gl = canvas.getContext("webgl2", { antialias: true, alpha: true });
  const programa = gl && compilar(gl);
  if (!gl || !programa) return null;
  gl.useProgram(programa);
  const total = criarMalha(gl, malha);
  const uv = gl.getAttribLocation(programa, "uv");
  gl.enableVertexAttribArray(uv);
  gl.vertexAttribPointer(uv, 2, gl.FLOAT, false, 0, 0);
  gl.enable(gl.DEPTH_TEST);
  const u = (nome: string) => gl.getUniformLocation(programa, nome);
  const onde = {
    tela: u("tela"),
    caixa: u("caixa"),
    tempo: u("tempo"),
    vento: u("vento"),
    mostra: u("mostra"),
  };
  gl.uniform1f(u("fita"), arte === "fita" ? 1 : 0);

  let pronta = false;
  const vestir = (fonte: HTMLCanvasElement) => {
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, fonte);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.generateMipmap(gl.TEXTURE_2D);
    pronta = true;
  };
  if (arte === "fita") vestir(pintarFita());
  else pintarBandeira(vestir);

  let L = 0;
  let A = 0;
  const medir = () => {
    const dpr = Math.min(window.innerWidth <= 760 ? 2 : 1.5, window.devicePixelRatio || 1);
    L = canvas.clientWidth;
    A = canvas.clientHeight;
    canvas.width = Math.round(L * dpr);
    canvas.height = Math.round(A * dpr);
    gl.viewport(0, 0, canvas.width, canvas.height);
  };
  medir();
  const olho = new ResizeObserver(medir);
  olho.observe(canvas);

  let tempo = 1.7;
  const parar = aoQuadro((dt) => {
    if (!pronta || !L || !pertoDaTela(canvas, 0)) return;
    const q = quadro(dt, L, A);
    tempo += dt * q.ritmo;
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.uniform2f(onde.tela, L, A);
    gl.uniform4f(onde.caixa, q.x, q.y, q.largura, q.altura);
    gl.uniform1f(onde.tempo, tempo);
    gl.uniform1f(onde.vento, q.vento);
    gl.uniform1f(onde.mostra, q.mostra ?? 1);
    gl.drawElements(gl.TRIANGLES, total, gl.UNSIGNED_SHORT, 0);
  });

  return () => {
    parar();
    olho.disconnect();
    // só libera a placa se o canvas saiu mesmo da página (em desenvolvimento o efeito roda duas vezes)
    window.setTimeout(() => {
      if (!canvas.isConnected) gl.getExtension("WEBGL_lose_context")?.loseContext();
    }, 0);
  };
}
