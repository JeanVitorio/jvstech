// Cada ponto é uma pessoa do público. Três papéis:
// 0 forma a marca | 1 fica na multidão | 2 sai da multidão e chega à marca, sem parar.
export const VERTICE = `#version 300 es
in vec2 alvo;      // lugar na marca (altura da marca = 1, centro em 0,0)
in vec2 barra;     // lugar no gráfico
in vec2 chao;      // x em larguras de tela, profundidade a partir de 1
in vec4 acaso;
in vec2 papel;     // tipo, tamanho relativo

uniform vec2 tela;
uniform float dpr;
uniform float tempo;
uniform float forma;    // 0 espalhado, 1 marca pronta
uniform float grafico;  // 0 marca, 1 gráfico
uniform float some;     // 1 visível, 0 apagado
uniform float passo;    // distância entre pontos da marca, em px
uniform vec3 marca;     // centro x, centro y, altura
uniform float horizonte;
uniform vec3 rato;      // x, y, força
uniform vec2 desvio;    // parallax
uniform float halo;     // 1 na passada do brilho em volta da marca

out vec4 cor;
out float miolo;

const vec3 PAPEL = vec3(1.0, 0.92, 0.82);
const vec3 LONGE = vec3(0.62, 0.36, 0.29);

vec3 brasa(float y) {
  vec3 a = vec3(1.0, 0.84, 0.58);
  vec3 b = vec3(1.0, 0.57, 0.17);
  vec3 c = vec3(1.0, 0.35, 0.05);
  vec3 d = vec3(0.80, 0.20, 0.03);
  return y < 0.35 ? mix(a, b, y / 0.35) : y < 0.72 ? mix(b, c, (y - 0.35) / 0.37) : mix(c, d, (y - 0.72) / 0.28);
}

vec2 piso(vec2 c) {
  float anda = sin(tempo * (0.25 + acaso.x * 0.4) + acaso.y * 6.283);
  float x = tela.x * 0.5 + (c.x * tela.x + anda * 16.0) / 1.0;
  float y = horizonte + (tela.y * 1.12 - horizonte) / c.y;
  y -= abs(sin(tempo * (1.1 + acaso.z) + acaso.w * 6.283)) * 5.0 / c.y;
  return vec2(x, y) + desvio * (1.6 / c.y);
}

// anéis de alcance: a luz sai do pé da marca e percorre a multidão
float alcance(vec2 p, float z) {
  vec2 d = vec2((p.x - marca.x) / tela.x, (z - 2.6) * 0.12);
  float r = length(d);
  float onda = fract(tempo * 0.13) * 1.5;
  float outra = fract(tempo * 0.13 + 0.5) * 1.5;
  float a = smoothstep(0.13, 0.0, abs(r - onda)) * (1.0 - onda / 1.5);
  float b = smoothstep(0.13, 0.0, abs(r - outra)) * (1.0 - outra / 1.5);
  return (a + b) * forma + smoothstep(0.34, 0.0, r) * 0.42 * forma;
}

void main() {
  vec2 pe = piso(chao);
  vec2 naMarca = marca.xy + alvo * marca.z + desvio * 0.5;
  float y01 = alvo.y + 0.5;
  vec2 p;
  float raio;
  float luz;
  float forca;
  vec3 tinta;

  if (papel.x < 0.5) {
    float atraso = (1.0 - y01) * 0.34 + acaso.x * 0.22;
    float t = smoothstep(atraso, atraso + 0.44, forma);
    vec2 v = naMarca - pe;
    p = mix(pe, naMarca, t) + vec2(-v.y, v.x) * sin(t * 3.1416) * (acaso.y - 0.5) * 0.5;

    float saida = clamp(alvo.x + 0.5, 0.0, 1.0) * 0.3 + acaso.z * 0.2;
    float g = smoothstep(saida, saida + 0.5, grafico);
    vec2 naBarra = marca.xy + barra * marca.z + desvio * 0.5;
    p = mix(p, naBarra, g);
    p.y -= sin(g * 3.1416) * marca.z * (acaso.y - 0.4) * 0.34;

    // um facho de luz passa pela marca de tempos em tempos
    float faixa = (alvo.x + alvo.y * 0.55) - (fract(tempo * 0.15) * 3.4 - 1.5);
    float brilho = smoothstep(0.2, 0.0, abs(faixa)) * t;
    float respira = 0.5 + 0.5 * sin(tempo * 1.6 + acaso.w * 6.283);
    float altura = mix(y01, barra.y + 0.5, g);
    tinta = mix(PAPEL * 0.75, brasa(clamp(altura, 0.0, 1.0)), smoothstep(0.35, 1.0, t));
    tinta = mix(tinta, vec3(1.0, 0.95, 0.86), brilho * 0.75);
    luz = mix(0.42, 0.92 + respira * 0.08, t);
    raio = mix(3.4 / chao.y + 1.0, passo * papel.y * (0.95 + brilho * 0.15), max(t, g));
    forca = 34.0;
  } else if (papel.x < 1.5) {
    p = pe;
    float a = alcance(p, chao.y);
    tinta = mix(mix(PAPEL, LONGE, smoothstep(1.0, 4.0, chao.y)), vec3(1.0, 0.55, 0.16), clamp(a * 1.5, 0.0, 1.0));
    luz = mix(0.34, 0.2, smoothstep(1.0, 6.0, chao.y)) + a * 0.7;
    luz *= smoothstep(8.4, 6.0, chao.y);
    raio = (5.6 / chao.y + 1.1) * (1.0 + a * 0.35);
    forca = 26.0 / chao.y;
  } else {
    float t = fract(tempo * (0.075 + acaso.x * 0.06) + acaso.y);
    float s = t * t * (3.0 - 2.0 * t);
    vec2 v = naMarca - pe;
    p = pe + v * s + vec2(-v.y, v.x) * sin(s * 3.1416) * (acaso.z - 0.5) * 0.7;
    tinta = mix(PAPEL, vec3(1.0, 0.5, 0.12), s);
    luz = smoothstep(0.0, 0.12, t) * smoothstep(1.0, 0.86, t) * 0.8 * forma * (1.0 - smoothstep(0.0, 0.25, grafico));
    raio = mix(4.2 / chao.y + 1.2, 2.2, s);
    forca = 30.0;
  }

  // o cursor abre espaço e acende quem está por perto
  vec2 d = p - rato.xy;
  float perto = smoothstep(150.0, 0.0, length(d)) * rato.z;
  p += normalize(d + 0.001) * perto * forca;
  luz += perto * 0.35;

  if (halo > 0.5) {
    luz *= papel.x < 0.5 ? 0.024 : 0.05;
    raio *= papel.x < 0.5 ? 9.0 : 4.0;
  }

  cor = vec4(tinta, clamp(luz * some, 0.0, 1.0));
  miolo = raio * dpr;
  gl_Position = vec4(p.x / tela.x * 2.0 - 1.0, 1.0 - p.y / tela.y * 2.0, 0.0, 1.0);
  gl_PointSize = raio * dpr + 1.5;
}`;

export const FRAGMENTO = `#version 300 es
precision highp float;
in vec4 cor;
in float miolo;
uniform float halo;
out vec4 saida;
void main() {
  float d = length(gl_PointCoord - 0.5) * (miolo + 1.5);
  float a = cor.a * (1.0 - smoothstep(miolo * 0.5 - 0.6, miolo * 0.5 + 0.6, d));
  if (halo > 0.5) a = cor.a * pow(max(0.0, 1.0 - d / (miolo * 0.5)), 2.0);
  saida = vec4(cor.rgb * a, a * (1.0 - halo));
}`;
