import {
  AbsoluteFill,
  Easing,
  Img,
  interpolate,
  staticFile,
  useCurrentFrame,
} from "remotion";
import { cores } from "./tema";

type Trilha = {
  readonly d: string;
  readonly x: number;
  readonly y: number;
  readonly r: number;
  readonly inicio: number;
};

// Cada trilha termina em um nó, como nos circuitos da capa do e-book.
const trilhas: Trilha[] = [
  { d: "M1080 190H900L862 228H716", x: 696, y: 228, r: 18, inicio: 0 },
  { d: "M1080 296H842L810 328H764", x: 746, y: 328, r: 18, inicio: 6 },
  { d: "M1080 252H950", x: 944, y: 252, r: 7, inicio: 10 },
  { d: "M0 1660H210L250 1620H386", x: 406, y: 1620, r: 18, inicio: 4 },
  { d: "M0 1750H150L180 1780H284", x: 304, y: 1780, r: 18, inicio: 10 },
  { d: "M0 1700H270", x: 277, y: 1700, r: 7, inicio: 14 },
];

export const Fundo: React.FC<{
  readonly corDestaque: string;
  readonly cortes: readonly number[];
  readonly duracaoCorte: number;
}> = ({ corDestaque, cortes, duracaoCorte }) => {
  const frame = useCurrentFrame();
  // Avanço acumulado das trocas de cena, usado para a paralaxe.
  const avanco = cortes.reduce(
    (soma, corte) =>
      soma +
      interpolate(frame, [corte, corte + duracaoCorte], [0, 1], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
        easing: Easing.bezier(0.65, 0, 0.35, 1),
      }),
    0,
  );

  return (
    <AbsoluteFill style={{ backgroundColor: cores.fundo, overflow: "hidden" }}>
      <AbsoluteFill
        style={{
          background: `radial-gradient(1100px 1200px at ${10 + avanco * 9}% ${14 + avanco * 5}%, ${cores.roxo}, transparent 72%), radial-gradient(1000px 1100px at ${92 - avanco * 8}% ${88 - avanco * 5}%, ${cores.magenta}, transparent 72%)`,
        }}
      />
      <Img
        src={staticFile("atria/simbolo.png")}
        style={{
          position: "absolute",
          width: 1100,
          left: 420,
          top: 1120,
          opacity: 0.16,
          translate: `0px ${-avanco * 70}px`,
          rotate: `${interpolate(frame, [0, 450], [-4, 5])}deg`,
        }}
      />
      <svg width={1080} height={1920} style={{ position: "absolute" }}>
        {trilhas.map((t) => {
          const desenho = interpolate(
            frame,
            [t.inicio, t.inicio + 32],
            [0, 1],
            {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
              easing: Easing.bezier(0.33, 1, 0.68, 1),
            },
          );
          const no = interpolate(
            frame,
            [t.inicio + 24, t.inicio + 36],
            [0, 1],
            {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
              easing: Easing.bezier(0.34, 1.56, 0.64, 1),
            },
          );
          // Pulso de luz que percorre a trilha a cada troca de cena.
          const pulso = cortes.reduce(
            (v, corte) =>
              frame >= corte && frame < corte + 40
                ? (frame - corte - t.inicio) / 26
                : v,
            -1,
          );
          return (
            <g key={t.d} fill="none" strokeWidth={6} strokeLinejoin="round">
              <path
                d={t.d}
                pathLength={1}
                stroke={cores.trilha}
                strokeDasharray="1 1"
                strokeDashoffset={1 - desenho}
              />
              {pulso > 0 && pulso < 1 ? (
                <path
                  d={t.d}
                  pathLength={1}
                  stroke={corDestaque}
                  strokeDasharray="0.18 2"
                  strokeDashoffset={-pulso * 0.82}
                />
              ) : null}
              <circle
                cx={t.x}
                cy={t.y}
                r={t.r * no}
                stroke={t.r > 10 ? corDestaque : "none"}
                fill={t.r > 10 ? "none" : corDestaque}
              />
            </g>
          );
        })}
      </svg>
    </AbsoluteFill>
  );
};
