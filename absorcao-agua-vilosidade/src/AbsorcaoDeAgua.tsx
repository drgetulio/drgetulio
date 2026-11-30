import React from "react";
import {
  AbsoluteFill,
  Img,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { ALTURA, LARGURA, PONTO, posicaoPonto } from "./geometria";

export type AbsorcaoProps = {
  // Prancha estática usada como primeiro quadro (modo imagem para vídeo).
  imagemInicial: string;
};

const TURQUESA = "#3fd6c6";
const PETROLEO = "#0f4f60";

// Marcador de água: ponto turquesa com contorno azul-petróleo e um pequeno
// reflexo, para conversar com a textura de óleo da prancha.
const PontoDeAgua: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g>
    <circle
      cx={x}
      cy={y}
      r={PONTO.raio}
      fill={TURQUESA}
      stroke={PETROLEO}
      strokeWidth={PONTO.contorno}
    />
    <ellipse
      cx={x - 1.4}
      cy={y - 1.6}
      rx={1.6}
      ry={1.1}
      fill="#e9fffb"
      fillOpacity={0.8}
      transform={`rotate(-30 ${x - 1.4} ${y - 1.6})`}
    />
  </g>
);

export const AbsorcaoDeAgua: React.FC<AbsorcaoProps> = ({ imagemInicial }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  return (
    <AbsoluteFill style={{ backgroundColor: "#f7f3e8" }}>
      <Img
        src={staticFile(imagemInicial)}
        style={{ width: "100%", height: "100%" }}
      />
      <svg
        viewBox={`0 0 ${LARGURA} ${ALTURA}`}
        style={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
        }}
      >
        {Array.from({ length: 6 }, (_, i) => {
          const p = posicaoPonto(i, t);
          return <PontoDeAgua key={i} x={p.x} y={p.y} />;
        })}
      </svg>
    </AbsoluteFill>
  );
};
