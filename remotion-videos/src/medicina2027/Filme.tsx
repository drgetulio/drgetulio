import { Audio } from "@remotion/media";
import { CameraMotionBlur } from "@remotion/motion-blur";
import { useEffect, useState } from "react";
import {
  AbsoluteFill,
  staticFile,
  useCurrentFrame,
  useDelayRender,
  useVideoConfig,
} from "remotion";
import { fontesProntas } from "../vinheta/tema";
import { Anel } from "./Anel";
import {
  ANEL_USO,
  anelAno,
  anelCurso,
  anelDose,
  anelExame,
  anelVirada,
  Ano,
  Clinica,
  Curso,
  Desenrola,
  Dose,
  Mergulho,
  Piso,
  Usos,
  Virada,
} from "./cenas";
import { RAPIDOS, T } from "./roteiro";
import type { MedicinaProps } from "./schema";
import { ALTURA, C, CX, CY, fase, LARGURA, sai } from "./util";

// A câmera aproxima durante a contagem, pulsa a cada segundo e solta no salto.
const aproxima = (t: number) => {
  const pulso = t < T.salta ? 0.022 * Math.exp(-(t % 1) / 0.12) : 0;
  const perto = 0.05 * fase(t, 0, T.salta);
  return (
    0.97 +
    (perto + pulso) * (1 - fase(t, T.salta, T.salta + 0.4, sai)) +
    0.03 * fase(t, T.salta, T.salta + 0.4, sai)
  );
};

const Quadro: React.FC<{ readonly p: MedicinaProps }> = ({ p }) => {
  const t = useCurrentFrame() / useVideoConfig().fps;
  const cena = () => {
    if (t < T.mergulho) {
      return (
        <>
          <Piso cor={C.noite} />
          <g
            transform={`translate(${CX} ${CY}) scale(${aproxima(t)}) translate(${-CX} ${-CY})`}
          >
            <Dose t={t} p={p} />
            <Anel s={anelDose(t, p)} />
          </g>
        </>
      );
    }
    if (t < T.ano) {
      return (
        <Mergulho
          t={t}
          em={T.mergulho}
          dur={T.ano - T.mergulho}
          anel={anelDose(T.mergulho, p)}
          fora={<Dose t={t} p={p} />}
          dentro={
            <>
              <Ano t={t} p={p} />
              <Anel s={anelAno(p)} />
            </>
          }
        />
      );
    }
    if (t < T.desenrola) {
      return (
        <>
          <Ano t={t} p={p} />
          <Anel s={anelAno(p)} />
        </>
      );
    }
    if (t < T.mergulho2) {
      return (
        <>
          {t < T.escuta + 0.2 ? <Ano t={t} p={p} /> : null}
          <Clinica t={t} p={p} />
          {t < T.escuta ? (
            <Desenrola
              t={t}
              de={anelAno(p)}
              em={T.desenrola}
              dur={T.escuta - T.desenrola}
            />
          ) : null}
          {t >= T.lente ? <Anel s={anelExame(t, p)} /> : null}
        </>
      );
    }
    if (t < T.usos) {
      return (
        <Mergulho
          t={t}
          em={T.mergulho2}
          dur={T.usos - T.mergulho2}
          anel={anelExame(T.mergulho2, p)}
          fora={<Clinica t={t} p={p} />}
          dentro={
            <>
              <rect
                x={-LARGURA * 4}
                y={-ALTURA * 4}
                width={LARGURA * 9}
                height={ALTURA * 9}
                fill={C.limao}
              />
              <Piso cor={C.limao} />
              <Anel s={ANEL_USO} />
            </>
          }
        />
      );
    }
    if (t < T.silencio - 0.05) {
      return <Usos t={t} p={p} />;
    }
    if (t < T.curso) {
      return (
        <>
          <Virada t={t} p={p} />
          <Anel s={anelVirada(t, p)} />
        </>
      );
    }
    return (
      <>
        <Curso t={t} p={p} />
        <Anel s={anelCurso(t, p)} />
      </>
    );
  };
  return (
    <AbsoluteFill style={{ backgroundColor: C.noite }}>
      <svg width={LARGURA} height={ALTURA}>
        {cena()}
      </svg>
    </AbsoluteFill>
  );
};

export const Filme: React.FC<MedicinaProps> = (p) => {
  const t = useCurrentFrame() / useVideoConfig().fps;
  const { delayRender, continueRender, cancelRender } = useDelayRender();
  const [espera] = useState(() => delayRender("Carregando fontes"));
  const [pronto, setPronto] = useState(false);

  // As posições dependem da medida do texto, que exige as fontes carregadas.
  useEffect(() => {
    fontesProntas
      .then(() => {
        setPronto(true);
        continueRender(espera);
      })
      .catch(cancelRender);
  }, [espera, continueRender, cancelRender]);

  const rapido = RAPIDOS.some(([a, b]) => t >= a && t < b);
  return (
    <AbsoluteFill style={{ backgroundColor: C.noite }}>
      {!pronto ? null : rapido ? (
        <CameraMotionBlur samples={10} shutterAngle={170}>
          <Quadro p={p} />
        </CameraMotionBlur>
      ) : (
        <Quadro p={p} />
      )}
      <Audio src={staticFile("audio/medicina-2027.mp3")} />
    </AbsoluteFill>
  );
};
