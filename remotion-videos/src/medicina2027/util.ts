import { measureText } from "@remotion/layout-utils";
import { Easing } from "remotion";
import { sans } from "../vinheta/tema";

export const LARGURA = 1080;
export const ALTURA = 1920;
export const CX = LARGURA / 2;
export const CY = ALTURA / 2;
const ENTRELETRA = -0.025;

export const C = {
  noite: "#1c1329",
  roxo: "#6a3d94",
  magenta: "#8c2f72",
  lilas: "#d9a2ee",
  limao: "#c8f031",
  branco: "#ffffff",
  suave: "#d9cde4",
} as const;

export const sai = Easing.bezier(0.16, 1, 0.3, 1);
export const entra = Easing.bezier(0.7, 0, 0.84, 0);
export const vai = Easing.bezier(0.76, 0, 0.24, 1);
export const salto = Easing.bezier(0.34, 1.56, 0.64, 1);

// Progresso de 0 a 1 entre dois instantes.
export const fase = (
  t: number,
  a: number,
  b: number,
  curva: (x: number) => number = (x) => x,
) => curva(Math.min(1, Math.max(0, (t - a) / (b - a))));
export const mix = (a: number, b: number, p: number) => a + (b - a) * p;

export const largura = (texto: string, corpo: number, peso = 600) =>
  measureText({
    text: texto,
    fontFamily: sans,
    fontSize: 100,
    fontWeight: peso,
    letterSpacing: `${ENTRELETRA * 100}px`,
  }).width *
  (corpo / 100);

export const entreletra = (corpo: number) => corpo * ENTRELETRA;

// Reduz o corpo apenas quando a linha passaria da área segura.
export const ajusta = (texto: string, corpo: number, max = 920, peso = 600) =>
  Math.min(corpo, (corpo * max) / largura(texto, corpo, peso));

// Pseudoaleatório determinístico.
export const acaso = (n: number) => {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};
