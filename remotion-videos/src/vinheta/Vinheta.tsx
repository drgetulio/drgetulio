import { linearTiming, TransitionSeries } from "@remotion/transitions";
import { slide } from "@remotion/transitions/slide";
import { AbsoluteFill, Easing } from "remotion";
import { Abertura, Fechamento, Formato, Professor, Titulo } from "./cenas";
import { Fundo } from "./Fundo";
import type { VinhetaProps } from "./schema";

// Quadro em que cada troca de cena começa, derivado das durações abaixo.
const TROCA = 20;
const CENAS = {
  abertura: 70,
  titulo: 115,
  formato: 145,
  professor: 90,
  fechamento: 110,
};
const duracoes = Object.values(CENAS);
const cortes = duracoes
  .slice(0, -1)
  .map(
    (_, i) =>
      duracoes.slice(0, i + 1).reduce((a, b) => a + b, 0) - TROCA * (i + 1),
  );

export const DURACAO_VINHETA =
  duracoes.reduce((a, b) => a + b, 0) - TROCA * (duracoes.length - 1);

const timing = linearTiming({
  durationInFrames: TROCA,
  easing: Easing.bezier(0.65, 0, 0.35, 1),
});

export const Vinheta: React.FC<VinhetaProps> = (props) => (
  <AbsoluteFill>
    <Fundo
      corDestaque={props.corDestaque}
      cortes={cortes}
      duracaoCorte={TROCA}
    />
    <TransitionSeries>
      <TransitionSeries.Sequence
        name="Abertura"
        durationInFrames={CENAS.abertura}
      >
        <Abertura />
      </TransitionSeries.Sequence>
      <TransitionSeries.Transition
        presentation={slide({ direction: "from-bottom" })}
        timing={timing}
      />
      <TransitionSeries.Sequence name="Título" durationInFrames={CENAS.titulo}>
        <Titulo {...props} />
      </TransitionSeries.Sequence>
      <TransitionSeries.Transition
        presentation={slide({ direction: "from-bottom" })}
        timing={timing}
      />
      <TransitionSeries.Sequence
        name="Formato"
        durationInFrames={CENAS.formato}
      >
        <Formato {...props} />
      </TransitionSeries.Sequence>
      <TransitionSeries.Transition
        presentation={slide({ direction: "from-bottom" })}
        timing={timing}
      />
      <TransitionSeries.Sequence
        name="Professor"
        durationInFrames={CENAS.professor}
      >
        <Professor {...props} />
      </TransitionSeries.Sequence>
      <TransitionSeries.Transition
        presentation={slide({ direction: "from-bottom" })}
        timing={timing}
      />
      <TransitionSeries.Sequence
        name="Fechamento"
        durationInFrames={CENAS.fechamento}
      >
        <Fechamento {...props} />
      </TransitionSeries.Sequence>
    </TransitionSeries>
  </AbsoluteFill>
);
