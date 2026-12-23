// Monta o programa da placa de vídeo. Devolve null se o aparelho recusar.
export function compilar(gl: WebGL2RenderingContext, vertice: string, fragmento: string) {
  const programa = gl.createProgram();
  for (const [tipo, fonte] of [
    [gl.VERTEX_SHADER, vertice],
    [gl.FRAGMENT_SHADER, fragmento],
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
