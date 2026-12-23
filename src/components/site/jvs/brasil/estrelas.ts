// As 27 estrelas da bandeira do Brasil, nas posições e grandezas do desenho oficial.
// Coordenadas em fração do raio do disco azul; brilho de 1 (maior) a 0.33 (menor).
export type Estrela = [x: number, y: number, brilho: number];

const R = 735;
const CRUAS: Estrela[] = [
  [0, 330, 1], // 0 Cruzeiro do Sul
  [85, 184, 0.83],
  [0, 118, 0.83],
  [-74, 184, 0.67],
  [-37, 235, 0.48],
  [515, 258, 1], // 5 Escorpião
  [617, 265, 0.67],
  [545, 323, 0.83],
  [500, 382, 0.83],
  [441, 419, 0.67],
  [365, 405, 0.67],
  [368, 477, 0.83],
  [367, 551, 0.67],
  [-535, 177, 1], // 13 Cão Maior
  [-625, 243, 0.83],
  [-463, 132, 0.48],
  [-382, 250, 0.83],
  [-404, 323, 0.67],
  [220, 495, 0.83], // 18 Triângulo Austral
  [283, 430, 0.67],
  [162, 412, 0.67],
  [-280, 30, 0.83], // 21 Hidra
  [200, -37, 0.67],
  [-600, -132, 1], // 23 Prócion
  [228, -228, 1], // 24 Espiga
  [-295, 390, 1], // 25 Canopus
  [0, 575, 0.33], // 26 Sigma do Oitante
];

export const ESTRELAS: Estrela[] = CRUAS.map(([x, y, b]) => [x / R, y / R, b]);

// Uma constelação por pergunta das dúvidas, com os pares de estrelas que a linha liga.
export const CONSTELACOES: Array<Array<[number, number]>> = [
  [
    [2, 0],
    [3, 1],
  ],
  [
    [6, 5],
    [5, 7],
    [7, 8],
    [8, 9],
    [9, 10],
    [10, 11],
    [11, 12],
  ],
  [
    [15, 13],
    [13, 14],
    [13, 16],
    [16, 17],
  ],
  [
    [18, 19],
    [19, 20],
    [20, 18],
  ],
  [[21, 22]],
];
