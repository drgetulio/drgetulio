import React, { useMemo } from "react";
import { AbsoluteFill, staticFile } from "remotion";
import { loadFont } from "@remotion/fonts";
import {
  ALTURA,
  BORDA,
  CELULAS,
  CONTORNO,
  LACTEO,
  LARGURA,
  Pt,
  VASO,
  pontoEm,
  sNoFlancoDireito,
} from "./geometria";
import { CONTORNO_TECIDO, pintarPrancha } from "./pintarPrancha";
import { f1, traco3 } from "./pintura";

// Fontes locais (SIL Open Font License) para que o render não dependa de rede.
const fonteTitulo = "Cormorant Garamond";
const fonteLegenda = "EB Garamond";
loadFont({
  family: fonteTitulo,
  url: staticFile("fontes/cormorant-garamond-latin-600-normal.woff2"),
  weight: "600",
});
loadFont({
  family: fonteLegenda,
  url: staticFile("fontes/eb-garamond-latin-500-normal.woff2"),
  weight: "500",
});

export type PranchaProps = {
  titulo: string;
  legendas: {
    lumen: string;
    capilar: string;
    borda: string;
    enterocitos: string;
    lamina: string;
  };
};

export const pranchaPadrao: PranchaProps = {
  titulo: "Mucosa do intestino delgado",
  legendas: {
    lumen: "Lúmen intestinal",
    capilar: "Capilar sanguíneo",
    borda: "Borda em escova",
    enterocitos: "Enterócitos",
    lamina: "Lâmina própria",
  },
};

const TINTA = "#2b1d14";
const X_LEGENDA = 1214;

type Legenda = { texto: string; y: number; alvo?: Pt };

const Legendas: React.FC<{ itens: Legenda[] }> = ({ itens }) => (
  <g>
    {itens.map((it) => {
      const inicio = { x: X_LEGENDA - 14, y: it.y - 13 };
      return (
        <g key={it.texto}>
          {it.alvo ? (
            <>
              <path
                d={traco3(
                  inicio,
                  {
                    x: (inicio.x + it.alvo.x) / 2,
                    y: (inicio.y + it.alvo.y) / 2 - 4,
                  },
                  it.alvo,
                )}
                fill="none"
                stroke="#f7f1e3"
                strokeWidth={5}
                strokeOpacity={0.7}
                strokeLinecap="round"
              />
              <path
                d={traco3(
                  inicio,
                  {
                    x: (inicio.x + it.alvo.x) / 2,
                    y: (inicio.y + it.alvo.y) / 2 - 4,
                  },
                  it.alvo,
                )}
                fill="none"
                stroke={TINTA}
                strokeWidth={2.2}
                strokeLinecap="round"
              />
              <circle
                cx={f1(it.alvo.x)}
                cy={f1(it.alvo.y)}
                r={4.2}
                fill={TINTA}
                stroke="#f7f1e3"
                strokeWidth={1.4}
              />
            </>
          ) : null}
          <text
            x={X_LEGENDA}
            y={it.y}
            fontFamily={fonteLegenda}
            fontWeight={500}
            fontSize={40}
            fill={TINTA}
          >
            {it.texto}
          </text>
        </g>
      );
    })}
  </g>
);

export const Prancha: React.FC<PranchaProps> = ({ titulo, legendas }) => {
  const camadas = useMemo(() => pintarPrancha(), []);
  const contorno = useMemo(() => CONTORNO_TECIDO(), []);

  // A legenda dos enterócitos aponta para o citoplasma de um enterócito
  // absortivo (nunca para uma célula caliciforme) no flanco direito.
  const alvoEnterocito = useMemo(() => {
    const ini = CONTORNO.marcas["heroi.capFim"];
    const fim = CONTORNO.marcas["heroi.flancoDirFim"];
    const candidatas = CELULAS.filter(
      (c) => !c.calice && c.sc > ini && c.sc < fim,
    );
    const dist = (sc: number) => Math.abs(pontoEm(sc, 0).y - 742);
    const melhor = candidatas.sort((a, b) => dist(a.sc) - dist(b.sc))[0];
    return pontoEm(melhor.sc, 32);
  }, []);

  const itens: Legenda[] = [
    { texto: legendas.lumen, y: 225 },
    {
      texto: legendas.capilar,
      y: 315,
      alvo: pontoEm(sNoFlancoDireito(420), VASO.d),
    },
    {
      texto: legendas.borda,
      y: 405,
      alvo: pontoEm(sNoFlancoDireito(392), -BORDA / 2),
    },
    { texto: legendas.enterocitos, y: 700, alvo: alvoEnterocito },
    {
      texto: legendas.lamina,
      y: 800,
      alvo: pontoEm(sNoFlancoDireito(792), 114),
    },
  ];

  return (
    <AbsoluteFill style={{ backgroundColor: "#f7f3e8" }}>
      <svg width={LARGURA} height={ALTURA} viewBox={`0 0 ${LARGURA} ${ALTURA}`}>
        <defs>
          <clipPath id="clipTecido">
            <path d={contorno} />
          </clipPath>
          <clipPath id="clipLacteo">
            <rect
              x={LACTEO.x - LACTEO.raio + 2}
              y={LACTEO.topo - LACTEO.raio + 2}
              width={LACTEO.raio * 2 - 4}
              height={ALTURA}
              rx={LACTEO.raio - 2}
            />
          </clipPath>
          {/* Relevo de tinta: leve ondulação das bordas e iluminação rasante
              calculada a partir da luminância das pinceladas. */}
          <filter
            id="oleo"
            x={0}
            y={0}
            width={LARGURA}
            height={ALTURA}
            filterUnits="userSpaceOnUse"
            colorInterpolationFilters="sRGB"
          >
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.035"
              numOctaves={2}
              seed={8}
              result="ruido"
            />
            <feDisplacementMap
              in="SourceGraphic"
              in2="ruido"
              scale={2.4}
              xChannelSelector="R"
              yChannelSelector="G"
              result="tinta"
            />
            <feColorMatrix in="tinta" type="luminanceToAlpha" result="lum" />
            <feGaussianBlur in="lum" stdDeviation={0.75} result="altura" />
            <feDiffuseLighting
              in="altura"
              surfaceScale={4.2}
              diffuseConstant={1}
              lightingColor="#ffffff"
              result="luz"
            >
              <feDistantLight azimuth={225} elevation={55} />
            </feDiffuseLighting>
            <feComposite
              in="tinta"
              in2="luz"
              operator="arithmetic"
              k1={0.5}
              k2={0.6}
              k3={0}
              k4={0}
            />
          </filter>
        </defs>

        <g filter="url(#oleo)">{camadas}</g>

        <text
          x={84}
          y={118}
          fontFamily={fonteTitulo}
          fontWeight={600}
          fontSize={80}
          fill={TINTA}
        >
          {titulo}
        </text>
        <Legendas itens={itens} />
      </svg>
    </AbsoluteFill>
  );
};
