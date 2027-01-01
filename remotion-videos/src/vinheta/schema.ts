import { zColor } from "@remotion/zod-types";
import { z } from "zod";

// Todos os textos da vinheta. Campos opcionais vazios não aparecem no vídeo.
export const vinhetaSchema = z.object({
  numeroCurso: z.string(),
  tituloLinha1: z.string(),
  tituloLinha2: z.string(),
  tituloDestaque: z.string(),
  modalidade: z.string(),
  encontros: z.string(),
  quantidadeEncontros: z.number().int().min(1).max(8),
  horario: z.string(),
  rotuloProfessor: z.string(),
  professor: z.string(),
  professorDestaque: z.string(),
  // Ainda por confirmar: preencher somente com informação oficial.
  dataInicio: z.string(),
  chamada: z.string(),
  link: z.string(),
  corDestaque: zColor(),
  corLilas: zColor(),
});

export type VinhetaProps = z.infer<typeof vinhetaSchema>;
