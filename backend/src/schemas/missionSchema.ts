import { z } from "zod";

// Schema Zod di risposta per una missione: valida e tipizza i campi restituiti dal service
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
});

// Schema Zod per la creazione di una missione (POST /missions): valida req.body con .safeParse() e rimuove campi extra
export const createMissionSchema = z.object({
  // Stringa trimmata non vuota; regex /[\p{L}\p{N}]/u (RD21): \p{L} = lettera Unicode (anche accentate), \p{N} = cifra, /u = flag Unicode (vieta soli simboli/emoji)
  name: z.string().trim().min(1, "Il nome è obbligatorio.").regex(/[\p{L}\p{N}]/u, "Non può contenere solo simboli o emoji."),
  // Stringa trimmata non vuota con almeno una lettera (\p{L}) o cifra (\p{N}) Unicode (flag /u per emoji e lettere accentate)
  description: z.string().trim().min(1, "La descrizione è obbligatoria.").regex(/[\p{L}\p{N}]/u, "Non può contenere solo simboli o emoji."),
  // Array con almeno 1 task (.min(1), RD14); ogni task ha description trimmata non vuota con almeno una lettera (\p{L}) o cifra (\p{N}) Unicode
  tasks: z.array(z.object({ description: z.string().trim().min(1, "La descrizione del task è obbligatoria.").regex(/[\p{L}\p{N}]/u, "Il task non può contenere solo simboli o emoji.") })).min(1, "Serve almeno un task."),
  // Intero tra 60s (1 min) e 2.592.000s (30 gg, RD10); accetta null (.nullable), può mancare (.optional) e diventa null se omesso (.default(null))
  timer: z.number().int().min(60).max(2592000).nullable().optional().default(null),
  // Stringa opzionale/nullable trimmata; .transform(v => v || null) trasforma "" o undefined in null
  preconditions: z.string().trim().nullable().optional().transform((v) => v || null),
  // Stringa opzionale/nullable trimmata; .transform(v => v || null) trasforma "" o undefined in null
  luogo: z.string().trim().nullable().optional().transform((v) => v || null),
});

// Schema Zod per l'aggiornamento parziale di una missione (PATCH /missions/:id)
export const updateMissionSchema = z
  .object({
    // Nome opzionale (.optional): se presente, trimmato, non vuoto e con almeno una lettera (\p{L}) o cifra (\p{N}) Unicode
    name: z.string().trim().min(1, "Il nome non può essere vuoto.").regex(/[\p{L}\p{N}]/u, "Non può contenere solo simboli o emoji.").optional(),
    // Descrizione opzionale: se presente, trimmata, non vuota e con almeno una lettera (\p{L}) o cifra (\p{N}) Unicode
    description: z.string().trim().min(1, "La descrizione non può essere vuota.").regex(/[\p{L}\p{N}]/u, "Non può contenere solo simboli o emoji.").optional(),
  })
  // Controllo personalizzato (.refine) sull'intero oggetto: impedisce PATCH vuote {}
  .refine((data) => Object.keys(data).length > 0, {
    message: "Fornisci almeno un campo da aggiornare (name o description).",
  });

// Schema Zod di risposta per una lista di missioni (array di missionResponseSchema)
export const missionListResponseSchema = z.array(missionResponseSchema);

// Tipi TypeScript ricavati automaticamente dagli schemi Zod (z.infer evita di duplicare interfacce a mano)
export type MissionDTO = z.infer<typeof missionResponseSchema>;
export type MissionListDTO = z.infer<typeof missionListResponseSchema>;
export type CreateMissionDTO = z.infer<typeof createMissionSchema>;
export type UpdateMissionDTO = z.infer<typeof updateMissionSchema>;
