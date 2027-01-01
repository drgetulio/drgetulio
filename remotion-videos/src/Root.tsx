import { Composition } from "remotion";
import { MyComposition } from "./Composition";
import { vinhetaSchema } from "./vinheta/schema";
import { DURACAO_VINHETA, Vinheta } from "./vinheta/Vinheta";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <MyComposition />
      <Composition
        id="Vinheta13Curso"
        component={Vinheta}
        schema={vinhetaSchema}
        durationInFrames={DURACAO_VINHETA}
        fps={30}
        width={1080}
        height={1920}
        defaultProps={{
          numeroCurso: "13º",
          tituloLinha1: "Curso de",
          tituloLinha2: "IA para",
          tituloDestaque: "Médicos",
          modalidade: "Online",
          encontros: "Seis segundas-feiras",
          quantidadeEncontros: 6,
          horario: "Das 19h às 21h",
          rotuloProfessor: "Conduzido por",
          professor: "Dr. Getúlio",
          professorDestaque: "Morato",
          dataInicio: "",
          chamada: "",
          link: "",
          corDestaque: "#c8f031",
          corLilas: "#d08fe8",
        }}
      />
    </>
  );
};
