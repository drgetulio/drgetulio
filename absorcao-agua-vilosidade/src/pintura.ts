// Utilitários de pinceladas para a prancha em estilo de óleo pós-impressionista.
import type { Pt } from "./geometria";

export const f1 = (n: number) => (Math.round(n * 10) / 10).toString();

export type Aleatorio = () => number;

export const escolher = <T>(rnd: Aleatorio, lista: readonly T[]): T =>
  lista[Math.floor(rnd() * lista.length) % lista.length];

// Agrupa pinceladas de mesma cor, espessura e opacidade em um único <path>,
// dividido em rodadas para que as cores se entremeiem como camadas de tinta.
export class Camada {
  private grupos = new Map<string, string[]>();
  private ordem: string[] = [];
  private rodadas: number;
  private rnd: Aleatorio;

  constructor(rnd: Aleatorio, rodadas = 4) {
    this.rnd = rnd;
    this.rodadas = rodadas;
  }

  add(d: string, cor: string, w: number, op = 1) {
    const rodada = Math.floor(this.rnd() * this.rodadas);
    const wq = Math.round(w * 2) / 2;
    const oq = Math.round(op * 20) / 20;
    const chave = `${rodada}|${cor}|${wq}|${oq}`;
    let g = this.grupos.get(chave);
    if (!g) {
      g = [];
      this.grupos.set(chave, g);
      this.ordem.push(chave);
    }
    g.push(d);
  }

  caminhos() {
    return [...this.ordem]
      .sort((a, b) => Number(a.split("|")[0]) - Number(b.split("|")[0]))
      .map((chave) => {
        const [, cor, w, op] = chave.split("|");
        return {
          chave,
          d: this.grupos.get(chave)!.join(""),
          cor,
          w: Number(w),
          op: Number(op),
        };
      });
  }
}

// Pincelada curva que acompanha um campo de direções.
export const tracoFluxo = (
  x: number,
  y: number,
  ang: (x: number, y: number) => number,
  len: number,
) => {
  const a0 = ang(x, y);
  const qx = (Math.cos(a0) * len) / 4;
  const qy = (Math.sin(a0) * len) / 4;
  const aF = ang(x + qx, y + qy);
  const aB = ang(x - qx, y - qy);
  const x1 = x + (Math.cos(aF) * len) / 2;
  const y1 = y + (Math.sin(aF) * len) / 2;
  const x0 = x - (Math.cos(aB) * len) / 2;
  const y0 = y - (Math.sin(aB) * len) / 2;
  const cx = 2 * x - (x0 + x1) / 2;
  const cy = 2 * y - (y0 + y1) / 2;
  return `M${f1(x0)} ${f1(y0)}Q${f1(cx)} ${f1(cy)} ${f1(x1)} ${f1(y1)}`;
};

// Pincelada passando por três pontos (início, meio, fim).
export const traco3 = (a: Pt, m: Pt, b: Pt) => {
  const cx = 2 * m.x - (a.x + b.x) / 2;
  const cy = 2 * m.y - (a.y + b.y) / 2;
  return `M${f1(a.x)} ${f1(a.y)}Q${f1(cx)} ${f1(cy)} ${f1(b.x)} ${f1(b.y)}`;
};

export const polilinha = (pts: Pt[], fechar = false) =>
  pts.map((p, i) => `${i === 0 ? "M" : "L"}${f1(p.x)} ${f1(p.y)}`).join("") +
  (fechar ? "Z" : "");

const hexParaRgb = (h: string) => {
  const n = parseInt(h.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};

export const misturar = (a: string, b: string, t: number) => {
  const ca = hexParaRgb(a);
  const cb = hexParaRgb(b);
  const c = ca.map((v, i) => Math.round(v + (cb[i] - v) * t));
  return `#${c.map((v) => v.toString(16).padStart(2, "0")).join("")}`;
};

export const suave = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

// Campo vetorial com redemoinhos gaussianos, à maneira dos céus de Van Gogh.
export type Redemoinho = { x: number; y: number; r: number; k: number };

export const campoComRedemoinhos = (
  base: (x: number, y: number) => number,
  redemoinhos: Redemoinho[],
  intensidade = 2.6,
) => {
  return (x: number, y: number) => {
    const a = base(x, y);
    let vx = Math.cos(a);
    let vy = Math.sin(a);
    for (const r of redemoinhos) {
      const dx = x - r.x;
      const dy = y - r.y;
      const d2 = dx * dx + dy * dy;
      const w = Math.exp(-d2 / (2 * r.r * r.r)) * intensidade;
      const rr = Math.sqrt(d2) + 1e-3;
      vx += w * (-dy / rr) * r.k;
      vy += w * (dx / rr) * r.k;
    }
    return Math.atan2(vy, vx);
  };
};
