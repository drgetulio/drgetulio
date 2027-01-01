import { Fragment } from "react";
import {
  AbsoluteFill,
  Easing,
  Img,
  Interactive,
  interpolate,
  staticFile,
  useCurrentFrame,
} from "remotion";
import type { VinhetaProps } from "./schema";
import { Surge } from "./Surge";
import { cores, MARGEM, mono, sans, serif } from "./tema";

const limites = {
  extrapolateLeft: "clamp",
  extrapolateRight: "clamp",
} as const;
const saida = Easing.bezier(0.16, 1, 0.3, 1);
const salto = Easing.bezier(0.34, 1.56, 0.64, 1);

const colunaEsquerda = {
  justifyContent: "center",
  paddingLeft: MARGEM,
  paddingRight: MARGEM,
  color: cores.texto,
} as const;

export const Abertura: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center" }}>
      <Img
        src={staticFile("atria/logo.png")}
        style={{
          width: 680,
          opacity: interpolate(frame, [0, 12], [0, 1], limites),
          scale: interpolate(frame, [0, 28], [0.82, 1], {
            ...limites,
            easing: saida,
            output: "perceptual-scale",
          }),
        }}
      />
    </AbsoluteFill>
  );
};

export const Titulo: React.FC<
  Pick<
    VinhetaProps,
    | "numeroCurso"
    | "tituloLinha1"
    | "tituloLinha2"
    | "tituloDestaque"
    | "corDestaque"
    | "corLilas"
  >
> = (p) => (
  <AbsoluteFill style={{ ...colunaEsquerda, fontFamily: serif, lineHeight: 1 }}>
    <Surge
      name="Número do curso"
      atraso={6}
      style={{ fontSize: 440, lineHeight: 0.86, color: p.corDestaque }}
    >
      {p.numeroCurso}
    </Surge>
    <Surge
      name="Título, linha 1"
      atraso={14}
      style={{ fontSize: 190, marginTop: -50 }}
    >
      {p.tituloLinha1}
    </Surge>
    <Surge
      name="Título, linha 2"
      atraso={19}
      style={{ fontSize: 190, marginTop: -30 }}
    >
      {p.tituloLinha2}
    </Surge>
    <Surge
      name="Título, destaque"
      atraso={24}
      style={{
        fontSize: 230,
        marginTop: -30,
        fontStyle: "italic",
        color: p.corLilas,
      }}
    >
      {p.tituloDestaque}
    </Surge>
  </AbsoluteFill>
);

const Encontros: React.FC<{
  readonly quantidade: number;
  readonly corDestaque: string;
}> = ({ quantidade, corDestaque }) => {
  const frame = useCurrentFrame();
  const largura = 1080 - MARGEM * 2;
  const raio = 44;
  const passo =
    quantidade > 1 ? (largura - raio * 2 - 8) / (quantidade - 1) : 0;
  return (
    <svg
      width={largura}
      height={110}
      style={{ margin: "44px 0 52px", overflow: "visible" }}
    >
      <line
        x1={raio + 4}
        x2={interpolate(
          frame,
          [30, 66],
          [raio + 4, raio + 4 + passo * (quantidade - 1)],
          limites,
        )}
        y1={55}
        y2={55}
        stroke={cores.trilha}
        strokeWidth={6}
      />
      {Array.from({ length: quantidade }, (_, i) => {
        const inicio = 30 + (36 * i) / Math.max(quantidade - 1, 1);
        const aceso = interpolate(frame, [inicio, inicio + 12], [0, 1], {
          ...limites,
          easing: salto,
        });
        return (
          <g
            key={i}
            transform={`translate(${raio + 4 + passo * i} 55) scale(${aceso})`}
          >
            <circle
              r={raio}
              fill={cores.fundo}
              stroke={corDestaque}
              strokeWidth={6}
            />
            <text
              textAnchor="middle"
              dy="0.35em"
              fontFamily={mono}
              fontSize={40}
              fontWeight={500}
              fill={corDestaque}
            >
              {i + 1}
            </text>
          </g>
        );
      })}
    </svg>
  );
};

export const Formato: React.FC<
  Pick<
    VinhetaProps,
    | "modalidade"
    | "encontros"
    | "quantidadeEncontros"
    | "horario"
    | "corDestaque"
    | "corLilas"
  >
