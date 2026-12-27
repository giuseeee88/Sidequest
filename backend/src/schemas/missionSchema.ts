import { z } from "zod";

// Enum Zod delle categorie ammesse per una missione
export const missionCategoryEnum = z.enum(["exploration", "riddle", "cultural_activity", "photography", "creative_challenge", "other"]);
// Enum Zod degli stati possibili di una missione nel database
export const missionStatusEnum = z.enum(["active", "suspended", "removed", "deleted_by_author"]);

// Schema Zod per i filtri in query string (GET /missions?q=...&category=...&type=...)
export const searchMissionsQuerySchema = z.object({
  // Parola chiave opzionale: cerca dentro name e description (case-insensitive)
  q: z.string().trim().min(1).optional(),
  // Categoria opzionale: deve essere uno dei valori di missionCategoryEnum
  category: missionCategoryEnum.optional(),
  // Tipologia opzionale: "ordinary" (senza timer) oppure "timed" (segreta a tempo)
  type: z.enum(["ordinary", "timed"]).optional(),
});

// Schema Zod per i filtri admin (GET /missions/admin): estende searchMissionsQuerySchema aggiungendo status
export const adminSearchMissionsQuerySchema = searchMissionsQuerySchema.extend({
  // Stato opzionale della missione (es. suspended, removed, active)
  status: missionStatusEnum.optional(),
});

// Schema Zod di risposta per una missione
export const missionResponseSchema = z.object({
  // ID numerico della missione
  id: z.number(),
  // Titolo della missione
  name: z.string(),
  // Presentazione/descrizione della missione
  description: z.string(),
  // Precondizioni opzionali della missione
  preconditions: z.string().nullable().optional(),
  // Indirizzo/luogo opzionale della missione
  location: z.string().nullable().optional(),
  // Latitudine opzionale (-90..90) per la mappa
  lat: z.number().nullable().optional(),
  // Longitudine opzionale (-180..180) per la mappa
  lng: z.number().nullable().optional(),
  // Indica se la missione è visibile pubblicamente
  isVisible: z.boolean(),
  // Stato della missione validato tramite missionStatusEnum
  status: missionStatusEnum.optional(),
  // Eventuale motivazione dell'ultima decisione di moderazione
  moderationReason: z.string().nullable().optional(),
  // Categoria della missione validata tramite missionCategoryEnum
  category: missionCategoryEnum.optional(),
  // Durata in secondi (intero) oppure null se è una missione ordinaria
  timer: z.number().int().nullable(),
  // Data di creazione convertita automaticamente in oggetto Date (z.coerce.date)
  createdAt: z.coerce.date(),
  // ID dell'utente autore della missione (null se l'autore ha eliminato l'account, RD11)
  FkUserId: z.number().nullable(),
});

// Schema Zod per la creazione di una missione (POST /missions): valida req.body con .safeParse() e rimuove campi extra
export const createMissionSchema = z.object({
  // Stringa trimmata non vuota; regex /[\p{L}\p{N}]/u (RD21): almeno una lettera o cifra Unicode (vieta soli simboli/emoji)
  name: z.string().trim().min(1, "Il nome è obbligatorio.").regex(/[\p{L}\p{N}]/u, "Non può contenere solo simboli o emoji."),
  // Stringa trimmata non vuota con almeno una lettera o cifra Unicode
  description: z.string().trim().min(1, "La descrizione è obbligatoria.").regex(/[\p{L}\p{N}]/u, "Non può contenere solo simboli o emoji."),
  // Array con almeno 1 task (RD14); ogni task ha description trimmata non vuota con almeno una lettera o cifra Unicode
  tasks: z.array(z.object({ description: z.string().trim().min(1, "La descrizione del task è obbligatoria.").regex(/[\p{L}\p{N}]/u, "Il task non può contenere solo simboli o emoji.") })).min(1, "Serve almeno un task."),
  // Intero tra 60s (1 min) e 2.592.000s (30 gg, RD10); accetta null, può mancare e diventa null se omesso
  timer: z.number().int().min(60).max(2592000).nullable().optional().default(null),
  // Stringa opzionale/nullable trimmata; trasforma "" o undefined in null
  preconditions: z.string().trim().nullable().optional().transform((v) => v || null),
  // Stringa opzionale/nullable trimmata; trasforma "" o undefined in null
  location: z.string().trim().nullable().optional().transform((v) => v || null),
  // Latitudine opzionale (-90..90) oppure null
  lat: z.number().finite().min(-90, "Latitudine non valida.").max(90, "Latitudine non valida.").nullable().optional().default(null),
  // Longitudine opzionale (-180..180) oppure null
  lng: z.number().finite().min(-180, "Longitudine non valida.").max(180, "Longitudine non valida.").nullable().optional().default(null),
  // Categoria opzionale: se presente deve essere in missionCategoryEnum, se omessa diventa "other"
  category: missionCategoryEnum.optional().default("other"),
});

