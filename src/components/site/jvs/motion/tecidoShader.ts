// Programas do tecido (ver tecido.ts). A malha anda em unidades da largura do pano, com y para baixo.
export const VERTICE = `
attribute vec2 uv;
uniform vec2 tela;
uniform vec4 caixa;
uniform float tempo, vento, fita;
varying vec2 vUv;
varying vec3 vNormal;
varying float vFundo;

vec3 pano(vec2 p) {
  float u = p.x, alto = caixa.w / caixa.z;
  float preso = smoothstep(0.0, 0.4, u) * (0.3 + 0.7 * u);
  // dobras largas na diagonal, dobras médias e um repuxado fino perto do mastro
  float z = sin(u * 8.4 - tempo * 3.2 + p.y * 1.9) * 0.62
          + sin(u * 15.5 - tempo * 5.1 - p.y * 2.6) * 0.2
          + sin(u * 4.1 - tempo * 1.7 - p.y * 2.3) * 0.4;
  z *= preso * mix(0.13, 0.125, vento);
  z += sin(p.y * 17.0 + u * 9.0 - tempo * 1.4) * 0.006 * smoothstep(0.0, 0.08, u) * (1.0 - u);
  // sem vento o pano recolhe e cai do mastro; com vento ele estica
  float x = u * mix(0.3, 0.94, vento) + sin(p.y * 3.0 + tempo * 1.1) * 0.012 * u;
  float queda = (1.0 - vento) * pow(u, 1.2) * 0.62 + u * u * 0.045;
  float y = p.y * alto + queda + sin(u * 5.0 - tempo * 2.4) * 0.022 * u;
  return vec3(x, y, z);
}

vec3 cetim(vec2 p) {
  float u = p.x, alto = caixa.w / caixa.z;
  float giro = sin(u * 8.0 - tempo * 0.7) * 1.0 + sin(u * 3.0 + tempo * 0.4) * 0.35;
  float meio = sin(u * 5.2 - tempo * 0.55) * 0.05 + sin(u * 2.1 + tempo * 0.3) * 0.03;
  float v = p.y - 0.5;
  return vec3(u, alto * 0.5 + meio + v * alto * cos(giro),
              v * alto * sin(giro) + sin(u * 11.0 - tempo * 1.2) * 0.012);
}

vec3 ponto(vec2 p) { return fita > 0.5 ? cetim(p) : pano(p); }

void main() {
  vec3 p = ponto(uv);
  vec3 du = ponto(uv + vec2(0.004, 0.0)) - p;
  vec3 dv = ponto(uv + vec2(0.0, 0.004)) - p;
  vNormal = cross(du, dv);
  vUv = uv;
  vFundo = p.z;
  float perto = 1.0 / (1.0 - p.z * 0.75);
  vec2 px = caixa.xy + p.xy * caixa.z * perto;
  gl_Position = vec4(px.x / tela.x * 2.0 - 1.0, 1.0 - px.y / tela.y * 2.0, -p.z, 1.0);
}`;

export const FRAGMENTO = `
precision highp float;
uniform sampler2D arte;
uniform float mostra, fita;
varying vec2 vUv;
varying vec3 vNormal;
varying float vFundo;

void main() {
  if (vUv.x > mostra) discard;
  vec3 n = normalize(vNormal);
  if (n.z < 0.0) n = -n;
  vec3 luz = normalize(vec3(-0.62, -0.42, 0.66));
  float d = max(dot(n, luz), 0.0);
  float brilho = pow(max(dot(reflect(-luz, n), vec3(0.0, 0.0, 1.0)), 0.0), mix(14.0, 26.0, fita));
  float quina = pow(1.0 - n.z, 2.0);
  float vale = clamp(0.5 + vFundo * mix(3.6, 1.5, fita), 0.0, 1.0);
  vec3 cor = texture2D(arte, vUv).rgb;
  vec3 c = cor * (0.12 + d * 1.18) * mix(0.55, 1.12, vale) * vec3(1.06, 0.98, 0.9);
  c += brilho * mix(0.17, 0.3, fita) * vec3(1.0, 0.86, 0.66);
  c += quina * 0.3 * vec3(1.0, 0.42, 0.1) * (0.35 + cor);
  gl_FragColor = vec4(c, 1.0);
}`;