> = (p) => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={colunaEsquerda}>
      <Interactive.Div
        name="Modalidade"
        style={{
          alignSelf: "flex-start",
          backgroundColor: p.corDestaque,
          color: cores.fundo,
          borderRadius: 12,
          padding: "16px 32px 20px",
          marginBottom: 40,
          fontFamily: sans,
          fontWeight: 600,
          fontSize: 64,
          lineHeight: 1,
          transformOrigin: "left center",
          opacity: interpolate(frame, [8, 14], [0, 1], limites),
          scale: interpolate(frame, [8, 24], [0.7, 1], {
            ...limites,
            easing: salto,
          }),
        }}
      >
        {p.modalidade}
      </Interactive.Div>
      <Surge
        name="Encontros"
        atraso={16}
        style={{ fontFamily: serif, fontSize: 164, lineHeight: 1 }}
      >
        {/* Evita a quebra de linha no hífen de "segundas-feiras". */}
        {p.encontros.split(" ").map((palavra, i) => (
          <Fragment key={i}>
            <span style={{ whiteSpace: "nowrap" }}>{palavra}</span>{" "}
          </Fragment>
        ))}
      </Surge>
      <Encontros
        quantidade={p.quantidadeEncontros}
        corDestaque={p.corDestaque}
      />
      <Surge
        name="Horário"
        atraso={56}
        style={{
          fontFamily: serif,
          fontStyle: "italic",
          fontSize: 150,
          lineHeight: 1,
          color: p.corLilas,
        }}
      >
        {p.horario}
      </Surge>
    </AbsoluteFill>
  );
};

export const Professor: React.FC<
  Pick<
    VinhetaProps,
    "rotuloProfessor" | "professor" | "professorDestaque" | "corLilas"
  >
> = (p) => (
  <AbsoluteFill style={{ ...colunaEsquerda, fontFamily: serif }}>
    <Surge
      name="Rótulo do professor"
      atraso={8}
      style={{
        fontFamily: sans,
        fontSize: 52,
        color: cores.textoSuave,
        marginBottom: 16,
      }}
    >
      {p.rotuloProfessor}
    </Surge>
    <Surge
      name="Professor"
      atraso={13}
      style={{ fontSize: 190, lineHeight: 1 }}
    >
      {p.professor}
    </Surge>
    <Surge
      name="Professor, destaque"
      atraso={18}
      style={{
        fontSize: 230,
        lineHeight: 1,
        marginTop: -30,
        fontStyle: "italic",
        color: p.corLilas,
      }}
    >
      {p.professorDestaque}
    </Surge>
  </AbsoluteFill>
);

export const Fechamento: React.FC<VinhetaProps> = (p) => {
  const frame = useCurrentFrame();
  const itens = [p.modalidade, p.encontros, p.horario, p.dataInicio].filter(
    Boolean,
  );
  return (
    <AbsoluteFill style={colunaEsquerda}>
      <Img
        src={staticFile("atria/logo.png")}
        style={{
          width: 280,
          marginLeft: -10,
          marginBottom: 40,
          opacity: interpolate(frame, [4, 16], [0, 1], limites),
        }}
      />
      <Surge
        name="Curso"
        atraso={8}
        style={{ fontFamily: serif, fontSize: 138, lineHeight: 1 }}
      >
        <span style={{ color: p.corDestaque }}>{p.numeroCurso}</span>{" "}
        {p.tituloLinha1}
        <br />
        {p.tituloLinha2}{" "}
        <span style={{ fontStyle: "italic", color: p.corLilas }}>
          {p.tituloDestaque}
        </span>
      </Surge>
      <div style={{ marginTop: 44 }}>
        {itens.map((item, i) => (
          <div
            key={item}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 28,
              fontFamily: sans,
              fontSize: 58,
              lineHeight: 1.5,
              opacity: interpolate(
                frame,
                [18 + i * 5, 30 + i * 5],
                [0, 1],
                limites,
              ),
            }}
          >
            <div
              style={{
                width: 28,
                height: 28,
                flexShrink: 0,
                boxSizing: "border-box",
                borderRadius: "50%",
                border: `6px solid ${p.corDestaque}`,
              }}
            />
            {item}
          </div>
        ))}
      </div>
      <Surge
        name="Assinatura"
        atraso={34}
        style={{
          marginTop: 44,
          fontFamily: serif,
          fontSize: 72,
          lineHeight: 1.1,
        }}
      >
        {p.professor} {p.professorDestaque}
      </Surge>
      {p.chamada || p.link ? (
        <Interactive.Div
          name="Chamada e link"
          style={{
            alignSelf: "flex-start",
            marginTop: 40,
            padding: "20px 32px 24px",
            borderRadius: 12,
            backgroundColor: p.corDestaque,
            color: cores.fundo,
            fontFamily: sans,
            fontWeight: 600,
            fontSize: 46,
            lineHeight: 1.25,
            opacity: interpolate(frame, [40, 50], [0, 1], limites),
          }}
        >
          {p.chamada ? <div>{p.chamada}</div> : null}
          {p.link ? <div>{p.link}</div> : null}
        </Interactive.Div>
      ) : null}
    </AbsoluteFill>
  );
};
