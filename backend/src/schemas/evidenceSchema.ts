import { z } from "zod";

export const evidenceResponseSchema = z.object({
  id: z.number().int(),
  descrizione: z.string(),
  FkMissionId: z.number().int(),
});

export const evidenceListResponseSchema = z.array(evidenceResponseSchema);

export const createEvidenceSchema = z.object({
  // Stringa trimmata non vuota con almeno una lettera o cifra, vieta soli simboli/emoji
  descrizione: z
    .string()
    .trim()
    .min(1, "La descrizione della prova è obbligatoria.")
    .regex(/[\p{L}\p{N}]/u, "La descrizione non può contenere solo simboli o emoji."),
});

export const updateEvidenceSchema = z.object({
  // Stringa trimmata non vuota con almeno una lettera o cifra, vieta soli simboli/emoji
  descrizione: z
    .string()
    .trim()
    .min(1, "La descrizione della prova non può essere vuota.")
    .regex(/[\p{L}\p{N}]/u, "La descrizione non può contenere solo simboli o emoji."),
});

export type EvidenceDTO = z.infer<typeof evidenceResponseSchema>;
export type EvidenceListDTO = z.infer<typeof evidenceListResponseSchema>;
export type CreateEvidenceDTO = z.infer<typeof createEvidenceSchema>;
export type UpdateEvidenceDTO = z.infer<typeof updateEvidenceSchema>;
