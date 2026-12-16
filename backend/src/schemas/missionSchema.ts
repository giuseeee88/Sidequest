import { z } from "zod";

export const missionResponseSchema = z.object({
  id: z.number(),
  name: z.string(),
  description: z.string(),
  isVisible: z.boolean(),
  timer: z.number().int().nullable(),
  createdAt: z.coerce.date(),
  FkUserId: z.number(),
});



export const createMissionSchema = z.object({
  // Deve essere una stringa, ripulita da spazi esterni, lunga almeno 1 carattere e contenere almeno una lettera o numero
  name: z.string().trim().min(1, "Il nome è obbligatorio.") .regex(/[\p{L}\p{N}]/u, "Non può contenere solo simboli o emoji."),
  
  
  // Deve essere una stringa, ripulita da spazi esterni, lunga almeno 1 carattere e contenere almeno una lettera o numero
  description: z.string().trim().min(1, "La descrizione è obbligatoria.").regex(/[\p{L}\p{N}]/u, "Non può contenere solo simboli o emoji."),
  
  
  // Array non vuoto di oggetti task; ogni task ha description non vuota (dopo trim) con almeno una lettera o numero
  tasks: z.array(z.object({description: z.string().trim().min(1).regex(/[\p{L}\p{N}]/u, "Il task non può contenere solo simboli o emoji."),})).min(1, "Serve almeno un task."),
  
  
  // Numero intero compreso tra 60 (1 min) e 2.592.000 (30 gg); accetta null o undefined e diventa null se omesso
  timer: z.number().int().min(60).max(2592000).nullable().optional().default(null),
  
  
  // Stringa ripulita dagli spazi esterni; accetta null/undefined e converte stringhe vuote ("") in null
  preconditions: z.string().trim().nullable().optional().transform(v => v || null),
  
  
  // Stringa ripulita dagli spazi esterni; accetta null/undefined e converte stringhe vuote ("") in null
  luogo: z.string().trim().nullable().optional().transform(v => v || null),
});








export const missionListResponseSchema = z.array(missionResponseSchema);

export type MissionDTO = z.infer<typeof missionResponseSchema>;
export type MissionListDTO = z.infer<typeof missionListResponseSchema>;