import { z } from "zod";

// Enum Zod per la sorgente del file multimediale di prova (RD22: scattato/registrato in-app oppure caricato dalla galleria)
export const evidenceMediaSourceEnum = z.enum(["camera", "gallery"]);

// Schema Zod di risposta per una prova (Evidence)
export const evidenceResponseSchema = z.object({
  // ID intero della prova
  id: z.number().int(),
  // Descrizione testuale della prova
  descrizione: z.string(),
  // URL o percorso opzionale del file multimediale (immagine/video)
  mediaUrl: z.string().nullable().optional(),
  // Modalità di acquisizione del media: "camera" o "gallery" (RD22), oppure null se solo testo
  mediaSource: evidenceMediaSourceEnum.nullable().optional(),
  // ID della partecipazione a cui appartiene la prova
  FkParticipationId: z.number().int(),
  // ID della missione collegata
  FkMissionId: z.number().int(),
  // ID del task specifico (opzionale se la prova è generale per la missione)
  FkTaskId: z.number().int().nullable().optional(),
});

export const evidenceListResponseSchema = z.array(evidenceResponseSchema);

// Schema Zod per creare una prova di completamento
export const createEvidenceSchema = z.object({
  // Stringa trimmata non vuota con almeno una lettera o cifra Unicode (vieta soli simboli/emoji)
  descrizione: z.string().trim().min(1, "La descrizione della prova è obbligatoria.").regex(/[\p{L}\p{N}]/u, "La descrizione non può contenere solo simboli o emoji."),
  // URL/percorso multimediale opzionale
  mediaUrl: z.string().trim().min(1).nullable().optional().default(null),
  // Sorgente multimediale opzionale ("camera" | "gallery", RD22)
  mediaSource: evidenceMediaSourceEnum.nullable().optional().default(null),
  // ID del task specifico opzionale
  FkTaskId: z.number().int().positive().nullable().optional().default(null),
});

// Schema Zod per aggiornare una prova di completamento
export const updateEvidenceSchema = z.object({
  // Stringa trimmata non vuota con almeno una lettera o cifra Unicode
  descrizione: z.string().trim().min(1, "La descrizione della prova non può essere vuota.").regex(/[\p{L}\p{N}]/u, "La descrizione non può contenere solo simboli o emoji."),
});

export type EvidenceMediaSource = z.infer<typeof evidenceMediaSourceEnum>;
export type EvidenceDTO = z.infer<typeof evidenceResponseSchema>;
export type EvidenceListDTO = z.infer<typeof evidenceListResponseSchema>;
export type CreateEvidenceDTO = z.infer<typeof createEvidenceSchema>;
export type UpdateEvidenceDTO = z.infer<typeof updateEvidenceSchema>;
