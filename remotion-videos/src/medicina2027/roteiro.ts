// Tempos em segundos, sobre uma grade de 120 BPM (um tempo = 0,5 s).
// scripts/trilha-medicina2027.py usa os mesmos instantes.
export const T = {
  salta: 4,
  mergulho: 6.5,
  ano: 7,
  desenrola: 8.5,
  escuta: 9,
  escreve: 10.5,
  dado: 11.5,
  lente: 13,
  trava: 15.5,
  mergulho2: 17,
  usos: 17.5,
  passoUso: 0.75,
  recolhe: 20.5,
  silencio: 21,
  voce: 22.5,
  curso: 24.5,
  fim: 31,
} as const;

// Trechos com deslocamento rápido, que recebem desfoque de movimento.
export const RAPIDOS: readonly (readonly [number, number])[] = [
  [4, 4.5],
  [6.45, 7.05],
  [8.5, 9.1],
  [13, 13.6],
  [17, 17.55],
  [18.2, 18.5],
  [18.95, 19.25],
  [19.7, 20],
  [20.5, 21],
  [22.5, 22.9],
  [24.5, 25],
];
