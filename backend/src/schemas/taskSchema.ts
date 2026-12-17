import { z } from "zod";

export const taskResponseSchema = z.object({
  id: z.number().int(),
  description: z.string(),
  FkMissionId: z.number().int(),
});

export const createTaskSchema = z.object({
  // Stringa trimmata non vuota, vieta soli simboli/emoji
  description: z.string().trim().min(1, "La descrizione del task è obbligatoria.").regex(/[\p{L}\p{N}]/u, "Il task non può contenere solo simboli o emoji."),
});

export const updateTaskSchema = z.object({
  // Stringa trimmata non vuota con almeno una lettera o cifra Unicode, vieta soli simboli/emoji
  description: z.string().trim().min(1, "La descrizione del task non può essere vuota.").regex(/[\p{L}\p{N}]/u, "Il task non può contenere solo simboli o emoji."),
});

export type TaskDTO = z.infer<typeof taskResponseSchema>;
export type CreateTaskDTO = z.infer<typeof createTaskSchema>;
export type UpdateTaskDTO = z.infer<typeof updateTaskSchema>;