// Schema Zod per l'aggiornamento parziale di una missione (PATCH /missions/:id, UC12)
export const updateMissionSchema = z
  .object({
    // Nome opzionale: trimmato, non vuoto e con almeno una lettera o cifra Unicode
    name: z.string().trim().min(1, "Il nome non può essere vuoto.").regex(/[\p{L}\p{N}]/u, "Non può contenere solo simboli o emoji.").optional(),
    // Descrizione opzionale: trimmata, non vuota e con almeno una lettera o cifra Unicode
    description: z.string().trim().min(1, "La descrizione non può essere vuota.").regex(/[\p{L}\p{N}]/u, "Non può contenere solo simboli o emoji.").optional(),
    // Timer opzionale (60..2592000s oppure null per convertirla in ordinaria)
    timer: z.number().int().min(60).max(2592000).nullable().optional(),
    // Precondizioni opzionali (stringa o null)
    preconditions: z.string().trim().nullable().optional().transform((v) => (v === undefined ? undefined : v || null)),
    // Luogo opzionale (stringa o null)
    location: z.string().trim().nullable().optional().transform((v) => (v === undefined ? undefined : v || null)),
    // Latitudine opzionale (-90..90 o null)
    lat: z.number().finite().min(-90, "Latitudine non valida.").max(90, "Latitudine non valida.").nullable().optional(),
    // Longitudine opzionale (-180..180 o null)
    lng: z.number().finite().min(-180, "Longitudine non valida.").max(180, "Longitudine non valida.").nullable().optional(),
    // Categoria opzionale validata tramite missionCategoryEnum
    category: missionCategoryEnum.optional(),
  })
  // Controllo personalizzato sull'intero oggetto: impedisce PATCH vuote {}
  .refine((data) => Object.values(data).some((v) => v !== undefined), {
    message: "Fornisci almeno un campo da aggiornare.",
  });

// Schema Zod per la moderazione diretta della visibilità di una missione (PATCH /missions/:id/visibility, R14/UC19)
export const moderateMissionSchema = z.object({
  // Nuovo stato scelto dall'admin: "active" (visibile), "suspended" (oscurata temporaneamente) o "removed" (rimossa definitivamente)
  status: z.enum(["active", "suspended", "removed"], { error: "Stato non valido. Deve essere 'active', 'suspended' o 'removed'." }),
  // Motivazione obbligatoria della decisione (R14, RD15): trimmata, tra 1 e 500 caratteri, no soli simboli/emoji
  moderationReason: z.string().trim().min(1, "La motivazione della decisione è obbligatoria.").max(500, "La motivazione non può superare i 500 caratteri.").regex(/[\p{L}\p{N}]/u, "La motivazione non può contenere solo simboli o emoji."),
});

export const missionListResponseSchema = z.array(missionResponseSchema);

export type SearchMissionsQueryDTO = z.infer<typeof searchMissionsQuerySchema>;
export type AdminSearchMissionsQueryDTO = z.infer<typeof adminSearchMissionsQuerySchema>;
export type MissionCategory = z.infer<typeof missionCategoryEnum>;
export type MissionStatus = z.infer<typeof missionStatusEnum>;
export type MissionDTO = z.infer<typeof missionResponseSchema>;
export type MissionListDTO = z.infer<typeof missionListResponseSchema>;
export type CreateMissionDTO = z.infer<typeof createMissionSchema>;
export type UpdateMissionDTO = z.infer<typeof updateMissionSchema>;
export type ModerateMissionDTO = z.infer<typeof moderateMissionSchema>;


export interface MissionDTOProps {
  id: number;
  name: string;
  description: string;
  FkUserId: number;
  timer?: number | null;
  preconditions?: string | null;
  location?: string | null;
  lat?: number | null;
  lng?: number | null;
  category?: MissionCategory;
  isVisible?: boolean;
  status?: MissionStatus;
  moderationReason?: string | null;
  createdAt?: Date | null;
  updatedAt?: Date | null;
}