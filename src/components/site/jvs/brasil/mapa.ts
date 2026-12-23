// Contorno do Brasil em pontos, gerado da malha oficial do IBGE (servicodados.ibge.gov.br).
// Cada linha traz as faixas de colunas que caem dentro do país; linhas ímpares andam meia coluna.
const OESTE = -74.1;
const NORTE = 5.4;
const PASSO = 0.59697;
const LINHAS = [
  "",
  "23-23",
  "22-24",
  "16-17 19-23 37-37",
  "17-23 37-38",
  "17-23 36-38",
  "18-23 31-32 34-34 36-39",
  "9-11 17-23 28-39",
  "8-12 16-40",
  "8-39",
  "7-40",
  "7-42",
  "8-45",
  "8-47",
  "8-49",
  "8-49 51-51",
  "8-57",
  "7-58",
  "8-60",
  "4-60",
  "3-64",
  "2-64",
  "2-65",
  "1-65",
  "1-65",
  "1-65",
  "1-65",
  "2-64",
  "2-64",
  "3-4 6-12 15-63",
  "6-11 15-63",
  "6-9 15-61",
  "15-61",
  "15-60",
  "17-60",
  "19-59",
  "21-58",
  "23-58",
  "24-58",
  "23-58",
  "24-58",
  "23-58",
  "27-58",
  "26-58",
  "28-58",
  "28-57",
  "28-57",
  "27-57",
  "27-57",
  "27-56",
  "28-55",
  "27-54",
  "28-55",
  "31-53",
  "31-51",
  "31-47",
  "34-46",
  "33-44",
  "33-43",
  "34-42",
  "35-42",
  "34-42",
  "34-42",
  "32-42",
  "31-42",
  "30-41",
  "30-40",
  "28-39",
  "30-38",
  "30-37",
  "33-37",
  "34-36",
  "35-36",
  "35-35",
  "35-35",
];

export const COLUNAS = 66;
export const PROPORCAO = 1.0; // altura dividida pela largura

export interface Ponto {
  x: number;
  y: number;
}

// Longitude e latitude em fração da largura do mapa (os dois eixos na mesma escala).
export const projetar = (lon: number, lat: number): Ponto => ({
  x: (lon - OESTE) / PASSO / COLUNAS,
  y: (NORTE - lat) / PASSO / COLUNAS,
});

export const PONTOS: Ponto[] = LINHAS.flatMap((linha, r) =>
  linha.split(" ").flatMap((faixa) => {
    if (!faixa) return [];
    const [de = 0, ate = 0] = faixa.split("-").map(Number);
    return Array.from({ length: ate - de + 1 }, (_, i) => ({
      x: (de + i + (r % 2 ? 0.5 : 0)) / COLUNAS,
      y: (r * 0.88) / COLUNAS,
    }));
  }),
);

export const ORIGEM = projetar(-52.67, -26.23); // Pato Branco, PR

export const CAPITAIS: Ponto[] = [
  [-67.81, -9.97],
  [-35.74, -9.67],
  [-51.07, 0.03],
  [-60.02, -3.12],
  [-38.5, -12.97],
  [-38.54, -3.72],
  [-47.88, -15.79],
  [-40.34, -20.32],
  [-49.25, -16.68],
  [-44.3, -2.53],
  [-56.1, -15.6],
  [-54.65, -20.44],
  [-43.94, -19.92],
  [-48.5, -1.46],
  [-34.86, -7.12],
  [-49.27, -25.43],
  [-34.88, -8.05],
  [-42.8, -5.09],
  [-43.17, -22.91],
  [-35.21, -5.79],
  [-51.23, -30.03],
  [-63.9, -8.76],
  [-60.67, 2.82],
  [-48.55, -27.6],
  [-46.63, -23.55],
  [-37.07, -10.91],
  [-48.33, -10.18],
].map(([lon = 0, lat = 0]) => projetar(lon, lat));
