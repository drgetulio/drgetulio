// O zero a mais da dose é o condutor visual do filme. Ele nasce com as
// proporções do algarismo zero da Instrument Sans e assume outras funções.
export type EstadoAnel = {
  readonly x: number;
  readonly y: number;
  readonly rx: number;
  readonly ry: number;
  // Espessura do traço nas laterais e no topo.
  readonly ex: number;
  readonly ey: number;
  readonly cor: string;
};

// Medidas do glifo "0" em peso 600, em frações do corpo.
export const ZERO = { avanco: 0.677, meio: 0.3385, altura: 0.36 };
export const zero = (
  esquerda: number,
  base: number,
  corpo: number,
  cor: string,
): EstadoAnel => ({
  x: esquerda + ZERO.meio * corpo,
  y: base - ZERO.altura * corpo,
  rx: 0.3015 * corpo,
  ry: 0.37 * corpo,
  ex: 0.1377 * corpo,
  ey: 0.109 * corpo,
  cor,
});

export const circulo = (
  x: number,
  y: number,
  r: number,
  e: number,
  cor: string,
): EstadoAnel => ({ x, y, rx: r, ry: r, ex: e, ey: e, cor });

export const entre = (a: EstadoAnel, b: EstadoAnel, p: number): EstadoAnel => ({
  x: a.x + (b.x - a.x) * p,
  y: a.y + (b.y - a.y) * p,
  rx: a.rx + (b.rx - a.rx) * p,
  ry: a.ry + (b.ry - a.ry) * p,
  ex: a.ex + (b.ex - a.ex) * p,
  ey: a.ey + (b.ey - a.ey) * p,
  cor: p < 0.5 ? a.cor : b.cor,
});

const elipse = (x: number, y: number, rx: number, ry: number) =>
  `M${x - rx} ${y}A${rx} ${ry} 0 1 0 ${x + rx} ${y}A${rx} ${ry} 0 1 0 ${x - rx} ${y}Z`;

export const Anel: React.FC<{
  readonly s: EstadoAnel;
  readonly giro?: number;
}> = ({ s, giro = 0 }) => (
  <path
    d={
      elipse(s.x, s.y, s.rx, s.ry) +
      elipse(s.x, s.y, Math.max(0.1, s.rx - s.ex), Math.max(0.1, s.ry - s.ey))
    }
    fillRule="evenodd"
    fill={s.cor}
    transform={giro ? `rotate(${giro} ${s.x} ${s.y})` : undefined}
  />
);
