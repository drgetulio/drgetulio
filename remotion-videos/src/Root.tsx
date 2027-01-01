import { Composition } from "remotion";
import { MyComposition } from "./Composition";
import { Filme } from "./medicina2027/Filme";
import { T } from "./medicina2027/roteiro";
import { medicinaSchema } from "./medicina2027/schema";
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
      <Composition
        id="Medicina2027"
        component={Filme}
        schema={medicinaSchema}
        durationInFrames={T.fim * 60}
        fps={60}
        width={1080}
        height={1920}
        defaultProps={{
          ganchoTopo: "A IA escreveu esta dose.",
          farmaco: "Amoxicilina",
          doseErrada: "500",
          unidade: "mg/kg/dia",
          desafio: "Ache o erro em",
          avisoExemplo: "Exemplo didático fictício",
          revelacao1: "Um zero a mais.",
          revelacao2: "Dez vezes a dose.",
          ano: "2027",
          anoAntes: "Em",
          anoDepois: "a IA já",
          consulta1: "ouve a consulta",
          consulta2: "rascunha a evolução",
          prontuario:
            "Lactente, 14 meses. Febre há dois dias e tosse. Nega vômitos. Aceita líquidos. Ausculta sem ruídos adventícios. Retorno se houver piora.",
          consultaDado: "9,5% menos tempo por nota",
          consultaFonte: "Em um dos dois sistemas testados. NEJM AI, 2025.",
          exame: "ajuda a achar câncer",
          exameSem: "74%",
          exameCom: "81%",
          exameLegendaSem: "dos cânceres achados no exame, sem IA",
          exameLegendaCom: "dos cânceres achados no exame, com IA",
          exameFonte: "Câncer de mama. Estudo MASAI, Lancet, 2026.",
          usos: [
            "resume o artigo",
            "monta a aula",
            "traduz o laudo",
            "executa tarefas",
          ],
          virada: "E o zero a mais?",
          resposta: "Quem confere é",
          respostaDestaque: "você",
          respostaFonte:
            "A decisão final é do médico. Resolução CFM 2.454/2026.",
          numeroCurso: "13º",
          tituloLinha1: "Curso de IA",
          tituloLinha2: "para Médicos",
          fatos: ["Online", "Seis segundas-feiras", "Das 19h às 21h"],
          professor: "Com Dr. Getúlio Morato",
          dataInicio: "",
          chamada: "",
          link: "",
        }}
      />
    </>
  );
};
