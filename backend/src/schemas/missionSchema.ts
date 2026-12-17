import { z } from "zod";

export const missionCategoryEnum = z.enum(["exploration", "riddle", "cultural_activity", "photography", "creative_challenge", "other"]);

export const searchMissionsQuerySchema = z.object({
  // Parola chiave opzionale: cerca dentro name e description (case-insensitive)
  q: z.string().trim().min(1).optional(),
  // Categoria opzionale: deve essere uno dei valori di missionCategoryEnum
  category: missionCategoryEnum.optional(),
  // Tipologia opzionale: "ordinary" (senza timer) oppure "timed" (segreta a tempo)
  type: z.enum(["ordinary", "timed"]).optional(),
});

export type SearchMissionsQueryDTO = z.infer<typeof searchMissionsQuerySchema>;
export const missionResponseSchema = z.object({
  // ID numerico della missione
  id: z.number(),
  // Titolo della missione
  name: z.string(),
  // Presentazione/descrizione della missione
  description: z.string(),
  // Indica se la missione è visibile pubblicamente
  isVisible: z.boolean(),
  // Durata in secondi (intero) oppure null se è una missione ordinaria
  timer: z.number().int().nullable(),
  // Data di creazione convertita automaticamente in oggetto Date (z.coerce.date)
  createdAt: z.coerce.date(),
  // ID dell'utente autore della missione
  FkUserId: z.number(),
  // Categoria della missione (uno dei valori di missionCategoryEnum)
  category: missionCategoryEnum
});

// Schema Zod per la creazione di una missione (POST /missions): valida req.body con .safeParse() e rimuove campi extra
export const createMissionSchema = z.object({
  // Stringa trimmata non vuota; regex (vieta soli simboli/emoji)
  name: z.string().trim().min(1, "Il nome è obbligatorio.").regex(/[\p{L}\p{N}]/u, "Non può contenere solo simboli o emoji."),
  // Stringa trimmata non vuota con almeno una lettera o cifra
  description: z.string().trim().min(1, "La descrizione è obbligatoria.").regex(/[\p{L}\p{N}]/u, "Non può contenere solo simboli o emoji."),
  // Array con almeno 1 task ogni task ha description trimmata non vuota con almeno una lettera  o cifra 
  tasks: z.array(z.object({ description: z.string().trim().min(1, "La descrizione del task è obbligatoria.").regex(/[\p{L}\p{N}]/u, "Il task non può contenere solo simboli o emoji.") })).min(1, "Serve almeno un task."),
  // Intero tra 60s (1 min) e 2.592.000s (30 g), accetta null può mancare e diventa null se omesso 
  timer: z.number().int().min(60).max(2592000).nullable().optional().default(null),
  // Stringa opzionale/nullable trimmata, trasforma "" o undefined in null
  preconditions: z.string().trim().nullable().optional().transform((v) => v || null),
  // Stringa opzionale/nullable trimmata, trasforma "" o undefined in null
  location: z.string().trim().nullable().optional().transform((v) => v || null),
  // Categoria opzionale, se presente deve essere uno dei valori di missionCategoryEnum, se omessa diventa "other"
  category: missionCategoryEnum.optional().default("other")
});

export const updateMissionSchema = z
  .object({
    // Nome opzionale, se presente, trimmato, non vuoto e con almeno una lettera o cifra
    name: z.string().trim().min(1, "Il nome non può essere vuoto.").regex(/[\p{L}\p{N}]/u, "Non può contenere solo simboli o emoji.").optional(),
    // Descrizione opzionale, se presente, trimmata, non vuota e con almeno una lettera o cifra
    description: z.string().trim().min(1, "La descrizione non può essere vuota.").regex(/[\p{L}\p{N}]/u, "Non può contenere solo simboli o emoji.").optional(),
  })
  // Controllo personalizzato sull'intero oggetto: impedisce PATCH vuote
  .refine((data) => Object.keys(data).length > 0, {
    message: "Fornisci almeno un campo da aggiornare (name o description).",
  });

export const missionListResponseSchema = z.array(missionResponseSchema);

export type MissionDTO = z.infer<typeof missionResponseSchema>;
export type MissionListDTO = z.infer<typeof missionListResponseSchema>;
export type CreateMissionDTO = z.infer<typeof createMissionSchema>;
export type UpdateMissionDTO = z.infer<typeof updateMissionSchema>;

