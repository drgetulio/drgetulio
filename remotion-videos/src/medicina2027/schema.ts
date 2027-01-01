import { z } from "zod";

// Textos do filme. A ordem segue a montagem; os tempos ficam em roteiro.ts.
// Campos opcionais vazios não aparecem no vídeo.
export const medicinaSchema = z.object({
  ganchoTopo: z.string(),
  farmaco: z.string(),
  // O último algarismo precisa ser o zero a mais: ele conduz o filme.
  doseErrada: z.string().regex(/^\d+0$/),
  unidade: z.string(),
  desafio: z.string(),
  avisoExemplo: z.string(),
  revelacao1: z.string(),
  revelacao2: z.string(),
  // O segundo algarismo precisa ser zero.
  ano: z.string().regex(/^\d0\d\d$/),
  anoAntes: z.string(),
  anoDepois: z.string(),
  consulta1: z.string(),
  consulta2: z.string(),
  prontuario: z.string(),
  consultaDado: z.string(),
  consultaFonte: z.string(),
  exame: z.string(),
  exameSem: z.string(),
  exameCom: z.string(),
  exameLegendaSem: z.string(),
  exameLegendaCom: z.string(),
  exameFonte: z.string(),
  usos: z.array(z.string()).length(4),
  virada: z.string(),
  resposta: z.string(),
  respostaDestaque: z.string(),
  respostaFonte: z.string(),
  numeroCurso: z.string(),
  tituloLinha1: z.string(),
  tituloLinha2: z.string(),
  fatos: z.array(z.string()).max(3),
  professor: z.string(),
  // Ainda por confirmar: preencher somente com informação oficial.
  dataInicio: z.string(),
  chamada: z.string(),
  link: z.string(),
});

export type MedicinaProps = z.infer<typeof medicinaSchema>;
